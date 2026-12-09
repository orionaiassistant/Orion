/* ui8: orb light spheres that follow what Orion is doing, calmer research, moving charts, "your own personal assistant" landing. */

/* ---------- orb: state + focus ---------- */
let ORBF=null;
const ORBK={memory:['#ffc061','Remembering what you told it'],research:['#a98bff','Researching an answer'],comm:['#5ee0ff','Texting you back'],plan:['#63e6a6','Planning your week'],personal:['#ff8fc4','Learning what you like'],think:['#dff0ff','Thinking it through']};
setMark=function(st,ms){markSt=st;document.querySelectorAll('#root .jm.live').forEach(e=>{const sm=e.classList.contains('sm');e.className=`jm s-${st} live${sm?' sm':''}${ORBF?' f-'+ORBF:''}`});document.querySelectorAll('.jstate').forEach(e=>e.textContent=STL[st]);clearTimeout(setMark.t);if(ms)setMark.t=setTimeout(()=>setMark(CALL.on&&CALL.state==='connected'?'listening':'idle'),ms)};
function orbFocus(k){ORBF=k||null;document.querySelectorAll('#root .jm.live').forEach(e=>{[...e.classList].filter(c=>c.startsWith('f-')).forEach(c=>e.classList.remove(c));if(ORBF)e.classList.add('f-'+ORBF)});clearTimeout(orbFocus.t);if(k)orbFocus.t=setTimeout(()=>orbFocus(null),4200)}
brain=(old=>function(a,t,via){const r=old(a,t,via);try{const p=r.pid&&getP(a,r.pid),s=String(t).toLowerCase();let k='think';
 if(p&&p.type==='research'||/research|source|evidence/.test(s))k='research';
 else if(r.text||/\b(text|call|message)\b/.test(s))k='comm';
 else if(p&&['calendar','timeline','goals','tasks','meal','check','calc','flow'].includes(p.type)||/remind|schedule|plan|goal|week|tomorrow|meeting/.test(s))k='plan';
 else if(/remember|forget|memory|my name|i (like|love|hate|prefer)/.test(s))k=/i (like|love|hate|prefer)/.test(s)?'personal':'memory';
 else if(/prefer|voice|quiet hours|setting|language/.test(s))k='personal';
 setTimeout(()=>orbFocus(k),60);if(r.r)r.r=r.r.replace(', each claim rated on its own','')}catch(e){}return r})(brain);

/* ---------- research: no confidence meters, sources tucked away ---------- */
const srcFold=(T,open)=>`<details class="srcd"${open?' open':''}><summary>${ic('book',16)}<span>Sources (${T.src.length})</span><span class="logos">${[...new Set(T.src.map(k=>SRC[k].o.split(' · ')[0]))].slice(0,3).map(o=>`<span>${esc(o.length>26?o.slice(0,24)+'…':o)}</span>`).join('')}</span>${ic('down',16)}</summary><div class="srcs">${T.src.map(srcCard).join('')}</div></details>`;
resR=(old=>function(a,p){const d=p.data;if(d.plan||d.mode==='report')return old(a,p).replace(' Each claim below is rated on its own.','');const T=KB[d.topic];if(!T)return '<div class="empty">This research is no longer available.</div>';
 const lite=!!d.compact,F=lite?T.f.filter(f=>f.s.length).slice(0,3):T.f;
 return `<div class="rc${lite?' lite':''}"><div class="rch"><span class="pill blue">${ic('book',12)} ${esc(T.domain)}</span></div><h3 class="rct">${esc(T.title)}</h3><p class="rci">${esc(T.intro)}</p>
 <div class="rsec"><h4>WHAT MATTERS</h4>${F.map((f,i)=>`<details class="kf"${i<(lite?1:2)?' open':''}><summary><span class="dotm"></span><b>${esc(f.t)}</b>${ic('down',14)}</summary><p>${esc(f.why)}</p>${f.s.length?'':'<div class="srcref small">No reliable source supports this.</div>'}</details>`).join('')}</div>
 ${!lite&&T.dis?`<div class="disag"><h4>${ic('users',14)} Where experts disagree</h4><p>${esc(T.dis)}</p></div>`:''}${!lite&&T.fresh?`<div class="care">${ic('clock',15)}<span>${esc(T.fresh)}</span></div>`:''}
 <div class="rsec"><h4>WHAT TO DO WITH IT</h4><div class="prac">${(lite?T.use.slice(0,3):T.use).map(u=>`<div>${ic('check',14)}<span>${esc(u)}</span></div>`).join('')}</div></div>
 ${!lite&&T.shop?`<div class="rsec"><h4>SHOPPING LIST</h4><div class="chips">${T.shop.map(x=>`<span class="pill">${esc(x)}</span>`).join('')}</div></div>`:''}
 ${!lite&&T.care?`<div class="care">${ic('shield',15)}<span>${esc(T.care)}</span></div>`:''}
 ${T.src.length?srcFold(T):''}
 ${lite?'':`<div class="ract">${T.acts.map((x,i)=>`<button class="btn sm${i?' ghost':''}" data-a="kact" data-k="${x[0]}" data-t="${d.topic}">${x[1]}</button>`).join('')}<button class="btn sm ghost" data-a="sug" data-t="Research ${esc(T.name)} thoroughly">Go deeper</button></div>`}</div>`})(resR);
