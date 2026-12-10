/* ui48: Sparky with personality (no crown, no halo), a league-style leaderboard, and a simpler "two Orions" explainer. */

/* ---------- 1. Sparky's looks: new rewards at 14 and 30 days ---------- */
SPX.splice(0,SPX.length,[3,'Glow','A warm glow'],[7,'Twinkle','Twinkling sparkles'],[14,'Bounce','A happy bounce'],[30,'Rainbow','A rainbow aura'],[50,'Comet','A comet trail'],[100,'Nova','Orbiting stars'],[200,'Galaxy','A galaxy sky'],[365,'Supernova','Full supernova']);
STAGES.splice(0,STAGES.length,[1,'Little Sparky'],[3,'Glowing Sparky'],[7,'Twinkling Sparky'],[14,'Bouncy Sparky'],[30,'Rainbow Sparky'],[60,'Comet Sparky'],[100,'Nova Sparky'],[365,'Supernova Sparky']);
spxGear=function(n){const L=spxLevel(n);let g='';
 if(L>=4)g+='<i class="spx-rainbow" aria-hidden="true"></i>';
 if(L>=2)g+=`<span class="spx-tw" aria-hidden="true">${'<i></i>'.repeat(6)}</span>`;
 if(L>=5)g+=`<span class="spx-trail" aria-hidden="true">${'<i></i>'.repeat(5)}</span>`;
 if(L>=6)g+=`<span class="spx-orbit" aria-hidden="true"><i></i><i></i><i></i></span>`;
 return g};

/* ---------- 2. Sparky talks, blinks, watches you and reacts when tapped ---------- */
const SPX_SAY={
 eager:['Ready when you are!','One tiny step today?','Let\'s light it up!'],
 sleepy:['So… sleepy… check in?','Keep me awake! Check in!','Just one check-in. Pleeease?'],
 happy:['We did it today!','You showed up. Love that!','See you tomorrow, superstar!'],
 proud:['Milestone! You\'re amazing!','Look how far we\'ve come!','Best. Streak. Ever.']};
const spxMood=html=>(/spk (happy|proud|sleepy|eager)/.exec(html)||[])[1]||'eager';
function spxLine(m,i){const a=SPX_SAY[m]||SPX_SAY.eager;return a[(i||0)%a.length]}
sxHero=(old=>function(s){let h=old(s);const m=spxMood(h);
 return h.replace(/(<div class="sx2-spark"[^>]*>)/,`$1<span class="spx-say" role="status" data-m="${m}">${esc(spxLine(m,(s.count||0)))}</span><button type="button" class="spx-tap" data-a="spxtap" aria-label="Tap Sparky"></button>`)})(sxHero);
