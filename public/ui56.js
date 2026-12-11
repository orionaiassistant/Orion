/* ui56: friendlier landing page and first minutes.
   Landing: plain hero line, a short menu, "How it works" right after the hero, then what Orion does, the live example,
   voice, streaks, Plus, and the founders' offer near the end. No sample-founder row.
   Sign-up: honest line (no "calls"), show/hide password. Tour: plain words. Chat: greets you by name. */
(()=>{
const onLanding=()=>!!document.querySelector('.lhero');
function landingTidy(){if(!onLanding())return;const root=document.getElementById('root');if(!root||root.dataset.l56===String(root.childElementCount)+location.hash)return;
 const sub=document.querySelector('.lhero .sub, .lh2 .sub, .lh2 p');
 document.querySelectorAll('.lhero p').forEach(p=>{if(/Multiple intelligences/.test(p.textContent))p.textContent='Plans your day, remembers what matters, researches anything and gets things done. Just talk or type.'});
 // short menu
 const nav=document.querySelector('header.lnav nav');
 if(nav&&!nav.dataset.l56){nav.dataset.l56=1;const keep=[...nav.querySelectorAll('a,button')].filter(a=>/Sign in|Get started/.test(a.textContent));
  const mk=(t,v)=>{const a=document.createElement('a');a.className='tl';a.href='#home';a.dataset.a='lgo';a.dataset.v=v;a.textContent=t;return a};
  nav.innerHTML='';[mk('How it works','how2'),mk('Features','features'),mk('Examples','demo'),mk('Pricing','second')].forEach(a=>nav.appendChild(a));keep.forEach(a=>nav.appendChild(a))}
 document.querySelectorAll('.lhero button[data-a="lgo"]').forEach(b=>{b.textContent='See it in action';b.dataset.v='demo'});
 // how it works, right after the hero
 const steps=document.querySelector('.lfin .finsteps'),hero=document.querySelector('.lhero');
 if(steps&&hero&&!document.getElementById('how2')){const s=document.createElement('section');s.className='band lhow2';s.id='how2';const w=document.createElement('div');w.className='wrap';w.appendChild(steps);s.appendChild(w);hero.after(s)}
 // order: features, examples, voice, streaks, plus, founders, final
 const order=['features','demo','voice','streaks','second','founders'].map(id=>document.getElementById(id)).filter(Boolean);
 let at=document.getElementById('how2')||hero;
 order.forEach(sec=>{const extra=sec.id==='streaks'?sec.nextElementSibling:null;at.after(sec);at=sec;if(extra&&!extra.matches('section.band,.lfin')){sec.after(extra);at=extra}});
 document.querySelectorAll('.ft-wall').forEach(e=>e.remove());
 root.dataset.l56=String(root.childElementCount)+location.hash}
function authTidy(){const f=document.querySelector('.form .card');if(!f)return;
 f.querySelectorAll('p').forEach(p=>{if(/including calls/.test(p.textContent))p.textContent='Free to start. No credit card needed.'});
 f.querySelectorAll('input[type="password"]:not([data-l56])').forEach(inp=>{inp.dataset.l56=1;const w=document.createElement('span');w.className='pw56';inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
  const b=document.createElement('button');b.type='button';b.className='pw56b';b.textContent='Show';b.setAttribute('aria-label','Show password');
  b.onclick=()=>{const s=inp.type==='password';inp.type=s?'text':'password';b.textContent=s?'Hide':'Show';b.setAttribute('aria-label',s?'Hide password':'Show password')};w.appendChild(b)})}
function chatGreet(){const h=document.querySelector('.cx-hero h2');if(!h||h.dataset.l56)return;h.dataset.l56=1;
 const u=typeof S==='object'&&S&&S.user,nm=u&&!u.guest&&u.name?String(u.name).trim().split(/\s+/)[0]:'';if(!nm)return;
 const hr=new Date().getHours(),part=hr<5?'evening':hr<12?'morning':hr<17?'afternoon':'evening';
 h.textContent=`Good ${part}, ${nm}`;const p=h.nextElementSibling;if(p)p.textContent='How can I help today?'}
if(typeof TOUR!=='undefined'&&TOUR[0])TOUR[0].v='memory',TOUR[0].d='Just ask, by typing or tapping Talk. Orion plans, remembers and gets things done, and always asks before anything important.';
if(typeof TOUR!=='undefined'&&TOUR[1])TOUR[1].d='Plans, checklists and charts appear as you talk. Try one:';
const run=()=>{try{landingTidy();authTidy();chatGreet()}catch(e){}};
render=(o=>function(){const r=o.apply(this,arguments);run();return r})(render);
new MutationObserver(run).observe(document.getElementById('root'),{childList:true});
run();
})();
