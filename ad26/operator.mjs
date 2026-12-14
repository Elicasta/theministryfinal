import {LESSONS,TOKEN_KEY,validToken,validState,validAction,randomId,screenURL,nextState} from "./screencast-contract.mjs";
import {connect} from "./screencast-link.mjs";
const $=id=>document.getElementById(id);
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function save(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}
let token=read(TOKEN_KEY);if(!validToken(token)){token=randomId();if(!save(TOKEN_KEY,token))$("setup-status").textContent="Browser storage blocked. Pairing will change when the app closes."}
const stateKey=TOKEN_KEY+".state."+token;
let state;try{state=JSON.parse(read(stateKey)||"null")}catch{}
if(!validState(state))state=nextState(null,null,false,randomId());
const url=screenURL(location.origin,token);$("url").value=url;$("open").href=url;
let lastAck=0,ready=false,displayCount=0;
const link=connect(token,message=>{
 if(message.kind==="hello")publish();
 if(message.kind==="ack"&&message.revision===state.revision){lastAck=Date.now();ready=message.ready===true;displayCount=Number(message.count)||0;render();}
},status=>{$("network").textContent=status;publish();});
function publish(){link.send({kind:"state",state});}
function update(next){state=next;ready=false;lastAck=0;save(stateKey,JSON.stringify(state));render();publish();}
function render(){
 const connected=Date.now()-lastAck<8500;
 $("connection").textContent=connected?(ready?"ScreenCast ready":"ScreenCast loading"):"Waiting for ScreenCast";
 $("connection").dataset.live=String(connected&&ready);
 $("current").textContent=state.black?"Blackout":state.lesson?LESSONS[state.lesson].title:"Standby";
 $("black").textContent=state.black?"Clear blackout":"Blackout";$("black").setAttribute("aria-pressed",String(state.black));
 document.querySelectorAll("[data-lesson]").forEach(b=>{const active=b.dataset.lesson===state.lesson;b.classList.toggle("active",active);b.textContent=active?"On output":"Take live";b.setAttribute("aria-pressed",String(active));});
 document.querySelectorAll("[data-action]").forEach(b=>b.disabled=!(connected&&ready&&state.lesson&&LESSONS[state.lesson].clicker&&!state.black));
}
document.querySelectorAll("[data-lesson]").forEach(b=>b.addEventListener("click",()=>{
 const id=b.dataset.lesson;if(!Object.hasOwn(LESSONS,id))return;
 if(state.lesson===id&&!state.black){if(id==="relationships")window.open("/remote?lesson=ad26-built-for-relationships","ad26-relationship-remote");return}
 if(id==="relationships"&&state.lesson!==id){const w=window.open(LESSONS[id].remote,"ad26-relationship-remote");if(!w){$("setup-status").textContent="Allow popups to launch the interactive media remote, then try again.";return;}}
 update(nextState(state,id,false,state.lesson===id?state.launch:randomId()));
}));
$("black").addEventListener("click",()=>update(nextState(state,state.lesson,!state.black,state.launch)));
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{if(!b.disabled&&validAction(b.dataset.action))link.send({kind:"action",launch:state.launch,id:randomId(),action:b.dataset.action});}));
$("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(url);$("setup-status").textContent="Paired URL copied."}catch{$("url").select();$("setup-status").textContent="Press Ctrl+C or Cmd+C to copy the selected URL."}});
let promptEvent;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;$("install").hidden=false;});
$("install").addEventListener("click",async()=>{if(!promptEvent)return;await promptEvent.prompt();promptEvent=null;$("install").hidden=true;});
window.addEventListener("appinstalled",()=>{$("install").hidden=true;});
setInterval(()=>{publish();render();},2500);render();publish();
