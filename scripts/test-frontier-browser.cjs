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
 const overflow=[],alignment=[];let count=0,items=0;
 for(const session of ['1','2','3']){
  const p=await page(1920,1080,base+'preview&session='+session);
  await p.locator('#preview-select').waitFor();
  const fonts=await p.evaluate(async()=>{await Promise.all([document.fonts.load('700 40px "Frontier Oswald"'),document.fonts.load('italic 700 40px "Frontier Barlow"')]);return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)});
  assert(fonts.some(f=>f.includes('Frontier Oswald')));assert(fonts.some(f=>f.includes('Frontier Barlow')));
  const ids=await p.locator('#preview-select option').evaluateAll(a=>a.map(x=>x.value));
  for(const id of ids){
   await p.selectOption('#preview-select',id);
   do {
   const result=await p.evaluate(()=>{
    const s=document.querySelector('.display-stage'),r=s.getBoundingClientRect(),f=s.querySelector('.slide-footer').getBoundingClientRect(),rail=r.left+parseFloat(getComputedStyle(s).paddingLeft);
    const children=[...s.children].map(e=>({k:e.className||e.tagName,r:e.getBoundingClientRect().toJSON()}));
    const bad=children.filter(e=>e.k!=='slide-footer'&&(e.r.bottom>f.top+2||e.r.top<r.top-2||e.r.right>r.right+2));
    return {bad,offRail:children.filter(e=>Math.abs(e.r.left-rail)>2)};
   });const bad=result.bad;
   if(result.offRail.length)alignment.push({id,offRail:result.offRail});
   if(bad.length)overflow.push({id,bad});items++;
   if(!(await p.locator('#preview-next').innerText()).includes('NEXT ITEM'))break;
   await p.click('#preview-next');
   }while(true);
   count++;
  }
  await p.context().close();
 }
 console.log('Layout:',count,'slides;',items,'render states; overflow:',JSON.stringify(overflow),'alignment:',JSON.stringify(alignment));
 const m=await page(390,844,base+'preview&session=1');
 await m.locator('#preview-select').waitFor();await m.selectOption('#preview-select','opening-roadmap');
 await m.evaluate(()=>document.fonts.ready);
 assert(await m.evaluate(()=>{const s=document.querySelector('.display-stage'),c=s.querySelector('h1');return c&&Math.abs(c.getBoundingClientRect().left-s.getBoundingClientRect().left-parseFloat(getComputedStyle(s).paddingLeft))<2}));
 await m.context().close();
 const h=await page(1024,768,base+'host&session=2');h.on('dialog',d=>d.accept());
 assert(await h.locator('#script-next').isDisabled());
 await h.fill('#host-code','test-only');await h.click('#host-login button');await h.locator('#host-ready').waitFor();
 assert(await h.locator('#script-next').isDisabled());
 await h.click('#activate-session');await h.waitForFunction(()=>document.querySelector('#script-current').textContent==='Led by the Spirit');
 const d=await page(1920,1080,base+'display');await d.waitForFunction(()=>document.querySelector('.display-stage h1')?.textContent==='Led by the Spirit');
 const phone=await page(390,844,base+'join');await phone.fill('input[name=name]','Test Youth');await phone.fill('input[name=email]','qa@example.test');await phone.click('#join-form button');await phone.waitForFunction(()=>document.querySelector('#portal-live')?.textContent.includes('SESSION II'));
 await h.click('#script-next');await h.waitForFunction(()=>document.querySelector('#script-current').textContent==='Agree or disagree');
 await h.click('#script-next');await h.waitForFunction(()=>document.querySelector('#script-current').textContent==='Choose your side');
 await d.locator('.item-focus').waitFor();
 assert.equal(await d.locator('.item-focus article').count(),1);
 assert((await d.locator('.item-focus').innerText()).includes('I would rather know my future'));
 assert(!(await d.locator('.item-focus').innerText()).includes('giving advice'));
 await phone.waitForFunction(()=>document.querySelector('#portal-live').textContent.includes('I would rather know my future'));
 assert((await h.locator('#script-next').innerText()).includes('NEXT ITEM'));
 await h.click('#script-next');
 await d.waitForFunction(()=>document.querySelector('.item-focus')?.textContent.includes('I find giving advice'));
 await phone.waitForFunction(()=>document.querySelector('#portal-live').textContent.includes('I find giving advice'));
 assert(!(await phone.locator('#shared').textContent()).includes('Sometimes I pray'));
 assert.equal(await h.locator('#script-current').textContent(),'Choose your side');
 await h.click('#script-prev');
 await d.waitForFunction(()=>document.querySelector('.item-focus')?.textContent.includes('I would rather know my future'));
 for(let i=2;i<=4;i++){await h.click('#script-next');await h.waitForFunction(n=>document.querySelector('#script-progress').textContent.includes('ITEM '+n+' / 4'),i)}
 assert((await h.locator('#script-next').innerText()).includes('NEXT SLIDE'));
 await h.click('#script-next');await h.waitForFunction(()=>document.querySelector('#script-current').textContent==='Romans 8:14');
 await h.click('#script-prev');await h.waitForFunction(()=>document.querySelector('#script-progress').textContent.includes('ITEM 4 / 4'));
 await h.selectOption('#cue-jump','s2-opening-choices');await h.click('#take-jump');await h.waitForFunction(()=>document.querySelector('#script-progress').textContent.includes('ITEM 1 / 4'));
 await h.selectOption('#cue-jump','s2-voice-retaliate');await h.click('#take-jump');await phone.locator('#portal-poll .poll-option').first().waitFor();
 await phone.locator('#portal-poll .poll-option').nth(1).click();await h.waitForFunction(()=>document.querySelector('#host-poll').textContent.includes('100% (1)'));
 await h.locator('#host-poll').locator('..').locator('[data-action=closePoll]').click();await phone.waitForFunction(()=>document.querySelector('#portal-poll').textContent.includes('100% (1)'));
 await phone.selectOption('#note-bank-select','s2-blockers');await phone.fill('#notes-input','Afternoon private note');await phone.waitForFunction(()=>document.querySelector('#note-status').textContent==='Notes saved privately.');
 assert.equal(await phone.locator('#question-anonymous').isChecked(),false);await phone.check('#question-anonymous');await phone.fill('#question-input','Test anonymous question');await phone.click('#question-form button');await h.locator('#questions .question').waitFor();assert((await h.locator('#questions').innerText()).includes('Test anonymous question'));
 await h.locator('#questions [data-show-question]').first().click();
 await d.locator('.question-attribution').waitFor();assert.equal(await d.locator('.question-attribution').textContent(),'ANONYMOUS');
 await phone.locator('#portal-question-live').waitFor();
 await h.click('#script-next');await d.locator('.question-attribution').waitFor({state:'detached'});
 await h.locator('#questions [data-status=answered]').first().click();await h.locator('#questions .question').waitFor({state:'detached'});
 await phone.uncheck('#question-anonymous');await phone.fill('#question-input','Named question');await phone.click('#question-form button');
 await h.locator('#questions .question').waitFor();await h.locator('#questions [data-show-question]').first().click();
 await d.locator('.question-attribution').waitFor();assert.equal(await d.locator('.question-attribution').textContent(),'Test Youth');
 await h.locator('#questions [data-anonymous=true]').click();await d.waitForFunction(()=>document.querySelector('.question-attribution')?.textContent==='ANONYMOUS');
 await h.locator('#questions [data-status=answered]').first().click();await d.locator('.question-attribution').waitFor({state:'detached'});
 await h.click('[data-session="3"]');assert(await h.locator('#script-next').isDisabled());
 await h.click('#activate-session');await h.waitForFunction(()=>document.querySelector('#script-current').textContent==='Beyond the Frontier');await phone.waitForFunction(()=>document.querySelector('#portal-live').textContent.includes('SESSION III'));
 await h.selectOption('#cue-jump','s3-reset-timer');await h.click('#take-jump');await d.locator('#clock').waitFor();
 await h.selectOption('#cue-jump','s3-commission-send');await h.click('#take-jump');await d.waitForFunction(()=>document.querySelector('.scripture-reference')?.textContent.includes('Isaiah 6:8'));
 await phone.reload();await phone.locator('#note-bank-select').waitFor();await phone.selectOption('#note-bank-select','s2-blockers');assert.equal(await phone.locator('#notes-input').inputValue(),'Afternoon private note');

 // The separate phone remote shares host state but starts scoped/locked.
 const remote=await page(390,844,base+'remote&session=1');remote.on('dialog',dialog=>dialog.accept());
 async function checkPhone(){
  assert(await remote.evaluate(()=>{const d=document.querySelector('.remote-dock').getBoundingClientRect(),b=document.querySelector('#script-next').getBoundingClientRect();return document.documentElement.scrollWidth<=window.innerWidth+1&&d.bottom<=window.innerHeight+1&&b.height>=60&&b.right<=window.innerWidth+1}));
 }
 await remote.locator('.remote-shell').waitFor();await checkPhone();assert(await remote.locator('#script-next').isDisabled());
 assert((await remote.locator('meta[name="viewport"]').getAttribute('content')).includes('maximum-scale=1'));
 assert(!(await phone.locator('meta[name="viewport"]').getAttribute('content')).includes('maximum-scale'));
 assert(!(await h.locator('meta[name="viewport"]').getAttribute('content')).includes('maximum-scale'));
 assert(await remote.evaluate(()=>{const e=new Event('gesturestart',{cancelable:true});document.dispatchEvent(e);return e.defaultPrevented&&getComputedStyle(document.querySelector('#script-next')).touchAction==='none'}));
 await remote.click('#remote-tab-more');await remote.click('#remote-zoom-toggle');
 assert(!(await remote.locator('meta[name="viewport"]').getAttribute('content')).includes('maximum-scale'));
 assert(await remote.evaluate(()=>{const e=new Event('gesturestart',{cancelable:true});document.dispatchEvent(e);return !e.defaultPrevented}));
 await remote.click('#remote-zoom-toggle');assert((await remote.locator('meta[name="viewport"]').getAttribute('content')).includes('maximum-scale=1'));
 await remote.click('#remote-tab-people');assert((await remote.locator('#participants-list').textContent()).includes('Connect as host'));
 await remote.fill('#host-code','test-only');await remote.click('#host-login button');
 await remote.locator('#remote-activate-panel').waitFor();assert(await remote.locator('#script-next').isDisabled());
 await remote.waitForFunction(()=>document.querySelector('#participants-list').textContent.includes('Test Youth'));
 const guest=await page(390,844,base+'join');await guest.fill('input[name=name]','Another Youth');await guest.fill('input[name=email]','another@example.test');await guest.click('#join-form button');
 await remote.waitForFunction(()=>document.querySelector('#participants-list').textContent.includes('Another Youth'));
 assert.equal(await remote.locator('#participants-count').textContent(),'(2)');
 assert(!(await guest.locator('body').textContent()).includes('Test Youth'));
 await guest.context().close();
 await remote.click('#activate-session');await remote.waitForFunction(()=>document.querySelector('#remote-dock-status').textContent==='● LIVE');
 await remote.click('#remote-tab-teach');await remote.fill('#remote-search','the expedition');
 await remote.locator('[data-cue="opening-roadmap"]').click();
 await remote.waitForFunction(()=>document.querySelector('#script-progress').textContent.includes('ITEM 1 / 6'));
 await remote.click('#script-next');await remote.waitForFunction(()=>document.querySelector('#script-progress').textContent.includes('ITEM 2 / 6'));
 await remote.click('#remote-tab-teach');assert((await remote.locator('#remote-current-title').innerText()).includes('THE EXPEDITION'));await checkPhone();
 await remote.click('#script-prev');await remote.waitForFunction(()=>document.querySelector('#script-progress').textContent.includes('ITEM 1 / 6'));
 await remote.locator('.remote-session-picker summary').click();await remote.locator('.remote-session-link').nth(1).click();await remote.locator('#remote-activate-panel').waitFor();assert((await remote.locator('meta[name="viewport"]').getAttribute('content')).includes('maximum-scale=1'));
 assert(await remote.locator('#script-next').isDisabled());await remote.click('#activate-session');
 await remote.waitForFunction(()=>document.querySelector('#remote-dock-status').textContent==='● LIVE');
 await remote.click('#remote-tab-teach');await remote.fill('#remote-search','Choose your side');await remote.locator('[data-cue="s2-opening-choices"]').click();
 await remote.waitForFunction(()=>document.querySelector('#script-progress').textContent.includes('ITEM 1 / 4'));
 await remote.click('#script-next');await remote.waitForFunction(()=>document.querySelector('#script-progress').textContent.includes('ITEM 2 / 4'));
 await d.waitForFunction(()=>document.querySelector('.item-focus')?.textContent.includes('I find giving advice'));
 await remote.click('#remote-tab-polls');await remote.selectOption('#remote-poll-select','s2-voice-retaliate');
 await remote.click('[data-remote-action="openPoll"]');await remote.waitForFunction(()=>document.querySelector('#host-poll').textContent.includes('Open'));
 await remote.locator('#remote-polls [data-action="closePoll"]').click();await remote.waitForFunction(()=>document.querySelector('#host-poll').textContent.includes('Closed'));
 await remote.locator('#remote-polls [data-action="hidePoll"]').click();await remote.waitForFunction(()=>document.querySelector('#host-poll').textContent.includes('No active poll'));
 await remote.locator('.remote-session-picker summary').click();await remote.locator('.remote-session-link').nth(2).click();await remote.locator('#remote-activate-panel').waitFor();await remote.click('#activate-session');
 await remote.waitForFunction(()=>document.querySelector('#remote-dock-status').textContent==='● LIVE');
 for(const [width,height] of [[320,720],[390,844],[768,1024],[1024,768]]){await remote.setViewportSize({width,height});await checkPhone()}
 await remote.setViewportSize({width:844,height:390});assert(await remote.evaluate(()=>{const d=document.querySelector('.remote-dock').getBoundingClientRect();return d.top>=0&&d.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.remote-tabs button,.remote-dock-buttons button')].every(b=>b.getBoundingClientRect().height>=44)}));
 await remote.setViewportSize({width:390,height:844});await remote.click('#remote-tab-notes');assert(await remote.locator('#remote-guidance').isVisible());await remote.click('#remote-tab-questions');assert(await remote.locator('#question-panel').isVisible());
 await remote.click('#remote-tab-more');await remote.locator('#score-panel').waitFor();await remote.locator('#scores [data-score="1"][data-delta="1"]').click();assert((await remote.locator('#scores').textContent()).includes('Team 1 · 1'));
 await remote.click('#remote-tab-more');await remote.click('[data-timer="2"]');await d.locator('#clock').waitFor();
 await remote.locator('#remote-more [data-action="timerEnd"]').click();await remote.waitForFunction(()=>document.querySelector('#remote-more [data-action="timerEnd"]').disabled);
 await remote.click('[data-cue="black"]');await remote.waitForFunction(()=>document.querySelector('#remote-overlay').textContent.includes('BLACKED OUT'));
 await remote.locator('#remote-more [data-remote-action="restore"]').click();await remote.waitForFunction(()=>document.querySelector('#remote-overlay').classList.contains('hidden'));
 await remote.click('[data-action="lock"]');await remote.locator('#host-login').waitFor();assert(await remote.locator('#script-next').isDisabled());assert(!(await remote.locator('#participants-list').textContent()).includes('Test Youth'));
 await remote.context().close();
 console.log('Live flow passed. Page errors:',errors);
 assert.equal(overflow.length,0);assert.equal(alignment.length,0);assert.equal(errors.length,0);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
