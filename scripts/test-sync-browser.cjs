// Optional isolated browser rehearsal: node scripts/test-sync-browser.cjs
// Requires Playwright and Chromium. Never connects to deployed services.
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const routes = JSON.parse(fs.readFileSync(path.join(root,'vercel.json'))).routes;
let row=null, failure=0, configFailures=0, writes=0, rejected=0, serial=0;
const events=[];
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://localhost');
  const json=(body,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body))};
  const body=async()=>{let s='';for await(const c of req)s+=c;return JSON.parse(s)};
  if(u.pathname==='/api/config'){
    if(configFailures-->0)return json({},503);
    return json({supabaseUrl:origin,supabaseAnonKey:'isolated-test'});
  }
  if(u.pathname==='/api/session-time')return json({now:Date.now()});
  if(u.pathname==='/rest/v1/sync_state'){
    if(req.method==='GET')return json(row?[row]:[]);
    const data=await body();if(failure>0){failure--;rejected++;return json({},503)}
    if(req.method==='PATCH'&&u.searchParams.get('updated_at')!=='eq.'+row?.updated_at||req.method==='POST'&&row)return json([]);
    row={...data,updated_at:new Date(Date.now()+serial++).toISOString()};writes++;return json([row]);
  }
  if(u.pathname==='/fake-events'){
    if(req.method==='POST'){events.push(await body());return json({ok:true})}
    return json({next:events.length,items:events.slice(Number(u.searchParams.get('after')||0))});
  }
  if(u.pathname.startsWith('/api/'))return json({questions:[],votes:[],ok:false});
  const dest=routes.find(r=>r.src===u.pathname)?.dest||u.pathname;
  const file=path.join(root,dest==='/'?'index.html':dest);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
