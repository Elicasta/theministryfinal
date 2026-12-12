// Original text is never rewritten by the presentation layout.
export function slideKind(s,i,total=54){
 if(i===0)return "cover";
 if(i===total-1)return "closing";
 if(i===2)return "roadmap";
 if(i===9)return "stages";
 if(i===24)return "steps";
 if([15,16,44].includes(i))return "traits";
 if(i===36)return "obstacles";
 if(i===25)return "comparison";
 if(i===51)return "question";
 if(i===52)return "prayer";
 if(!s[2])return /^BREAK/.test(s[0])?"break":"section";
 if(s[2].startsWith("FACILITATOR INSTRUCTIONS\n"))return "activity";
 if(/\(KJV\)$/.test(s[1])&&!s[2].startsWith("•"))return "scripture";
 if(s[1]==="Full KJV passages")return "passages";
 return "teaching";
}
export function bulletLines(value){return value.split("\n").filter(t=>t.trim()).map(t=>t.replace(/^•\s*/,""));}
export function splitLabel(line){const at=line.indexOf(" — ");return at<0?["",line]:[line.slice(0,at),line.slice(at+3)];}
export function sectionFor(index){return index<7?0:index<13?1:index<22?2:index<34?3:index<42?4:index<48?5:6;}
export const motifs=["conversation","growth","fruit","renewal","path","book","growth"];

/** Cap size by slide family, rather than expanding sparse slides to fill the canvas. */
export const layoutSizes=Object.freeze({cover:46,closing:46,section:48,break:48,roadmap:36,stages:38,steps:44,traits:38,obstacles:36,comparison:38,question:39,prayer:36,activity:38,scripture:40,passages:38,teaching:40});
export function baseSizeFor(kind){return layoutSizes[kind]??layoutSizes.teaching;}
export function titleLineLimit(kind,title){return Math.max(title.split("\n").length,kind==="cover"||kind==="closing"?4:2);}
export function prayerText(parts){return parts.flatMap(bulletLines).join(" ");}
