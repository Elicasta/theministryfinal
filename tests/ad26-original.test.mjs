import test from "node:test";
import assert from "node:assert/strict";
import {spiritualGrowth} from "../ad26/spiritual-growth-deck.mjs";
import {readFileSync} from "node:fs";
test("Pastor John's bundled deck has 54 ordered nonempty slides",()=>{assert.equal(spiritualGrowth.length,54);assert.ok(spiritualGrowth.every(s=>s.length>=2&&s.every(t=>typeof t==="string"&&t.trim())));assert.match(spiritualGrowth[0][1],/KEEP GROWING/);assert.equal(spiritualGrowth[21][0],"BREAK 1");assert.equal(spiritualGrowth[33][0],"BREAK 2");assert.equal(spiritualGrowth[47][0],"BREAK 3");assert.equal(spiritualGrowth[53][4],"ROMANS 12:2");});
test("native player is bundled and accessible through Pastor John’s card",()=>{const html=readFileSync(new URL("../ad26/index.html",import.meta.url),"utf8");assert.match(html,/Built for the Journey<\/h3>[\s\S]*?Elder John Duran[\s\S]*?data-launch="john"/);const player=readFileSync(new URL("../ad26/spiritual-growth.mjs",import.meta.url),"utf8");assert.match(player,/import \{spiritualGrowth\}/);assert.doesNotMatch(player,/indexedDB|readSlides/);});
