// Keep item progress in the existing room reveal history, without a database migration.
// Reserved entries are never exposed as cue IDs. One entry per cue stores the
// current item and the highest item shared, so the audience archive stays spoiler-free.
export const itemCount=c=>Math.max(1,c?.items?.length||0);
export const itemIndex=(c,i)=>Number.isInteger(i)&&i>=0&&i<itemCount(c)?i:0;
const prefix='@item:';
export function itemHistory(revealed,cues){
 const progress={};
 for(const entry of revealed||[]){
  if(!entry.startsWith(prefix))continue;
  const [,id,current,max]=entry.split(':');
  const c=Object.hasOwn(cues,id)?cues[id]:null;
  if(c&&itemCount(c)>1)progress[id]={index:itemIndex(c,Number(current)),max:itemIndex(c,Number(max))};
 }
 return progress;
}
export function recordItem(revealed,c,index,cues){
 if(itemCount(c)<2)return revealed;
 const max=Math.max(index,itemHistory(revealed,cues)[c.id]?.max||0);
 return [...revealed.filter(x=>!x.startsWith(prefix+c.id+':')),prefix+c.id+':'+index+':'+max];
}
export function visibleText(c,index=0){
 if(itemCount(c)<2)return c?.text||'';
 const [label,value]=c.items[itemIndex(c,index)];
 return [label,value].filter(Boolean).join('\n');
}
export function sharedText(c,max=0){
 if(itemCount(c)<2)return c?.text||'';
 return c.items.slice(0,itemIndex(c,max)+1).map(x=>x.filter(Boolean).join('\n')).join('\n\n');
}