let origin;
const fakeSDK=`window.supabase={createClient:()=>({channel(name){
 let cursor=null,timer,cb,statusHandler,busy=false;
 const channel={on(kind,filter,fn){if(kind==='broadcast')cb=fn;return channel},subscribe(fn){statusHandler=fn;setTimeout(()=>fn('SUBSCRIBED'),0);timer=setInterval(async()=>{if(busy)return;busy=true;try{const r=await fetch('/fake-events?after='+(cursor??0));const d=await r.json();if(cursor!==null)for(const e of d.items)if(e.name===name)cb?.({payload:e.payload});cursor=d.next}catch{}finally{busy=false}},100);return channel},async send(m){await fetch('/fake-events',{method:'POST',body:JSON.stringify({name,payload:m.payload})});return 'ok'},close(){clearInterval(timer)}};return channel},removeChannel:async c=>c.close()})};`;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const errors=[];
 async function screen(url,viewport,opts={}){
   const ctx=await browser.newContext({viewport,...opts});
   await ctx.route('**/*',async route=>{
     const u=route.request().url();
     if(u.startsWith(origin+'/'))return route.continue();
     if(u.includes('supabase-js')&&u.endsWith('supabase.min.js'))return route.fulfill({contentType:'text/javascript',body:fakeSDK});
     return route.abort();
   });
   const page=await ctx.newPage();page.on('pageerror',e=>errors.push(url+': '+e.message));await page.goto(origin+url);return {ctx,page};
 }
 const lesson='breaking-the-cycles-2026-11-12',q='?lesson='+lesson;
 const ready=p=>p.waitForFunction(()=>!!window.MinistryIpad?.getLesson());
 const waitCue=(p,i,id=lesson)=>p.waitForFunction(({i,id})=>window.MinistryIpad?.getState().slide===i&&window.MinistryIpad?.getLesson().id===id,{i,id},{timeout:15000});
 try{
   configFailures=1;
   const {page:ipad}=await screen('/mobile'+q,{width:1024,height:768},{hasTouch:true,isMobile:true});
   await ready(ipad);await ipad.locator('#ipad-next').click();
   const [confidence,projector,left,right]=await Promise.all(['/confidence','/projector','/scriptures','/scriptures'].map(u=>screen(u+q,{width:1920,height:1080})));
   const displays=[confidence.page,projector.page,left.page,right.page];await Promise.all(displays.map(ready));
   await ipad.waitForFunction(()=>document.querySelector('#ipad-sync')?.dataset.live==='yes');
   await ipad.waitForFunction(()=>MinistryIpad.getState().started);
   for(let i=0;!row&&i<40;i++)await new Promise(r=>setTimeout(r,100));assert.ok(row);
   failure=2; await ipad.evaluate(()=>{MinistryIpad.go(8);MinistryIpad.go(9);MinistryIpad.go(10)});
   await Promise.all(displays.map(p=>waitCue(p,10)));
   for(let i=0;JSON.parse(row.payload).state.slide!==10&&i<100;i++)await new Promise(r=>setTimeout(r,100));assert.equal(JSON.parse(row.payload).state.slide,10);assert.equal(rejected,2);
   assert.equal(await left.page.locator('#scripture-content').innerHTML(),await right.page.locator('#scripture-content').innerHTML());
   assert.match(await left.page.locator('#scripture-content').innerText(),/Se revela un error/i);
   assert.match(await confidence.page.locator('#conf-k').innerText(),/SLIDE 11/);
   await right.ctx.setOffline(true);await ipad.evaluate(()=>MinistryIpad.go(11));await waitCue(left.page,11);
   await right.ctx.setOffline(false);await right.page.evaluate(()=>window.dispatchEvent(new Event('online')));await waitCue(right.page,11);
   await ipad.evaluate(()=>MinistryIpad.toggleBlack());await projector.page.waitForFunction(()=>!document.querySelector('#p-black').classList.contains('hidden'));
   await ipad.evaluate(()=>MinistryIpad.toggleBlack());await projector.page.waitForFunction(()=>document.querySelector('#p-black').classList.contains('hidden'));
   await ipad.evaluate(()=>MinistryIpad.pushVerse(0));
   await Promise.all([left.page,right.page].map(p=>p.waitForFunction(()=>MinistryIpad.getState().scriptureCueMode==='manual'&&!!MinistryIpad.getState().scriptureOutput)));
   assert.equal(await left.page.locator('#scripture-content').innerHTML(),await right.page.locator('#scripture-content').innerHTML());
   await ipad.evaluate(()=>MinistryIpad.clearPresentedScripture());await Promise.all([left.page,right.page].map(p=>p.waitForFunction(()=>MinistryIpad.getState().scriptureCueMode==='slide')));
   const timer=await ipad.evaluate(()=>MinistryIpad.getState().startedAt);await confidence.page.reload();await waitCue(confidence.page,11);assert.equal(await confidence.page.evaluate(()=>MinistryIpad.getState().startedAt),timer);
   const stale=JSON.parse(row.payload);stale.state.slide=1;stale.state.ts-=1000;stale.ts-=1000;
   await projector.page.evaluate(m=>{const b=new BroadcastChannel('ministry-unified-v2');b.postMessage(m);b.close()},stale); // same-tab channel delivered to engine
   await new Promise(r=>setTimeout(r,300));await waitCue(projector.page,11);
   console.log('PASS iPad, confidence, projector, two Spanish TVs: failed writes, reconnect, stale cue, blackout, timer');
   // AD26 uses a newly generated pairing token, and distinct browser contexts.
   const {page:op}=await screen('/ad26/operator.html',{width:1024,height:768},{hasTouch:true});
   const paired=await op.locator('#url').inputValue();
   const receiver=await screen(paired.slice(origin.length),{width:1920,height:1080});
   await op.locator('#output-count').evaluate(el=>{el.value='2';el.dispatchEvent(new Event('change',{bubbles:true}))});
   const mirrorURL=new URL(paired);mirrorURL.searchParams.set('output','2');
   const mirror=await screen(mirrorURL.href.slice(origin.length),{width:1920,height:1080});
   for(const [id,index] of [['journey',4],['word',3],['relationships',5]]){
     await op.locator('[data-lesson="'+id+'"]').click();
     await op.waitForFunction(()=>document.querySelector('#connection').dataset.live==='true',null,{timeout:30000});
     await op.locator('.slide-tile[data-index="'+index+'"]').click();
     await op.waitForFunction(i=>document.querySelector('.slide-tile.on-air')?.dataset.index===String(i),index,{timeout:20000});
     await receiver.page.waitForFunction(i=>document.querySelector('#deck').contentWindow.AD26ScreenPlayer?.status().index===i,index,{timeout:20000});
     await mirror.page.waitForFunction(i=>document.querySelector('#deck').contentWindow.AD26ScreenPlayer?.status().index===i&&document.querySelector('#black').hidden,index,{timeout:20000});
     await op.locator('#black').click();await Promise.all([receiver.page,mirror.page].map(p=>p.waitForFunction(()=>!document.querySelector('#black').hidden)));
     await op.locator('#black').click();await Promise.all([receiver.page,mirror.page].map(p=>p.waitForFunction(()=>document.querySelector('#black').hidden)));
     if(id!=='relationships'){
       await receiver.page.reload();
       await receiver.page.waitForFunction(i=>document.querySelector('#deck').contentWindow.AD26ScreenPlayer?.status().index===i&&document.querySelector('#black').hidden,index,{timeout:20000});
       console.log('PASS AD26 '+id+' receiver reload retained active cue');
     }
     console.log('PASS AD26 '+id+' paired cue '+(index+1)+' and blackout/restore');
   }
   console.log('Persisted before reload:',row&&JSON.parse(row.payload).state.lessonId,row&&JSON.parse(row.payload).state.slide);
   await receiver.page.reload();await op.waitForFunction(()=>document.querySelector('#connection').dataset.live==='true',null,{timeout:30000});
   try{await receiver.page.waitForFunction(()=>document.querySelector('#deck').contentWindow.AD26ScreenPlayer?.status().index===5,null,{timeout:20000});}
   catch(e){console.error('Reload state',await receiver.page.evaluate(()=>({src:document.querySelector('#deck').src,player:document.querySelector('#deck').contentWindow.AD26ScreenPlayer?.status(),outbox:!!sessionStorage.getItem('ministry.sync.outbox.v1.projector.ad26')})),row&&JSON.parse(row.payload).state.lessonId,row&&JSON.parse(row.payload).state.slide);throw e;}
   console.log('PASS AD26 Relationships receiver reload retained active cue');
   assert.deepEqual(errors,[]);console.log('No uncaught page errors. Mock persisted writes:',writes);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
