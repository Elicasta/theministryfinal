import {allBanks as banks,cues,polls,openingSlides,expansion,sessions,getSession,sessionForBank,sessionForCue,sessionOrder,sessionPosition,sessionAdjacent} from './content.mjs';
import {slideMarkup,sceneFor} from './slide-layout.mjs';
import {itemCount,itemIndex,visibleText,sharedText} from './item-reveal.mjs';
import {remoteMarkup,remoteSearch,remoteHref} from './remote.mjs';
import {installRemoteZoomLock} from './remote-zoom.mjs';
const $=s=>document.querySelector(s), app=$('#app'),role=new URLSearchParams(location.search).get('view')||'join';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=(view,session)=>new URL('/frontier/?view='+view+(session?'&session='+session:''),location.href).href;
const params=new URLSearchParams(location.search);
const isRemote=role==='remote',isController=role==='host'||isRemote;
const updateController=()=>isRemote?updateRemote():updateHost();
let selected=getSession(params.get('session'))||sessions[0],easy=params.get('mode')==='easy'||(params.get('mode')!=='full'&&selected.id!=='1');
const localBanks=()=>banks.filter(b=>selected.banks.includes(b.id));
const liveSession=()=>sessionForBank(state.bank);
const liveMatch=()=>selected.id===liveSession().id;
const order=()=>selected.order;
const storageKey='ad26-frontier-';
const get=(k,f=null)=>{try{return JSON.parse(localStorage.getItem(storageKey+k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(storageKey+k,JSON.stringify(v))}catch{}};
const sessionGet=()=>{try{return sessionStorage.getItem(storageKey+'host')||''}catch{return ''}};
let hostCode=sessionGet(), bank=localBanks()[0], state={revision:0,cue:'welcome',bank:'departure',revealed:[],poll:null,gameCode:null,counts:null}, questions=[], attendance=0, participants=[], identity=get('identity'), notes=get('notes',{}), noteBank='departure', noteDirty=get('dirty',{}), busy=false, online=false, lastView='', lastPoll='', currentVote=null, lastRevision=-1, toastTimer, noteTimer, serverOffset=0;
let requestId=null, questionDraft=null, scriptCursor=-1, remoteZoom=null;
const newToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
function toast(message){$('#toast').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',4500)}
function network(ok,message){online=ok;$('#connection').textContent=message|| (ok?'Frontier room connected':'Reconnecting…');$('#connection').style.color=ok?'var(--green)':'var(--muted)'}
async function api(action,other={}){const r=await fetch('/api/frontier',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...other}),signal:AbortSignal.timeout(9000)});const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Object.assign(new Error(d.error||'Connection unavailable.'),{status:r.status});return d}
function adopt(s){if(s.revision<state.revision)return;state=s;if(liveMatch())scriptCursor=sessionPosition(selected.id,s.cue,s.bank,scriptCursor);serverOffset=s.serverTime-Date.now()}
function qr(target,link=url('join')){if(!target||!window.QRCode||target.dataset.link===link)return;target.replaceChildren();target.dataset.link=link;new QRCode(target,{text:link,width:190,height:190,colorDark:'#15120e',colorLight:'#fff',correctLevel:QRCode.CorrectLevel.M})}
const cueButton=(id,title,sub,kind='')=>'<button class="pad '+kind+'" data-cue="'+id+'"><strong>'+esc(title)+'</strong><small>'+esc(sub)+'</small></button>';
function sessionChoices(){
 return sessions.map(s=>'<button class="session-tile" data-session="'+s.id+'"><small>SESSION '+s.roman+' · '+esc(s.time)+'</small><strong>'+esc(s.title)+'</strong></button>').join('');
}
function bankButtons(){return localBanks().map((b,i)=>'<button data-bank="'+b.id+'" style="--bank:'+b.color+'"><small>'+esc(b.time)+'</small><strong>'+esc(b.title)+'</strong></button>').join('')}
function renderHost(){
 app.innerHTML='<section class="session-manager panel"><div class="row" style="justify-content:space-between"><h2>FRONTIER · MASTER CONTROL</h2><button data-action="mode" id="mode-toggle">Full controls</button></div><div class="session-tiles">'+sessionChoices()+'</div><div class="row activation"><strong id="session-status"></strong><button class="primary" data-action="activate" id="activate-session">Start selected session</button></div></section><div class="toolbar row"><button data-cue="welcome" class="morning-only">Welcome</button><button data-cue="join" class="morning-only">Join QR</button><button data-cue="icebreaker" class="morning-only">Icebreaker</button><a id="remote-link" class="button" href="'+remoteHref(selected.id)+'">Phone remote ↗</a><a id="preview-link" class="button" href="'+url('preview',selected.id)+'" target="_blank" rel="noopener">Slide preview ↗</a><button data-poll="opening" class="morning-only">Opening poll</button><button data-cue="black">Blackout</button><button data-timer="2">2 min</button><button data-timer="5">5 min</button><button data-timer="10">Break 10 min</button><button data-action="timerEnd">Stop timer</button><a class="button" href="'+url('display')+'" target="_blank" rel="noopener">Open projector ↗</a><a class="button" href="'+url('join')+'" target="_blank" rel="noopener">Audience portal ↗</a></div><section class="script-controls" aria-label="Guided lesson sequence"><div class="script-position"><small id="script-progress"></small><strong id="script-current"></strong></div><button data-step="-1" id="script-prev" aria-label="Previous slide">‹ Previous</button><button data-step="1" id="script-next" class="primary"><span>Next ›</span><small id="script-next-title"></small></button></section><div class="console"><nav class="banks" id="bank-nav">'+bankButtons()+'</nav><section><div id="easy-panel" class="panel easy-panel"></div><section id="bank"></section></section><aside class="side"><section class="panel live"><div class="ey">Live output</div><h2 id="live-title">Welcome</h2><p id="live-text"></p><small id="live-meta"></small></section><section class="panel"><h3>Room access</h3><form id="host-login" class="fields"><label>Host code<input type="password" id="host-code" autocomplete="current-password" required></label><button class="primary">Connect host</button></form><p id="host-ready" class="hidden"><span id="attendance">0</span> check-ins · <button data-action="lock">Lock</button></p><details id="host-participants" class="remote-details hidden"><summary>Participants <small id="participants-count"></small></summary><div id="participants-list"></div></details><div class="qrcode" id="host-qr"></div><div class="row"><button data-action="copy">Copy join link</button></div></section><section class="panel"><h3>Poll control</h3><div id="host-poll"></div><div id="poll-history"></div><div class="row"><button data-action="closePoll">Close & reveal</button><button data-action="hidePoll">Hide poll</button><button data-action="history">Poll history</button></div></section><section class="panel" id="score-panel"><h3>Team challenge score</h3><p class="note">Local operator score only</p><div id="scores"></div></section><section class="panel" id="question-panel"><h3>Questions <small id="q-count"></small></h3><div id="question-on-air"></div><div id="questions"></div></section><section class="panel" id="game-panel"><h3>Existing game engine</h3><p class="muted">Separate Frontier host session. Create a game, then enter its six-character code to send it to this room.</p><a class="button" href="/games/host?room=frontier" target="_blank" rel="noopener">Open Bible Battle ↗</a><form id="game-form" class="fields"><label>Game code<input id="game-code" maxlength="6" pattern="[A-Za-z0-9]{6}" required></label><button class="primary">Share game with room</button></form><button data-action="gameEnd">Return to lesson</button></section></aside></div>';
 qr($('#host-qr'));renderBank();updateHost();
 $('#host-login').onsubmit=async e=>{e.preventDefault();hostCode=$('#host-code').value;try{const d=await api('hostState',{hostCode});adopt(d.state);questions=d.questions;attendance=d.attendance;participants=d.participants||[];network(true);if(liveMatch()){bank=banks.find(b=>b.id===state.bank)||bank;renderBank()}sessionStorage.setItem(storageKey+'host',hostCode);$('#host-code').value='';updateHost();toast('Host connected')}catch(e){hostCode='';updateHost();toast(e.message)}};
 $('#game-form').onsubmit=e=>{e.preventDefault();take('game',{code:$('#game-code').value.toUpperCase()})};
 app.addEventListener('click',hostClick);
}
function renderBank(){
 const x=bank;
 if(x.slides){
  $('#bank').innerHTML='<div class="panel bank-intro"><div class="ey">'+esc(x.time)+'</div><h1>'+esc(x.title)+'</h1><div class="padgrid">'+x.slides.map(raw=>{const c=cues[x.id+'-'+raw.id];return cueButton(c.id,c.title,c.riff||c.text,c.kind==='scripture'?'scripture':c.kind==='activity'||c.kind==='poll'?'activity':'visual')}).join('')+'</div></div>';
  updateHost();return;
 }
 const visualPads=cards=>cards.map(c=>cueButton(c.id,c.title,c.riff||c.summary||c.text,'visual')).join('');
 const visual=expansion[x.id].map(c=>cues[x.id+'-'+c.id]);
 $('#bank').innerHTML='<div class="panel bank-intro" style="--bank:'+x.color+'"><div class="ey">'+x.time+' · Point '+(banks.indexOf(x)+1)+'</div><h1>'+esc(x.title)+'</h1><p>'+esc(x.question)+'</p><div class="padgrid">'+cueButton(x.id,x.main,'Chapter opener','visual')+'</div></div>'+
 (x.id==='departure'?'<div class="panel"><h2>Opening slides</h2><div class="padgrid">'+visualPads(openingSlides.map(c=>cues[c.id]))+'</div></div>':'')+
 '<div class="panel"><h2>Teaching & scripture pads</h2><div class="padgrid">'+x.points.map(([id,title,text,ref,verse])=>cueButton(x.id+'-'+id,title,text)+cueButton(x.id+'-'+id+'-verse',ref,verse,'scripture')).join('')+'</div></div>'+
 '<div class="panel"><h2>Expanded teaching visuals</h2><p class="note">Choose any slide as you teach. The small text is your private riff prompt.</p><div class="padgrid">'+visualPads(visual)+'</div></div>'+
 '<div class="panel"><h2>Participation</h2><div class="padgrid">'+cueButton(x.id+'-activity',x.activity[0],x.activity[1],'activity')+cueButton(x.id+'-discussion','Discussion',x.discussion,'activity')+'<button class="pad activity" data-poll="'+x.id+'"><strong>Live poll</strong><small>'+esc(x.poll[0])+'</small></button></div><p class="note" style="margin-top:18px">Transition: '+esc(x.transition)+'</p></div>';
 updateHost();
}
let teamScores=get('teamScores',[0,0]);
function selectSession(id){
 const s=getSession(id);if(!s)return;selected=s;easy=s.id!=='1';bank=localBanks()[0];scriptCursor=-1;
 if(liveMatch()){bank=banks.find(b=>b.id===state.bank)||bank;scriptCursor=sessionPosition(selected.id,state.cue,state.bank)}
 $('#bank-nav').innerHTML=bankButtons();$('#poll-history').innerHTML='';$('#preview-link').href=url('preview',selected.id);$('#remote-link').href=remoteHref(selected.id);renderBank();
}
const activeItem=()=>itemIndex(cues[state.cue],state.itemIndex);
const withinItem=n=>liveMatch()&&!state.question&&!state.poll&&!state.gameCode&&!state.timerUntil&&activeItem()+n>=0&&activeItem()+n<itemCount(cues[state.cue]);
function hostClick(e){
 const btn=e.target.closest('button');if(!btn)return;const d=btn.dataset;
 if(d.session)return selectSession(d.session);
 if(d.action==='mode'){easy=!easy;updateHost();return}
 if(d.action==='activate'){
  if(!hostCode||!online){toast('Connect host first.');return}
  if(confirm('Start SESSION '+selected.roman+' on the live projector? This replaces the current output, but keeps all notes and questions.'))take('startSession',{},true);
  return;
 }
 if(d.action==='history'){loadHistory();return}
 if(d.score){const i=Number(d.score)-1;teamScores[i]=Math.max(0,teamScores[i]+Number(d.delta));save('teamScores',teamScores);updateScores();return}
 if(d.action==='resetScore'){if(confirm('Reset local team scores?')){teamScores=[0,0];save('teamScores',teamScores);updateScores()}return}
 if(d.step){const n=Number(d.step);if(state.question){if(n>0)take('hideQuestion');return;}if(withinItem(n))take('item',{index:activeItem()+n});else{const id=sessionAdjacent(selected.id,state.cue,state.bank,scriptCursor,n);if(id)take('cue',{cue:id,itemIndex:n<0?(state.itemProgress?.[id]||0):0},true)}}
 else if(d.bank){bank=banks.find(b=>b.id===d.bank);renderBank()}
 else if(d.cue)take('cue',{cue:d.cue},true)
 else if(d.poll)take('poll',{poll:d.poll})
 else if(d.timer)take('timer',{minutes:Number(d.timer)})
 else if(d.action==='copy'){navigator.clipboard.writeText(url('join')).then(()=>toast('Join link copied')).catch(()=>toast(url('join')))}
 else if(d.action==='lock'){hostCode='';questions=[];attendance=0;participants=[];sessionStorage.removeItem(storageKey+'host');updateController()}
 else if(d.showQuestion)take('showQuestion',{questionId:d.showQuestion,anonymous:d.anonymous==='true'})
 else if(d.question)moderate(d.question,d.status)
 else if(d.action)take(d.action)
}
async function take(kind,extra={},followBank=false){
 if(!hostCode||!online){toast('Connect with the host code before sending a live cue.');return}
 if(kind!=='startSession'&&!liveMatch()){toast('Activate this session first.');return}
 if(busy)return;busy=true;if(isRemote)updateRemote();
 try{const d=await api('take',{hostCode,revision:state.revision,session:selected.id,kind,...extra});adopt(d.state);
  if(followBank){const nextBank=banks.find(b=>b.id===state.bank);if(nextBank&&nextBank!==bank){bank=nextBank;if(!isRemote)renderBank()}}
  updateController();toast('Live cue updated')
 }catch(e){toast(e.message);await refresh()}finally{busy=false;if(isRemote)updateRemote()}
}
async function loadHistory(){
 try{const session=selected.id,d=await api('pollHistory',{hostCode,session});if(session!==selected.id||!hostCode)return;
 $('#poll-history').innerHTML=Object.entries(d.results).map(([id,counts])=>'<details><summary>'+esc(polls[id].title)+'</summary>'+resultHtml(polls[id],counts)+'</details>').join('')
 }catch(e){toast(e.message)}
}
function updateScores(){
 $('#score-panel').classList.toggle('hidden',selected.id!=='3');
 const el=$('#scores');if(el.dataset.key===JSON.stringify(teamScores))return;el.dataset.key=JSON.stringify(teamScores);
 el.innerHTML=teamScores.map((n,i)=>'<div class="row"><strong>Team '+(i+1)+' · '+n+'</strong><button data-score="'+(i+1)+'" data-delta="-1">−</button><button data-score="'+(i+1)+'" data-delta="1">+1</button></div>').join('')+'<button data-action="resetScore">Reset score</button>';
}
async function moderate(id,status){try{await api('moderate',{hostCode,id,status});await refresh()}catch(e){toast(e.message)}}
function resultHtml(p,counts=[]){const total=counts.reduce((a,b)=>a+b,0);return p.options.map((o,i)=>{const n=counts[i]||0,pc=total?Math.round(100*n/total):0;return '<div class="result"><div class="row" style="justify-content:space-between"><span>'+esc(o)+'</span><strong>'+pc+'% ('+n+')</strong></div><div class="bar"><i style="width:'+pc+'%"></i></div></div>'}).join('')}
function questionMarkup(q,canTake,ready){const id=esc(q.id),disabled=canTake?'':' disabled',moderation=ready?'':' disabled';return '<div class="question"><span class="ey">'+esc(q.author_name||'ANONYMOUS')+'</span><p>'+esc(q.body)+'</p><div class="row"><button class="primary" data-show-question="'+id+'"'+disabled+'>Show on screen</button>'+(q.author_name?'<button data-show-question="'+id+'" data-anonymous="true"'+disabled+'>Show anonymously</button>':'')+'<button data-question="'+id+'" data-status="answered"'+moderation+'>Answered</button><button data-question="'+id+'" data-status="dismissed"'+moderation+'>Dismiss</button></div></div>'}
function updateQuestionScreen(ready){const e=$('#question-on-air');if(!e)return;const q=hostCode&&state.question;e.innerHTML=q?'<div class="question on-air"><strong>ON SCREEN · '+esc(q.name||'ANONYMOUS')+'</strong><p>'+esc(q.body)+'</p><button data-action="hideQuestion"'+(ready?'':' disabled')+'>Return to lesson</button></div>':'';}
function updateHost(){if(!$('#bank'))return;
 const match=liveMatch(),ready=!!hostCode&&online, seq=order(),i=match?sessionPosition(selected.id,state.cue,state.bank,scriptCursor):0, next=match?sessionAdjacent(selected.id,state.cue,state.bank,scriptCursor,1):null,prev=match?sessionAdjacent(selected.id,state.cue,state.bank,scriptCursor,-1):null,cue=cues[seq[i]];
 const item=activeItem(),count=itemCount(cue),nextItem=withinItem(1),prevItem=withinItem(-1);
 $('#script-progress').textContent='SESSION '+selected.roman+' · '+(i+1)+' / '+seq.length+(match&&count>1?' · ITEM '+(item+1)+' / '+count:'');
 $('#script-current').textContent=cue.title;
 $('#script-next span').textContent=match&&state.question?'RETURN TO SLIDE ›':nextItem?'NEXT ITEM ›':'NEXT SLIDE ›';
 $('#script-prev').textContent=prevItem?'‹ PREV ITEM':'‹ PREV SLIDE';
 $('#script-prev').setAttribute('aria-label',prevItem?'Previous item':'Previous slide');
 $('#script-next-title').textContent=match&&state.question?'Hide question':nextItem?cue.items[item+1][0]:next?cues[next].title:match?'End of session':'Activate session first';
 $('#script-prev').disabled=!ready||!match||!!state.question||(!prev&&!prevItem);$('#script-next').disabled=!ready||!match||(!state.question&&!next&&!nextItem);
 $('#session-status').textContent='LIVE: SESSION '+liveSession().roman+' · '+liveSession().title+(match?'':' · You are browsing SESSION '+selected.roman);
 $('#activate-session').disabled=!ready;$('#activate-session').textContent=match?'Restart session':'Start session '+selected.roman;
 $('#mode-toggle').textContent=easy?'Full controls':'Easy mode';
 app.classList.toggle('easy-mode',easy);
 document.querySelectorAll('.session-tile').forEach(el=>el.classList.toggle('active',el.dataset.session===selected.id));
 document.querySelectorAll('.morning-only').forEach(el=>el.classList.toggle('hidden',selected.id!=='1'));
 const key=JSON.stringify([selected.id,bank.id,cue.id,match,easy,item]);
 const ep=$('#easy-panel');
 if(ep.dataset.key!==key){ep.dataset.key=key;ep.innerHTML='<div class="ey">'+(match?'CURRENT TEACHING CUE':'PREVIEW · NOT LIVE')+'</div><h1>'+esc(cue.title)+'</h1><p class="easy-copy">'+esc(count>1?visibleText(cue,match?item:0):cue.summary??cue.text)+'</p><div class="easy-quick row"><button data-action="closePoll">Close & reveal poll</button><button data-action="hidePoll">Hide poll</button><a class="button" href="#question-panel">Questions</a><a class="button" href="#game-panel">Games</a></div><div class="speaker-notes"><h3>Speaker guidance</h3><p>'+esc(cue.riff||'Explain the point, read the supporting Scripture and invite discussion as appropriate.')+'</p></div><label>Jump to any cue<select id="cue-jump">'+seq.map(id=>'<option value="'+id+'" '+(id===cue.id?'selected':'')+'>'+esc(cues[id].title)+'</option>').join('')+'</select></label><button class="primary" id="take-jump">Take selected cue</button><details><summary>Section shortcuts & Scripture pads</summary><div class="padgrid">'+seq.filter(id=>cues[id].bank===bank.id).map(id=>cueButton(id,cues[id].title,cues[id].kind==='scripture'?'KJV':cues[id].kind,cues[id].kind==='scripture'?'scripture':'visual')).join('')+'</div></details>';
 $('#take-jump').onclick=()=>take('cue',{cue:$('#cue-jump').value},true);}
 $('#take-jump').disabled=!ready||!match;
 updateScores();
 document.querySelectorAll('[data-bank]').forEach(el=>el.classList.toggle('active',el.dataset.bank===bank.id));document.querySelectorAll('[data-cue]').forEach(el=>{el.classList.toggle('active',el.dataset.cue===state.cue);el.classList.toggle('revealed',state.revealed.includes(el.dataset.cue))});const c=cues[state.cue]||cues.welcome;$('#live-title').textContent=state.question?'QUESTION · '+(state.question.name||'ANONYMOUS'):state.gameCode?'Game '+state.gameCode:state.timerUntil?'Countdown':c.title||'Blackout';$('#live-text').textContent=state.question?state.question.body:state.gameCode?'Bible Battle is live in the youth room.':state.timerUntil?'Timer is on the projector.':visibleText(c,state.itemIndex);$('#live-meta').textContent='Revision '+state.revision;$('#host-login').classList.toggle('hidden',!!hostCode&&online);$('#host-ready').classList.toggle('hidden',!hostCode||!online);$('#attendance').textContent=attendance;updateParticipants(ready);$('#host-poll').innerHTML=state.poll?'<p>'+esc(polls[state.poll].title)+'</p><small>'+(state.pollOpen?'Open':'Closed')+'</small>'+resultHtml(polls[state.poll],state.counts||[]):'<p class="muted">No active poll.</p>';const pending=ready?questions.filter(q=>q.status==='pending'):[];$('#q-count').textContent=pending.length?'('+pending.length+')':'';updateQuestionScreen(ready&&match&&!busy);$('#questions').innerHTML=pending.length?pending.map(q=>questionMarkup(q,ready&&match&&!busy,ready&&!busy)).join(''):'<p class="muted">'+(ready?'No pending questions.':'Connect to view questions.')+'</p>';}
