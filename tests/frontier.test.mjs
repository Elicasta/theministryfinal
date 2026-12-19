import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomBytes,randomUUID} from 'node:crypto';
import {makeHandler} from '../api/frontier.js';
import {banks,cues,polls,sessions,allBanks,sessionPosition,sessionAdjacent,sessionForCue} from '../frontier/content.mjs';
const clone=x=>structuredClone(x);
function fixture(){
 const rows={state:[{id:'frontier-2026',revision:0,cue:'welcome',bank:'departure',revealed:[],poll:null,poll_open:false,poll_reveal:false,game_code:null,timer_until:null}],attendees:[],questions:[],votes:[]};
 async function db(table,method,filters,body,prefer=''){
  const matches=x=>Object.entries(filters).filter(([,v])=>v.startsWith('eq.')||v.startsWith('in.')).every(([k,v])=>v.startsWith('eq.')?String(x[k])===v.slice(3):v.slice(4,-1).split(',').includes(String(x[k])));
  if(method==='GET')return clone(rows[table].filter(matches));
  if(method==='PATCH'){const a=rows[table].filter(matches);a.forEach(x=>Object.assign(x,clone(body)));return clone(a)}
  if(method==='POST'){
   const prior=rows[table].find(x=>table==='votes'?x.poll===body.poll&&x.voter===body.voter:table==='attendees'?x.token_hash===body.token_hash:x.id===body.id);
   if(prior){if(prefer.includes('merge-duplicates'))Object.assign(prior,body);return [clone(prior)]}
   const x={...(table==='attendees'?{notes:{}}:table==='questions'?{status:'pending'}:{}),...body};rows[table].push(x);return [clone(x)]
  }
 }
 const fn=makeHandler(db,{FRONTIER_HOST_CODE:'test-host',SUPABASE_SERVICE_ROLE_KEY:'test-key'});
 const call=async (action,body={})=>{let status=200,data;const res={setHeader(){},status(n){status=n;return this},json(x){data=x;return this}};await fn({method:'POST',body:{action,...body}},res);return {status,...data}};
 return {call,rows};
}
const token=()=>randomBytes(32).toString('hex');
test('six independent teaching banks and distinct KJV pads',()=>{
 assert.equal(banks.length,6);assert.ok(Object.keys(cues).length>70);assert.equal(Object.keys(polls).filter(id=>id==='opening'||banks.some(b=>b.id===id)).length,7);
 for(const b of banks)for(const p of b.points){assert.equal(cues[b.id+'-'+p[0]+'-verse'].text,p[4]);assert.notEqual(p[2],p[4]);assert.ok(p[3])}
});
test('host gate, revision compare-and-swap and separate public state',async()=>{
 const {call}=fixture();assert.equal((await call('take',{kind:'cue',cue:'departure',revision:0})).status,403);
 const a=await call('take',{hostCode:'test-host',kind:'cue',cue:'departure',revision:0});assert.equal(a.state.cue,'departure');
 assert.equal((await call('take',{hostCode:'test-host',kind:'cue',cue:'compass',revision:0})).status,409);
 const b=await call('take',{hostCode:'test-host',kind:'cue',cue:'compass-led-verse',revision:1});assert.equal(b.state.bank,'compass');
 const s=await call('state');assert.deepEqual(s.state.revealed,['departure','compass-led-verse']);assert.equal(s.questions,undefined);
});
test('device private notes and anonymous question without identity fields',async()=>{
 const {call,rows}=fixture(),a=token(),b=token();
 await call('join',{token:a,name:'Test Alice',email:'alice@example.test'});await call('join',{token:b,name:'Test Bob',email:'bob@example.test'});
 assert.equal((await call('notes',{token:a,bank:'departure',text:'Private notes'})).status,200);
 assert.deepEqual((await call('me',{token:b})).notes,{});
 assert.equal((await call('me',{token:a})).notes.departure,'Private notes');
 assert.equal((await call('me',{token:token()})).status,401);
 const id=randomUUID();await call('question',{token:a,id,text:'A question'});await call('question',{token:a,id,text:'A question'});
 assert.equal(rows.questions.length,1);assert.deepEqual(Object.keys(rows.questions[0]).sort(),['author_name','body','id','status']);
 assert.equal((await call('hostState',{hostCode:'test-host'})).questions[0].body,'A question');
 assert.equal((await call('moderate',{hostCode:'test-host',id,status:'answered'})).status,200);
 assert.equal((await call('join',{token:a,name:'Other',email:'other@example.test'})).status,409);
 assert.ok(!JSON.stringify(rows).includes('alice@example.test'));
});
test('poll vote replacement, hidden results, closure and game transition',async()=>{
 const {call,rows}=fixture(),t=token();await call('join',{token:t,name:'Test',email:'test@example.test'});
 await call('take',{hostCode:'test-host',kind:'poll',poll:'departure',revision:0});
 await call('vote',{token:t,poll:'departure',option:0});await call('vote',{token:t,poll:'departure',option:2});assert.equal(rows.votes.length,1);
 assert.equal((await call('state')).state.counts,null);assert.deepEqual((await call('hostState',{hostCode:'test-host'})).state.counts,[0,0,1,0]);
 assert.equal((await call('take',{hostCode:'test-host',kind:'closePoll',revision:1})).state.pollOpen,false);
 assert.deepEqual((await call('state')).state.counts,[0,0,1,0]);
 assert.equal((await call('vote',{token:t,poll:'departure',option:1})).status,409);
 await call('take',{hostCode:'test-host',kind:'game',code:'ABC123',revision:2});
 assert.equal((await call('state')).state.gameCode,'ABC123');assert.equal((await call('state')).state.poll,null);
 await call('take',{hostCode:'test-host',kind:'cue',cue:'wilderness',revision:3});assert.equal((await call('state')).state.gameCode,null);
});
test('game host uses isolated storage and opts out of main permanent display',()=>{
 const src=readFileSync(new URL('../games/game.js',import.meta.url),'utf8');
 assert.match(src,/ministry_frontier_game_host_auth/);assert.match(src,/frontierHost\?\{autoProjector:false\}/);
 const sql=readFileSync(new URL('../supabase/ad26-frontier.sql',import.meta.url),'utf8');
 assert.match(sql,/revoke all.*from public,anon,authenticated/);
 for(const name of ['state','attendees','questions','votes'])assert.match(sql,new RegExp('alter table public.ad26_frontier_'+name+' enable row level security'));
});

