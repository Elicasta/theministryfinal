import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const player=readFileSync(new URL("../ad26/spiritual-growth.mjs",import.meta.url),"utf8");
const css=readFileSync(new URL("../ad26/spiritual-growth.css",import.meta.url),"utf8");

test("Journey icons are local, brand-matched, decorative SVGs",()=>{
 assert.match(player,/const art=Object\.freeze\(/);
 for(const key of ["conversation","journey","growth","fruit","renewal","path","book","clock"])assert.match(player,new RegExp("^\\s*"+key+":","m"));
 assert.match(player,/kind==="cover"\|\|kind==="closing"\?"journey"/);
 assert.match(player,/aria-hidden","true"/);
 assert.match(player,/focusable","false"/);
 assert.match(player,/#b51f19/);assert.match(player,/#f3f0e9/);
 assert.match(css,/\.motif\{[^}]*opacity:1/);
 assert.doesNotMatch(player,/https?:\/\/(?!www\.w3\.org\/2000\/svg)/);
});
