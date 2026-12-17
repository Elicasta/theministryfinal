import {validToken} from "./screencast-contract.mjs";
export function connect(token,receive,onStatus=()=>{}){
 if(!validToken(token))throw Error("Invalid screen pairing");
 const name="ad26-screen-"+token;
 let local=null,channel=null,client=null,online=false,closed=false,starting=false,retry=null,failures=0;
 const deliver=m=>{if(!closed&&m&&typeof m==="object")receive(m)};
 try{local=new BroadcastChannel(name);local.onmessage=e=>deliver(e.data)}catch{}
 function schedule(){
  if(closed||retry!==null)return;
  retry=setTimeout(()=>{retry=null;void start()},Math.min(15000,500*2**Math.min(++failures,5)));
 }
 async function start(){
  if(closed||starting||channel)return;
  starting=true;
  try{
   const r=await fetch("/api/config",{cache:"no-store",signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error("Config unavailable");
   const config=await r.json();if(!config.supabaseUrl||!config.supabaseAnonKey)throw Error("Realtime not configured");
   if(!window.supabase){
    await new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js";const t=setTimeout(()=>{script.remove();reject(Error("Realtime SDK timed out"))},5000);script.onload=()=>{clearTimeout(t);resolve()};script.onerror=()=>{clearTimeout(t);script.remove();reject(Error("Realtime SDK unavailable"))};document.head.append(script)});
   }
   if(closed)return;
   client=client||window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
   const current=client.channel(name,{config:{broadcast:{ack:true,self:false}}}).on("broadcast",{event:"screen"},({payload})=>deliver(payload));
   channel=current;
   current.subscribe(status=>{
    if(closed||channel!==current)return;
    online=status==="SUBSCRIBED";if(online)failures=0;
    onStatus(online?"Realtime connected":"Realtime "+status.toLowerCase());
    if(status==="CLOSED"){channel=null;void client.removeChannel(current).catch(()=>{});schedule();}
   });
  }catch{onStatus("Local browser only · retrying realtime");channel=null;schedule()}
  finally{starting=false}
 }
 function wake(){if(closed)return;if(retry!==null){clearTimeout(retry);retry=null}if(!channel)void start();else if(online)onStatus("Realtime connected");}
 function visible(){if(!document.hidden)wake()}
 window.addEventListener("online",wake);window.addEventListener("pageshow",wake);document.addEventListener("visibilitychange",visible);
 void start();
 return {send(message){if(closed)return;try{local?.postMessage(message)}catch{}if(online)void channel.send({type:"broadcast",event:"screen",payload:message}).catch(()=>{});},close(){closed=true;if(retry!==null)clearTimeout(retry);window.removeEventListener("online",wake);window.removeEventListener("pageshow",wake);document.removeEventListener("visibilitychange",visible);local?.close();if(channel)void client.removeChannel(channel);}};
}
