// Remote-only zoom control. Native accessibility zoom remains available.
export function installRemoteZoomLock(doc,{initial=true,onChange=()=>{}}={}){
 const viewport=doc.querySelector('meta[name="viewport"]');
 const original=viewport?.getAttribute('content')||'width=device-width,initial-scale=1,viewport-fit=cover';
 const limited=original.split(',').filter(x=>!/^\s*(?:maximum-scale|minimum-scale|user-scalable)=/i.test(x)).join(',')+',maximum-scale=1,minimum-scale=1,user-scalable=no';
 let locked=null;
 const prevent=e=>{if(e.cancelable)e.preventDefault()};
 const preventPinch=e=>{if(e.touches?.length>1)prevent(e)};
 const options={capture:true,passive:false};
 const handlers=[['gesturestart',prevent],['gesturechange',prevent],['touchstart',preventPinch],['touchmove',preventPinch]];
 function set(value){
  const next=value!==false;
  if(next===locked)return;
  locked=next;
  viewport?.setAttribute('content',locked?limited:original);
  doc.body.classList.toggle('remote-zoom-locked',locked);
  for(const [event,fn] of handlers){
   if(locked)doc.addEventListener(event,fn,options);
   else doc.removeEventListener(event,fn,options);
  }
  onChange(locked);
 }
 set(initial);
 return {get locked(){return locked},set,toggle:()=>set(!locked)};
}
