import {normalizeReadingMode,scriptureBank,readingReference,scripturePages,topicReadings,lookupKJV,validScripture,drawScripture} from "./scripture-control.mjs";
import {wordDeckFor,wordPreviewDeck} from "./built-on-the-word-deck.mjs";
import {DISPLAY_MODELS,ROOM_MODES,outputCount,outputSlot,normalizeDisplays,activeProfile,changeDisplay,mirrorCue} from "./output-config.mjs";
import {COLOR_CONTROLS,NEUTRAL_COLOR,normalizeColor,normalizeMode,isNeutralColor,sameColor,applyColor} from "./output-color.mjs";
import {LESSONS,TOKEN_KEY,validToken,validState,validAction,validPlayerStatus,validSlideIndex,randomId,screenURL,nextState,targetSlide} from "./screencast-contract.mjs";
import {connect} from "./screencast-link.mjs";
import {loadPreviews,wordSlides,cleanWordDeck,cleanRelationshipDeck} from "./slide-grid.mjs";
const $=id=>document.getElementById(id);
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function save(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}
let token=read(TOKEN_KEY);if(!validToken(token)){token=randomId();if(!save(TOKEN_KEY,token))$("setup-status").textContent="Browser storage blocked. Pairing will change when the app closes."}
const stateKey=TOKEN_KEY+".state."+token;let state;try{state=JSON.parse(read(stateKey)||"null")}catch{}
if(!validState(state))state=nextState(null,null,false,randomId());
state={...state,readingMode:normalizeReadingMode(state.readingMode),scripture:validScripture(state.scripture)&&state.lesson==="word"&&state.mode==="slides"?state.scripture:null,color:normalizeColor(state.color),mode:normalizeMode(state.mode),bypass:state.bypass===true,outputCount:outputCount(state.outputCount),displays:normalizeDisplays(state)};
const url=screenURL(location.origin,token);$("url").value=url;$("open").href=url;
let lastAck=0,ready=false,live=null,receiver=null,ackSeq=-1,confirmedRevision=-1,confirmedOutput=null,sendTimer=null,browse=state.lesson||"journey",decks={word:[],relationships:[],journey:[]},wordSignature="",relationshipSignature="",gridKey="",pending=null,receiverWord=null;
$("browse-lesson").value=browse;
let calibrationSlot=1,outputListKey="",guideKey="",mirrorKey="",mirrorStamp=0;const selected={word:0,relationships:0,journey:0};let previewEnabled=true,previewLesson=null,previewWordKey="",previewIndex=-1,previewLoad=0,previewTimer=null;const outputAcks=new Map();
const link=connect(token,message=>{
 if(message.kind==="hello")publish();
 if(message.kind!=="ack"||message.revision!==state.revision||typeof message.receiver!=="string"||!Number.isSafeInteger(message.seq))return;
 const slot=outputSlot(message.slot??1);if(slot>state.outputCount)return;const prevAck=outputAcks.get(slot);if(prevAck?.receiver===message.receiver&&message.seq<=prevAck.seq)return;outputAcks.set(slot,{...message,at:Date.now()});if(slot!==1){renderOutputs();renderColor();return;}
 if(receiver===message.receiver&&message.seq<=ackSeq)return;
 const previousIndex=live?.index,previousCount=live?.count,wasPending=!!pending;receiver=message.receiver;ackSeq=message.seq;lastAck=Date.now();confirmedRevision=message.revision;confirmedOutput=message.output||null;ready=message.ready===true;live=validPlayerStatus(message.status)?message.status:null;
 if(state.lesson==="word"){const deck=cleanWordDeck(message.wordDeck);if(deck){receiverWord=deck;const signature=JSON.stringify(deck);if(signature!==wordSignature){wordSignature=signature;decks.word=wordSlides(deck);gridKey="";}}}
 if(state.lesson==="relationships")setRelationshipDeck(message.relationshipDeck);
 if(pending&&live?.index===pending.index&&!live?.black)pending=null;if(state.lesson&&live&&!pending&&(wasPending||previousIndex!==live.index||previousCount!==live.count)&&!state.black&&!live.black&&state.mode==="slides")selected[state.lesson]=live.index;
 sendMirror();render();
},status=>{$("network").textContent=status;publish();});
function sendMirror(force=false){if(state.outputCount<2||!ready||!live||!connected())return;const m=mirrorCue(state.launch,live,state.lesson==="word"?receiverWord:null),key=JSON.stringify(m);if(force||key!==mirrorKey){mirrorKey=key;mirrorStamp=Math.max(Date.now(),mirrorStamp+1);link.send({...m,revision:state.revision,stamp:mirrorStamp});}}
function publish(){if(sendTimer!==null){clearTimeout(sendTimer);sendTimer=null;}link.send({kind:"state",state});sendMirror(true);}
function update(next,{throttle=false}={}){const changed=next.launch!==state.launch||next.lesson!==state.lesson;state=next;pending=null;if(changed){ready=false;live=null;pending=null;receiverWord=null;mirrorKey="";}if(calibrationSlot>state.outputCount)calibrationSlot=1;save(stateKey,JSON.stringify(state));render();if(throttle){if(sendTimer===null)sendTimer=setTimeout(publish,100);}else publish();}
function outputUpdate(patch,throttle=false){update(nextState(state,state.lesson,state.black,state.launch,patch),{throttle});}
function connected(){return Date.now()-lastAck<8500}
function canControl(){return connected()&&ready&&state.mode==="slides"&&!!state.lesson&&!!live&&!state.black&&!state.scripture&&(state.lesson!=="word"||live.readingMode===state.readingMode)}
function setRelationshipDeck(value){const deck=cleanRelationshipDeck(value);if(!deck)return false;const signature=JSON.stringify(deck);if(signature===relationshipSignature)return false;relationshipSignature=signature;decks.relationships=deck;gridKey="";return true;}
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
 $("slide-status").textContent=active&&live?"Slide "+(live.index+1)+" / "+live.count+(state.black||live.black?" · Blackout":state.mode!=="slides"?" · Off air":" · On projector"):items.length?items.length+" slides · "+(active?"Waiting for projector":"Preview only"):"No slides loaded";
 $("grid-note").textContent=!items.length?"Slide content could not be loaded. Reload the operator app.":!active?"Click to preview any slide. Take the lesson live to send to ScreenCast.":!can?"Local rehearsal: click slides to preview. Open ScreenCast’s internal monitor or projector to send cues.":pending?"Taking slide "+(pending.index+1)+"…":"Click any slide to take it directly to the projector.";
 document.querySelectorAll(".slide-tile").forEach(b=>{const index=Number(b.dataset.index),on=active&&connected()&&ready&&state.mode==="slides"&&!state.black&&!live?.black&&live?.index===index,waiting=active&&pending?.index===index;const chosen=selected[browse]===index;b.disabled=!validSlideIndex(index,items.length);b.classList.toggle("on-air",on);b.classList.toggle("pending",waiting);b.classList.toggle("selected",chosen);b.setAttribute("aria-pressed",String(chosen));b.querySelector(".live-flag").textContent=waiting?"TAKING":on?"LIVE":chosen?"SELECTED":"";});
 $("find-live").disabled=!(active&&live&&connected()&&ready);
}
function render(){
 renderOutputs();
 const online=connected();
 $("connection").textContent=online?(ready?"ScreenCast ready":"ScreenCast loading"):"Waiting for ScreenCast";
 $("connection").dataset.live=String(online&&ready);
 $("current").textContent=state.black?"Blackout":state.mode==="chart"?"Test pattern":state.mode==="standby"?"Established / Standby":state.scripture?"Scripture · "+state.scripture.reference:live?.black?"Blackout":state.lesson?LESSONS[state.lesson].title:"Black / Idle";
 for(const [id,mode] of [["standby","standby"],["chart","chart"],["return-slides","slides"]])$(id).setAttribute("aria-pressed",String(state.mode===mode&&!state.scripture));
 renderColor();
 $("black").textContent=state.black?"Clear blackout":"Blackout";$("black").setAttribute("aria-pressed",String(state.black));
 document.querySelectorAll("[data-lesson]").forEach(b=>{const active=b.dataset.lesson===state.lesson;b.classList.toggle("active",active);b.textContent=active?"On output":"Take live";b.setAttribute("aria-pressed",String(active));});
 document.querySelectorAll("[data-action]").forEach(b=>b.disabled=!canControl());
 renderGrid();renderProgram();renderScriptureBank();
}
function takeSlide(index,target=browse){if(state.scripture&&target===state.lesson)return;if(!validSlideIndex(index,decks[target]?.length))return;selected[target]=index;if(target!==state.lesson||!canControl()||!validSlideIndex(index,live.count)){render();return;}if(index===live.index&&!live.black&&!pending){pending=null;render();return;}const command={kind:"goto",launch:state.launch,revision:state.revision,id:randomId(),index,stamp:mirrorStamp=Math.max(Date.now(),mirrorStamp+1)};pending={index,at:Date.now(),command};render();link.send(command);}
function previewURL(lesson){const url=new URL(LESSONS[lesson].url,location.origin);if(lesson==="relationships"){url.searchParams.set("view","deck");url.searchParams.delete("ad26Screen");url.searchParams.set("ad26Preview","1");}if(lesson==="word"){url.searchParams.set("readingMode",state.readingMode);if(receiverWord)url.searchParams.set("ad26Mirror","1");}return url.href;}
function syncPreview(){if(!previewEnabled)return;const frame=$("program-frame"),index=selected[browse]??0;try{const p=frame.contentWindow.AD26ScreenPlayer;if(browse==="word")p?.setReadingMode?.(state.readingMode);if(browse==="relationships"&&setRelationshipDeck(p?.deck?.()))renderGrid();const s=p?.status();if(!validPlayerStatus(s))return;const target=Math.min(index,s.count-1);if(previewIndex!==target||s.index!==target||s.black){p.go(target);previewIndex=target;}const tools=frame.contentDocument.getElementById("tools");if(tools)tools.style.display="none";if(browse==="relationships"){const bar=frame.contentDocument.querySelector(".preview-tools");if(bar)bar.style.display="none";}$("program-cover").hidden=false;$("program-cover").style.display="none";}catch{}}
function renderProgram(){const chosen=selected[browse]??0,items=decks[browse]||[];$("program-title").textContent=items[chosen]?.title||LESSONS[browse].title;const liveHere=browse===state.lesson&&connected()&&ready&&live?.index===chosen&&!state.black&&state.mode==="slides"&&!live.black&&!state.scripture;$("program-state").textContent=(pending&&browse===state.lesson?"Cue pending":liveHere?"Receiver confirmed · slide "+(chosen+1):"Local preview · slide "+(chosen+1))+" / "+(items.length||"…");$("program-flag").textContent=liveHere?"RECEIVER CONFIRMED":"LOCAL PREVIEW";$("program-monitor").dataset.confirmed=String(!!liveHere);$("program-monitor").hidden=!previewEnabled;if(!previewEnabled)return;const wordKey=browse==="word"&&receiverWord?JSON.stringify(receiverWord):"";if(previewLesson!==browse||wordKey!==previewWordKey){previewLesson=browse;previewWordKey=wordKey;previewIndex=-1;if(wordKey)try{sessionStorage.setItem("ad26.mirror.word.deck",wordKey)}catch{}$("program-cover").textContent="Loading slide preview…";$("program-cover").style.display="grid";$("program-frame").src=previewURL(browse);}syncPreview();}
$("program-toggle").addEventListener("click",()=>{previewEnabled=!previewEnabled;$("program-toggle").setAttribute("aria-pressed",String(previewEnabled));$("program-toggle").textContent=previewEnabled?"Hide preview":"Show preview";if(!previewEnabled){$("program-frame").removeAttribute("src");previewLesson=null;previewIndex=-1;}renderProgram();});
$("program-frame").addEventListener("load",()=>{previewIndex=-1;syncPreview();});
setInterval(syncPreview,250);

