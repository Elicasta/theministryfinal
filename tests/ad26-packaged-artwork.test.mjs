import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>readFileSync(new URL("../ad26/"+name,import.meta.url),"utf8");
test("public seminar slides omit slide numbers while operator navigation stays available",()=>{
 for(const name of ["spiritual-growth","built-on-the-word"]){assert.doesNotMatch(read(name+".html"),/id="slide-number"/);assert.doesNotMatch(read(name+".mjs"),/\$\("slide-number"\)/);assert.match(read(name+".mjs"),/\$\("count"\)/);}
 assert.doesNotMatch(read("relationships.html"),/padStart\(2,'0'\)\+' \/ '\+showSlides\.length\+'<\/span><\/footer>/);
});
test("hosted seminar artwork takes priority; local imports remain a fallback",()=>{
 const j=read("spiritual-growth.mjs"),w=read("built-on-the-word.mjs");
 assert.match(j,/packagedArtwork\.has\(key\)\?packagedURL\(theme,name\):\(localArtwork\[key\]\|\|packagedURL/);
 assert.match(j,/photoKeys.every\(key=>hasArtwork\(theme,key\)\)/);
 assert.match(w,/packagedArtwork\.has\(k\)\?packagedURL\(k\):\(images\[k\]\|\|""\)/);
 assert.match(w,/s.art.every\(k=>artworkURL\(k\)\)/);
});