REG.research.render=resR;
knowledge=(old=>function(){return old().replace('How '+esc(A().name)+' researches, how sure it is, and where','How '+esc(A().name)+' researches and where').replace(/<div class="card c5"><h3>Confidence levels<\/h3>[\s\S]*?<\/p><\/div>/,'').replace('<div class="card c7"><h3>How Orion researches','<div class="card c12"><h3>How Orion researches').replace('Rates confidence for each claim','Flags what is still being studied')})(knowledge);
FAQS.forEach(f=>{f[1]=f[1].replace(/Each claim gets a confidence rating, and every source links to the original\./,'When sources matter, Orion shows them, and each one links to the original.')});

/* ---------- charts that move ---------- */
const VZPREV={};const vzDraw0=drawCharts;
const vzOne=el=>vzDraw0({querySelectorAll:()=>[el]});
function vzTween(el,from,to,ms=750){const t0=performance.now(),e=x=>1-Math.pow(1-x,3);el.classList.add('still');el._tw=(el._tw||0)+1;const my=el._tw;
 const step=now=>{if(el._tw!==my)return;const k=Math.min(1,(now-t0)/ms),q=e(k);el.dataset.c=JSON.stringify({...to,values:to.values.map((v,i)=>(from[i]??v)+(v-(from[i]??v))*q)});
  if(k<1){vzOne(el);requestAnimationFrame(step)}else{el.dataset.c=JSON.stringify(to);if(el._ro){el._ro.disconnect();el._ro=null}vzOne(el)}};requestAnimationFrame(step)}
drawCharts=function(root=document){root.querySelectorAll('.vz').forEach(el=>{let c;try{c=JSON.parse(el.dataset.c)}catch(e){return}const k=el.dataset.k;
 if(k){const pv=VZPREV[k];VZPREV[k]=c.values.slice();if(pv&&pv.length===c.values.length&&pv.some((v,i)=>v!==c.values[i])){vzTween(el,pv,c);return}if(pv)el.classList.add('still')}
 vzOne(el)})};
chartR=(old=>function(a,p){return old(a,p).replace(/<div class="vz" /g,`<div class="vz" data-k="${p.id}" `)})(chartR);
REG.chart&&(REG.chart.render=chartR);