function renderLogin(){app.innerHTML='<section class="landing panel"><div class="ey">Youth & young adults · 17+</div><h1>The Great Frontier</h1><p>Uncharted Territory. Unwavering Faith.</p><form id="join-form" class="fields"><label>Your name<input name="name" autocomplete="name" maxlength="80" required></label><label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label><p class="note">Room check-in uses your email and a private device session. Questions can be submitted with your name or anonymously, and your notes are private to this device session.</p><button class="primary">Join the room</button></form></section>';$('#join-form').onsubmit=async e=>{e.preventDefault();const form=new FormData(e.target),token=newToken();e.target.querySelector('button').disabled=true;try{const d=await api('join',{token,name:form.get('name'),email:form.get('email')});identity={token,name:d.name};save('identity',identity);notes=d.notes||{};noteDirty={};save('dirty',noteDirty);save('notes',notes);renderPortal();await refresh()}catch(e){toast(e.message)}finally{const b=$('#join-form button');if(b)b.disabled=false}}}
function renderPortal(){if(banks.some(b=>b.id===state.bank))noteBank=state.bank;app.innerHTML='<div class="portal"><div class="row" style="justify-content:space-between;margin-bottom:14px"><span>Welcome, '+esc(identity.name)+'</span><button id="sign-out">Sign out</button></div><section class="panel"><h2>My day</h2><div id="day-schedule"></div></section><section class="panel headline" id="portal-live"></section><section class="panel hidden" id="portal-question-live"></section><section class="panel hidden" id="portal-game"></section><section class="panel hidden" id="portal-poll"></section><section class="panel notes"><h2>My private notes</h2><label>Notes by session<select id="note-bank-select">'+sessions.map(s=>'<optgroup label="SESSION '+s.roman+' · '+esc(s.title)+'">'+banks.filter(b=>s.banks.includes(b.id)).map(b=>'<option value="'+b.id+'">'+esc(b.title)+'</option>').join('')+'</optgroup>').join('')+'</select></label><textarea id="notes-input" maxlength="3000" placeholder="Write your own notes here…"></textarea><small id="note-status">Saved on this device.</small><div class="row"><button id="export-notes">Download notes</button></div></section><section class="panel"><h2>Ask a question</h2><p class="note">Your check-in name will accompany the question unless you choose anonymous. The facilitator may display it to the room.</p><form id="question-form"><textarea id="question-input" maxlength="1000" required placeholder="What would you like to ask?"></textarea><label class="question-anonymous"><input type="checkbox" id="question-anonymous"> Submit anonymously</label><p class="note" id="question-consent">Your check-in name ('+esc(identity.name)+') may be displayed with your question.</p><button class="primary">Send question</button></form></section><section class="panel"><h2>Teaching shared so far</h2><div id="shared"></div></section></div>';renderNotes();updatePortal();$('#notes-input').oninput=()=>{notes[noteBank]=$('#notes-input').value;noteDirty[noteBank]=true;save('dirty',noteDirty);save('notes',notes);$('#note-status').textContent='Saved on this device · syncing…';clearTimeout(noteTimer);noteTimer=setTimeout(syncNotes,650)};$('#note-bank-select').onchange=e=>{noteBank=e.target.value;renderNotes()};$('#sign-out').onclick=()=>{if(!confirm('Sign out? Keep your notes by downloading them first.'))return;identity=null;save('identity',null);notes={};noteDirty={};save('dirty',noteDirty);save('notes',notes);renderLogin()};$('#question-anonymous').onchange=()=>{$('#question-consent').textContent=$('#question-anonymous').checked?'Your name will not be stored with this question.':'Your check-in name ('+identity.name+') may be displayed with your question.';};$('#question-form').onsubmit=async e=>{e.preventDefault();const field=$('#question-input'),value=field.value.trim();if(!value)return;const b=e.target.querySelector('button'),toggle=$('#question-anonymous'),anonymous=toggle.checked;b.disabled=true;toggle.disabled=true;field.disabled=true;const draft=JSON.stringify([identity.token,value,anonymous]);if(questionDraft!==draft){requestId=crypto.randomUUID();questionDraft=draft;}try{await api('question',{token:identity.token,id:requestId,text:value,anonymous});field.value='';requestId=null;questionDraft=null;toast(anonymous?'Anonymous question sent.':'Question sent with your name.')}catch(e){toast(e.message)}finally{b.disabled=false;toggle.disabled=false;field.disabled=false}};$('#export-notes').onclick=()=>{const blob=new Blob([banks.map(b=>b.title+'\n'+(notes[b.id]||'')).join('\n\n')],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Frontier Notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}}
function renderNotes(){$('#notes-input').value=notes[noteBank]||'';$('#note-bank-select').value=noteBank}
async function syncNotes(){if(!identity||syncNotes.running)return;syncNotes.running=true;try{for(const k of Object.keys(noteDirty)){const value=notes[k];try{await api('notes',{token:identity.token,bank:k,text:value});if(notes[k]===value){delete noteDirty[k];save('dirty',noteDirty)}}catch(e){if($('#note-status'))$('#note-status').textContent='Saved on this device · will retry';return}}if($('#note-status'))$('#note-status').textContent='Notes saved privately.'}finally{syncNotes.running=false}}
function updatePortal(){if(!identity||!$('#portal-live'))return;const c=cues[state.cue]||cues.welcome;const live=liveSession();
 $('#day-schedule').innerHTML=sessions.map(s=>'<div class="day-row '+(s.id===live.id?'current':'')+'"><strong>SESSION '+s.roman+' · '+esc(s.title)+'</strong><small>'+esc(s.time)+(s.id===live.id?' · CURRENT':'')+'</small></div>').join('');
 const q=$('#portal-question-live');q.classList.toggle('hidden',!state.question);q.innerHTML=state.question?'<div class="ey">LIVE QUESTION · '+esc(state.question.name||'ANONYMOUS')+'</div><p>'+esc(state.question.body)+'</p>':'';const title=state.cue==='black' ?'Lesson paused':c.title;$('#portal-live').innerHTML='<div class="ey">SESSION '+live.roman+' · '+esc(banks.find(b=>b.id===state.bank)?.title||'Welcome')+'</div><h2>'+esc(title)+'</h2><p class="'+(c.kind==='scripture'?'verse':'')+'">'+esc(visibleText(c,state.itemIndex))+'</p>';const g=$('#portal-game');g.classList.toggle('hidden',!state.gameCode);g.innerHTML=state.gameCode?'<h2>Bible Battle</h2><a class="button primary" href="/games/play?code='+esc(state.gameCode)+'" target="_blank" rel="noopener">Join live game · '+esc(state.gameCode)+' ↗</a>':'';const p=$('#portal-poll');p.classList.toggle('hidden',!state.poll);if(state.poll){const poll=polls[state.poll];if(!poll)return;p.innerHTML='<h2>'+esc(poll.title)+'</h2>'+(state.pollOpen?poll.options.map((o,i)=>'<button class="poll-option '+(currentVote===i?'active':'')+'" data-option="'+i+'">'+esc(o)+'</button>').join(''):(state.pollReveal?resultHtml(poll,state.counts||[]):'<p>Poll closed</p>'));p.onclick=async e=>{const b=e.target.closest('[data-option]');if(!b||!state.pollOpen||b.disabled)return;const votingPoll=state.poll,option=Number(b.dataset.option);b.disabled=true;try{await api('vote',{token:identity.token,poll:votingPoll,option});if(state.poll===votingPoll){currentVote=option;updatePortal()}}catch(e){toast(e.message)}finally{b.disabled=false}}}if($('#shared').dataset.key!==JSON.stringify([state.revealed,state.itemProgress])){$('#shared').dataset.key=JSON.stringify([state.revealed,state.itemProgress]);$('#shared').innerHTML=state.revealed.length?sessions.map(s=>'<h3>SESSION '+s.roman+' · '+esc(s.title)+'</h3>'+state.revealed.filter(id=>s.order.includes(id)).map(id=>'<details><summary>'+esc(cues[id]?.title)+'</summary><p class="'+(cues[id]?.kind==='scripture'?'verse':'')+'">'+esc(sharedText(cues[id],state.itemProgress?.[id]||0))+'</p></details>').join('')).join(''):'<p class="muted">Teaching cards will appear here as the facilitator shares them.</p>'}}
function display(){document.body.classList.add('projector');$('#header').classList.add('hidden');app.className='display';const c=cues[state.cue]||cues.welcome;const key=JSON.stringify([state.cue,state.itemIndex,state.gameCode,state.timerUntil,state.poll,state.pollOpen,state.pollReveal,state.counts,state.question]);if(key===lastView)return;lastView=key;let out='';if(state.question){const q=state.question;out='<div class="ey">THE GREAT FRONTIER · Q&A</div><h1>QUESTION</h1><div class="question-body '+(q.body.length>400?'long':q.body.length>180?'medium':'')+'">'+esc(q.body)+'</div><div class="question-attribution">'+esc(q.name||'ANONYMOUS')+'</div>';}else if(state.gameCode)out='<iframe title="Frontier Bible Battle" src="/games/display?code='+esc(state.gameCode)+'"></iframe>';else if(state.timerUntil)out='<div class="ey">THE GREAT FRONTIER · COUNTDOWN</div><div class="timer" id="clock"></div>';else if(state.cue==='black'){app.innerHTML='<section class="display-stage black"></section>';return}else if(state.poll&&state.pollReveal){const p=polls[state.poll];out='<div class="ey">Live poll results</div><h1>'+esc(p.title)+'</h1><div class="pollscreen">'+resultHtml(p,state.counts||[])+'</div>'}else if(state.poll&&state.pollOpen){const p=polls[state.poll];out='<div class="ey">Live poll · Answer on your phone</div><h1>'+esc(p.title)+'</h1><div class="pollscreen">'+p.options.map(o=>'<div class="result">'+esc(o)+'</div>').join('')+'</div><div id="display-qr" class="qrcode"></div>'}else out=slideMarkup(c,state.itemIndex);
 const special=state.question?'question':state.gameCode?'game':state.timerUntil?'timer':state.poll?'poll':c.kind||'teaching';
 const scene=sceneFor(c,state.bank);
 app.innerHTML='<section class="display-stage" data-scene="'+scene+'" data-kind="'+special+'">'+out+'</section>';
 qr($('#display-qr'));tick()
}
function preview(){
 document.body.classList.add('projector','preview');
 $('#header').classList.add('hidden');app.className='display';
 const requested=params.get('cue');if(requested&&cues[requested])selected=sessionForCue(requested);
 const presentationOrder=selected.order;
 let i=Math.max(0,presentationOrder.indexOf(new URLSearchParams(location.search).get('cue'))),index=0;
 function paint(){
  const c=cues[presentationOrder[i]];
  app.innerHTML='<section class="display-stage" data-scene="'+sceneFor(c,c.bank)+'" data-kind="'+c.kind+'">'+slideMarkup(c,index)+'</section>';
  qr($('#display-qr'));$('#preview-position').textContent=(i+1)+' / '+presentationOrder.length+(itemCount(c)>1?' · ITEM '+(index+1)+' / '+itemCount(c):'');
  $('#preview-select').value=c.id;
  $('#preview-back').disabled=i===0&&index===0;$('#preview-next').disabled=i===presentationOrder.length-1&&index===itemCount(c)-1;$('#preview-next').textContent=index<itemCount(c)-1?'NEXT ITEM ›':'NEXT SLIDE ›';
 }
 const bar=document.createElement('nav');bar.className='preview-nav';bar.innerHTML='<a class="button" href="'+url('host',selected.id)+'">Host</a><span>SESSION '+selected.roman+' · Local preview (not live)</span><button id="preview-back">‹</button><select id="preview-select" aria-label="Choose slide">'+presentationOrder.map(id=>'<option value="'+id+'">'+esc(cues[id].title)+'</option>').join('')+'</select><button id="preview-next">›</button><span id="preview-position"></span>';
 document.body.append(bar);
 const move=n=>{const next=index+n;if(next>=0&&next<itemCount(cues[presentationOrder[i]])){index=next}else if(i+n>=0&&i+n<presentationOrder.length){i+=n;index=n<0?itemCount(cues[presentationOrder[i]])-1:0}paint()};
 $('#preview-back').onclick=()=>move(-1);$('#preview-next').onclick=()=>move(1);
 $('#preview-select').onchange=e=>{i=presentationOrder.indexOf(e.target.value);index=0;paint()};
 window.addEventListener('keydown',e=>{if(e.target.tagName==='SELECT')return;if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)});
 paint();
}
function tick(){const el=$('#clock')||$('#remote-clock');if(el){const n=Math.max(0,Math.ceil((state.timerUntil-Date.now()-serverOffset)/1000));el.textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}}
async function refresh(){if(refresh.running)return;refresh.running=true;try{const d=await api(isController&&hostCode?'hostState':'state',isController&&hostCode?{hostCode}:{});const initial=lastRevision===-1;adopt(d.state);network(true);if(isController){if(initial){lastRevision=state.revision;if(liveMatch()){bank=banks.find(b=>b.id===state.bank)||bank;if(!isRemote)renderBank()}}}if(isController){questions=hostCode?d.questions||[]:[];attendance=hostCode?d.attendance||0:0;participants=hostCode?d.participants||[]:[];updateController()}else if(role==='display')display();else if(identity){if(lastPoll!==state.poll){lastPoll=state.poll;currentVote=null;if(state.poll){const me=await api('me',{token:identity.token});currentVote=me.vote}}if(lastRevision!==state.revision){lastRevision=state.revision;updatePortal()}if(Object.keys(noteDirty).length)await syncNotes()}}catch(e){network(false,e.message);if(isController&&e.status===403){hostCode='';questions=[];attendance=0;participants=[];sessionStorage.removeItem(storageKey+'host');updateController();toast(e.message)}else if(isRemote)updateRemote();if(role==='display'&&!lastView)display()}finally{refresh.running=false}}

