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
 const source=player.slice(player.indexOf("function packagedURL("),player.indexOf("function packagedURL(")+player.slice(player.indexOf("function packagedURL(")).indexOf("\n"))+"\n"+player.split("\n").find(line=>line.startsWith("function artworkURL("));
 const ctx={ARTWORK_ROOT:"/ad26-artwork/",theme:"dark",artworkKey:(mode,name)=>mode+"/"+name,packagedArtwork:new Set(["dark/cover"]),localArtwork:{"dark/cover":"old-dark","light/cover":"old-light"}};
 const resolve=runInNewContext(source+"\nartworkURL;",ctx);
 assert.match(resolve("cover"),/^\/ad26-artwork\/cover\.webp\?v=/);
 ctx.theme="light";assert.equal(resolve("cover"),"old-light");
 ctx.packagedArtwork.add("light/cover");assert.match(resolve("cover"),/^\/ad26-artwork\/light\/cover\.webp\?v=/);
 assert.match(player,/photoKeys\.every\(key=>hasArtwork\(theme,key\)\)/);
 assert.match(player,/function hasArtwork\(mode,name\)\{return !!localArtwork\[artworkKey\(mode,name\)\]\|\|packagedArtwork\.has\(artworkKey\(mode,name\)\)/);
 assert.match(player,/LEGACY_ART_KEY/);
 assert.match(player,/function applyTheme\(\)[\s\S]*?applyArtwork\(\);/);
});