/* live demo data on the landing page */
const LIVE={spend:{i:0,m:[['September',[1450,560,210,240]],['October',[1450,490,170,310]],['November',[1450,520,180,260]]]},save:{n:6}};
function liveStep(){if((location.hash.slice(1)||'home')!=='home'||document.hidden)return;
 document.querySelectorAll('.vz[data-live]').forEach(el=>{if(!el._vis)return;let c;try{c=JSON.parse(el.dataset.c)}catch(e){return}const box=el.closest('.pb'),old=c.values.slice();
  if(el.dataset.live==='spend'){const L=LIVE.spend;L.i=(L.i+1)%L.m.length;const [mo,v]=L.m[L.i];c={...c,values:v};const tot=v.reduce((s,x)=>s+x,0);
   const ul=box.querySelector('.dn ul');if(ul)ul.innerHTML=c.labels.map((l,i)=>`<li data-i="${i}"><i style="background:${VPAL[i%7]}"></i><span>${esc(l)}</span><b>${fL(v[i],'$')}</b><span>${Math.round(v[i]/tot*100)}%</span></li>`).join('');
   const s=box.querySelector('.vzs');if(s)s.innerHTML=`<b>${mo}</b> · ${vzSummary(c,'donut')}`}
  else{const L=LIVE.save;L.n++;let v=c.values.slice(1),lab=c.labels.slice(1);const nx=Math.round(v[v.length-1]+90+((L.n*137)%170));
   if(L.n>18){L.n=6;v=[600,780,900,1010,1200,1420];lab=['Wk 1','Wk 2','Wk 3','Wk 4','Wk 5','Wk 6']}else{v.push(nx);lab.push('Wk '+L.n)}
   c={...c,labels:lab,values:v};const s=box.querySelector('.vzs');if(s)s.innerHTML=vzSummary(c,'line');
   if(L.n===6){el.dataset.c=JSON.stringify(c);el.classList.remove('still');if(el._ro){el._ro.disconnect();el._ro=null}vzOne(el);return}}
  vzTween(el,old,c,900)})}
