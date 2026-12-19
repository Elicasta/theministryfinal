import {createHash,timingSafeEqual,randomUUID} from 'node:crypto';
const content=()=>import('../ad26/relationships-interactive-content.mjs');
const ROOM='relationships-adult-2026';
const tables={state:'ad26_relationships_participation',attendees:'ad26_relationships_attendees',questions:'ad26_relationships_questions',mic:'ad26_relationships_mic_requests',votes:'ad26_relationships_votes',cast:'rpc/ad26_relationships_cast_vote'};
const fail=(status,message)=>Object.assign(new Error(message),{status});
const hash=s=>createHash('sha256').update(s).digest('hex');
const eq=s=>'eq.'+s, token=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s), uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s);
const clean=(s,max)=>typeof s==='string'?s.trim().slice(0,max):'';

export function restStore(env=process.env,fetcher=fetch){return async (table,method='GET',filters={},body,prefer='return=representation')=>{
 const key=env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY,url=env.SUPABASE_URL;
 if(!key||!url)throw fail(503,'Adult seminar storage is unavailable.');
 const r=await fetcher(url.replace(/\/$/,'')+'/rest/v1/'+tables[table]+'?'+new URLSearchParams(filters),{method,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:prefer},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(6000)});
 if(!r.ok)throw fail(r.status===409?409:503,r.status===409?'Already submitted.':'Adult seminar storage unavailable. Try again.');
 return await r.json();
};}
export function makeHandler(db=restStore(),env=process.env){
 const read=async()=>{const [s]=await db('state','GET',{id:eq(ROOM),limit:'1'});if(!s)throw fail(503,'Adult room has not been installed.');return s;};
 const host=b=>{const keys=[env.AD26_RELATIONSHIPS_HOST_KEY,env.AD26_RELATIONSHIPS_HOST_RECOVERY_KEY].filter(token);if(!keys.length)throw fail(503,'Host access is not configured.');if(!token(b.host))throw fail(403,'Open Eli’s private host link.');const presented=Buffer.from(hash(b.host));const valid=keys.map(key=>timingSafeEqual(Buffer.from(hash(key)),presented)).some(Boolean);if(!valid)throw fail(403,'Open Eli’s private host link.');};
 const attendee=async b=>{if(!token(b.token))throw fail(401,'Check in first.');const [a]=await db('attendees','GET',{token_hash:eq(hash(b.token)),limit:'1'});if(!a)throw fail(401,'Check in first.');return a;};
 const counts=async s=>{if(!s.round)return null;const rows=await db('votes','GET',{round:eq(s.round),select:'choice',limit:'10000'});return {agree:rows.filter(v=>v.choice==='agree').length,disagree:rows.filter(v=>v.choice==='disagree').length};};
 const snapshot=async(s,isHost=false)=>({revision:s.revision,mode:s.mode,poll:s.poll_id,round:s.round,pollOpen:s.poll_open,reveal:s.reveal,discussion:s.discussion_id,question:s.display_question,micOpen:s.mic_open,micName:s.mic_name,counts:isHost||s.reveal?await counts(s):null,...(isHost?{solo:s.solo===true}:{})});
 const update=async(s,patch)=>{const changed=await db('state','PATCH',{id:eq(ROOM),revision:eq(s.revision)},{...patch,revision:s.revision+1,updated_at:new Date().toISOString()});if(!changed.length)throw fail(409,'The live activity changed. Review and tap again.');return changed[0];};
 const clear={mode:'lesson',poll_id:null,round:null,poll_open:false,reveal:false,discussion_id:null,display_question:null,mic_open:false,mic_name:null};
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store, max-age=0');
  if(req.method!=='POST')return res.status(405).json({error:'POST required'});
  try{
   const {bySection,choices}=await content();const section=s=>typeof s==='string'&&Object.hasOwn(bySection,s);
   const b=typeof req.body==='string'?JSON.parse(req.body):req.body;if(!b||typeof b!=='object'||JSON.stringify(b).length>12000)throw fail(400,'Invalid request.');
   if(b.action==='state')return res.json({ok:true,state:await snapshot(await read())});
   if(b.action==='hostState'){host(b);const s=await read();const [attendees,questions,mic]=await Promise.all([db('attendees','GET',{select:'name',order:'name.asc',limit:'1000'}),db('questions','GET',{select:'id,body,author_name,status,created_at',status:'eq.pending',order:'created_at.asc',limit:'300'}),db('mic','GET',{select:'id,name,topic,status,created_at',status:'in.(pending,called)',order:'created_at.asc',limit:'200'})]);return res.json({ok:true,state:await snapshot(s,true),attendees:attendees.map(a=>a.name),questions,mic});}
   if(b.action==='join'){const name=clean(b.name,80);if(!token(b.token)||!name)throw fail(400,'Enter your name.');await db('attendees','POST',{}, {token_hash:hash(b.token),name},'resolution=ignore-duplicates,return=representation');const a=await attendee(b);return res.json({ok:true,name:a.name});}
   if(b.action==='me'){const a=await attendee(b),s=await read();const v=s.round?await db('votes','GET',{round:eq(s.round),voter:eq(a.token_hash),select:'choice',limit:'1'}):[];const q=await db('mic','GET',{attendee_hash:eq(a.token_hash),status:'in.(pending,called)',select:'status',limit:'1'});return res.json({ok:true,name:a.name,vote:v[0]?.choice??null,mic:q[0]?.status??null});}
   if(b.action==='vote'){const a=await attendee(b);if(!section(b.poll)||!uuid(b.round)||!choices.includes(b.choice))throw fail(400,'Invalid vote.');const ok=await db('cast','POST',{}, {p_round:b.round,p_poll:b.poll,p_voter:a.token_hash,p_choice:b.choice});if(ok!==true)throw fail(409,'This poll has closed or changed.');return res.json({ok:true});}
   if(b.action==='question'){const a=await attendee(b),body=clean(b.text,600);if(!body||!uuid(b.id)||typeof b.anonymous!=='boolean')throw fail(400,'Enter a question.');await db('questions','POST',{}, {id:b.id,body,author_name:b.anonymous?null:a.name},'resolution=ignore-duplicates,return=representation');return res.json({ok:true});}
   if(b.action==='micRequest'){const a=await attendee(b),s=await read();if(s.mode!=='mic'||!s.mic_open)throw fail(409,'Hot mic is currently closed.');if(!uuid(b.id))throw fail(400,'Invalid request.');try{await db('mic','POST',{}, {id:b.id,attendee_hash:a.token_hash,name:a.name,topic:clean(b.topic,180)},'resolution=ignore-duplicates,return=representation');}catch(e){if(e.status!==409)throw e;}return res.json({ok:true});}
   if(b.action==='moderate'){host(b);if(!uuid(b.id)||!['questions','mic'].includes(b.queue)||!['answered','dismissed'].includes(b.status))throw fail(400,'Invalid moderation action.');const s=await read();const [item]=await db(b.queue,'GET',{id:eq(b.id),limit:'1'});if(!item)throw fail(404,'Item not found.');let changed=s;if(b.queue==='questions'&&s.display_question?.id===b.id)changed=await update(s,clear);else if(b.queue==='mic'&&item.status==='called'&&s.mode==='mic')changed=await update(s,{mic_name:null});await db(b.queue,'PATCH',{id:eq(b.id)},{status:b.status});return res.json({ok:true,state:await snapshot(changed,true)});}
   if(b.action==='take'){host(b);const s=await read();if(b.revision!==s.revision)throw fail(409,'The live activity changed. Review and tap again.');let patch;
    if(b.kind==='solo'&&typeof b.enabled==='boolean')patch={solo:b.enabled};
    else if(b.kind==='lesson')patch=clear;
    else if(b.kind==='join')patch={...clear,mode:'join'};
    else if(b.kind==='poll'&&section(b.section))patch={...clear,mode:'poll',poll_id:b.section,round:randomUUID(),poll_open:true};
    else if(b.kind==='closePoll'&&s.mode==='poll'&&s.round)patch={poll_open:false,reveal:true};
    else if(b.kind==='discussion'&&section(b.section))patch={...clear,mode:'discussion',discussion_id:b.section};
    else if(b.kind==='mic')patch={...clear,mode:'mic',mic_open:true};
    else if(b.kind==='closeMic'&&s.mode==='mic')patch={mic_open:false,mic_name:null};
    else if(b.kind==='callMic'&&s.mode==='mic'&&uuid(b.id)){const [m]=await db('mic','GET',{id:eq(b.id),status:'eq.pending',limit:'1'});if(!m||s.mic_name)throw fail(409,'Finish the current speaker before calling the next.');const updated=await update(s,{mic_name:m.name});await db('mic','PATCH',{id:eq(b.id),status:'eq.pending'},{status:'called'});return res.json({ok:true,state:await snapshot(updated,true)});}
    else if(b.kind==='showQuestion'&&uuid(b.id)){const [q]=await db('questions','GET',{id:eq(b.id),status:'eq.pending',limit:'1'});if(!q)throw fail(409,'Question no longer pending.');patch={...clear,mode:'question',display_question:{id:q.id,body:q.body,name:b.anonymous===true?null:q.author_name}};}
    else throw fail(400,'Invalid activity.');
    // Calling a speaker is explicit; end any called queue item when leaving hot mic.
    const changed=await update(s,patch);if(s.mode==='mic'&&(changed.mode!=='mic'||!changed.mic_name&&s.mic_name))await db('mic','PATCH',{status:'eq.called'},{status:'answered'});return res.json({ok:true,state:await snapshot(changed,true)});
   }
   throw fail(400,'Unknown action.');
  }catch(e){return res.status(e.status||503).json({error:e.status?e.message:'Adult seminar is temporarily unavailable.'});}
 };
}
export default makeHandler();
