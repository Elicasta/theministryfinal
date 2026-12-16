import {probeArtwork} from "./packaged-artwork.mjs";
import {wordDeckFor,normalizeReadingMode,mappedWordIndex,wordPreviewDeck} from "./built-on-the-word-deck.mjs";
import {clampIndex,keyAction} from "./deck.mjs";
import {wordLayout} from "./built-on-the-word-layout.mjs";
const $=id=>document.getElementById(id),canvas=$("canvas"),content=$("content"),stage=$("stage"),tools=$("tools");
if(new URLSearchParams(location.search).get("debug")==="1")stage.dataset.debug="true";
let readingMode=normalizeReadingMode(new URLSearchParams(location.search).get("readingMode")),wordDeck=wordDeckFor(readingMode);
const names=["cover","prayer","fasting","holiness","discipleship","fellowship","mission","word","foundation"];
const ART_KEY="ad26.word.artwork.v1",THEME_KEY="ad26.word.theme.v1";
function stored(key){try{return localStorage.getItem(key)}catch{return null}}
let images={},packagedArtwork=new Set(),i=0,black=false,timer,theme=stored(THEME_KEY)==="light"?"light":"dark";
try{const data=JSON.parse(stored(ART_KEY)||"{}");for(const k of names)if(typeof data[k]==="string"&&/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(data[k]))images[k]=data[k]}catch{}
const node=(tag,text="",cls="")=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n};
function packagedURL(k){return "/ad26-word-artwork/"+k+".webp?v=ad26-embedded-v1"}
function artworkURL(k){return packagedArtwork.has(k)?packagedURL(k):(images[k]||"")}
function photo(k){if(!artworkURL(k))return node("div",k.toUpperCase(),"word-art-fallback");const img=document.createElement("img");img.alt="";img.src=artworkURL(k);img.onerror=()=>img.replaceWith(node("div",k.toUpperCase(),"word-art-fallback"));return img}
function art(keys){const n=node("div","","word-art");for(const k of keys)n.append(photo(k));return n}
function list(values){const n=node("ul","","word-list");for(const text of values)n.append(node("li",text));return n}
function applyTheme(){canvas.dataset.theme=theme;$("theme-toggle").textContent=theme==="dark"?"Light mode":"Dark mode";$("theme-toggle").setAttribute("aria-pressed",String(theme==="light"));try{localStorage.setItem(THEME_KEY,theme)}catch{}}
function artStatus(extra=""){const count=names.filter(k=>artworkURL(k)).length;$("artwork-status").textContent=count+"/9 artwork images"+(extra?" • "+extra:"");const cover=artworkURL("cover");canvas.dataset.art=String(!!cover);if(cover)canvas.style.setProperty("--word-cover","url("+JSON.stringify(cover)+")");else canvas.style.removeProperty("--word-cover")}
function fit(){
 const inner=content.firstElementChild;if(!inner)return;
 const layout=wordLayout(wordDeck[i]);inner.style.marginTop="0";
 delete content.dataset.overflow;delete content.dataset.belowMinimum;
 const cs=getComputedStyle(content),available=content.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-12;
 const title=inner.querySelector("h1");
 const fits=()=> {
  if(inner.scrollHeight>available+1||inner.scrollWidth>inner.clientWidth+1)return false;
  if(title){const lh=parseFloat(getComputedStyle(title).lineHeight);if(title.scrollWidth>title.clientWidth+2||title.offsetHeight>lh*2+3)return false;}
  return ![...inner.querySelectorAll(".word-card,.word-card h2,.word-card p,.word-copy,.word-callout,.word-art,.word-cover-sub,.word-takeaway,.word-list li,.word-verse-text")].some(n=>n.scrollWidth>n.clientWidth+2);
 };
 let size=layout.max;
 for(;size>layout.min;size--){content.style.setProperty("--unit",size+"px");if(fits())break}
 content.style.setProperty("--unit",size+"px");
 // Prefer the projector minimum. Emergency fit is explicit and measurable, not silent.
 if(!fits()){for(size=layout.min-1;size>=23;size--){content.style.setProperty("--unit",size+"px");if(fits())break;}size=Math.max(23,size);content.style.setProperty("--unit",size+"px");content.dataset.belowMinimum="true";}
 content.dataset.fontSize=String(size);
 if(!fits())content.dataset.overflow="true";
 inner.style.marginTop=Math.max(0,(available-inner.offsetHeight)/2)+"px";
}
function scale(){canvas.style.setProperty("--slide-scale",Math.min(stage.clientWidth/1600,stage.clientHeight/900))}
function render(){const s=wordDeck[i];canvas.classList.add("word-show");canvas.dataset.kind=s.kind;content.className="native-content word-kind-"+s.kind;content.dataset.density=wordLayout(s).density;content.replaceChildren();const inner=node("div","","slide-inner");content.append(inner);
 if(s.kind==="cover"||s.kind==="closing"){inner.append(node("p",s.kind==="cover"?"APOSTOLIC DAY 2026 / SESSION 01":"ESTABLISHED","word-ey"),node("div","","hero-rule"),node("h1",s.title,"word-heading word-cover-title"));if(s.subtitle)inner.append(node("p",s.subtitle,"word-cover-sub"))}
 else if(s.kind==="scripture"){inner.append(node("p","SCRIPTURE READING · KING JAMES VERSION","word-ey"),node("h1",s.title,"word-heading"),node("div","","hero-rule"));const passage=node("div","","word-scripture");for(const verse of s.verses){const row=node("div","","word-verse");row.append(node("span",String(verse.number),"word-verse-number"),node("p",verse.text,"word-verse-text"));passage.append(row)}inner.append(passage)}
 else if(s.kind==="section"){const main=node("div","","word-main illustrated"),copy=node("div","","word-copy");copy.append(node("p",({2:"I.",10:"II.",19:"III."})[s.page],"word-ey"),node("div","","hero-rule"),node("h1",s.title,"word-heading"),node("p",s.subtitle,"word-sub"));main.append(copy,art(s.art));inner.append(main)}
 else {inner.append(node("h1",s.title,"word-heading"));if(s.subtitle)inner.append(node("p",s.subtitle,"word-sub"));if(s.cards.length){const grid=node("div","","word-card-grid");grid.style.setProperty("--cols",String(wordLayout(s).columns));s.cards.forEach(([label,body],n)=>{const c=node("article","","word-card");c.append(node("span",String(n+1).padStart(2,"0"),"num"),node("h2",label),node("p",body));grid.append(c)});inner.append(grid);if(s.callout)inner.append(node("p",s.callout,"word-takeaway"))}
 else{const showArt=s.art.length>0&&s.art.every(k=>artworkURL(k));const main=node("div","","word-main"+(showArt?" illustrated":"")),copy=node("div","","word-copy");if(s.kind==="statement"&&s.callout)copy.append(node("p",s.callout,"word-callout"));if(s.body.length)copy.append(list(s.body));if(s.kind!=="statement"&&s.callout)copy.append(node("p",s.callout,"word-takeaway"));main.append(copy);if(showArt)main.append(art(s.art));inner.append(main)}}
 $("count").textContent=(i+1)+" / "+wordDeck.length;$("jump").max=String(wordDeck.length);$("jump").value=i+1;$("reading-mode").textContent=readingMode==="inline"?"Manual Scripture":"Follow Manuscript";stage.classList.toggle("black",black);fit();scale()}
