// Probe packaged artwork without blocking the initial slide or overwriting local imports.
export function probeArtwork(entries,onReady){
 const available=new Set();
 const tasks=Object.entries(entries).map(([key,url])=>new Promise(resolve=>{
  const img=new Image();let settled=false;
  const done=ok=>{if(settled)return;settled=true;clearTimeout(timer);if(ok)available.add(key);resolve();};
  const timer=setTimeout(()=>done(false),7000);
  img.onload=()=>done(true);img.onerror=()=>done(false);img.src=url;
 }));
 Promise.all(tasks).then(()=>onReady(available));
}
