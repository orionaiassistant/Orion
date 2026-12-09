/* ui36: Orion 2.0 pieces.
   - hero: "Your own personal intelligence."
   - voice: each mode's delivery, and you can interrupt Orion anytime (talk, type, tap the orb, or press Esc)
   - "Email me …": now or at a time, only to your own confirmed address
   - "Plan my month": a month calendar built from your reminders, goals, streaks and missions
   - Automations: connect Zapier, Make or n8n by webhook so Orion can hand tasks to thousands of apps
   - first ad source is remembered (for launch campaigns) */

/* ---------- hero ---------- */
landing=(old=>function(){let h=old();
 h=h.replace('<h1><span class="w">Your</span> <span class="w">own</span> <span class="w hl">personal</span> <span class="w">assistant.</span></h1>','<h1><span class="w">Your</span> <span class="w">own</span> <span class="w hl">personal</span> <span class="w">intelligence.</span></h1>');
 h=h.replace(/(<h1>[\s\S]*?<\/h1>\s*<p[^>]*>)[^<]*(<\/p>)/,'$1One assistant. Multiple intelligences. A smarter way to think, create, organize, and get things done.$2');
 h=h.replace('>See examples</button>','>Explore Orion</button>');
 return h})(landing);

/* ---------- voice: delivery by mode, and interruption ---------- */
voiceSay=(old=>async function(text,voice,done){if(!ONLINE())return old(text,voice,done);voiceStop();const v=VOICES.some(x=>x[0]===voice)?voice:'bright';
 try{const r=await fetch((window.ORION_API||'')+'/api/voice',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json','X-Orion':'1'},body:JSON.stringify({text:String(text).slice(0,900),voice:v,mode:typeof SIGM==='string'?SIGM:'standard'})});
  if(r.ok){const url=URL.createObjectURL(await r.blob()),au=new Audio(url);VOAUD=au;try{ORB.audio=au;ORB.set&&ORB.set('speaking')}catch(e){}
   au.onended=au.onerror=au.onpause=()=>{URL.revokeObjectURL(url);if(VOAUD===au)VOAUD=null;try{ORB.audio=null;ORB.set&&ORB.set('idle')}catch(e){}done&&done()};await au.play();return}}catch(e){}
 return old(text,voice,done)})(voiceSay);
function interrupt(){if(VOAUD||(window.speechSynthesis&&speechSynthesis.speaking)){voiceStop();try{ORB.set&&ORB.set('idle')}catch(e){}}}
document.addEventListener('keydown',e=>{if(e.key==='Escape')interrupt()});
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('textarea,input[type=text],input:not([type])'))interrupt()},true);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-a=mic],[data-a=voice],.jhead .nx,.orbtap'))interrupt()},true);

/* ---------- "email me …" ---------- */
function emailWhen(s){const d=whenDay(s),t=parseT(s);if(!d&&!t){const m=s.match(/\bin (\d+) (minute|hour|day)s?\b/i);if(!m)return null;return new Date(Date.now()+(+m[1])*({minute:6e4,hour:36e5,day:864e5}[m[2].toLowerCase()]))}
 const base=new Date(d||sod(Date.now()));const [hh,mm]=(t||'09:00').split(':').map(Number);base.setHours(hh,mm,0,0);if(!d&&base.getTime()<Date.now())base.setTime(base.getTime()+864e5);return base}
