import {normalizeColor,NEUTRAL_COLOR} from "./output-color.mjs";
export const DISPLAY_MODELS=Object.freeze({
 ls711hd:{name:"ViewSonic LS711HD",spec:"1920 × 1080 · 4,200 ANSI lm · laser · 0.496 throw",guide:["Windows: Extend displays; set projector to 1920 × 1080 at 60 Hz.","Projector: start with Presentation mode, Standard color temperature and Standard (2.2) gamma.","For daylight use high laser power; avoid Dynamic Black while calibrating. Confirm HDMI range matches the source.","Use the test pattern to verify grayscale, near-black steps, white clipping and red. Make hardware corrections first, then fine-tune software."],source:"https://www.viewsonic.com/us/products/projectors/ls711hd.html",manual:"https://www.manualslib.com/manual/3928198/viewsonic-ls711hd.html"},
 generic:{name:"Generic display / projector",spec:"Custom software calibration",guide:["Set native resolution and match HDMI color range.","Use a neutral hardware picture mode; turn off automatic contrast during calibration.","Use the test pattern to adjust hardware first, then fine-tune software."]}
});
export const ROOM_MODES=Object.freeze({day:"Daytime / ambient light",night:"Evening / controlled light"});
export const outputCount=n=>Number.isInteger(n)&&n>=1&&n<=3?n:1;
export const outputSlot=n=>Number.isInteger(n)&&n>=1&&n<=3?n:1;
const modelFor=(m,slot)=>Object.hasOwn(DISPLAY_MODELS,m)?m:slot===1?"ls711hd":"generic";
function profile(p){return {color:normalizeColor(p?.color),bypass:p?.bypass===true};}
export function normalizeDisplay(d,slot=1,legacy={}){
 const model=modelFor(d?.model,slot),room=Object.hasOwn(ROOM_MODES,d?.room)?d.room:"day";
 const profiles={day:profile(d?.profiles?.day??(slot===1?legacy:undefined)),night:profile(d?.profiles?.night)};
 return {model,room,profiles};
}
export function normalizeDisplays(state){return [1,2,3].map(slot=>normalizeDisplay(state?.displays?.[slot-1],slot,{color:state?.color,bypass:state?.bypass}));}
export function activeProfile(state,slot=1){const d=normalizeDisplays(state)[outputSlot(slot)-1];return {...d.profiles[d.room],model:d.model,room:d.room};}
export function changeDisplay(state,slot,patch){const displays=normalizeDisplays(state),i=outputSlot(slot)-1,d=displays[i];const model=modelFor(patch.model??d.model,i+1),room=Object.hasOwn(ROOM_MODES,patch.room)?patch.room:d.room;
 // A model change must not silently reuse another device's correction.
 const profiles=model===d.model?{...d.profiles}:{day:profile(),night:profile()};
 const p=profiles[room];profiles[room]=profile({color:patch.color??p.color,bypass:typeof patch.bypass==="boolean"?patch.bypass:p.bypass});
 displays[i]={model,room,profiles};return displays;
}
export function enabledOutput(state,slot){return Number.isInteger(slot)&&slot>=1&&slot<=outputCount(state?.outputCount);}
export function mirrorCue(launch,status,deck){return {kind:"mirror",launch,status,wordDeck:deck??null};}
