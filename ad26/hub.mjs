import {speakers,storageKey,parseDeck,loadDeck} from "./deck.mjs";
const $=id=>document.getElementById(id), status=message=>{$("status").textContent=message};
const lesson="ad26-built-for-relationships",root="/apostolic-day-2026";
function openProjector(url){const w=window.open(url,"ad26-projector");if(!w){status("Popup blocked. Allow popups for The Ministry and try again.");return false}w.focus();return true}
for(const id of Object.keys(speakers)){if(!$(id))continue;$(id).value=loadDeck(localStorage,id).map(s=>[s.title,s.body].filter(Boolean).join("\n")).join("\n---\n")}
document.querySelectorAll("[data-save]").forEach(btn=>btn.addEventListener("click",()=>{const id=btn.dataset.save,deck=parseDeck($(id).value);if(!deck.length){status("Add at least one slide.");return}try{localStorage.setItem(storageKey(id),JSON.stringify(deck));status(speakers[id]+": "+deck.length+" slides saved on this browser.")}catch{status("Could not save slides. Check browser storage.")}}));
document.querySelectorAll("[data-launch]").forEach(btn=>btn.addEventListener("click",()=>openProjector(btn.dataset.launch==="thornton"?"/ad26/built-on-the-word.html":root+"/clicker?speaker="+btn.dataset.launch)));
$("projector").addEventListener("click",()=>openProjector("/ad26/relationships.html?view=audience"));
$("launch").addEventListener("click",()=>{if(openProjector("/projector?lesson="+lesson))location.assign("/remote?lesson="+lesson+"&ad26Launch=1")});