test('Frontier projector has square QR container and theme artwork',()=>{
 const css=readFileSync(new URL('../frontier/frontier.css',import.meta.url),'utf8');
 const js=readFileSync(new URL('../frontier/frontier.mjs',import.meta.url),'utf8');
 assert.match(css,/\.qrcode\{display:grid;place-items:center;align-self:flex-start;flex:0 0 auto;width:fit-content;max-width:none;aspect-ratio:1\/1/);
 for(const scene of ['trail','wilderness','crossroads','horizon']){
  assert.match(css,new RegExp('artwork/'+scene+'\\.webp'));
  assert.ok(readFileSync(new URL('../frontier/artwork/'+scene+'.webp',import.meta.url)).length>1000);
 }
 assert.match(js,/data-scene=/);
 assert.match(js,/class="display-stage black"/);
});

test('expanded Frontier slide library has stable unique cues and renderable variants',async()=>{
 const {openingSlides,expansion,presentationOrder}=await import('../frontier/content.mjs');
 const {slideMarkup,sceneFor}=await import('../frontier/slide-layout.mjs');
 assert.equal(presentationOrder.length,121);
 assert.equal(new Set(presentationOrder).size,presentationOrder.length);
 assert.equal(Object.keys(cues).length,sessions.reduce((n,s)=>n+s.order.length,0)+1); // blackout excluded from preview
 const kinds=new Set();
 for(const id of presentationOrder){
  const c=cues[id],html=slideMarkup(c);
  assert.ok(c&&c.title&&html.includes('slide-footer'),id);
  assert.ok(html.includes(c.kind==='scripture'?'scripture-reference':'<h1>'),id);
  if(c.riff)assert.ok(!html.includes(c.riff),id+' private host guidance');
  if(c.items?.length)for(const [i,[heading]] of c.items.entries())assert.ok(slideMarkup(c,i).includes(heading.replace(/&/g,'&amp;')),id);
  const scene=sceneFor(c,c.bank);
  assert.ok(readFileSync(new URL('../frontier/artwork/'+scene+'.webp',import.meta.url)).length>1000);
  kinds.add(c.kind);
 }
 assert.ok(kinds.size>=12);
 assert.equal(openingSlides.length,3);
 for(const bank of banks)assert.ok(expansion[bank.id].length>=4);
});
test('expanded cue can be taken and revealed without changing poll or attendance implementation',async()=>{
 const {call}=fixture();
 const result=await call('take',{hostCode:'test-host',kind:'cue',cue:'unknown-decision-filter',revision:0});
 assert.equal(result.state.cue,'unknown-decision-filter');
 assert.equal(result.state.bank,'unknown');
 assert.deepEqual(result.state.revealed,['unknown-decision-filter']);
 assert.ok(cues[result.state.cue].text.includes('Responsibility'));
});

test('guided next and previous resume from any manual cue and preserve position during blackout',async()=>{
 const {presentationOrder,scriptPosition,adjacentCue}=await import('../frontier/content.mjs');
 for(const [i,id] of presentationOrder.entries()){
  assert.equal(scriptPosition(id,'departure'),i);
  assert.equal(adjacentCue(id,'departure',-1,1),presentationOrder[i+1]??null);
  assert.equal(adjacentCue(id,'departure',-1,-1),presentationOrder[i-1]??null);
 }
 const n=presentationOrder.indexOf('compass-discern-direction');
 assert.equal(scriptPosition('black','compass',n),n);
 assert.equal(adjacentCue('black','compass',n,1),presentationOrder[n+1]);
 assert.equal(scriptPosition('black','compass'),presentationOrder.indexOf('compass'));
 assert.equal(adjacentCue('commission-final-send','commission',-1,1),null);
});

test('projector headlines use consistent caps without changing KJV text',()=>{
 const css=readFileSync(new URL('../frontier/frontier.css',import.meta.url),'utf8');
 assert.match(css,/\.projector \.display-stage h1,\.projector \.display-stage h2,\.projector \.scripture-reference[^}]*\{text-transform:uppercase\}/);
 for(const bank of banks)for(const p of bank.points)assert.equal(cues[bank.id+'-'+p[0]+'-verse'].text,p[4]);
});

