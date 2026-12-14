import {validToken} from "./screencast-contract.mjs";
export function connect(token,receive,onStatus=()=>{}){
 if(!validToken(token))throw Error("Invalid screen pairing");
 const name="ad26-screen-"+token;
 let local=null,channel=null,client=null,online=false,closed=false;
 const deliver=m=>{if(m&&typeof m==="object")receive(m)};
 try{local=new BroadcastChannel(name);local.onmessage=e=>deliver(e.data)}catch{}
 async function start(){
  try{
   const r=await fetch("/api/config",{cache:"no-store"});if(!r.ok)throw Error("Config unavailable");
   const config=await r.json();if(!config.supabaseUrl||!config.supabaseAnonKey)throw Error("Realtime not configured");
   if(!window.supabase){
    await new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js";script.onload=resolve;script.onerror=reject;document.head.append(script)});
   }
   if(closed)return;
   client=window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
   channel=client.channel(name,{config:{broadcast:{ack:true,self:false}}}).on("broadcast",{event:"screen"},({payload})=>deliver(payload)).subscribe(status=>{
    online=status==="SUBSCRIBED";onStatus(online?"Realtime connected":"Realtime "+status.toLowerCase());
   });
  }catch{onStatus("Local browser only · realtime unavailable")}
 }
 void start();
 return {send(message){if(closed)return;try{local?.postMessage(message)}catch{}if(online)void channel.send({type:"broadcast",event:"screen",payload:message}).catch(()=>{});},close(){closed=true;local?.close();if(channel)void client.removeChannel(channel);}};
}
