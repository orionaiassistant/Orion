/* ui70: clean-up pass.
   - Live site: no sample research items anywhere.
   - Calls and texts: an honest page. Email is built in; calls and texts are an add-on for people who connect their own phone service.
   - Chat: asking Orion to call or text explains the add-on and offers email instead.
   - Desktop assistant: removed for now (menu, page, homepage, mission text).
   - Missions: instant feedback on Start, no double-starts, cancelled missions disappear, steps tick instantly. */
(()=>{
/* ---------- research: no samples on the live site ---------- */
if(typeof REG!=='undefined'&&REG.news){const base=REG.news.render;REG.news.render=function(a,p){if(!ONLINE())return base.apply(this,arguments);
 const tp=(a.topics||[]);return `<div class="chips" style="margin-bottom:10px">${tp.map(t=>`<span class="pill blue">${esc(t.name)}</span>`).join('')}</div><div class="rs-empty">${ic('news',22)}<b>${tp.length?'Watching your topics':'Nothing to research yet'}</b><span>${tp.length?'New findings with sources show up here as Orion finds them.':'Ask anything, like "Research the best budgeting apps", and the answer with sources appears here.'}</span></div>`}}
function noSamples(){if(!ONLINE())return;document.querySelectorAll('.pill.warn').forEach(p=>{if(!/^Sample items/.test(p.textContent.trim()))return;const box=p.parentElement;
 [...box.children].forEach(c=>{if(c!==p&&c.classList.contains('card'))c.remove()});p.outerHTML=`<div class="rs-empty">${ic('news',22)}<b>Nothing to research yet</b><span>Ask Orion in chat, like "Research the best budgeting apps". Findings with sources show up here.</span></div>`})}
/* ---------- calls and texts: honest page ---------- */
const PHONE_ROUTES=['inbox','calls','phone'];
function phonePage(){const r=routeOf();if(!PHONE_ROUTES.includes(r))return;const main=document.querySelector('.main');if(!main||main.dataset.p70===r)return;main.dataset.p70=r;
 const top=main.querySelector('.mtop');const keep=top?top.outerHTML:'';
 main.innerHTML=keep+`<div class="pg70"><div class="ph70"><span class="ph70-i">${ic('chat',22)}</span><h1>Calls and texts</h1><p>Orion reaches you by email today. Calls and texts are an add-on for people who connect their own phone service.</p></div>
  <div class="ch70">
   <div class="chc on"><span class="chc-i">${ic('mail',20)}</span><div><b>Email <em>Built in</em></b><span>Reminders, briefings and anything you ask, delivered to your inbox on time.</span></div><button class="btn sm" data-a="sug" data-t="Email me a reminder to ">Set an email reminder</button></div>
   <div class="chc"><span class="chc-i">${ic('chat',20)}</span><div><b>Texts <em class="off">Add-on</em></b><span>Connect your own number from Twilio or Telnyx and Orion can text you reminders.</span></div><a class="btn sm ghost" href="#prefs">How to connect</a></div>
   <div class="chc"><span class="chc-i">${ic('phone',20)}</span><div><b>Phone calls <em class="off">Coming later</em></b><span>Calling you is planned for later. For now, Orion uses email so nothing slips.</span></div></div>
  </div><p class="small pg70-n">${ic('shield',13)} Orion only ever contacts you, never anyone else, and always asks first.</p></div>`}
/* ---------- chat: calls and texts ---------- */
brain=(old=>{const f=function(a,t,via){const s=String(t||'').toLowerCase();
 if(/\b(call me|phone me|ring me|text me|sms me|send me a text|schedule (a )?call|give me a call)\b/.test(s)&&!/email/.test(s))
  return {r:'Calls and texts are an add-on that needs your own phone service connected (like Twilio or Telnyx). Right now I can email you instead, right on time. Want me to?',acts:[],opts:['Email me instead','How do I connect a phone?']};
 if(/^how do i connect a phone\??$/.test(s))return {r:'Phone add-ons are for people who already have a Twilio or Telnyx number. Until then, email reminders work great. Just say "Email me a reminder to…".',acts:[],opts:['Email me a reminder']};
 if(/^email me instead$/.test(s))return {r:'Sure. What should I email you about, and when? For example: "Email me a reminder to pay rent Friday at 9."',acts:[],opts:[]};
 if(/\b(desktop (app|assistant|companion)|control my computer|on my computer)\b/.test(s))return {r:'Working directly on your computer isn\'t available yet. I can plan it, research it or set reminders for you right here.',acts:[],opts:[]};
 return old(a,t,via)};f.base=old.base||old;return f})(brain);
/* ---------- desktop assistant: gone for now ---------- */
const NAV_OUT=['decide','news','knowledge','memory'];
function navTrim(){document.querySelectorAll('.ngrp').forEach(g=>{const h=g.querySelector('.ngh');if(h&&/^Your life$/i.test(h.textContent.trim()))g.querySelectorAll('a').forEach(a=>{const k=(a.getAttribute('href')||'').slice(1);if(NAV_OUT.includes(k))a.remove()});if(h&&!g.querySelector('a'))g.remove()});
 document.querySelectorAll('nav a, .mlinks a, .more a, .li').forEach(a=>{const k=(a.getAttribute&&a.getAttribute('href')||'').slice(1);if(NAV_OUT.includes(k)&&!a.closest('.ax'))a.remove()})}
function noDesktop(){navTrim();if(routeOf()==='desktop'){location.hash='#orion';return}
 document.querySelectorAll('a[href="#desktop"]').forEach(a=>{const li=a.closest('li');(li||a).remove()});
 document.querySelectorAll('#features h3, #features b').forEach(h=>{if(/Real work, with your OK/.test(h.textContent)){const c=h.closest('[class*="bento"] > *, .bx, .fcard, .cap, .card')||h.parentElement?.parentElement;c&&c.remove()}});
 document.querySelectorAll('.mdet p.small').forEach(p=>{p.textContent=p.textContent.replace(/\s*·\s*Steps Orion can do itself show up for approval in Desktop\./,'')})}
/* ---------- missions: quick and tidy ---------- */
let MBUSY=false;
if(typeof missionsPage==='function'){const base=missionsPage;missionsPage=function(){
 const live=ONLINE();let undo=null;
 if(live&&Array.isArray(MISS)){undo=MISS;MISS=MISS.filter(m=>m.status!=='cancelled')}else if(!live){const xs=XS();xs.__all=xs.missions;xs.missions=xs.missions.filter(m=>m.status!=='cancelled')}
 let h;try{h=base.apply(this,arguments)}finally{if(live&&undo)MISS=undo;else if(!live){const xs=XS();if(xs.__all){xs.missions=xs.__all;delete xs.__all}}}
 h=h.replace(/\s*·\s*Steps Orion can do itself show up for approval in Desktop\./,'');
 if(MBUSY)h=h.replace('data-a="mcreate">Start mission','data-a="mcreate" disabled><span class="spin70"></span> Planning…');
 if(MBUSY)h=h.replace(/(<div class="mlist">)/,`$1<div class="mrow ghost70"><span class="mring" style="--p:0"><b>…</b></span><span><b>Planning your mission…</b><span class="small">Breaking it into milestones</span></span></div>`);
 return h}}
if(typeof PAGES16!=='undefined'){PAGES16.missions=missionsPage;delete PAGES16.desktop}
const mc=ACT.mcreate;if(mc)ACT.mcreate=async function(){if(MBUSY)return;const v=(document.getElementById('mobj')?.value||'').trim();if(v.length<6)return mc.apply(this,arguments);
 MBUSY=true;const btn=document.querySelector('[data-a="mcreate"]');if(btn){btn.disabled=true;btn.innerHTML='<span class="spin70"></span> Planning…'}
 const list=document.querySelector('.mlist');const ghost=`<div class="mrow ghost70"><span class="mring" style="--p:0"><b>…</b></span><span><b>${esc(v)}</b><span class="small">Planning your milestones…</span></span></div>`;
 if(list)list.insertAdjacentHTML('afterbegin',ghost);else document.querySelector('.mnew')?.insertAdjacentHTML('afterend',`<div class="mlist" style="margin-top:14px">${ghost}</div>`);
 try{await mc.apply(this,arguments)}finally{MBUSY=false;rerender()}};
const ms=ACT.mstep;if(ms)ACT.mstep=function(b){if(ONLINE()&&Array.isArray(MISS)){const m=MISS.find(x=>x.id===b.dataset.m),t=m&&m.tasks.find(x=>x.id===b.dataset.id);if(t){t.status='done';rerender();API(`/api/tasks/${b.dataset.id}/done`,{method:'POST'}).catch(e=>{t.status='open';toast(e.message);rerender()});return}}return ms.apply(this,arguments)};
const mt=ACT.mstat;if(mt)ACT.mstat=function(b){if(ONLINE()&&Array.isArray(MISS)){const m=MISS.find(x=>x.id===b.dataset.id);if(m){const prev=m.status;m.status=b.dataset.v;if(b.dataset.v==='cancelled'){MSEL=null;toast('Mission cancelled.')}rerender();API('/api/missions/'+b.dataset.id,{method:'PATCH',body:{status:b.dataset.v}}).catch(e=>{m.status=prev;toast(e.message);rerender()});return}}const r=mt.apply(this,arguments);if(b.dataset.v==='cancelled'){MSEL=null;toast('Mission cancelled.')}return r};
/* the old phone page asked people to verify a number for calls that don't exist yet: show the honest page instead */
if(typeof calls==='function'){calls=function(){return PH('Calls and texts','Orion reaches you by email today.')+'<div class="pg70-slot"></div>'}}
if(typeof FAQS!=='undefined')FAQS.forEach(f=>{if(/^Is Orion really free\?/.test(f[0]))f[1]='Yes. Your first Orion is free: chat, voice, email reminders, streaks and the workspace, within fair-use limits. Orion Plus adds a second Orion for $9.99 a month.'});
function briefTidy(){if(routeOf()!=='briefings')return;document.querySelectorAll('label, .tog, .row').forEach(l=>{if(/^\s*Phone call\s*$/.test(l.textContent)&&l.querySelector('input')){l.remove()}})}
const run=()=>{try{noSamples();phonePage();noDesktop();briefTidy()}catch(e){}};
render=(o=>function(){const r=o.apply(this,arguments);run();return r})(render);
new MutationObserver(()=>{clearTimeout(run.t);run.t=setTimeout(run,30)}).observe(document.getElementById('root'),{childList:true,subtree:true});
window.addEventListener('hashchange',()=>setTimeout(run,50));
try{render()}catch(e){}
})();
