// Software correction of the single rendered projector output, in sRGB.
export const COLOR_CONTROLS=Object.freeze({
 brightness:{label:"Brightness",min:50,max:150,step:1,neutral:100,unit:"%"},
 contrast:{label:"Contrast",min:50,max:150,step:1,neutral:100,unit:"%"},
 saturation:{label:"Saturation",min:0,max:150,step:1,neutral:100,unit:"%"},
 gamma:{label:"Gamma",min:60,max:180,step:1,neutral:100,unit:"%"},
 temperature:{label:"Warm / cool",min:-30,max:30,step:1,neutral:0,unit:""},
 tint:{label:"Green / magenta",min:-30,max:30,step:1,neutral:0,unit:""},
 red:{label:"Red gain",min:60,max:140,step:1,neutral:100,unit:"%"},
 green:{label:"Green gain",min:60,max:140,step:1,neutral:100,unit:"%"},
 blue:{label:"Blue gain",min:60,max:140,step:1,neutral:100,unit:"%"}
});
export const NEUTRAL_COLOR=Object.freeze(Object.fromEntries(Object.entries(COLOR_CONTROLS).map(([k,v])=>[k,v.neutral])));
export const OUTPUT_MODES=Object.freeze(["slides","standby","chart"]);
export function normalizeColor(input){return Object.fromEntries(Object.entries(COLOR_CONTROLS).map(([k,v])=>{const n=input?.[k];return [k,typeof n==="number"&&Number.isFinite(n)?Math.round(Math.max(v.min,Math.min(v.max,n))):v.neutral]}));}
export const isNeutralColor=input=>Object.entries(normalizeColor(input)).every(([k,v])=>v===NEUTRAL_COLOR[k]);
export const sameColor=(a,b)=>Object.entries(normalizeColor(a)).every(([k,v])=>v===normalizeColor(b)[k]);
export const normalizeMode=mode=>OUTPUT_MODES.includes(mode)?mode:"slides";
export function colorParameters(input){
 const c=normalizeColor(input),s=c.saturation/100,k=c.contrast/100,b=c.brightness/100,gamma=100/c.gamma,w=c.temperature/100,t=c.tint/100;
 const weights=[.2126,.7152,.0722],matrix=[];
 for(let i=0;i<3;i++){for(let j=0;j<3;j++)matrix.push(k*((i===j?s:0)+(1-s)*weights[j]));matrix.push(0,.5*(1-k));}
 matrix.push(0,0,0,1,0);
 const gains=[c.red/100*(1+w+t/2),c.green/100*(1-t),c.blue/100*(1-w+t/2)].map(x=>b*x);
 return {matrix:matrix.map(x=>Number(x.toFixed(6))).join(" "),gains,exponent:gamma};
}
export function applyColor(root,stage,input,bypass=false){
 const c=normalizeColor(input);
 if(bypass||isNeutralColor(c)){stage.style.filter="none";return;}
 const p=colorParameters(c);
 root.querySelector("[data-color-matrix]").setAttribute("values",p.matrix);
 for(const [i,key] of ["r","g","b"].entries()){
  const node=root.querySelector("[data-color-channel="+key+"]");node.setAttribute("amplitude",String(p.gains[i]));node.setAttribute("exponent",String(p.exponent));
 }
 stage.style.filter="url(#ad26-output-correction)";
}
