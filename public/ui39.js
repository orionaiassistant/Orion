/* ui39: Streaks, the Duolingo lessons applied to Orion.
   - one hero for the streak you're focused on: the big count, a clear "done today" or "keep it going" state, and this week's row
   - shields (Orion's streak freeze): earn one every 7 days in a row, hold up to 2, and each one covers a missed day automatically
   - a month calendar and milestone badges (3, 7, 14, 30, 50, 100, 200, 365)
   - a check-in moment: the count rolls up, today fills in, and milestones and new shields are called out
   - a quiet dot on Streaks in the menu when a live streak still needs today's check-in
   Online, the server keeps shields and history (orion-cloudflare/src/streaks.js, migration 0008). The preview keeps them on this device. */

Object.assign(ICP,{shield:'M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z',shieldok:'M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6zM9 12l2 2 4-4'});
const SMS=[3,7,14,30,50,100,200,365];
const SX_MAX=2;
const dstr=n=>new Date(n*864e5).toISOString().slice(0,10);
const WK=['M','T','W','T','F','S','S'];

/* every day's state for a streak: done, shield, or nothing. Days before history was kept are filled in from the count. */
function sxDays(s){const m=new Map((s.days||[]).map(x=>[x[0],x[1]]));
 if(s.last_day&&s.count>0){const L=dnum(s.last_day);for(let i=0;i<s.count;i++){const k=dstr(L-i);if(!m.has(k))m.set(k,'done')}}
 return m}
function sxCell(m,k,today){if(m.get(k)==='done')return'done';if(m.get(k)==='shield')return'shield';if(k===today)return'today';return k>today?'future':'miss'}

/* local data: same rules as the server */
const sxAlive=s=>s.last_day&&dnum(localDay())-dnum(s.last_day)<=1+(s.shields||0)?s.count:0;
stData=(old=>function(){const D=old();if(!D||ONLINE())return D;const d=localDay();
 D.streaks=stLocal().map(s=>({...s,shields:s.shields||0,days:s.days||[],count:sxAlive(s),checkedToday:s.last_day===d,members:[],comeback:s.lost&&sxAlive(s)>0&&(s.cb||0)<3?{from:s.lost,progress:s.cb||0}:null}));return D})(stData);
stBoard=(old=>function(){const B=old();if(!B||ONLINE()||!B.local)return B;const me=XS().username||'you';
 const list=stLocal().map(s=>({username:me,category:s.category,count:sxAlive(s),you:true})).filter(x=>x.count>0&&(STK.cat==='all'||x.category===STK.cat)).sort((a,b)=>b.count-a.count).slice(0,1);
 return{...B,board:list.map((x,i)=>({...x,rank:i+1}))}})(stBoard);

/* ---------- the hero ---------- */
function sxWeek(s,{label=true}={}){const today=localDay(),t=dnum(today),dow=(new Date().getDay()+6)%7,mon=t-dow,m=sxDays(s);
 return `<div class="sx-week" role="list" aria-label="This week">${WK.map((w,i)=>{const k=dstr(mon+i),c=sxCell(m,k,today);
  return `<span role="listitem" class="sx-d ${c}" aria-label="${w}: ${c==='done'?'done':c==='shield'?'covered by a shield':c==='today'?'today, not yet':c==='future'?'coming up':'missed'}">${label?`<em>${w}</em>`:''}<i>${c==='done'?ic('check',14):c==='shield'?ic('shield',13):''}</i></span>`}).join('')}</div>`}
