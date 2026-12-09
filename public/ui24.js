/* ui24: signature modes. One Orion, four ways of working: POLARIS, NOVA, ATLAS, AURA.
   Switching changes the accent, the workspace home, suggestions, navigation emphasis and how Orion answers.
   It never removes a capability, never resets the conversation, and works the same for Free and Plus. */

const SIG=[
 {id:'polaris',name:'POLARIS',role:'The Executive Assistant',line:'Helps you run your day.',h:'91 141 255',icon:'cal',nav:['briefings','goals','missions','desktop'],
  welcome:"Command center is ready: priorities, schedule and briefings, all in one place.",
  prompts:['What should I focus on today?','Plan my week','Show my morning briefing','Remind me to call the dentist Wednesday at noon','Open my calendar','Make a checklist for today']},
 {id:'nova',name:'NOVA',role:'The Innovator',line:'Helps you build your future.',h:'124 112 255',icon:'spark',nav:['missions','desktop','decide','integrations'],
  welcome:"The lab is open. Bring an idea and we'll turn it into a plan.",
  prompts:['Help me launch a business in 30 days','Make a checklist for launching a product','Compare Shopify, Etsy and Amazon on cost and reach','My startup costs: domain $12, hosting $60, ads $300, tools $90','Save a note: product idea','Track my savings']},
 {id:'atlas',name:'ATLAS',role:'The Strategist',line:'Helps you understand the world.',h:'64 190 230',icon:'globe',nav:['knowledge','news','decide','memory'],
  welcome:"Research desk is set. Ask a question and I'll separate what's known from what's debated.",
  prompts:['What are the benefits of eating strawberries?','Compare renting and buying on cost, commute and space','Get ready for my finals','How many days until Christmas?','Research how solar panels work','Save a note: question to explore']},
 {id:'aura',name:'AURA',role:'The Life Guide',line:'Helps you navigate your life.',h:'170 150 245',icon:'sparkle',nav:['goals','memory','briefings','phone'],
  welcome:"Let's take care of the things that matter: money, wellbeing, meaning and growth.",
  areas:[['Finance','chart','60 200 130',['My spending: rent $1450, food $520, transport $180, fun $260','How am I doing on my goals?','Tip on $64.50 at 20%']],
   ['Wellness','heart','240 110 140',['Make me a meal plan','What should I eat to improve my energy?','Run a 10K in 8 weeks']],
   ['Spirituality','sparkle','176 150 245',['Remind me to take 10 minutes to reflect tonight','Save a note: today I am grateful for','Make a checklist for a weekly reflection']],
   ['Personal growth','target','250 190 90',['Show my goals as a chart','Make a checklist for a morning routine','Remind me to text my sister this weekend']]],
  prompts:['Make me a meal plan','My spending: rent $1450, food $520, transport $180, fun $260','Remind me to take 10 minutes to reflect tonight','Make a checklist for a morning routine','Show my goals as a chart']}];
const sigOf=id=>SIG.find(m=>m.id===id)||SIG[0];
const SIG_KEY='orion.sig.v1';
const sigStore=()=>{try{return JSON.parse(localStorage.getItem(SIG_KEY)||'{}')}catch(e){return{}}};
const sigSave=o=>{try{localStorage.setItem(SIG_KEY,JSON.stringify({...sigStore(),...o}))}catch(e){}};
/* start each visit in the default startup mode */
let SIGM=(()=>{const s=sigStore();return sigOf(s.def||s.cur||'polaris').id})();
const curSig=()=>sigOf(SIGM);
Object.assign(ICP,{heart:'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18',spark:'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',target:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'});

/* ---------- apply a mode everywhere ---------- */
const NAV_BASE=NAV2.map(n=>n[0]);
function sigApply(){const m=curSig(),h=document.documentElement;h.dataset.sig=m.id;h.style.setProperty('--sig',m.h);
 /* bring this mode's most useful areas to the top of the menu, after Orion and Suggest a feature */
 const keep=['orion','ideas'],first=m.nav.filter(k=>NAV2.some(n=>n[0]===k)),rest=NAV_BASE.filter(k=>!keep.includes(k)&&!first.includes(k));
 const order=[...keep,...first,...rest];NAV2.sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]))}
