import {probeArtwork} from "./packaged-artwork.mjs";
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
const art=Object.freeze({
 // Abstract conversation marks avoid depicting people, clothing or accessories.
 conversation:'<path d="M45 48h101a15 15 0 0 1 15 15v53a15 15 0 0 1-15 15H91l-31 23v-23H45a15 15 0 0 1-15-15V63a15 15 0 0 1 15-15Z" fill="#f3f0e9" stroke="none"/><path d="M77 76h49M57 98h69" stroke="#101010"/><path d="M179 91h9a12 12 0 0 1 12 12v48a12 12 0 0 1-12 12h-12v25l-32-25h-29a12 12 0 0 1-12-12" stroke="#e55d48"/><circle cx="149" cy="143" r="4" fill="#e55d48" stroke="none"/><circle cx="167" cy="143" r="4" fill="#e55d48" stroke="none"/><circle cx="185" cy="143" r="4" fill="#e55d48" stroke="none"/>',
 journey:'<circle cx="158" cy="66" r="25" fill="#e55d48" stroke="none"/><path d="M25 139 78 64l39 54 23-30 65 51" stroke="#f3f0e9"/><path d="m60 89 18-25 17 25" stroke="#f3f0e9"/><path d="M29 153h172M47 194c0-23 110-20 110-39 0-10-37-14-37-26" stroke="#f3f0e9"/><path d="M83 191c24-8 55-10 66-18" stroke="#e55d48" stroke-dasharray="4 12"/>',
 growth:'<path d="M35 183h160M54 183v-31m0 0c-16 0-24-10-25-24 16 0 25 8 25 24Zm0 0c0-14 11-22 24-22 0 13-9 22-24 22ZM114 183v-71m0 19c-22-2-35-16-36-35 22 1 36 14 36 35Zm0-10c0-22 15-35 36-35-1 20-15 35-36 35Z" stroke="#f3f0e9"/><path d="M177 183v-83M177 141c-20-3-33-17-35-36M177 124c16-3 26-14 29-29" stroke="#f3f0e9"/><path d="M142 105c-9-10-8-24 2-31-2-16 10-29 25-27 14-13 35-3 37 13 17 5 19 28 4 37-7 19-33 22-45 8-9 4-17 2-23 0Z" fill="#e55d48" stroke="none"/>',
 fruit:'<path d="M115 190v-65m0 20-40-36m40 18 38-41M59 190h112" stroke="#f3f0e9"/><path d="M58 132c-20-5-28-25-18-42-3-19 12-35 32-36 8-19 29-26 46-17 19-10 41-2 49 15 20 0 36 17 34 36 15 16 8 39-11 48-18 13-41 8-55-3-23 9-39 6-53-3-8 4-16 5-24 2Z" stroke="#f3f0e9"/><g fill="#e55d48" stroke="none"><circle cx="72" cy="82" r="12"/><circle cx="113" cy="65" r="12"/><circle cx="158" cy="79" r="12"/><circle cx="91" cy="113" r="12"/><circle cx="146" cy="113" r="12"/></g>',
 renewal:'<path d="M76 188v-32H59V119l-17-6 17-26c5-31 29-49 61-49 40 0 69 29 69 68 0 30-17 48-36 61v21" stroke="#f3f0e9"/><path d="M94 99a34 34 0 0 1 57-22l9 10m0-23v23h-23m17 24a34 34 0 0 1-57 22l-9-10m0 23v-23h23" stroke="#e55d48"/><circle cx="123" cy="105" r="5" fill="#f3f0e9" stroke="none"/>',
 path:'<path d="M27 169h54l25-29-14-20 32-36h45" stroke="#f3f0e9"/><path d="m153 67 17 17-17 17" stroke="#f3f0e9"/><path d="M34 111h31l13 16-19 18H31ZM145 140h34l20 29h-66Z" fill="#e55d48" stroke="none"/><path d="m41 61 29-18 26 18-13 26H53Z" stroke="#f3f0e9"/><path d="M120 190h79" stroke="#e55d48" stroke-dasharray="5 12"/>',
 book:'<path d="M115 70C90 48 60 43 31 53v109c28-9 58-4 84 18 26-22 56-27 84-18V53c-29-10-59-5-84 17Zm0 0v110" stroke="#f3f0e9"/><path d="M21 75v101c31-10 62-5 94 16 32-21 63-26 94-16V75" stroke="#e55d48"/><path d="M49 80c15-3 31 0 47 9M49 106c15-3 31 0 47 9M49 132c15-3 31 0 47 9M134 89c16-9 32-12 47-9M134 115c16-9 32-12 47-9M134 141c16-9 32-12 47-9" stroke="#f3f0e9" stroke-width="3.5"/>',
 clock:'<circle cx="115" cy="115" r="75" stroke="#f3f0e9"/><path d="M115 48v10M115 172v10M48 115h10M172 115h10" stroke="#f3f0e9"/><path d="M115 75v40l29 21" stroke="#e55d48" stroke-width="8"/><circle cx="115" cy="115" r="6" fill="#f3f0e9" stroke="none"/><path d="M115 26a89 89 0 0 1 89 89" stroke="#e55d48" stroke-width="3.5"/>'
});
function motif(name){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
 svg.setAttribute("viewBox","0 0 230 230");svg.setAttribute("class","motif");svg.setAttribute("aria-hidden","true");svg.setAttribute("focusable","false");
 svg.innerHTML='<g data-brand-accent="#b51f19" fill="none" stroke="#f3f0e9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+(art[name]??art.journey)+'</g>';
 return svg;
}
const ARTWORK_ROOT="/ad26-artwork/";
// Theme and artwork preferences are local to the presentation browser.
// The public site never receives the imported image bytes.
const THEME_KEY="ad26.journey.theme.v1",ART_KEY="ad26.journey.artwork.v4",LEGACY_ART_KEY="ad26.journey.artwork.v3";
const artworkNames=["cover","journey","conversation","growth","fruit","renewal","path","book","clock","stop","think","pray","respond"];
let localArtwork={},packagedArtwork=new Set();
function stored(key){try{return localStorage.getItem(key);}catch{return null;}}
function artworkKey(mode,name){return mode+"/"+name;}
function completeArtworkModes(art){return ["dark","light"].filter(mode=>artworkNames.every(name=>art[artworkKey(mode,name)]));}
function validArtwork(value){return typeof value==="string"&&/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(value);}
try{
 const value=JSON.parse(stored(ART_KEY)||"{}"),legacy=JSON.parse(stored(LEGACY_ART_KEY)||"{}");
 for(const mode of ["dark","light"])for(const name of artworkNames){
  const key=artworkKey(mode,name);
  if(validArtwork(value[key]))localArtwork[key]=value[key];
  else if(mode==="dark"&&validArtwork(legacy[name]))localArtwork[key]=legacy[name];
 }
}catch{}
let theme=stored(THEME_KEY)==="light"?"light":"dark",artworkSaved=true;
function applyTheme(){
 canvas.dataset.theme=theme;
 $("theme-toggle").textContent=theme==="dark"?"Light mode":"Dark mode";
 $("theme-toggle").setAttribute("aria-pressed",String(theme==="light"));
 try{localStorage.setItem(THEME_KEY,theme);}catch{}
 applyArtwork();
}
function packagedURL(mode,name){return ARTWORK_ROOT+(mode==="dark"?"":"light/")+name+".webp?v=ad26-embedded-v1";}
function hasArtwork(mode,name){return !!localArtwork[artworkKey(mode,name)]||packagedArtwork.has(artworkKey(mode,name));}
function artworkURL(name){const key=artworkKey(theme,name);return packagedArtwork.has(key)?packagedURL(theme,name):(localArtwork[key]||packagedURL(theme,name));}
function applyArtwork(){
 canvas.style.setProperty("--journey-bg","url("+JSON.stringify(artworkURL("cover"))+")");
 updateArtworkStatus();
}
function artworkStatus(message){$("artwork-status").textContent=message;}
function updateArtworkStatus(){
 const ready=["dark","light"].filter(mode=>artworkNames.every(name=>hasArtwork(mode,name)));
 const current=theme==="dark"?"Dark":"Light";
 artworkStatus(current+" • "+(artworkNames.filter(name=>hasArtwork(theme,name)).length+"/13 images")+(ready.length===2?" • Both modes ready":"")+(artworkSaved?"":" • Session only"));
}
function readStoredZip(buffer){
 const v=new DataView(buffer),bytes=new Uint8Array(buffer),out=new Map(),decoder=new TextDecoder();
 let at=0;
 while(at+4<=v.byteLength&&v.getUint32(at,true)===0x04034b50){
  if(at+30>v.byteLength)throw Error("Incomplete artwork archive.");
  const flags=v.getUint16(at+6,true),method=v.getUint16(at+8,true),size=v.getUint32(at+18,true),rawSize=v.getUint32(at+22,true),nameLen=v.getUint16(at+26,true),extra=v.getUint16(at+28,true);
  if((flags&9)||method!==0||size!==rawSize)throw Error("Use the original uncompressed Artwork ZIP.");
  const start=at+30+nameLen+extra,end=start+size;
  if(end>bytes.length)throw Error("Incomplete artwork file.");
  const path=decoder.decode(bytes.subarray(at+30,at+30+nameLen));
  const match=/^(?:ad26-artwork\/)?(?:(dark|light)\/)?([a-z]+)\.webp$/.exec(path);
  if(match&&artworkNames.includes(match[2])){
   const key=artworkKey(match[1]||"dark",match[2]);
   if(out.has(key)||size>1500000)throw Error("Invalid or duplicate artwork.");
   const b=bytes.subarray(start,end);
   if(b.length<12||String.fromCharCode(...b.subarray(0,4))!=="RIFF"||String.fromCharCode(...b.subarray(8,12))!=="WEBP")throw Error("Invalid WebP artwork.");
   out.set(key,new Blob([b],{type:"image/webp"}));
  }
  at=end;
 }
 const modes=["dark","light"].filter(mode=>artworkNames.every(name=>out.has(artworkKey(mode,name))));
 if(!modes.length||out.size!==modes.length*artworkNames.length)throw Error("Each imported theme must contain all 13 images.");
 return out;
}
async function imageData(blob){
 const url=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(Error("Cannot read artwork."));r.readAsDataURL(blob);});
 const img=new Image();img.src=url;await img.decode();
 if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth>4096||img.naturalHeight>4096)throw Error("Invalid artwork dimensions.");
 return url;
}
$("theme-toggle").addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";applyTheme();render();reveal();$("theme-toggle").blur();});
$("artwork-import").addEventListener("click",()=>{$("artwork-file").click();});
$("artwork-file").addEventListener("change",async e=>{
 const file=e.target.files?.[0];e.target.value="";if(!file)return;
 const button=$("artwork-import");button.disabled=true;
 try{
  if(file.size>5000000)throw Error("Artwork ZIP exceeds 5 MB.");
  const entries=readStoredZip(await file.arrayBuffer()),next={};
  for(const [name,blob] of entries)next[name]=await imageData(blob);
  localArtwork={...localArtwork,...next};
  try{localStorage.setItem(ART_KEY,JSON.stringify(localArtwork));artworkSaved=true;try{localStorage.removeItem(LEGACY_ART_KEY);}catch{}}
  catch{artworkSaved=false;}
  applyArtwork();render();
 }catch(err){artworkStatus(err.message||"Artwork import failed.");}
 finally{button.disabled=false;reveal();}
});
applyTheme();

