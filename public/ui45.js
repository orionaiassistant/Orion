/* ui45: Orion is the main mode. POLARIS, NOVA, ATLAS and AURA become optional specialist modes.
   Plus a Duolingo-style motion pass on the streaks page. */

/* ---------- 1. Orion, the center mode ---------- */
Object.assign(ICP,{orb:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM2.5 14.5c1.5 2.6 8.5 1.6 13.8-2.2S22.9 4.2 21.5 2.5M21.5 9.5c.2.5.3 1 .3 1.5'});
if(!SIG.some(m=>m.id==='orion'))SIG.unshift({id:'orion',name:'Orion',role:'Your personal intelligence',line:'Everything, in one place.',h:'37 99 235',icon:'orb',
 nav:['briefings','goals','streaks','missions'],
 welcome:"I'm ready for all of it: your day, your ideas, your questions and your life.",
 prompts:['What should I focus on today?','Remind me to call Mom on Sunday','Help me launch a business in 30 days','Research how solar panels work','Make me a meal plan','Open my calendar']});
Object.assign(SIG_TIPS,{orion:'Orion brings everything together. Ask for anything; switch to a specialist mode when you want a sharper focus.'});
Object.assign(SIG_CAN,{orion:['plan your day and set reminders','turn ideas into plans','research questions with evidence','help with money, wellness and growth','pull up and close anything on screen']});
/* everyone starts on Orion once; after that, their own choice sticks */
(()=>{const s=sigStore();if(!s.orionMain){sigSave({orionMain:1,def:'orion',cur:'orion'});SIGM='orion';try{sigApply()}catch(e){}}})();

/* Orion's home: today, priorities, a mix of everything, and the specialist modes as options */
emptyHTML=(old=>function(a){const m=curSig();if(m.id!=='orion')return old(a);
 const reminders=(a.reminders||[]).filter(r=>!r.done).sort((x,y)=>x.at-y.at).slice(0,3),goals=(a.goals||[]).slice(0,3);
 const gbar=g=>{const p=Math.min(100,Math.round((g.cur||0)/(g.target||1)*100));return `<div class="shg"><span>${esc(g.title)}</span><span class="small">${p}%</span><div class="bar"><i style="width:${p}%"></i></div></div>`};
 const tiles=[['cal','Run my day','What should I focus on today?','91 141 255'],['spark','Build an idea','Help me launch a business in 30 days','124 112 255'],['globe','Understand it','Research how solar panels work','14 165 233'],['heart','Take care of me','Make me a meal plan','219 39 119']];
 return `<div class="wempty shome sig-orion" style="grid-column:1/-1"><div class="shead">${mark('idle',56)}<div><span class="eyebrow">Orion · ${m.role}</span><h3>${esc(m.welcome)}</h3></div></div>
 <div class="shgrid"><div class="shc"><h4>${ic('cal',14)} Today</h4><p class="shbig">${new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p>${reminders.length?reminders.map(r=>`<div class="shrow"><i></i><span>${esc(r.text)}</span><span class="small">${fmtD(r.at)}</span></div>`).join(''):'<p class="small">No reminders due.</p>'}</div>
 <div class="shc"><h4>${ic('target',14)} Priorities</h4>${goals.length?goals.map(gbar).join(''):'<p class="small">Add a goal to track it here.</p>'}</div>
 <div class="shc wide"><h4>${ic('orb',14)} Ask Orion anything</h4><div class="shtiles">${tiles.map(([i,t,q,h])=>`<button class="sht" data-a="sug" data-t="${esc(q)}" style="--a:${h}"><span>${ic(i,18)}</span><b>${t}</b><span class="small">${esc(q)}</span></button>`).join('')}</div></div>
 <div class="shc wide om-opts"><h4>${ic('sparkle',14)} Specialist modes <span class="small">optional</span></h4><p class="small">Orion already does all of this. Pick a specialist when you want a sharper focus.</p><div class="om-row">${SIG.filter(x=>x.id!=='orion').map(x=>`<button class="om-b" data-a="sigset" data-v="${x.id}" style="--s:${x.h}"><span class="sigi">${ic(x.icon,15)}</span><b>${x.name}</b><span>${x.role.replace(/^The /,'')}</span></button>`).join('')}</div></div></div></div>`})(emptyHTML);

/* the sidebar: Orion is the big main button; the four specialists sit underneath as options */
function omShape(root){if(!root)return;
 for(const seg of root.querySelectorAll('.sigseg')){if(seg.dataset.om)continue;seg.dataset.om=1;const first=seg.querySelector('[data-v="orion"]');if(!first)continue;
  first.classList.add('om-main');first.querySelector('span')&&(first.querySelector('span').textContent='Orion');
  if(!first.querySelector('.om-sub'))first.insertAdjacentHTML('beforeend','<em class="om-sub">Main mode</em>');
  first.insertAdjacentHTML('afterend','<span class="om-lbl">Specialist modes</span>')}
 for(const r of root.querySelectorAll('.sigrh'))r.textContent='Mode';
 for(const g of root.querySelectorAll('.ngh'))if(g.textContent.trim()==='Orion')g.textContent='Start here';
 for(const menu of root.querySelectorAll('.sigmenu')){if(menu.dataset.om)continue;menu.dataset.om=1;const o=menu.querySelector('[data-v="orion"]');if(o){o.classList.add('om-main');o.insertAdjacentHTML('afterend','<span class="om-lbl">Specialist modes · optional</span>')}}
 for(const c of root.querySelectorAll('.sigcards')){if(c.dataset.om)continue;c.dataset.om=1;const o=c.querySelector('[data-v="orion"]');if(o){o.classList.add('om-main');o.querySelector('.sigl')&&(o.querySelector('.sigl').textContent='The main mode. Everything Orion can do, together.')}}
 /* the landing strip shows the four specialists; Orion is the whole page */
 for(const s of root.querySelectorAll('.sigstrip .sigs')){if(/^Orion$/i.test(s.querySelector('b')?.textContent||''))s.remove()}}
render=(old=>function(){const r=old.apply(this,arguments);try{omShape(document)}catch(e){}return r})(render);
sigPaint=(old=>function(){old.apply(this,arguments);try{omShape(document)}catch(e){}})(sigPaint);
document.addEventListener('click',()=>setTimeout(()=>{try{omShape(document)}catch(e){}},0),true);
/* Settings copy */
prefs=(old=>function(){return old().replace('Four ways for Orion to work. Switch anytime from chat or the menu; your conversation stays.','Orion is the main mode and does everything. The four specialists are optional: switch anytime from chat or the menu, and your conversation stays.').replace('<h3><span class="ptile">'+ic('sparkle',15)+'</span>Signature modes</h3>','<h3><span class="ptile">'+ic('sparkle',15)+'</span>Modes</h3>')})(prefs);

/* ---------- 2. Streaks: motion that feels alive ---------- */
const RM45=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function stMotion(){const pg=document.querySelector('.stp');if(!pg||pg.dataset.mo)return;pg.dataset.mo=1;pg.classList.add('mo');
 const idx=(sel,step=45)=>pg.querySelectorAll(sel).forEach((e,i)=>e.style.setProperty('--i',i*step+'ms'));
 idx('.sx2 .sx-week .sx-d',70);idx('.sx-grid .sx-c',14);idx('.sx-badges .sx-b',60);idx('.stcats>*',40);idx('.stgrid .stc',70);idx('.stlb li,.stlb .stlr,.stlb .lbr',55);idx('.sx-stats>*',60);
 if(RM45()){pg.querySelectorAll('.mo-w').forEach(e=>e.classList.add('mo-in'));return}
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('mo-in');io.unobserve(e.target)}}),{threshold:.15});
 pg.querySelectorAll('.sx2,.sx-cal,.sx-ms,.stcols>*,.stgrid,.stnew,.stlb').forEach(e=>{e.classList.add('mo-w');io.observe(e)});
 /* progress bar fills from empty */
 pg.querySelectorAll('.sx-bar i,.sx-bar>span').forEach(b=>{const w=b.style.width;if(!w)return;b.style.width='0';requestAnimationFrame(()=>setTimeout(()=>{b.style.width=w},350))})}
