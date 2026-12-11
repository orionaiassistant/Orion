/* ui69: inspired by modern assistant apps.
   1. Phone: a floating bottom dock (Chat · Streaks · Talk · Goals · More) with a soft pill on the active tab.
   2. Home: a greeting, today's date, a week strip with reminder dots, and a "Today" card.
   3. Focus mode: a full-screen ring timer with Sparky cheering you on. */
(()=>{
/* ---------- 1. bottom dock ---------- */
const DOCK=[['orion','chat','Chat'],['streaks','sparkle','Streaks'],[null,'mic','Talk'],['goals','target','Goals'],['more','grid','More']];
const NODOCK=['home','join','signin','admin','terms','privacy','setup'];
function dock(){const r=routeOf(),show=!!(S&&S.user)&&!NODOCK.some(x=>r===x||r.startsWith(x))&&!r.startsWith('admin');
 document.body.classList.toggle('has-dock',show);let d=document.querySelector('.odock');
 if(!show){d&&d.remove();return}
 if(!d){d=document.createElement('nav');d.className='odock';d.setAttribute('aria-label','Main');document.body.appendChild(d)}
 const on=r==='orion'?'orion':r==='streaks'?'streaks':r==='goals'?'goals':r==='more'?'more':'';
 const html=DOCK.map(([h,i,l])=>h===null?`<button class="od-talk" data-a="vmopen" aria-label="Talk to Orion"><span>${ic('mic',24)}</span></button>`:`<a href="#${h}" class="od-i${on===h?' on':''}"${on===h?' aria-current="page"':''}><span class="od-ic">${ic(i,21)}</span><em>${l}</em></a>`).join('');
 if(d.dataset.k!==on){d.innerHTML=html;d.dataset.k=on}}
/* ---------- 2. home: greeting, week strip, today card ---------- */
function home(){const h=document.querySelector('.cx-hero');if(!h||h.dataset.h69)return;h.dataset.h69=1;
 const a=A(),now=new Date(),dayStart=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x.getTime()};
 const rem=((a&&a.reminders)||[]).filter(x=>!x.done&&x.at);
 const mon=new Date(now);mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
 const days=Array.from({length:7},(_,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);const t=d.getTime(),n=rem.filter(x=>dayStart(x.at)===t).length;return {d,n,today:t===dayStart(now)}});
 const todays=rem.filter(x=>dayStart(x.at)===dayStart(now)).sort((x,y)=>x.at-y.at),nextR=rem.filter(x=>x.at>Date.now()).sort((x,y)=>x.at-y.at)[0];
 const fmtT=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
 const strip=`<div class="hm-date">${now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</div>
  <div class="hm-week" role="list">${days.map(x=>`<div class="hm-d${x.today?' on':''}" role="listitem" aria-label="${x.d.toLocaleDateString(undefined,{weekday:'long'})}${x.n?`, ${x.n} reminder${x.n>1?'s':''}`:''}"><em>${x.d.toLocaleDateString(undefined,{weekday:'short'}).slice(0,3)}</em><b>${x.d.getDate()}</b><i${x.n?'':' class="no"'}></i></div>`).join('')}</div>`;
 const card=todays.length?`<div class="hm-today"><div class="hm-th"><b>Today</b><span>${todays.length} reminder${todays.length>1?'s':''}</span></div>${todays.slice(0,3).map(x=>`<div class="hm-r"><span>${fmtT(x.at)}</span><b>${esc(x.text)}</b></div>`).join('')}</div>`
  :`<div class="hm-set"><div><b>${nextR?'Next up':'Set a reminder'}</b><span>${nextR?`${esc(nextR.text)} · ${new Date(nextR.at).toLocaleDateString(undefined,{weekday:'short'})} ${fmtT(nextR.at)}`:'Never miss what matters. Orion can even email it to you.'}</span><button class="hm-btn" data-a="sug" data-t="Remind me to ">${ic('plus',14)} ${nextR?'Add another':'Set one'}</button></div><span class="hm-bell" aria-hidden="true">${ic('bell',34)}</span></div>`;
 const orb=h.querySelector('.cx-orb');if(orb)orb.insertAdjacentHTML('afterend','');
 const p=h.querySelector('p');if(p)p.insertAdjacentHTML('afterend',strip+card)}
/* ---------- 3. focus mode ---------- */
let FM=null;
function fmOpen(pid){const p=getP(A(),pid);if(!p||!p.data.timer)return;FM={pid};document.querySelector('.fm')?.remove();
 const el=document.createElement('div');el.className='fm';el.setAttribute('role','dialog');el.setAttribute('aria-label','Focus mode');document.body.appendChild(el);fmPaint();fmTick()}
