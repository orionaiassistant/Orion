/* ui29: "Inside the Orion mind". An interactive architecture view on the landing page,
   plus a final polish pass on landing wording and navigation.
   Everything listed in the diagram is something Orion actually does today; calls and texts are marked as coming soon. */

const MIND_SYS=[
 {id:'in',k:'Inputs',t:'How you reach Orion',icon:'chat',h:'150 196 255',items:['Text conversations','Voice in the app','Files and documents','Apps you connect'],
  d:'Type or talk in the app, add files to your knowledge library, or connect the apps you choose. Phone calls and texts are coming soon.'},
 {id:'models',k:'Model intelligence',t:'The right model for each job',icon:'sparkle',h:'120 160 255',items:['Model routing','Provider choice','Automatic fallback','Picks by capability'],
  d:'Orion runs on its own AI from day one. Connect Claude, ChatGPT or Gemini with your own key and Orion sends each request to a model that can handle it, and switches to another if one is unavailable.'},
 {id:'mem',k:'Context & memory',t:'What Orion knows about you',icon:'brain',h:'176 150 245',items:['Conversation context','Your preferences','Saved information','Projects and missions'],
  d:'Orion keeps the thread of your conversation and remembers what matters. You can see, fix or delete any memory, or turn learning off.'},
 {id:'tools',k:'Tools & actions',t:'What Orion can do, not just say',icon:'grid',h:'64 196 230',items:['Research with sources','Apps you connect','Task execution','Learned workflows'],
  d:'Orion plans, researches and builds plans, charts and checklists. Anything that touches your files, browser or accounts asks for your OK first.'},
 {id:'out',k:'Outputs',t:'What you get back',icon:'check',h:'110 220 170',items:['Conversations','Voice replies','Plans, charts and documents','Insights and analysis','Completed tasks'],
  d:'Clear answers, a workspace that builds itself as you talk, and work that is actually done.'}];
const MIND_CORE={k:'Orion core',t:'One intelligence',d:'Every request passes through the core. It reads the context, chooses the model and tools, applies your mode, and decides what happens next.'};
const MIND_MODE={
 polaris:{focus:'Organization, briefings, scheduling and task management.',how:[['Voice','Brief and decisive. Leads with the next step.'],['Workspace','Today, reminders, briefings and missions up front.'],['Tools first','Reminders, calendar, checklists.']]},
 nova:{focus:'Entrepreneurship, creative problem-solving, product development and strategy.',how:[['Voice','Energetic and generative. Turns ideas into plans.'],['Workspace','Missions, decisions and launch plans up front.'],['Tools first','Name brainstorms, pitches, business model canvas.']]},
 atlas:{focus:'Research, discovery, analysis, learning and complex decisions.',how:[['Voice','Measured. Separates what is known from what is debated.'],['Workspace','Knowledge, research and decision tables up front.'],['Tools first','Research with sources, study plans, comparisons.']]},
 aura:{focus:'Finance, wellness, spirituality and personal growth.',how:[['Voice','Warm and steady, with care on money and health.'],['Workspace','Goals, budgets and reflection up front.'],['Tools first','Budgets, savings plans, breathing, journaling, habits.']]}};
let MIND_SEL=null;

const mindCard=s=>`<button class="mmod" data-a="mind" data-v="${s.id}" style="--c:${s.h}" aria-pressed="false" aria-describedby="mindinfo"><span class="mk">${ic(s.icon,14)} ${s.k}</span><b>${s.t}</b><ul>${s.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="mdesc">${esc(s.d)}</p></button>`;
const mindOverview=()=>`<div class="mi-ov"><span class="eyebrow">How it flows</span><div class="mflow"><span>Inputs</span>${ic('arrow',12)}<span class="c">Orion core</span>${ic('arrow',12)}<span>Models · Memory · Tools</span>${ic('arrow',12)}<span>Useful outputs</span></div><p>Select any part of the system, or one of the four modes, to see what it does.</p></div>`;
function mindInfo(){const id=MIND_SEL;if(!id)return mindOverview();
 const m=SIG.find(x=>x.id===id);
 if(m){const x=MIND_MODE[id];return `<div class="mi-mode" style="--c:${m.h}"><span class="eyebrow">${ic(m.icon,12)} ${m.name} · ${m.role}</span><h4>${esc(x.focus)}</h4><dl>${x.how.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><p class="small">Same Orion, same memory. Switching modes changes how it works with you, not who it is.</p><div class="mi-act"><button class="btn sm" data-a="mindtry" data-v="${m.id}">Try ${m.name} in the demo ${ic('arrow',13)}</button><button class="btn sm ghost" data-a="mind" data-v="">Overview</button></div></div>`}
 const s=id==='core'?MIND_CORE:MIND_SYS.find(x=>x.id===id);if(!s)return mindOverview();
 return `<div class="mi-sys"><span class="eyebrow">${s.k}</span><h4>${esc(s.t)}</h4><p>${esc(s.d)}</p><div class="mi-act"><button class="btn sm ghost" data-a="mind" data-v="">Overview</button></div></div>`}

