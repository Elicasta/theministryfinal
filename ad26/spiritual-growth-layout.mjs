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
