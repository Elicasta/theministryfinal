const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const base='http://127.0.0.1:8765/frontier/?view=';
const server=spawn(process.execPath,['scripts/frontier-test-server.mjs',process.cwd()],{stdio:['ignore','pipe','inherit']});
(async()=>{
 await new Promise((resolve,reject)=>{server.stdout.on('data',s=>{if(String(s).includes('listening'))resolve()});server.on('exit',code=>reject(Error('Server exited '+code)))});
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 const errors=[];async function page(w,h,url){const ctx=await browser.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);return p}
 const overflow=[];let count=0;
 for(const session of ['1','2','3']){
  const p=await page(1920,1080,base+'preview&session='+session);
  await p.locator('#preview-select').waitFor();
  const ids=await p.locator('#preview-select option').evaluateAll(a=>a.map(x=>x.value));
  for(const id of ids){
   await p.selectOption('#preview-select',id);
   const bad=await p.evaluate(()=>{const s=document.querySelector('.display-stage'),r=s.getBoundingClientRect(),f=s.querySelector('.slide-footer').getBoundingClientRect();return [...s.children].filter(e=>!e.matches('.slide-footer,.chapter-index')).map(e=>({k:e.className||e.tagName,r:e.getBoundingClientRect().toJSON()})).filter(e=>e.r.bottom>f.top+2||e.r.top<r.top-2||e.r.right>r.right+2)});
   if(bad.length)overflow.push({id,bad});count++;
  }
  await p.context().close();
 }
 console.log('Layout:',count,'slides; overflow:',JSON.stringify(overflow));
 const h=await page(1024,768,base+'host&session=2');h.on('dialog',d=>d.accept());
 assert(await h.locator('#script-next').isDisabled());
 await h.fill('#host-code','test-only');await h.click('#host-login button');await h.locator('#host-ready').waitFor();
 assert(await h.locator('#script-next').isDisabled());
 await h.click('#activate-session');await h.waitForFunction(()=>document.querySelector('#script-current').textContent==='Led by the Spirit');
 const d=await page(1920,1080,base+'display');await d.waitForFunction(()=>document.querySelector('.display-stage h1')?.textContent==='Led by the Spirit');
 const phone=await page(390,844,base+'join');await phone.fill('input[name=name]','Test Youth');await phone.fill('input[name=email]','qa@example.test');await phone.click('#join-form button');await phone.waitForFunction(()=>document.querySelector('#portal-live')?.textContent.includes('SESSION II'));
 await h.click('#script-next');await h.waitForFunction(()=>document.querySelector('#script-current').textContent==='Agree or disagree');
 await h.selectOption('#cue-jump','s2-voice-retaliate');await h.click('#take-jump');await phone.locator('#portal-poll .poll-option').first().waitFor();
 await phone.locator('#portal-poll .poll-option').nth(1).click();await h.waitForFunction(()=>document.querySelector('#host-poll').textContent.includes('100% (1)'));
 await h.locator('#host-poll').locator('..').locator('[data-action=closePoll]').click();await phone.waitForFunction(()=>document.querySelector('#portal-poll').textContent.includes('100% (1)'));
 await phone.selectOption('#note-bank-select','s2-blockers');await phone.fill('#notes-input','Afternoon private note');await phone.waitForFunction(()=>document.querySelector('#note-status').textContent==='Notes saved privately.');
 await phone.fill('#question-input','Test anonymous question');await phone.click('#question-form button');await h.locator('#questions .question').waitFor();assert((await h.locator('#questions').innerText()).includes('Test anonymous question'));
 await h.locator('#questions button').first().click();
 await h.click('[data-session="3"]');assert(await h.locator('#script-next').isDisabled());
 await h.click('#activate-session');await h.waitForFunction(()=>document.querySelector('#script-current').textContent==='Beyond the Frontier');await phone.waitForFunction(()=>document.querySelector('#portal-live').textContent.includes('SESSION III'));
 await h.selectOption('#cue-jump','s3-reset-timer');await h.click('#take-jump');await d.locator('#clock').waitFor();
 await h.selectOption('#cue-jump','s3-commission-send');await h.click('#take-jump');await d.waitForFunction(()=>document.querySelector('.scripture-reference')?.textContent.includes('Isaiah 6:8'));
 await phone.reload();await phone.locator('#note-bank-select').waitFor();await phone.selectOption('#note-bank-select','s2-blockers');assert.equal(await phone.locator('#notes-input').inputValue(),'Afternoon private note');
 console.log('Live flow passed. Page errors:',errors);
 assert.equal(overflow.length,0);assert.equal(errors.length,0);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