function mindHTML(){return `<section class="band lmind" id="mind"><div class="wrap">
 <div class="lhd" data-rv><span class="eyebrow">Inside the Orion mind</span><h2>A look inside the Orion mind.</h2><p class="sub">One intelligent platform connecting AI models, memory, tools and adaptive modes into one seamless experience.</p></div>
 <div class="mindwrap" data-rv>
  <div class="mindg" role="group" aria-label="Orion architecture. Select a part to learn more.">
   <svg class="mwires" aria-hidden="true"></svg>
   <div class="mcol min">${mindCard(MIND_SYS[0])}</div>
   <div class="mcol mmid">
    <div class="msys">${MIND_SYS.slice(1,4).map(mindCard).join('')}</div>
    <button class="mcore" data-a="mind" data-v="core" aria-pressed="false" aria-label="Orion core: ${MIND_CORE.d}">${mark('idle',180)}<span class="mclabel"><b>Orion core</b><em>One intelligence</em></span></button>
    <div class="mmodes"><span class="mml">Adaptive modes · one core</span><div class="mmrow">${SIG.filter(m=>m.id!=='orion').map(m=>`<button class="mmode" data-a="mind" data-v="${m.id}" style="--c:${m.h}" aria-pressed="false">${ic(m.icon,14)}<b>${m.name}</b><em>${m.role.replace(/^The /,'')}</em><p class="mdesc">${esc(MIND_MODE[m.id].focus)}</p></button>`).join('')}</div></div>
   </div>
   <div class="mcol mout">${mindCard(MIND_SYS[4])}</div>
  </div>
  <div class="mindinfo" id="mindinfo" aria-live="polite">${mindInfo()}</div>
 </div>
 <div class="mindfoot" data-rv><p>Whether you're planning your day with POLARIS, building with NOVA, exploring with ATLAS, or navigating everyday life with AURA, Orion brings your tools and intelligence together in one place.</p><button class="btn lg" data-a="mindtry" data-v="">Experience Orion ${ic('arrow',16)}</button></div>
</div></section>`}

