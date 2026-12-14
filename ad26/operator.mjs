import {LESSONS,TOKEN_KEY,validToken,validState,validAction,validPlayerStatus,validSlideIndex,randomId,screenURL,nextState} from "./screencast-contract.mjs";
import {connect} from "./screencast-link.mjs";
import {loadPreviews,wordSlides,cleanWordDeck} from "./slide-grid.mjs";
const $=id=>document.getElementById(id);
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function save(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}
let token=read(TOKEN_KEY);if(!validToken(token)){token=randomId();if(!save(TOKEN_KEY,token))$("setup-status").textContent="Browser storage blocked. Pairing will change when the app closes."}
const stateKey=TOKEN_KEY+".state."+token;let state;try{state=JSON.parse(read(stateKey)||"null")}catch{}
if(!validState(state))state=nextState(null,null,false,randomId());
const url=screenURL(location.origin,token);$("url").value=url;$("open").href=url;
let lastAck=0,ready=false,live=null,receiver=null,ackSeq=-1,browse=state.lesson||"journey",decks={word:[],relationships:[],journey:[]},wordSignature="",gridKey="",pending=null,receiverWord=null;
$("browse-lesson").value=browse;
const link=connect(token,message=>{
 if(message.kind==="hello")publish();
 if(message.kind!=="ack"||message.revision!==state.revision||typeof message.receiver!=="string"||!Number.isSafeInteger(message.seq))return;
 if(receiver===message.receiver&&message.seq<=ackSeq)return;
 receiver=message.receiver;ackSeq=message.seq;lastAck=Date.now();ready=message.ready===true;live=validPlayerStatus(message.status)?message.status:null;
 if(state.lesson==="word"){const deck=cleanWordDeck(message.wordDeck);if(deck){receiverWord=deck;const signature=JSON.stringify(deck);if(signature!==wordSignature){wordSignature=signature;decks.word=wordSlides(deck);gridKey="";}}}
 if(pending&&live?.index===pending.index)pending=null;
 render();
},status=>{$("network").textContent=status;publish();});
function publish(){link.send({kind:"state",state});}
function update(next){state=next;ready=false;lastAck=0;live=null;pending=null;save(stateKey,JSON.stringify(state));render();publish();}
function connected(){return Date.now()-lastAck<8500}
function canControl(){return connected()&&ready&&!!state.lesson&&!!live&&!state.black}
function renderGrid(){
 const items=decks[browse]||[],key=browse+":"+items.length+":"+wordSignature;
 if(gridKey!==key){
  gridKey=key;const grid=$("slide-grid"),nav=$("group-nav");grid.replaceChildren();nav.replaceChildren();
  let group=null;
  for(const slide of items){
   if(slide.group!==group){group=slide.group;const section=document.createElement("div");section.className="group-label";section.id="group-"+slide.index;section.textContent=group;grid.append(section);
    const jump=document.createElement("button");jump.type="button";jump.textContent=group;jump.addEventListener("click",()=>section.scrollIntoView({block:"start",behavior:"smooth"}));nav.append(jump);}
   const b=document.createElement("button");b.type="button";b.className="slide-tile";b.dataset.index=String(slide.index);b.dataset.kind=slide.kind;b.setAttribute("aria-label","Take slide "+(slide.index+1)+": "+slide.title);
   const thumb=document.createElement("span");thumb.className="thumb";const title=document.createElement("strong");title.textContent=slide.title;const body=document.createElement("span");body.className="thumb-copy";body.textContent=slide.body;thumb.append(title,body);
   const foot=document.createElement("span");foot.className="tile-footer";const n=document.createElement("span");n.textContent=String(slide.index+1).padStart(2,"0");const label=document.createElement("span");label.textContent=slide.title;const flag=document.createElement("span");flag.className="live-flag";foot.append(n,label,flag);b.append(thumb,foot);b.addEventListener("click",()=>takeSlide(slide.index));grid.append(b);
  }
 }
 $("deck-title").textContent=LESSONS[browse].title;
 const active=browse===state.lesson,can=active&&canControl();
 $("slide-status").textContent=active&&live?"Slide "+(live.index+1)+" / "+live.count+(state.black||live.black?" · Blackout":" · On projector"):items.length?items.length+" slides · "+(active?"Waiting for projector":"Preview only"):"No slides loaded";
 $("grid-note").textContent=!items.length?"Slide content could not be loaded. Reload the operator app.":!active?"Preview only. Select Take live above to enable slide buttons.":!can?"Slide controls unlock when the projector is ready and blackout is cleared.":pending?"Taking slide "+(pending.index+1)+"…":"Click any slide to take it directly to the projector.";
 document.querySelectorAll(".slide-tile").forEach(b=>{const index=Number(b.dataset.index),on=active&&connected()&&ready&&live?.index===index,waiting=active&&pending?.index===index;b.disabled=!can||!validSlideIndex(index,live?.count);b.classList.toggle("on-air",on);b.classList.toggle("pending",waiting);b.setAttribute("aria-pressed",String(on));b.querySelector(".live-flag").textContent=on?"LIVE":waiting?"TAKING":"";});
 $("find-live").disabled=!(active&&live&&connected()&&ready);
}
function render(){
 const online=connected();
 $("connection").textContent=online?(ready?"ScreenCast ready":"ScreenCast loading"):"Waiting for ScreenCast";
 $("connection").dataset.live=String(online&&ready);
 $("current").textContent=state.black||live?.black?"Blackout":state.lesson?LESSONS[state.lesson].title:"Standby";
 $("black").textContent=state.black?"Clear blackout":"Blackout";$("black").setAttribute("aria-pressed",String(state.black));
 document.querySelectorAll("[data-lesson]").forEach(b=>{const active=b.dataset.lesson===state.lesson;b.classList.toggle("active",active);b.textContent=active?"On output":"Take live";b.setAttribute("aria-pressed",String(active));});
 document.querySelectorAll("[data-action]").forEach(b=>b.disabled=!canControl());
 renderGrid();
}
function takeSlide(index){if(browse!==state.lesson||!canControl()||!validSlideIndex(index,live.count))return;if(index===live.index&&!live.black)return;pending={index,at:Date.now()};link.send({kind:"goto",launch:state.launch,id:randomId(),index});render();}
function action(a){if(!canControl()||!validAction(a))return;link.send({kind:"action",launch:state.launch,id:randomId(),action:a});}
document.querySelectorAll("[data-lesson]").forEach(b=>b.addEventListener("click",()=>{
 const id=b.dataset.lesson;if(!Object.hasOwn(LESSONS,id))return;browse=id;$("browse-lesson").value=id;
 if(state.lesson===id){render();return;}
 update(nextState(state,id,false,randomId()));
}));
$("browse-lesson").addEventListener("change",e=>{if(Object.hasOwn(LESSONS,e.target.value)){browse=e.target.value;render();}});
$("grid-size").addEventListener("change",e=>{if(["small","medium","large"].includes(e.target.value)){$("slide-grid").dataset.size=e.target.value;save("ad26.grid.size",e.target.value);}});
const size=read("ad26.grid.size");if(["small","medium","large"].includes(size)){$("grid-size").value=size;$("slide-grid").dataset.size=size;}
$("find-live").addEventListener("click",()=>document.querySelector(".slide-tile.on-air")?.scrollIntoView({block:"center",behavior:"smooth"}));
$("black").addEventListener("click",()=>update(nextState(state,state.lesson,!state.black,state.launch)));
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>action(b.dataset.action)));
document.addEventListener("keydown",e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.target.closest("input,select,textarea,[contenteditable]"))return;if(e.key===" "&&e.target.closest("button,a"))return;const a=({"ArrowRight":"next","PageDown":"next","ArrowLeft":"prev","PageUp":"prev"," ":"next","Home":"first","End":"last"})[e.key];if(a&&canControl()){e.preventDefault();action(a);}});
$("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(url);$("setup-status").textContent="Paired URL copied."}catch{$("url").select();$("setup-status").textContent="Press Ctrl+C or Cmd+C to copy the selected URL."}});
let promptEvent;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;$("install").hidden=false;});
$("install").addEventListener("click",async()=>{if(!promptEvent)return;await promptEvent.prompt();promptEvent=null;$("install").hidden=true;});
window.addEventListener("appinstalled",()=>{$("install").hidden=true;});
loadPreviews(localStorage).then(result=>{decks=result;if(receiverWord)decks.word=wordSlides(receiverWord);gridKey="";render();});
setInterval(()=>{if(pending&&Date.now()-pending.at>3500){pending=null;$("setup-status").textContent="Slide confirmation timed out. Verify the projector connection before trying again.";}publish();render();},2500);render();publish();
