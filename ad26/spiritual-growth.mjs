import {clampIndex,keyAction} from "./deck.mjs";
import {spiritualGrowth} from "./spiritual-growth-deck.mjs";
import {workshop} from "./spiritual-growth-projection.mjs";
import {slideKind,bulletLines,splitLabel,sectionFor,motifs,baseSizeFor,titleLineLimit,prayerText} from "./spiritual-growth-layout.mjs";
const $=id=>document.getElementById(id), content=$("content"),canvas=$("canvas");
let i=0,black=false,timer;
if(new URLSearchParams(location.search).get("debug")==="1")$("stage").dataset.debug="true";
const make=(tag,text="",cls="")=>{const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;};
const block=(text,kind="")=>make("p",text,"native-block "+kind);
function list(value){const ul=make("ul","","native-list");for(const line of bulletLines(value))ul.append(make("li",line));return ul;}
const labels=/^(FACILITATOR INSTRUCTIONS|DISCUSSION \/ RESPONSE PROMPTS|TIME LIMIT|ASK|EXPLAIN|TRANSITION|FACILITATOR)\n([\s\S]*)$/;
function addParts(parent,parts){
 for(const value of parts){
  const match=labels.exec(value);
  if(match){parent.append(block(match[1],"label"),block(match[2],["ASK","EXPLAIN","TRANSITION","FACILITATOR"].includes(match[1])?"callout":""));continue;}
  if(/^(DISCUSSION \/ RESPONSE PROMPTS|Old way of thinking|Transformed thinking|Obstacles [1-9][–-][1-9])$/.test(value)){parent.append(block(value,"label"));continue;}
  parent.append(value.startsWith("•")?list(value):block(value));
 }
}
function panel(parts,accent=false){const p=make("div","","native-panel"+(accent?" accent":""));addParts(p,parts);return p;}
const art={
 conversation:'<circle cx="75" cy="70" r="26"/><circle cx="155" cy="70" r="26"/><path d="M25 164c0-45 22-70 50-70s50 25 50 70M105 164c0-45 22-70 50-70s50 25 50 70M61 24h109l-12 20"/>',
 growth:'<path d="M115 207V83M115 131C62 132 36 92 35 54c51 0 80 21 80 77ZM115 109c0-49 37-78 83-78-2 44-30 78-83 78ZM30 207h170"/><path d="M115 83V22M101 38l14-16 14 16" opacity=".45"/>',
 fruit:'<path d="M115 27v180M115 58L57 84M115 58l58 26M115 105L43 135M115 105l72 30M115 151l-48 35M115 151l48 35"/><g fill="currentColor" stroke="none"><circle cx="57" cy="84" r="15"/><circle cx="173" cy="84" r="15"/><circle cx="43" cy="135" r="15"/><circle cx="187" cy="135" r="15"/><circle cx="67" cy="186" r="15"/><circle cx="163" cy="186" r="15"/></g>',
 renewal:'<path d="M45 101a72 72 0 0 1 130-38l14 22M185 129a72 72 0 0 1-130 38l-14-22M160 85h29V56M70 145H41v29"/><circle cx="115" cy="115" r="23"/><path d="M115 103v24M103 115h24"/>',
 path:'<path d="M24 201l65-65 31 31 86-115M153 52h53v53M24 52h55v55H24zM151 155h55v46h-55z" />',
 book:'<path d="M115 67c-25-29-64-34-94-24v129c35-9 66-5 94 24 28-29 59-33 94-24V43c-30-10-69-5-94 24v129M39 77c23-3 43 1 59 13M39 104c23-3 43 1 59 13M132 90c16-12 36-16 59-13M132 117c16-12 36-16 59-13"/>',
 clock:'<circle cx="115" cy="115" r="85"/><path d="M115 59v56l35 22M85 14h60"/>'
};
function motif(name){const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 230 230");svg.setAttribute("class","motif");svg.setAttribute("aria-hidden","true");svg.innerHTML='<rect x="7" y="7" width="216" height="216" rx="28" fill="#321316" stroke="#a9373d" stroke-width="1"/><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">'+art[name]+'</g>';return svg;}
function hero(root,title,subtitle,parts,kind){const grid=make("div","","hero-layout"),copy=make("div","","hero-copy");copy.append(make("div","","hero-rule"),make("h1",title==="OPENING & ICEBREAKER"?"OPENING &\nICEBREAKER":title));if(subtitle)copy.append(make("p",subtitle,"native-subtitle"));addParts(copy,parts);grid.append(copy,motif(kind==="break"?"clock":kind==="cover"||kind==="closing"?"growth":motifs[sectionFor(i)]));root.append(grid);}
function tiles(value,kind,columns){const grid=make("div","","native-grid "+kind);grid.style.setProperty("--columns",columns);bulletLines(value).forEach((line,n)=>{const [label,desc]=splitLabel(line),tile=make("div","","native-tile");tile.append(make("span",String(n+1).padStart(2,"0"),"tile-number"));if(label)tile.append(make("div",label,"tile-title"));tile.append(make("p",desc,"tile-desc"));grid.append(tile);});return grid;}
function fit(){
 const inner=content.firstElementChild;if(!inner)return;
 delete content.dataset.overflow;inner.style.marginTop="0";
 const kind=content.dataset.kind,style=getComputedStyle(content);
 const available=content.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-12;
 const title=inner.querySelector("h1"),limit=titleLineLimit(kind,title?.textContent??"");
 const fits=()=>{
  if(inner.scrollHeight>available+1||inner.scrollWidth>inner.clientWidth+1)return false;
  if(title){const lineHeight=parseFloat(getComputedStyle(title).lineHeight);if(title.scrollWidth>title.clientWidth+1||title.offsetHeight>lineHeight*limit+2)return false;}
  return !Array.from(inner.querySelectorAll(".native-panel,.native-tile,.hero-copy,.native-column,.scripture-card,.agenda-row")).some(node=>node.scrollWidth>node.clientWidth+2);
 };
 let size=baseSizeFor(kind);
 for(;size>20;size--){content.style.setProperty("--unit",size+"px");if(fits())break;}
 content.style.setProperty("--unit",size+"px");
 content.dataset.fontSize=String(size);
 if(!fits())content.dataset.overflow="true";
 inner.style.marginTop=Math.max(0,(available-inner.offsetHeight)/2)+"px";
}
function scale(){canvas.style.setProperty("--slide-scale",Math.min($("stage").clientWidth/1600,$("stage").clientHeight/900));}
function render(){
 const s=workshop[i].slide,kind=slideKind(spiritualGrowth[i],i,spiritualGrowth.length),[title,subtitle,...parts]=s;
 content.replaceChildren();content.className="native-content "+kind;content.dataset.kind=kind;
 const inner=make("div","","slide-inner");content.append(inner);
 if(kind==="cover"){hero(inner,subtitle,title,parts,kind);}
 else if(kind==="closing"){hero(inner,s.slice(0,3).join("\n"),s[4],[s[3]],kind);}
 else if(kind==="section"||kind==="break"){hero(inner,title,subtitle,[],kind);}
 else {
 inner.append(make("h1",title));if(subtitle)inner.append(make("p",subtitle,"native-subtitle"));
 if(kind==="roadmap"){
  const g=make("div","","roadmap-grid"),columns=[make("div"),make("div")],lines=bulletLines(parts[0]);lines.forEach((line,n)=>{const [label,time]=splitLabel(line),name=label||time,r=make("div","","agenda-row"+(/^BREAK/.test(name)?" break-row":""));r.append(make("span",name));if(label)r.append(make("span",time));columns[n<6?0:1].append(r);});g.append(...columns);inner.append(g);
 }else if(kind==="activity"){
  const prompts=make("div","","audience-prompts");addParts(prompts,parts);inner.append(prompts);
 }else if(kind==="comparison"){const g=make("div","","native-columns");g.append(panel(parts.slice(0,2)),panel(parts.slice(2),true));inner.append(g);}
 else if(kind==="stages"||kind==="steps"||kind==="traits"||kind==="obstacles"){
  const value=kind==="obstacles"?parts[1]+"\n"+parts[3]:parts[0];const columns=kind==="stages"?3:kind==="steps"?2:kind==="obstacles"?3:2;inner.append(tiles(value,kind==="stages"?"stairs":kind==="steps"?"flow":"",columns));if(kind!=="obstacles")addParts(inner,parts.slice(1));else {const groups=make("p",parts[0]+"  /  "+parts[2],"native-subtitle");inner.append(groups);}
 }else if(kind==="scripture"){
  const card=make("div","","scripture-card"),verse=parts[0],at=verse.lastIndexOf("\n");card.append(make("p",at<0?verse:verse.slice(0,at),"verse-text"));if(at>=0)card.append(make("div",verse.slice(at+1),"verse-ref"));inner.append(card);addParts(inner,parts.slice(1));
 }else if(kind==="passages"){
  const g=make("div","","native-columns");g.style.gridTemplateColumns="repeat("+Math.min(bulletLines(parts[0]).length,2)+", minmax(0,1fr))";for(const line of bulletLines(parts[0])){const [label,desc]=splitLabel(line),p=panel([],true);p.append(block(label,"label"),block(desc));g.append(p);}inner.append(g);
 }else if(kind==="prayer"){inner.append(make("p",prayerText(parts),"prayer-copy"));}
 else if(kind==="question"){inner.append(make("p",parts.join(" "),"audience-question"));}
 else {const body=make("div","","native-body"+(i===6?" debrief":""));addParts(body,parts);inner.append(body);}
 }
 $("count").textContent=(i+1)+" / "+spiritualGrowth.length;$("slide-number").textContent=String(i+1).padStart(2,"0")+" / "+spiritualGrowth.length;$("jump").value=i+1;$("stage").classList.toggle("black",black);fit();scale();
}
function reveal(){$("tools").classList.add("visible");clearTimeout(timer);timer=setTimeout(()=>$("tools").classList.remove("visible"),2200);}
async function act(a){if(a==="fullscreen"){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{reveal();}return;}if(a==="black")black=!black;else{if(a==="next")i=clampIndex(i+1,spiritualGrowth.length);if(a==="prev")i=clampIndex(i-1,spiritualGrowth.length);if(a==="first")i=0;if(a==="last")i=spiritualGrowth.length-1;black=false;}render();}
document.addEventListener("keydown",e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest("input,textarea,select,[contenteditable]"))return;if((e.key==="Enter"||e.key===" ")&&e.target.closest("button,a"))return;const a=keyAction(e.key);if(a){e.preventDefault();void act(a);}});
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{void act(b.dataset.action);b.blur();}));
$("jump").addEventListener("keydown",e=>{if(e.key!=="Enter")return;e.preventDefault();const value=Number(e.target.value);if(Number.isInteger(value)&&value>=1&&value<=spiritualGrowth.length){i=value-1;black=false;render();e.target.blur();}else e.target.value=i+1;});
document.addEventListener("pointermove",reveal,{passive:true});document.addEventListener("touchstart",reveal,{passive:true});
window.addEventListener("resize",scale);document.addEventListener("fullscreenchange",scale);render();reveal();document.fonts?.ready.then(()=>{fit();scale();});
