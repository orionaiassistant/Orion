/* ui33: faster text, spoken replies always written in chat, a curated examples showcase instead of a demo,
   streaks with friends on the landing page, and streak counts that come alive as they grow. */

/* ---------- text first: no artificial wait before replies ---------- */
{const keepTO=window.setTimeout;window.setTimeout=function(f,ms,...r){if(ms===450&&typeof f==='function'&&/rDock\(\);rSugg\(\)/.test(String(f)))ms=120;return keepTO.call(window,f,ms,...r)}}

/* ---------- anything Orion says out loud is also written in the chat ---------- */
speak=(old=>function(t){try{const a=S&&S.user&&A();const txt=String(t||'').trim();if(a&&txt){const last=[...a.chat].reverse().find(m=>m.w==='j');
  if(!last||String(last.t).trim()!==txt)a.chat.push({w:'j',t:txt,at:Date.now(),spoken:true});else last.spoken=true;save();try{rMsgs()}catch(e){}}}catch(e){}return old(t)})(speak);
msgHTML=(old=>function(a,m,i,last){const h=old(a,m,i,last);if(!m.spoken||m.w!=='j')return h;
 const tag=`<span class="spokentag">${ic('mic',11)} Spoken aloud · transcript</span>`;return /<\/div>\s*<\/div>\s*$/.test(h)?h.replace(/(<\/div>\s*<\/div>\s*)$/,tag+'$1'):h.replace(/(<\/div>\s*)$/,tag+'$1')})(msgHTML);

/* ---------- examples showcase (replaces the live demo input) ---------- */
const SHOWCASE={polaris:['What should I focus on today?','Plan my week','Remind me to call the dentist Wednesday at noon'],
 nova:['Brainstorm names for a coffee brand','Help me launch a business in 30 days','Build a business model canvas'],
 atlas:['What are the benefits of eating strawberries?','Make a study plan for my biology exam in 5 days','Should I rent or buy?'],
 aura:['I make $4,200 a month. Build me a budget','Help me save $3,000 in 6 months','Build a habit tracker for reading']};
let EX_I=0;
const exChips=()=>SHOWCASE[DEMO_SIG].map((t,i)=>`<button class="chip${i===EX_I?' on':''}" data-a="exshow" data-i="${i}" aria-pressed="${i===EX_I}">${esc(t)}</button>`).join('');
function exShow(i){EX_I=i;const a=demoInit();a.chat.length=0;ensureWS(a).panels.length=0;DEMO_HOME=false;demoSend(SHOWCASE[DEMO_SIG][i]);
 const ch=document.querySelector('.ldemo .dchips');if(ch)ch.innerHTML=exChips()}
ACT.exshow=b=>exShow(+b.dataset.i);
ACT.dmode=b=>{const id=b.dataset.v;if(!id||id===DEMO_SIG)return;DEMO_SIG=id;const md=curDemo(),root=document.querySelector('.ldemo');
 if(root){root.style.setProperty('--sig',md.h);const tb=root.querySelector('.dtabs');if(tb)tb.innerHTML=demoTabs();const st=root.querySelector('.dstage');if(st){st.classList.remove('swap');void st.offsetWidth;st.classList.add('swap')}}
 exShow(0)};
ACT.lmtry=b=>{const id=typeof LMODE!=='undefined'?LMODE:DEMO_SIG;document.getElementById('demo')?.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>{if(id!==DEMO_SIG){DEMO_SIG=id;const tb=document.querySelector('.ldemo .dtabs');if(tb)tb.innerHTML=demoTabs();document.querySelector('.ldemo')?.style.setProperty('--sig',curDemo().h)}const i=SHOWCASE[DEMO_SIG].indexOf(b.dataset.t);exShow(i<0?0:i)},450)};

/* ---------- streaks on the landing page ---------- */
const STREAK_FRIENDS=[['maya',47,'reading'],['leo',39,'fitness'],['priya',31,'learning'],['sam',22,'mindful']];
function streakSec(){return `<section class="band lstreak" id="streaks"><div class="wrap"><div class="lsg">
 <div class="lst" data-rv><span class="eyebrow">Streaks</span><h2>Keep it going, together.</h2>
  <p class="sub">Pick a daily habit, check in once a day, and watch your streak grow into a living network. Invite friends to keep a streak together, and climb the global leaderboard.</p>
  <ul class="lsl"><li>${ic('grid',16)}<span><b>8 categories.</b> Fitness, reading, learning, mindfulness, health, money, creativity and gratitude.</span></li>
  <li>${ic('users',16)}<span><b>Streaks with friends.</b> Invite friends by username. Everyone checks in, and everyone sees who has today covered.</span></li>
  <li>${ic('trophy',16)}<span><b>A global leaderboard.</b> Choose a username to be shown. You can hide it anytime.</span></li>
  <li>${ic('streak',16)}<span><b>It grows as you do.</b> Sparky, Signal, Node, Network, Cluster, Grid, Supercore, and the North Star at 365 days.</span></li></ul>
  <div class="lscat">${SCAT.map(c=>`<span style="--c:${c[3]}">${ic(c[2],13)} ${c[1]}</span>`).join('')}</div></div>
 <div class="lsv" data-rv><span class="lsex">Example</span>
  <div class="lsc lsmain" style="--c:120 170 255"><div class="lsnet">${constellation(1,'reading',150)}</div><div><span class="stk">${ic('book',12)} Read 10 pages</span><div class="stbig"><b class="lsn">1</b><span>days</span></div><p class="stst lsstage">Sparky</p><div class="stbar"><i class="lsbar" style="width:0%"></i></div><button class="btn sm" data-a="lsin">${ic('streak',13)} Check in</button></div></div>
  <div class="lsc lsfr" style="--c:255 140 100"><span class="stk">${ic('target',12)} Run 2 miles · together</span><div class="lsav">${[['you',24,1],['leo',24,1],['sam',23,0]].map(([n,c,ok])=>`<span class="${ok?'ok':''}"><i>${n[0].toUpperCase()}</i><b>@${n}</b><em>${c} days</em>${ok?`<small>${ic('check',11)} today</small>`:'<small class="w">not yet</small>'}</span>`).join('')}</div></div>
  <div class="lsc lslb"><span class="stk" style="--c:140 170 255">${ic('trophy',12)} Global leaderboard</span><ol>${STREAK_FRIENDS.map(([n,c,k],i)=>{const s=scat(k);return `<li style="--c:${s[3]}"><span class="rk${i<3?' r'+(i+1):''}">${i+1}</span><b>@${n}</b><span class="cat">${ic(s[2],12)} ${s[1]}</span><strong>${c}</strong></li>`}).join('')}</ol></div>
 </div></div></div></section>`}
