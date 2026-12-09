/* ui25: landing flow and motion. Show the path from first look to everyday use:
   hero → try it → how it works (3 steps) → what it does → modes you can preview → Orion Plus → sign up.
   Sections reveal as you scroll, the header tightens, and the mode cards preview the real workspace. */

const HOW=[['sparkle','Say hi','Open Orion and start talking. No other accounts, keys or setup.'],['layers','Pick how it works','Choose a mode: POLARIS for your day, NOVA for building, ATLAS for research, AURA for life.'],['flag','Hand it the work','Plans, reminders, research and checklists show up as you go, and Orion asks before anything important.']];
let LMODE='polaris';
landing=(old=>function(){let h=old();
 /* how it works, right after the demo */
 const how=`<section class="band lhow" id="how"><div class="wrap"><div class="lhd" data-rv><span class="eyebrow">How it works</span><h2>From hello to handled in three steps.</h2></div>
  <div class="howg">${HOW.map(([i,t,d],n)=>`<div class="howc" data-rv style="--d:${n*90}ms"><span class="hown">${n+1}</span><span class="capi" style="--h:${['91 141 255','124 112 255','64 190 230'][n]}">${ic(i,20)}</span><b>${t}</b><p>${d}</p></div>`).join('')}</div>
  <div class="howcta" data-rv><a class="btn" href="#join">Get started free ${ic('arrow',15)}</a></div></div></section>`;
 h=h.replace('<section class="band alt" id="features">',how+'<section class="band alt" id="features">');
 /* the mode strip becomes a live preview of each workspace */
 const i=h.indexOf('<div class="sigstrip">'),j=i<0?-1:h.indexOf('<p class="captrust">',i);
 if(i>0&&j>0){const m=sigOf(LMODE);const strip=`<div class="lmodes" data-rv><div class="lmtabs" role="tablist" aria-label="Preview a mode">${SIG.map(x=>`<button role="tab" aria-selected="${x.id===LMODE}" class="${x.id===LMODE?'on':''}" data-a="lmode" data-v="${x.id}" style="--s:${x.h}"><span class="sigi">${ic(x.icon,15)}</span><span><b>${x.name}</b><span>${x.line}</span></span></button>`).join('')}</div>
  <div class="lmstage" style="--sig:${m.h}">${lmPreview()}</div></div>`;h=h.slice(0,i)+strip+h.slice(j)}
 h=h.replace('<h3 class="sigsh">Four signature modes, one Orion</h3>','<h3 class="sigsh" data-rv>Four signature modes. Tap one to see its workspace.</h3>');
 /* reveal cues */
 h=h.replace(/<div class="capc"/g,(x,k)=>'<div class="capc" data-rv').replace('<div class="dgrid">','<div class="dgrid" data-rv>').replace('<div class="sg2">','<div class="sg2" data-rv>').replace(/<div class="lhd">/g,'<div class="lhd" data-rv>');
 return h})(landing);
function lmPreview(){const keep=SIGM;SIGM=LMODE;let html='';try{const a=demoInit();html=emptyHTML(a)}finally{SIGM=keep}return html.replace(/data-a="sug"/g,'data-a="lmtry"')}
ACT.lmode=b=>{LMODE=b.dataset.v;const st=document.querySelector('.lmstage');document.querySelectorAll('.lmtabs button').forEach(x=>{const on=x.dataset.v===LMODE;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});if(st){st.style.setProperty('--sig',sigOf(LMODE).h);st.classList.remove('swap');void st.offsetWidth;st.classList.add('swap');st.innerHTML=lmPreview()}};
/* trying a prompt from a mode preview runs it in the live demo above */
ACT.lmtry=b=>{document.getElementById('demo')?.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>demoSend(b.dataset.t),450)};

/* ---------- motion: reveal on scroll, header that tightens ---------- */
const RV_IO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('rvin');RV_IO.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'}):null;
function rvArm(){document.querySelectorAll('[data-rv]:not(.rvarm)').forEach(e=>{e.classList.add('rvarm');if(RV_IO)RV_IO.observe(e);else e.classList.add('rvin')})}
addEventListener('scroll',()=>{const n=document.querySelector('.lnav');if(n)n.classList.toggle('tight',scrollY>24)},{passive:true});
render=(old=>function(){old();if(routeOf()==='home')setTimeout(rvArm,0)})(render);
render.keep=true;render();