/* the connectors: thin lines with light moving along them */
function mindWire(){const g=document.querySelector('.mindg'),svg=g&&g.querySelector('.mwires');if(!svg)return;
 if(getComputedStyle(svg).display==='none'){svg.innerHTML='';return}
 const R=g.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${R.width} ${R.height}`);svg.setAttribute('width',R.width);svg.setAttribute('height',R.height);
 const box=el=>{const r=el.getBoundingClientRect();return{l:r.left-R.left,r:r.right-R.left,t:r.top-R.top,b:r.bottom-R.top,cx:(r.left+r.right)/2-R.left,cy:(r.top+r.bottom)/2-R.top}};
 const core=g.querySelector('.mcore .nx')||g.querySelector('.mcore');if(!core)return;const C=box(core),cr=(C.r-C.l)/2;
 const seg=[];const add=(id,d,c)=>seg.push([id,d,c]);
 const inp=box(g.querySelector('.min .mmod')),out=box(g.querySelector('.mout .mmod'));
 add('in',`M${inp.r} ${inp.cy} C${(inp.r+C.l)/2} ${inp.cy} ${(inp.r+C.l)/2} ${C.cy} ${C.cx-cr} ${C.cy}`,MIND_SYS[0].h);
 add('out',`M${C.cx+cr} ${C.cy} C${(C.r+out.l)/2} ${C.cy} ${(C.r+out.l)/2} ${out.cy} ${out.l} ${out.cy}`,MIND_SYS[4].h);
 g.querySelectorAll('.msys .mmod').forEach(el=>{const b=box(el),id=el.dataset.v,a=Math.atan2(b.b-C.cy,b.cx-C.cx),sx=C.cx+Math.cos(a)*cr,sy=C.cy+Math.sin(a)*cr;
  add(id,`M${sx} ${sy} C${sx} ${(sy+b.b)/2} ${b.cx} ${(sy+b.b)/2+6} ${b.cx} ${b.b}`,MIND_SYS.find(x=>x.id===id).h)});
 g.querySelectorAll('.mmode').forEach(el=>{const b=box(el),id=el.dataset.v;
  const lb=box(g.querySelector('.mclabel')),ex=C.cx+(b.cx-C.cx)*.12;add(id,`M${b.cx} ${b.t} C${b.cx} ${(b.t+lb.b)/2} ${ex} ${(b.t+lb.b)/2} ${ex} ${lb.b+4}`,sigOf(id).h)});
 svg.innerHTML=`<defs><filter id="mglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>`+seg.map(([id,d,c],i)=>`<g class="mw" data-w="${id}" style="--c:${c};--dl:${(i*.37)%2.2}s"><path class="base" d="${d}"/><path class="flow" d="${d}" pathLength="100"/><path class="flow glow" d="${d}" pathLength="100" filter="url(#mglow)"/></g>`).join('');
 mindMark()}
function mindMark(){const g=document.querySelector('.mindg');if(!g)return;const id=MIND_SEL;g.classList.toggle('sel',!!id);
 g.querySelectorAll('[data-a=mind]').forEach(b=>{const on=b.dataset.v===id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 g.querySelectorAll('.mw').forEach(w=>w.classList.toggle('on',!!id&&(w.dataset.w===id||id==='core')));
 const orb=g.querySelector('.mcore .nx'),m=SIG.find(x=>x.id===id);if(orb){if(m)orb.dataset.pal=sigPal(m.id);else delete orb.dataset.pal}}
/* on narrow screens the explanation opens right under what you tapped */
function mindPlace(){const info=document.getElementById('mindinfo'),g=document.querySelector('.mindg');if(!info||!g)return;const narrow=matchMedia('(max-width:1040px)').matches;
 let after=g;if(narrow&&MIND_SEL){const el=g.querySelector(`[data-a=mind][data-v="${MIND_SEL}"]`);after=el&&(el.closest('.mmodes')||el.closest('.mmod')||el)||g}
 if(info.previousElementSibling!==after)after.after(info);info.classList.toggle('inl',after!==g)}
ACT.mind=b=>{const v=b.dataset.v||null;MIND_SEL=MIND_SEL===v?null:v;const info=document.getElementById('mindinfo');if(info){info.classList.remove('swap');void info.offsetWidth;info.classList.add('swap');info.innerHTML=mindInfo()}mindMark();mindPlace();
 const orb=document.querySelector('.mcore .nx');if(orb&&MIND_SEL&&!NXC.rm){for(const s of NX_STATES)orb.classList.toggle('s-'+s,s==='thinking');clearTimeout(ACT.mind.t);ACT.mind.t=setTimeout(()=>{for(const s of NX_STATES)orb.classList.toggle('s-'+s,s==='idle')},700)}};
ACT.mindtry=b=>{const id=b.dataset.v;document.getElementById('demo')?.scrollIntoView({behavior:'smooth',block:'start'});if(id&&id!==DEMO_SIG){const x=document.createElement('button');x.dataset.v=id;setTimeout(()=>ACT.dmode(x),350)}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&MIND_SEL&&document.activeElement&&document.activeElement.closest('.lmind')){const x=document.createElement('button');x.dataset.v='';MIND_SEL=null;ACT.mind(x)}});
let MIND_RO=null;
document.addEventListener('transitionend',e=>{if(e.target.closest&&e.target.closest('.lmind')&&e.target.matches('[data-rv]'))mindWire()});
render=(old=>function(){old();if(routeOf()==='home'){MIND_SEL=null;requestAnimationFrame(()=>{mindWire();const g=document.querySelector('.mindg');if(g&&'ResizeObserver' in window){if(MIND_RO)MIND_RO.disconnect();MIND_RO=new ResizeObserver(()=>mindWire());MIND_RO.observe(g)}});if(document.fonts)document.fonts.ready.then(mindWire)}})(render);
render.keep=true;

/* ---------- landing: placement and final wording pass ---------- */
landing=(old=>function(){let h=old();
 /* the architecture comes right after the hero */
 const hEnd=h.indexOf('</section>',h.indexOf('<section class="lhero'))+10;if(hEnd>10)h=h.slice(0,hEnd)+mindHTML()+h.slice(hEnd);
 /* the modes section now shows each mode at work, since the mind section introduced them */
 h=h.replace('<span class="eyebrow">Signature modes</span><h2>One Orion. Four ways to work.</h2>','<span class="eyebrow">Modes in action</span><h2>See each mode at work.</h2>');
 /* honest hero copy: calls and texts are not live yet */
 h=h.replace("Orion talks, texts and calls, remembers what matters, and gets real work done.","Orion talks with you, remembers what matters, and gets real work done.");
 h=h.replace(/<b>Talk, call or text<\/b><p>[^<]*<\/p>/,'<b>Talk or type</b><p>Talk or type in the app. Calls and texts are coming soon.</p>');
 h=h.replace(/<span class="vcall">[\s\S]*?<\/span>/,`<span class="vcall">${ic('phone',13)} Calls and texts · coming soon</span>`);
 /* nav follows the page order */
 h=h.replace(/<nav>[\s\S]*?<a class="tl" href="#ideas">/,`<nav><a class="tl" href="#home" data-a="lgo" data-v="mind">Inside Orion</a><a class="tl" href="#home" data-a="lgo" data-v="modes">Modes</a><a class="tl" href="#home" data-a="lgo" data-v="features">Features</a><a class="tl" href="#home" data-a="lgo" data-v="second">Orion Plus</a><a class="tl" href="#home" data-a="lgo" data-v="demo">Demo</a><a class="tl" href="#ideas">`);
 return h})(landing);
render();
