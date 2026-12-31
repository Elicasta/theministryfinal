import {test} from 'node:test';
import assert from 'node:assert/strict';
import {questions,slides,initial,transition,secondsLeft,elapsedSeconds} from '../reflection/content.mjs';
import {makeHandler} from '../api/reflection.js';
test('five exact questions, supporting scriptures and timer behavior',()=>{
 assert.equal(questions.length,5);assert.equal(slides.length,13);
 assert.deepEqual(questions.map(q=>q.question),['What has God done in me this year?','What has this year revealed about me?','What am I carrying that I need to surrender?','What have I neglected that I need to restore?','Who am I becoming, and is that who God wants me to become?']);
 assert.throws(()=>transition(initial,{kind:'timer',minutes:5}));assert.throws(()=>transition(initial,{kind:'slide',slide:13}));
 assert.equal(transition({slide:3},{kind:'timer',minutes:5},1000).deadline,301000);
 assert.equal(secondsLeft(301000,1000),300);assert.equal(secondsLeft(301000,302000),0);
 assert.equal(transition({slide:3,deadline:301000},{kind:'slide',slide:4}).deadline,null)
});
test('server: open presenter, isolated room id, stale writes, validation, no attendee text',async()=>{
 let row;let writes=0;
 const env={SUPABASE_SERVICE_ROLE_KEY:'test-key',SUPABASE_URL:'https://test.invalid'};
 const fetcher=async(url,opts)=>{assert.match(url,/ad26_relationships_relay/);const q=new URL(url).searchParams; if(opts.method==='GET'){assert.match(q.get('owner_hash'),/^eq\.[a-f0-9]{64}$/);return Response.json(row?[row]:[])}writes++;const body=JSON.parse(opts.body);if(opts.method==='POST')row=body;else if(q.get('revision')==='eq.'+row.revision)row={...row,...body};else return Response.json([]);return Response.json([row])};
 const handler=makeHandler(env,fetcher);
 async function call(body,headers={}){let status=200,result,cookie;await handler({method:'POST',body,headers},{setHeader(k,v){if(k==='Set-Cookie')cookie=v},status(n){status=n;return this},json(r){result=r;return this}});return {status,...result,cookie}}
 assert.equal((await call({action:'state'})).state.slide,0);assert.equal(writes,0);
 let getResult;await handler({method:'GET'},{setHeader(){},status(){return this},json(r){getResult=r}});assert.equal(getResult.state.slide,0);assert.equal(writes,0);
 assert.equal((await call({action:'take',kind:'slide',slide:3,revision:0},{'sec-fetch-site':'cross-site'})).status,403);
 assert.equal((await call({action:'unlock',code:'legacy-code'})).status,400);assert.equal(writes,0);
 assert.equal((await call({action:'take',kind:'slide',slide:3,revision:0})).state.slide,3);
 assert.equal((await call({action:'take',kind:'slide',slide:4,revision:0})).status,409);
 assert.equal((await call({action:'take',kind:'timer',minutes:5,revision:1})).status,200);
 assert.ok((await call({action:'state'})).state.deadline>Date.now());assert.equal((await call({action:'notes',text:'secret'})).status,400);
 assert.deepEqual(Object.keys((await call({action:'state'})).state).sort(),['deadline','revision','slide','startedAt']);
 const before=(await call({action:'state'})).state;assert.ok(before.startedAt>0);const restart=await call({action:'take',kind:'restart',revision:before.revision});assert.equal(restart.state.slide,0);assert.equal(restart.state.deadline,null);assert.ok(restart.state.startedAt>=before.startedAt);assert.equal(writes,3);
});

test('teaching clock persists independently of reflection countdown and restarts explicitly',()=>{const a=transition(initial,{kind:'slide',slide:1},1000);assert.equal(a.startedAt,1000);const b=transition(a,{kind:'slide',slide:3},5000);const c=transition(b,{kind:'timer',minutes:5},6000);assert.equal(c.startedAt,1000);assert.equal(c.deadline,306000);assert.equal(elapsedSeconds(c.startedAt,7000),6);const d=transition(c,{kind:'clear'},8000);assert.equal(d.startedAt,1000);assert.equal(d.deadline,null);assert.deepEqual(transition(d,{kind:'restart'},9000),{slide:0,deadline:null,startedAt:9000});assert.equal(elapsedSeconds(null,9000),0);});

test('taking the title cue always starts teaching time, even when a previous session exists',()=>{assert.deepEqual(transition(initial,{kind:'slide',slide:0},1000),{slide:0,deadline:null,startedAt:1000});const old={slide:3,deadline:9000,startedAt:1000};assert.deepEqual(transition(old,{kind:'slide',slide:0},4000),{slide:0,deadline:null,startedAt:4000});assert.equal(transition({slide:0,startedAt:4000},{kind:'slide',slide:1},5000).startedAt,4000);});
