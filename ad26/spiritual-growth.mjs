import {clampIndex,keyAction} from "./deck.mjs";
import {SLIDE_COUNT,orderedSlides,validDimensions,readSlides,saveSlides} from "./original-deck.mjs";
const $=id=>document.getElementById(id),status=message=>{$("status").textContent=message};
let saved=null,urls=[],i=0,black=false,active=false,timer,revision=0;
const image=$("slide");
function reveal(){if(!active)return;$("tools").classList.add("visible");clearTimeout(timer);timer=setTimeout(()=>$("tools").classList.remove("visible"),2200);}
function cleanup(){revision++;image.removeAttribute("src");urls.forEach(url=>URL.revokeObjectURL(url));urls=[];}
function render(){
  const current=++revision,index=i,url=urls[index];
  $("count").textContent=(index+1)+" / "+urls.length;$("jump").value=index+1;$("stage").classList.toggle("black",black);
  $("error").hidden=true;
  const next=new Image();
  next.onload=()=>{if(current!==revision)return;image.src=url;image.alt="Spiritual Growth slide "+(index+1);};
  next.onerror=()=>{if(current!==revision)return;image.removeAttribute("src");$("error").textContent="Slide "+(index+1)+" failed to load. Reimport the original export."; $("error").hidden=false;};
  next.src=url;
  for(const n of [index-1,index+1])if(urls[n]){const preload=new Image();preload.src=urls[n];}
}
function start(files){cleanup();urls=files.map(file=>URL.createObjectURL(file));i=0;black=false;active=true;$("setup").hidden=true;$("stage").hidden=false;$("tools").hidden=false;render();reveal();}
async function act(action){
 if(!active)return;
 if(action==="fullscreen"){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{reveal();}return;}
 if(action==="black"){black=!black;}else{if(action==="next")i=clampIndex(i+1,urls.length);if(action==="prev")i=clampIndex(i-1,urls.length);if(action==="first")i=0;if(action==="last")i=urls.length-1;black=false;}render();
}
async function dimensions(file){const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();return validDimensions(img.naturalWidth,img.naturalHeight);}finally{URL.revokeObjectURL(url);}}
$("files").addEventListener("change",()=>{$("import").disabled=!$("files").files.length;});
$("import").addEventListener("click",async()=>{
 $("import").disabled=true;$("files").disabled=true;$("resume").disabled=true;
 try{
 const files=orderedSlides($("files").files);
 for(let n=0;n<files.length;n++){status("Checking slide "+(n+1)+" / "+SLIDE_COUNT+"…");if(!await dimensions(files[n]))throw new Error("Slide "+(n+1)+" must be at least 1280 × 720 and 16:9.");}
 await saveSlides(files);saved=files;$("resume").hidden=false;status("54 slides saved on this browser.");start(files);
 }catch(e){status("Import failed: "+(e.message||"Storage unavailable")+". Previous saved slides were not replaced unless the save completed.");}
 finally{$("files").disabled=false;$("import").disabled=false;$("resume").disabled=false;}
});
$("resume").addEventListener("click",()=>{if(saved)start(saved);});
$("replace").addEventListener("click",()=>{active=false;cleanup();$("tools").hidden=true;$("stage").hidden=true;$("setup").hidden=false;$("resume").hidden=!saved;});
document.addEventListener("keydown",e=>{if(!active||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest("input,textarea,select,[contenteditable]"))return;if((e.key==="Enter"||e.key===" ")&&e.target.closest("button,a"))return;const a=keyAction(e.key);if(a){e.preventDefault();void act(a);}});
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{void act(b.dataset.action);b.blur();}));
$("jump").addEventListener("keydown",e=>{if(e.key!=="Enter")return;e.preventDefault();const value=Number(e.target.value);if(Number.isInteger(value)&&value>=1&&value<=SLIDE_COUNT){i=value-1;black=false;render();e.target.blur();}else e.target.value=i+1;});
document.addEventListener("pointermove",reveal,{passive:true});document.addEventListener("touchstart",reveal,{passive:true});
try {saved=await readSlides();if(Array.isArray(saved)&&saved.length===SLIDE_COUNT&&saved.every(f=>f instanceof Blob)){status("54 slides saved on this browser.");start(saved);}else{saved=null;status("Not imported yet. Select the original Keynote slide exports.");}}catch{status("Local storage is unavailable. Enable site storage before importing.");}
