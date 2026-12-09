/* ui22: investor-ready polish.
   - A short landing page: hero → live demo → what it does → second Orion → sign up.
   - A live demo that runs the real Orion engine in a sandbox, and carries the conversation into a new account.
   - Minimal sound: a few soft chimes for things that truly matter (needs you, done, error, calls). Can be turned off.
   - A five-step welcome tour, then one-time tips as people discover each area.
   - A model picker in the composer and a collapsible context panel in chat.
   - Second Orion checkout through Stripe when online. */

/* ======================= sound ======================= */
const SND_KEY='orion.sound.v1';
const sndOn=()=>{try{return localStorage.getItem(SND_KEY)!=='off'}catch(e){return true}};
let SND_AC=null;const SND_LAST={};
const sndCtx=()=>{if(!SND_AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;SND_AC=new C()}if(SND_AC.state==='suspended')SND_AC.resume();return SND_AC};
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{if(sndOn()&&!SND_AC)sndCtx()},{once:true,passive:true}));
/* soft sine tones with a bell-like decay; quiet by design */
function tone(ac,f,t0,d,v=.05,type='sine',f2=null){const o=ac.createOscillator(),g=ac.createGain(),h=ac.createOscillator(),hg=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d*.8);
 h.type='sine';h.frequency.setValueAtTime(f*2.01,t0);hg.gain.setValueAtTime(0,t0);hg.gain.linearRampToValueAtTime(v*.18,t0+.01);hg.gain.exponentialRampToValueAtTime(.0001,t0+d*.5);
 g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.012);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);h.connect(hg);g.connect(ac.destination);hg.connect(ac.destination);o.start(t0);h.start(t0);o.stop(t0+d+.05);h.stop(t0+d+.05)}
const CHIMES={
 attention:ac=>{const t=ac.currentTime;tone(ac,659.3,t,.5,.045);tone(ac,880,t+.13,.7,.04)},          // needs your OK
 success:ac=>{const t=ac.currentTime;tone(ac,1046.5,t,.55,.03);tone(ac,1318.5,t+.08,.6,.028);tone(ac,1568,t+.16,.9,.025)}, // work finished
 error:ac=>{const t=ac.currentTime;tone(ac,392,t,.45,.04,'sine',349.2)},                             // something failed
 callstart:ac=>{const t=ac.currentTime;tone(ac,587.3,t,.35,.04);tone(ac,880,t+.1,.5,.035)},
 callend:ac=>{const t=ac.currentTime;tone(ac,880,t,.35,.035);tone(ac,587.3,t+.1,.5,.03)},
 reminder:ac=>{const t=ac.currentTime;tone(ac,1174.7,t,1.1,.035);tone(ac,1760,t,.6,.012)}};
function chime(kind){if(!sndOn()||document.hidden)return;const now=Date.now();if(now-(SND_LAST[kind]||0)<1800||now-(SND_LAST.any||0)<600)return;SND_LAST[kind]=SND_LAST.any=now;const ac=sndCtx();if(ac&&CHIMES[kind])try{CHIMES[kind](ac)}catch(e){}}
window.chime=chime;
/* the orb's state machine already knows when something matters */
{const set0=ORB.set.bind(ORB);let prev='idle';ORB.set=function(st,ms){const was=prev;set0(st,ms);const now=this.st;prev=now;
 if(now==='approval'&&was!=='approval')chime('attention');else if(now==='error'&&was!=='error')chime('error');
 else if(now==='done'&&(was==='executing'||ORB._big)){chime('success');ORB._big=false}}}
/* missions finishing and providers connecting are worth a chime even from idle */
ACT.mstep=(old=>async b=>{const r=await old(b);try{const m=(ONLINE()?(MISS||[]):XS().missions).find(x=>x.id===b.dataset.m);if(m&&m.status==='done')chime('success')}catch(e){}return r})(ACT.mstep);
ACT.ciput=(old=>async b=>{await old(b);if(document.querySelector('.cimsg.ok'))chime('success')})(ACT.ciput);
/* calls: a tone when a call connects and when it ends */
{let wasOn=false;setInterval(()=>{const on=!!(CALL&&CALL.on&&CALL.state==='connected');if(on!==wasOn){chime(on?'callstart':'callend');wasOn=on}},400)}

