import {test} from 'node:test';
import assert from 'node:assert/strict';
import {questions,slides,initial,transition,secondsLeft} from '../reflection/content.mjs';
import {makeHandler} from '../api/reflection.js';
test('five exact questions, supporting scriptures and timer behavior',()=>{
 assert.equal(questions.length,5);assert.equal(slides.length,13);
 assert.deepEqual(questions.map(q=>q.question),['What has God done in me this year?','What has this year revealed about me?','What am I carrying that I need to surrender?','What have I neglected that I need to restore?','Who am I becoming, and is that who God wants me to become?']);
 assert.throws(()=>transition(initial,{kind:'timer',minutes:5}));assert.throws(()=>transition(initial,{kind:'slide',slide:13}));
 assert.equal(transition({slide:3},{kind:'timer',minutes:5},1000).deadline,301000);
 assert.equal(secondsLeft(301000,1000),300);assert.equal(secondsLeft(301000,302000),0);
 assert.equal(transition({slide:3,deadline:301000},{kind:'slide',slide:4}).deadline,null)
});
test('server: unauthorized writes, isolated room id, stale writes, validation, no attendee text',async()=>{
 let row;let writes=0;
 const env={SUPABASE_SERVICE_ROLE_KEY:'test-key',SUPABASE_URL:'https://test.invalid',FRONTIER_HOST_CODE:'test-code'};
 const fetcher=async(url,opts)=>{assert.match(url,/ad26_relationships_relay/);const q=new URL(url).searchParams; if(opts.method==='GET'){assert.match(q.get('owner_hash'),/^eq\.[a-f0-9]{64}$/);return Response.json(row?[row]:[])}writes++;const body=JSON.parse(opts.body);if(opts.method==='POST')row=body;else if(q.get('revision')==='eq.'+row.revision)row={...row,...body};else return Response.json([]);return Response.json([row])};
 const handler=makeHandler(env,fetcher);
 async function call(body){let status=200,result;await handler({method:'POST',body},{setHeader(){},status(n){status=n;return this},json(r){result=r;return this}});return {status,...result}}
 assert.equal((await call({action:'state'})).state.slide,0);assert.equal(writes,0);
 let getResult;await handler({method:'GET'},{setHeader(){},status(){return this},json(r){getResult=r}});assert.equal(getResult.state.slide,0);assert.equal(writes,0);
 assert.equal((await call({action:'take',kind:'slide',slide:3,revision:0,code:'wrong'})).status,403);
 assert.equal((await call({action:'unlock',code:'test-code'})).status,200);assert.equal(writes,0);
 assert.equal((await call({action:'take',kind:'slide',slide:3,revision:0,code:'test-code'})).state.slide,3);
 assert.equal((await call({action:'take',kind:'slide',slide:4,revision:0,code:'test-code'})).status,409);
 assert.equal((await call({action:'take',kind:'timer',minutes:5,revision:1,code:'test-code'})).status,200);
 assert.ok((await call({action:'state'})).state.deadline>Date.now());assert.equal((await call({action:'notes',text:'secret',code:'test-code'})).status,400);
 assert.deepEqual(Object.keys((await call({action:'state'})).state).sort(),['deadline','revision','slide']);
 assert.equal(writes,2);
});