function sigSwitch(id,{quiet=false}={}){const before=SIGM;SIGM=sigOf(id).id;sigSave({cur:SIGM});sigApply();
 if(ONLINE())API('/api/prefs',{method:'PUT',body:{mode:SIGM}}).catch(()=>{});
 if(before!==SIGM&&!quiet){const a=S&&S.user&&A();if(a){const note={w:'j',t:`${curSig().name} · ${curSig().role}. ${curSig().welcome} Everything we talked about is still here.`,modeNote:SIGM,acts:[],at:Date.now()};const last=a.chat[a.chat.length-1];if(last&&last.modeNote)a.chat[a.chat.length-1]=note;else a.chat.push(note);save()}
  document.body.classList.remove('sigswap');void document.body.offsetWidth;document.body.classList.add('sigswap');setTimeout(()=>document.body.classList.remove('sigswap'),700);try{ORB.notice()}catch(e){}sigTip()}
 SIG_OPEN=false;render.keep=true;render()}

/* ---------- the selector (chat header, workspace bar, menu and settings all use it) ---------- */
let SIG_OPEN=false;
const sigPill=()=>{const m=curSig();return `<span class="sigw"><button type="button" class="sigpill" data-a="sigmenu" aria-haspopup="listbox" aria-expanded="${SIG_OPEN}" title="Signature mode">${ic(m.icon,13)}<b>${m.name}</b><span aria-hidden="true">▾</span></button>${SIG_OPEN?sigMenu():''}</span>`};
const sigMenu=()=>`<div class="sigmenu" role="listbox" aria-label="Signature mode">${SIG.map(m=>`<button role="option" aria-selected="${m.id===SIGM}" class="${m.id===SIGM?'on':''}" data-a="sigset" data-v="${m.id}" style="--s:${m.h}"><span class="sigi">${ic(m.icon,15)}</span><span><b>${m.name}</b><span>${m.role} · ${m.line}</span></span></button>`).join('')}<a class="mpmore" href="#prefs" data-a="sigclose">${ic('sparkle',12)} Choose your startup mode in Settings</a></div>`;
const sigRail=()=>`<div class="sigrail" role="group" aria-label="Signature mode"><span class="sigrh">Mode</span><div class="sigseg">${SIG.map(m=>`<button class="${m.id===SIGM?'on':''}" data-a="sigset" data-v="${m.id}" style="--s:${m.h}" title="${m.name}: ${m.role}" aria-pressed="${m.id===SIGM}">${ic(m.icon,15)}<span>${m.name}</span></button>`).join('')}</div></div>`;
Object.assign(ACT,{sigmenu:()=>{SIG_OPEN=!SIG_OPEN;sigPaint()},sigclose:()=>{SIG_OPEN=false;sigPaint()},sigset:b=>sigSwitch(b.dataset.v)});
document.addEventListener('click',e=>{if(SIG_OPEN&&e.target.isConnected&&!e.target.closest('.sigw')){SIG_OPEN=false;sigPaint()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&SIG_OPEN){SIG_OPEN=false;sigPaint()}});
function sigPaint(){for(const host of document.querySelectorAll('.jhead,.wbar')){let w=host.querySelector('.sigw');const html=sigPill();if(w)w.outerHTML=html;else{const ref=host.classList.contains('jhead')?host.querySelector('.jht'):host.querySelector('.wtabs');ref?ref.insertAdjacentHTML('afterend',html):host.insertAdjacentHTML('beforeend',html)}}
 const rail=document.querySelector('.rail');if(rail){rail.querySelector('.sigrail')?.remove();const sw=rail.querySelector('.psw');(sw||rail.querySelector('.brand')).insertAdjacentHTML('afterend',sigRail())}}

