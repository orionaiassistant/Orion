/* ui90: shortcuts that start a sentence put it in the message box for you to finish, instead of sending half a thought.
   And Orion never saves a reminder with nothing in it: it asks what and when. */
(()=>{
const box=()=>document.querySelector('.convo textarea, .cmp textarea, textarea#ci, textarea[placeholder*="Message"], input[placeholder*="Message"]');
function prefill(t){if(routeOf()!=='orion'){location.hash='#orion';setTimeout(()=>prefill(t),400);return}
 const b=box();if(!b){setTimeout(()=>prefill(t),200);return}b.value=t;b.dispatchEvent(new Event('input',{bubbles:true}));b.focus();try{b.setSelectionRange(t.length,t.length)}catch(e){}}
const unfinished=t=>/\s$/.test(t)||/\b(to|for|about|me|my|a|the)\s*$/i.test(t.trim());
const oSug=ACT.sug;ACT.sug=b=>{const t=b.dataset.t||'';if(unfinished(t)){prefill(t.trimEnd()+' ');return}return oSug(b)};
/* a reminder needs a "what" */
const EMPTY=/^\s*(please\s+)?(set\s+a\s+)?remind(er)?(\s+me)?(\s+(to|about|that))?\s*[.!?]*\s*$/i;
brain=(o=>function(a,t,via){if(EMPTY.test(String(t||'')))return {r:'Sure. What should I remind you about, and when? For example: "Remind me to call Mom Sunday at 10am."',acts:[],opts:['Remind me to drink water at 3pm','Remind me to pay rent on the 1st']};return o.apply(this,arguments)})(brain);
})();
