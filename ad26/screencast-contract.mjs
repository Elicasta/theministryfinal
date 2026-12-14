export const LESSONS=Object.freeze({
 word:{title:"Built on the Word",url:"/apostolic-day-2026/clicker?speaker=thornton",clicker:true},
 relationships:{title:"Built for Relationships",url:"/projector?lesson=ad26-built-for-relationships",clicker:false,remote:"/remote?lesson=ad26-built-for-relationships&ad26Launch=1"},
 journey:{title:"Built for the Journey",url:"/ad26/spiritual-growth.html",clicker:true}
});
export const TOKEN_KEY="ad26.screencast.pair.v1";
export const validToken=t=>typeof t==="string"&&/^[a-f0-9]{32}$/.test(t);
export const validState=s=>!!s&&typeof s==="object"&&(s.lesson===null||Object.hasOwn(LESSONS,s.lesson))&&typeof s.black==="boolean"&&Number.isSafeInteger(s.revision)&&s.revision>=0&&typeof s.launch==="string"&&/^[a-f0-9]{32}$/.test(s.launch);
export const validAction=a=>["next","prev","first","last"].includes(a);
export const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,"0")).join("");
export const screenURL=(origin,token)=>{if(!validToken(token))throw Error("Invalid pairing token");return new URL("/ad26/screen.html#"+token,origin).href};
export function nextState(previous,lesson,black,launch){return {lesson,black,launch,revision:Math.max(Date.now(),(previous?.revision||0)+1)}}