/* ---------- mode-aware workspace home, suggestions and welcome ---------- */
emptyHTML=function(a){const m=curSig(),chip=t=>`<button class="chip" data-a="sug" data-t="${esc(t)}">${esc(t)}</button>`;
 const reminders=(a.reminders||[]).filter(r=>!r.done).sort((x,y)=>x.at-y.at).slice(0,3),goals=(a.goals||[]).slice(0,3),miss=(XS().missions||[]).filter(x=>x.status==='active').slice(0,3);
 const gbar=g=>{const p=Math.min(100,Math.round((g.cur||0)/(g.target||1)*100));return `<div class="shg"><span>${esc(g.title)}</span><span class="small">${p}%</span><div class="bar"><i style="width:${p}%"></i></div></div>`};
 const head=`<div class="shead">${mark('idle',56)}<div><span class="eyebrow">${m.name} · ${m.role}</span><h3>${esc(m.welcome)}</h3></div></div>`;
 let body='';
 if(m.id==='polaris')body=`<div class="shgrid"><div class="shc"><h4>${ic('cal',14)} Today</h4><p class="shbig">${new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p>${reminders.length?reminders.map(r=>`<div class="shrow"><i></i><span>${esc(r.text)}</span><span class="small">${fmtD(r.at)}</span></div>`).join(''):'<p class="small">No reminders due.</p>'}</div>
  <div class="shc"><h4>${ic('target',14)} Priorities</h4>${goals.length?goals.map(gbar).join(''):'<p class="small">Add a goal to track it here.</p>'}</div>
  <div class="shc wide"><h4>${ic('spark',14)} Shortcuts</h4><div class="chips">${m.prompts.map(chip).join('')}</div></div></div>`;
 else if(m.id==='nova')body=`<div class="shgrid"><div class="shc wide"><h4>${ic('flag',14)} Build something</h4><div class="shtiles">${[['flag','Start a venture','Help me launch a business in 30 days'],['list','Build plan','Make a checklist for launching a product'],['calc','Compare options','Compare Shopify, Etsy and Amazon on cost and reach'],['chart','Cost breakdown','My startup costs: domain $12, hosting $60, ads $300, tools $90']].map(([i,t,q])=>`<button class="sht" data-a="sug" data-t="${esc(q)}"><span>${ic(i,18)}</span><b>${t}</b><span class="small">${esc(q)}</span></button>`).join('')}</div></div>
  <div class="shc wide"><h4>${ic('flag',14)} Projects in motion</h4>${miss.length?miss.map(x=>`<a class="shrow" href="#missions"><i></i><span>${esc(x.objective)}</span></a>`).join(''):'<p class="small">No projects yet. Start a venture above, or open Missions.</p>'}</div></div>`;
 else if(m.id==='atlas')body=`<div class="shgrid"><div class="shc wide"><h4>${ic('globe',14)} Explore</h4><div class="shtiles">${[['book','Health and science','What are the benefits of eating strawberries?'],['calc','Weigh a decision','Compare renting and buying on cost, commute and space'],['flag','Learning plan','Get ready for my finals'],['globe','Deep research','Research how solar panels work']].map(([i,t,q])=>`<button class="sht" data-a="sug" data-t="${esc(q)}"><span>${ic(i,18)}</span><b>${t}</b><span class="small">${esc(q)}</span></button>`).join('')}</div></div>
  <div class="shc"><h4>${ic('book',14)} Your library</h4><p class="small">Saved research and sources live in Knowledge.</p><a class="btn sm ghost" href="#knowledge">Open Knowledge</a></div><div class="shc"><h4>${ic('brain',14)} How ATLAS answers</h4><p class="small">The short answer first, then the evidence, what's uncertain, and what it means for you.</p></div></div>`;
 else body=`<div class="shgrid aura">${m.areas.map(([t,i,h,qs])=>`<div class="shc area" style="--a:${h}"><h4><span class="ari">${ic(i,15)}</span>${t}</h4>${qs.map(q=>`<button class="shq" data-a="sug" data-t="${esc(q)}">${esc(q)}</button>`).join('')}</div>`).join('')}</div><p class="small shsafe">${ic('shield',12)} AURA shares general guidance, not medical, financial or legal advice. For big decisions, talk to a professional.</p>`;
 return `<div class="wempty shome sig-${m.id}" style="grid-column:1/-1">${head}${body}</div>`};
