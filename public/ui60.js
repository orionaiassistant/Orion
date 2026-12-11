/* ui60: streaks you can feel, everywhere.
   - A streak pill in the top bar (like Duolingo): your best streak, gold once you've checked in today.
   - An evening nudge in chat when a streak still needs today's check-in (once a day, dismissable).
   - A shorter, friendlier start on the Streaks page. */
(()=>{
const best=()=>{try{const d=stData();const ss=(d&&d.streaks)||[];if(!ss.length)return null;const top=ss.slice().sort((a,b)=>(b.count||0)-(a.count||0))[0];
 return {n:top.count||0,done:ss.every(s=>s.checkedToday),open:ss.filter(s=>!s.checkedToday),top}}catch(e){return null}};
const starI=`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.5l1.3-6.6L2.5 9.3l6.6-.8z" fill="currentColor"/></svg>`;
function pill(){const b=best();const hd=document.querySelector('.jhead');if(!hd)return;let p=hd.querySelector('.sk-pill');
 if(!p){p=document.createElement('a');p.className='sk-pill';p.href='#streaks';const ref=hd.querySelector('.cx-talk')||hd.querySelector('[data-a="shtoggle"]');hd.insertBefore(p,ref||null)}
 const n=b?b.n:0,done=b&&b.done&&n>0;p.classList.toggle('done',!!done);p.classList.toggle('cold',!n);
 const late=b&&!b.done&&new Date().getHours()>=18;p.classList.toggle('late',!!late);
 p.innerHTML=`${starI}<b>${n}</b>`;p.setAttribute('aria-label',n?`${n}-day streak${done?', checked in today':', check in today'}`:'Start a streak');p.title=p.getAttribute('aria-label')}
const NK='orion.sknudge';
function nudge(){const host=document.querySelector('.cmp-wrap');if(!host)return;const ex=host.querySelector('.sk-nudge');const b=best();
 const today=new Date().toDateString();let off='';try{off=localStorage.getItem(NK)||''}catch(e){}
 const show=b&&b.open.length&&b.n>0&&new Date().getHours()>=17&&off!==today;
 if(!show){ex&&ex.remove();return}if(ex)return;
 const s=b.open[0];const el=document.createElement('div');el.className='sk-nudge';
 el.innerHTML=`<span class="sk-nf">${starI}</span><div><b>Keep your ${s.count||b.n}-day streak going</b><span>${esc(s.title||'Check in')} · before midnight</span></div><a class="sk-go" href="#streaks">Check in</a><button class="sk-x" aria-label="Not now">${ic('x',14)}</button>`;
 el.querySelector('.sk-x').onclick=()=>{try{localStorage.setItem(NK,today)}catch(e){}el.remove()};host.prepend(el)}
function pageTidy(){if(!/^#streaks/.test(location.hash))return;document.querySelectorAll('.main h3').forEach(h=>{if(/Your first streak starts/.test(h.textContent)&&!h.dataset.s60){h.dataset.s60=1;h.textContent='Start your first streak today';const p=h.nextElementSibling;if(p&&p.tagName==='P')p.textContent='Pick one tiny thing below and do it every day. Sparky grows brighter each day you show up.'}})}
const run=()=>{try{pill();nudge();pageTidy()}catch(e){}};
render=(o=>function(){const r=o.apply(this,arguments);run();return r})(render);
new MutationObserver(()=>{clearTimeout(run.t);run.t=setTimeout(run,60)}).observe(document.getElementById('root'),{childList:true});
run();
})();
