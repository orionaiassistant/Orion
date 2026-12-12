/* ui85: sign-up is about what Orion does, not its voice. New accounts start clean (no briefings switched on). */
(()=>{
const CAPS=[['cal','Plans your day','Reminders, to-dos and a clear plan for today.'],['search','Researches anything','Ask a question, get a clear answer with sources.'],['target','Keeps you on track','Goals, streaks and check-ins that actually stick.'],['mail','Remembers for you','Email reminders and briefings, so nothing slips.']];
const oSV=setupView;
setupView=function(){if(ob.step!==0)return oSV.apply(this,arguments);
 return `<div class="onb"><div class="card ob85"><div class="row" style="justify-content:space-between;align-items:center">${mark('idle',52)}<span class="small">Step 1 of 2</span></div><div class="steps"><i class="on"></i><i></i></div>
 <h2 style="font-size:30px;margin-top:6px">Meet Orion</h2><p class="mute" style="margin:6px 0 18px">Your own AI assistant. Ask in plain words and it gets things done.</p>
 <div class="ob85-caps">${CAPS.map(([i,t,d])=>`<div class="ob85-c"><span class="ob85-i">${ic(i,18)}</span><div><b>${t}</b><span>${d}</span></div></div>`).join('')}</div>
 <input type="hidden" id="obn" value="${esc(ob.name||'Orion')}">
 <div class="row" style="justify-content:flex-end;margin-top:24px"><button class="btn" data-a="obnext">Continue</button></div></div></div>`};
/* fresh start: a new assistant has nothing switched on until the person asks for it */
const oN=ACT.obnext;ACT.obnext=function(b){const before=S.assistants.length,last=ob.step>=1;const r=oN.apply(this,arguments);
 if(last){const a=S.assistants[S.assistants.length-1];if(a&&(S.assistants.length>before||before===0)){(a.briefings||[]).forEach(x=>{x.on=false;x.ch={web:true,email:false,phone:false}});try{save()}catch(e){}}}
 return r};
/* sign-up side panel: talk about the assistant, not calls */
function tidyAuth(){document.querySelectorAll('.auth .side p').forEach(p=>{if(/take its calls|Talk or type/i.test(p.textContent))p.textContent='Plans your day, remembers what matters, researches anything and keeps your goals on track.'})}
render=(o=>function(){const r=o.apply(this,arguments);try{tidyAuth()}catch(e){}return r})(render);
try{render()}catch(e){}
})();