function action(a){if(!canControl()||!validAction(a))return;const index=targetSlide(a,pending?.index??live.index,live.count);if(index!==null)takeSlide(index,state.lesson);}
document.querySelectorAll("[data-lesson]").forEach(b=>b.addEventListener("click",()=>{
 const id=b.dataset.lesson;if(!Object.hasOwn(LESSONS,id))return;browse=id;$("browse-lesson").value=id;
 if(state.lesson===id){if(state.mode!=="slides"||state.scripture)update(nextState(state,id,state.black,state.launch,{mode:"slides",scripture:null}));else render();return;}
 update(nextState(state,id,state.black,randomId(),{mode:"slides"}));
}));
$("browse-lesson").addEventListener("change",e=>{if(Object.hasOwn(LESSONS,e.target.value)){browse=e.target.value;render();}});
$("grid-size").addEventListener("change",e=>{if(["small","medium","large"].includes(e.target.value)){$("slide-grid").dataset.size=e.target.value;save("ad26.grid.size",e.target.value);}});
const size=read("ad26.grid.size");if(["small","medium","large"].includes(size)){$("grid-size").value=size;$("slide-grid").dataset.size=size;}
$("find-live").addEventListener("click",()=>document.querySelector(".slide-tile.on-air")?.scrollIntoView({block:"center",behavior:"smooth"}));
$("black").addEventListener("click",()=>update(nextState(state,state.lesson,!state.black,state.launch)));
for(const [id,mode] of [["standby","standby"],["chart","chart"],["return-slides","slides"]])$(id).addEventListener("click",()=>outputUpdate({mode,scripture:null}));
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>action(b.dataset.action)));
document.addEventListener("keydown",e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.target.closest("input,select,textarea,[contenteditable]"))return;if(e.key===" "&&e.target.closest("button,a"))return;const a=({"ArrowRight":"next","PageDown":"next","ArrowLeft":"prev","PageUp":"prev"," ":"next","Home":"first","End":"last"})[e.key];if(a&&canControl()){e.preventDefault();action(a);}});
$("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(url);$("setup-status").textContent="Paired URL copied."}catch{$("url").select();$("setup-status").textContent="Press Ctrl+C or Cmd+C to copy the selected URL."}});
let promptEvent;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;$("install").hidden=false;});
$("install").addEventListener("click",async()=>{if(!promptEvent)return;await promptEvent.prompt();promptEvent=null;$("install").hidden=true;});
window.addEventListener("appinstalled",()=>{$("install").hidden=true;});
const colorInputs={};
for(const [key,meta] of Object.entries(COLOR_CONTROLS)){const row=document.createElement("label");row.className="color-row";const name=document.createElement("span");name.textContent=meta.label;const value=document.createElement("output");const input=document.createElement("input");input.type="range";input.min=meta.min;input.max=meta.max;input.step=meta.step;input.setAttribute("aria-label",meta.label);input.addEventListener("input",()=>displayUpdate({color:{...activeProfile(state,calibrationSlot).color,[key]:Number(input.value)}},true));input.addEventListener("change",publish);row.append(name,value,input);$("color-controls").append(row);colorInputs[key]={input,value,meta};}
function displayUpdate(patch,throttle=false){outputUpdate({displays:changeDisplay(state,calibrationSlot,patch)},throttle);}
function renderOutputs(){
 const count=state.outputCount;$("output-count").value=count;$("output-count-label").textContent=count===1?"Single projector output":count+" audience outputs";
 $("display-summary").textContent=count===1?"1 output / Main projector":count+" outputs / Audience mirrors";
 if(outputListKey!==String(count)){
  outputListKey=String(count);const list=$("output-list"),select=$("calibration-output");list.replaceChildren();select.replaceChildren();
  for(let slot=1;slot<=count;slot++){
   const label=slot===1?"Main projector":"Audience mirror "+slot,opt=document.createElement("option");opt.value=slot;opt.textContent=String(slot).padStart(2,"0")+" · "+label;select.append(opt);
   const row=document.createElement("div");row.className="output-device";row.dataset.slot=slot;const title=document.createElement("strong");title.textContent=String(slot).padStart(2,"0")+" / "+label;const status=document.createElement("small");status.className="output-device-status";const copy=document.createElement("button");copy.textContent="Copy URL";copy.addEventListener("click",async()=>{const value=screenURL(location.origin,token,slot);try{await navigator.clipboard.writeText(value);$("setup-status").textContent=label+" URL copied.";}catch{window.prompt("Copy "+label+" URL",value);}});const open=document.createElement("a");open.href=screenURL(location.origin,token,slot);open.target="ad26-screencast-projector-"+slot;open.textContent="Open output";row.append(title,status,copy,open);list.append(row);
  }
 }
 $("calibration-output").value=calibrationSlot;
 document.querySelectorAll(".output-device").forEach(row=>{const slot=Number(row.dataset.slot),a=outputAcks.get(slot),p=activeProfile(state,slot),online=a&&Date.now()-a.at<8500;row.querySelector(".output-device-status").textContent=DISPLAY_MODELS[p.model].name+" · "+(online?(a.ready?"Ready":"Loading"):"Not connected");});
}
function renderColor(){const p=activeProfile(state,calibrationSlot),c=p.color;for(const [key,{input,value,meta}] of Object.entries(colorInputs)){input.value=c[key];value.textContent=(c[key]>0&&meta.neutral===0?"+":"")+c[key]+meta.unit;}
 $("color-output-label").textContent="OUTPUT / "+String(calibrationSlot).padStart(2,"0");$("projector-model").value=p.model;$("room-profile").value=p.room;$("projector-spec").textContent=DISPLAY_MODELS[p.model].spec;
 if(guideKey!==p.model){guideKey=p.model;const model=DISPLAY_MODELS[p.model],list=$("projector-guide");list.replaceChildren();for(const line of model.guide){const li=document.createElement("li");li.textContent=line;list.append(li);}for(const [id,key] of [["projector-source","source"],["projector-manual","manual"]]){const a=$(id);a.hidden=!model[key];if(model[key])a.href=model[key];else a.removeAttribute("href");}}
 $("color-bypass").setAttribute("aria-pressed",String(p.bypass));$("color-bypass").textContent=p.bypass?"Enable correction":"Bypass";$("color-summary").textContent=p.bypass?"Bypassed":isNeutralColor(c)?"Neutral":"Custom / Active";
 applyColor(document,$("color-reference"),c,p.bypass);
 const a=outputAcks.get(calibrationSlot),online=a&&Date.now()-a.at<8500,confirmedRevision=a?.revision,confirmedOutput=a?.output;
 const ok=online&&confirmedRevision===state.revision&&confirmedOutput?.mode===state.mode&&confirmedOutput?.bypass===p.bypass&&sameColor(confirmedOutput?.color,c);$("color-ack").textContent=ok?"Output settings confirmed":online?"Waiting for output confirmation…":"Output offline · settings saved locally";}
