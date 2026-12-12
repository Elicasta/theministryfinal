import {clampIndex,keyAction} from "./deck.mjs";
import {spiritualGrowth} from "./spiritual-growth-deck.mjs";
const $=id=>document.getElementById(id), content=$("content"),canvas=$("canvas");
let i=0,black=false,timer;
const make=(tag,text,cls="")=>{const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;};
function block(text,kind=""){return make("p",text,"native-block "+kind);}
function addParts(parent,parts){
 for(const value of parts){
  const match=/^(FACILITATOR INSTRUCTIONS|DISCUSSION \/ RESPONSE PROMPTS|TIME LIMIT|ASK|EXPLAIN|TRANSITION|FACILITATOR)\n([\s\S]*)$/.exec(value);
  if(match){parent.append(block(match[1],"label"),block(match[2],match[1]==="TIME LIMIT"?"callout":""));continue;}
  if(/^(DISCUSSION \/ RESPONSE PROMPTS|Old way of thinking|Transformed thinking|Obstacles [1-9][–-][1-9])$/.test(value)){parent.append(block(value,"label"));continue;}
  parent.append(block(value,/\(KJV\)$/.test(value)&&!value.startsWith("•")?"verse":""));
 }
}
function fit(){
 content.style.fontSize="48px";
 for(let size=48;size>=20;size--){content.style.fontSize=size+"px";if(content.scrollHeight<=content.clientHeight+1&&content.scrollWidth<=content.clientWidth+1)break;}
}
function scale(){canvas.style.setProperty("--slide-scale",Math.min($("stage").clientWidth/1600,$("stage").clientHeight/900));}
function render(){
 const s=spiritualGrowth[i];content.replaceChildren();content.className="native-content";
 if(i===0){content.classList.add("cover");content.append(make("p",s[0],"native-subtitle"),make("h1",s[1]));addParts(content,s.slice(2));}
 else if(i===spiritualGrowth.length-1){content.classList.add("closing");content.append(make("h1",s.slice(0,3).join("\n")));addParts(content,s.slice(3));}
 else {
  const [title,subtitle,...parts]=s;
  content.append(make("h1",title),make("p",subtitle,"native-subtitle"));
  if(parts.length===0){content.classList.add("divider");}
  else if(parts.length===4&&/^(Old way of thinking|Obstacles 1)/.test(parts[0])){
   const columns=make("div","","native-columns");
   for(let n=0;n<4;n+=2){const col=make("div","","native-column");addParts(col,parts.slice(n,n+2));columns.append(col);}content.append(columns);
  }else if(parts[0].startsWith("FACILITATOR INSTRUCTIONS\n")){
   const columns=make("div","","native-columns"),left=make("div","","native-column"),right=make("div","","native-column");
   addParts(left,[parts[0],...parts.filter(p=>p.startsWith("TIME LIMIT\n"))]);addParts(right,parts.slice(1).filter(p=>!p.startsWith("TIME LIMIT\n")));columns.append(left,right);content.append(columns);
  }else if(i===2){
   const lines=parts[0].split("\n"),columns=make("div","","native-columns");
   for(const half of [lines.slice(0,6),lines.slice(6)]){const col=make("div","","native-column");addParts(col,[half.join("\n")]);columns.append(col);}content.append(columns);
  }else{const body=make("div","","native-body");addParts(body,parts);content.append(body);}
 }
 $("count").textContent=(i+1)+" / "+spiritualGrowth.length;$("slide-number").textContent=String(i+1).padStart(2,"0")+" / "+spiritualGrowth.length;$("jump").value=i+1;$("stage").classList.toggle("black",black);fit();scale();
}
function reveal(){$("tools").classList.add("visible");clearTimeout(timer);timer=setTimeout(()=>$("tools").classList.remove("visible"),2200);}
async function act(a){
 if(a==="fullscreen"){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{reveal();}return;}
 if(a==="black")black=!black;else{if(a==="next")i=clampIndex(i+1,spiritualGrowth.length);if(a==="prev")i=clampIndex(i-1,spiritualGrowth.length);if(a==="first")i=0;if(a==="last")i=spiritualGrowth.length-1;black=false;}render();
}
document.addEventListener("keydown",e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest("input,textarea,select,[contenteditable]"))return;if((e.key==="Enter"||e.key===" ")&&e.target.closest("button,a"))return;const a=keyAction(e.key);if(a){e.preventDefault();void act(a);}});
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{void act(b.dataset.action);b.blur();}));
$("jump").addEventListener("keydown",e=>{if(e.key!=="Enter")return;e.preventDefault();const value=Number(e.target.value);if(Number.isInteger(value)&&value>=1&&value<=spiritualGrowth.length){i=value-1;black=false;render();e.target.blur();}else e.target.value=i+1;});
document.addEventListener("pointermove",reveal,{passive:true});document.addEventListener("touchstart",reveal,{passive:true});
window.addEventListener("resize",scale);document.addEventListener("fullscreenchange",scale);
render();reveal();document.fonts?.ready.then(()=>{fit();scale();});
