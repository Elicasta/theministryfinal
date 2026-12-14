import {LESSONS,validToken,validState,validAction} from "./screencast-contract.mjs";
import {connect} from "./screencast-link.mjs";
const frame=document.getElementById("deck"),black=document.getElementById("black"),error=document.getElementById("error");
const token=location.hash.slice(1);
if(!validToken(token)){error.hidden=false;error.textContent="Open the paired projector URL from AD26 Media Control.";}
else{
 let state=null,ready=false,loading=null,seen=new Set();
 const link=connect(token,receive,()=>hello());
 function hello(){link.send({kind:"hello"});}
 function ack(){if(state)link.send({kind:"ack",revision:state.revision,ready});}
 function receive(message){
  if(message.kind==="state"&&validState(message.state)){
   const next=message.state;if(state&&next.revision<state.revision)return;
   if(state&&next.revision===state.revision){ack();return}
   const changed=!state||state.launch!==next.launch||state.lesson!==next.lesson;state=next;
   black.hidden=!!state.lesson&&!state.black&&ready&&!changed;
   if(changed){
    ready=false;seen.clear();loading=state.launch;
    if(state.lesson){frame.hidden=false;frame.src=LESSONS[state.lesson].url;}
    else{frame.hidden=true;frame.removeAttribute("src");ready=true;}
   }
   ack();
  }
  if(message.kind==="action"&&state&&ready&&message.launch===state.launch&&!state.black&&state.lesson&&LESSONS[state.lesson].clicker&&validAction(message.action)&&typeof message.id==="string"&&!seen.has(message.id)){
   seen.add(message.id);if(seen.size>256)seen.delete(seen.values().next().value);
   try{const key={next:"PageDown",prev:"PageUp",first:"Home",last:"End"}[message.action];const doc=frame.contentDocument;doc?.body?.dispatchEvent(new frame.contentWindow.KeyboardEvent("keydown",{key,bubbles:true,cancelable:true}));}catch{}
  }
 }
 frame.addEventListener("load",()=>{if(!state?.lesson||loading!==state.launch)return;
  // Same-origin native players expose their own clicker buttons.
  try{const actual=new URL(frame.contentWindow.location.href);if(state.lesson==="word"&&actual.searchParams.get("speaker")!=="thornton")return;
   if(state.lesson==="journey"&&actual.pathname!=="/ad26/spiritual-growth.html")return;
   if(state.lesson==="relationships"&&actual.pathname!=="/projector")return;
   ready=state.lesson==="relationships"||!!frame.contentDocument?.querySelector("[data-action=next]");
  }catch{ready=false}
  black.hidden=ready&&!!state.lesson&&!state.black;
  ack();
 });
 setInterval(()=>{hello();ack()},2500);hello();
 document.addEventListener("click",()=>{if(frame.hidden)return;frame.focus();});
}