function sxShields(n){return `<span class="sx-sh" title="Shields cover a missed day automatically. Earn one every 7 days in a row.">${Array.from({length:SX_MAX},(_,i)=>`<i class="${i<n?'on':''}">${ic('shield',14)}</i>`).join('')}<b>${n} of ${SX_MAX} shields</b></span>`}
function sxNextMs(n){return SMS.find(x=>x>n)||Math.ceil((n+1)/100)*100}
function sxHero(s){const c=scat(s.category),st=stageOf(s.count),risk=!s.checkedToday&&s.count>0,nx=sxNextMs(s.count),prev=[0,...SMS].filter(x=>x<=s.count).pop()||0,pct=Math.round((s.count-prev)/(nx-prev)*100),h=new Date().getHours();
 const state=s.checkedToday?`<p class="sx-state ok">${ic('check',15)} Done for today. See you tomorrow.</p>`:risk?`<p class="sx-state risk">${ic('streak',15)} ${h>=18?'Check in before midnight to keep your streak.':'Check in today to keep your streak going.'}${s.shields&&s.count?` <span>A shield will cover you if you miss.</span>`:''}</p>`:`<p class="sx-state new">${ic('streak',15)} Check in to start day 1.</p>`;
 const many=(stData()?.streaks||[]).length>1;
 return `<section class="sx${many?'':' solo'}${s.checkedToday?' isdone':risk?' isrisk':''}" style="--c:${c[3]}" aria-label="Your streak">
 ${many?`<div class="sx-pick" role="tablist" aria-label="Your streaks">${stData().streaks.map(x=>{const xc=scat(x.category);return `<button role="tab" aria-selected="${x.id===s.id}" class="${x.id===s.id?'on':''}" data-a="sxfocus" data-id="${x.id}" style="--c:${xc[3]}">${ic(xc[2],13)} ${esc(x.title)}${x.checkedToday?` ${ic('check',12)}`:''}</button>`}).join('')}</div>`:''}
 <div class="sx-top"><div class="sx-art">${streakArt(s.count,s.category,172,{fresh:STK.fresh===s.id})}</div>
 <div class="sx-main"><span class="stk">${ic(c[2],13)} ${esc(s.title)}</span>
  <div class="sx-num"><b>${s.count}</b><span>day streak</span></div>
  ${state}${sxExtras(s)}${sxWeek(s)}
  <div class="sx-acts">${s.checkedToday?`<span class="sx-done">${ic('check',15)} Checked in</span>`:`<button class="btn sx-in" data-a="stin" data-id="${s.id}">${ic('streak',16)} Check in</button>`}${sxShields(s.shields||0)}</div>
 </div></div>
 <div class="sx-next"><div><b>${st.name}</b><span>${nx-s.count} more day${nx-s.count===1?'':'s'} to the ${nx}-day milestone</span></div><div class="sx-bar"><i style="width:${s.count?Math.max(4,pct):0}%"></i></div></div>
 </section>`}
function sxEmpty(){return `<section class="sx empty" style="--c:${scat(STK.pick)[3]}"><div class="sx-top"><div class="sx-art">${streakArt(0,STK.pick,150)}</div>
 <div class="sx-main"><h3>Your first streak starts with one check-in.</h3><p class="sx-lead">Pick something small below and do it every day. Your streak grows from a single spark into a full Orion.</p>
 <ul class="sx-how"><li>${ic('check',15)}<span><b>Check in once a day.</b> It takes a second.</span></li><li>${ic('shield',15)}<span><b>Shields have your back.</b> Every 7 days in a row earns one. Each covers a missed day.</span></li><li>${ic('trophy',15)}<span><b>Hit milestones.</b> 7, 30, 100 and 365 days each get their moment.</span></li></ul></div></div></section>`}