brain=(old=>function(a,t,via){const s=String(t||'').trim();
 const m=s.match(/^(?:orion,?\s*)?(?:please\s+)?(?:send me an email|email me|e-mail me|send me a reminder email|send an email to me)\b[,:]?\s*(?:a reminder\s*)?(?:to|about|that|saying|with)?\s*(.+)$/i);
 if(m){let body=m[1].trim(),when=emailWhen(body);
  const clean=body.replace(/\b(tomorrow|today|tonight|on (mon|tues|wednes|thurs|fri|satur|sun)day|(mon|tues|wednes|thurs|fri|satur|sun)day|at \d{1,2}(:\d{2})?\s*(am|pm)?|in \d+ (minutes?|hours?|days?)|next week)\b/gi,'').replace(/\s{2,}/g,' ').replace(/[,\s]+$/,'').trim()||body;
  const subject=cap1(clean.length>60?clean.slice(0,57)+'…':clean);
  if(!ONLINE())return{r:`Emails go out once your Orion account is online with a confirmed email. Here's what I'd send${when?` on ${fmtD(when.getTime())}`:''}: "${subject}".`,acts:[],opts:['Remind me instead']};
  API('/api/email/me',{method:'POST',body:{subject,text:clean,at:when?when.toISOString():undefined}}).then(r=>{toast(r.status==='sent'?`Sent to ${r.to}`:`Scheduled for ${fmtD(Date.parse(r.sendAt))}`)}).catch(e=>toast(e.message));
  return{r:when&&when.getTime()>Date.now()+6e4?`I'll email you "${subject}" ${fmtD(when.getTime())}. It goes only to your own address.`:`Sending you an email now: "${subject}".`,acts:['Email to you']}}
 /* hand a task to your automations */
 const z=s.match(/^(?:send|hand|pass)\s+(?:this\s+)?(?:to\s+)?(?:my\s+)?(zapier|make|n8n|automations?|webhook)\s*[:,-]?\s*(.+)$/i)||s.match(/^(?:send|hand|pass)\s+(.+?)\s+to\s+(?:my\s+)?(zapier|make|n8n|automations?|webhook)$/i);
 if(z){const text=(/zapier|make|n8n|automation|webhook/i.test(z[1])?z[2]:z[1]).trim();if(!ONLINE())return{r:'Automations work once your Orion account is online. Connect one under Integrations → Automations.',acts:[]};
  API('/api/hooks').then(r=>{const h=r.hooks.find(x=>new RegExp(z[1]==='make'?'make|integromat':z[1].replace(/s$/,''),'i').test(x.name+x.host))||r.hooks[0];if(!h){toast('Connect an automation first: Integrations → Automations');return}
   return API(`/api/hooks/${h.id}/send`,{method:'POST',body:{text}}).then(()=>toast(`Sent to ${h.name}`))}).catch(e=>toast(e.message));
  return{r:`Handing "${text}" to your automation.`,acts:['Sent to automation']}}
 if(/^(?:plan|schedule|map out|organi[sz]e)\s+(?:my|the|this|next)?\s*(?:whole\s+|entire\s+)?month\b/i.test(s)){const p=monthPlan(a,via,/next month/i.test(s));return{r:`Here's your month at a glance: ${p.data.items.length} things across ${p.data.weeks} weeks, from your reminders, goals, streaks and missions, plus a weekly review each Sunday. Tap "Add to reminders" to schedule the suggested ones.`,acts:['Month plan'],pid:p.id,opts:['Plan my week','What should I focus on today?']}}
 return old(a,t,via)})(brain);

/* ---------- the month planner ---------- */
function monthPlan(a,via,next){const d0=new Date();d0.setDate(1);d0.setHours(0,0,0,0);if(next)d0.setMonth(d0.getMonth()+1);const y=d0.getFullYear(),mo=d0.getMonth(),days=new Date(y,mo+1,0).getDate(),end=new Date(y,mo,days,23,59).getTime();
 const items=[];
 (a.reminders||[]).filter(r=>!r.done&&r.at>=d0.getTime()&&r.at<=end).forEach(r=>items.push({d:new Date(r.at).getDate(),t:r.text,k:'rem',real:true}));
 (a.goals||[]).slice(0,3).forEach((g,i)=>{for(let w=0;w<5;w++){const day=2+i+w*7;if(day<=days)items.push({d:day,t:g.title,k:'goal'})}});
 try{stLocal().forEach(st=>{items.push({d:Math.max(1,new Date().getMonth()===mo?new Date().getDate():1),t:`Daily: ${st.title}`,k:'streak',daily:true})})}catch(e){}
 try{(XS().missions||[]).filter(x=>x.status==='active').slice(0,2).forEach((mi,i)=>{(mi.steps||[]).filter(s=>!s.done).slice(0,4).forEach((s,j)=>{const day=Math.min(days,3+i*2+j*6);items.push({d:day,t:s.title,k:'mission'})})})}catch(e){}
 for(let d=1;d<=days;d++){if(new Date(y,mo,d).getDay()===0)items.push({d,t:'Weekly review',k:'review'})}
 const p=addPanel(a,'month',via,{title:d0.toLocaleDateString('en-US',{month:'long',year:'numeric'}),data:{y,mo,items,weeks:Math.ceil((days+d0.getDay())/7)}});save();return p}
REG.month={label:'Month plan',icon:'cal',span:12,render:(a,p)=>{const {y,mo,items}=p.data,first=new Date(y,mo,1).getDay(),days=new Date(y,mo+1,0).getDate(),today=new Date();const cells=[];
 for(let i=0;i<first;i++)cells.push('<div class="mo-c off"></div>');
 for(let d=1;d<=days;d++){const its=items.filter(x=>x.d===d&&!x.daily),isT=today.getFullYear()===y&&today.getMonth()===mo&&today.getDate()===d;
  cells.push(`<div class="mo-c${isT?' today':''}"><b>${d}</b>${its.slice(0,3).map(x=>`<span class="mo-i ${x.k}" title="${esc(x.t)}">${esc(x.t)}</span>`).join('')}${its.length>3?`<span class="mo-more">+${its.length-3} more</span>`:''}</div>`)}
 const daily=items.filter(x=>x.daily);
 return `<div class="mo"><div class="mo-h">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>`<span>${x}</span>`).join('')}</div><div class="mo-g">${cells.join('')}</div>
 ${daily.length?`<p class="small mo-d">Every day: ${daily.map(x=>esc(x.t.replace(/^Daily: /,''))).join(' · ')}</p>`:''}
 <div class="mo-k"><span class="rem">Reminders</span><span class="goal">Goals</span><span class="mission">Missions</span><span class="review">Weekly review</span></div>
 <button class="btn sm" data-a="moadd" data-pid="${p.id}">${ic('bell',13)} Add suggested items to reminders</button></div>`}};