/* ======================= per-orb palette (for showing two different Orions) ======================= */
const OPAL={polaris:{mid:[92,148,255],deep:[6,16,52],glow:[84,146,255],tint:[196,220,255],core:[236,244,255]},aurora:{mid:[52,206,182],deep:[3,30,40],glow:[64,214,190],tint:[196,255,238],core:[226,255,248]},nebula:{mid:[146,116,255],deep:[20,10,56],glow:[150,120,255],tint:[226,212,255],core:[240,232,255]},ember:{mid:[246,160,82],deep:[44,18,8],glow:[255,168,92],tint:[255,228,196],core:[255,244,228]},lunar:{mid:[170,186,214],deep:[16,20,32],glow:[196,208,232],tint:[236,242,252],core:[246,248,252]}};
nxDraw=(old=>function(o,now){const pal=o.el.dataset.pal;if(!pal||!OPAL[pal])return old(o,now);const keep=NXC.col;NXC.col={...keep,...OPAL[pal]};try{old(o,now)}finally{NXC.col=keep}})(nxDraw);
const orbAs=(st,z,pal)=>mark(st,z).replace('class="nx nxc',`data-pal="${pal}" class="nx nxc`);

/* ======================= landing: short and focused on signing up ======================= */
const DEMO_PROMPTS=[['Plan my week','cal'],['Make a packing list for Hawaii','list'],['My spending: rent $1450, food $520, transport $180, fun $260','chart'],['Compare three gyms: Northside $39, Peak $55, City Fit $29','calc'],['What are the benefits of eating strawberries?','book'],['Remind me to call mom tomorrow at 5','bell']];
let DEMO=null,DEMO_N=0;
function demoInit(){if(DEMO)return DEMO;const a=mkA({name:'Orion',focus:['money','organized','fitness']});seed(a);a.chat=[];ensureWS(a).panels=[];DEMO=a;return a}
const demoMsgs=()=>{const a=demoInit();if(!a.chat.length)return `<div class="dm o">${mark('idle',22)}<div class="db">Hi! I'm Orion. Try one of these, or type your own. Nothing here is saved until you sign up.</div></div>`;
 return a.chat.slice(-6).map(m=>m.w==='u'?`<div class="dm u"><div class="db">${esc(m.t)}</div></div>`:`<div class="dm o">${mark('idle',22)}<div class="db">${esc(String(m.t).replace(/^⁣.*/,'…'))}${m.acts&&m.acts.length?`<div class="dacts">${m.acts.map(x=>`<span>${ic('check',11)} ${esc(x)}</span>`).join('')}</div>`:''}</div></div>`).join('')};
const demoStage=()=>{const a=demoInit(),ps=ensureWS(a).panels;return ps.length?panelHTML(a,ps[0],{demo:true}):`<div class="dstage-empty">${mark('idle',96)}<p>Results show up here: plans, charts, checklists and comparisons.</p></div>`};
function demoSend(t){t=String(t||'').trim();if(!t)return;const a=demoInit();const keepA=S.assistants,keepC=S.cur,keepU=S.user;
 a.chat.push({w:'u',t,at:Date.now()});let res;try{S.assistants=[a];S.cur=0;if(!S.user)S.user={name:'Guest',guest:true,tz:TZ};res=brain(a,t,'chat')}catch(e){res={r:"I couldn't do that one in the demo. Sign up free and try it in your own Orion.",acts:[]}}finally{S.assistants=keepA;S.cur=keepC;S.user=keepU;save()}
 const ps=ensureWS(a).panels;if(res.pid){const i=ps.findIndex(p=>p.id===res.pid);if(i>0)ps.unshift(...ps.splice(i,1))}
 a.chat.push({w:'j',t:String(res.r||'').replace(/^⁣.*/,'Done.'),acts:res.acts||[],at:Date.now()});DEMO_N++;
 const o=document.querySelector('.ldemo .dorb .nx');if(o){for(const s of NX_STATES)o.classList.toggle('s-'+s,s==='thinking');setTimeout(()=>{for(const s of NX_STATES)o.classList.toggle('s-'+s,s==='done');setTimeout(()=>o.classList.remove('s-done'),1400);o.classList.add('s-idle')},650)}
 demoPaint()}
