/* ui94: Design system 2. One consistent look across Orion, built on what's here.
   - Every page knows its route (for scoped styling) and the mobile top bar title only appears once you scroll past the big title.
   - Menu (More): grouped, with colored icons and a line on what each place is for.
   - Workspace home: "Your day at a glance" with your streak, next reminder, projects and memory, so it's never an empty canvas.
   - Goals: your goals first, the "new goal" form after.
   - Kinder comebacks on Streaks: a missed day is a restart, not a failure. */
(()=>{
const MENU=[
 ['Plan and do',[['orion','Orion','Chat, plan and get things done','#2563EB','chat'],['goals','Goals','Track progress toward what matters','#16A34A','target'],['missions','Missions','Bigger goals broken into steps','#7C3AED','flag'],['briefings','Briefings','Updates at the times you pick','#F59E0B','sun']]],
 ['Together',[['streaks','Streaks','Show up daily and light up the sky','#F97316','streak'],['projects','Projects','Work on something with friends','#0EA5E9','users'],['ideas','Suggest a feature','Shape what Orion does next','#EAB308','bulb']]],
 ['You',[['activity','Activity','What Orion did, newest first','#64748B','clock'],['second','Orion Plus','A second Orion for everything else','#6366F1','sparkle'],['founders','Founders','Back Orion and wear the badge','#DB2777','medal'],['prefs','Settings','Sound, language, notifications, privacy','#475569','gear'],['support','Contact support','We usually reply within a day','#0F766E','msg']]]];
function moreMenu(){if(routeOf()!=='more')return;const main=document.querySelector('.main');const card=main&&main.querySelector('.card .list')?.closest('.card');if(!card||card.dataset.ds2)return;
 const orig=[...card.querySelectorAll('a.li, button.li')];const by={};orig.forEach(a=>{const h=(a.getAttribute('href')||'').replace('#','');if(h)by[h]=a});
 const used=new Set();let html='';
 MENU.forEach(([g,items])=>{const rows=items.filter(([r])=>by[r]||APP_ROUTES.includes(r)||r==='support');
  if(!rows.length)return;html+=`<div class="ds-g"><h3>${g}</h3><div class="ds-list">${rows.map(([r,l,d,c,i])=>{used.add(r);return `<a class="ds-li" href="#${r}"><span class="ds-ic" style="--c:${c}">${ic(i,18)}</span><span class="ds-t"><b>${l}</b><span>${d}</span></span>${ic('chev',16)||'<i class="ds-chev"></i>'}</a>`}).join('')}</div></div>`});
 const rest=orig.filter(a=>{const h=(a.getAttribute('href')||'').replace('#','');return !h||!used.has(h)});
 const wrap=document.createElement('div');wrap.className='ds-more';wrap.innerHTML=html;
 if(rest.length){const g=document.createElement('div');g.className='ds-g';g.innerHTML='<h3>More</h3><div class="ds-list"></div>';rest.forEach(a=>{a.classList.add('ds-li','ds-old');g.querySelector('.ds-list').appendChild(a)});wrap.appendChild(g)}
 card.replaceWith(wrap);wrap.dataset.ds2='1';const h1=main.querySelector('.ph h1');if(h1&&/^\s*Menu\s*$/.test(h1.textContent))h1.textContent='Everything in Orion'}
/* workspace home: your day at a glance */
function nextReminder(a){const now=Date.now();const r=(a.reminders||[]).filter(x=>!x.done&&x.at&&+new Date(x.at)>now).sort((x,y)=>+new Date(x.at)-+new Date(y.at))[0];return r}
function glance(){if(routeOf()!=='orion')return;const home=document.querySelector('.work .wempty.shome');if(!home)return;const a=A();if(!a)return;
 const D=typeof stData==='function'?stData():null,s=D&&D.streaks&&D.streaks[0];const r=nextReminder(a);let pj=[];try{pj=JSON.parse(localStorage.getItem('orion.projects.local')||'[]').filter(p=>p.status==='active')}catch(e){}
 const mem=(a.memory||[]).length;
 const cards=[
  {h:'#streaks',c:'#F97316',i:'streak',k:'Streak',v:s?`${s.count||0} day${s.count===1?'':'s'}`:'Start one',d:s?(s.checkedToday?'Checked in today ✓':`Check in to light a star`):'One tiny thing a day'},
  {h:'#orion',a:'gl-rem',c:'#2563EB',i:'bell',k:'Next reminder',v:r?esc(String(r.text||'').slice(0,34)):'Nothing due',d:r?new Date(r.at).toLocaleString(undefined,{weekday:'short',hour:'numeric',minute:'2-digit'}):'Say "Remind me to…"'},
  {h:'#projects',c:'#0EA5E9',i:'users',k:'Projects',v:pj.length?`${pj.length} active`:'Plan together',d:pj.length?esc(pj[0].title):'Invite a friend, Orion splits the work'},
  {h:'#prefs',c:'#7C3AED',i:'book',k:'Orion remembers',v:`${mem} thing${mem===1?'':'s'}`,d:mem?'Change anything in Memory':'Tell it what matters to you'}];
 const html=`<div class="gl"><div class="gl-h">Your day at a glance</div><div class="gl-g">${cards.map(c=>`<a class="gl-c" href="${c.h}"${c.a?` data-gl="${c.a}"`:''} style="--c:${c.c}"><span class="gl-i">${ic(c.i,17)}</span><span class="gl-k">${c.k}</span><b class="gl-v">${c.v}</b><span class="gl-d">${c.d}</span></a>`).join('')}</div></div>`;
 let el=home.querySelector('.gl');if(el&&el.dataset.h===html)return;if(!el){el=document.createElement('div');home.appendChild(el)}el.outerHTML=html;home.querySelector('.gl').dataset.h=html}
document.addEventListener('click',e=>{const g=e.target.closest('[data-gl="gl-rem"]');if(!g)return;e.preventDefault();const b=document.querySelector('.convo textarea, textarea[placeholder*="Message"]');if(b){b.value='Remind me to ';b.focus()}});
/* route on body, scroll state for the mobile title */
function mark(){const r=routeOf();document.body.dataset.route=r;if(r==='goals')document.querySelectorAll('.main .empty').forEach(e=>{if(/on the left/.test(e.textContent))e.textContent=e.textContent.replace('Add one on the left','Add one with the form')})}
let sy=0;addEventListener('scroll',()=>{const s=scrollY>70;if(s!==sy){sy=s;document.body.classList.toggle('ds-scrolled',s)}},{passive:true});
/* streaks: a kinder comeback */
function comeback(){if(routeOf()!=='streaks')return;const cp=document.querySelector('.cp');if(!cp)return;const D=stData&&stData(),s=D&&D.streaks&&D.streaks[0];if(!s)return;
 const need=!s.count&&(s.best||0)>0;let el=cp.querySelector('.ds-cb');if(!need){el&&el.remove();return}if(el)return;
 el=document.createElement('div');el.className='ds-cb';el.innerHTML=`<b>Welcome back.</b> Missing a day doesn't undo your progress. Your best is ${s.best} days. Today's check-in starts the next run.`;const sky=cp.querySelector('.cp-sky');sky?sky.before(el):cp.appendChild(el)}
render=(o=>function(){const r=o.apply(this,arguments);try{mark();moreMenu();glance();comeback()}catch(e){console.warn(e)}return r})(render);
new MutationObserver(()=>{try{if(routeOf()==='more'&&document.querySelector('.main .card .list'))moreMenu();if(routeOf()==='orion'&&document.querySelector('.work .wempty.shome')&&!document.querySelector('.gl'))glance()}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});
try{render()}catch(e){}
})();