let SPX_N=0;
ACT.spxtap=b=>{const box=b.closest('.sx2-spark');if(!box)return;const say=box.querySelector('.spx-say'),sp=box.querySelector('.spk');SPX_N++;
 if(say){say.textContent=spxLine(say.dataset.m,SPX_N+1);say.classList.remove('pop');void say.offsetWidth;say.classList.add('pop')}
 if(sp){sp.classList.remove('spx-react');void sp.offsetWidth;sp.classList.add('spx-react')}
 if(!NXC.rm){const r=box.getBoundingClientRect();for(let i=0;i<8;i++){const s=document.createElement('i'),a=-Math.PI/2+(i-3.5)*.35;s.className='stburst';s.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height*.35}px;--dx:${Math.cos(a)*90}px;--dy:${Math.sin(a)*90}px;--r:${i*40}deg`;document.body.appendChild(s);setTimeout(()=>s.remove(),900)}}};
/* his eyes follow your pointer, just a little */
document.addEventListener('pointermove',e=>{if(NXC.rm)return;for(const sp of document.querySelectorAll('.sx2-spark .spk')){const r=sp.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;
 const dx=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/400)),dy=Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height/2))/400));sp.style.setProperty('--ex',(dx*1.1).toFixed(2)+'px');sp.style.setProperty('--ey',(dy*.8).toFixed(2)+'px')}},{passive:true});
document.addEventListener('pointerleave',()=>{for(const sp of document.querySelectorAll('.sx2-spark .spk')){sp.style.setProperty('--ex','0px');sp.style.setProperty('--ey','0px')}});

/* ---------- 3. the leaderboard, league style ---------- */
const LB_SAMPLE=[['maya',47,'reading'],['leo',39,'fitness'],['priya',31,'learning'],['sam',22,'mindful'],['ava',18,'health'],['noah',12,'money'],['zoe',9,'creative'],['eli',5,'gratitude']];
const LB_COL=['#F97316','#3B82F6','#8B5CF6','#10B981','#EC4899','#F59E0B','#06B6D4','#6366F1'];
function lbRows(){const B=stBoard()||{},real=(B.board||[]).map(r=>({...r}));
 if(ONLINE())return{rows:real,sample:false};
 const me=real.find(r=>r.you)||null,cat=STK.cat&&STK.cat!=='all'?STK.cat:null;
 let rows=LB_SAMPLE.filter(x=>!cat||x[2]===cat).map(([u,c,k])=>({username:u,count:c,category:k}));
 if(me)rows.push(me);rows.sort((a,b)=>b.count-a.count);rows.forEach((r,i)=>r.rank=i+1);return{rows,sample:true}}
function lbBoard(){const {rows,sample}=lbRows(),d=new Date(),left=(7-d.getDay())%7||7;
 const av=(r,i,z)=>`<span class="lb-av" style="--a:${LB_COL[(r.username.charCodeAt(0)+i)%LB_COL.length]};--z:${z}px">${esc(r.username[0].toUpperCase())}${r.count>=14?`<i class="lb-lv" title="${esc(STAGES.filter(x=>x[0]<=r.count).pop()?.[1]||'')}">${spark('happy',18)}</i>`:''}</span>`;
 const top=rows.slice(0,3),order=[top[1],top[0],top[2]];
 const pod=top.length?`<div class="lb-pod">${order.map(r=>!r?'<div class="lb-step empty"></div>':`<div class="lb-step r${r.rank}${r.you?' you':''}">${av(r,r.rank,r.rank===1?64:52)}<b>@${esc(r.username)}</b><span class="lb-days">${STAR_I}${r.count}</span><div class="lb-ped"><em>${r.rank}</em></div></div>`).join('')}</div>`:'';
 const list=rows.slice(3).map((r,i)=>{const c=scat(r.category);return `${r.rank===4?'':''}<li class="${r.you?'you':''}" style="--i:${i}"><span class="lb-rk">${r.rank}</span>${av(r,r.rank,38)}<span class="lb-who"><b>@${esc(r.username)}${r.you?' <em>You</em>':''}</b><small style="--c:${c[3]}">${ic(c[2],11)} ${c[1]}</small></span><span class="lb-days">${STAR_I}${r.count}</span></li>`}).join('');
 return `<div class="card stlb lb2"><div class="lb-head"><span class="lb-badge" aria-hidden="true"><svg viewBox="0 0 40 44" width="40" height="44"><defs><linearGradient id="lbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93C5FD"/><stop offset="1" stop-color="#2563EB"/></linearGradient></defs><path d="M20 2l16 8v12c0 10-7 17-16 20C11 39 4 32 4 22V10z" fill="url(#lbg)" stroke="#1D4ED8" stroke-width="2"/><path d="M20 12l2.6 5.4 6 .8-4.3 4.2 1 5.9L20 25.5l-5.3 2.8 1-5.9-4.3-4.2 6-.8z" fill="#fff"/></svg></span><div><h3>Star League</h3><p>Top 3 this week earn a gold star · ${left} day${left===1?'':'s'} left</p></div></div>
 <div class="stlbt lb-tabs" role="tablist">${[['all','All','streak','140 170 255'],...SCAT].map(c=>`<button role="tab" aria-selected="${(STK.cat||'all')===c[0]}" class="${(STK.cat||'all')===c[0]?'on':''}" data-a="stcat" data-v="${c[0]}" style="--c:${c[3]}">${ic(c[2],13)}<span>${(CAT_FUN[c[0]]||[c[1]])[0]}</span></button>`).join('')}</div>
 ${rows.length?pod+(rows.length>3?`<div class="lb-zone"><span>▲ Top 3 win the week</span></div><ol class="lb-list">${list}</ol>`:''):`<p class="small stlbe">No streaks here yet. Check in today to put your name on the board.</p>`}
 ${sample?`<p class="small stnote">${ic('info',13)} Sample players shown in this preview. The real league fills with people once your Orion account is live.</p>`:''}</div>`}
streaksPage=(old=>function(){const h=old();return h.replace(/<div class="card stlb">[\s\S]*$/,()=>lbBoard()+'</div></div>')})(streaksPage);
Object.assign(ICP,{arrowUp:'M12 19V5M5 12l7-7 7 7'});

/* ---------- 4. "How they work together", in three simple steps ---------- */
teamDemo=function(task='Plan a weekend trip to Sedona'){
 return `<div class="tw3"><div class="tw3-s"><span class="tw3-n">1</span><b>You ask once</b><div class="tw3-you">“${esc(task)}”</div></div>
 <div class="tw3-s"><span class="tw3-n">2</span><b>They split the work</b><div class="tw3-pair"><div class="tw3-o"><span class="tw3-dot a"></span><b>Orion</b><span>Finds dates and builds the day-by-day plan</span></div><div class="tw3-o"><span class="tw3-dot b"></span><b>Orion 2</b><span>Compares places to stay and prices it out</span></div></div></div>
 <div class="tw3-s"><span class="tw3-n">3</span><b>You get one answer</b><div class="tw3-done">${ic('check',14)} One finished plan, checked by both</div></div></div>
 <div class="tw3-use"><span>Great for</span>${['Trips','Launching a project','Studying','Budgets','Big decisions'].map(x=>`<i>${x}</i>`).join('')}</div>`};


/* ---------- 5. messages people set up themselves: Telegram (free) and texts from their own number ---------- */
ntCard=(old=>function(){const h=old(),st=NTF.status||{},tg=st.telegram||{},sms=st.sms||{},live=ONLINE();
 const tgRow=`<div class="nt-row"><div class="nt-i${tg.connected?' on':''}">${ic('send',18)}</div><div><b>Telegram <em class="nt-free">Free</em></b><span>${tg.connected?'Reminders and updates arrive in Telegram.':'Get reminders in the Telegram app, free on any phone. One tap to connect.'}</span></div>
  ${tg.connected?`<div class="nt-act"><span class="pill ok">${ic('check',12)} Connected</span><button class="btn sm ghost" data-a="tgoff">Disconnect</button></div>`:live&&tg.available?`<button class="btn sm" data-a="tgon">Connect Telegram</button>`:`<span class="pill">${live?'Not switched on yet':'On the live site'}</span>`}</div>`;
 const own=sms.own?`<div class="nt-own on">${ic('check',14)}<span>Texts come from <b>your own number</b> to ${esc(sms.verified||'your phone')}.</span><button class="btn sm ghost" data-a="smsownoff">Remove</button></div>`:
 `<details class="nt-own"><summary>${ic('msg',15)}<b>Texts from your own number</b><span>You pay your provider directly, usually a cent or two a text</span></summary>
  <ol class="nt-steps"><li>Make an account at <b>twilio.com</b> or <b>telnyx.com</b>.</li><li>Buy a phone number that can send SMS (a dollar or two a month).</li><li>US numbers need texting registration (called <b>10DLC</b>) in your provider's dashboard. On a Twilio trial, add your own mobile under <b>Verified Caller IDs</b>.</li><li>Copy your keys from the dashboard home page and paste them below. Orion stores them encrypted.</li></ol>
  <form class="nt-ownf" data-form="smsown"><div class="nt-seg" role="radiogroup" aria-label="Provider"><label><input type="radio" name="provider" value="twilio" checked> Twilio</label><label><input type="radio" name="provider" value="telnyx"> Telnyx</label></div>
   <input name="sid" placeholder="Account SID (starts with AC)" autocomplete="off" aria-label="Twilio Account SID"><input name="token" type="password" placeholder="Auth Token or API key" autocomplete="off" aria-label="Auth Token or API key">
   <input name="from" inputmode="tel" placeholder="Your provider number, like +1 602 555 0100" aria-label="Provider number"><input name="phone" inputmode="tel" placeholder="Your mobile, like +1 602 555 0134" aria-label="Your mobile">
   <button class="btn sm"${live?'':' disabled'}>Send me a test code</button>${live?'':'<span class="small">Works on the live site.</span>'}</form></details>`;
 return h.replace("Coming when Orion's text service is switched on. Notifications do the same job for free.",'Set up texts from your own number below, or use Telegram for free.').replace('<span class="pill">Soon</span>','<span class="pill">Set up below</span>').replace('<p class="small" style="margin:10px 0 0">Try it in chat',`<div class="nt-rows nt-more">${tgRow}</div>${own}<p class="small" style="margin:10px 0 0">Try it in chat`)})(ntCard);
Object.assign(ICP,{send:'M21 3L3 10.5l7 2.5 2.5 7zM21 3l-11 10'});
Object.assign(ACT,{
 tgon:async()=>{const w=window.open('about:blank','_blank');try{const r=await API('/api/telegram/link',{method:'POST',body:{}});if(w)w.location=r.url;else location.href=r.url;toast('Tap Start in Telegram to finish.');setTimeout(()=>{NTF.status=null;rerender()},8000)}catch(x){w&&w.close();toast(x.message)}},
 tgoff:async()=>{try{await API('/api/telegram',{method:'DELETE'});NTF.status=null;rerender()}catch(x){toast(x.message)}},
 smsownoff:async()=>{try{await API('/api/sms/own',{method:'DELETE'});NTF.status=null;rerender()}catch(x){toast(x.message)}}});
document.addEventListener('change',e=>{const f=e.target.closest('form[data-form="smsown"]');if(f&&e.target.name==='provider')f.sid.hidden=e.target.value==='telnyx'});
document.addEventListener('submit',async e=>{const f=e.target;
 if(f.dataset.form==='smsown'){e.preventDefault();const d=Object.fromEntries(new FormData(f));const b=f.querySelector('button');b.disabled=true;b.textContent='Sending…';
  try{const r=await API('/api/sms/own',{method:'PUT',body:d});f.outerHTML=`<form class="nt-ownf" data-form="smsowncode"><p class="small">We texted a code to ${esc(r.sentTo)} from your number.</p><input name="c" inputmode="numeric" maxlength="6" placeholder="6-digit code" aria-label="Code"><button class="btn sm">Turn on texts</button></form>`}
  catch(x){b.disabled=false;b.textContent='Send me a test code';let n=f.querySelector('.nt-err');if(!n){f.insertAdjacentHTML('beforeend','<p class="nt-err" role="alert"></p>');n=f.querySelector('.nt-err')}n.textContent=x.message}}
 if(f.dataset.form==='smsowncode'){e.preventDefault();try{await API('/api/sms/own/verify',{method:'POST',body:{code:f.c.value.trim()}});toast('Texts from your own number are on.');NTF.status=null;rerender()}catch(x){toast(x.message)}}});

/* ---------- 6. Sparky is never asleep: in the evening he's simply idle and waiting ---------- */
spark=(old=>function(state,z){return old(state==='sleepy'?'eager':state,z)})(spark);
SPX_SAY.sleepy=['Ready when you are!','Still time today!','One check-in keeps us going!'];
sxHero=(old=>function(s){return old(s).replace('Sparky is getting sleepy. Check in before midnight!','Sparky\'s ready when you are. Check in before midnight!').replace('Sparky is waiting for today\'s check-in.','Sparky\'s ready for today\'s check-in.')})(sxHero);
render();