setInterval(liveStep,3400);
wsxHTML=(old=>function(){return old().replace('data-t="donut"','data-t="donut" data-live="spend"').replace('data-t="line"','data-t="line" data-live="save"')
 .replace(/(<p>Here's my spending[^<]*<\/p>)/,`$1<span class="livebadge"><i></i>Live</span>`).replace('<p>Show my savings over the last six weeks</p>','<p>Track my savings</p><span class="livebadge"><i></i>Live</span>')})(wsxHTML);
let VZIO=null;
function vzWatch(){if(!('IntersectionObserver' in window))return;VZIO&&VZIO.disconnect();VZIO=new IntersectionObserver(es=>es.forEach(en=>{const el=en.target;el._vis=en.isIntersecting;
  if(en.isIntersecting&&!el._seen){el._seen=1;if(el.classList.contains('vz')){if(el._ro){el._ro.disconnect();el._ro=null}vzOne(el)}else el.innerHTML=el.innerHTML}}),{threshold:.35});
 document.querySelectorAll('.lmain .vz, .lmain .rings, #root .vz[data-live]').forEach(el=>VZIO.observe(el))}

/* ---------- landing: personal assistant first, then everything it can do ---------- */
const PILLS=[['msg','Texts'],['phone','Calls'],['grid','Workspace'],['book','Research'],['sparkle','Memory'],['check','Goals']];
const dayHTML=()=>{const b=(t,me)=>`<div class="bub2${me?' me':''}">${esc(t)}</div>`;const card=(tm,cls,lab,ico,body)=>`<div class="dc rv"><div class="dt"><time>${tm}</time><span class="ch2 c-${cls}">${ic(ico,12)} ${lab}</span></div>${body}</div>`;
 return `<div class="day">${[
 card('7:30 AM','call','Call','phone',`<div class="row" style="gap:10px;flex-wrap:nowrap">${mark('speaking',34)}<b style="font-size:14px">Orion is calling</b></div>${b("Morning. Rain until 9, so I moved your run to 6 PM. First meeting's at 10.")}${b('Perfect, thanks.',1)}`),
 card('9:15 AM','text','Text','msg',`${b('remind me to pay rent tonight',1)}${b("Done. I'll text you at 8 PM.")}`),
 card('12:40 PM','chat','Chat','chat',`${b('What should I eat for more energy?',1)}${b('Regular meals with whole grains, protein and fruit. I put a 4-day plan in your workspace.')}`),
 card('3:00 PM','work','Workspace','grid',`${b('Compare these three gyms',1)}<div class="mini-hb">${[['Northside',39],['Peak',55],['City Fit',29]].map((x,i)=>`<div><span>${x[0]}</span><i style="width:${x[1]/55*100}%;animation-delay:${i*120}ms"></i><b>$${x[1]}</b></div>`).join('')}</div><span class="small">Monthly cost · City Fit is cheapest, Peak is closest</span>`),
 card('6:30 PM','text','Text','msg',`${b("Heading home? For pasta night you're out of garlic and parmesan. Want the list?")}${b('yes',1)}${b('Sent. 4 items.')}`),
 card('9:30 PM','quiet','Quiet hours','clock',`${b("Quiet hours are on. Tomorrow's ready: two meetings, gym at 7, rent reminder sent.")}<span class="small">No calls until 7 AM unless you say so.</span>`)].join('')}</div>`};
landing=(old=>function(){let h=old();
 h=h.replace(/<h1>[\s\S]*?<\/h1><p class="sub">[\s\S]*?<\/p>/,`<span class="orbst" id="orbst"><i></i><span>Ready when you are</span></span><h1>Your own <span class="gr">personal assistant.</span></h1><p class="sub">Text it. Call it. Chat with it. Orion remembers what matters, handles the details, and lays everything out beautifully on your laptop and phone.</p><div class="hpills">${PILLS.map(p=>`<span>${ic(p[0],15)}${p[1]}</span>`).join('')}</div>`)
  .replace('<a class="btn lg" href="#join">Create your free assistant</a><a class="btn lg ghost" href="#orion">Explore the app</a>','<a class="btn lg" href="#join">Get Orion free</a><a class="btn lg ghost" href="#orion">Try it now</a>')
  .replace('<a class="btn sm" href="#join">Get started</a>','<a class="btn sm" href="#join">Get Orion free</a>');
 const dayS=`<section class="band" id="day"><div class="wrap"><div class="center rv"><span class="eyebrow">A day with Orion</span><h2>Little things, handled.<br>All day long.</h2><p class="sub">Calls, texts, answers and plans, right when you need them. Here's an ordinary Tuesday.</p></div>${dayHTML()}<p class="small center" style="margin-top:14px">Sample day. Swipe on your phone.</p></div></section>`;
 h=h.replace('<section class="band" id="research">',dayS+'<section class="band alt" id="research">');
 h=h.replace(/(<section class="band alt" id="research">)[\s\S]*?<\/section>/,`$1<div class="wrap"><div class="center rv"><span class="eyebrow">Research</span><h2>Ask anything.<br>Get what actually helps.</h2><p class="sub">Orion reads trusted sources, pulls out what matters, and turns it into something you can use, like a meal plan or a reminder.</p></div><div class="rpv rv">${resR(null,{data:{topic:'strawberries',mode:'card',compact:true}})}</div></div></section>`);
 h=h.replace('<section class="band alt" id="features">','<section class="band" id="features">');
 h=h.replace(/<a class="btn lg" href="#join">Create your free assistant<\/a>/g,'<a class="btn lg" href="#join">Get Orion free</a>');
 return h+`<div class="mcta" id="mcta"><a class="btn" href="#join">Get Orion free</a><a class="btn ghost" href="#orion">Try it</a></div>`})(landing);

/* hero orb cycles through what Orion might be doing */
let HERO_T=null,HERO_I=0;
function heroCycle(){clearInterval(HERO_T);const ks=Object.keys(ORBK);HERO_T=setInterval(()=>{const o=document.querySelector('.lhero .hmark .jm'),st=document.getElementById('orbst');if(!o||!st){clearInterval(HERO_T);return}
 const k=ks[HERO_I++%ks.length];[...o.classList].filter(c=>c.startsWith('f-')).forEach(c=>o.classList.remove(c));o.classList.add('f-'+k);st.querySelector('i').style.background=ORBK[k][0];st.querySelector('i').style.boxShadow=`0 0 12px ${ORBK[k][0]}`;const sp=st.querySelector('span');sp.style.opacity=0;setTimeout(()=>{sp.textContent=ORBK[k][1];sp.style.opacity=1},220)},2600)}
function mctaTick(){const m=document.getElementById('mcta');if(!m)return;const hero=document.querySelector('.lhero'),fin=document.querySelector('.band.final');const y=window.scrollY,show=hero&&y>hero.offsetHeight*.7&&!(fin&&fin.getBoundingClientRect().top<window.innerHeight*.6);m.classList.toggle('on',!!show)}
document.addEventListener('scroll',mctaTick,{passive:true});
render=(old=>function(){old();const r=location.hash.slice(1)||'home';if(r==='home'){heroCycle();mctaTick();document.title='Orion · Your own personal assistant'}else clearInterval(HERO_T);setTimeout(vzWatch,50)})(render);
render();
