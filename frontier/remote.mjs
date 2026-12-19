// Phone-first speaker interface. This module renders controls only; the shared
// host client owns authentication, revision-checked writes and live room state.
import {allBanks as banks,cues,polls,sessions,sessionForPoll} from './content.mjs';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const remoteHref=id=>'/frontier/?view=remote&session='+encodeURIComponent(id);
export function remoteSearch(session,bank='',query=''){
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return session.order.filter(id=>{
  const c=cues[id],b=c.bank||session.banks[0];
  return (!bank||b===bank)&&terms.every(t=>[c.title,c.text,c.kind,banks.find(x=>x.id===b)?.title].filter(Boolean).join(' ').toLowerCase().includes(t));
 });
}
export function remoteMarkup(session){
 const links=sessions.map(s=>'<a '+(s.id===session.id?'aria-current="page" ':'')+'class="remote-session-link" href="'+remoteHref(s.id)+'">SESSION '+s.roman+'</a>').join('');
 const tabs=[['teach','Teach'],['notes','Notes'],['questions','Questions'],['polls','Polls'],['people','People'],['more','Tools']];
 const tabButtons=tabs.map(([id,title],i)=>'<button type="button" role="tab" aria-controls="remote-'+id+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'" data-remote-tab="'+id+'" id="remote-tab-'+id+'">'+title+(id==='questions'?'<span id="remote-pending"></span>':'')+'</button>').join('');
 const pollOptions=Object.entries(polls).filter(([id])=>sessionForPoll(id).id===session.id).map(([id,p])=>'<option value="'+e(id)+'">'+e(p.title)+'</option>').join('');
 return '<div class="remote-shell" data-session="'+session.id+'">'+
 '<section class="remote-hero"><details class="remote-session-picker"><summary>Switch session</summary><div class="remote-session-links">'+links+'</div></details><div class="ey">SESSION '+session.roman+'</div><h1>'+e(session.title)+'</h1><div id="remote-room-status" class="remote-room-status" role="status">Connecting to room…</div></section>'+
 '<section class="remote-access panel" id="remote-access"><form id="host-login" class="fields"><label>Host code<input type="password" id="host-code" autocomplete="current-password" required></label><button class="primary" type="submit">Connect remote</button></form><div id="remote-activate-panel" class="hidden"><p id="remote-activation-copy"></p><button class="primary" data-action="activate" id="activate-session">Start session</button></div></section>'+
 '<section id="remote-teach" class="remote-page" role="tabpanel" aria-labelledby="remote-tab-teach">'+
 '<div class="remote-now panel"><div class="ey" id="remote-current-status">CURRENT SLIDE</div><div class="remote-current-meta" id="remote-current-meta"></div><h2 id="remote-current-title"></h2><details class="remote-current-detail"><summary>Full slide text</summary><div id="remote-current-text"></div></details><div id="remote-overlay" class="hidden"></div></div>'+
 '<div class="panel remote-search"><label>Find a cue<input id="remote-search" type="search" placeholder="Title, Scripture, keyword…" autocomplete="off"></label><label>Chapter<select id="remote-bank-select"><option value="__live">Follow live chapter</option><option value="">All chapters</option>'+banks.filter(b=>session.banks.includes(b.id)).map(b=>'<option value="'+e(b.id)+'">'+e(b.title)+'</option>').join('')+'</select></label><div id="remote-slide-count" class="note"></div></div><div id="remote-slide-list" class="remote-slide-list"></div>'+
  '</section>'+
 '<section id="remote-notes" class="remote-page hidden" role="tabpanel" aria-labelledby="remote-tab-notes">'+
 '<details class="panel remote-details" id="remote-speaker" open><summary>Speaker guidance</summary><p id="remote-guidance"></p></details><section class="panel"><h2>Current slide text</h2><div id="remote-notes-text"></div></section>'+
  '</section>'+
 '<section id="remote-questions" class="remote-page hidden" role="tabpanel" aria-labelledby="remote-tab-questions">'+
 '<section class="panel" id="question-panel"><h2>Questions <small id="q-count"></small></h2><div id="question-on-air"></div><div id="questions"></div></section>'+
  '</section>'+
 '<section id="remote-polls" class="remote-page hidden" role="tabpanel" aria-labelledby="remote-tab-polls">'+
 '<section class="panel"><h2>Live poll</h2><div id="host-poll"></div><div class="remote-grid"><button data-action="closePoll">Close & reveal</button><button data-action="hidePoll">Hide poll</button></div><label class="remote-spaced">Choose a poll<select id="remote-poll-select"><option value="">Select a poll…</option>'+pollOptions+'</select></label><button data-remote-action="openPoll" class="primary remote-wide">Open selected poll</button><button data-action="history" class="remote-wide remote-spaced">Poll history</button><div id="poll-history"></div></section>'+
  '</section>'+
 '<section id="remote-people" class="remote-page hidden" role="tabpanel" aria-labelledby="remote-tab-people">'+
 '<section class="panel"><h2>Participants <small id="participants-count"></small></h2><p class="note">Checked in to Frontier today</p><div id="participants-list"></div></section>'+
  '</section>'+
 '<section id="remote-more" class="remote-page hidden" role="tabpanel" aria-labelledby="remote-tab-more">'+
 '<section id="score-panel" class="panel hidden"><h2>Team challenge</h2><p class="note">Local operator score only.</p><div id="scores"></div></section>'+
 '<section class="panel"><h2>Bible Battle</h2><a class="button remote-wide" href="/games/host?room=frontier" target="_blank" rel="noopener">Open game host ↗</a><form id="game-form" class="fields remote-spaced"><label>Game code<input id="game-code" maxlength="6" pattern="[A-Za-z0-9]{6}" placeholder="ABC123" required autocapitalize="characters"></label><button class="primary">Share game with room</button></form><button class="remote-wide remote-spaced" data-action="gameEnd">Return to lesson</button></section>'+
  '<section class="panel"><h2>Countdown</h2><div class="remote-grid remote-three"><button data-timer="2">2 MIN</button><button data-timer="5">5 MIN</button><button data-timer="10">10 MIN</button></div><button data-action="timerEnd" class="remote-wide remote-spaced">Stop timer</button></section><section class="panel"><h2>Projector</h2><div class="remote-grid"><button data-cue="black" class="remote-danger">Blackout</button><button data-remote-action="restore">Restore slide</button></div><div class="remote-grid remote-spaced"><a class="button" href="/frontier/?view=display" target="_blank" rel="noopener">Projector ↗</a><a class="button" href="/frontier/?view=preview&session='+session.id+'" target="_blank" rel="noopener">Preview ↗</a></div></section>'+
 '<section class="panel"><h2>Phone controls</h2><button type="button" id="remote-zoom-toggle" class="remote-wide" data-remote-action="zoom" aria-pressed="true">Zoom lock: ON</button><p class="note remote-spaced">Prevents accidental pinch and double-tap zoom while teaching. Turn off to magnify.</p></section><section class="panel"><h2>Room access</h2><p><span id="attendance">0</span> check-ins</p><details class="remote-details"><summary>Audience QR</summary><div id="host-qr" class="qrcode"></div><button data-action="copy">Copy join link</button></details><a class="button remote-wide remote-spaced" href="/frontier/?view=host&session='+session.id+'">Full controller ↗</a><button id="remote-restart" class="remote-wide remote-spaced" data-action="activate">Start session again</button><button data-action="lock" class="remote-wide remote-spaced">Lock remote</button></section></section>'+
 '<div class="remote-dock"><div class="remote-live-line"><span class="remote-live-label">OUTPUT</span><strong id="remote-live-title">Connecting…</strong></div><div class="remote-dock-meta"><strong id="script-progress">Connecting…</strong><span id="remote-dock-status"></span></div><div class="remote-dock-buttons"><button data-step="-1" id="script-prev" aria-label="Previous slide">‹ PREV</button><button data-step="1" class="primary" id="script-next"><span>NEXT SLIDE ›</span><small id="script-next-title"></small></button></div><nav class="remote-tabs" role="tablist" aria-label="Remote controls">'+tabButtons+'</nav></div></div>';
}