test('all three sessions have independent complete sequences and renderable cues',async()=>{
 const {slideMarkup,sceneFor}=await import('../frontier/slide-layout.mjs');
 const ids=sessions.flatMap(s=>s.order);
 assert.equal(ids.length,257);assert.equal(new Set(ids).size,ids.length);
 assert.equal(allBanks.length,25);
 for(const session of sessions){
  for(const [i,id] of session.order.entries()){
   const c=cues[id],html=slideMarkup(c);
   assert.equal(sessionForCue(id).id,session.id);
   assert.ok(html.includes('slide-footer'),id);
   if(c.riff)assert.ok(!html.includes(c.riff),id);
   assert.ok(readFileSync(new URL('../frontier/artwork/'+sceneFor(c,c.bank)+'.webp',import.meta.url)).length>1000,id);
   assert.equal(sessionPosition(session.id,id,c.bank),i);
   assert.equal(sessionAdjacent(session.id,id,c.bank,-1,1),session.order[i+1]??null);
   assert.equal(sessionAdjacent(session.id,id,c.bank,-1,-1),session.order[i-1]??null);
   if(c.pollId)assert.ok(polls[c.pollId].options.length<=4);
  }
 }
});

test('switching explicitly activates session, protects against old controllers, preserves notes and polls',async()=>{
 const {call,rows}=fixture(),t=token();let rev=0;
 const take=async(session,kind,extra={})=>{const d=await call('take',{hostCode:'test-host',revision:rev,session,kind,...extra});if(d.ok)rev=d.state.revision;return d};
 await call('join',{token:t,name:'QA',email:'qa@example.test'});
 await call('notes',{token:t,bank:'departure',text:'Morning'});
 await take('1','cue',{cue:'departure'});
 assert.equal((await take('2','cue',{cue:'s2-opening-cover'})).status,409);
 assert.equal((await take('2','startSession')).state.session,'2');
 assert.equal((await take('1','timer',{minutes:2})).status,409);
 assert.equal((await take('2','cue',{cue:'s3-gather-cover'})).status,400);
 assert.equal((await take('2','poll',{poll:'opening'})).status,400);
 await call('notes',{token:t,bank:'s2-blockers',text:'Afternoon'});
 const p=await take('2','cue',{cue:'s2-voice-retaliate'});
 assert.equal(p.state.poll,'s2-voice-retaliate');assert.ok(p.state.pollOpen);
 await call('vote',{token:t,poll:p.state.poll,option:1});
 assert.equal((await take('2','closePoll')).state.counts[1],1);
 assert.equal((await take('2','cue',{cue:'s2-break-timer'})).state.timerUntil> Date.now(),true);
 assert.equal((await take('3','startSession')).state.session,'3');
 const game=await take('3','game',{code:'ABC123'});assert.equal(game.state.gameCode,'ABC123');
 await take('3','cue',{cue:'s3-cost-sacrifice'});assert.equal((await call('state')).state.gameCode,null);
 await call('notes',{token:t,bank:'s3-cost',text:'Evening'});
 assert.deepEqual((await call('me',{token:t})).notes,{departure:'Morning','s2-blockers':'Afternoon','s3-cost':'Evening'});
 assert.equal((await call('pollHistory',{hostCode:'test-host',session:'2'})).results['s2-voice-retaliate'][1],1);
 assert.equal(rows.votes.length,1);
 assert.ok((await call('state')).state.revealed.includes('departure'));
 assert.equal((await take('1','startSession')).state.session,'1');
});