/* ---------- calendar and milestones ---------- */
function sxCal(s){const now=new Date(),y=now.getFullYear(),mo=now.getMonth(),first=new Date(y,mo,1),lead=(first.getDay()+6)%7,len=new Date(y,mo+1,0).getDate(),today=localDay(),m=sxDays(s);
 let done=0,shield=0;const cells=[];for(let i=0;i<lead;i++)cells.push('<span class="sx-c pad"></span>');
 for(let d=1;d<=len;d++){const k=`${y}-${String(mo+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,c=sxCell(m,k,today);if(c==='done')done++;if(c==='shield')shield++;
  cells.push(`<span class="sx-c ${c}" aria-label="${d}: ${c}">${c==='shield'?ic('shield',12):d}</span>`)}
 return `<div class="card sx-cal"><div class="sx-ch"><h3>${now.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h3></div>
 <div class="sx-stats"><div><b>${done}</b><span>days done</span></div><div><b>${shield}</b><span>shield${shield===1?'':'s'} used</span></div><div><b>${Math.max(s.best||0,s.count)}</b><span>best streak</span></div><div><b>${sxOrbit(m).total}</b><span>full orbit${sxOrbit(m).total===1?'':'s'}</span></div></div>
 <div class="sx-grid">${WK.map(w=>`<em>${w}</em>`).join('')}${cells.join('')}</div>
 <p class="sx-leg"><span><i class="done"></i>Checked in</span><span><i class="shield"></i>Shield</span><span><i class="today"></i>Today</span></p></div>`}
function sxBadges(s){const best=Math.max(s.best||0,s.count),nx=SMS.find(x=>x>best);
 return `<div class="card sx-ms"><div class="sx-ch"><h3>Milestones</h3><span class="small">${nx?`Next: ${nx} days`:'All unlocked'}</span></div><div class="sx-badges">${SMS.map(n=>{const on=best>=n,isNext=n===nx,p=isNext?Math.round(best/n*100):0;
  return `<div class="sx-b${on?' on':''}${isNext?' next':''}" style="--p:${p}"><div class="sx-bi"><b>${n}</b></div><span>${n===365?'1 year':n+' days'}</span></div>`}).join('')}</div></div>`}

/* swap the old hero for the new one */
streaksPage=(old=>function(){let h=old();const D=stData();if(!D||!D.streaks)return h;
 const a=h.indexOf('<div class="stfeat'),b=h.indexOf('<div class="stcols">');if(a<0||b<0)return h;
 const list=D.streaks;let s=list.find(x=>x.id===STK.focus)||list.slice().sort((x,y)=>(x.checkedToday-y.checkedToday)||(y.count-x.count))[0];
 const top=s?`${sxHero(s)}<div class="sx-row">${sxCal(s)}${sxBadges(s)}</div>`:sxEmpty();
 return h.slice(0,a)+top+h.slice(b)})(streaksPage);
ACT.sxfocus=b=>{STK.focus=b.dataset.id;rerender()};

/* ---------- check in ---------- */
ACT.stin=async b=>{const id=b.dataset.id;if(b.disabled)return;b.disabled=true;let res,s,prevCount=0;
 if(ONLINE()){prevCount=(STK.data?.streaks||[]).find(x=>x.id===id)?.count||0;
  try{res=await API(`/api/streaks/${id}/checkin`,{method:'POST',body:{day:localDay()}});STK.data=null;await stLoad();s=(STK.data?.streaks||[]).find(x=>x.id===id)}catch(e){toast(e.message);b.disabled=false;return}}
 else{const L=stLocal().find(x=>x.id===id);if(!L)return;const d=localDay();if(L.last_day===d)return;prevCount=sxAlive(L);
  const gap=L.last_day?dnum(d)-dnum(L.last_day):0,missed=Math.max(0,gap-1);let sh=L.shields||0,used=0;
  L.days=(L.days||[]).filter(x=>dnum(d)-dnum(x[0])<70);
  const prevRaw=L.count||0;
  if(L.last_day&&gap===1)L.count++;else if(L.last_day&&missed<=sh){used=missed;sh-=missed;for(let i=1;i<=used;i++)L.days.push([dstr(dnum(L.last_day)+i),'shield']);L.count++}else L.count=1;
  var restored=false;if(L.count===1&&L.last_day){L.lost=prevRaw>=7&&missed<=4?prevRaw:0;L.cb=L.lost?1:0}else if(L.lost&&(L.cb||0)<3){L.cb=(L.cb||0)+1;if(L.cb>=3){L.count+=L.lost;L.lost=0;L.cb=0;restored=true}}
  const earned=L.count%7===0&&sh<SX_MAX;if(earned)sh++;L.shields=sh;L.best=Math.max(L.best||0,L.count);L.last_day=d;L.days.push([d,'done']);save();
  L.best=Math.max(L.best,L.count);save();res={count:L.count,best:L.best,shields:sh,usedShields:used,earnedShield:earned,restored,comeback:L.lost?{from:L.lost,progress:L.cb}:null,restarted:prevCount===0&&!!gap&&!restored,milestone:SMS.includes(L.count)?L.count:null};s={...L,checkedToday:true}}
 if(!res||res.already){rerender();return}
 STK.focus=id;STK.fresh=id;setTimeout(()=>{STK.fresh=null},1600);rerender();sxMoment(s||{id,category:'reading',title:''},res,prevCount)};

/* the moment after you check in: count rolls up, today fills in */
function sxMoment(s,res,from){const c=scat(s.category),n=res.count,st=stageOf(n),newStage=STAGES.some(x=>x[0]===n),ms=res.milestone;
 try{chime(ms||newStage?'done':'success')}catch(e){}
 const orbit=sxOrbit(sxDays({...s,count:n,last_day:localDay(),days:[...(s.days||[]),[localDay(),'done']]}));
 const msg=res.restored?`Comeback complete. Your streak is back at ${n} days.`:res.comeback&&res.comeback.progress>=1&&!ms?`Comeback ${res.comeback.progress} of 3. Keep going and your ${res.comeback.from}-day streak comes back.`:orbit.thisWeek?'Full orbit: you checked in every day this week.':ms?`${ms===365?'A full year. ':''}${ms}-day milestone reached.`:res.usedShields?`Your shield${res.usedShields>1?'s':''} covered ${res.usedShields} missed day${res.usedShields>1?'s':''}. Streak saved.`:res.restarted?'Fresh start. Day 1 counts.':n===1?'Day 1. Come back tomorrow to make it 2.':'Another day on the board.';
 const el=document.createElement('div');el.className='sx-mo';el.setAttribute('role','dialog');el.setAttribute('aria-label',`${n} day streak`);
 el.innerHTML=`<div class="sx-moc" style="--c:${c[3]}"><div class="sx-moa">${streakArt(n,s.category,200,{fresh:true})}</div>
 <div class="sx-mon"><b>${NXC.rm?n:Math.max(0,n-1)}</b><span>day streak</span></div>${newStage?`<p class="sx-mos">${st.name} unlocked</p>`:''}<p class="sx-mom">${msg}</p>
 ${sxWeek({...s,count:n,last_day:localDay(),days:[...(s.days||[]),[localDay(),'done']]},{label:true})}
 ${res.earnedShield?`<p class="sx-moe">${ic('shield',16)} You earned a shield. It covers one missed day automatically.</p>`:''}
 <button class="btn sx-moB" data-close>Continue</button></div>`;
 document.body.appendChild(el);const close=()=>{el.classList.remove('in');setTimeout(()=>el.remove(),300);document.removeEventListener('keydown',key)},key=e=>{if(e.key==='Escape'||e.key==='Enter')close()};
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-close]'))close()});document.addEventListener('keydown',key);
 requestAnimationFrame(()=>{el.classList.add('in');el.querySelector('[data-close]').focus({preventScroll:true});
  if(!NXC.rm)setTimeout(()=>{const b=el.querySelector('.sx-mon b');b.classList.add('roll');setTimeout(()=>{b.textContent=n},180);const t=el.querySelector('.sx-week .today,.sx-week .done:last-of-type');el.querySelectorAll('.sx-week .sx-d').forEach(x=>{if(x.getAttribute('aria-label').startsWith(WK[(new Date().getDay()+6)%7]+':'))x.classList.add('pop')})},450)})}

/* a quiet dot on Streaks when a live streak still needs today's check-in */
render=(old=>function(){const r=old.apply(this,arguments);try{if(typeof TIPS==='object'&&!TIPS[routeOf()])document.querySelector('.tipc')?.remove();const D=stData(),risk=!!(D&&D.streaks&&D.streaks.some(s=>s.count>0&&!s.checkedToday));document.body.toggleAttribute('data-strisk',risk)}catch(e){}return r})(render);

/* the landing example shows the week row and shields too */
streakSec=(old=>function(){let h=old();
 const wk=`<div class="sx-week sm" aria-hidden="true">${WK.map((w,i)=>`<span class="sx-d ${i===2?'shield':i<5?'done':i===5?'today':'future'}"><em>${w}</em><i>${i===2?ic('shield',12):i<5?ic('check',12):''}</i></span>`).join('')}</div>`;
 h=h.replace('<button class="btn sm" data-a="lsin">',`${wk}<button class="btn sm" data-a="lsin">`);
 h=h.replace('<li>'+ic('trophy',16),`<li>${ic('shield',16)}<span><b>Shields for real life.</b> Every 7 days in a row earns a shield that covers a missed day, so one busy day doesn't erase your progress.</span></li><li>${ic('trophy',16)}`);
 return h})(streakSec);
/* ---------- our own touches ---------- */
/* a full orbit is a Monday-to-Sunday week with a real check-in every day (shields don't count) */
function sxOrbit(m){const t=dnum(localDay()),dow=(new Date().getDay()+6)%7,mon=t-dow;let total=0;
 const full=start=>{for(let i=0;i<7;i++)if(m.get(dstr(start+i))!=='done')return false;return true};
 for(let w=1;w<=52;w++){if(full(mon-7*w))total++}
 const thisWeek=dow===6&&full(mon);if(thisWeek)total++;
 let soFar=true;for(let i=0;i<=dow;i++)if(m.get(dstr(mon+i))!=='done'){soFar=false;break}
 return{total,thisWeek,onTrack:soFar&&dow<6,left:6-dow}}
function sxExtras(s){const out=[],m=sxDays(s),o=sxOrbit(m);
 if(s.nudgedBy&&s.nudgedBy.length&&!s.checkedToday)out.push(`<div class="sx-note nudge">${ic('users',15)}<span><b>@${esc(s.nudgedBy[0])}${s.nudgedBy.length>1?` and ${s.nudgedBy.length-1} more`:''}</b> nudged you. Your shared streak is waiting.</span></div>`);
 if(s.comeback)out.push(`<div class="sx-note cb">${ic('streak',15)}<span><b>Comeback ${s.comeback.progress} of 3.</b> Check in ${3-s.comeback.progress} more day${3-s.comeback.progress===1?'':'s'} in a row and your ${s.comeback.from}-day streak comes back.</span><i class="sx-cbd">${[0,1,2].map(i=>`<em class="${i<s.comeback.progress?'on':''}"></em>`).join('')}</i></div>`);
 if(o.thisWeek)out.push(`<div class="sx-note orbit">${ic('check',15)}<span><b>Full orbit.</b> Every day this week, no shields needed.</span></div>`);
 else if(o.onTrack&&s.count>0)out.push(`<div class="sx-note orbit soft">${ic('sparkle',15)}<span>On track for a <b>full orbit</b>: check in every day through Sunday.</span></div>`);
 const fr=(s.members||[]).filter(x=>x.status!=='invited');
 if(fr.length)out.push(`<div class="sx-friends"><span class="sx-fl">Together with</span>${fr.map(f=>`<span class="sx-f${f.checkedToday?' ok':''}" title="@${esc(f.username)}: ${f.count} days"><i>${esc((f.username||'?')[0].toUpperCase())}</i><b>@${esc(f.username)}</b><em>${f.checkedToday?'done today':'not yet'}</em>${!f.checkedToday&&ONLINE()?(f.nudged?'<small>Nudged</small>':`<button class="btn sm ghost" data-a="sxnudge" data-id="${s.id}" data-u="${esc(f.username)}">Nudge</button>`):''}</span>`).join('')}</div>`);
 return out.join('')}
ACT.sxnudge=async b=>{b.disabled=true;try{await API(`/api/streaks/${b.dataset.id}/nudge`,{method:'POST',body:{username:b.dataset.u,day:localDay()}});toast(`Nudge sent to @${b.dataset.u}.`);STK.data=null;stLoad()}catch(e){toast(e.message);b.disabled=false}};
render();
