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
