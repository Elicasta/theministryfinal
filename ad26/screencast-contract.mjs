import {normalizeReadingMode,validScripture,scriptureForState} from "./scripture-control.mjs";
import {outputCount,outputSlot,normalizeDisplays,activeProfile,changeDisplay} from "./output-config.mjs";
import {normalizeColor,normalizeMode} from "./output-color.mjs";
export const LESSONS=Object.freeze({
 word:{title:"Built on the Word",url:"/ad26/built-on-the-word.html",clicker:true},
 relationships:{title:"Built for Relationships",url:"/projector?lesson=ad26-built-for-relationships&ad26Screen=1",clicker:false,remote:"/remote?lesson=ad26-built-for-relationships&ad26Launch=1"},
 journey:{title:"Built for the Journey",url:"/ad26/spiritual-growth.html",clicker:true}
});
export const TOKEN_KEY="ad26.screencast.pair.v1";
export const validToken=t=>typeof t==="string"&&/^[a-f0-9]{32}$/.test(t);
export const validState=s=>!!s&&typeof s==="object"&&(s.lesson===null||Object.hasOwn(LESSONS,s.lesson))&&typeof s.black==="boolean"&&Number.isSafeInteger(s.revision)&&s.revision>=0&&typeof s.launch==="string"&&/^[a-f0-9]{32}$/.test(s.launch)&&(s.readingMode===undefined||["manual","inline"].includes(s.readingMode))&&(s.scripture==null||s.lesson==="word"&&s.mode==="slides"&&validScripture(s.scripture));
export const validAction=a=>["next","prev","first","last"].includes(a);
export const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,"0")).join("");
export const screenURL=(origin,token,slot=1)=>{if(!validToken(token))throw Error("Invalid pairing token");const n=outputSlot(slot);return new URL("/ad26/screen.html"+(n===1?"":"?output="+n)+"#"+token,origin).href};
export function nextState(previous,lesson,black,launch,output={}){const seed={...previous,displays:output.displays??previous?.displays};let displays=normalizeDisplays(seed);if(output.color!==undefined||typeof output.bypass==="boolean")displays=changeDisplay({...seed,displays},1,output);const p=activeProfile({displays},1);return {lesson,black,launch,readingMode:normalizeReadingMode(output.readingMode??previous?.readingMode),scripture:scriptureForState(previous,lesson,launch,normalizeMode(output.mode??previous?.mode),output),revision:Math.max(Date.now(),(previous?.revision||0)+1),mode:normalizeMode(output.mode??previous?.mode),color:p.color,bypass:p.bypass,outputCount:outputCount(output.outputCount??previous?.outputCount),displays};}

export const validSlideIndex=(index,count)=>Number.isSafeInteger(index)&&Number.isSafeInteger(count)&&count>0&&index>=0&&index<count;
export function targetSlide(action,index,count){if(!validSlideIndex(index,count))return null;return ({first:0,last:count-1,next:Math.min(index+1,count-1),prev:Math.max(index-1,0)})[action]??null;}
export function validPlayerStatus(s){return !!s&&validSlideIndex(s.index,s.count)&&s.count<=1000&&typeof s.black==="boolean";}
