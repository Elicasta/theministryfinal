import test from "node:test";
import assert from "node:assert/strict";
import {orderedSlides,validDimensions,SLIDE_COUNT} from "../ad26/original-deck.mjs";
const slide=n=>({name:"Spiritual Growth."+String(n).padStart(3,"0")+".png",type:"image/png"});
const files=Array.from({length:SLIDE_COUNT},(_,i)=>slide(i+1));
test("original exports sort by slide number and preserve files",()=>assert.deepEqual(orderedSlides([...files].reverse()),files));
test("reject missing, duplicated, extra, non-image and unnumbered slides",()=>{for(const set of [files.slice(1),[...files.slice(0,-1),slide(1)],[...files,slide(55)],[{...slide(1),type:"text/html"},...files.slice(1)],[{...slide(1),name:"title.png"},...files.slice(1)]])assert.throws(()=>orderedSlides(set));});
test("require projector-resolution widescreen images",()=>{assert.equal(validDimensions(1920,1080),true);assert.equal(validDimensions(1280,720),true);assert.equal(validDimensions(356,200),false);assert.equal(validDimensions(1600,1200),false);});