function demoPaint(){const m=document.querySelector('.dmsgs'),st=document.querySelector('.dstage'),nudge=document.querySelector('.dnudge');if(!m)return;m.innerHTML=demoMsgs();m.scrollTop=m.scrollHeight;st.innerHTML=demoStage();try{drawCharts(st)}catch(e){}if(nudge)nudge.classList.toggle('on',DEMO_N>=2)}
ACT.demo=b=>demoSend(b.dataset.t);
ACT.demosave=()=>{try{const a=demoInit();sessionStorage.setItem('orion.demo',JSON.stringify({chat:a.chat,panels:ensureWS(a).panels}))}catch(e){}location.hash='join'};
document.addEventListener('submit',e=>{if(e.target.dataset.form==='ldemo'){e.preventDefault();const i=e.target.querySelector('input');demoSend(i.value);i.value=''}});
/* keep the demo conversation when someone signs up */
function demoImport(){let d;try{d=JSON.parse(sessionStorage.getItem('orion.demo')||'null')}catch(e){}if(!d||!S.user||S.user.guest||!S.assistants.length)return;const a=A();ensureWS(a);a.chat.push(...d.chat.map(m=>({...m,via:'chat'})));a.ws.panels.unshift(...d.panels.map(p=>({...p,id:'p'+uid(),seen:true})));sessionStorage.removeItem('orion.demo');save();setTimeout(()=>toast('Your demo conversation is saved in your Orion'),300)}

