import {slides,questions,initial,secondsLeft,elapsedSeconds,transition} from './content.mjs';
const app=document.getElementById('app'), mode=new URLSearchParams(location.search).get('view')||'home';
const url=view=>'/reflection/index.html?view='+view;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state={...initial},offset=0,busy=false,connected=false,notice='',syncing=false;
const floor=mode==='floor'||mode==='confidence';
const local=mode==='preview',host=mode==='host'||mode==='manuscript'||local;
const button=(name,attrs='')=>'<button '+attrs+'>'+name+'</button>';
const label=s=>s.type==='question'?s.question:s.type==='scripture'?s.ref:s.title;
const clickerHeld=()=>secondsLeft(state.deadline,Date.now()+offset)>0;
const timer=()=>{const n=secondsLeft(state.deadline,Date.now()+offset);return n===null?'':Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
function slideHtml(){
 const s=slides[state.slide]||slides[0],paper=s.type==='scripture';
 const question=s.type==='question',number=question?String(s.questionIndex+1).padStart(2,'0'):'';
 const ticks=question?'<div class="ticks" aria-label="Question '+(s.questionIndex+1)+' of 5">'+questions.map((_,i)=>'<span class="'+(i<=s.questionIndex?'on':'')+'"></span>').join('')+'</div>':'';
 const top=question?'Reflection '+number+' / 05':s.type==='title'?'December 31, 2026':s.type==='closing'?'Consecration · 2027':s.questionIndex!=null?'Reflection '+String(s.questionIndex+1).padStart(2,'0')+' / Scripture':'Foundational Scripture';
 let body='';
 if(s.type==='title')body='<div class="deck-content title-composition"><p class="deck-kicker">A night of reflection</p><h1>Before We<br><em>Begin Again.</em></h1><p class="sub">'+esc(s.subtitle)+'</p></div><div class="year-mark" aria-hidden="true">2027</div>';
 else if(question)body='<div class="deck-content question-composition"><div class="question-number" aria-hidden="true">'+number+'</div><div class="question-main"><p class="deck-kicker">'+esc(s.section)+'</p><h1>'+esc(s.question)+'</h1></div></div>';
 else if(paper)body='<div class="deck-content scripture-composition"><div class="quote-mark" aria-hidden="true">“</div><div><div class="verse">“'+esc(s.verse)+'”</div><div class="ey ref">'+esc(s.ref)+' KJV</div></div></div>';
 else body='<div class="deck-content closing-composition"><h1>'+esc(s.title)+'<br><em>'+esc(s.subtitle)+'</em></h1><p class="closing-verse">“'+esc(s.verse)+'” <span class="ey">'+esc(s.ref)+' KJV</span></p></div>';
 return '<section class="deck deck-'+s.type+' '+(paper?'paper':'')+'"><header class="deckheader"><div class="ey">'+esc(top)+'</div><div class="deck-brand">Cornerstone Christian Fellowship</div></header>'+body+'<footer class="deckfooter"><div class="ey">'+(question?'Think. Write. Pray.':'Before We Begin Again')+'</div>'+ticks+'<div class="count" data-clock>'+timer()+'</div></footer></section>';
}
const elapsed=()=>{const n=elapsedSeconds(state.startedAt,Date.now()+offset);return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,'0')).join(':')};
function updateClock(){const teaching=document.getElementById('teaching-clock'),wall=document.getElementById('manuscript-wall-clock');if(teaching)teaching.textContent=elapsed();const floorTeaching=document.getElementById('floor-teaching-clock');if(floorTeaching)floorTeaching.textContent=elapsed();if(wall)wall.textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});document.querySelectorAll('[data-clock]').forEach(el=>el.textContent=timer());const clock=document.getElementById('floorclock'),remain=document.getElementById('displayremaining');if(clock)clock.textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});if(remain)remain.textContent=timer()||'--:--';const cue=document.getElementById('clicker-state');if(cue){const held=clickerHeld();cue.textContent=held?'Clicker paused · reflection timer running':'Clicker ready · next / previous';cue.dataset.held=String(held)}}
async function request(payload){
 const r=await fetch('/api/reflection',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),cache:'no-store',signal:AbortSignal.timeout(8000)});
 const j=await r.json();if(!r.ok)throw Error(j.error||'Sync unavailable');return j;
}
function adopt(j){offset=j.serverTime-Date.now();if(j.state.revision>=state.revision)state=j.state;}
async function sync(){
 if(local||syncing||busy)return;syncing=true;try{const before=state.revision;const was=connected;adopt(await request({action:'state'}));connected=true;if(!was&&host)notice='Live sync connected';if(!was||before!==state.revision){if(mode==='projector')renderProjector();else if(floor)renderConfidence();else if(host)renderHost();else if(mode==='attendee')updateLive();}}catch{connected=false;if(mode==='projector')renderProjector();else if(floor)renderConfidence();else if(host){notice='Sync unavailable. Reconnecting…';renderHost();}else if(mode==='attendee')updateLive();}finally{syncing=false}
}
function status(message){notice=message;const node=document.getElementById('status');if(node)node.textContent=message}
function links(){return '<div class="row"><a class="button" href="'+url('manuscript')+'">iPad manuscript</a><a class="button" href="'+url('projector')+'" target="_blank" rel="noopener">Projector</a><a class="button" href="'+url('floor')+'" target="_blank" rel="noopener">Confidence monitor</a><a class="button" href="'+url('attendee')+'" target="_blank" rel="noopener">Attendee reflections</a><a class="button" href="'+url('preview')+'">Rehearsal</a></div>'}
function renderHome(){app.innerHTML='<div class="shell"><div class="ey">Cornerstone Christian Fellowship · December 31, 2026</div><h1 style="margin-top:40px">Before We<br>Begin Again.</h1><p class="sub">Reflecting on 2026. Preparing for 2027.</p><div class="panel"><h2>Choose your view</h2><div class="row" style="margin-top:18px"><a class="button primary" href="'+url('host')+'">Presenter</a>'+links()+'</div></div><a class="muted" href="/lessons">Lesson library</a></div>'}
function renderProjector(){app.innerHTML=slideHtml()+'<div class="projection-status" '+(connected?'hidden':'')+'>Waiting for live sync</div>';document.title='Projector · Before We Begin Again'}
function renderConfidence(){
 const s=slides[state.slide],next=slides[state.slide+1],q=s.questionIndex!=null?questions[s.questionIndex]:null;
 const script=s.type==='question'?s.prompt+' '+s.facilitator:s.type==='scripture'?(q?'Read the scripture, then introduce the reflection question. '+q.facilitator:'Introduce the night with a moment of honest reflection and prayer.'):s.type==='closing'?'Close in prayer. Invite each person to choose one concrete step of surrender or restoration.':'Invite everyone to reflect honestly and privately as we prepare for the new year.';
 const main=s.type==='scripture'?'<h1 class="dtitle">'+esc(s.ref)+' KJV</h1><p class="dtext">'+esc(s.verse)+'</p>':s.type==='question'?'<h1 class="dtitle">'+esc(s.question)+'</h1>':'<h1 class="dtitle">'+esc(s.title)+'</h1><p class="dtext">'+esc(s.subtitle)+'</p>';
 app.innerHTML='<section class="display reflection-confidence"><header class="confidence-header"><span>CORNERSTONE CHRISTIAN FELLOWSHIP</span><span class="confidence-room">BEFORE WE BEGIN AGAIN</span><span class="confidence-live '+(!connected?'offline':'')+'">'+(connected?'LIVE':'OFFLINE · LAST CUE HELD')+'</span></header><div class="confidence-main"><section class="confidence-card confidence-current"><div class="confidence-overline"><span>NOW <small id="floorcue">'+(state.slide+1)+' / '+slides.length+'</small></span><span>'+esc(s.section)+'</span></div><div class="dlabel">'+(s.type==='question'?'REFLECTION '+(s.questionIndex+1)+' / 05':s.type==='scripture'?'SCRIPTURE':s.type==='closing'?'CONSECRATION':'OPENING')+'</div><div class="dmain">'+main+'</div></section><aside class="confidence-card confidence-next"><div class="confidence-overline">UP NEXT</div><div class="next-fit"><div class="next-text">'+esc(next?label(next):'End of reflection')+'</div></div></aside></div><section class="confidence-card script-panel"><div class="script-heading">MANUSCRIPT</div><p class="script-copy">'+esc(script)+'</p></section><footer class="confidence-timers"><div class="confidence-time"><div class="timer-label">LOCAL TIME</div><div class="dtimer" id="floorclock">--:--</div></div><div class="confidence-time"><div class="timer-label">TEACHING TIME</div><div class="dtimer" id="floor-teaching-clock">'+elapsed()+'</div></div><div class="confidence-time"><div class="timer-label">REFLECTION REMAINING</div><div class="dtimer timer-remain" id="displayremaining">--:--</div></div></footer></section>';
 document.title='Confidence Monitor · Before We Begin Again';updateClock();fitConfidence();
}
function fitConfidence(){
 if(!floor)return;
 for(const [container,selector] of [['.dmain','.dtitle,.dtext'],['.next-fit','.next-text'],['.script-panel','.script-copy']]){
  const box=app.querySelector(container);if(!box)continue;
  const children=[...box.querySelectorAll(selector)];children.forEach(el=>el.style.fontSize='');
  for(let i=0;i<28&&(box.scrollHeight>box.clientHeight+1||box.scrollWidth>box.clientWidth+1||children.some(el=>el.scrollHeight>el.clientHeight+1));i++){children.forEach(el=>el.style.fontSize=Math.max(10,parseFloat(getComputedStyle(el).fontSize)*.95)+'px')}
 }
}
function renderHost(){
 if(mode==='manuscript'){renderManuscript();return}
 const s=slides[state.slide], ready=local||connected;
 app.innerHTML='<div class="shell"><header class="head"><div><div class="ey">Cornerstone Christian Fellowship · '+(local?'Rehearsal':'Presenter')+'</div><h2>Before We Begin Again</h2></div><a href="/lessons" class="muted">Lesson library</a></header>'+links()+
 '<p id="status" class="status" role="status">'+esc(notice||(local?'Preview only · no live writes':connected?'Live sync connected':'Connecting…'))+'</p><div class="preview">'+slideHtml()+'</div>'+
 '<div class="panel"><div class="ey">Current cue · '+(state.slide+1)+' / '+slides.length+'</div><h2>'+esc(label(s))+'</h2>'+(s.prompt?'<p>'+esc(s.prompt)+'</p><p class="sub">'+esc(s.ref)+' KJV · '+esc(s.verse)+'</p><p class="sub"><b>Presenter:</b> '+esc(s.facilitator)+'</p>':'')+
 '<p class="sub">Next: '+esc(slides[state.slide+1]?label(slides[state.slide+1]):'End of reflection')+'</p>'+
 (s.type==='question'?'<div class="row" style="margin-top:18px"><span class="muted">Reflection timer</span>'+[2,5,8,10].map(n=>button(n+' min','data-minutes="'+n+'" '+(!ready||busy?'disabled':''))).join('')+button('Clear timer','data-clear '+(!ready||busy?'disabled':''))+'</div>':'')+'</div>'+
 '<div class="grid">'+slides.map((cue,i)=>button(esc((i+1)+'. '+label(cue)),'class="cue '+(i===state.slide?'active':'')+'" data-slide="'+i+'" '+(!ready||busy?'disabled':''))).join('')+'</div><div class="dock">'+button('Previous','data-slide="'+(state.slide-1)+'" '+(!ready||busy||state.slide===0?'disabled':''))+button('Next','class="primary" data-slide="'+(state.slide+1)+'" '+(!ready||busy||state.slide===slides.length-1?'disabled':''))+'</div></div>';
 bindPresenterControls();
}
function bindPresenterControls(){
 document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>take({kind:'slide',slide:+b.dataset.slide}));
 document.querySelectorAll('[data-minutes]').forEach(b=>b.onclick=()=>take({kind:'timer',minutes:+b.dataset.minutes}));
 document.querySelector('[data-clear]')?.addEventListener('click',()=>take({kind:'clear'}));
 document.querySelectorAll('[data-restart]').forEach(b=>b.addEventListener('click',async()=>{await take({kind:'restart'});if(state.slide===0)window.scrollTo({top:0,behavior:'instant'})}));
}
function renderManuscript(){
 const s=slides[state.slide],ready=connected&&!busy;
 const cue=(i,name)=>button(esc(name),'class="manuscript-cue '+(i===state.slide?'primary':'')+'" data-slide="'+i+'" '+(i===state.slide?'aria-current="true" ':'')+(!ready?'disabled':''));
 const timerControls=s.type==='question'?'<div class="row manuscript-timers">'+[2,5,8,10].map(n=>button(n+' min','data-minutes="'+n+'" '+(!ready?'disabled':''))).join('')+button('Clear','data-clear '+(!ready?'disabled':''))+' <span class="count" data-clock>'+timer()+'</span></div>':'';
 app.innerHTML='<div class="shell manuscript"><header class="head"><div><div class="ey">Cornerstone Christian Fellowship · December 31, 2026</div><h2>Before We Begin Again</h2></div><a class="muted" href="'+url('host')+'">Presenter view</a></header><div class="manuscript-live"><div class="teacher-timebar"><div><span class="ey">Teaching time</span><strong id="teaching-clock">'+elapsed()+'</strong></div><div><span class="ey">Local time</span><strong id="manuscript-wall-clock">'+esc(new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}))+'</strong></div>'+button('&#8676;','data-restart class="restart-button" aria-label="First slide / restart teaching timer" title="First slide / restart teaching timer" '+(!ready?'disabled':''))+'</div><div class="ey">Current cue · '+(state.slide+1)+' / '+slides.length+'</div><h3>'+esc(label(s))+'</h3><p id="status" class="status" role="status">'+esc(notice||(connected?'Live sync connected':'Connecting…'))+'</p><p class="clicker-state" id="clicker-state" data-held="'+clickerHeld()+'">'+(clickerHeld()?'Clicker paused · reflection timer running':'Clicker ready · next / previous')+'</p>'+timerControls+'</div>'+
 '<section class="manuscript-section '+(state.slide<2?'selected':'')+'"><div class="ey">Opening · Reflection and prayer</div><h2>Before we begin again</h2><p>Tonight, take time to look back with gratitude, examine our hearts, and prepare for the year ahead with God. Invite everyone to reflect honestly and privately.</p><blockquote><p>“'+esc(slides[1].verse)+'”</p><cite>'+esc(slides[1].ref)+' KJV</cite></blockquote><div class="row">'+cue(0,'Launch title / start timer')+cue(1,'Show foundation scripture')+'</div></section>'+
 questions.map((q,i)=>'<section class="manuscript-section '+([2+i*2,3+i*2].includes(state.slide)?'selected':'')+'"><div class="ey">Reflection '+(i+1)+' / 05 · '+esc(q.section)+'</div><h2>'+esc(q.question)+'</h2><p>'+esc(q.prompt)+'</p><blockquote><p>“'+esc(q.verse)+'”</p><cite>'+esc(q.ref)+' KJV</cite></blockquote><p class="manuscript-note"><strong>Guide the reflection</strong>'+esc(q.facilitator)+'</p><div class="row">'+cue(2+i*2,'Show scripture')+cue(3+i*2,'Show question')+'</div></section>').join('')+
 '<section class="manuscript-section '+(state.slide===slides.length-1?'selected':'')+'"><div class="ey">Closing · Consecration</div><h2>'+esc(slides.at(-1).title)+' '+esc(slides.at(-1).subtitle)+'</h2><blockquote><p>“'+esc(slides.at(-1).verse)+'”</p><cite>'+esc(slides.at(-1).ref)+' KJV</cite></blockquote><p>Close in prayer. Invite each person to choose one concrete step of surrender or restoration for the new year.</p><div class="row">'+cue(slides.length-1,'Show closing')+'</div></section><div class="dock manuscript-dock">'+button('&#8676;','data-restart aria-label="First slide / restart teaching timer" title="First slide / restart teaching timer" '+(!ready?'disabled':''))+button('Previous','data-slide="'+(state.slide-1)+'" '+(!ready||state.slide===0?'disabled':''))+'<span class="muted">'+(state.slide+1)+' / '+slides.length+'</span>'+button('Next','class="primary" data-slide="'+(state.slide+1)+'" '+(!ready||state.slide===slides.length-1?'disabled':''))+'</div></div>';
 document.title='iPad Manuscript · Before We Begin Again';bindPresenterControls();
}
async function take(action){
 if(busy||(!local&&!connected))return;
 if(local){try{state={...transition(state,action),revision:state.revision+1};renderHost()}catch{}return}
 busy=true;renderHost();try{adopt(await request({action:'take',revision:state.revision,...action}));notice='Live cue sent';connected=true;}catch(e){notice=e.message;}finally{busy=false;renderHost();sync()}
}
const noteKey='ministry.reflection.2026.private.v1';
let notes={};try{const saved=JSON.parse(localStorage.getItem(noteKey)||'{}');if(saved&&typeof saved==='object')notes=Object.fromEntries(questions.map((_,i)=>[i,typeof saved[i]==='string'?saved[i]:'']))}catch{}
function saveNotes(){try{localStorage.setItem(noteKey,JSON.stringify(notes));document.getElementById('note-status').textContent='Saved on this device.'}catch{document.getElementById('note-status').textContent='Could not save on this device. Export before closing.'}}
function updateLive(){const s=slides[state.slide],node=document.getElementById('live');if(node)node.textContent=connected?'Live: '+label(s):'Live sync unavailable. You can still write.'}
function renderAttendee(){app.innerHTML='<div class="shell"><div class="ey">Private reflection · December 31, 2026</div><h1 style="margin-top:20px">Before We Begin Again.</h1><p class="sub">“Let us search and try our ways, and turn again to the LORD.” Lamentations 3:40 KJV</p><div class="panel"><p class="disclosure">Your answers stay in this browser, never sent to the presenter or server. Anyone with access to this browser may be able to see them. Export before leaving if you want to keep a copy.</p><p id="live" class="sub" aria-live="polite">Waiting for live cue…</p><p class="status" id="note-status" role="status"></p></div>'+questions.map((q,i)=>'<section class="write"><div class="ey">Reflection '+(i+1)+' · '+esc(q.section)+'</div><label for="note-'+i+'">'+esc(q.question)+'</label><p>'+esc(q.prompt)+'</p><p>'+esc(q.ref)+' KJV · '+esc(q.verse)+'</p><textarea id="note-'+i+'" data-note="'+i+'" maxlength="12000" placeholder="Your private reflection" spellcheck="false" autocomplete="off">'+esc(notes[i]||'')+'</textarea></section>').join('')+'<div class="dock">'+button('Export reflections','class="primary" id="export"')+button('Clear this device','id="clear-notes"')+'</div></div>';
 document.querySelectorAll('[data-note]').forEach(node=>node.oninput=()=>{notes[node.dataset.note]=node.value;saveNotes()});
 document.getElementById('export').onclick=()=>{const data=questions.map((q,i)=>q.question+'\n'+(notes[i]||'')).join('\n\n');const href=URL.createObjectURL(new Blob(['Before We Begin Again\n\n'+data],{type:'text/plain'}));const a=document.createElement('a');a.href=href;a.download='my-reflections-2026.txt';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000)};
 document.getElementById('clear-notes').onclick=()=>{if(!confirm('Erase all reflections saved in this browser?'))return;notes={};saveNotes();document.querySelectorAll('[data-note]').forEach(el=>el.value='')};updateLive();
}
async function handleClicker(e){
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target?.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||''))return;
 const manuscript=mode==='manuscript';
 const direction=manuscript?({'ArrowRight':1,'ArrowDown':1,'PageDown':1,' ':1,'ArrowLeft':-1,'ArrowUp':-1,'PageUp':-1}[e.key]):({'ArrowRight':1,'ArrowLeft':-1}[e.key]);
 if(!direction||(!manuscript&&e.target?.tagName==='BUTTON')||(e.key===' '&&/BUTTON|A/.test(e.target?.tagName||'')))return;
 e.preventDefault();if(e.repeat||busy||(!local&&!connected))return;
 if(manuscript&&clickerHeld())return;
 const before=state.slide,slide=before+direction;
 if(slide<0||slide>=slides.length)return;
 await take({kind:'slide',slide});
 if(manuscript&&state.slide!==before)requestAnimationFrame(()=>document.querySelector('.manuscript-section.selected')?.scrollIntoView({block:'start',behavior:'instant'}));
}
if(host){if(!local&&location.hash)history.replaceState(null,'',location.pathname+location.search);renderHost();document.addEventListener('keydown',handleClicker)}
else if(mode==='projector')renderProjector();else if(floor){renderConfidence();window.addEventListener('resize',fitConfidence)}else if(mode==='attendee')renderAttendee();else renderHome();
if((floor||['host','manuscript','projector','attendee'].includes(mode))){sync();setInterval(sync,1500)}setInterval(updateClock,250);
