/* ui100: live orb in chat, one name on Streaks, a tidier Streaks page, and Today's focus starts with one thing. */
(()=>{
/* 1. Orion's orb in chat (header and next to replies) is the real, living orb: it turns, glows,
      and changes with Orion's state. Only orbs on screen are drawn. */
const liveOrb=(st='idle',z=28)=>`<span class="nx nxc nxmini s-${(typeof NX_ALIAS==='object'&&NX_ALIAS[st])||st}" style="--z:${z}px" aria-hidden="true"><i class="nx-au"></i><canvas class="nx-cv"></canvas><i class="nx-rm"></i></span>`;
try{const prev=orbLogo;orbLogo=function(st='idle',z=28){return z>=22?liveOrb(st,z):prev(st,z)}}catch(e){}
try{const m0=mark;mark=function(st='idle',z=28,live=false){return z>=22&&z<40?liveOrb(st,z):m0(st,z,live)}}catch(e){}

/* 2. Today's focus: if there's nothing real to pick from, start with one thing, not three */
const FILL=['Block 90 minutes for your most important work','Clear quick replies in one 20-minute batch','Plan tomorrow before you stop for the day'];
const ONE='Pick the one thing that would make today a win';
brain=(old=>{const f=function(a,t,via){const r=old(a,t,via);try{
  if(r&&r.pid&&(r.acts||[]).includes("Today's focus")){const p=ensureWS(a).panels.find(x=>x.id===r.pid);
   if(p&&p.data&&Array.isArray(p.data.items)){const real=p.data.items.filter(x=>!FILL.includes(x.t));
    if(!real.length){p.data.items=[{t:ONE,done:false}];r.r="Here's your focus for today: one thing to start with. Add more anytime, or tell me what's on your plate and I'll line it up."}
    else{p.data.items=real;const n=real.length;r.r=`Here's your focus for today: ${n} thing${n===1?'':'s'}, picked from your reminders and goals. Tick ${n===1?'it':'them'} off as you go.`}
    try{save()}catch(e){}}}}catch(e){}return r};f.base=old.base||old;return f})(brain);

/* 3. Streaks: name once, compact profile, hero first */
function streaksTidy(){if(!/^#streaks/.test(location.hash))return;
 document.querySelectorAll('.stme').forEach(el=>{let seen=false;[...el.childNodes].forEach(n=>{const txt=(n.textContent||'').trim();if(/^@/.test(txt)||n.classList&&n.classList.contains('utag')){if(seen)n.remove();else seen=true}})});
 const pr=document.querySelector('.stprof');
 if(pr&&!pr.dataset.u100){pr.dataset.u100=1;const me=pr.querySelector('.stme');
  if(me){pr.classList.add('has-u');me.insertAdjacentHTML('afterend','<button type="button" class="st-edit" data-a="stedit">Edit</button>')}}
 const hero=document.querySelector('.sxh'),head=document.querySelector('.main .ph, .main h1');
 if(hero&&head&&!hero.dataset.moved){hero.dataset.moved=1;const ph=head.closest('.ph')||head;const pr2=document.querySelector('.stprof');if(pr2&&pr2.compareDocumentPosition(hero)&Node.DOCUMENT_POSITION_FOLLOWING)pr2.before(hero)}
 const sub=[...document.querySelectorAll('.main p')].find(x=>/Sparky gets brighter/.test(x.textContent));if(sub)sub.textContent='Show up a little every day. Light stars, earn shields, and cheer on your friends.'}
ACT.stedit=()=>{const pr=document.querySelector('.stprof');if(!pr)return;pr.classList.toggle('edit');const i=pr.querySelector('.stname input');if(pr.classList.contains('edit')&&i)setTimeout(()=>i.focus(),50)};
const run=()=>{try{streaksTidy()}catch(e){}};
render=(o=>function(){const r=o.apply(this,arguments);run();return r})(render);
new MutationObserver(()=>{clearTimeout(run.t);run.t=setTimeout(run,40)}).observe(document.documentElement,{childList:true,subtree:true});
})();
try{render()}catch(e){}