render=(old=>function(){const r=old.apply(this,arguments);try{stMotion()}catch(e){}return r})(render);
/* every press of a chunky button gets a squish, and stars burst from a fresh check-in */
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.sx2-btn,.sm2-go,.stcats button,.stkinds button');if(!b||RM45())return;b.classList.remove('squish');void b.offsetWidth;b.classList.add('squish')},true);
ACT.stin=(old=>function(b){if(!RM45()&&b){const r=b.getBoundingClientRect(),host=document.body;for(let i=0;i<12;i++){const s=document.createElement('i');s.className='stburst';const a=i/12*Math.PI*2;s.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;--dx:${Math.cos(a)*(60+Math.random()*40)}px;--dy:${Math.sin(a)*(50+Math.random()*30)}px;--r:${Math.random()*360}deg`;host.appendChild(s);setTimeout(()=>s.remove(),900)}}
 return old.apply(this,arguments)})(ACT.stin);

/* ---------- 3. A tidy workspace ---------- */
/* what you just asked for lands at the top; asking again refreshes it instead of stacking copies;
   older panels fold away once more than six are open, so the workspace stays an overview */
const wsKey=p=>p.type+'|'+String(p.title||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
addPanel=(old=>function(a,type,via,o){const p=old.apply(this,arguments);try{const ws=ensureWS(a),k=wsKey(p);
 ws.panels=ws.panels.filter(x=>x===p||wsKey(x)!==k);
 ws.panels.splice(ws.panels.indexOf(p),1);ws.panels.unshift(p);
 let open=0;for(const x of ws.panels){if(x.min)continue;open++;if(open>6)x.min=true}}catch(e){}return p})(addPanel);
render();
