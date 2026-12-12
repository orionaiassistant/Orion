/* ui74: a simpler Orion Plus page, Sparky's home on Streaks, and a full-screen win moment after each check-in. */
(()=>{
/* ---------- Orion Plus: short and clear ---------- */
if(typeof second==='function'){const base=second;second=function(){
 const live=ONLINE(),on=live?!!(PLUSD&&PLUSD.b&&PLUSD.b.plus):!!(S.sub&&S.sub.active),two=S.assistants[1];
 if(on||two)return base.apply(this,arguments);try{plusLoad()}catch(e){}
 const paid=/paid=1/.test(location.hash),canceled=/canceled=1/.test(location.hash),a1=S.assistants[0];
 const perks=[['users','Its own memory and chats','Keep work, business or family completely separate.'],['sparkle','Teams up with your first Orion','Say "team up" and both split a big job, then double-check each other.'],['grid','Switch in one tap','Always labeled, so you know who you\'re talking to.']];
 return `<div class="px">${canceled?`<div class="card okbar warnbar">${ic('x',15)} Checkout was canceled. Nothing was charged.</div>`:''}${paid?`<div class="card okbar">${ic('check',15)} Payment received. Plus turns on as soon as Stripe confirms it, usually within seconds.</div>`:''}
 <section class="px-hero"><div class="px-pair">${plusPair(116,a1?a1.name:'Orion','Orion 2','Yours today','For everything else')}</div>
  <h1>Two Orions. Twice the help.</h1><p>Keep your personal Orion, and add a second one for work, business or anything else.</p>
  <div class="px-price"><b>$9.99</b><span>/month</span></div>
  <button class="btn lg px-go" data-a="plus">Get Orion Plus ${ic('arrow',16)}</button>
  <p class="px-fine">Cancel anytime. Billed monthly until you cancel.</p></section>
 <section class="px-perks">${perks.map(([i,t,d])=>`<div class="px-perk"><span>${ic(i,20)}</span><div><b>${t}</b><em>${d}</em></div></div>`).join('')}</section>
 <section class="px-how"><h2>How team-up works</h2><ol>${[['1','You ask once','"Plan my product launch"'],['2','They split the work','One plans, one researches'],['3','You get one answer','Checked by both']].map(([n,t,d])=>`<li><em>${n}</em><b>${t}</b><span>${d}</span></li>`).join('')}</ol></section>
 <section class="px-faq">${[['Can I cancel anytime?','Yes, in two taps. You keep Plus until the end of the month you paid for.'],['What happens to my second Orion if I cancel?','It\'s locked, not deleted. Everything it knows is kept, ready when you come back.'],['Does my free Orion change?','No. Your first Orion stays exactly as it is, free.']].map(([q,a])=>`<details><summary>${q}${ic('down',16)}</summary><p>${a}</p></details>`).join('')}</section>
 <div class="px-end"><button class="btn lg px-go" data-a="plus">Get Orion Plus · $9.99/month</button><a href="#orion" class="px-later">Maybe later</a></div></div>`}}
/* ---------- Streaks: Sparky's home ---------- */
const SAY={none:['Hi! I\'m Sparky.','Pick one tiny thing and we\'ll start a streak together.'],todo:['I\'m ready!','Let\'s check in and keep our streak glowing.'],done:['We did it today!','I\'m glowing. See you tomorrow.']};
function home(){const D=stData();const ss=(D&&D.streaks)||[];if(!ss.length)return '';
 const done=ss.filter(x=>x.checkedToday).length,n=ss.length,best=Math.max(...ss.map(x=>x.count||0)),open=ss.find(x=>!x.checkedToday),mood=done===n?'done':'todo',[h,l]=SAY[mood];
 return `<section class="sph ${mood}"><div class="sph-scene"><span class="sph-st s1">${ic('sparkle',16)}</span><span class="sph-st s2">${ic('sparkle',12)}</span><span class="sph-st s3">${ic('sparkle',20)}</span>
  <div class="sph-bub"><b>${h}</b> ${l}</div><div class="sph-sp">${spark(mood==='done'?'proud':'happy',150)}</div><div class="sph-floor"></div></div>
  <div class="sph-stats"><div><span class="ic f">${ic('sparkle',15)}</span><em>Streak</em><b>${best} day${best===1?'':'s'}</b></div><div><span class="ic g">${ic('check',15)}</span><em>Today</em><b>${done} of ${n}</b></div></div>
  ${open?`<button class="sph-go" data-a="stin" data-id="${open.id}">Check in: ${esc(open.title||'today')}</button>`:`<div class="sph-ok">${ic('check',16)} All checked in. Come back tomorrow!</div>`}</section>`}
if(typeof streaksPage==='function'){const base=streaksPage;streaksPage=function(){const h=base.apply(this,arguments),x=home();if(!x)return h;
 const i=h.indexOf('<div class="hq"');if(i>=0)return h.slice(0,i)+x+h.slice(i);const m=h.match(/<\w+ class="sx sx2/);return m?h.slice(0,m.index)+x+h.slice(m.index):x+h}}
/* ---------- the win moment ---------- */
let lastWin=0;
function win(n,title){if(Date.now()-lastWin<1500||NXC.rm)return;lastWin=Date.now();document.querySelector('.swin')?.remove();
 const el=document.createElement('div');el.className='swin';el.setAttribute('role','dialog');el.setAttribute('aria-label','Check-in complete');
 const fx=[['f',18,8,'0s'],['f',78,14,'.15s'],['s',12,40,'.3s'],['m',82,44,'.2s'],['f',24,70,'.45s'],['s',74,74,'.35s']].map(([k,x,y,d])=>`<span class="sw-fx ${k}" style="left:${x}%;top:${y}%;animation-delay:${d}">${ic(k==='m'?'medal':k==='s'?'sparkle':'sparkle',k==='f'?26:22)}</span>`).join('');
 el.innerHTML=`<div class="sw-in">${fx}<div class="sw-sp">${spark('proud',170)}<span class="sw-cup">${ic('medal',30)}</span></div>
  <div class="sw-n"><b data-to="${n}">${Math.max(0,n-1)}</b><span>day streak</span></div><h2>${n===1?'Your streak has begun!':'Another day, done!'}</h2><p>${esc(title||'')}${title?' · ':''}+10 XP</p>
  <button class="sw-go">Keep going ${ic('arrow',16)}</button></div>`;
 document.body.appendChild(el);try{chime('done')}catch(e){}
 setTimeout(()=>{const b=el.querySelector('.sw-n b');if(b){b.textContent=n;b.classList.add('pop')}},650);
 const close=()=>{el.classList.add('out');setTimeout(()=>el.remove(),300)};el.querySelector('.sw-go').onclick=close;el.addEventListener('click',e=>{if(e.target===el)close()});setTimeout(()=>{if(el.isConnected)close()},5200)}
/* the check-in already gets a full-screen celebration, so the win moment above is kept for other uses only */
try{render()}catch(e){}
})();