test('item reveals are synchronized, bounded, archived without spoilers and reset on manual take',async()=>{
 const {call}=fixture(),hostCode='test-host';let rev=0;
 const take=async(kind,extra={})=>{const r=await call('take',{hostCode,revision:rev,session:'2',kind,...extra});if(r.ok)rev=r.state.revision;return r};
 await take('startSession');
 const cue='s2-opening-choices';
 let r=await take('cue',{cue});
 assert.equal(r.state.itemIndex,0);
 assert.equal(r.state.itemProgress[cue],0);
 assert.equal((await take('item',{index:2})).status,400);
 assert.equal((await take('item',{index:1})).state.itemIndex,1);
 assert.equal((await call('state')).state.itemIndex,1);
 assert.equal((await take('item',{index:0})).state.itemProgress[cue],1);
 assert.equal((await take('timer',{minutes:2})).state.itemIndex,0);
 assert.equal((await take('item',{index:1})).status,409);
 await take('timerEnd');
 await take('item',{index:1});
 await take('item',{index:2});
 await take('item',{index:3});
 assert.equal((await take('item',{index:4})).status,400);
 r=await take('cue',{cue:'s2-opening-anchor'});
 assert.equal(r.state.itemIndex,0);
 assert.equal(r.state.itemProgress[cue],3);
 assert.ok(r.state.revealed.every(id=>Object.hasOwn(cues,id)));
 r=await take('cue',{cue});
 assert.equal(r.state.itemIndex,0);
 assert.equal(r.state.itemProgress[cue],3);
 assert.equal((await take('cue',{cue,itemIndex:3})).state.itemIndex,3);
 const {slideMarkup}=await import('../frontier/slide-layout.mjs');
 const {visibleText,sharedText}=await import('../frontier/item-reveal.mjs');
 for(const [i,[label,value]] of cues[cue].items.entries()){
  const html=slideMarkup(cues[cue],i);
  assert.ok(html.includes(value));assert.ok(html.includes('ITEM '+(i+1)+' / 4'));
  assert.ok(visibleText(cues[cue],i).includes(value));
  for(const [j,[,other]] of cues[cue].items.entries())if(i!==j)assert.ok(!html.includes(other));
  for(const [,other] of cues[cue].items.slice(i+1))assert.ok(!sharedText(cues[cue],i).includes(other));
 }
});

test('phone remote links and searchable banks are isolated to each session',async()=>{
 const {remoteHref,remoteSearch,remoteMarkup}=await import('../frontier/remote.mjs');
 const {sessions,cues}=await import('../frontier/content.mjs');
 for(const s of sessions){
  assert.equal(remoteHref(s.id),'/frontier/?view=remote&session='+s.id);
  assert.deepEqual(remoteSearch(s),s.order);
  for(const bank of s.banks)assert.ok(remoteSearch(s,bank).every(id=>(cues[id].bank||s.banks[0])===bank));
  const html=remoteMarkup(s);
  assert.ok(html.includes('data-session="'+s.id+'"'));
  assert.ok(html.includes('id="script-next"'));
  assert.ok(html.includes('id="host-login"'));
  assert.ok(html.includes('id="remote-slide-list"'));
  for(const id of ['teach','notes','questions','polls','people','more']){assert.ok(html.includes('id="remote-tab-'+id+'"'));assert.ok(html.includes('id="remote-'+id+'"'))}
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'DOM IDs are unique');
  assert.ok(html.includes('id="remote-live-title"'));assert.ok(html.includes('value="__live"'));
 }
 assert.ok(remoteSearch(sessions[1],'','choose your side').includes('s2-opening-choices'));
 assert.equal(remoteSearch(sessions[2],'s2-opening').length,0);
});

