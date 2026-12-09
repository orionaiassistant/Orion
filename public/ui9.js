/* ui9: Orion. Three airy lights that float and bounce softly inside the orb; their colors follow the task. Landing order: show it, live a day with it, then the details. */
if(location.hash==='#jarvis')history.replaceState(null,'','#orion');
try{S.assistants.forEach(a=>{if(a.name==='Jarvis')a.name='Orion'});save()}catch(e){}

/* orb motion moved to ui11 (Orion's belt) */

/* landing */
landing=(old=>function(){let h=old();
 h=h.replace(/(<div class="cta">[\s\S]*?<\/div>)/,`$1<p class="trust"><span>${ic('check',14)}Free to start</span><span>${ic('check',14)}No credit card needed</span><span>${ic('check',14)}Set up in about a minute</span></p><!--pills-->`);
 const pm=h.match(/<div class="hpills">[\s\S]*?<\/div>/);if(pm)h=h.replace(pm[0],'').replace('<!--pills-->',pm[0]);
 const cut=id=>{const m=h.match(new RegExp(`<section class="band[^"]*" id="${id}">[\\s\\S]*?<\\/section>`));if(!m)return '';h=h.replace(m[0],'');return m[0]};
 let ws=cut('workspace'),day=cut('day');
 ws=ws.replace(/<span class="eyebrow">[^<]*<\/span><h2>[^<]*<\/h2><p class="sub">[^<]*<\/p>/,'<span class="eyebrow">See it in action</span><h2>Ask for it. Watch it take shape.</h2><p class="sub">Budgets, goals, meal plans and progress appear as live, interactive visuals right next to your conversation.</p>');
 const heroEnd=h.indexOf('</section>')+10;h=h.slice(0,heroEnd)+ws+day+h.slice(heroEnd);
 let n=0;h=h.replace(/<section class="band( alt)?"/g,()=>`<section class="band${n++%2?'':' alt'}"`);
 h=h.replace('<a class="tl" href="#calls-texts">Calls and texts</a><a class="tl" href="#workspace">Workspace</a>','<a class="tl" href="#workspace">Workspace</a><a class="tl" href="#calls-texts">Calls and texts</a>');
 return h})(landing);
render();
