export const speakers={john:"Pastor John Duran",thornton:"Pastor James Thornton"};
export const storageKey=id=>"ad26.deck."+id;
export function parseDeck(input){const raw=String(input??"").trim();if(!raw)return [];return raw.split(/\r?\n\s*---\s*\r?\n/).map(chunk=>chunk.trim()).filter(Boolean).map(chunk=>{const [title,...body]=chunk.split(/\r?\n/);return {title:title.trim().slice(0,140),body:body.join("\n").trim().slice(0,600)}}).slice(0,100)}
export function defaultDeck(id){return [{title:"Apostolic Day 2026",body:speakers[id]||""}]}
export function loadDeck(storage,id){try{const raw=JSON.parse(storage.getItem(storageKey(id))||"null");if(Array.isArray(raw)&&raw.length&&raw.every(s=>typeof s.title==="string"&&typeof s.body==="string"))return raw.slice(0,100)}catch{}return defaultDeck(id)}
export function clampIndex(i,length){return Math.max(0,Math.min(Math.max(0,length-1),Number.isFinite(i)?Math.trunc(i):0))}
export function keyAction(key){if(["ArrowRight","ArrowDown","PageDown"," ","Enter"].includes(key))return "next";if(["ArrowLeft","ArrowUp","PageUp","Backspace"].includes(key))return "prev";if(key==="Home")return "first";if(key==="End")return "last";if(key.toLowerCase()==="b"||key===".")return "black";if(key.toLowerCase()==="f")return "fullscreen";return null}
