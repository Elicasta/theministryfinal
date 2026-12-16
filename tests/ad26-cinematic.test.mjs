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

test("theme-specific artwork routing and compatibility",async()=>{
 const {runInNewContext}=await import("node:vm");
 const names=["cover","journey","conversation","growth","fruit","renewal","path","book","clock","stop","think","pray","respond"];
 const start=player.indexOf("function readStoredZip(buffer)"),end=player.indexOf("async function imageData(blob)",start);
 assert.ok(start>=0&&end>start);
 const parser=runInNewContext("const artworkNames="+JSON.stringify(names)+";function artworkKey(mode,name){return mode+'/'+name;}"+player.slice(start,end)+";readStoredZip;",{DataView,Uint8Array,TextDecoder,Blob,Map});
 function zip(paths){
  const chunks=paths.map(path=>{const name=Buffer.from(path),data=Buffer.from("RIFF0000WEBP");const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);h.writeUInt32LE(data.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(name.length,26);return Buffer.concat([h,name,data]);});
  return Uint8Array.from(Buffer.concat(chunks)).buffer;
 }
 const dark=names.map(n=>"ad26-artwork/dark/"+n+".webp"),light=names.map(n=>"ad26-artwork/light/"+n+".webp");
 assert.equal(parser(zip([...dark,...light])).size,26);
 assert.ok(parser(zip(dark)).has("dark/cover"));
 assert.ok(parser(zip(light)).has("light/cover"));
 assert.ok(parser(zip(names.map(n=>"ad26-artwork/"+n+".webp"))).has("dark/cover"));
 assert.throws(()=>parser(zip([...dark,...light.slice(1)])),/all 13/);
 assert.throws(()=>parser(zip([...dark,dark[0]])),/duplicate/);
 assert.match(player,/localArtwork\[artworkKey\(theme,name\)\]/);
 assert.match(player,/photoKeys\.every\(key=>hasArtwork\(theme,key\)\)/);
 assert.match(player,/function hasArtwork\(mode,name\)\{return !!localArtwork\[artworkKey\(mode,name\)\]\|\|packagedArtwork\.has\(artworkKey\(mode,name\)\)/);
 assert.match(player,/LEGACY_ART_KEY/);
 assert.match(player,/function applyTheme\(\)[\s\S]*?applyArtwork\(\);/);
});