suggs=(old=>function(a){const s=old(a);if(CALL.on)return s;const m=curSig();return [...new Set([...(ensureWS(a).panels.length?s.slice(0,3):[]),...m.prompts,...s])].slice(0,9)})(suggs);
/* the mode-switch note renders as a quiet divider, not a chat bubble */
msgHTML=(old=>function(a,m,i,last){if(m.w==='j'&&m.modeNote){const s=sigOf(m.modeNote);return `<div class="sigdiv" style="--s:${s.h}"><i></i><span>${ic(s.icon,12)} ${s.name} · ${s.role}</span><i></i></div>`}return old(a,m,i,last)})(msgHTML);

/* ---------- settings: modes and startup mode ---------- */
prefs=(old=>function(){let h=old();const st=sigStore().def||'polaris';
 const sec=`<section class="card ps" id="ps-modes"><div class="ch"><h3><span class="ptile">${ic('sparkle',15)}</span>Signature modes</h3></div><p class="small" style="margin:-4px 0 14px">Four ways for Orion to work. Switch anytime from chat or the menu; your conversation stays. All modes are included with Free and Plus.</p>
 <div class="sigcards">${SIG.map(m=>`<button class="sigcard${m.id===SIGM?' on':''}" data-a="sigset" data-v="${m.id}" style="--s:${m.h}"><span class="sigi">${ic(m.icon,18)}</span><b>${m.name}</b><span class="small">${m.role}</span><span class="sigl">${m.line}</span>${m.id===SIGM?'<span class="pill ok">Active</span>':''}</button>`).join('')}</div>
 <div class="srow" style="margin-top:12px"><span><b>Startup mode</b><span class="small">Orion opens in this mode each time.</span></span><select data-sigdef aria-label="Startup mode">${SIG.map(m=>`<option value="${m.id}" ${m.id===st?'selected':''}>${m.name} · ${m.role}</option>`).join('')}</select></div></section>`;
 h=h.replace('<div class="pnav">','<div class="pnav"><button class="chip" data-a="psgo" data-v="modes">Modes</button>');const i=h.indexOf('<section class="card ps"');return i<0?h+sec:h.slice(0,i)+sec+h.slice(i)})(prefs);
document.addEventListener('change',e=>{if(e.target.matches('[data-sigdef]')){sigSave({def:e.target.value});if(ONLINE())API('/api/prefs',{method:'PUT',body:{modeDefault:e.target.value}}).catch(()=>{});toast(`Orion will start in ${sigOf(e.target.value).name}`)}});

/* ---------- one tip the first time each mode is used ---------- */
const SIG_TIPS={polaris:'POLARIS puts priorities, schedule and briefings up front. Try "What should I focus on today?"',nova:'NOVA is built for ideas and projects. Start a venture or compare tools from the workspace.',atlas:'ATLAS answers with evidence and says what is uncertain. Your saved research lives in Knowledge.',aura:'AURA has four areas: Finance, Wellness, Spirituality and Personal growth. Pick one in the workspace.'};
function sigTip(){const s=sigStore(),seen=s.tips||{};if(seen[SIGM])return;seen[SIGM]=1;sigSave({tips:seen});document.querySelector('.tipc')?.remove();
 document.body.insertAdjacentHTML('beforeend',`<div class="tipc" role="status" style="--hue:${curSig().h}"><span class="tipi">${ic(curSig().icon,14)}</span><p><b>${curSig().name}</b> ${SIG_TIPS[SIGM]}</p><button class="xs" data-a="sigtipok">Got it</button></div>`)}
ACT.sigtipok=()=>document.querySelector('.tipc')?.remove();

/* ---------- landing: the four modes, briefly ---------- */
landing=(old=>function(){const h=old(),strip=`<div class="sigstrip">${SIG.map(m=>`<div class="sigs" style="--s:${m.h}"><span class="sigi">${ic(m.icon,16)}</span><b>${m.name}</b><span>${m.line}</span></div>`).join('')}</div>`;
 return h.replace('<p class="captrust">',`<h3 class="sigsh">Four signature modes, one Orion</h3>${strip}<p class="captrust">`)})(landing);

/* ---------- wire up ---------- */
sigApply();
render=(old=>function(){old();if(S&&S.user&&APP_ROUTES.includes(routeOf()))sigPaint();document.querySelectorAll('[data-a=m5del]:not([aria-label])').forEach(b=>b.setAttribute('aria-label','Delete this memory'))})(render);
render.keep=true;render();
