import test from 'node:test';
import assert from 'node:assert/strict';
import {makeHandler} from '../api/relationships-relay.js';
import {readFileSync} from 'node:fs';
import {LESSONS} from '../ad26/screencast-contract.mjs';
import {cleanRelationshipDeck} from '../ad26/slide-grid.mjs';
function harness(){
 const rows=[];
 const fetcher=async(url,{method,body})=>{
  const q=new URL(url).searchParams;
  const find=()=>rows.filter(r=>[...q].every(([k,v])=>{
   if(k==='select'||k==='limit')return true;
   const [op,...rest]=v.split('.'),value=rest.join('.'),field=k.startsWith('request->>')?r.request?.[k.slice(10)]:r[k];
   return op==='eq'?String(field)===value:op==='lt'?field<Number(value):op==='lte'?field<=Number(value):op==='is'?field==null:false;
  }));
  if(method==='GET')return Response.json(find().slice(0,1));
  if(method==='POST'){const d=JSON.parse(body);if(rows.some(r=>r.owner_hash===d.owner_hash))return Response.json({}, {status:409});const row={...d,revision:0,floor:{kind:'welcome'},audience:{kind:'welcome'},nigel:{},timer:{elapsed:0,start:null},request:null,floor_ack:-1,audience_ack:-1,nigel_ack:-1};rows.push(row);return Response.json([row]);}
  if(method==='PATCH'){const r=find();r.forEach(row=>Object.assign(row,JSON.parse(body)));return Response.json(r);}
  throw Error('Unexpected method');
 };
 const h=makeHandler(fetcher,{SUPABASE_URL:'https://example.test',SUPABASE_SERVICE_ROLE_KEY:'test-key'});
 const call=async(body)=>{let status=200,data;await h({method:'POST',body:{room:'ad26-relationships',...body}},{setHeader(){},status(n){status=n;return this},json(v){data=v;return v}});return {status,...data};};
 return {call,rows};
}
test('all permanent links join one room and recover current cues without tokens',async()=>{
 const {call,rows}=harness();
 const pre=await call({action:'poll',role:'audience',ack:-1});assert.equal(pre.status,200);assert.equal(pre.display.kind,'welcome');
 const initial=await call({action:'init'});assert.equal(initial.revision,0);assert.equal(rows.length,1);assert.ok(!('owner' in initial));
 const revision=10;const floor={kind:'p',id:'opening-1',page:0},audience={kind:'key',id:'opening-2',page:0},nigel={section:'opening',cue:'opening-2',invitation:null},timer={elapsed:123,start:null};
 assert.equal((await call({action:'publish',state:{revision,floor,audience,nigel,timer}})).status,200);
 const a=await call({action:'poll',role:'audience',ack:0});assert.deepEqual(a.display,audience);assert.ok(!('timer' in a));
 const b=await call({action:'poll',role:'floor',ack:0});assert.deepEqual(b.display,floor);assert.deepEqual(b.timer,timer);
 const n=await call({action:'poll',role:'nigel',ack:0});assert.deepEqual(n.display,nigel);
 assert.equal((await call({action:'init'})).revision,revision);assert.equal(rows.length,1);
 const take=await call({action:'takeAudience',expectedRevision:revision,display:{kind:'graphic',id:'opening-0',page:0}});assert.equal(take.status,200);assert.ok(take.revision>revision);
 const status=await call({action:'status'});assert.deepEqual(status.floor,floor);assert.deepEqual(status.nigel,nigel);assert.equal(status.audience.kind,'graphic');
 assert.equal((await call({action:'takeAudience',expectedRevision:revision,display:{kind:'black'}})).status,409);
 assert.equal((await call({action:'takeAudience',expectedRevision:take.revision,display:{kind:'p',id:'opening-1',page:0}})).status,400);
 assert.equal((await call({action:'poll',role:'unknown',ack:0})).status,400);
 assert.equal((await call({action:'init',room:'unrelated'})).status,400);
 const req=await call({action:'request',role:'nigel',id:'12345678901234567890123456789012',section:'opening'});assert.equal(req.request.status,'pending');
 assert.equal((await call({action:'request',role:'audience',id:'12345678901234567890123456789012',section:'opening'})).status,400);
 const resolved=await call({action:'respond',id:req.request.id,response:'accepted'});assert.equal(resolved.request.status,'accepted');
 assert.equal((await call({action:'poll',role:'nigel',ack:take.revision})).request.status,'accepted');
});
test('ScreenCast uses the native audience player and local preview can never publish',()=>{
 const h=readFileSync(new URL('../ad26/relationships.html',import.meta.url),'utf8');
 assert.equal(LESSONS.relationships.url,'/ad26/relationships.html?view=audience&ad26Screen=1');
 assert.equal(LESSONS.relationships.remote,'/ad26/relationships.html');
 assert.ok(h.includes("const link=v=>location.pathname+'?view='+v"));
 assert.ok(h.includes("action:'takeAudience',display:showSlides[index],expectedRevision:state.revision"));
 assert.ok(h.includes("params.get('ad26Preview')==='1'"));
 assert.ok(!h.includes('Paste pairing link or code'));
 assert.equal(cleanRelationshipDeck([{index:0,title:'Welcome',body:'',kind:'welcome',group:'Opening'}]).length,1);
 assert.equal(cleanRelationshipDeck([{index:1,title:'Welcome',body:'',kind:'welcome',group:'Opening'}]),null);
});