$("output-count").addEventListener("change",e=>outputUpdate({outputCount:outputCount(Number(e.target.value))}));
$("calibration-output").addEventListener("change",e=>{calibrationSlot=outputSlot(Number(e.target.value));renderColor();});
$("projector-model").addEventListener("change",e=>{const model=e.target.value;if(!Object.hasOwn(DISPLAY_MODELS,model))return;const p=activeProfile(state,calibrationSlot);if(model===p.model)return;if(!window.confirm("Changing projector model resets both room profiles for this output. Continue?")){renderColor();return;}displayUpdate({model});});
$("room-profile").addEventListener("change",e=>{if(Object.hasOwn(ROOM_MODES,e.target.value))displayUpdate({room:e.target.value});});
$("color-reset").addEventListener("click",()=>displayUpdate({color:NEUTRAL_COLOR,bypass:false}));$("color-bypass").addEventListener("click",()=>displayUpdate({bypass:!activeProfile(state,calibrationSlot).bypass}));

let bankPages=[],bankIndex=0,bankRequest=0,bankRenderKey="";
const bankSelect=$("scripture-select");
for(const [index,r] of scriptureBank.entries()){const option=document.createElement("option");option.value=String(index);option.textContent=readingReference(r);bankSelect.append(option);}
function currentWordPage(){if(state.lesson!=="word"||!live||live.readingMode!==state.readingMode)return null;return wordDeckFor(state.readingMode)[live.index]?.page??null;}
function setBank(readings){bankPages=readings.flatMap(scripturePages);bankIndex=0;bankRenderKey="";$("scripture-error").textContent="";renderScriptureBank();}
function renderScriptureBank(){
 const word=state.lesson==="word",page=currentWordPage(),enabled=word&&connected()&&ready&&!!live&&state.mode==="slides"&&!state.black&&live.readingMode===state.readingMode,active=word&&!!state.scripture,passage=bankPages[bankIndex];
 $("mode-manual").setAttribute("aria-pressed",String(state.readingMode==="manual"));$("mode-inline").setAttribute("aria-pressed",String(state.readingMode==="inline"));
 for(const id of ["mode-manual","mode-inline"])$(id).disabled=!enabled||active;
 $("scripture-topic").disabled=!page||!topicReadings(page).length;
 $("scripture-show").disabled=!enabled||!validScripture(passage);
 $("scripture-return").disabled=!active;
 $("scripture-prev").disabled=bankIndex<=0;$("scripture-next").disabled=bankIndex>=bankPages.length-1;
 $("scripture-context").textContent=word&&live?"Current teaching slide "+(page??"…")+" · "+(state.readingMode==="manual"?"27 teaching slides":"76 slides including KJV readings"): "Take Built on the Word live to enable Scripture controls.";
 $("scripture-live").textContent=active?(state.black?"Scripture held by blackout":confirmedRevision===state.revision&&confirmedOutput?.scriptureRef===state.scripture.reference?"On air · "+state.scripture.reference:"Waiting for output confirmation · "+state.scripture.reference)+" · Return to slide "+((live?.index??0)+1):"No manual Scripture on air";
 const key=JSON.stringify(passage??null);if(key!==bankRenderKey){bankRenderKey=key;const box=$("scripture-preview");box.replaceChildren();if(passage){const h=document.createElement("strong");h.textContent=passage.reference+" (KJV)";box.append(h);for(const v of passage.verses){const p=document.createElement("p");p.textContent=v.number+" "+v.text;box.append(p);}}else box.textContent="Choose a passage to preview before taking it live.";}
 $("scripture-page").textContent=bankPages.length?(bankIndex+1)+" / "+bankPages.length:"0 / 0";
 const overlay=$("program-scripture");const on=active&&!state.black&&state.mode==="slides";const previewKey=on?JSON.stringify(state.scripture):"";if(overlay.dataset.key!==previewKey){overlay.dataset.key=previewKey;drawScripture(overlay,on?state.scripture:null);}overlay.hidden=!on;
 try{overlay.dataset.theme=$("program-frame").contentDocument?.getElementById("canvas")?.dataset.theme==="light"?"light":"dark";}catch{}
}
function changeReadingMode(mode){if(!canControl()||state.lesson!=="word"||state.readingMode===mode)return;pending=null;outputUpdate({readingMode:mode,scripture:null});}
$("mode-manual").onclick=()=>changeReadingMode("manual");
$("mode-inline").onclick=()=>changeReadingMode("inline");
bankSelect.onchange=()=>{bankRequest++;if(bankSelect.value!=="")setBank([scriptureBank[Number(bankSelect.value)]]);};
$("scripture-topic").onclick=()=>{bankRequest++;setBank(topicReadings(currentWordPage()));};
$("scripture-search").addEventListener("submit",async e=>{e.preventDefault();const request=++bankRequest;$("scripture-error").textContent="Looking up KJV…";try{const r=await lookupKJV($("scripture-query").value);if(request!==bankRequest)return;setBank([r]);}catch(err){if(request===bankRequest)$("scripture-error").textContent=err.message;}});
$("scripture-show").onclick=()=>{const passage=bankPages[bankIndex];if($("scripture-show").disabled||!validScripture(passage))return;outputUpdate({scripture:passage});};
function bankMove(delta){const next=bankIndex+delta;if(next<0||next>=bankPages.length)return;bankIndex=next;renderScriptureBank();}
$("scripture-prev").onclick=()=>bankMove(-1);$("scripture-next").onclick=()=>bankMove(1);
$("scripture-return").onclick=()=>outputUpdate({scripture:null});

loadPreviews(localStorage).then(result=>{const native=decks.relationships;decks={...result,relationships:native};decks.word=wordSlides(receiverWord||wordPreviewDeck(wordDeckFor(state.readingMode)));gridKey="";render();});
setInterval(()=>{if(pending&&Date.now()-pending.at>3500){pending=null;$("setup-status").textContent="Slide confirmation timed out. Verify the projector connection before trying again.";}else if(pending&&canControl())link.send(pending.command);publish();render();},2500);render();publish();