const CAPS2=[['sparkle','91 141 255','Its own AI, plus any model you like','Orion thinks with its own models. Connect Claude, ChatGPT or Gemini if you want more.'],['brain','176 128 255','Memory you control','Remembers what matters to you. See, fix or delete anything.'],['phone','60 200 130','Voice, calls and texts','Talk in the app, get a call on your schedule, or just text it.'],['flag','156 124 255','Missions and agents','Give it a goal. It plans the steps and works through them with you.'],['monitor','70 190 240','Gets real work done','Organizes files and works in your browser, only after you approve.'],['layers','250 190 90','A visual workspace','Charts, plans, checklists and comparisons appear as you talk.']];
landing=function(){const lp=+S.admin.price||5,price=`$${lp%1?lp.toFixed(2):lp}`;
 return `<header class="lnav"><a class="brand" href="#home">${mark('idle',28)}<span>Orion</span></a><nav><a class="tl" href="#home" data-a="lgo" data-v="demo">Demo</a><a class="tl" href="#home" data-a="lgo" data-v="features">Features</a><a class="tl" href="#home" data-a="lgo" data-v="second">Second Orion</a><a class="tl" href="#ideas">Suggest a feature</a><a class="tl" href="#signin">Sign in</a><a class="btn sm" href="#join">Get started free</a></nav></header>
 <section class="lhero lh2"><div class="lh2g"><div class="lh2t"><span class="eyebrow">Meet Orion</span><h1>Your own personal assistant.</h1><p class="lh2s">Orion talks, texts and calls, remembers what matters, and gets real work done. It runs on its own AI, so there's nothing else to sign up for.</p>
  <div class="lh2c"><a class="btn lg" href="#join">Get started free ${ic('arrow',16)}</a><button class="btn lg ghost" data-a="lgo" data-v="demo">Try the live demo</button></div>
  <div class="lh2tr"><span>${ic('check',14)} Free to start</span><span>${ic('check',14)} No credit card</span><span>${ic('check',14)} No AI accounts or keys</span></div></div>
  <div class="hmark">${mark('idle',260)}<div class="hstat" data-s="idle"><i></i><span>Ready when you are</span></div></div></div></section>
 <section class="band ldemo" id="demo"><div class="wrap"><div class="lhd"><span class="eyebrow">Live demo</span><h2>Try it right here.</h2><p class="sub">This is the real Orion engine. Pick a prompt or type your own.</p></div>
  <div class="dgrid"><div class="dchat"><div class="dhead"><span class="dorb">${mark('idle',34)}</span><b>Orion</b><span class="small">Demo · not saved</span></div><div class="dmsgs" aria-live="polite">${demoMsgs()}</div>
   <div class="dchips">${DEMO_PROMPTS.map(([t,i])=>`<button class="chip" data-a="demo" data-t="${esc(t)}">${ic(i,13)} ${esc(t.length>34?t.slice(0,32)+'…':t)}</button>`).join('')}</div>
   <form class="dform" data-form="ldemo"><input maxlength="200" placeholder="Ask Orion anything…" aria-label="Message the demo"><button class="send" aria-label="Send">${ic('arrow',16)}</button></form></div>
   <div class="dside"><div class="dstage">${demoStage()}</div><div class="dnudge${DEMO_N>=2?' on':''}"><div><b>Like it? Make it yours.</b><span>Sign up free and this conversation comes with you.</span></div><button class="btn" data-a="demosave">Save and get started</button></div></div></div></div></section>
 <section class="band alt" id="features"><div class="wrap"><div class="lhd"><span class="eyebrow">What Orion does</span><h2>Simple to start. Powerful as you grow.</h2></div>
  <div class="capg">${CAPS2.map(([i,h,t,d])=>`<div class="capc" style="--h:${h}"><span class="capi">${ic(i,20)}</span><b>${t}</b><p>${d}</p></div>`).join('')}</div>
  <p class="captrust">${ic('shield',14)} You stay in charge: Orion asks before it sends, buys or deletes anything, and you can pause it anytime.</p></div></section>
 <section class="band" id="second"><div class="wrap"><div class="sg2"><div class="sg2v"><div class="sg2o">${orbAs('idle',150,'polaris')}<b>Orion</b><span>Your everyday assistant</span></div><div class="sg2link"><i></i><span>Work together</span><i></i></div><div class="sg2o">${orbAs('idle',150,'lunar')}<b>Nova</b><span>Your second Orion</span></div></div>
  <div class="sg2t"><span class="eyebrow">The only upgrade</span><h2>Add a second Orion.</h2><p class="sub">Two independent assistants, each with its own name, personality, instructions and memory.</p>
  <ul class="sg2l"><li>${ic('users',16)} Keep both, say one for life and one for work, or set one up for someone you care about</li><li>${ic('layers',16)} Split responsibilities and let them work in parallel</li><li>${ic('shield',16)} One can double-check the other's answers</li><li>${ic('brain',16)} Separate memory, so nothing gets mixed up</li></ul>
  <div class="sg2p"><div><b>${price}</b><span>/month</span></div><a class="btn lg" href="#join" data-a="want2">Get started</a></div><p class="small">Your first Orion is free. Cancel the second anytime.</p></div></div></div></section>
 <section class="band final lfin"><div class="wrap">${mark('idle',120)}<h2>Meet your Orion.</h2><p class="sub">It takes about a minute. Free, no credit card, and no other AI accounts.</p><a class="btn lg" href="#join">Get started free ${ic('arrow',16)}</a></div></section>
 <footer class="lfoot"><div class="wrap"><span class="brand">${mark('idle',22)} Orion</span><span class="small">© ${new Date().getFullYear()} Orion</span><nav><a href="#ideas">Suggest a feature</a><a href="#signin">Sign in</a><a href="#orion">Explore with sample data</a></nav></div></footer>
 <div class="mcta" id="mcta"><a class="btn" href="#join">Get started free</a><button class="btn ghost" data-a="lgo" data-v="demo">Try it</button></div>`};