let LS_N=1,LS_T=null,LS_IO=null;
function lsPaint(n,{pop=false}={}){const root=document.querySelector('.lstreak');if(!root)return;const st=stageOf(n),nx=st.next,prev=STAGES[st.lvl-1]?.[0]||0;
 root.querySelector('.lsnet').innerHTML=constellation(n,'reading',150,{fresh:pop});root.querySelector('.lsn').textContent=n;root.querySelector('.lsstage').innerHTML=`${st.name}${nx?` · <span>${nx[0]-n} more to ${nx[1]}</span>`:''}`;
 root.querySelector('.lsbar').style.width=(nx?Math.round((n-prev)/(nx[0]-prev)*100):100)+'%';root.querySelector('.lsmain').dataset.lv=st.lvl}
function lsRun(){clearInterval(LS_T);LS_N=1;lsPaint(1);if(NXC.rm){LS_N=47;lsPaint(47);return}
 LS_T=setInterval(()=>{LS_N++;lsPaint(LS_N,{pop:[3,7,14,30].includes(LS_N)});if(LS_N>=47)clearInterval(LS_T)},70)}
ACT.lsin=()=>{clearInterval(LS_T);LS_N++;lsPaint(LS_N,{pop:true});try{chime('success')}catch(e){}const t=document.querySelector('.lsnet');if(t&&!NXC.rm){const b=document.createElement('span');b.className='stburst';b.innerHTML='<i></i>'.repeat(10);t.appendChild(b);setTimeout(()=>b.remove(),1100)}};

/* ---------- streak page: the big number counts up ---------- */
function countUp(el,to){if(!el||NXC.rm||to<2)return;const t0=performance.now(),d=Math.min(1200,300+to*25);const f=now=>{const p=Math.min(1,(now-t0)/d),v=Math.round(to*(1-Math.pow(1-p,3)));el.textContent=v;if(p<1&&el.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f)}

/* ---------- landing assembly ---------- */
landing=(old=>function(){let h=old();
 const [demo,ds,de]=secOf(h,'demo');
 if(ds>=0){let d=demo;
  d=d.replace(/<span class="eyebrow">Try it yourself<\/span><h2>[^<]*<\/h2><p class="sub">[^<]*<\/p>/,'<span class="eyebrow">Examples</span><h2>See Orion at work.</h2><p class="sub">Hand-picked examples from each mode, built by the real Orion engine. Pick a mode, then pick an example.</p>');
  d=d.replace('<span class="small">Demo · not saved</span>','<span class="small">Curated examples</span>');
  d=d.replace(/<form class="dform" data-form="ldemo">[\s\S]*?<\/form>/,'');
  d=d.replace(/<div class="dnudge[^"]*">[\s\S]*?<\/button><\/div>/,'');
  d=d.replace(/<div class="dchips">[\s\S]*?<\/div>(\s*)/,`<div class="dchips exchips">${exChips()}</div>$1`);
  h=h.slice(0,ds)+d+h.slice(de)}
 /* streaks go after features */
 const [,,fe]=secOf(h,'features');if(fe>0)h=h.slice(0,fe)+streakSec()+h.slice(fe);
 h=h.replace(/>Try the live demo<\/button>/,'>See examples</button>');
 h=h.replace('data-v="demo">Demo</a>','data-v="demo">Examples</a>').replace('data-v="features">Features</a>','data-v="features">Features</a><a class="tl" href="#home" data-a="lgo" data-v="streaks">Streaks</a>');
 return h})(landing);

let LAST_R='';
render=(old=>function(){old();const r=routeOf(),entered=r!==LAST_R;LAST_R=r;
 if(r==='home'){requestAnimationFrame(()=>{const a=demoInit();if(!a.chat.length)exShow(EX_I);else{const ch=document.querySelector('.ldemo .dchips');if(ch)ch.innerHTML=exChips()}
  const sec=document.querySelector('.lstreak');if(sec){lsPaint(LS_N);if(LS_IO)LS_IO.disconnect();if('IntersectionObserver' in window){LS_IO=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){LS_IO.disconnect();lsRun()}},{threshold:.35});LS_IO.observe(sec)}else{LS_N=47;lsPaint(47)}}})}
 if(r==='streaks'){const b=document.querySelector('.stfeat .stbig b');if(b&&entered)countUp(b,+b.textContent)}})(render);
render();

/* checklist footer: no texting promise while texts are coming soon */
REG.check.render=(old=>function(a,p){return old(a,p).replace(/ · say "text me the shopping list" to get it on your phone/,'')})(REG.check.render);
