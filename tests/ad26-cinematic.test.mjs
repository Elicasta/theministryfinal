import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>readFileSync(new URL("../ad26/"+name,import.meta.url),"utf8");
const player=read("spiritual-growth.mjs"),css=read("spiritual-growth.css"),html=read("spiritual-growth.html");

test("cinematic deck has a saved light/dark theme and local artwork import",()=>{
 assert.match(player,/ad26\.journey\.theme\.v1/);
 assert.match(player,/canvas\.dataset\.theme=theme/);
 assert.match(player,/readStoredZip\(/);
 assert.match(player,/localStorage\.setItem\(ART_KEY/);
 assert.match(player,/photoKeys\.every/);
 assert.match(css,/data-theme="light"/);
 assert.match(css,/\.flow\.has-artwork\{grid-template-columns:repeat\(4/);
 assert.match(html,/id="theme-toggle"/);
 assert.match(html,/id="artwork-file"/);
});
