import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const src=readFileSync(new URL('../engine/engine.js',import.meta.url),'utf8');
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const cue=(ts,slide,lessonId='A')=>({type:'state',room:'room',ts,state:{ts,slide,lessonId}});
function fixture(storage=new Map()){
 const timers=[],renders=[],statuses=[],requests=[];
 let row=null,fail=0,conflict=null;
 const ctx={
  AbortController,URLSearchParams,Date,Math,
  setTimeout:(fn,ms)=>{const t={fn,ms};timers.push(t);return t},clearTimeout:()=>{},
  window:{MinistryLessonLoader:{get:async id=>({id,title:id})}},document:{},localStorage:{setItem(){}},sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  markSync:(_,label)=>statuses.push(label),theme(){},buildForView(){},render(){renders.push(api.snapshot())},
  fetch:async(url,opts)=>{
   const method=opts.method||'GET';requests.push(method);
   const response=(data,ok=true)=>({ok,status:ok?200:503,json:async()=>data});
   if(method==='GET')return response(row?[row]:[]);
   if(fail-->0)return response({},false);
   if(conflict){row=conflict;conflict=null;return response([])}
   if(method==='PATCH')assert.equal(new URL(url).searchParams.get('updated_at'),'eq.'+row.updated_at);
   row={...JSON.parse(opts.body),updated_at:'server-token'};return response([row]);
  }
 };
 const api=new Script(`const TYPE='state',ROOM='room',SYNC_ID=1,ad26Screen=false,view='presenter';
 let lesson={id:'A'},state={lessonId:'A',slide:0},lastTs=0,sbUrl='https://mock.invalid',sbKey='mock',bc=null,rtChannel=null;
 `+slice('let queuedSyncState=','// A lightweight server clock')+
 slice('// Use the row\'s server-generated','let classEmail=')+
 slice('async function handle(msg)','const classLabels=')+
 `function sessionNow(){return 1000}({handle,send,flushSyncState,restoreOutbox, snapshot:()=>({id:lesson.id,slide:state.slide,lastTs,queued:queuedSyncState?.ts,pending:syncTimestamp(pendingIncoming)}),queue:m=>{setQueuedSync(m);lastTs=m.ts},retry:()=>{syncRetry=null;return flushSyncState()}})`).runInNewContext(ctx);
 return {api,ctx,renders,statuses,requests,fail:n=>fail=n,row:()=>row,remote:m=>row={payload:JSON.stringify(m),updated_at:'server-token'},conflict:m=>conflict={payload:JSON.stringify(m),updated_at:'remote-token'}};
}
test('failed persistence retains newest cue; successful retry does not replay obsolete cue',async()=>{
 const f=fixture();f.fail(1);f.api.queue(cue(100,1));await f.api.flushSyncState();
 assert.equal(f.api.snapshot().queued,100);assert.match(f.statuses.at(-1),/retrying/);
 f.api.queue(cue(101,2));await f.api.retry();assert.equal(JSON.parse(f.row().payload).state.slide,2);assert.equal(f.api.snapshot().queued,undefined);
});
test('compare-and-swap conflict followed by retry adopts newer persisted cue',async()=>{
 const f=fixture();f.remote(cue(10,0));f.api.queue(cue(100,1));f.conflict(cue(101,4));
 await f.api.flushSyncState();assert.equal(f.api.snapshot().queued,100);
 await f.api.retry();assert.equal(f.api.snapshot().slide,4);assert.equal(f.api.snapshot().queued,undefined);assert.equal(JSON.parse(f.row().payload).ts,101);
 assert.deepEqual(f.requests,['GET','PATCH','GET']);
});
test('out-of-order fetch completion cannot replace newer lesson and cue',async()=>{
 const f=fixture();let release;f.ctx.window.MinistryLessonLoader.get=id=>id==='B'?new Promise(r=>release=r):Promise.resolve({id});
 const slow=f.api.handle(cue(20,3,'B'));await f.api.handle(cue(21,7,'C'));release({id:'B'});await slow;
 assert.equal(f.api.snapshot().id,'C');assert.equal(f.api.snapshot().slide,7);assert.equal(f.renders.length,1);
 await f.api.handle(cue(19,2,'A'));assert.equal(f.api.snapshot().id,'C');
});
test('failed lesson read keeps previous coherent screen and same cue can retry',async()=>{
 const f=fixture();let attempts=0;f.ctx.window.MinistryLessonLoader.get=async id=>{if(!attempts++)throw Error('offline');return {id}};
 const msg=cue(20,3,'B');await f.api.handle(msg);assert.equal(f.api.snapshot().id,'A');assert.equal(f.api.snapshot().lastTs,0);
 await f.api.handle(msg);assert.equal(f.api.snapshot().id,'B');assert.equal(f.api.snapshot().slide,3);assert.equal(f.api.snapshot().lastTs,20);
});

test('an interrupted write survives a same-tab reload and clears after persistence',async()=>{
 const storage=new Map(),first=fixture(storage);first.fail(1);first.api.queue(cue(100,2));await first.api.flushSyncState();
 const reopened=fixture(storage);await reopened.api.restoreOutbox();assert.equal(reopened.api.snapshot().slide,2);
 await reopened.api.flushSyncState();assert.equal(JSON.parse(reopened.row().payload).state.slide,2);assert.equal(storage.size,0);
});
test('legacy fractional clock timestamps remain valid',async()=>{
 const f=fixture();await f.api.handle(cue(20.5,4));assert.equal(f.api.snapshot().slide,4);
});