function reveal(){tools.classList.add("visible");clearTimeout(timer);timer=setTimeout(()=>tools.classList.remove("visible"),2200)}
function setReadingMode(mode){mode=normalizeReadingMode(mode);if(mode===readingMode)return true;const index=mappedWordIndex(wordDeck,i,mode);readingMode=mode;wordDeck=wordDeckFor(mode);i=index;render();return true}
$("reading-mode").onclick=()=>{setReadingMode(readingMode==="inline"?"manual":"inline");reveal();};
function go(index){if(!Number.isSafeInteger(index)||index<0||index>=wordDeck.length)return false;i=index;black=false;render();return true}
async function act(action){if(action==="fullscreen"){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{reveal()}return}if(action==="black"){black=!black;render();return}const target=({next:i+1,prev:i-1,first:0,last:wordDeck.length-1})[action];if(target!==undefined)go(clampIndex(target,wordDeck.length))}
function readZip(buffer){const v=new DataView(buffer),bytes=new Uint8Array(buffer),out=new Map(),decoder=new TextDecoder();let at=0;while(at+4<=v.byteLength&&v.getUint32(at,true)===0x04034b50){if(at+30>v.byteLength)throw Error("Incomplete archive");const flags=v.getUint16(at+6,true),method=v.getUint16(at+8,true),size=v.getUint32(at+18,true),raw=v.getUint32(at+22,true),nameLen=v.getUint16(at+26,true),extra=v.getUint16(at+28,true),start=at+30+nameLen+extra,end=start+size;if((flags&9)||method!==0||size!==raw||end>bytes.length)throw Error("Use the original artwork ZIP");const name=decoder.decode(bytes.subarray(at+30,at+30+nameLen)),m=/^(?:ad26-word-artwork\/)?([a-z]+)\.webp$/.exec(name);if(m&&names.includes(m[1])){if(out.has(m[1])||size>1500000)throw Error("Invalid artwork file");const b=bytes.subarray(start,end);if(b.length<12||String.fromCharCode(...b.subarray(0,4))!=="RIFF"||String.fromCharCode(...b.subarray(8,12))!=="WEBP")throw Error("Not WebP");out.set(m[1],new Blob([b],{type:"image/webp"}))}at=end}if(out.size!==names.length)throw Error("All 9 images required");return out}
async function asData(blob){const url=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result));r.onerror=()=>rej(Error("Cannot read image"));r.readAsDataURL(blob)});const image=new Image();image.src=url;await image.decode();if(image.naturalWidth>4096||image.naturalHeight>4096)throw Error("Image too large");return url}
$("artwork-import").onclick=()=>$("artwork-file").click();$("artwork-file").onchange=async e=>{const f=e.target.files?.[0];e.target.value="";if(!f)return;try{if(f.size>5000000)throw Error("Archive too large");const next={};for(const [key,blob] of readZip(await f.arrayBuffer()))next[key]=await asData(blob);images=next;let message="Saved";try{localStorage.setItem(ART_KEY,JSON.stringify(images))}catch{message="Session only"}artStatus(message);render()}catch(err){$("artwork-status").textContent=err.message}reveal()};
$("theme-toggle").onclick=()=>{theme=theme==="dark"?"light":"dark";applyTheme();render();reveal();$("theme-toggle").blur()};
document.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>{void act(b.dataset.action);b.blur()});
$("jump").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();if(go(Number(e.target.value)-1))e.target.blur();else e.target.value=i+1}});
document.addEventListener("keydown",e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest("input,textarea,select,[contenteditable]"))return;if((e.key==="Enter"||e.key===" ")&&e.target.closest("button,a"))return;const a=keyAction(e.key);if(a){e.preventDefault();void act(a)}});
document.addEventListener("pointermove",reveal,{passive:true});document.addEventListener("touchstart",reveal,{passive:true});window.addEventListener("resize",scale);window.addEventListener("fullscreenchange",scale);window.addEventListener("storage",e=>{if(e.key===ART_KEY||e.key===THEME_KEY){try{const a=JSON.parse(stored(ART_KEY)||"{}");images=Object.fromEntries(names.filter(k=>typeof a[k]==="string"&&/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(a[k])).map(k=>[k,a[k]]))}catch{}theme=stored(THEME_KEY)==="light"?"light":"dark";applyTheme();artStatus();render()}});
applyTheme();artStatus();render();if(window.parent===window)reveal();else tools.classList.remove("visible");document.fonts?.ready.then(()=>{fit();scale()});
probeArtwork(Object.fromEntries(names.map(k=>[k,packagedURL(k)])),available=>{packagedArtwork=available;artStatus();render()});
window.AD26ScreenPlayer=Object.freeze({status:()=>({index:i,count:wordDeck.length,black,readingMode,page:wordDeck[i].page}),go,deck:()=>wordPreviewDeck(wordDeck),setReadingMode});
