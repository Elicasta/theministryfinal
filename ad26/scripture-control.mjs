import {wordScriptureReadings,splitReading} from "./built-on-the-word-scripture.mjs";
export const normalizeReadingMode=mode=>mode==="manual"?"manual":"inline";
export const readingReference=r=>r.book+" "+r.chapter+":"+r.first+(r.first===r.last?"":"-"+r.last);
export function validScripture(s){return !!s&&typeof s.reference==="string"&&s.reference.length<=90&&s.reference.trim().length>0&&Array.isArray(s.verses)&&s.verses.length>=1&&s.verses.length<=4&&s.verses.every((v,i)=>v&&Number.isSafeInteger(v.number)&&v.number>=1&&v.number<=176&&typeof v.text==="string"&&v.text.trim()&&v.text.length<=500&&(i===0||v.number===s.verses[i-1].number+1))&&s.verses.reduce((n,v)=>n+v.text.length+String(v.number).length+2,0)<=520;}
export function scripturePages(r){return splitReading(r).map(verses=>({reference:readingReference({...r,first:verses[0].number,last:verses.at(-1).number}),verses}));}
export function topicReadings(page){return wordScriptureReadings.filter(r=>r.page===page);}
export const scriptureBank=wordScriptureReadings;
export function scriptureForState(previous,lesson,launch,mode,patch){if(lesson!=="word"||mode!=="slides"||previous?.launch!==launch||previous?.lesson!==lesson)return null;if(Object.hasOwn(patch,"scripture"))return validScripture(patch.scripture)?patch.scripture:null;return validScripture(previous.scripture)?previous.scripture:null;}
export function scriptureVisible(state,ready,enabled){return !!(enabled&&ready&&state?.lesson==="word"&&state.mode==="slides"&&!state.black&&validScripture(state.scripture));}
export function drawScripture(root,passage){root.replaceChildren();if(!validScripture(passage))return;const make=(tag,text,cls)=>{const n=root.ownerDocument.createElement(tag);n.textContent=text;n.className=cls;return n;};const inner=make("div","","manual-verse-inner");inner.append(make("div","APOSTOLIC DAY 2026 / KING JAMES VERSION","manual-verse-ey"),make("h1",passage.reference,"manual-verse-ref"));const lines=make("div","","manual-verse-lines");for(const v of passage.verses){const row=make("p","","manual-verse-line");row.append(make("span",String(v.number),"manual-verse-num"),make("span",v.text,"manual-verse-copy"));lines.append(row);}inner.append(lines);root.append(inner);}
export async function lookupKJV(query,fetcher=fetch){
 const match=String(query||"").trim().match(/^(.+?)\s+(\d{1,3})(?::\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?$/);
 if(!match)throw Error("Enter a reference like John 3:16 or Romans 12:1-2.");
 const [,rawBook,chapterText,firstText,lastText]=match,chapter=Number(chapterText),first=firstText?Number(firstText):1,last=lastText?Number(lastText):firstText?first:null;
 if(chapter<1||chapter>150||first<1||first>176||last!==null&&(last<first||last>176))throw Error("Invalid verse range.");
 const normalize=b=>b.toLowerCase().replace(/\s+/g,"");
 const candidates=scriptureBank.filter(r=>normalize(r.book)===normalize(rawBook)&&r.chapter===chapter);
 const local=new Map(candidates.flatMap(r=>r.verses.map(v=>[v.number,v])));
 if(last!==null&&Array.from({length:last-first+1},(_,i)=>first+i).every(n=>local.has(n)))return {book:candidates[0].book,chapter,first,last,verses:Array.from({length:last-first+1},(_,i)=>local.get(first+i))};
 if(last===null&&candidates.some(r=>r.book==="Acts"&&r.chapter===2&&r.first===1&&r.last===47))return candidates.find(r=>r.first===1&&r.last===47);
 const response=await fetcher("/api/scripture?mode=chapter&ref="+encodeURIComponent(rawBook+" "+chapter),{cache:"no-store"}),data=await response.json();
 if(!response.ok||!data.ok||data.translation!=="KJV"||!Array.isArray(data.verses))throw Error(data.error||"KJV lookup unavailable. Use the preloaded manuscript bank.");
 const end=last??Math.max(...data.verses.map(v=>Number(v.verse))),verses=data.verses.filter(v=>Number(v.verse)>=first&&Number(v.verse)<=end).map(v=>({number:Number(v.verse),text:v.text}));
 if(!verses.length||verses.length!==end-first+1||!verses.every((v,i)=>v.number===first+i&&typeof v.text==="string"&&v.text.trim()))throw Error("That passage is incomplete or unavailable.");
 return {book:data.book,chapter,first,last:end,verses};
}
