import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {wordDeck,wordGroup,wordPreviewDeck} from "../ad26/built-on-the-word-deck.mjs";
import {LESSONS} from "../ad26/screencast-contract.mjs";
test("Thornton source order and cards are preserved",()=>{
 assert.equal(wordDeck.length,27);
 assert.deepEqual(wordDeck.map(s=>s.page),Array.from({length:27},(_,i)=>i+1));
 assert.deepEqual(wordDeck.filter(s=>s.kind==="section").map(s=>s.page),[2,10,19]);
 assert.equal(wordDeck[5].cards.length,6);
 assert.equal(wordDeck[16].cards.length,3);
 assert.equal(wordDeck[22].cards.length,4);
 assert.equal(wordDeck[24].cards.length,3);
 assert.equal(wordDeck[26].kind,"closing");
 assert.equal(wordPreviewDeck().length,27);
 assert.ok(wordPreviewDeck().every(s=>s.title.length<=140&&s.body.length<=600));
 assert.equal(wordGroup(18),"Fellowship and mission");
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
 const plans=wordDeck.map(wordLayout);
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