function updateParticipants(authenticated){
 const list=$('#participants-list'),count=$('#participants-count');if(!list||!count)return;
 const panel=$('#host-participants');if(panel)panel.classList.toggle('hidden',!authenticated);
 const names=authenticated?participants:[],key=JSON.stringify([authenticated,names,attendance]);
 if(list.dataset.key===key)return;list.dataset.key=key;
 count.textContent=authenticated?'('+names.length+')':'';
 list.innerHTML=!authenticated?'<p class="muted">Connect as host to view check-ins.</p>':names.length?'<ol class="participants-list">'+names.map(name=>'<li>'+esc(name)+'</li>').join('')+'</ol>':'<p class="muted">No one has checked in yet.</p>';
}
function remoteTab(id){
 if(!['teach','notes','questions','polls','people','more'].includes(id))return;
 document.querySelectorAll('.remote-tabs [role=tab]').forEach(b=>{const active=b.dataset.remoteTab===id;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1});
 document.querySelectorAll('.remote-page').forEach(p=>p.classList.toggle('hidden',p.id!=='remote-'+id));
 if(id==='teach')renderRemoteList();
 window.scrollTo({top:0,behavior:'auto'});
}
function renderRemote(){
 document.body.classList.add('remote-body');
 app.innerHTML=remoteMarkup(selected);
 remoteZoom=installRemoteZoomLock(document,{initial:get('remoteZoomLock',true)!==false,onChange:locked=>{
  save('remoteZoomLock',locked);const button=$('#remote-zoom-toggle');
  button.setAttribute('aria-pressed',String(locked));button.textContent='Zoom lock: '+(locked?'ON':'OFF');
 }});
 qr($('#host-qr'));
 $('#host-login').onsubmit=async e=>{
  e.preventDefault();if(busy)return;const candidate=$('#host-code').value;
  busy=true;updateRemote();
  try{
   const d=await api('hostState',{hostCode:candidate});hostCode=candidate;adopt(d.state);questions=d.questions||[];attendance=d.attendance||0;participants=d.participants||[];
   network(true);try{sessionStorage.setItem(storageKey+'host',hostCode)}catch{}$('#host-code').value='';toast('Remote connected');
  }catch(e){hostCode='';toast(e.message)}finally{busy=false;updateRemote()}
 };
 $('#game-form').onsubmit=e=>{e.preventDefault();take('game',{code:$('#game-code').value.toUpperCase()})};
 $('#remote-search').oninput=renderRemoteList;
 $('#remote-bank-select').onchange=renderRemoteList;
 $('#remote-poll-select').onchange=updateRemote;
 $('.remote-tabs').addEventListener('keydown',e=>{const tabs=[...$('.remote-tabs').querySelectorAll('[role=tab]')],i=tabs.indexOf(e.target);if(i<0)return;const n=e.key==='ArrowRight'?(i+1)%tabs.length:e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:-1;if(n<0)return;e.preventDefault();remoteTab(tabs[n].dataset.remoteTab);tabs[n].focus()});
 app.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn||btn.disabled)return;
  if(btn.dataset.remoteTab){remoteTab(btn.dataset.remoteTab);return}
  if(btn.dataset.remoteAction==='zoom'){remoteZoom.toggle();return}
  if(btn.dataset.remoteAction==='openPoll'){const poll=$('#remote-poll-select').value;if(poll)take('poll',{poll});return}
  if(btn.dataset.remoteAction==='restore'){
   if(state.question)take('hideQuestion');else if(state.timerUntil)take('timerEnd');else if(state.gameCode)take('gameEnd');else if(state.poll)take('hidePoll');
   else if(state.cue==='black'){const id=order()[sessionPosition(selected.id,state.cue,state.bank,scriptCursor)];take('cue',{cue:id,itemIndex:state.itemProgress?.[id]||0},true)}
   return;
  }
  if(btn.dataset.cue==='black'&&!confirm('Black out the live Frontier projector?'))return;
  hostClick(e);
 });
 updateRemote();
}
function renderRemoteList(){
 const list=$('#remote-slide-list');if(!list)return;
 const filter=$('#remote-bank-select').value,query=$('#remote-search').value,match=liveMatch(),liveBank=match&&selected.banks.includes(state.bank)?state.bank:selected.banks[0],bankFilter=filter==='__live'?(query.trim()?'':liveBank):filter,ids=remoteSearch(selected,bankFilter,query),canTake=!!hostCode&&online&&match&&!busy;
 $('#remote-bank-select').options[0].textContent='Live chapter · '+(banks.find(b=>b.id===liveBank)?.title||'Opening');
 const key=JSON.stringify([ids,state.cue,state.revealed,canTake,match]);
 if(list.dataset.key===key)return;list.dataset.key=key;
 $('#remote-slide-count').textContent=ids.length+' / '+order().length+' slides';
 const positions=new Map(order().map((id,i)=>[id,i+1]));
 list.innerHTML=ids.length?ids.map(id=>{
  const c=cues[id],live=liveMatch()&&state.cue===id,section=banks.find(b=>b.id===c.bank)?.title||'Opening';
  return '<button class="remote-slide-row '+(live?'active':'')+'" data-kind="'+esc(c.kind||'teaching')+'" data-cue="'+esc(id)+'" '+(canTake?'':'disabled')+' '+(live?'aria-current="true"':'')+'><span class="remote-slide-number">'+String(positions.get(id)).padStart(2,'0')+'</span><span><strong>'+esc(c.title)+'</strong><small>'+esc(section)+(live?' · LIVE':state.revealed.includes(id)?' · Shared':'')+'</small></span><span class="remote-slide-kind">'+esc(c.kind==='scripture'?'KJV':c.kind)+'</span></button>';
 }).join(''):'<p class="muted">No slides match. Try another search or section.</p>';
}
function updateRemote(){
 if(!$('#remote-current-title'))return;
 const match=liveMatch(),authenticated=!!hostCode&&online,ready=authenticated&&!busy,canTake=ready&&match;
 const seq=order(),i=match?sessionPosition(selected.id,state.cue,state.bank,scriptCursor):0,cue=cues[seq[i]],item=match?activeItem():0,count=itemCount(cue);
 const nextItem=withinItem(1),prevItem=withinItem(-1),next=match?sessionAdjacent(selected.id,state.cue,state.bank,scriptCursor,1):null,prev=match?sessionAdjacent(selected.id,state.cue,state.bank,scriptCursor,-1):null;
 $('#remote-room-status').textContent=!online?'Connection unavailable · controls locked':match?'LIVE · SESSION '+selected.roman:'LIVE NOW: SESSION '+liveSession().roman+' · '+liveSession().title;
 $('#remote-room-status').classList.toggle('on-air',online&&match);
 $('#remote-dock-status').textContent=busy?'Sending…':!online?'Offline':!authenticated?'Locked':match?'● LIVE':'Not live';
 $('#remote-access').classList.toggle('hidden',authenticated&&match);
 $('#host-login').classList.toggle('hidden',authenticated);
 $('#host-login button').disabled=busy;
 $('#remote-activate-panel').classList.toggle('hidden',!authenticated||match);
 $('#remote-activation-copy').textContent='Session '+liveSession().roman+' is currently on the projector. This remote will not send slides until you start Session '+selected.roman+'.';
 $('#activate-session').textContent='Start SESSION '+selected.roman;
 $('#activate-session').disabled=!ready||match;
 $('#script-progress').textContent='SLIDE '+(i+1)+' / '+seq.length+(count>1?' · ITEM '+(item+1)+' / '+count:'');
 $('#script-next span').textContent=match&&state.question?'RETURN TO SLIDE ›':nextItem?'NEXT ITEM ›':'NEXT SLIDE ›';
 $('#script-next-title').textContent=match&&state.question?'Hide question':nextItem?cue.items[item+1][0]:next?cues[next].title:match?'End of session':'Activate session first';
 $('#script-prev').textContent=prevItem?'‹ PREV ITEM':'‹ PREV SLIDE';
 $('#script-prev').setAttribute('aria-label',prevItem?'Previous item':'Previous slide');
 $('#script-next').disabled=!canTake||(!state.question&&!next&&!nextItem);
 $('#script-prev').disabled=!canTake||!!state.question||(!prev&&!prevItem);
 $('#remote-current-status').textContent=match?'CURRENT SLIDE':'SESSION PREVIEW · NOT LIVE';
 $('#remote-current-meta').textContent=(banks.find(b=>b.id===cue.bank)?.title||'Opening')+' · '+(i+1)+' / '+seq.length+(count>1?' · ITEM '+(item+1)+' / '+count:'');
 $('#remote-current-title').textContent=cue.title;
 $('#remote-current-text').textContent=count>1?visibleText(cue,item):cue.summary??cue.text;
 $('#remote-current-text').classList.toggle('verse',cue.kind==='scripture');
 $('#remote-notes-text').textContent=$('#remote-current-text').textContent;
 const output=state.question?'QUESTION · '+(state.question.name||'Anonymous'):state.gameCode?'GAME · '+state.gameCode:state.timerUntil?'COUNTDOWN':state.poll?'POLL · '+(polls[state.poll]?.title||'Live poll'):state.cue==='black'?'BLACKOUT':cues[state.cue]?.title||'Welcome';
 $('#remote-live-title').textContent=!online?'Connection unavailable':(match?'':'Session '+liveSession().roman+' · ')+output;
 $('#remote-live-title').title=$('#remote-live-title').textContent;
 $('#remote-guidance').textContent=cue.riff||'Read the slide and explain the point in your own words.';
 const overlay=$('#remote-overlay'),overlayKey=JSON.stringify([match,state.poll,state.pollOpen,state.pollReveal,state.timerUntil,state.gameCode,state.cue,state.question]);
 if(overlay.dataset.key!==overlayKey){
  overlay.dataset.key=overlayKey;
  overlay.innerHTML=!match?'':state.question?'<p>LIVE QUESTION · '+esc(state.question.name||'ANONYMOUS')+'</p><p>'+esc(state.question.body)+'</p><button class="remote-wide" data-action="hideQuestion">Return to lesson</button>':state.gameCode?'<p>LIVE GAME · '+esc(state.gameCode)+'</p><button class="remote-wide" data-action="gameEnd">Return to lesson</button>':state.timerUntil?'<p>COUNTDOWN · <span id="remote-clock"></span></p><button class="remote-wide" data-action="timerEnd">Stop countdown</button>':state.poll?'<p>'+(state.pollOpen?'POLL OPEN':'POLL CLOSED')+' · '+esc(polls[state.poll].title)+'</p><div class="remote-grid"><button data-action="closePoll">Close & reveal</button><button data-action="hidePoll">Hide poll</button></div>':state.cue==='black'?'<p>PROJECTOR BLACKED OUT</p><button class="remote-wide" data-remote-action="restore">Restore slide</button>':'';
  overlay.classList.toggle('hidden',!overlay.innerHTML);
 }
 tick();
 $('#attendance').textContent=authenticated?attendance:0;updateParticipants(authenticated);
 const pending=authenticated?questions.filter(q=>q.status==='pending'):[];
 $('#q-count').textContent=pending.length?'('+pending.length+')':'';
 $('#remote-pending').textContent=pending.length||'';
 const questionList=$('#questions'),questionKey=JSON.stringify([authenticated,pending,ready,match]);
 if(questionList.dataset.key!==questionKey){
  questionList.dataset.key=questionKey;questionList.innerHTML=!authenticated?'<p class="muted">Connect to view questions.</p>':pending.length?pending.map(q=>questionMarkup(q,canTake,ready)).join(''):'<p class="muted">No pending questions.</p>';
 }
 updateQuestionScreen(canTake);
 const pollView=$('#host-poll'),pollKey=JSON.stringify([match,authenticated,state.poll,state.pollOpen,state.counts]);
 if(pollView.dataset.key!==pollKey){
  pollView.dataset.key=pollKey;
  pollView.innerHTML=match&&authenticated&&state.poll?'<p>'+esc(polls[state.poll].title)+'</p><small>'+(state.pollOpen?'Open':'Closed')+'</small>'+resultHtml(polls[state.poll],state.counts||[]):'<p class="muted">No active poll for this session.</p>';
 }
 if(!authenticated)$('#poll-history').innerHTML='';
 updateScores();
 document.querySelectorAll('.remote-shell [data-timer],.remote-shell [data-cue="black"],.remote-shell [data-remote-action="restore"],.remote-shell [data-action="closePoll"],.remote-shell [data-action="hidePoll"],.remote-shell [data-action="timerEnd"],.remote-shell [data-action="gameEnd"],.remote-shell [data-action="hideQuestion"],.remote-shell [data-remote-action="openPoll"],.remote-shell #game-form button,.remote-shell #remote-restart').forEach(b=>{
  const action=b.dataset.action;
  b.disabled=!canTake||(action==='closePoll'&&(!state.poll||!state.pollOpen))||(action==='hidePoll'&&!state.poll)||(action==='timerEnd'&&!state.timerUntil)||(action==='gameEnd'&&!state.gameCode)||(b.dataset.remoteAction==='openPoll'&&!$('#remote-poll-select').value)||(b.dataset.remoteAction==='restore'&&!state.question&&!state.timerUntil&&!state.gameCode&&!state.poll&&state.cue!=='black')||(b.dataset.cue==='black'&&state.cue==='black');
 });
 document.querySelectorAll('.remote-shell [data-question],.remote-shell [data-action="history"]').forEach(b=>b.disabled=!ready);
 document.querySelectorAll('.remote-shell [data-score],.remote-shell [data-action="resetScore"]').forEach(b=>b.disabled=!ready);
 document.querySelector('.remote-shell [data-action="lock"]').disabled=!hostCode||busy;
 if(!$('#remote-teach').classList.contains('hidden'))renderRemoteList();
}
if(role==='preview'){preview()}else{
if(role==='host')renderHost();else if(isRemote)renderRemote();else if(role==='display')display();else if(identity)renderPortal();else renderLogin();
refresh();setInterval(refresh,isController?1800:2500);setInterval(tick,250);window.addEventListener('online',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
}