BUILD.month=a=>({title:'Month plan',data:{y:new Date().getFullYear(),mo:new Date().getMonth(),items:[],weeks:5}});
ACT.moadd=b=>{const a=A(),p=getP(a,b.dataset.pid);if(!p)return;let n=0;
 for(const x of p.data.items){if(x.real||x.daily)continue;const at=new Date(p.data.y,p.data.mo,x.d,x.k==='review'?17:9,0).getTime();if(at<Date.now())continue;if((a.reminders||[]).some(r=>r.text===x.t&&Math.abs(r.at-at)<6e4))continue;
  a.reminders.push({id:uid(),text:x.t,at,done:false,via:'plan'});n++;x.real=true}
 save();toast(n?`Added ${n} reminders`:'Everything here is already scheduled');rKeep&&rKeep()};

/* ---------- automations (webhooks) on the Integrations page ---------- */
let HOOKS=null;
integrations=(old=>function(){let h=old();const live=ONLINE();if(live&&HOOKS===null){API('/api/hooks').then(r=>{HOOKS=r.hooks;rerender()}).catch(()=>{HOOKS=[]})}
 const card=`<div class="card autoc"><div class="autoh">${ic('plug',18)}<div><h3>Automations</h3><p class="small">Connect Zapier, Make or n8n with a webhook, and Orion can hand tasks to thousands of apps: add a row to a sheet, post to Slack, create a card in Trello. Then just say "send to Zapier: add milk to my list".</p></div></div>
 ${live?`${(HOOKS||[]).length?`<ul class="autol">${HOOKS.map(x=>`<li><b>${esc(x.name)}</b><span>${esc(x.host)}${x.last_status?` · last answer ${x.last_status}`:''}</span><button class="btn sm ghost" data-a="hooktest" data-id="${x.id}">Test</button><button class="btn sm ghost" data-a="hookdel" data-id="${x.id}" aria-label="Remove">${ic('x',13)}</button></li>`).join('')}</ul>`:''}
  <form data-form="hookadd" class="autof"><input name="n" maxlength="40" placeholder="Name (e.g. Zapier)" aria-label="Name"><input name="u" required placeholder="https://hooks.zapier.com/…" aria-label="Webhook address"><button class="btn sm">Connect</button></form>
  <p class="small">Orion only sends what you ask it to. The address is stored encrypted and never shown again.</p>`
 :`<p class="small">Automations connect once your Orion account is online.</p>`}</div>`;
 return card+h})(integrations);
ACT.hookdel=async b=>{try{await API('/api/hooks/'+b.dataset.id,{method:'DELETE'});HOOKS=null;rerender()}catch(e){toast(e.message)}};
ACT.hooktest=async b=>{try{await API(`/api/hooks/${b.dataset.id}/send`,{method:'POST',body:{text:'Test from Orion',data:{test:true}}});toast('Your automation received the test');HOOKS=null;rerender()}catch(e){toast(e.message)}};
document.addEventListener('submit',async e=>{const f=e.target;if(!f.dataset||f.dataset.form!=='hookadd')return;e.preventDefault();try{await API('/api/hooks',{method:'POST',body:{name:f.n.value.trim(),url:f.u.value.trim()}});toast('Automation connected');HOOKS=null;rerender()}catch(er){toast(er.message)}});

/* ---------- remember which ad brought someone (first touch only) ---------- */
(()=>{try{const q=new URLSearchParams(location.search),u={};for(const k of ['source','medium','campaign','content','term'])if(q.get('utm_'+k))u[k]=q.get('utm_'+k).slice(0,80);if(q.get('ref'))u.ref=q.get('ref').slice(0,80);
 if(Object.keys(u).length&&!localStorage.getItem('orion.utm'))localStorage.setItem('orion.utm',JSON.stringify(u));
 const send=()=>{const s=localStorage.getItem('orion.utm');if(!s||localStorage.getItem('orion.utm.sent')||!ONLINE())return;API('/api/me/utm',{method:'POST',body:JSON.parse(s)}).then(()=>localStorage.setItem('orion.utm.sent','1')).catch(()=>{})};
 setTimeout(send,2500)}catch(e){}})();
render();
