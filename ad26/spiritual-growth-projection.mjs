import {spiritualGrowth} from "./spiritual-growth-deck.mjs";
import {bulletLines,splitLabel} from "./spiritual-growth-layout.mjs";

// Reviewed against the original 54-slide deck. Keep its numbering and raw text immutable.
const hiddenSubtitles=new Set([2,3,5,7,10,13,16,17,21,25,26,29,30,37,42,45,47,52,53]);
const lessonDividers=new Set([8,14,23,35,43]);
export function separateSlide(source,number){
 let [title,subtitle,...parts]=source;
 const notes=[];
 const note=(value)=>{if(value)notes.push(value);};
 if(number===1){note(parts[0]);note(parts[2]);title="BUILT FOR\nTHE JOURNEY";subtitle="Keep Growing.\nKeep Changing.\nKeep Becoming More Like Jesus.";parts=[parts[1].replace("Two-Hour Interactive Workshop  •  ","")];}
 if(hiddenSubtitles.has(number)){note(subtitle);subtitle="";}
 if(lessonDividers.has(number)){note(subtitle);subtitle=subtitle.replace(/\s*•\s*\d+ MINUTES$/,"");}
 if(number===4){note(subtitle);subtitle="";}
 if(number===19){note(subtitle);subtitle="Small groups";}
 if(number===3){note(parts[0]);title="Workshop Roadmap";parts=[bulletLines(parts[0]).map(line=>splitLabel(line)[0]).join("\n")];}
 if(number===7){
  note(parts[0]);parts=[bulletLines(parts[0])[0].replace(/^Ask:\s*/,"")];
 }
 if(number===10){note(title);title="Three Stages of Spiritual Growth";}
 parts=parts.flatMap(value=>{
  if(/^(FACILITATOR INSTRUCTIONS|TIME LIMIT|EXPLAIN|TRANSITION|FACILITATOR)\n/.test(value)){note(value);return [];}
  if(value==="DISCUSSION / RESPONSE PROMPTS")return [];
  if(/^ASK\n/.test(value)){note(value);return [value.replace(/^ASK\n/,"")];}
  if(/^•\s*Explain:\s*/.test(value)){note(value);return [value.replace(/^(•\s*)Explain:\s*/,"$1")];}
  if(/^•\s*Ask:\s*/.test(value)||number===47&&value.includes("\n•  Ask:")){
   const original=value;note(bulletLines(original).filter(line=>/^Ask:/.test(line)).join("\n"));
   return [value.replace(/(^|\n)(•\s*)Ask:\s*/g,"$1$2")];
  }
  if(number===52&&value.startsWith("•")){
   const lines=bulletLines(value);note(lines.slice(2).join("\n"));return [lines.slice(0,2).join(" ")];
  }
  return [value];
 });
 return {slide:[title,subtitle,...parts],notes};
}
export const workshop=spiritualGrowth.map((s,i)=>separateSlide(s,i+1));
