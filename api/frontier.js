import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
// Vercel bundles root API .js as CommonJS; load the shared ESM data asynchronously.
const content=import('../frontier/content.mjs');
const reveal=import('../frontier/item-reveal.mjs');
let itemCount,itemHistory,recordItem;
let banks,cues,polls,getSession,sessionForBank,sessionForCue,sessionForPoll;
const room='frontier-2026';
const tables={state:'ad26_frontier_state',attendees:'ad26_frontier_attendees',questions:'ad26_frontier_questions',votes:'ad26_frontier_votes'};
const fail=(status,message)=>Object.assign(new Error(message),{status});
const hash=s=>createHash('sha256').update(s).digest('hex');
const token=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s);
const clean=(s,max)=>typeof s==='string'?s.trim().slice(0,max):'';
const validBank=s=>banks.some(b=>b.id===s);
const eq=s=>'eq.'+s;
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
export function restStore(env=process.env,fetcher=fetch){
 const key=env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY;
 const url=env.SUPABASE_URL;
 return async (table,method='GET',filters={},body,prefer='return=representation')=>{
  if(!key||!url)throw fail(503,'Frontier storage is not configured.');
  const q=new URLSearchParams(filters);
  const r=await fetcher(url.replace(/\/$/,'')+'/rest/v1/'+tables[table]+'?'+q,{method,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:prefer},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(6000)});
  if(!r.ok)throw fail(r.status===409?409:503,r.status===409?'Already saved.':'Frontier storage unavailable. Try again.');
  return await r.json();
 };
}
export function makeHandler(db=restStore(),env=process.env){
 const read=async()=>{const [s]=await db('state','GET',{id:eq(room),limit:'1'});if(!s)throw fail(503,'Frontier room is not installed yet.');return s};
 const attendee=async b=>{if(!token(b.token))throw fail(401,'Join the youth room first.');const [a]=await db('attendees','GET',{token_hash:eq(hash(b.token)),limit:'1'});if(!a)throw fail(401,'Join the youth room first.');return a};
 const host=b=>{const secret=env.FRONTIER_HOST_CODE;if(!secret)throw fail(503,'Host access has not been configured.');if(typeof b.hostCode!=='string'||!timingSafeEqual(Buffer.from(hash(secret)),Buffer.from(hash(b.hostCode))))throw fail(403,'Incorrect host code.')};
 const counts=async s=>{if(!s.poll)return [];const rows=await db('votes','GET',{poll:eq(s.poll),select:'option'});const a=polls[s.poll].options.map(()=>0);for(const row of rows)if(Number.isInteger(row.option)&&row.option>=0&&row.option<a.length)a[row.option]++;return a};
 const snapshot=async(s,isHost=false)=>({revision:s.revision,session:sessionForBank(s.bank).id,cue:s.cue,bank:s.bank,revealed:s.revealed.filter(id=>own(cues,id)),itemIndex:itemHistory(s.revealed,cues)[s.cue]?.index||0,itemProgress:Object.fromEntries(Object.entries(itemHistory(s.revealed,cues)).map(([id,p])=>[id,p.max])),poll:s.poll,pollOpen:s.poll_open,pollReveal:s.poll_reveal,gameCode:s.game_code,timerUntil:s.timer_until,question:s.display_question??null,serverTime:Date.now(),counts:isHost||s.poll_reveal?await counts(s):null});
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store, max-age=0');
  if(req.method!=='POST')return res.status(405).json({error:'POST required'});
  try{
   ({allBanks:banks,cues,polls,getSession,sessionForBank,sessionForCue,sessionForPoll}=await content);
   ({itemCount,itemHistory,recordItem}=await reveal);
   const b=typeof req.body==='string'?JSON.parse(req.body):req.body;
   if(!b||typeof b!=='object'||JSON.stringify(b).length>24000)throw fail(400,'Invalid request.');
   if(b.action==='state')return res.json({ok:true,state:await snapshot(await read())});
   if(b.action==='hostState'){
    host(b);const s=await read();
    const questions=await db('questions','GET',{select:'id,body,status,created_at,author_name',order:'created_at.asc',limit:'500'});
    const attendees=await db('attendees','GET',{select:'name',order:'name.asc',limit:'1000'});
    const participants=attendees.map(a=>a.name).filter(n=>typeof n==='string'&&n.trim()).sort((a,b)=>a.localeCompare(b));
    return res.json({ok:true,state:await snapshot(s,true),questions,attendance:attendees.length,participants});
   }
   if(b.action==='pollHistory'){
    host(b);const session=getSession(b.session);if(!session)throw fail(400,'Invalid session.');
    const ids=Object.keys(polls).filter(id=>sessionForPoll(id).id===session.id);
    const rows=await db('votes','GET',{poll:'in.('+ids.join(',')+')',select:'poll,option',limit:'10000'});
    const results=Object.fromEntries(ids.map(id=>[id,polls[id].options.map(()=>0)]));
    for(const row of rows)if(own(results,row.poll)&&Number.isInteger(row.option)&&row.option>=0&&row.option<results[row.poll].length)results[row.poll][row.option]++;
    return res.json({ok:true,results});
   }
   if(b.action==='join'){
    const name=clean(b.name,80),email=clean(b.email,254).toLowerCase();
    if(!token(b.token)||!name||!/^\S+@\S+\.\S+$/.test(email))throw fail(400,'Enter your name and a valid email.');
    const key=env.SUPABASE_SERVICE_ROLE_KEY||env.SUPABASE_SECRET_KEY;if(!key)throw fail(503,'Check-in is not configured.');
    const tokenHash=hash(b.token),emailHash=createHmac('sha256',key).update('frontier:'+email).digest('hex');
    const existing=await db('attendees','GET',{token_hash:eq(tokenHash),limit:'1'});
    if(existing.length&&existing[0].email_hash!==emailHash)throw fail(409,'This device session belongs to another email. Sign out first.');
    if(!existing.length)await db('attendees','POST',{}, {token_hash:tokenHash,email_hash:emailHash,name},'resolution=ignore-duplicates,return=representation');
    const a=await attendee(b);
    return res.json({ok:true,name:a.name,notes:a.notes});
   }
   if(b.action==='me'){const a=await attendee(b);const s=await read();const votes=s.poll?await db('votes','GET',{poll:eq(s.poll),voter:eq(a.token_hash),select:'option'}):[];return res.json({ok:true,name:a.name,notes:a.notes,vote:votes[0]?.option??null});}
   if(b.action==='notes'){
    const a=await attendee(b);if(!validBank(b.bank)||typeof b.text!=='string'||b.text.length>3000)throw fail(400,'Invalid note.');
    const notes={...a.notes,[b.bank]:b.text};
    await db('attendees','PATCH',{token_hash:eq(a.token_hash)},{notes,last_seen:new Date().toISOString()});
    return res.json({ok:true});
   }
   if(b.action==='question'){
    const a=await attendee(b);const body=clean(b.text,1000);
    if(!body||!uuid(b.id)||(b.anonymous!==undefined&&typeof b.anonymous!=='boolean'))throw fail(400,'Enter a question.');
    // Only an explicit opt-in stores the checked-in display name. No attendee ID, email or token.
    await db('questions','POST',{}, {id:b.id,body,author_name:b.anonymous===false?a.name:null},'resolution=ignore-duplicates,return=representation');
    return res.json({ok:true});
   }
   if(b.action==='vote'){
    const a=await attendee(b),s=await read();if(!s.poll_open||b.poll!==s.poll||!own(polls,b.poll)||!Number.isInteger(b.option)||b.option<0||b.option>=polls[b.poll].options.length)throw fail(409,'This poll is closed or changed.');
    await db('votes','POST',{}, {poll:b.poll,voter:a.token_hash,option:b.option},'resolution=merge-duplicates,return=representation');
    return res.json({ok:true});
   }
   if(b.action==='moderate'){
    host(b);if(!uuid(b.id)||!['answered','dismissed','pending'].includes(b.status))throw fail(400,'Invalid moderation action.');
    await db('questions','PATCH',{id:eq(b.id)},{status:b.status});
    if(b.status!=='pending'){const s=await read();if(s.display_question?.id===b.id)await db('state','PATCH',{id:eq(room),revision:eq(s.revision)},{display_question:null,revision:s.revision+1,updated_at:new Date().toISOString()});}
    return res.json({ok:true});
   }
   if(b.action==='take'){
    host(b);const s=await read();if(b.revision!==s.revision)throw fail(409,'Live state changed. Review it and tap again.');
    let patch={};
    const live=sessionForBank(s.bank).id;
    const target=b.session==null?null:getSession(b.session);
    if(b.session!=null&&!target)throw fail(400,'Invalid session.');
    if(b.kind==='startSession'){
      if(!target)throw fail(400,'Choose a session.');
      b.kind='cue';b.cue=target.order[0];b.itemIndex=0;
    }else if(target&&target.id!==live)throw fail(409,'Another session is live. Activate this session first.');
    if(b.kind==='showQuestion'){
      if(!uuid(b.questionId)||(b.anonymous!==undefined&&typeof b.anonymous!=='boolean'))throw fail(400,'Invalid question.');
      const [q]=await db('questions','GET',{id:eq(b.questionId),select:'id,body,author_name,status',limit:'1'});
      if(!q||q.status!=='pending')throw fail(409,'This question is no longer pending.');
      patch={display_question:{id:q.id,body:q.body,name:b.anonymous===true?null:q.author_name??null}};
    }else if(b.kind==='hideQuestion'){patch={display_question:null};}
    else if(b.kind==='cue'&&own(cues,b.cue)){
      if(target&&b.cue!=='black'&&sessionForCue(b.cue).id!==target.id)throw fail(400,'Cue belongs to another session.');
      const c=cues[b.cue];patch={display_question:null,cue:b.cue,game_code:null,timer_until:null,poll:null,poll_open:false,poll_reveal:false};
      const index=b.itemIndex??0;
      if(!Number.isInteger(index)||index<0||index>=itemCount(c))throw fail(400,'Invalid item.');
      if(c.bank){patch.bank=c.bank;patch.revealed=recordItem([...new Set([...s.revealed,b.cue])],c,index,cues);}
      else if(b.cue!=='black')patch.bank='departure';
      if(c.pollId){patch.poll=c.pollId;patch.poll_open=true;}
      if(c.minutes)patch.timer_until=Date.now()+c.minutes*60000;
    }else if(b.kind==='item'){
      const c=cues[s.cue],index=b.index,current=itemHistory(s.revealed,cues)[s.cue]?.index||0;
      if(s.display_question||s.poll||s.game_code||s.timer_until)throw fail(409,'Return to the lesson first.');
      if(!Number.isInteger(index)||index<0||index>=itemCount(c)||Math.abs(index-current)!==1)throw fail(400,'Invalid item.');
      patch={revealed:recordItem(s.revealed,c,index,cues)};
    }else if(b.kind==='poll'&&own(polls,b.poll)){if(target&&sessionForPoll(b.poll).id!==target.id)throw fail(400,'Poll belongs to another session.');patch={display_question:null,poll:b.poll,poll_open:true,poll_reveal:false};}
    else if(b.kind==='closePoll'){if(!s.poll)throw fail(409,'No active poll.');patch={poll_open:false,poll_reveal:true};}
    else if(b.kind==='hidePoll'){patch={poll:null,poll_open:false,poll_reveal:false};}
    else if(b.kind==='game'&&typeof b.code==='string'&&/^[A-Z0-9]{6}$/.test(b.code)){patch={display_question:null,game_code:b.code,timer_until:null,poll:null,poll_open:false,poll_reveal:false};}
    else if(b.kind==='gameEnd'){patch={game_code:null};}
    else if(b.kind==='timer'&&[2,5,10].includes(b.minutes)){patch={display_question:null,timer_until:Date.now()+b.minutes*60000,game_code:null,poll:null,poll_open:false,poll_reveal:false};}
    else if(b.kind==='timerEnd'){patch={timer_until:null};}
    else throw fail(400,'Invalid cue.');
    const changed=await db('state','PATCH',{id:eq(room),revision:eq(s.revision)},{...patch,revision:s.revision+1,updated_at:new Date().toISOString()});
    if(!changed.length)throw fail(409,'Live state changed. Tap again.');
    return res.json({ok:true,state:await snapshot(changed[0],true)});
   }
   throw fail(400,'Unknown action.');
  }catch(e){return res.status(e.status||503).json({error:e.status?e.message:'Frontier is temporarily unavailable.'});}
 };
}
export default makeHandler();
