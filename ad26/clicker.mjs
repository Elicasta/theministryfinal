import {speakers,loadDeck,clampIndex,keyAction} from "./deck.mjs";
const $=id=>document.getElementById(id), requested=new URLSearchParams(location.search).get("speaker"),speaker=Object.hasOwn(speakers,requested)?requested:"john",deck=loadDeck(localStorage,speaker);
if(speaker==="john"){location.replace("/ad26/spiritual-growth.html");}
let i=0,black=false,timer;
function render(){const slide=deck[i];$("title").textContent=slide.title;$("body").textContent=slide.body;$("speaker").textContent=speakers[speaker];$("count").textContent=(i+1)+" / "+deck.length;$("stage").classList.toggle("black",black)}
function reveal(){ $("tools").classList.add("visible");clearTimeout(timer);timer=setTimeout(()=>$("tools").classList.remove("visible"),2200)}
async function act(action){if(action==="fullscreen"){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{reveal()}return}if(action==="black")black=!black;else{if(action==="next")i=clampIndex(i+1,deck.length);if(action==="prev")i=clampIndex(i-1,deck.length);if(action==="first")i=0;if(action==="last")i=deck.length-1;black=false}render()}
document.addEventListener("keydown",e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;if((e.key==="Enter"||e.key===" ")&&e.target.closest("button,a"))return;const a=keyAction(e.key);if(a){e.preventDefault();void act(a)}});
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{void act(b.dataset.action);b.blur()}));document.addEventListener("pointermove",reveal,{passive:true});document.addEventListener("touchstart",reveal,{passive:true});render();reveal();
window.AD26ScreenPlayer=Object.freeze({status:()=>({index:i,count:deck.length,black}),go:index=>{if(!Number.isSafeInteger(index)||index<0||index>=deck.length)return false;i=index;black=false;render();return true;},deck:()=>deck.map(({title,body})=>({title,body}))});
