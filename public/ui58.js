/* ui58: "See Orion at work" as a live animation.
   Four everyday scenes play on their own: the request is typed, the orb thinks, Orion answers,
   and the card builds itself piece by piece. Tap a scene to jump to it. Pauses when off screen. */
(()=>{
const SC=[
 {k:'mail',ico:'mail',tab:'Email reminders',ask:'Email me a reminder to pay rent Friday at 9',say:'Done. I\'ll email you Friday at 9:00 AM so it\'s right in your inbox.',
  card:{t:'Scheduled email',s:'Friday · 9:00 AM · to your inbox',mail:1,rows:[['Fri','Reminder: pay rent','From Orion · 9:00 AM'],['Sun','Call Mom','From Orion · 5:00 PM']],foot:'Lands in your inbox right on time'}},
 {k:'day',ico:'cal',tab:'Plan my Saturday',ask:'Plan a fun, easy Saturday for me',say:'Here\'s a relaxed Saturday with room to breathe. I set a reminder for the morning.',
  card:{t:'Your Saturday',s:'4 plans · reminder at 8:30 AM',rows:[['9:00','Farmers market','Grab coffee on the way'],['11:30','Brunch with Sam','Table for 2 booked'],['2:00','Lake walk','About 45 minutes'],['7:00','Movie night','Popcorn is on the list']],foot:'Reminder set for 8:30 AM'}},
 {k:'trip',ico:'globe',tab:'Weekend trip',ask:'Plan a weekend in San Diego',say:'Two easy days by the water, plus a packing list. I\'ll tick things off as you pack.',
  card:{t:'San Diego weekend',s:'2 days · packing list',rows:[['Sat','Beach morning at La Jolla','Tide pools at 10'],['Sat','Tacos in Little Italy','Locals\' favorite'],['Sun','Balboa Park and the zoo','Go early']],check:['Sunscreen','Swimsuit','Phone charger'],foot:'3 of 3 packed'}},
 {k:'food',ico:'heart',tab:'Dinners this week',ask:'Give me 5 easy dinners for this week',say:'Five quick dinners, under 30 minutes each, and a grocery list ready to go.',
  card:{t:'Dinners this week',s:'All under 30 minutes',rows:[['Mon','Lemon garlic pasta','20 min'],['Tue','Chicken tacos','25 min'],['Wed','Veggie stir-fry','15 min'],['Thu','Salmon and rice','25 min'],['Fri','Homemade pizza','30 min']],foot:'Grocery list: 14 items'}},
 {k:'save',ico:'target',tab:'Save for a trip',ask:'Help me save $1,000 for a trip by June',say:'Easy: put aside $42 a week. I\'ll cheer you on and nudge you on Fridays.',
  card:{t:'Trip fund',s:'$1,000 by June',goal:1,rows:[['1','Put $42 aside every Friday','Reminder on'],['2','Skip one takeout a week','Saves about $15'],['3','Sell one thing you don\'t use','Quick win']],foot:'On track · 38% already'}}];
let I=0,RUN=0,VIS=true,TIMER=null;
const wait=ms=>new Promise(r=>{TIMER=setTimeout(r,ms)});
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function shell(){return `<div class="wrap"><div class="lhd" data-rv><span class="eyebrow">Examples</span><h2>See Orion at work.</h2><p class="sub">Ask in plain words. Orion plans it, builds it and keeps track.</p></div>
 <div class="aw"><div class="aw-tabs" role="tablist">${SC.map((s,i)=>`<button role="tab" class="aw-tab" data-a="awgo" data-i="${i}">${ic(s.ico,16)}<span>${s.tab}</span><i class="aw-pr"></i></button>`).join('')}</div>
 <div class="aw-stage"><div class="aw-chat"><div class="aw-top"><span class="aw-orb">${mark('idle',44)}</span><div><b>Orion</b><span class="aw-st">Ready</span></div></div><div class="aw-msgs"></div>
  <div class="aw-in"><span class="aw-typed"></span><span class="aw-caret"></span><span class="aw-send">${ic('arrow',16)}</span></div></div>
  <div class="aw-card"></div></div></div>
 <div class="aw-cta"><a class="btn lg" href="#join">Try it yourself, free ${ic('arrow',16)}</a></div></div>`}
function setOrb(st,label){const o=document.querySelector('#demo .aw-orb');if(!o)return;const n=o.querySelector('.nx');if(n){NX_STATES.forEach(s=>n.classList.remove('s-'+s));n.classList.add('s-'+st)}const l=document.querySelector('#demo .aw-st');if(l)l.textContent=label}
function cardHTML(c){return `<div class="awc-h"><div><b>${c.t}</b><span>${c.s}</span></div>${c.goal?`<div class="awc-ring"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" class="b"/><circle cx="23" cy="23" r="19" class="f" transform="rotate(-90 23 23)"/></svg><em>38%</em></div>`:''}</div>
 <ol class="awc-rows">${c.rows.map(r=>`<li><span class="awc-k">${r[0]}</span><div><b>${r[1]}</b><span>${r[2]}</span></div><span class="awc-ok">${ic('check',13)}</span></li>`).join('')}</ol>
 ${c.check?`<div class="awc-chk"><span>Packing</span>${c.check.map(x=>`<label><i>${ic('check',11)}</i>${x}</label>`).join('')}</div>`:''}
 <div class="awc-f">${ic('check',14)} ${c.foot}</div>`}
async function play(i,run){const s=SC[i],root=document.getElementById('demo');if(!root)return;
 root.querySelectorAll('.aw-tab').forEach((t,j)=>{t.classList.toggle('on',j===i);t.setAttribute('aria-selected',j===i);t.classList.remove('go')});
 const tab=root.querySelectorAll('.aw-tab')[i];void tab.offsetWidth;tab.classList.add('go');
 const msgs=root.querySelector('.aw-msgs'),typed=root.querySelector('.aw-typed'),card=root.querySelector('.aw-card');
 msgs.innerHTML='';typed.textContent='';card.className='aw-card';card.innerHTML=cardHTML(s.card);setOrb('idle','Ready');
 const ok=()=>run===RUN&&document.getElementById('demo');
 if(rm){msgs.innerHTML=`<div class="aw-u">${s.ask}</div><div class="aw-j">${s.say}</div>`;card.classList.add('show','done');card.querySelectorAll('li,.awc-chk label').forEach(e=>e.classList.add('in','ok'));return}
 await wait(500);for(const ch of s.ask){if(!ok())return;typed.textContent+=ch;await wait(28+Math.random()*30)}
 await wait(250);if(!ok())return;root.querySelector('.aw-send').classList.add('hit');
 msgs.insertAdjacentHTML('beforeend',`<div class="aw-u">${s.ask}</div>`);typed.textContent='';await wait(200);root.querySelector('.aw-send').classList.remove('hit');
 setOrb('thinking','Thinking…');msgs.insertAdjacentHTML('beforeend',`<div class="aw-j aw-dots"><i></i><i></i><i></i></div>`);await wait(1100);if(!ok())return;
 const j=msgs.querySelector('.aw-dots');j.classList.remove('aw-dots');j.innerHTML='';setOrb('speaking','Answering');
 for(const w of s.say.split(' ')){if(!ok())return;j.textContent+=(j.textContent?' ':'')+w;await wait(55)}
 setOrb('executing','Building your plan');card.classList.add('show');await wait(450);
 for(const li of card.querySelectorAll('li')){if(!ok())return;li.classList.add('in');await wait(380)}
 if(s.card.goal){card.classList.add('fill');await wait(700)}
 for(const lb of card.querySelectorAll('.awc-chk label')){if(!ok())return;lb.classList.add('ok');await wait(380)}
 if(s.k==='day'||s.k==='food'){const l=card.querySelector('li');if(l){l.classList.add('ok');await wait(300)}}
 card.classList.add('done');setOrb('done','Done');await wait(700);setOrb('idle','Ready');
 await wait(3200);if(ok())go((i+1)%SC.length)}
function go(i){clearTimeout(TIMER);I=i;RUN++;if(VIS)play(i,RUN)}
ACT.awgo=b=>go(+b.dataset.i);
function mount(){const d=document.getElementById('demo');if(!d||d.dataset.aw)return;d.dataset.aw=1;d.classList.add('law');d.innerHTML=shell();
 if('IntersectionObserver' in window){new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!VIS){VIS=true;go(I)}else if(!v){VIS=false;clearTimeout(TIMER);RUN++}},{threshold:.15}).observe(d)}
 VIS=false;setTimeout(()=>{const r=d.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){VIS=true;go(0)}},50)}
try{exShow=function(){}}catch(e){}
render=(o=>function(){const r=o.apply(this,arguments);try{mount()}catch(e){}return r})(render);
new MutationObserver(()=>{try{mount()}catch(e){}}).observe(document.getElementById('root'),{childList:true});
mount();
})();
