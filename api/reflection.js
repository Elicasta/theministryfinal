import {createHmac,createHash,timingSafeEqual} from 'node:crypto';
const content=import('../reflection/content.mjs');
const fail=(status,message)=>Object.assign(new Error(message),{status});
const hash=s=>createHash('sha256').update(s).digest('hex');
export function makeHandler(env=process.env,fetcher=fetch){
 const key=env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY;
 const secret=env.REFLECTION_HOST_CODE||env.FRONTIER_HOST_CODE;
 const ids=()=>Object.fromEntries(['owner','floor','audience','nigel'].map(role=>[role+'_hash',hash(createHmac('sha256',key).update('before-we-begin-again-2026:'+role).digest('hex'))]));
 async function db(method,filters,body){
  if(!key||!env.SUPABASE_URL)throw fail(503,'Reflection sync unavailable');
  const response=await fetcher(env.SUPABASE_URL.replace(/\/$/,'')+'/rest/v1/ad26_relationships_relay?'+new URLSearchParams(filters),{method,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(6000)});
  if(!response.ok)throw fail(response.status===409?409:503,'Reflection sync unavailable');
  return response.json();
 }
 const filter=()=>({owner_hash:'eq.'+ids().owner_hash});
 const read=async()=>{if(!key||!env.SUPABASE_URL)throw fail(503,'Reflection sync unavailable');return (await db('GET',{...filter(),select:'revision,floor',limit:'1'}))[0]};
 const snapshot=(row,{initial,validSlide})=>row&&validSlide(row.floor?.slide)?{slide:row.floor.slide,deadline:Number.isSafeInteger(row.floor.deadline)?row.floor.deadline:null,revision:row.revision}: {...initial,revision:row?.revision??0};
 return async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(!['GET','POST'].includes(req.method))return res.status(405).json({error:'GET or POST required'});
  try{
   const model=await content; const {transition}=model;
   const b=req.method==='GET'?{action:'state'}:typeof req.body==='string'?JSON.parse(req.body):req.body;
   if(!b||JSON.stringify(b).length>1500)throw fail(400,'Invalid request');
   if(b.action==='state')return res.json({state:snapshot(await read(),model),serverTime:Date.now()});
   if(!secret||typeof b.code!=='string'||!timingSafeEqual(Buffer.from(hash(secret)),Buffer.from(hash(b.code))))throw fail(403,'Incorrect host code');
   if(b.action==='unlock')return res.json({state:snapshot(await read(),model),serverTime:Date.now()});
   if(b.action!=='take')throw fail(400,'Invalid action');
   let row=await read();const current=snapshot(row,model);
   if(b.revision!==current.revision)throw fail(409,'Live slide changed. Try again.');
   let next;try{next=transition(current,b)}catch{throw fail(400,'Invalid slide or timer')}
   const revision=current.revision+1;
   const values={revision,floor:{kind:'reflection',...next},updated_at:new Date().toISOString()};
   if(!row){await db('POST',{}, {...ids(),...values});}
   else if(!(await db('PATCH',{...filter(),revision:'eq.'+current.revision},values)).length)throw fail(409,'Live slide changed. Try again.');
   return res.json({state:{...next,revision},serverTime:Date.now()});
  }catch(e){return res.status(e.status||503).json({error:e.status?e.message:'Reflection sync unavailable'});}
 };
}
export default makeHandler();
