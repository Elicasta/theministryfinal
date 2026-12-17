import {workshop} from "./spiritual-growth-projection.mjs";
import {spiritualGrowth} from "./spiritual-growth-deck.mjs";
import {slideKind,sectionFor} from "./spiritual-growth-layout.mjs";
import {wordDeck,wordTeachingDeck,wordGroup,wordPreviewDeck} from "./built-on-the-word-deck.mjs";
export const journeyGroups=["Opening","Spiritual growth","Spiritual maturity","Renewing the mind","Obstacles","Lifestyle of growth","Response & prayer"];
const text=value=>typeof value==="string"?value.replace(/\s+/g," ").trim():"";
const summary=value=>text(value).slice(0,190);
export function journeySlides(){return workshop.map(({slide},index)=>({index,title:text(slide[0]),body:summary(slide[1]||slide[2]),kind:slideKind(spiritualGrowth[index],index,spiritualGrowth.length),group:journeyGroups[sectionFor(index)]}));}
export function wordSlides(deck){const source=[wordDeck,wordTeachingDeck].find(candidate=>{const native=wordPreviewDeck(candidate);return deck.length===native.length&&deck.every((s,i)=>s.title===native[i].title&&s.body===native[i].body)});return deck.map((s,index)=>({index,title:text(s.title)||"Untitled slide",body:summary(s.body),kind:source?source[index].kind:index===0?"cover":"teaching",group:source?wordGroup(index,source):"Speaker deck"}));}
export function relationshipSlides(slides){return slides.map((s,index)=>({index,title:text(s.title||s.ref||s.kicker)||"Slide "+(index+1),body:summary(s.sub||s.text||s.ref||s.kicker),kind:s.type||"teaching",group:index===0?"Opening":"Teaching & interaction"}));}
export async function loadPreviews(storage){const result={journey:journeySlides(),word:wordSlides(wordPreviewDeck()),relationships:[]};try{const r=await fetch("/content/ad26-built-for-relationships.json",{cache:"no-cache"});if(!r.ok)throw Error("Lesson unavailable");const data=await r.json();if(!Array.isArray(data.slides))throw Error("Invalid slides");result.relationships=relationshipSlides(data.slides);}catch{}return result;}
export function cleanWordDeck(deck){if(!Array.isArray(deck)||deck.length<1||deck.length>100||!deck.every(s=>s&&typeof s.title==="string"&&typeof s.body==="string"&&s.title.length<=140&&s.body.length<=600))return null;return deck.map(({title,body})=>({title,body}));}

export function cleanRelationshipDeck(deck){if(!Array.isArray(deck)||deck.length<1||deck.length>300||!deck.every((s,i)=>s&&s.index===i&&typeof s.title==="string"&&s.title.length<=160&&typeof s.body==="string"&&s.body.length<=600&&typeof s.kind==="string"&&s.kind.length<=40&&typeof s.group==="string"&&s.group.length<=160))return null;return deck.map(({index,title,body,kind,group})=>({index,title,body:summary(body),kind,group}));}
