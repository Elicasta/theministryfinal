import {slides,questions,initial,secondsLeft,transition} from './content.mjs';
const app=document.getElementById('app'), mode=new URLSearchParams(location.search).get('view')||'home';
const url=view=>'/reflection/index.html?view='+view;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state={...initial},offset=0,authorized=false,busy=false,connected=false,notice='',syncing=false;
const local=mode==='preview',host=mode==='host'||local;
const button=(name,attrs='')=>'<button '+attrs+'>'+name+'</button>';
const label=s=>s.type==='question'?s.question:s.type==='scripture'?s.ref:s.title;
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
 return '<section class="deck deck-'+s.type+' '+(paper?'paper':'')+'"><header class="deckheader"><div class="ey">'+esc(top)+'</div><div class="deck-brand">The Ministry</div></header>'+body+'<footer class="deckfooter"><div class="ey">'+(question?'Think. Write. Pray.':'Before We Begin Again')+'</div>'+ticks+'<div class="count" data-clock>'+timer()+'</div></footer></section>';
}
function updateClock(){document.querySelectorAll('[data-clock]').forEach(el=>el.textContent=timer())}
async function request(payload,token){
 const r=await fetch('/api/reflection',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(payload),cache:'no-store',signal:AbortSignal.timeout(8000)});
 const j=await r.json();if(!r.ok)throw Error(j.error||'Sync unavailable');return j;
}
function adopt(j){offset=j.serverTime-Date.now();if(j.state.revision>=state.revision)state=j.state;}
async function sync(){
 if(local||syncing||busy)return;syncing=true;try{const before=state.revision;const was=connected;adopt(await request({action:'state'}));connected=true;if(!was||before!==state.revision){if(mode==='projector')renderProjector();else if(host)renderHost();else if(mode==='attendee')updateLive();}}catch{connected=false;if(mode==='projector')renderProjector();else if(host)status('Sync unavailable. Reconnect before presenting.');else if(mode==='attendee')updateLive();}finally{syncing=false}
}
function status(message){notice=message;const node=document.getElementById('status');if(node)node.textContent=message}
function links(){return '<div class="row"><a class="button" href="'+url('projector')+'" target="_blank" rel="noopener">Projector</a><a class="button" href="'+url('attendee')+'" target="_blank" rel="noopener">Attendee reflections</a><a class="button" href="'+url('preview')+'">Rehearsal</a></div>'}
function renderHome(){app.innerHTML='<div class="shell"><div class="ey">The Ministry · December 31, 2026</div><h1 style="margin-top:40px">Before We<br>Begin Again.</h1><p class="sub">Reflecting on 2026. Preparing for 2027.</p><div class="panel"><h2>Choose your view</h2><div class="row" style="margin-top:18px"><a class="button primary" href="'+url('host')+'">Presenter</a>'+links()+'</div></div><a class="muted" href="/lessons">Lesson library</a></div>'}
function renderProjector(){app.innerHTML=slideHtml()+'<div class="projection-status" '+(connected?'hidden':'')+'>Waiting for live sync</div>';document.title='Projector · Before We Begin Again'}
function renderHost(){
 const s=slides[state.slide], unlocked=local||authorized;
 app.innerHTML='<div class="shell"><header class="head"><div><div class="ey">The Ministry · '+(local?'Rehearsal':'Presenter')+'</div><h2>Before We Begin Again</h2></div><a href="/lessons" class="muted">Lesson library</a></header>'+links()+
 (!unlocked?'<div class="panel"><h2>Presenter access</h2><p class="sub">Open your private presenter link to connect this browser automatically. No code to enter.</p></div>':'')+
 '<p id="status" class="status" role="status">'+esc(notice||(local?'Preview only · no live writes':connected?'Live sync connected':'Connecting…'))+'</p><div class="preview">'+slideHtml()+'</div>'+
 '<div class="panel"><div class="ey">Current cue · '+(state.slide+1)+' / '+slides.length+'</div><h2>'+esc(label(s))+'</h2>'+(s.prompt?'<p>'+esc(s.prompt)+'</p><p class="sub">'+esc(s.ref)+' KJV · '+esc(s.verse)+'</p><p class="sub"><b>Presenter:</b> '+esc(s.facilitator)+'</p>':'')+
 '<p class="sub">Next: '+esc(slides[state.slide+1]?label(slides[state.slide+1]):'End of reflection')+'</p>'+
 (s.type==='question'?'<div class="row" style="margin-top:18px"><span class="muted">Reflection timer</span>'+[2,5,8,10].map(n=>button(n+' min','data-minutes="'+n+'" '+(!unlocked||busy?'disabled':''))).join('')+button('Clear timer','data-clear '+(!unlocked||busy?'disabled':''))+'</div>':'')+'</div>'+
 '<div class="grid">'+slides.map((cue,i)=>button(esc((i+1)+'. '+label(cue)),'class="cue '+(i===state.slide?'active':'')+'" data-slide="'+i+'" '+(!unlocked||busy?'disabled':''))).join('')+'</div><div class="dock">'+button('Previous','data-slide="'+(state.slide-1)+'" '+(!unlocked||busy||state.slide===0?'disabled':''))+button('Next','class="primary" data-slide="'+(state.slide+1)+'" '+(!unlocked||busy||state.slide===slides.length-1?'disabled':''))+(authorized?button('Disconnect device','id="disconnect"'):'')+'</div></div>';
 document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>take({kind:'slide',slide:+b.dataset.slide}));
 document.querySelectorAll('[data-minutes]').forEach(b=>b.onclick=()=>take({kind:'timer',minutes:+b.dataset.minutes}));
 document.querySelector('[data-clear]')?.addEventListener('click',()=>take({kind:'clear'}));
 document.getElementById('disconnect')?.addEventListener('click',async()=>{try{await request({action:'disconnect'});authorized=false;notice='Device disconnected';renderHost()}catch(e){status(e.message)}});
}
async function take(action){
 if(busy||(!local&&!authorized))return;
 if(local){try{state={...transition(state,action),revision:state.revision+1};renderHost()}catch{}return}
 busy=true;renderHost();try{adopt(await request({action:'take',revision:state.revision,...action}));notice='Live cue sent';connected=true;}catch(e){notice=e.message;if(e.message.includes('private presenter link'))authorized=false;}finally{busy=false;renderHost();sync()}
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
async function connectPresenter(){
 const token=new URLSearchParams(location.hash.slice(1)).get('presenter');
 if(token)history.replaceState(null,'',location.pathname+location.search);
 try{adopt(await request({action:token?'connect':'session'},token));authorized=true;connected=true;notice='Presenter connected';}catch(e){authorized=false;notice=e.message;}renderHost();
}
if(host){renderHost();if(!local)connectPresenter();document.addEventListener('keydown',e=>{if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const slide=state.slide+(e.key==='ArrowRight'?1:-1);if(slide>=0&&slide<slides.length)take({kind:'slide',slide})}})}
else if(mode==='projector')renderProjector();else if(mode==='attendee')renderAttendee();else renderHome();
if(['host','projector','attendee'].includes(mode)){sync();setInterval(sync,1500)}setInterval(updateClock,250);
