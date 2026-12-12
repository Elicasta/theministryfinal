import {workshop} from "./spiritual-growth-projection.mjs";
import {spiritualGrowth} from "./spiritual-growth-deck.mjs";
const groups={1:"Opening & icebreaker",8:"Lesson 1 / Understanding spiritual growth",14:"Lesson 2 / Evidence of spiritual maturity",22:"Break 1",23:"Lesson 3 / Transformation of our minds",31:"Activity 1 / The mirror of my life",34:"Break 2",35:"Lesson 4 / Obstacles to spiritual growth",43:"Lesson 5 / Lifestyle of growth",48:"Break 3",49:"Activity 2 / Closing challenge"};
const root=document.getElementById("guide");
const el=(tag,text,cls="")=>{const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node;};
workshop.forEach(({slide,notes},i)=>{
 const n=i+1;if(groups[n])root.append(el("h2",groups[n]));
 const row=el("section","","cue"),body=el("div",""),title=n===1?slide[0].replace(/\n/g," "):n===54?"Closing title":slide[0];
 row.append(el("div",String(n).padStart(2,"0"),"num"),body);body.append(el("h3",title));
 if(notes.length)for(const note of notes)body.append(el("p",note));
 else body.append(el("p","No separate facilitator cue in the original slide.","quiet"));
 root.append(row);
});
document.getElementById("print").addEventListener("click",()=>window.print());