const CHEER=['You\'re doing amazing!','Stay with it. You\'ve got this.','One thing at a time.','Deep breath. Keep going.','Sparky is focusing with you.'];
function fmPaint(){const el=document.querySelector('.fm');if(!el||!FM)return;const p=getP(A(),FM.pid),t=p&&p.data.timer;if(!t){el.remove();FM=null;return}
 const tot=t.len||25*60e3,rem=t.paused?t.rem:Math.max(0,t.end-Date.now()),r=118,C=2*Math.PI*r,pc=1-rem/tot,item=(p.data.items[t.i]||{}).t||'';
 const s=Math.ceil(rem/1000),mm=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
 if(!el.dataset.b){el.dataset.b=1;el.innerHTML=`<button class="fm-x" data-a="fmclose" aria-label="Close focus mode">${ic('down',20)}</button><div class="fm-t">Focusing…</div>
  <div class="fm-ring"><svg viewBox="0 0 260 260"><circle cx="130" cy="130" r="${r}" class="b"/><circle cx="130" cy="130" r="${r}" class="f" stroke-dasharray="0 ${C}" transform="rotate(-90 130 130)"/></svg><div class="fm-sp">${spark('happy',150)}</div></div>
  <div class="fm-item"></div><div class="fm-clock"></div><div class="fm-cheer"></div>
  <div class="fm-ctl"><button class="fm-b" data-a="tfstop" data-pid="${FM.pid}" aria-label="Stop">${ic('x',20)}</button><button class="fm-b big" data-a="fmpause" aria-label="Pause"></button><button class="fm-b" data-a="fxfinish" data-pid="${FM.pid}" aria-label="Finished it">${ic('check',20)}</button></div>`}
 el.querySelector('.fm-ring .f').setAttribute('stroke-dasharray',`${(C*pc).toFixed(1)} ${C.toFixed(1)}`);
 el.querySelector('.fm-item').textContent=item.replace(/\s*\(.*\)$/,'');el.querySelector('.fm-clock').textContent=mm;
 el.querySelector('.fm-cheer').textContent=t.paused?'Paused. Ready when you are.':CHEER[Math.floor((tot-rem)/60e3/3)%CHEER.length];
 const pb=el.querySelector('[data-a="fmpause"]');pb.innerHTML=ic(t.paused?'play':'pause',26);pb.setAttribute('aria-label',t.paused?'Resume':'Pause');el.classList.toggle('paused',!!t.paused)}
let FMT=null;function fmTick(){clearInterval(FMT);FMT=setInterval(()=>{if(!document.querySelector('.fm')){clearInterval(FMT);return}fmPaint()},500)}
Object.assign(ACT,{fmclose:()=>{document.querySelector('.fm')?.remove();FM=null},
 fmpause:()=>{if(!FM)return;const b={dataset:{pid:FM.pid}};const t=getP(A(),FM.pid)?.data.timer;if(!t)return;(t.paused?ACT.fxresume:ACT.fxpause)(b);setTimeout(fmPaint,30)}});
['fxgo','fxresume'].forEach(k=>{const f=ACT[k];if(f)ACT[k]=function(b){const r=f.apply(this,arguments);if(k==='fxgo')setTimeout(()=>fmOpen(b.dataset.pid),60);return r}});
['tfstop','fxfinish'].forEach(k=>{const f=ACT[k];if(f)ACT[k]=function(){const r=f.apply(this,arguments);document.querySelector('.fm')?.remove();FM=null;return r}});
/* an "expand" button on the running timer opens focus mode again */
function timerExpand(){document.querySelectorAll('.fx-timer:not([data-fm])').forEach(t=>{t.dataset.fm=1;const b=document.createElement('button');b.className='fx-tbb';b.innerHTML=`${ic('grid',13)} Full screen`;b.onclick=()=>fmOpen(t.dataset.pid);t.querySelector('.fx-tb')?.appendChild(b)})}
const run=()=>{try{dock();home();timerExpand()}catch(e){}};
render=(o=>function(){const r=o.apply(this,arguments);run();return r})(render);
new MutationObserver(()=>{clearTimeout(run.t);run.t=setTimeout(run,40)}).observe(document.getElementById('root'),{childList:true,subtree:false});
window.addEventListener('hashchange',()=>setTimeout(run,60));
try{run()}catch(e){}
})();
/* ---------- 4. welcome tour, styled like a modern onboarding ---------- */
(()=>{if(typeof TOUR==='undefined'||typeof tourHTML!=='function')return;
 if(!TOUR.some(t=>t.v==='sparky'))TOUR.splice(Math.max(1,TOUR.length-1),0,{st:'done',t:'Celebrate small wins',d:'Check in once a day and watch Sparky glow brighter. Shields cover busy days, so one off day never erases your progress.',v:'sparky'});
 const base=tourHTML;
 tourHTML=function(){const s=TOUR[TI],last=TI===TOUR.length-1,raw=base.apply(this,arguments);
  let vis='';const m=raw.match(/<\/p>([\s\S]*?)<div class="tdots">/);if(m)vis=m[1];
  if(s.v==='sparky')vis=`<div class="t2-spk">${spark('proud',120)}<span class="t2-f f1">${ic('sparkle',18)}</span><span class="t2-f f2">${ic('medal',18)}</span><span class="t2-f f3">${ic('check',16)}</span></div>`;
  const art=s.v==='sparky'?'':`<div class="t2-orb">${mark(s.st,150)}</div>`;
  return `<div class="tour t2" role="dialog" aria-modal="true" aria-labelledby="tourt"><div class="t2-top">${TI?`<button class="t2-back" data-a="tourback" aria-label="Back">${ic('down',18)}</button>`:'<span class="t2-back ghost"></span>'}<div class="t2-prog"><i style="width:${((TI+1)/TOUR.length*100).toFixed(0)}%"></i></div></div>
   <div class="t2-body">${art}${vis&&s.v==='sparky'?vis:''}<h2 id="tourt">${s.t}</h2><p>${s.d}</p>${s.v!=='sparky'?`<div class="t2-vis">${vis}</div>`:''}</div>
   <div class="t2-foot"><button class="t2-go" data-a="${last?'tourdone':'tournext'}">${last?'Start using Orion':'Continue'} ${ic('arrow',16)}</button>${last?'':'<button class="t2-skip" data-a="tourskip">Skip</button>'}</div></div>`}})();
