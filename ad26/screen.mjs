import {normalizeReadingMode,scriptureVisible,drawScripture} from "./scripture-control.mjs";
import {activeProfile,enabledOutput,outputSlot} from "./output-config.mjs";
import {normalizeColor,normalizeMode,applyColor} from "./output-color.mjs";
import {LESSONS,validToken,validState,validAction,validSlideIndex,validPlayerStatus,targetSlide,randomId} from "./screencast-contract.mjs";
import {connect} from "./screencast-link.mjs";
import {cleanWordDeck,cleanRelationshipDeck} from "./slide-grid.mjs";
const frame=document.getElementById("deck"),black=document.getElementById("black"),error=document.getElementById("error");
const token=location.hash.slice(1),slot=outputSlot(Number(new URLSearchParams(location.search).get("output")||1)),mirror=slot!==1;
if(!validToken(token)){error.hidden=false;error.textContent="Open the paired projector URL from AD26 Media Control.";}
else{
 let state=null,ready=false,loaded=false,seen=new Set(),lastStatus="",lastDeck=null,seq=0,receiver=randomId(),lastOutput="",cue=null,cueAt=0,wordKey="",lastLaunch=null,lastScripture="",lastCommand=0,restoredLaunch=null;
 const receiverKey="ad26.screen.resume."+token;
 const link=connect(token,receive,()=>hello());
 function hello(){link.send({kind:"hello",slot});}
 function player(){if(!loaded||!state?.lesson||!enabledOutput(state,slot))return null;try{const actual=new URL(frame.contentWindow.location.href);if(actual.origin!==location.origin)return null;
 if(state.lesson==="word"&&actual.pathname!=="/ad26/built-on-the-word.html")return null;
 if(state.lesson==="journey"&&actual.pathname!=="/ad26/spiritual-growth.html")return null;
 if(state.lesson==="relationships"&&(actual.pathname!=="/ad26/relationships.html"||actual.searchParams.get("view")!=="audience"||actual.searchParams.get("ad26Screen")!=="1"))return null;
 return frame.contentWindow.AD26ScreenPlayer||null;}catch{return null;}}
 function snapshot(){try{const p=player(),s=p?.status();return validPlayerStatus(s)?s:null;}catch{return null;}}
 // A same-tab reload of a native deck is a reconnect, not a new launch.
 function restoreNative(){
  if(mirror||state.lesson==="relationships"||restoredLaunch===state.launch)return;
  const status=snapshot();if(!status)return;
  restoredLaunch=state.launch;
  try{const saved=JSON.parse(sessionStorage.getItem(receiverKey)||"null");
   if(saved?.launch===state.launch&&saved.lesson===state.lesson&&saved.count===status.count&&validSlideIndex(saved.index,status.count)){
    if(saved.index!==status.index)player().go(saved.index);
    if(Number.isFinite(saved.stamp))lastCommand=saved.stamp;
   }
  }catch{}
 }
 function ack(force=false){if(!state)return;const enabled=enabledOutput(state,slot);if(state.lesson==="word"){try{player()?.setReadingMode?.(normalizeReadingMode(state.readingMode));}catch{}}if(mirror&&enabled)syncMirror();if(enabled&&!mirror)restoreNative();const status=snapshot();ready=enabled&&(!state.lesson||!!status&&(state.lesson!=="word"||status.readingMode===normalizeReadingMode(state.readingMode)));const mode=normalizeMode(state.mode),profile=activeProfile(state,slot),showScripture=scriptureVisible(state,ready,enabled)&&(!mirror||!!cue&&cue.launch===state.launch&&cue.revision===state.revision&&Date.now()-cueAt<10000),output={mode,color:profile.color,bypass:profile.bypass,scriptureRef:showScripture?state.scripture.reference:null};const outputKey=JSON.stringify(output);
 if(outputKey!==lastOutput){applyColor(document,document.getElementById("output-stage"),output.color,output.bypass);lastOutput=outputKey;}
 const scripture=document.getElementById("manual-scripture"),scriptureKey=showScripture?JSON.stringify(state.scripture):"";if(scriptureKey!==lastScripture){drawScripture(scripture,showScripture?state.scripture:null);lastScripture=scriptureKey;}scripture.hidden=!showScripture;try{scripture.dataset.theme=frame.contentDocument?.getElementById("canvas")?.dataset.theme==="light"?"light":"dark";}catch{}
 document.getElementById("standby").hidden=mode!=="standby";document.getElementById("chart").hidden=mode!=="chart";
 black.hidden=!state.black&&enabled&&(mode!=="slides"||showScripture||!!state.lesson&&ready&&(!mirror||!!cue&&cue.launch===state.launch&&cue.revision===state.revision&&Date.now()-cueAt<10000&&!cue.status.black&&status?.index===cue.status.index));
 const offAir=mirror||!enabled||state.black||mode!=="slides"||showScripture;if(frame.inert!==offAir){frame.inert=offAir;if(offAir){frame.blur();document.body.focus({preventScroll:true});}}
 const deck=state.lesson==="word"&&status?cleanWordDeck(player()?.deck?.()):null;
 if(deck)lastDeck=deck;
 const signature=JSON.stringify([state.revision,ready,status,output,enabled]);
 if(!force&&signature===lastStatus)return;
 if(!mirror&&status&&state.lesson!=="relationships"&&signature!==lastStatus)try{sessionStorage.setItem(receiverKey,JSON.stringify({launch:state.launch,lesson:state.lesson,index:status.index,count:status.count,stamp:lastCommand}));}catch{}
 lastStatus=signature;
 link.send({kind:"ack",revision:state.revision,ready,receiver,seq:++seq,status,output,slot,enabled,wordDeck:!mirror&&state.lesson==="word"?lastDeck:null,relationshipDeck:!mirror&&state.lesson==="relationships"?cleanRelationshipDeck(player()?.deck?.()):null});}
 function loadCurrent(){if(!state?.lesson||!enabledOutput(state,slot)){frame.hidden=true;frame.removeAttribute("src");loaded=false;return;}if(mirror&&state.lesson==="word"&&!cue?.wordDeck)return;
  const url=new URL(LESSONS[state.lesson].url,location.origin);if(mirror)url.searchParams.set("ad26Mirror","1");if(state.lesson==="word")url.searchParams.set("readingMode",normalizeReadingMode(state.readingMode));lastLaunch=state.launch;frame.hidden=false;frame.src=url.href;}
 function syncMirror(){if(!cue||cue.launch!==state.launch||cue.revision!==state.revision||!validPlayerStatus(cue.status))return;if(state.lesson==="word"){const d=cleanWordDeck(cue.wordDeck);if(!d)return;const key=JSON.stringify(d);if(wordKey!==key||lastLaunch!==state.launch){try{sessionStorage.setItem("ad26.mirror.word.deck",key);}catch{return;}wordKey=key;loaded=false;loadCurrent();return;}}
 if(!loaded)return;const status=snapshot();if(status&&state.lesson!=="relationships"&&status.index!==cue.status.index&&validSlideIndex(cue.status.index,status.count))try{player().go(cue.status.index);}catch{}}
 function receive(message){
  if(mirror&&message.kind==="mirror"&&validPlayerStatus(message.status)&&typeof message.launch==="string"){if(state&&(message.launch!==state.launch||message.revision!==state.revision))return;if(cue&&message.launch===cue.launch&&Number.isFinite(message.stamp)&&message.stamp<=cue.stamp)return;cue={...message,wordDeck:cleanWordDeck(message.wordDeck)};cueAt=Date.now();ack(true);return;}
  if(message.kind==="state"&&validState(message.state)){
   const next=message.state;if(state&&next.revision<state.revision)return;
   if(state&&next.revision===state.revision){ack(true);return}
   const changed=!state||state.launch!==next.launch||state.lesson!==next.lesson||enabledOutput(state,slot)!==enabledOutput(next,slot);state=next;
   if(changed){black.hidden=false;ready=false;loaded=false;lastDeck=null;lastLaunch=null;seen.clear();lastCommand=0;restoredLaunch=null;if(cue?.launch!==state.launch)cue=null;if(!enabledOutput(state,slot)||!state.lesson){frame.hidden=true;frame.removeAttribute("src");}else if(!(mirror&&state.lesson==="word"))loadCurrent();}
   ack(true);
  }
  if(!mirror&&(message.kind==="action"||message.kind==="goto")&&state&&ready&&message.launch===state.launch&&(message.revision===undefined||message.revision===state.revision)&&(!Number.isFinite(message.stamp)||message.stamp>lastCommand)&&!state.black&&!state.scripture&&normalizeMode(state.mode)==="slides"&&state.lesson&&typeof message.id==="string"&&!seen.has(message.id)){
   const status=snapshot();if(!status)return;
   const index=message.kind==="goto"?message.index:validAction(message.action)?targetSlide(message.action,status.index,status.count):null;
   if(!validSlideIndex(index,status.count))return;
   if(Number.isFinite(message.stamp))lastCommand=message.stamp;seen.add(message.id);if(seen.size>512)seen.delete(seen.values().next().value);
   try{if(index!==status.index||status.black)player().go(index);}catch{}ack(true);
  }
 }
 frame.addEventListener("load",()=>{loaded=true;ack(true);});
 // The native player may finish bootstrapping after the iframe load event.
 // Polling also picks up presenter iPad and hardware clicker changes.
 setInterval(()=>ack(),200);
 setInterval(()=>{hello();ack(true)},2500);hello();
 document.addEventListener("keydown",e=>{if(mirror||e.ctrlKey||e.altKey||e.metaKey||e.repeat||state?.black||state?.scripture||normalizeMode(state?.mode)!=="slides")return;
 const action=({"PageDown":"next","ArrowRight":"next","ArrowDown":"next"," ":"next","PageUp":"prev","ArrowLeft":"prev","ArrowUp":"prev","Home":"first","End":"last"})[e.key];const status=snapshot();if(!action||!status)return;e.preventDefault();const index=targetSlide(action,status.index,status.count);if(index!==status.index)player().go(index);ack(true);});
 document.addEventListener("click",()=>{if(!mirror&&!frame.hidden&&normalizeMode(state?.mode)==="slides"&&!state?.black&&!state?.scripture)frame.focus();});
}
