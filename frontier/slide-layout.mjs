import {allBanks as banks,cues,sessionForCue} from './content.mjs';
import {itemCount,itemIndex} from './item-reveal.mjs';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const items=(c,cls)=>'<div class="'+cls+'">'+(c.items||[]).map(([label,value],i)=>'<article><span class="slide-tag">'+(c.kind==='steps'?String(i+1).padStart(2,'0'):'')+'</span><h2>'+e(label)+'</h2><p>'+e(value)+'</p></article>').join('')+'</div>';
export function slideMarkup(c,index=0){
 const b=banks.find(x=>x.id===c.bank);
 const session=sessionForCue(c.id);
 const kicker=c.kind==='scripture'?'KING JAMES VERSION':b?b.title.toUpperCase():'APOSTOLIC DAY 2026 · YOUTH 17+';
 const top='<div class="slide-kicker">'+e(kicker)+'</div>';
 const title='<h1>'+e(c.title)+'</h1>';
 const body=(text=c.summary??c.text)=>text?'<p class="slide-lead">'+e(text)+'</p>':'';
 const footer='<div class="slide-footer"><span>THE GREAT FRONTIER</span><span>'+e((session.id!=='1'?'SESSION '+session.roman+' · ':'')+(b?.title||'UNCHARTED TERRITORY · UNWAVERING FAITH'))+'</span></div>';
 if(c.kind!=='poll'&&itemCount(c)>1){
  const i=itemIndex(c,index),[label,value]=c.items[i];
  return top+title+body(c.summary||'')+'<div class="item-focus"><article><span class="slide-tag">ITEM '+(i+1)+' / '+itemCount(c)+'</span><h2>'+e(label)+'</h2><p>'+e(value)+'</p></article></div>'+footer;
 }
 if(c.kind==='poll')return top+title+items({...c,items:(c.options||[]).map((x,i)=>[String.fromCharCode(65+i),x])},'concept-grid')+footer;
 if(c.kind==='cover')return '<div class="cover-copy">'+top+title+body()+'</div><div class="cover-join"><div id="display-qr" class="qrcode"></div><strong>Scan to join</strong><span>Notes · questions · polls</span></div>'+footer;
 if(c.kind==='chapter')return '<div class="chapter-index">0'+c.number+'<span>/ 06</span></div>'+top+title+'<p class="chapter-question">'+e(c.question)+'</p>'+body()+footer;
 if(c.kind==='scripture')return top+'<div class="scripture-rule"></div><blockquote class="scripture-text">'+e(c.text)+'</blockquote><div class="scripture-reference">'+e(c.title)+' <small>KJV</small></div>'+footer;
 if(c.kind==='statement'||c.kind==='discussion'||c.kind==='prayer')return top+title+body()+footer;
 if(c.kind==='comparison')return top+title+items(c,'compare-columns')+footer;
 if(c.kind==='steps'||c.kind==='roadmap')return top+title+body()+items(c,'route-grid')+footer;
 if(c.kind==='scenario'||c.kind==='reflection'||c.kind==='cards')return top+title+body()+items(c,'concept-grid')+footer;
 if(c.kind==='activity')return top+'<div class="activity-label">GROUP ACTIVITY</div>'+title+body()+footer;
 return top+title+body()+(c.ref?'<span class="reference-chip">'+e(c.ref)+' · KJV</span>':'')+footer;
}
export function sceneFor(c,bank){return c.scene||cues[bank]?.scene||'trail'}
