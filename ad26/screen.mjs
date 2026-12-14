import {normalizeColor,normalizeMode,applyColor} from "./output-color.mjs";
import {LESSONS,validToken,validState,validAction,validSlideIndex,validPlayerStatus,targetSlide,randomId} from "./screencast-contract.mjs";
import {connect} from "./screencast-link.mjs";
import {cleanWordDeck} from "./slide-grid.mjs";
const frame=document.getElementById("deck"),black=document.getElementById("black"),error=document.getElementById("error");
const token=location.hash.slice(1);
if(!validToken(token)){error.hidden=false;error.textContent="Open the paired projector URL from AD26 Media Control.";}
else{
 let state=null,ready=false,loaded=false,seen=new Set(),lastStatus="",lastDeck=null,seq=0,receiver=randomId(),lastOutput="";
 const link=connect(token,receive,()=>hello());
 function hello(){link.send({kind:"hello"});}
 function player(){if(!loaded||!state?.lesson)return null;try{const actual=new URL(frame.contentWindow.location.href);if(actual.origin!==location.origin)return null;
 if(state.lesson==="word"&&actual.searchParams.get("speaker")!=="thornton")return null;
 if(state.lesson==="journey"&&actual.pathname!=="/ad26/spiritual-growth.html")return null;
 if(state.lesson==="relationships"&&(actual.pathname!=="/projector"||actual.searchParams.get("ad26Screen")!=="1"))return null;
 return frame.contentWindow.AD26ScreenPlayer||null;}catch{return null;}}
 function snapshot(){try{const p=player(),s=p?.status();return validPlayerStatus(s)?s:null;}catch{return null;}}
 function ack(force=false){if(!state)return;const status=snapshot();ready=!state.lesson||!!status;const mode=normalizeMode(state.mode),output={mode,color:normalizeColor(state.color),bypass:state.bypass===true};const outputKey=JSON.stringify(output);
 if(outputKey!==lastOutput){applyColor(document,document.getElementById("output-stage"),output.color,output.bypass);lastOutput=outputKey;}
 document.getElementById("standby").hidden=mode!=="standby";document.getElementById("chart").hidden=mode!=="chart";
 black.hidden=!state.black&&(mode!=="slides"||!!state.lesson&&ready);
 const offAir=state.black||mode!=="slides";if(frame.inert!==offAir){frame.inert=offAir;if(offAir){frame.blur();document.body.focus({preventScroll:true});}}
 const deck=state.lesson==="word"&&status?cleanWordDeck(player()?.deck?.()):null;
 if(deck)lastDeck=deck;
 const signature=JSON.stringify([state.revision,ready,status,output]);
 if(!force&&signature===lastStatus)return;lastStatus=signature;
 link.send({kind:"ack",revision:state.revision,ready,receiver,seq:++seq,status,output,wordDeck:state.lesson==="word"?lastDeck:null});}
 function receive(message){
  if(message.kind==="state"&&validState(message.state)){
   const next=message.state;if(state&&next.revision<state.revision)return;
   if(state&&next.revision===state.revision){ack(true);return}
   const changed=!state||state.launch!==next.launch||state.lesson!==next.lesson;state=next;
   if(changed){black.hidden=false;ready=false;loaded=false;lastDeck=null;seen.clear();if(state.lesson){frame.hidden=false;frame.src=LESSONS[state.lesson].url;}else{frame.hidden=true;frame.removeAttribute("src");}}
   ack(true);
  }
  if((message.kind==="action"||message.kind==="goto")&&state&&ready&&message.launch===state.launch&&!state.black&&normalizeMode(state.mode)==="slides"&&state.lesson&&typeof message.id==="string"&&!seen.has(message.id)){
   const status=snapshot();if(!status)return;
   const index=message.kind==="goto"?message.index:validAction(message.action)?targetSlide(message.action,status.index,status.count):null;
   if(!validSlideIndex(index,status.count))return;
   seen.add(message.id);if(seen.size>512)seen.delete(seen.values().next().value);
   try{if(index!==status.index||status.black)player().go(index);}catch{}ack(true);
  }
 }
 frame.addEventListener("load",()=>{loaded=true;ack(true);});
 // The native player may finish bootstrapping after the iframe load event.
 // Polling also picks up presenter iPad and hardware clicker changes.
 setInterval(()=>ack(),200);
 setInterval(()=>{hello();ack(true)},2500);hello();
 document.addEventListener("keydown",e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||state?.black||normalizeMode(state?.mode)!=="slides")return;
 const action=({"PageDown":"next","ArrowRight":"next","ArrowDown":"next"," ":"next","PageUp":"prev","ArrowLeft":"prev","ArrowUp":"prev","Home":"first","End":"last"})[e.key];const status=snapshot();if(!action||!status)return;e.preventDefault();const index=targetSlide(action,status.index,status.count);if(index!==status.index)player().go(index);ack(true);});
 document.addEventListener("click",()=>{if(!frame.hidden&&normalizeMode(state?.mode)==="slides"&&!state?.black)frame.focus();});
}
