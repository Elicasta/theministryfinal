import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {wordDeck,wordTeachingDeck,wordGroup,wordPreviewDeck,wordDeckFor,mappedWordIndex} from "../ad26/built-on-the-word-deck.mjs";
import {LESSONS} from "../ad26/screencast-contract.mjs";
test("Thornton source order and cards are preserved",()=>{
 assert.equal(wordTeachingDeck.length,27);
 assert.deepEqual(wordTeachingDeck.map(s=>s.page),Array.from({length:27},(_,i)=>i+1));
 assert.deepEqual(wordDeck.filter(s=>s.kind!=="scripture"),wordTeachingDeck);
 assert.deepEqual(wordTeachingDeck.filter(s=>s.kind==="section").map(s=>s.page),[2,10,19]);
 assert.equal(wordTeachingDeck[5].cards.length,6);
 assert.equal(wordTeachingDeck[16].cards.length,3);
 assert.equal(wordTeachingDeck[22].cards.length,4);
 assert.equal(wordTeachingDeck[24].cards.length,3);
 assert.equal(wordDeck.at(-1).kind,"closing");
 assert.equal(wordDeck.length,76);
 assert.equal(wordPreviewDeck().length,wordDeck.length);
 assert.ok(wordPreviewDeck().every(s=>s.title.length<=140&&s.body.length<=600));
 assert.equal(wordGroup(wordDeck.findIndex(s=>s.kind==="section"&&s.page===19)),"Fellowship and mission");
 assert.equal(LESSONS.word.url,"/ad26/built-on-the-word.html");
});
test("word player has an independent art namespace and ScreenCast bridge",()=>{
 const p=readFileSync(new URL("../ad26/built-on-the-word.mjs",import.meta.url),"utf8");
 assert.match(p,/ad26\.word\.artwork\.v1/);assert.match(p,/AD26ScreenPlayer/);
 assert.match(p,/wordDeck\.length/);assert.match(p,/localStorage\.setItem/);
 const h=readFileSync(new URL("../ad26/index.html",import.meta.url),"utf8");assert.match(h,/Built on the Word/);
});

import {wordLayout} from "../ad26/built-on-the-word-layout.mjs";
test("word layout keeps cards full-width and adapts to card count",()=>{
 const plans=wordTeachingDeck.map(wordLayout);
 for(const n of [5,12,14])assert.equal(plans[n-1].columns,2);
 for(const n of [17,25])assert.equal(plans[n-1].columns,3);
 assert.equal(plans[22].columns,2);assert.equal(plans[22].density,"four");
 assert.equal(plans[5].columns,3);assert.equal(plans[5].density,"dense");
 for(const n of [2,10,19])assert.equal(plans[n-1].density,"chapter");
 assert.ok(plans.every(p=>p.min>=30&&p.max>=p.min));
 const p=readFileSync(new URL("../ad26/built-on-the-word.mjs",import.meta.url),"utf8");
 const css=readFileSync(new URL("../ad26/built-on-the-word.css",import.meta.url),"utf8");
 assert.ok(p.includes('content.className="native-content word-kind-"+s.kind'));
 assert.ok(p.includes('node("div","","word-card-grid")'));
 assert.doesNotMatch(css,/\.word-cards\s*\{/);
 assert.match(css,/\.word-show \.native-content\{display:block;width:100%/);
 assert.match(css,/grid-template-rows:repeat\(2, minmax\(0,1fr\)\);gap:14px;height:470px/);
 assert.match(p,/title\.offsetHeight>lh\*2\+3/);
 assert.match(p,/content\.dataset\.belowMinimum="true"/);
});

import {wordScriptureReadings,readingSlides} from "../ad26/built-on-the-word-scripture.mjs";
import {wordSlides,cleanWordDeck} from "../ad26/slide-grid.mjs";
test("complete KJV readings are inserted before the source topic without dropping teaching cues",()=>{
 assert.equal(wordScriptureReadings.length,24);
 assert.equal(wordScriptureReadings.reduce((n,r)=>n+r.verses.length,0),105);
 for(const r of wordScriptureReadings){
  assert.deepEqual(r.verses.map(v=>v.number),Array.from({length:r.last-r.first+1},(_,i)=>r.first+i));
  const chunks=readingSlides(r);
  assert.deepEqual(chunks.flatMap(s=>s.verses),r.verses);
  assert.ok(chunks.every(s=>s.verses.length<=4&&s.verses.reduce((n,v)=>n+v.text.length+String(v.number).length+2,0)<=380));
  const anchor=wordDeck.findIndex(s=>s.page===r.page&&s.kind!=="scripture");
  for(const s of chunks){const i=wordDeck.findIndex(x=>x.kind==="scripture"&&x.page===s.page&&x.title===s.title);assert.ok(i>=0&&i<anchor);assert.equal(wordLayout(s).density,"reading");}
 }
 assert.equal(wordScriptureReadings.find(r=>r.book==="Acts"&&r.chapter===2).verses.length,47);
 assert.equal(wordScriptureReadings.find(r=>r.book==="Acts"&&r.chapter===9).verses.at(-1).text,"And he was three days without sight, and neither did eat nor drink.");
 assert.equal(wordDeck.filter(s=>s.kind==="scripture").length,49);
 for(const mode of ["manual","inline"]){const deck=wordDeckFor(mode);assert.ok(cleanWordDeck(wordPreviewDeck(deck)));assert.deepEqual(wordSlides(wordPreviewDeck(deck)).map(s=>s.kind),deck.map(s=>s.kind));}
});
test("switching Scripture modes retains the same teaching topic, even during a reading",()=>{
 for(let i=0;i<wordTeachingDeck.length;i++){
 const j=mappedWordIndex(wordTeachingDeck,i,"inline");assert.equal(wordDeck[j],wordTeachingDeck[i]);
 assert.equal(mappedWordIndex(wordDeck,j,"manual"),i);
 }
 for(let i=0;i<wordDeck.length;i++)assert.equal(wordTeachingDeck[mappedWordIndex(wordDeck,i,"manual")].page,wordDeck[i].page);
});