ACT.lgo=b=>{const e=document.getElementById(b.dataset.v);if(e)e.scrollIntoView({behavior:'smooth',block:'start'})};
ACT.want2=()=>{try{sessionStorage.setItem('orion.want2','1')}catch(e){}};
Object.assign(ICP,{arrow:'M5 12h14M13 6l6 6-6 6',brain:'M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',users:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6',bell:'M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 21h4'});

/* ======================= welcome tour ======================= */
const TOUR_KEY='orion.tour.v1',TIPS_KEY='orion.tips.v1';
const TOUR=[
 {st:'idle',t:'Meet Orion',d:'This is your North Star. Its light shows what Orion is doing: cyan when it listens, violet when it thinks, aqua when it works, amber when it needs you.',v:'states'},
 {st:'thinking',t:'Just ask',d:'Type, talk or call. Orion answers with its own AI. You can also connect Claude, ChatGPT or Gemini later and pick a model from the composer.',v:'compose'},
 {st:'listening',t:'Voice and agents',d:'Tap Call to talk out loud. Add a second Orion to split work or double-check answers.',v:'agents'},
 {st:'done',t:'It remembers',d:'Tell Orion what matters and it remembers. You can see, fix or delete anything in Memory, or pause learning.',v:'memory'},
 {st:'executing',t:'Hand it a job',d:'Give it a goal or a task. Plans, charts and checklists appear in your workspace. Try one:',v:'try'}];
let TI=0;
function tourHTML(){const s=TOUR[TI],last=TI===TOUR.length-1;
 const vis={states:`<div class="tvs">${[['listening','64 214 236','Listening'],['thinking','156 124 255','Thinking'],['executing','52 224 176','Working'],['approval','255 186 96','Needs you']].map(([k,c,l])=>`<span style="--c:${c}"><i></i>${l}</span>`).join('')}</div>`,
  compose:`<div class="tvc"><span class="tvm">${ic('sparkle',12)} Orion ▾</span><span class="tvi">Plan my week…</span><span class="tvs2">${ic('arrow',14)}</span></div>`,
  agents:`<div class="tva">${orbAs('idle',58,'polaris')}<i></i>${orbAs('idle',58,'lunar')}</div>`,
  memory:`<div class="tvmem"><span>${ic('brain',13)} Prefers short briefings on weekdays</span><span>${ic('brain',13)} Sister's birthday is March 3</span></div>`,
  try:`<div class="tvt">${['Plan my week','Make a packing list for Hawaii','Track my savings'].map(t=>`<button class="chip" data-a="tourtry" data-t="${t}">${t}</button>`).join('')}</div>`}[s.v];
 return `<div class="tour" role="dialog" aria-modal="true" aria-labelledby="tourt"><div class="tcard"><button class="tx" data-a="tourskip" aria-label="Skip the tour">${ic('x',16)}</button><div class="torb">${mark(s.st,120)}</div><span class="tstep">Step ${TI+1} of ${TOUR.length}</span><h2 id="tourt">${s.t}</h2><p>${s.d}</p>${vis}
 <div class="tdots">${TOUR.map((_,i)=>`<i class="${i===TI?'on':''}"></i>`).join('')}</div><div class="tbtns"><button class="btn ghost" data-a="tourskip">Skip</button><span style="flex:1"></span>${TI?'<button class="btn ghost" data-a="tourback">Back</button>':''}<button class="btn" data-a="${last?'tourdone':'tournext'}">${last?'Finish':'Next'}</button></div></div></div>`}
function tourOpen(){TI=0;document.querySelector('.tour')?.remove();document.body.insertAdjacentHTML('beforeend',tourHTML());document.querySelector('.tour .btn:last-child')?.focus()}
const tourPaint=()=>{const t=document.querySelector('.tour');if(t){t.outerHTML=tourHTML();document.querySelector('.tour .tbtns .btn:last-child')?.focus()}};
const tourClose=()=>{try{localStorage.setItem(TOUR_KEY,'done')}catch(e){}document.querySelector('.tour')?.remove()};
Object.assign(ACT,{tournext:()=>{TI=Math.min(TOUR.length-1,TI+1);tourPaint()},tourback:()=>{TI=Math.max(0,TI-1);tourPaint()},tourskip:tourClose,tourdone:()=>{tourClose();chime('success')},
 tourtry:b=>{tourClose();location.hash='orion';setTimeout(()=>{const i=document.getElementById('jin');if(i){i.value=b.dataset.t;i.form.requestSubmit()}},400)},tour:()=>tourOpen()});
addEventListener('keydown',e=>{if(!document.querySelector('.tour'))return;if(e.key==='Escape')tourClose();if(e.key==='ArrowRight')ACT.tournext();if(e.key==='ArrowLeft')ACT.tourback()});
Object.assign(ICP,{x:'M6 6l12 12M18 6L6 18'});
/* one-time tips the first time someone opens an area */
const TIPS={missions:'Give Orion a goal. It turns it into milestones you can tick off, and learns plans that work.',desktop:'Pair the browser extension or desktop app to let Orion work on your computer, only after you approve each task.',memory:'Everything here is editable. Pin what matters, delete what doesn\'t, or pause learning.',integrations:'Orion works on its own. Connect apps only if you want them.',second:'A second Orion has its own name, instructions and memory.',prefs:'Make the orb yours in "Your Orion", and turn chimes on or off in Sound.',goals:'Ask "How am I doing on my goals?" in chat for a chart.',activity:'Everything Orion did or asked about shows up here.'};
function tipMaybe(){if(!S||!S.user||document.querySelector('.tour'))return;let seen={};try{seen=JSON.parse(localStorage.getItem(TIPS_KEY)||'{}');if(localStorage.getItem(TOUR_KEY)!=='done')return}catch(e){}const r=routeOf();if(!TIPS[r]||seen[r])return;
 document.querySelector('.tipc')?.remove();document.body.insertAdjacentHTML('beforeend',`<div class="tipc" role="status"><span class="tipi">${ic('sparkle',14)}</span><p><b>Tip</b> ${TIPS[r]}</p><button class="xs" data-a="tipok" data-r="${r}">Got it</button></div>`)}
ACT.tipok=b=>{try{const s=JSON.parse(localStorage.getItem(TIPS_KEY)||'{}');s[b.dataset.r]=1;localStorage.setItem(TIPS_KEY,JSON.stringify(s))}catch(e){}document.querySelector('.tipc')?.remove()};

/* ======================= composer: pick a model ======================= */
let MP_OPEN=false;
function modelChip(){const pr=ciPrefs(),conn=ONLINE()&&CI&&CI.providers?CI.providers.filter(p=>p.connected):[];const label=pr.mode==='orion'?'Orion':pr.mode==='enhanced'?'Auto':((PROV.find(p=>p.id===pr.preferred)||{}).name||'Custom');
 return `<button type="button" class="mpick" data-a="mpick" aria-haspopup="listbox" aria-expanded="${MP_OPEN}">${ic('sparkle',12)} ${esc(label)} <span aria-hidden="true">▾</span></button>${MP_OPEN?`<div class="mpmenu" role="listbox">
  <button role="option" data-a="mpset" data-v="orion" class="${pr.mode==='orion'?'on':''}"><b>Orion</b><span>Its own AI. Nothing leaves Orion.</span></button>
  <button role="option" data-a="mpset" data-v="enhanced" class="${pr.mode==='enhanced'?'on':''}" ${conn.length?'':'disabled'}><b>Auto</b><span>${conn.length?'Orion picks the best connected model':'Connect a model to use this'}</span></button>
  ${PROV.map(p=>{const c=conn.find(x=>x.id===p.id);return `<button role="option" data-a="mpset" data-v="p:${p.id}" class="${pr.mode==='custom'&&pr.preferred===p.id?'on':''}" ${c?'':'disabled'}><b>${p.name}</b><span>${c?'Connected · your key':'Not connected'}</span></button>`}).join('')}
  <a class="mpmore" href="#prefs" data-a="mpclose">${ic('plug',12)} Connect models in Settings</a></div>`:''}`}
ACT.mpick=()=>{MP_OPEN=!MP_OPEN;if(ONLINE())ciLoad();paintMP()};ACT.mpclose=()=>{MP_OPEN=false;paintMP()};
ACT.mpset=async b=>{const v=b.dataset.v;MP_OPEN=false;if(!ONLINE()){toast('Orion is using its own AI.');paintMP();return}try{await API('/api/ai/mode',{method:'PUT',body:v.startsWith('p:')?{mode:'custom',preferred:v.slice(2),allowed:[v.slice(2)]}:{mode:v}});CI=null;ciLoad()}catch(e){toast(e.message)}paintMP()};
function paintMP(){const f=document.getElementById('composer');if(!f)return;let w=f.querySelector('.mpw');if(!w){w=document.createElement('span');w.className='mpw';f.insertBefore(w,f.querySelector('#jin'))}w.innerHTML=modelChip()}
document.addEventListener('click',e=>{if(MP_OPEN&&e.target.isConnected&&!e.target.closest('.mpw')){MP_OPEN=false;paintMP()}});
/* hide the sticky mobile CTA while the visitor is using the demo */
const DEMO_IO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(x=>document.body.classList.toggle('indemo',x.isIntersecting)),{threshold:.25}):null;

/* ======================= chat: collapsible context panel ======================= */
const CTX_KEY='orion.ctx.v1';let CTX=(()=>{try{return localStorage.getItem(CTX_KEY)==='open'}catch(e){return false}})();
function ctxHTML(){const a=A(),x=XS(),miss=(ONLINE()?(MISS||[]):x.missions).filter(m=>m.status==='active').slice(0,4),tasks=ONLINE()?(DSK?.tasks||ORB.remote||[]):x.tasks,pend=tasks.filter(t=>t.status==='awaiting_approval'),run=tasks.filter(t=>['queued','running'].includes(t.status));
 const notes=(a.memory||[]).filter(m=>m.cat==='Note').slice(0,4),panels=(ensureWS(a).panels||[]).slice(0,4),act=x.activity.slice(0,5);
 const prog=m=>{const ts=m.steps||m.tasks||[];const d=ts.filter(t=>t.done||t.status==='done').length;return ts.length?Math.round(d/ts.length*100):0};
 const sec=(t,ico,body,link)=>`<div class="ctxs"><h4>${ic(ico,13)} ${t}${link?`<a href="${link}">See all</a>`:''}</h4>${body}</div>`;
 return `<aside class="ctxd" aria-label="Context"><div class="ctxh"><b>Context</b><button class="xs" data-a="ctxt" aria-label="Close context panel">${ic('x',14)}</button></div>
 ${sec('Waiting for you','bell',pend.length?pend.map(t=>`<div class="ctxi"><span>${esc(t.title)}</span><a class="xs" href="#desktop">Review</a></div>`).join(''):'<p class="small">Nothing needs your OK.</p>','#desktop')}
 ${sec('In progress','flag',(miss.length||run.length)?miss.map(m=>`<a class="ctxi" href="#missions"><span class="mring" style="--p:${prog(m)};width:28px;height:28px"><b style="width:22px;height:22px;font-size:8px">${prog(m)}</b></span><span>${esc(m.objective)}</span></a>`).join('')+run.map(t=>`<div class="ctxi"><span class="ctxdot"></span><span>${esc(t.title)}</span></div>`).join(''):'<p class="small">No missions yet. Try "Help me launch a side business".</p>','#missions')}
 ${sec('Workspace','layers',panels.length?panels.map(p=>`<button class="ctxi" data-a="ctxpanel" data-pid="${p.id}"><span>${ic(REG[p.type]?.icon||'layers',13)}</span><span>${esc(p.title)}</span></button>`).join(''):'<p class="small">Charts and plans you make appear here.</p>')}
 ${sec('Notes and files','note',notes.length?notes.map(n=>`<div class="ctxi"><span>${ic('note',13)}</span><span>${esc(n.text)}</span></div>`).join(''):'<p class="small">Say "save a note: …" to keep something here.</p>','#memory')}
 ${sec('Agent activity','history',act.length?act.map(v=>`<div class="ctxi"><span class="ctxdot"></span><span>${esc((v.detail||v.kind).slice(0,70))}<span class="small" style="display:block">${fmtD(v.at)}</span></span></div>`).join(''):'<p class="small">What Orion does shows up here.</p>','#activity')}</aside>`}
function paintCtx(){const conv=document.querySelector('.jvs');document.querySelector('.ctxd')?.remove();document.body.classList.toggle('ctxon',CTX&&!!conv);if(!conv)return;
 for(const head of document.querySelectorAll('.jhead,.wbar')){if(!head.querySelector('[data-a=ctxt]'))head.insertAdjacentHTML('beforeend',`<button class="ib ctxbtn" data-a="ctxt" aria-label="Show context panel" title="Context: tasks, files and activity">${ic('layers',17)}<span class="ctxl">Context</span></button>`);head.querySelector('.ctxbtn')?.classList.toggle('on',CTX)}if(CTX)conv.insertAdjacentHTML('beforeend',ctxHTML())}
ACT.ctxt=()=>{CTX=!CTX;try{localStorage.setItem(CTX_KEY,CTX?'open':'closed')}catch(e){}paintCtx()};
ACT.ctxpanel=b=>{const a=A();ensureWS(a).focus=b.dataset.pid;if(innerWidth<900){CTX=false;paintCtx()}render.keep=true;render()};

/* ======================= second Orion: checkout ======================= */
ACT.checkout=(old=>async(...args)=>{if(!ONLINE())return old(...args);try{const r=await API('/api/billing/checkout',{method:'POST'});location.href=r.url}catch(e){if(e.status===503){toast('Payments aren\'t switched on yet, so nothing was charged. Showing the preview instead.');return old(...args)}toast(e.message)}})(ACT.checkout||(()=>{}));
second=(old=>function(){let h=old();const sub=S.sub;if(sub&&!sub.active&&!S.assistants[1]){h=h.replace(/(<div class="grid">)/,`<div class="card sg2hero"><div class="sg2v sm2">${orbAs('idle',84,'polaris')}<div class="sg2link"><i></i></div>${orbAs('idle',84,'lunar')}</div><div><b>Two assistants, one subscription.</b><span class="small">Separate names, personalities, instructions and memory. They can split work or double-check each other.</span></div></div>$1`)}
 if(/paid=1/.test(location.hash))h=`<div class="card okbar">${ic('check',16)} Payment received. Set up your second Orion below.</div>`+h;return h})(second);

/* ======================= settings: sound + tour ======================= */
prefs=(old=>function(){let h=old();const sec=`<section class="card ps" id="ps-sound"><div class="ch"><h3><span class="ptile">${ic('bell',15)}</span>Sound and help</h3></div>
 <div class="srow"><span><b>Chimes</b><span class="small">A soft sound only for what matters: when Orion needs your OK, finishes work, hits an error, or a call starts or ends.</span></span><span class="seg3"><button class="${sndOn()?'on':''}" data-a="sndset" data-v="on">On</button><button class="${sndOn()?'':'on'}" data-a="sndset" data-v="off">Off</button></span></div>
 <div class="srow"><span><b>Preview a chime</b></span><span class="row" style="gap:6px"><button class="btn sm ghost" data-a="sndtry" data-v="attention">Needs you</button><button class="btn sm ghost" data-a="sndtry" data-v="success">Done</button><button class="btn sm ghost" data-a="sndtry" data-v="error">Error</button></span></div>
 <div class="srow"><span><b>Welcome tour</b><span class="small">A one-minute look at what Orion can do.</span></span><button class="btn sm" data-a="tour">Replay the tour</button></div></section>`;
 h=h.replace('<div class="pnav">','<div class="pnav"><button class="chip" data-a="psgo" data-v="sound">Sound</button>');const i=h.indexOf('<section class="card ps" id="ps-orb"');return i<0?h+sec:h.slice(0,i)+sec+h.slice(i)})(prefs);
Object.assign(ACT,{sndset:b=>{try{localStorage.setItem(SND_KEY,b.dataset.v)}catch(e){}if(b.dataset.v==='on'){sndCtx();chime('success')}render.keep=true;render()},sndtry:b=>{const k=b.dataset.v;SND_LAST[k]=SND_LAST.any=0;if(!sndOn()){toast('Chimes are off');return}sndCtx();chime(k)}});

/* ======================= wire it all up on every render ======================= */
render=(old=>function(){old();const r=routeOf();
 if(r==='home'){setTimeout(()=>{demoPaint();const d=document.querySelector('.ldemo .dchat');if(d&&DEMO_IO)DEMO_IO.observe(d)},0)}else document.body.classList.remove('indemo')
 if(S&&S.user){demoImport();if(APP_ROUTES.includes(r)){paintMP();paintCtx();let toured=true;try{toured=localStorage.getItem(TOUR_KEY)==='done'}catch(e){}if(!toured&&!document.querySelector('.tour'))setTimeout(()=>{if(!document.querySelector('.tour'))tourOpen()},700);else setTimeout(tipMaybe,900)}}
 if(r!=='orion')document.body.classList.remove('ctxon')})(render);
if(window.rMsgs)rMsgs=(old=>function(...a){const r=old(...a);paintMP();return r})(rMsgs);
render.keep=true;render();