function artworkFrame(name){
 const frame=make("div","","hero-artwork"),fallback=motif(name);
 frame.append(fallback);
 const img=document.createElement("img");
 img.className="hero-artwork-image";img.alt="";img.decoding="async";img.width=444;img.height=444;
 img.onload=()=>{if(frame.isConnected)frame.replaceChildren(img);};
 img.onerror=()=>{frame.dataset.fallback="true";};
 img.src=artworkURL(name);
 return frame;
}
function hero(root,title,subtitle,parts,kind){
 const grid=make("div","","hero-layout"),copy=make("div","","hero-copy");
 const lesson=kind==="section"&&/^LESSON \d+$/.test(title)&&subtitle;
 if(lesson)copy.append(make("p",title,"hero-kicker"));
 copy.append(make("div","","hero-rule"),make("h1",lesson?subtitle:title==="OPENING & ICEBREAKER"?"OPENING &\nICEBREAKER":title));
 if(subtitle&&!lesson)copy.append(make("p",subtitle,"native-subtitle"));
 addParts(copy,parts);
 grid.append(copy);
 if(kind!=="cover")grid.append(artworkFrame(kind==="break"?"clock":kind==="cover"||kind==="closing"?"journey":motifs[sectionFor(i)]));
 root.append(grid);
}
function tiles(value,kind,columns){const grid=make("div","","native-grid "+kind);grid.style.setProperty("--columns",columns);const photoKeys=["stop","think","pray","respond"],illustrated=kind==="flow"&&photoKeys.every(key=>hasArtwork(theme,key));if(illustrated)grid.classList.add("has-artwork");bulletLines(value).forEach((line,n)=>{const [label,desc]=splitLabel(line),tile=make("div","","native-tile");if(illustrated){const img=document.createElement("img");img.className="step-photo";img.alt="";img.onerror=()=>img.remove();img.src=artworkURL(photoKeys[n]);tile.append(img);}tile.append(make("span",String(n+1).padStart(2,"0"),"tile-number"));if(label)tile.append(make("div",label,"tile-title"));tile.append(make("p",desc,"tile-desc"));grid.append(tile);});return grid;}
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
 content.replaceChildren();content.className="native-content "+kind;content.dataset.kind=kind;canvas.dataset.kind=kind;
 const inner=make("div","","slide-inner");content.append(inner);
 if(kind==="cover"){hero(inner,title,subtitle,parts,kind);}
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
 $("count").textContent=(i+1)+" / "+spiritualGrowth.length;$("jump").value=i+1;$("stage").classList.toggle("black",black);fit();scale();
}
function reveal(){$("tools").classList.add("visible");clearTimeout(timer);timer=setTimeout(()=>$("tools").classList.remove("visible"),2200);}
async function act(a){if(a==="fullscreen"){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{reveal();}return;}if(a==="black")black=!black;else{if(a==="next")i=clampIndex(i+1,spiritualGrowth.length);if(a==="prev")i=clampIndex(i-1,spiritualGrowth.length);if(a==="first")i=0;if(a==="last")i=spiritualGrowth.length-1;black=false;}render();}
document.addEventListener("keydown",e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest("input,textarea,select,[contenteditable]"))return;if((e.key==="Enter"||e.key===" ")&&e.target.closest("button,a"))return;const a=keyAction(e.key);if(a){e.preventDefault();void act(a);}});
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{void act(b.dataset.action);b.blur();}));
$("jump").addEventListener("keydown",e=>{if(e.key!=="Enter")return;e.preventDefault();const value=Number(e.target.value);if(Number.isInteger(value)&&value>=1&&value<=spiritualGrowth.length){i=value-1;black=false;render();e.target.blur();}else e.target.value=i+1;});
document.addEventListener("pointermove",reveal,{passive:true});document.addEventListener("touchstart",reveal,{passive:true});
window.addEventListener("resize",scale);document.addEventListener("fullscreenchange",scale);render();reveal();document.fonts?.ready.then(()=>{fit();scale();});

probeArtwork(Object.fromEntries(["dark","light"].flatMap(mode=>artworkNames.map(name=>[artworkKey(mode,name),packagedURL(mode,name)]))),available=>{packagedArtwork=available;applyArtwork();render();});
window.AD26ScreenPlayer=Object.freeze({status:()=>({index:i,count:spiritualGrowth.length,black}),go:index=>{if(!Number.isSafeInteger(index)||index<0||index>=spiritualGrowth.length)return false;i=index;black=false;render();return true;}});