test('host participant roster contains only alphabetized checked-in names; public state and questions stay anonymous',async()=>{
 const {call,rows}=fixture(),a=token(),b=token();
 await call('join',{token:a,name:'Zoe Test',email:'zoe@example.test'});
 await call('join',{token:b,name:'Ari Test',email:'ari@example.test'});
 const host=await call('hostState',{hostCode:'test-host'});
 assert.equal(host.attendance,2);
 assert.deepEqual(host.participants,['Ari Test','Zoe Test']);
 assert.equal((await call('state')).participants,undefined);
 assert.equal((await call('hostState',{hostCode:'wrong'})).participants,undefined);
 assert.equal((await call('hostState',{hostCode:'wrong'})).status,403);
 assert.ok(!JSON.stringify(host).includes(a));
 assert.ok(!JSON.stringify(host).includes(rows.attendees[0].token_hash));
 assert.ok(!JSON.stringify(host).includes(rows.attendees[0].email_hash));
 assert.ok(!JSON.stringify(host).includes('zoe@example.test'));
});

test('remote zoom lock blocks pinch gestures, permits single touch and restores original viewport',async()=>{
 const {installRemoteZoomLock}=await import('../frontier/remote-zoom.mjs');
 const original='width=device-width,initial-scale=1,viewport-fit=cover';
 let content=original;const doc=new EventTarget(),classes=new Set();
 doc.querySelector=()=>({getAttribute:()=>content,setAttribute:(_,v)=>{content=v}});
 doc.body={classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)}};
 const lock=installRemoteZoomLock(doc);
 assert.equal(lock.locked,true);assert.ok(content.includes('maximum-scale=1'));assert.ok(classes.has('remote-zoom-locked'));
 function touch(n){const e=new Event('touchmove',{cancelable:true});Object.defineProperty(e,'touches',{value:Array(n).fill({})});doc.dispatchEvent(e);return e.defaultPrevented}
 assert.equal(touch(1),false);assert.equal(touch(2),true);
 const gesture=new Event('gesturestart',{cancelable:true});doc.dispatchEvent(gesture);assert.equal(gesture.defaultPrevented,true);
 lock.toggle();assert.equal(content,original);assert.equal(touch(2),false);assert.ok(!classes.has('remote-zoom-locked'));
 lock.toggle();assert.equal(touch(2),true);
});

test('named and anonymous Q&A: only host can publish, name consent is enforced, and return preserves cue',async()=>{
 const {call,rows}=fixture(),t=token(),named=randomUUID(),anon=randomUUID(),hostCode='test-host';
 await call('join',{token:t,name:'Test Youth',email:'test@example.test'});
 await call('question',{token:t,id:named,text:'Named question',anonymous:false,name:'Forged'});
 await call('question',{token:t,id:anon,text:'Anonymous question',anonymous:true});
 assert.equal(rows.questions[0].author_name,'Test Youth');assert.equal(rows.questions[1].author_name,null);
 assert.equal((await call('state')).state.question,null);
 assert.equal((await call('take',{kind:'showQuestion',questionId:named,revision:0})).status,403);
 let r=await call('take',{hostCode,kind:'showQuestion',questionId:named,revision:0});
 assert.equal(r.state.question.name,'Test Youth');assert.equal(r.state.cue,'welcome');
 assert.deepEqual((await call('state')).state.question,{id:named,body:'Named question',name:'Test Youth'});
 r=await call('take',{hostCode,kind:'showQuestion',questionId:named,anonymous:true,revision:1});assert.equal(r.state.question.name,null);
 r=await call('take',{hostCode,kind:'showQuestion',questionId:anon,anonymous:false,revision:2});assert.equal(r.state.question.name,null);
 r=await call('take',{hostCode,kind:'hideQuestion',revision:3});assert.equal(r.state.question,null);assert.equal(r.state.cue,'welcome');
 await call('take',{hostCode,kind:'showQuestion',questionId:anon,revision:4});
 await call('moderate',{hostCode,id:anon,status:'dismissed'});assert.equal((await call('state')).state.question,null);
 assert.equal((await call('take',{hostCode,kind:'showQuestion',questionId:anon,revision:6})).status,409);
 assert.equal((await call('question',{token:t,id:randomUUID(),text:'Bad',anonymous:'false'})).status,400);
});
