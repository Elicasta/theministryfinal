import test from "node:test";
import assert from "node:assert/strict";
import {spiritualGrowth as slides} from "../ad26/spiritual-growth-deck.mjs";
import {slideKind,bulletLines,splitLabel,sectionFor,motifs} from "../ad26/spiritual-growth-layout.mjs";
test("all 54 slides classify into expected teaching layouts",()=>{
 const kinds=slides.map((s,i)=>slideKind(s,i,slides.length));
 assert.equal(kinds.length,54);
 for(const [index,kind] of [[0,"cover"],[2,"roadmap"],[5,"activity"],[7,"section"],[8,"scripture"],[9,"stages"],[15,"traits"],[21,"break"],[24,"steps"],[25,"comparison"],[36,"obstacles"],[38,"passages"],[51,"question"],[52,"prayer"],[53,"closing"]])assert.equal(kinds[index],kind);
 assert.equal(kinds.filter(k=>k==="break").length,3);
 assert.equal(kinds.filter(k=>k==="activity").length,6);
 assert.ok(slides.every((_,i)=>motifs[sectionFor(i)]));
});
test("illustrations preserve labels and descriptions",()=>{
 assert.equal(bulletLines(slides[9][2]).length,3);
 assert.equal(bulletLines(slides[24][2]).length,4);
 assert.equal(bulletLines(slides[15][2]).length+bulletLines(slides[16][2]).length,9);
 assert.equal(bulletLines(slides[36][3]).length+bulletLines(slides[36][5]).length,6);
 assert.equal(bulletLines(slides[44][2]).length,5);
 assert.deepEqual(splitLabel("A — B — C"),["A","B — C"]);
});
