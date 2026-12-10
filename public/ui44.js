/* ui44: polish round 4.
   1. One voice. Orion speaks with a single voice, like Siri, so all the work goes into making that one sound its best.
   2. The headline is plain text (no per-word boxes), so every browser draws "Your" whole.
   3. Streaks, re-animated: a living sky, a check-in button that ignites, and a new check-in celebration.
   4. The orb gets a rim light and an orbit. */

/* ---------- 1. one voice ---------- */
VOICES.splice(0,VOICES.length,['orion','Orion','Orion\'s voice']);
if(typeof VPROF==='object'&&!VPROF.orion)VPROF.orion=VPROF.bright||{g:'f',pitch:1,rate:1};
try{if(S&&S.assistants)S.assistants.forEach(a=>{a.voice='orion'});if(typeof ob==='object'&&ob)ob.voice='orion'}catch(e){}
setupView=(old=>function(){if(typeof ob==='object'&&ob)ob.voice='orion';let h=old();
 h=h.replace(/<h2 style="font-size:30px">Choose Orion's voice<\/h2><p class="mute"[^>]*>[^<]*<\/p>/,`<h2 style="font-size:30px">Meet Orion</h2><p class="mute" style="margin:8px 0 18px">One assistant, one voice. Orion's voice is tuned to sound natural, and it changes its delivery to match each mode and what it's saying.</p><div class="meet-orb">${mark('idle',120)}</div>`);
 return h.replace(/<label>Voice<\/label>\s*<div class="vo">[\s\S]*?<\/div>(?=<\/div>|$|<p|<div class="vnote)/,'').replace(/<div class="vo">[\s\S]*?<\/div>/,'').replace(/<p class="small vnote">[\s\S]*?<\/p>/,'')})(setupView);
/* settings and anywhere else: no voice picker */
render=(old=>function(){const r=old.apply(this,arguments);document.querySelectorAll('.vo,.vwrap,.vnote').forEach(el=>{const p=el.previousElementSibling;if(p&&p.tagName==='LABEL'&&/^\s*Voice\s*$/.test(p.textContent))p.remove();el.remove()});return r})(render);
voiceSec=(old=>function(){return old().replace(/<div class="lv-v">[\s\S]*?<\/div>\s*<p class="small lv-n">[\s\S]*?<\/p>/,'')
 .replace(/<b>Four voices, real feeling\.<\/b>[^<]*/,'<b>One voice, real feeling.</b> Orion sounds upbeat with good news, gentle with hard news, and each mode has its own delivery.')})(voiceSec);

/* ---------- 2. the headline ---------- */
landing=(old=>function(){return old().replace(/<h1><span class="w">Your<\/span> <span class="w">own<\/span> <span class="w hl">personal<\/span> <span class="w">intelligence\.<\/span><\/h1>/,'<h1 class="hh">Your own <span class="hl">personal</span> intelligence.</h1>')})(landing);

/* ---------- 3. streaks, re-animated ---------- */
/* the sky: drifting stars and an aura behind Sparky that grows with the streak */
sxHero=(old=>function(s){const st=stageOf(s.count),lvl=Math.min(8,STAGES.filter(x=>x[0]<=s.count).length);
 const stars=Array.from({length:18},(_,i)=>`<i style="--x:${(i*53)%100}%;--y:${(i*37+11)%100}%;--d:${(i%7)*.6}s;--s:${1+(i%3)}px"></i>`).join('');
 return old(s).replace('<i class="sx2-stars" aria-hidden="true"></i>',`<div class="sx3-stars" aria-hidden="true">${stars}</div>`)
  .replace('<div class="sx2-spark">',`<div class="sx2-spark" style="--lv:${lvl}"><span class="sx3-aura" aria-hidden="true"></span><span class="sx3-ring" aria-hidden="true"></span>`)
  .replace(/<div class="sx2-num"><b>(\d+)<\/b>/,'<div class="sx2-num"><b class="sx3-n" data-n="$1">$1</b>')})(sxHero);
/* the number counts up the first time you see it */
new MutationObserver(()=>{document.querySelectorAll('.sx3-n:not([data-done])').forEach(el=>{el.dataset.done=1;const n=+el.dataset.n;if(NXC.rm||n<2||sessionStorage.getItem('orion.sxn.'+n))return;try{sessionStorage.setItem('orion.sxn.'+n,1)}catch(e){}
 const t0=performance.now(),dur=Math.min(900,300+n*20);const step=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=Math.round(n*e);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}).observe(document.getElementById('root'),{childList:true,subtree:true});
/* check in: the button ignites first */
ACT.stin=(old=>function(b){if(b.classList.contains('sx2-btn')&&!b.dataset.lit&&!NXC.rm){b.dataset.lit=1;b.classList.add('ignite');setTimeout(()=>old(b),480);return}return old(b)})(ACT.stin);
/* the celebration, redesigned: a night sky, light rays, Sparky jumping, the number rolling over like an odometer */
function sxOdo(from,to){const a=String(to),b=String(Math.max(0,from)).padStart(a.length,' ');
 return `<span class="odo" aria-label="${to}">${[...a].map((d,i)=>{const p=b[i]===' '?0:+b[i];return `<span class="odo-c"><span class="odo-s" style="--f:${p};--t:${+d};--dl:${(a.length-1-i)*90}ms">${'0123456789'.split('').map(x=>`<span>${x}</span>`).join('')}</span></span>`}).join('')}</span>`}
sxMoment=function(s,res,from){const n=res.count,st=stageOf(n),newStage=STAGES.some(x=>x[0]===n),ms=res.milestone;
 try{chime(ms||newStage?'done':'success')}catch(e){}
 const orbit=sxOrbit(sxDays({...s,count:n,last_day:localDay(),days:[...(s.days||[]),[localDay(),'done']]}));
 const msg=res.restored?`Comeback complete. Your streak is back at ${n} days.`:res.comeback&&res.comeback.progress>=1&&!ms?`Comeback ${res.comeback.progress} of 3. Keep going and your ${res.comeback.from}-day streak comes back.`:orbit.thisWeek?'Full orbit! You checked in every single day this week.':ms?`${ms===365?'A full year. ':''}${ms}-day milestone!`:res.usedShields?`Your shield${res.usedShields>1?'s':''} saved ${res.usedShields} missed day${res.usedShields>1?'s':''}. Streak protected.`:res.restarted?'Fresh start. Day 1 counts.':n===1?'Day 1. Come back tomorrow to make it 2.':['Sparky is glowing. See you tomorrow.','Another day lit up.','You showed up. That\'s the whole trick.','Keep it going!'][n%4];
 const mood=ms||newStage?'proud':res.usedShields?'cozy':'happy',chips=[ms?`<span class="sm2-chip gold">${ic('trophy',14)} ${ms}-day milestone</span>`:'',newStage?`<span class="sm2-chip">${ic('sparkle',14)} ${st.name} unlocked</span>`:'',res.earnedShield?`<span class="sm2-chip ice">${ic('shield',14)} Shield earned</span>`:''].join('');
 const wk=sxWeek({...s,count:n,last_day:localDay(),days:[...(s.days||[]),[localDay(),'done']]},{label:true});
 const el=document.createElement('div');el.className='sm2';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',`${n} day streak`);
 el.innerHTML=`<div class="sm2-sky" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i style="--x:${(i*61)%100}%;--y:${(i*29+7)%100}%;--d:${(i%9)*.35}s"></i>`).join('')}</div><div class="sm2-rays" aria-hidden="true"></div>
 <div class="sm2-c"><div class="sm2-spark">${spark(mood,190)}</div><div class="sm2-num">${NXC.rm?n:sxOdo(from||n-1,n)}</div><div class="sm2-lbl">day streak</div>
 <p class="sm2-msg">${msg}</p>${chips?`<div class="sm2-chips">${chips}</div>`:''}<div class="sm2-wk">${wk}</div><button class="sm2-go" data-close>Continue</button></div>`;
 document.body.appendChild(el);const close=()=>{el.classList.add('out');setTimeout(()=>el.remove(),320);document.removeEventListener('keydown',key)},key=e=>{if(e.key==='Escape'||e.key==='Enter')close()};
 el.addEventListener('click',e=>{if(e.target.closest('[data-close]'))close()});document.addEventListener('keydown',key);
 requestAnimationFrame(()=>{el.classList.add('in');el.querySelector('.sm2-go').focus({preventScroll:true});setTimeout(()=>el.classList.add('roll'),520);
  const today=WK[(new Date().getDay()+6)%7];el.querySelectorAll('.sm2-wk .sx-d').forEach(x=>{if(x.getAttribute('aria-label').startsWith(today+':'))x.classList.add('pop')})});
 if(NXC.rm)return;const cf=document.createElement('div');cf.className='sm2-conf';const cols=['#FFD76A','#FFB627','#93C5FD','#C4B5FD','#86EFAC','#F9A8D4'];
 cf.innerHTML=Array.from({length:ms?80:44},(_,i)=>`<i class="${i%3?'st':''}" style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(Math.random()*-1.1-.2).toFixed(2)};--r:${Math.round(Math.random()*540-270)}deg;--d:${560+Math.round(Math.random()*200)}ms;background:${cols[i%cols.length]}"></i>`).join('');
 el.appendChild(cf)};

/* ---------- 5. pull things up, and close them ---------- */
/* "Pull up my calendar", "open streaks", "show me @maya", "close that", "close the calendar", "close everything", "bring it back".
   Pages open where they live; workspace panels open beside the chat; anything closed can be brought back. */
const PAGES=[['streaks',/streak/,'Streaks'],['goals',/\bgoals?\b/,'Goals'],['missions',/missions?|projects?/,'Missions'],['prefs',/settings?|preferences/,'Settings'],['founders',/founders?|invest|supporters?|badges?/,'Founding Supporters'],
 ['second',/orion plus|orion 2|second orion|\bplus\b/,'Orion Plus'],['briefings',/briefings?/,'Briefings'],['news',/\bnews\b/,'News'],['memory',/memor(y|ies)/,'Memory'],['knowledge',/knowledge|library/,'Knowledge'],
 ['decide',/decisions?/,'Decisions'],['calls',/calls?|texts?/,'Calls and texts'],['activity',/activity|history/,'Activity'],['integrations',/integrations?|connections?|connectors?/,'Integrations'],['desktop',/desktop/,'Desktop'],['ideas',/suggest|feature ideas?|roadmap|vote/,'Help shape Orion']];
const PANELS=[['calendar',/calendar|schedule|my week/,'your calendar'],['tasks',/tasks?|to-?dos?|task board/,'your tasks'],['calc',/calculator/,'the calculator'],['map',/\bmap\b/,'a map'],['timeline',/timeline|upcoming/,'what\'s coming up'],['month',/month( plan)?/,'your month'],['check',/today'?s focus|focus list|checklist/,'today\'s focus'],['brief',/morning briefing|my briefing/,'your briefing']];
let PU_UNDO=null;
const puName=p=>{const k=PANELS.find(x=>x[0]===p.type);return k?k[2]:(p.title?`“${p.title}”`:'that')};
const puPanels=a=>(ensureWS(a).panels||[]);
function puFocus(pid){setTimeout(()=>{const el=document.querySelector(`[data-pid="${pid}"]`)?.closest('.pnl,.panel,.shslide')||document.querySelector(`[data-pid="${pid}"]`);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('pu-flash');setTimeout(()=>el.classList.remove('pu-flash'),1400)}},350)}
function puOpenPanel(a,type,via){if(type==='check'){const r=brain.base?brain.base(a,'What should I focus on today?',via):null;return r}
 const have=puPanels(a).find(p=>p.type===type);if(have){have.min=false;save();if(routeOf()!=='orion')location.hash='orion';else rWork&&rWork();puFocus(have.id);return {pid:have.id,already:true}}
 if(!BUILD[type])return null;const p=addPanel(a,type,via);save();if(routeOf()!=='orion')location.hash='orion';puFocus(p.id);return {pid:p.id}}
function puClose(a,what){const t=what.toLowerCase().trim(),route=routeOf();
 /* overlays first */
 if(/voice|talk/.test(t)&&typeof VM==='object'&&VM.on){vmClose&&vmClose();return 'Closed voice mode.'}
 const sheet=document.querySelector('.pf-sheet,.sm2,.sx-mo');if(sheet&&/^(it|that|this|profile|this profile|that profile|celebration)$/.test(t)){sheet.querySelector('[data-close]')?.click();return 'Closed.'}
 const ps=puPanels(a);
 if(/^(everything|all|all of (it|them)|all panels|the workspace|workspace|all windows)$/.test(t)){if(!ps.length)return 'Your workspace is already clear.';PU_UNDO=ps.slice();a.ws.panels=[];save();rerender();return `Closed ${ps.length} panel${ps.length===1?'':'s'}. Say "bring it back" to undo.`}
 if(/^(it|that|this|that one|this one|the last one)$/.test(t)){if(route!=='orion'&&route!=='home'){const pg=PAGES.find(x=>x[0]===route);location.hash='orion';return `Closed ${pg?pg[2]:'that page'}.`}
  const last=ps.slice().sort((x,y)=>(y.at||0)-(x.at||0))[0];if(!last)return 'There\'s nothing open to close.';PU_UNDO=[last];a.ws.panels=ps.filter(p=>p!==last);save();rerender();return `Closed ${esc(puName(last))}.`}
 const pg=PAGES.find(x=>x[1].test(t));if(pg&&route===pg[0]){location.hash='orion';return `Closed ${pg[2]}.`}
 const pt=PANELS.find(x=>x[1].test(t)),hit=ps.filter(p=>(pt&&p.type===pt[0])||(p.title||'').toLowerCase().includes(t.replace(/^(my|the)\s+/,'')));
 if(hit.length){PU_UNDO=hit;a.ws.panels=ps.filter(p=>!hit.includes(p));save();rerender();return `Closed ${hit.length===1?esc(puName(hit[0])):hit.length+' panels'}.`}
 return null}
brain=(old=>{const f=function(a,t,via){const s=String(t||'').trim().replace(/^(orion|hey orion|ok orion)[,!]?\s*/i,'').replace(/^(can you|could you|please|would you)\s+/i,'').replace(/\s*(for me|please)?[.!?]*$/i,'');
 let m=s.match(/^(?:close|hide|dismiss|put away|get rid of|minimi[sz]e|shut)\s+(?:the\s+|my\s+)?(.+)$/i)||s.match(/^(?:clear)\s+(?:the\s+|my\s+)?(workspace|everything|all)$/i);
 if(m){const r=puClose(a,m[1]);if(r)return{r,acts:['Closed'],opts:PU_UNDO?['Bring it back']:[]}}
 if(/^(bring (it|them|that) back|undo( that)?|reopen( it| that)?|open (it|that) again)$/i.test(s)&&PU_UNDO){const ws=ensureWS(a);ws.panels.push(...PU_UNDO.filter(p=>!ws.panels.includes(p)));const n=PU_UNDO.length;PU_UNDO=null;save();if(routeOf()!=='orion')location.hash='orion';else rerender();return{r:n===1?'Brought it back.':`Brought back ${n} panels.`,acts:['Reopened']}}
 m=s.match(/^(?:pull up|bring up|open( up)?|show( me)?|go to|take me to|launch|let me see|i want to see)\s+(?:my\s+|the\s+|our\s+)?(.+)$/i);
 if(m&&m[3].trim().split(/\s+/).length<=4){const what=m[3].trim(),wl=what.toLowerCase(),u=what.match(/^@?([a-z0-9_.]{3,20})(?:'s)?\s*(?:profile)?$/i);
  if(/^@/.test(what)&&u){profileOpen(u[1]);return{r:`Here's @${esc(u[1])}'s profile.`,acts:['Opened profile']}}
  const pt=PANELS.find(x=>x[1].test(wl));
  if(pt&&!/^(goals?|streaks?|settings)$/.test(wl)){const r=puOpenPanel(a,pt[0],via);if(r&&r.r)return r;if(r)return{r:r.already?`${pt[2][0].toUpperCase()+pt[2].slice(1)} is already up. I brought it to the front.`:`Pulled up ${pt[2]}. Say "close it" when you're done.`,acts:[r.already?'Brought to front':'Opened '+pt[2]],pid:r.pid,opts:['Close it']}}
  const pg=PAGES.find(x=>x[1].test(wl));
  if(pg&&wl.split(/\s+/).length<=3){setTimeout(()=>{location.hash=pg[0]},350);return{r:`Pulling up ${pg[2]}. Say "close it" to come back here.`,acts:['Opened '+pg[2]]}}
  if(/^(voice( mode)?|talk mode)$/i.test(wl)&&typeof vmOpen==='function'){setTimeout(vmOpen,300);return{r:'Opening voice mode. Just start talking.',acts:['Opened voice mode']}}}
 return old(a,t,via)};f.base=old;return f})(brain);
render();
