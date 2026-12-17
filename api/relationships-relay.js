import {createHash,createHmac} from 'node:crypto';
const roles=['floor','audience','nigel'];
const sections=['opening','foundation','honesty','trust','love','influence','mindset','deficiencies','wrong','communication','consistency','clarity','interaction','closing'];
const token=t=>typeof t==='string'&&/^[a-f0-9]{32}$/.test(t);
const hash=t=>createHash('sha256').update(t).digest('hex');
const revision=n=>Number.isSafeInteger(n)&&n>=0;
const jsonSize=x=>JSON.stringify(x??null).length;
function cue(x,role){if(!x||typeof x!=='object')return false;const kinds=['welcome','black','key','scripture','question','reading'];if(role==='floor')kinds.push('nigel','free','p');if(role==='audience')kinds.push('graphic');if(!kinds.includes(x.kind))return false;if(x.kind==='free')return typeof x.title==='string'&&x.title.length<=160&&typeof x.text==='string'&&x.text.length<=500;if(['welcome','black'].includes(x.kind))return true;return typeof x.id==='string'&&/^[a-z]+-\d{1,3}$/.test(x.id)&&(x.kind!=='reading'||Number.isInteger(x.page)&&x.page>=0&&x.page<5)&&(x.kind!=='p'||Number.isInteger(x.page)&&x.page>=0&&x.page<32)&&(x.kind!=='graphic'||Number.isInteger(x.page)&&(x.page===0||x.page===1));}
function progress(x){return x&&sections.includes(x.section)&&(!x.cue||typeof x.cue==='string'&&/^[a-z]+-\d{1,3}$/.test(x.cue))&&(!x.invitation||typeof x.invitation==='string'&&/^[a-z]+-\d{1,3}$/.test(x.invitation));}
const timer=x=>x&&Number.isFinite(x.elapsed)&&x.elapsed>=0&&(x.start===null||Number.isFinite(x.start));
const fail=(status,error)=>Object.assign(new Error(error),{status});
const dbPath='ad26_relationships_relay';
export function makeHandler(fetcher=fetch,env=process.env){
 async function db(method,filters={},body){
  if(!env.SUPABASE_URL||!env.SUPABASE_SERVICE_ROLE_KEY)throw fail(503,'Relay is not configured');
  const q=new URLSearchParams(filters);
  const r=await fetcher(env.SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/'+dbPath+(q.size?'?'+q:''),{method,headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY,'Content-Type':'application/json',Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(7000)});
  if(!r.ok){if(r.status===409)throw fail(409,'Pairing conflict');throw fail(503,'Relay storage unavailable');}
  return await r.json();
 }
 const row=async (filters,select)=>{const data=await db('GET',{...filters,select,limit:'1'});return data[0]||null};
 const ownerFilter=b=>{if(!token(b.owner))throw fail(400,'Invalid controller pairing');return {owner_hash:'eq.'+hash(b.owner)}};
 const roleFilter=b=>{if(!roles.includes(b.role)||!token(b.token))throw fail(400,'Invalid receiver pairing');return {[b.role+'_hash']:'eq.'+hash(b.token)}};
 const required=r=>{if(!r)throw fail(404,'Pairing not registered. Open Eli’s manuscript first.');return r};
 // Fixed event room, using the existing private relay table. Credentials stay server-side.
 const fixedRoom='ad26-relationships';
 function roomCredentials(){
  if(!env.SUPABASE_SERVICE_ROLE_KEY)throw fail(503,'Relay is not configured');
  const secret=role=>createHmac('sha256',env.SUPABASE_SERVICE_ROLE_KEY).update(fixedRoom+':'+role).digest('hex').slice(0,32);
  return {owner:secret('owner'),pair:Object.fromEntries(roles.map(role=>[role,secret(role)]))};
 }
 async function ensureRoom(credentials){
  const of=ownerFilter(credentials),select='owner_hash,floor_hash,audience_hash,nigel_hash,revision,floor,audience,nigel,timer';
  const values={owner_hash:hash(credentials.owner),...Object.fromEntries(roles.map(v=>[v+'_hash',hash(credentials.pair[v])]))};
  let found=await row(of,select);
  if(!found){try{await db('POST',{},values)}catch(e){if(e.status!==409)throw e}found=required(await row(of,select));}
  if(!roles.every(v=>found[v+'_hash']===values[v+'_hash']))throw fail(409,'Event room does not match');
  return found;
 }
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store, max-age=0');
  if(req.method!=='POST')return res.status(405).json({error:'POST required'});
  try{
   let b=typeof req.body==='string'?JSON.parse(req.body):req.body;
   if(!b||jsonSize(b)>16000)throw fail(400,'Invalid request');
   const now=new Date().toISOString();
   const fixed=b.room===fixedRoom;
   if(b.room!==undefined&&!fixed)throw fail(400,'Unknown event room');
   if(fixed){
    const credentials=roomCredentials();
    if(['poll','request'].includes(b.action)){
     if(!roles.includes(b.role))throw fail(400,'Invalid receiver');
     b={...b,token:credentials.pair[b.role]};
    }else if(['init','status','publish','respond','takeAudience'].includes(b.action)){
     b={...b,...credentials};if(b.action==='init'){const found=await ensureRoom(credentials);return res.json({ok:true,revision:found.revision,floor:found.floor,audience:found.audience,nigel:found.nigel,timer:found.timer});}
    }else throw fail(400,'Unsupported event action');
   }
   if(b.action==='takeAudience'){
    if(!fixed||!cue(b.display,'audience')||!revision(b.expectedRevision))throw fail(400,'Invalid audience cue');
    const of=ownerFilter(b),current=required(await row(of,'revision,audience'));
    if(JSON.stringify(current.audience)===JSON.stringify(b.display))return res.json({ok:true,revision:current.revision});
    if(current.revision!==b.expectedRevision)throw fail(409,'Live cue changed; try again');
    const next=Math.max(Date.now(),current.revision+1);
    const changed=await db('PATCH',{...of,revision:'eq.'+current.revision},{revision:next,audience:b.display,updated_at:now});
    if(!changed.length)throw fail(409,'Live cue changed; try again');
    return res.json({ok:true,revision:next});
   }
   if(b.action==='init'){
    const of=ownerFilter(b);
    if(!roles.every(v=>token(b.pair?.[v]))||new Set([b.owner,...roles.map(v=>b.pair[v])]).size!==4)throw fail(400,'Invalid display pairings');
    const values={owner_hash:hash(b.owner),...Object.fromEntries(roles.map(v=>[v+'_hash',hash(b.pair[v])]))};
    let found=await row(of,'owner_hash,floor_hash,audience_hash,nigel_hash,revision,floor,audience,nigel,timer');
    if(!found){try{await db('POST',{},values)}catch(e){if(e.status!==409)throw e}found=required(await row(of,'owner_hash,floor_hash,audience_hash,nigel_hash,revision,floor,audience,nigel,timer'));}
    if(!roles.every(v=>found[v+'_hash']===values[v+'_hash']))throw fail(409,'Controller pairing does not match');
    return res.json({ok:true,revision:found.revision,floor:found.floor,audience:found.audience,nigel:found.nigel,timer:found.timer});
   }
   if(b.action==='publish'){
    const of=ownerFilter(b),s=b.state;
    if(!s||!revision(s.revision)||!cue(s.floor,'floor')||!cue(s.audience,'audience')||!progress(s.nigel)||!timer(s.timer))throw fail(400,'Invalid cue');
    const changed=await db('PATCH',{...of,revision:'lt.'+s.revision},{revision:s.revision,floor:s.floor,audience:s.audience,nigel:s.nigel,timer:s.timer,updated_at:now});
    if(!changed.length){const existing=required(await row(of,'revision'));if(existing.revision>s.revision)throw fail(409,'Newer controller cue already exists');}
    return res.json({ok:true,revision:s.revision});
   }
   if(b.action==='status'){
    const r=required(await row(ownerFilter(b),'revision,floor,audience,nigel,timer,floor_ack,floor_seen,audience_ack,audience_seen,nigel_ack,nigel_seen,request'));
    return res.json({ok:true,revision:r.revision,...(fixed?{floor:r.floor,audience:r.audience,nigel:r.nigel,timer:r.timer}:{}),receivers:Object.fromEntries(roles.map(v=>[v,{revision:r[v+'_ack'],seen:r[v+'_seen']}])),request:r.request});
   }
   if(b.action==='poll'){
    const rf=roleFilter(b),v=b.role;
    const select='revision,'+v+(v==='floor'?',timer':v==='nigel'?',request':'');let found=await row(rf,select);if(!found&&fixed){await ensureRoom(roomCredentials());found=await row(rf,select);}const r=required(found);
    if(revision(b.ack)&&b.ack<=r.revision){await db('PATCH',{...rf,[v+'_ack']:'lte.'+b.ack},{[v+'_ack']:b.ack,[v+'_seen']:now});}
    return res.json({ok:true,revision:r.revision,display:r[v],...(v==='floor'?{timer:r.timer}:v==='nigel'?{request:r.request}:{})});
   }
   if(b.action==='request'){
    if(b.role!=='nigel'||!token(b.id)||!sections.includes(b.section))throw fail(400,'Invalid interjection request');
    const rf=roleFilter(b);let found=await row(rf,'request');if(!found&&fixed){await ensureRoom(roomCredentials());found=await row(rf,'request');}const r=required(found);
    if(r.request?.id===b.id)return res.json({ok:true,request:r.request});
    if(r.request?.status==='pending')return res.json({ok:true,request:r.request});
    const request={id:b.id,section:b.section,status:'pending',at:now};
    await db('PATCH',{...rf,...(r.request?{'request->>id':'eq.'+r.request.id}:{request:'is.null'})},{request});
    const latest=required(await row(rf,'request'));
    return res.json({ok:true,request:latest.request});
   }
   if(b.action==='respond'){
    if(!token(b.id)||!['accepted','dismissed'].includes(b.response))throw fail(400,'Invalid response');
    const of=ownerFilter(b),r=required(await row(of,'request'));
    if(r.request?.id!==b.id||r.request.status!=='pending')throw fail(409,'Request already resolved');
    const request={...r.request,status:b.response,resolvedAt:now};
    const changed=await db('PATCH',{...of,'request->>id':'eq.'+b.id,'request->>status':'eq.pending'},{request});
    if(!changed.length)throw fail(409,'Request already resolved');
    return res.json({ok:true,request});
   }
   throw fail(400,'Unsupported action');
  }catch(e){return res.status(e.status||503).json({error:e.status?e.message:'Relay unavailable; retrying'});}
 };
}
export default makeHandler();
