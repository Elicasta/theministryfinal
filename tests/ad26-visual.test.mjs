import test from "node:test";
import assert from "node:assert/strict";
import {spiritualGrowth as slides} from "../ad26/spiritual-growth-deck.mjs";
import {slideKind,bulletLines,splitLabel,sectionFor,motifs,baseSizeFor,titleLineLimit,prayerText,layoutSizes} from "../ad26/spiritual-growth-layout.mjs";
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

test("all 54 slides use explicit size caps and title line rules",()=>{
 for(const [i,s] of slides.entries()){
 const kind=slideKind(s,i,slides.length);
 assert.ok(Object.hasOwn(layoutSizes,kind),kind);
 assert.ok(baseSizeFor(kind)>=34&&baseSizeFor(kind)<=48);
 assert.ok(titleLineLimit(kind,s[0])>=2);
 }
 assert.equal(titleLineLimit("section","OPENING & ICEBREAKER"),2);
 assert.equal(titleLineLimit("cover",slides[0][1]),4);
 assert.equal(baseSizeFor("section"),48);
});
test("closing prayer retains every sentence as one prose block",()=>{
 const parts=slides[52].slice(2);
 const expected=parts.flatMap(bulletLines);
 const prose=prayerText(parts);
 assert.equal(prose,expected.join(" "));
 assert.ok(!prose.includes("•"));
 assert.ok(!prose.includes("\n"));
 assert.match(prose,/Lord Jesus,/);
 assert.match(prose,/Amen\.$/);
});

test("audience projection retains slide numbers and excludes facilitator instructions",async()=>{
 const {workshop}=await import("../ad26/spiritual-growth-projection.mjs");
 assert.equal(workshop.length,54);
 for(const [i,{slide,notes}] of workshop.entries()){
  assert.ok(slide.length>=2);assert.ok(Array.isArray(notes));
  assert.doesNotMatch(slide.join("\n"),/^(FACILITATOR INSTRUCTIONS|TIME LIMIT|EXPLAIN|TRANSITION|FACILITATOR|ASK)\b/m);
  assert.doesNotMatch(slide.join("\n"),/^•\s*(Ask|Explain):/m);
  if([5,18,28,30,40,48].includes(i)){assert.ok(notes.some(n=>n.startsWith("FACILITATOR INSTRUCTIONS")));assert.ok(notes.some(n=>n.startsWith("TIME LIMIT")));assert.ok(slide[2].startsWith("•"));}
 }
 assert.equal(workshop[9].slide[0],"Three Stages of Spiritual Growth");
 assert.match(workshop[9].slide.join(" "),/Which stage best describes/);
 assert.ok(workshop[51].notes.some(n=>n.includes("Invite everyone")));
 assert.ok(!workshop[51].slide.join(" ").includes("Invite everyone"));
 assert.ok(workshop[52].notes.some(n=>n.startsWith("Read slowly")));
 assert.equal(workshop[52].slide[2],slides[52][2]);
});

test("slide 25 has four original steps and room for a two-by-two layout",async()=>{
 const {workshop}=await import("../ad26/spiritual-growth-projection.mjs");
 const projected=workshop[24].slide;
 assert.equal(projected[0],"Pause Before You React");
 assert.deepEqual(bulletLines(projected[2]).map(line=>splitLabel(line)[0]),["STOP","THINK","PRAY","RESPOND"]);
 assert.equal(baseSizeFor("steps"),44);
 const {readFileSync}=await import("node:fs");
 const css=readFileSync(new URL("../ad26/spiritual-growth.css",import.meta.url),"utf8");
 const player=readFileSync(new URL("../ad26/spiritual-growth.mjs",import.meta.url),"utf8");
 assert.match(css,/\.steps \.native-grid\.flow\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.doesNotMatch(css,/\.native-grid\.flow[^\n]*:after/);
 assert.match(player,/kind==="steps"\?2:kind==="obstacles"\?3:2/);
 assert.match(css,/\.native-stage\[data-debug="true"\] \.native-content\[data-overflow="true"\]/);
});

test("advertised session title and subtitle match the opening slide",async()=>{
 const {workshop}=await import("../ad26/spiritual-growth-projection.mjs");
 assert.deepEqual(workshop[0].slide.slice(0,3),["BUILT FOR\nTHE JOURNEY","Keep Growing.\nKeep Changing.\nKeep Becoming More Like Jesus.","Romans 12:2 (KJV)"]);
 assert.equal(workshop.length,54);
 assert.deepEqual(workshop[53].slide,slides[53]);
});
