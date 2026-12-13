export const SLIDE_COUNT = 54;
export function orderedSlides(files) {
  const entries = Array.from(files, file => {
    const match = /(?:^|[^0-9])(\d+)\.(png|jpe?g)$/i.exec(file.name);
    if (!match || !/^image\/(png|jpeg)$/.test(file.type)) throw new Error("Choose numbered PNG or JPEG slide exports only.");
    return { number: Number(match[1]), file };
  }).sort((a,b)=>a.number-b.number);
  if (entries.length !== SLIDE_COUNT || entries.some((e,i)=>e.number!==i+1)) throw new Error("Select all 54 slides, numbered 1 through 54, with no duplicates or gaps.");
  return entries.map(e=>e.file);
}
export function validDimensions(width,height) {
  return width>=1280 && height>=720 && Math.abs(width/height-16/9)<0.015;
}
function openDatabase() {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open("ad26-original-slides",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("decks");
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(new Error("Close other slideshow windows and retry."));
  });
}
async function transaction(mode,run) {
  const db=await openDatabase();
  try {
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction("decks",mode);
      const req=run(tx.objectStore("decks"));
      tx.oncomplete=()=>resolve(req.result);
      tx.onerror=()=>reject(tx.error||req.error);
      tx.onabort=()=>reject(tx.error||new Error("Storage operation aborted."));
    });
  } finally { db.close(); }
}
const key="spiritual-growth-2026";
export const readSlides=()=>transaction("readonly",s=>s.get(key));
export const saveSlides=files=>transaction("readwrite",s=>s.put(files,key));
