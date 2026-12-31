import {createServer} from 'node:http';import {createHash} from 'node:crypto';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import assert from 'node:assert/strict';
import {makeHandler} from '../api/reflection.js';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
let row;const handler=makeHandler({SUPABASE_URL:'https://test.invalid',SUPABASE_SERVICE_ROLE_KEY:'test-key',REFLECTION_PRESENTER_TOKEN_HASH:createHash('sha256').update('a'.repeat(64)).digest('hex')},async(url,opts)=>{const q=new URL(url).searchParams;if(opts.method==='GET')return Response.json(row?[row]:[]);const body=JSON.parse(opts.body);if(opts.method==='POST')row=body;else if(q.get('revision')==='eq.'+row.revision)row={...row,...body};else return Response.json([]);return Response.json([row])});
const server=createServer(async(req,res)=>{const p=new URL(req.url,'http://localhost').pathname;if(p==='/api/reflection'){let b='';for await(const chunk of req)b+=chunk;return handler({method:req.method,body:b,headers:req.headers},{setHeader:(...a)=>res.setHeader(...a),status(n){res.statusCode=n;return this},json(x){res.setHeader('content-type','application/json');res.end(JSON.stringify(x))}})}try{const file=path.resolve('.','.'+p);res.setHeader('content-type',p.endsWith('.mjs')?'text/javascript':p.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file))}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/reflection/index.html?view=';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const host=await browser.newPage({viewport:{width:1024,height:768}}),projector=await browser.newPage({viewport:{width:1920,height:1080}}),attendee=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];for(const p of [host,projector,attendee])p.on('pageerror',e=>errors.push(e.message));
 await Promise.all([host.goto(base+'host#presenter='+'a'.repeat(64)),projector.goto(base+'projector'),attendee.goto(base+'attendee')]);
 await host.getByText('Presenter connected',{exact:true}).waitFor();assert.equal(await host.locator('input[type=password]').count(),0);assert.equal(new URL(host.url()).hash,'');await host.reload();await host.getByText('Presenter connected',{exact:true}).waitFor();
 await host.locator('[data-slide="3"]').first().click();await projector.getByRole('heading',{name:'What has God done in me this year?'}).waitFor();
 await host.getByRole('button',{name:'5 min'}).click();await projector.locator('[data-clock]').filter({hasText:/4:|5:/}).waitFor();
 await attendee.locator('#note-0').fill('private test');await attendee.reload();assert.equal(await attendee.locator('#note-0').inputValue(),'private test');
 assert.equal(JSON.stringify(row).includes('private test'),false);
 await host.getByRole('button',{name:'Next',exact:true}).click();await projector.getByText('Psalm 139:23–24 KJV').waitFor();assert.equal(await projector.locator('[data-clock]').textContent(),'');
 for(let i=0;i<13;i++){await host.locator('[data-slide="'+i+'"]').first().click();await projector.waitForTimeout(1650);assert.equal(await projector.evaluate(()=>{const deck=document.querySelector('.deck'),content=deck.querySelector('.deck-content'),head=deck.querySelector('.deckheader'),foot=deck.querySelector('.deckfooter');const r=content.getBoundingClientRect(),d=deck.getBoundingClientRect();return document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight||content.scrollWidth>content.clientWidth+2||r.top<head.getBoundingClientRect().bottom-1||r.bottom>foot.getBoundingClientRect().top+1||r.left<d.left||r.right>d.right}),false,'slide '+i)}
 assert.equal(await attendee.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
 console.log('Browser: one-tap presenter connection and reload, projector sync, countdown, private note persistence, all 13 slide bounds, mobile width passed');
}finally{await browser.close();server.close()}
