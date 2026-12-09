/* ui31: Streaks. Show up every day and watch your own constellation grow.
   - 8 categories, one check-in a day, a missed day starts the count over (your best is kept)
   - shared streaks: invite friends by username; everyone keeps their own count
   - leaderboard by username, opt-in, overall or per category
   Online, everything is stored and checked on the server (see orion-cloudflare/src/streaks.js).
   In the preview, your streaks are saved on this device; invites and the leaderboard need the server, and we say so. */

Object.assign(ICP,{info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01',streak:'M12 3c.7 4.6 3.9 7.8 8.5 8.5-4.6.7-7.8 3.9-8.5 8.5-.7-4.6-3.9-7.8-8.5-8.5C8.1 10.8 11.3 7.6 12 3z',trophy:'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M9.5 17h5'});
const SCAT=[['fitness','Fitness','target','255 140 100','Move for 20 minutes'],['reading','Reading','book','120 170 255','Read 10 pages'],['learning','Learning','brain','160 130 255','Practice Spanish for 15 minutes'],['mindful','Mindfulness','sparkle','176 150 245','Meditate for 5 minutes'],
 ['health','Health','heart','240 110 140','Drink 8 glasses of water'],['money','Money','chart','60 200 130','No-spend day'],['creative','Creativity','spark','250 190 90','Make something for 15 minutes'],['gratitude','Gratitude','sun','255 205 120','Write one thing I\'m grateful for']];
const scat=id=>SCAT.find(c=>c[0]===id)||SCAT[0];
/* the stages your constellation grows through */
const STAGES=[[1,'Spark'],[3,'Signal'],[7,'Node'],[14,'Network'],[30,'Cluster'],[60,'Grid'],[100,'Supercore'],[365,'North Star']];
const stageOf=n=>{let s=['Not started',0],nx=STAGES[0];for(let i=0;i<STAGES.length;i++){if(n>=STAGES[i][0]){s=[STAGES[i][1],i+1];nx=STAGES[i+1]||null}}return{name:s[0],lvl:s[1],next:nx}};
const localDay=(t=Date.now())=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const dnum=d=>Math.round(Date.parse(d+'T00:00:00Z')/864e5);

/* ---------- the growing constellation ---------- */
/* stars are placed on a golden spiral from the centre out, so each new day adds a star at the edge and earlier stars never move */
const SGP=Array.from({length:60},(_,i)=>{const a=i*2.39996;return[Math.cos(a),Math.sin(a),Math.sin(i*1.7),Math.sqrt(i+.6)]});
function constellation(count,cat,z=96,{fresh=false}={}){const st=stageOf(count),c=scat(cat)[3],n=Math.max(1,Math.min(60,count)),R=40;
 const sc=Math.sqrt(Math.max(n,12)+.6),pts=SGP.slice(0,n).map(([x,y,zz,q])=>[50+x*R*q/sc,50+y*R*.92*q/sc,zz]);
 const links=[];for(let i=1;i<pts.length;i++){let best=0,bd=1e9;for(let j=0;j<i;j++){const d=(pts[i][0]-pts[j][0])**2+(pts[i][1]-pts[j][1])**2;if(d<bd){bd=d;best=j}}links.push([i,best])}
 const glow=Math.min(1,.25+st.lvl*.1),uid='sg'+Math.random().toString(36).slice(2,7);
 return `<svg class="sgc lv${st.lvl}${fresh?' fresh':''}" viewBox="0 0 100 100" width="${z}" height="${z}" style="--c:${c}" role="img" aria-label="${count} day streak: ${st.name}">
 <defs><radialGradient id="${uid}" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="rgb(${c})" stop-opacity="${glow*.55}"/><stop offset=".6" stop-color="rgb(${c})" stop-opacity="${glow*.12}"/><stop offset="1" stop-color="rgb(${c})" stop-opacity="0"/></radialGradient></defs>
 <rect x="2" y="2" width="96" height="96" rx="22" class="sgl"/><g class="sgg">${[20,35,50,65,80].map(v=>`<line x1="${v}" y1="8" x2="${v}" y2="92"/><line x1="8" y1="${v}" x2="92" y2="${v}"/>`).join('')}</g><rect x="2" y="2" width="96" height="96" rx="22" fill="url(#${uid})"/>
 ${st.lvl>=4?`<rect x="5" y="5" width="90" height="90" rx="19" class="sgr"/>${[[5,30],[95,62],[38,95],[62,5]].slice(0,Math.min(4,st.lvl-3)).map(([x,y])=>`<rect x="${x-2}" y="${y-2}" width="4" height="4" rx="1" class="sgm"/>`).join('')}`:''}
 <g class="sgw">${links.map(([a,b])=>`<line x1="${pts[a][0].toFixed(1)}" y1="${pts[a][1].toFixed(1)}" x2="${pts[b][0].toFixed(1)}" y2="${pts[b][1].toFixed(1)}" style="opacity:${(.25+(pts[a][2]+1)*.2).toFixed(2)}"/>`).join('')}
 ${pts.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(1+(p[2]+1)*.7+(i===pts.length-1&&count?0.6:0)).toFixed(2)}" class="${i===pts.length-1&&count?'sgn':''}" style="opacity:${count?(.45+(p[2]+1)*.27).toFixed(2):.25}"/>`).join('')}</g>
 ${count?'':'<circle cx="50" cy="50" r="2" class="sg0"/>'}</svg>`}

/* ---------- data ---------- */
let STK={data:null,board:null,cat:'all',busy:false,pick:'reading',err:''};
const stLocal=()=>{const x=XS();x.streaks=x.streaks||[];return x.streaks};
const aliveCount=s=>s.last_day&&dnum(localDay())-dnum(s.last_day)<=1?s.count:0;
function stData(){if(ONLINE())return STK.data;const d=localDay();return{day:d,username:XS().username||null,onBoard:true,local:true,streaks:stLocal().map(s=>({...s,count:aliveCount(s),checkedToday:s.last_day===d,members:[]})),invites:[]}}
async function stLoad(){if(!ONLINE()||STK.busy)return;STK.busy=true;try{const [d,b]=await Promise.all([API('/api/streaks?day='+localDay()),API('/api/streaks/leaderboard?category='+STK.cat)]);STK.data=d;STK.board=b;STK.err=''}catch(e){STK.err=e.message||'Could not load streaks.'}finally{STK.busy=false;if(routeOf()==='streaks')rerender()}}
function stBoard(){if(ONLINE())return STK.board;const me=XS().username||'you',list=stLocal().map(s=>({username:me,category:s.category,count:aliveCount(s),you:true})).filter(x=>x.count>0&&(STK.cat==='all'||x.category===STK.cat)).sort((a,b)=>b.count-a.count).slice(0,1);return{board:list.map((x,i)=>({...x,rank:i+1})),local:true}}

/* ---------- page ---------- */
function streaksPage(){const D=stData();if(ONLINE()&&!D){stLoad();return `<div class="stp"><div class="sthd"><h1>Streaks</h1></div><p class="small">${STK.err?esc(STK.err)+' <button class="link" data-a="streload">Try again</button>':'Loading your streaks…'}</p></div>`}
 const list=D.streaks||[],best=list.slice().sort((a,b)=>b.count-a.count)[0],B=stBoard()||{board:[]};
 const feat=best?(()=>{const st=stageOf(best.count),c=scat(best.category),nx=st.next,prev=STAGES[st.lvl-1]?.[0]||0,pct=nx?Math.round((best.count-prev)/(nx[0]-prev)*100):100;
  return `<div class="stfeat" style="--c:${c[3]}">${constellation(best.count,best.category,180)}<div><span class="stk">${ic(c[2],13)} ${esc(best.title)}</span><div class="stbig"><b>${best.count}</b><span>day${best.count===1?'':'s'}</span></div><p class="stst">${st.name}${nx?` · <span>${nx[0]-best.count} more to ${nx[1]}</span>`:' · the highest stage'}</p>${nx?`<div class="stbar"><i style="width:${pct}%"></i></div>`:''}<p class="small">Best ever: ${best.best||best.count} days. Each day adds a node to your network.</p></div></div>`})()
  :`<div class="stfeat empty">${constellation(0,STK.pick,150)}<div><h3>Your first node is one check-in away.</h3><p class="small">Pick a category below, check in today, and watch your network grow: Spark, Signal, Node, Network, Cluster, Grid, Supercore, and the North Star at 365 days.</p></div></div>`;
 const prof=`<div class="stprof">${D.username?`<span class="stme">${ic('users',14)} @${esc(D.username)}</span>`:''}<form data-form="stname" class="stname"><span>@</span><input name="u" maxlength="20" placeholder="${D.username?'Change username':'Choose a username'}" aria-label="Username" autocomplete="off"><button class="btn sm ghost">${D.username?'Update':'Save'}</button></form>
  ${ONLINE()?`<label class="sttog"><input type="checkbox" data-a="stboard" ${D.onBoard?'checked':''}> Show me on the leaderboard</label>`:''}</div>`;
 const inv=(D.invites||[]).map(s=>{const c=scat(s.category);return `<div class="stinv" style="--c:${c[3]}">${ic(c[2],16)}<div><b>@${esc(s.from||'friend')} invited you</b><span>${esc(s.title)} · ${c[1]}</span></div><button class="btn sm" data-a="stacc" data-id="${s.id}">Join</button><button class="btn sm ghost" data-a="stdec" data-id="${s.id}">No thanks</button></div>`}).join('');
 const start=`<div class="card stnew"><h3>Start a streak</h3><div class="stcats" role="radiogroup" aria-label="Category">${SCAT.map(c=>`<button type="button" role="radio" aria-checked="${STK.pick===c[0]}" class="${STK.pick===c[0]?'on':''}" data-a="stpick" data-v="${c[0]}" style="--c:${c[3]}">${ic(c[2],16)}<span>${c[1]}</span></button>`).join('')}</div>
  <form data-form="stnew" class="stform"><input name="t" maxlength="60" required placeholder="${esc(scat(STK.pick)[4])}" aria-label="What will you do each day?">
  <input name="f" maxlength="120" placeholder="${ONLINE()?'Invite friends by username (optional): leo, sam_k':'Inviting friends needs your account online'}" aria-label="Invite friends by username" ${ONLINE()?'':'disabled'}>
  <button class="btn">${ic('streak',15)} Start</button></form></div>`;
 const cards=list.length?`<div class="stgrid">${list.map(s=>{const c=scat(s.category),st=stageOf(s.count);return `<div class="stc${s.checkedToday?' done':''}" style="--c:${c[3]}" data-sid="${s.id}">
  <div class="stcv">${constellation(s.count,s.category,92,{fresh:STK.fresh===s.id})}</div><div class="stcb"><span class="stk">${ic(c[2],12)} ${c[1]}</span><b>${esc(s.title)}</b><p><strong>${s.count}</strong> day${s.count===1?'':'s'} · ${st.name}</p>
  ${s.members&&s.members.length?`<div class="stmem">${s.members.map(m=>`<span title="@${esc(m.username)}: ${m.count} days${m.status==='invited'?' (invited)':''}" class="${m.checkedToday?'ok':''}${m.status==='invited'?' inv':''}"><i>${esc((m.username||'?')[0].toUpperCase())}</i>${m.status==='invited'?'invited':m.count}</span>`).join('')}</div>`:''}
  <div class="stacts">${s.checkedToday?`<span class="stdone">${ic('check',14)} Done today</span>`:`<button class="btn sm" data-a="stin" data-id="${s.id}">${ic('streak',14)} Check in</button>`}
  ${ONLINE()?`<button class="btn sm ghost" data-a="stinv" data-id="${s.id}" aria-label="Invite a friend">${ic('users',14)}</button>`:''}<button class="btn sm ghost" data-a="stleave" data-id="${s.id}" aria-label="Remove this streak">${ic('x',14)}</button></div></div></div>`}).join('')}</div>`:'';
 const board=`<div class="card stlb"><div class="stlbh"><h3>${ic('trophy',18)} Leaderboard</h3><div class="stlbt" role="tablist">${[['all','All','streak','140 170 255'],...SCAT].map(c=>`<button role="tab" aria-selected="${STK.cat===c[0]}" class="${STK.cat===c[0]?'on':''}" data-a="stcat" data-v="${c[0]}" style="--c:${c[3]}" title="${c[1]}">${ic(c[2],14)}<span>${c[1]}</span></button>`).join('')}</div></div>
  ${B.board&&B.board.length?`<ol class="stlist">${B.board.map(r=>{const c=scat(r.category);return `<li class="${r.you?'you':''}" style="--c:${c[3]}"><span class="rk${r.rank<=3?' r'+r.rank:''}">${r.rank}</span>${constellation(r.count,r.category,34)}<b>@${esc(r.username)}</b>${r.you?'<em>You</em>':''}<span class="cat">${ic(c[2],12)} ${c[1]}</span><strong>${r.count}<small> day${r.count===1?"":"s"}</small></strong></li>`}).join('')}</ol>`:`<p class="small stlbe">No live streaks here yet. Check in today to put your name on the board.</p>`}
  ${!ONLINE()?`<p class="small stnote">${ic('info',13)} This preview saves streaks on this device. The shared leaderboard and friend invites go live when your Orion account is connected.</p>`:B.youOnBoard===false?`<p class="small stnote">Choose a username to appear on the leaderboard.</p>`:''}</div>`;
 return `<div class="stp"><div class="sthd"><div><h1>Streaks</h1><p class="small">Show up every day. Watch your network grow.</p></div>${prof}</div>${inv}${feat}<div class="stcols"><div>${cards}${start}</div>${board}</div></div>`}

/* ---------- actions ---------- */
const stCelebrate=(id,res)=>{STK.fresh=id;try{chime('success')}catch(e){}setTimeout(()=>{STK.fresh=null},1600);
 const ms=res&&res.milestone;if(ms){const st=stageOf(ms);toast(`${ms} days! Your streak is now a ${st.name}.`)}else if(res&&res.restarted)toast('Fresh start. Day 1 counts.');else toast(`Day ${res?res.count:''}. Another node online.`);
 requestAnimationFrame(()=>{const c=document.querySelector(`.stc[data-sid="${id}"] .stcv`);if(!c||NXC.rm)return;const b=document.createElement('span');b.className='stburst';b.innerHTML='<i></i>'.repeat(10);c.appendChild(b);setTimeout(()=>b.remove(),1200)})};
ACT.stpick=b=>{STK.pick=b.dataset.v;rerender()};
ACT.stcat=b=>{STK.cat=b.dataset.v;if(ONLINE()){API('/api/streaks/leaderboard?category='+STK.cat).then(r=>{STK.board=r;rerender()}).catch(e=>toast(e.message))}else rerender()};
ACT.streload=()=>{STK.data=null;stLoad()};
ACT.stin=async b=>{const id=b.dataset.id;if(ONLINE()){try{const r=await API(`/api/streaks/${id}/checkin`,{method:'POST',body:{day:localDay()}});STK.data=null;await stLoad();stCelebrate(id,r);rerender()}catch(e){toast(e.message)}return}
 const s=stLocal().find(x=>x.id===id);if(!s)return;const d=localDay();if(s.last_day===d)return;const restarted=!!s.last_day&&dnum(d)-dnum(s.last_day)!==1;s.count=s.last_day&&!restarted?s.count+1:1;s.best=Math.max(s.best||0,s.count);s.last_day=d;save();
 stCelebrate(id,{count:s.count,restarted,milestone:[3,7,14,30,60,100,365].includes(s.count)?s.count:null});rerender()};
ACT.stleave=async b=>{const id=b.dataset.id;if(!confirmInline(b))return;if(ONLINE()){try{await API(`/api/streaks/${id}/leave`,{method:'POST'});STK.data=null;stLoad()}catch(e){toast(e.message)}return}XS().streaks=stLocal().filter(x=>x.id!==id);save();rerender()};
ACT.stacc=async b=>{try{await API(`/api/streaks/${b.dataset.id}/accept`,{method:'POST'});STK.data=null;stLoad();toast('You joined. Check in today to start.')}catch(e){toast(e.message)}};
ACT.stdec=async b=>{try{await API(`/api/streaks/${b.dataset.id}/decline`,{method:'POST'});STK.data=null;stLoad()}catch(e){toast(e.message)}};
ACT.stinv=b=>{const card=b.closest('.stc');if(card.querySelector('.stinvf'))return;const f=document.createElement('form');f.className='stinvf';f.dataset.form='stinv';f.dataset.id=b.dataset.id;f.innerHTML='<span>@</span><input maxlength="20" placeholder="friend\'s username" aria-label="Friend\'s username"><button class="btn sm">Invite</button>';card.querySelector('.stcb').appendChild(f);f.querySelector('input').focus()};
ACT.stboard=async b=>{try{const r=await API('/api/streaks/profile',{method:'PUT',body:{onBoard:b.checked}});STK.data&&(STK.data.onBoard=r.onBoard);STK.data=null;stLoad()}catch(e){toast(e.message);b.checked=!b.checked}};
/* removing asks once: the button turns into "Remove?" for a few seconds */
function confirmInline(b){if(b.dataset.sure)return true;b.dataset.sure=1;const keep=b.innerHTML;b.innerHTML='Remove?';b.classList.add('warn');setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.innerHTML=keep;b.classList.remove('warn')}},3000);return false}
document.addEventListener('submit',async e=>{const f=e.target,k=f.dataset&&f.dataset.form;if(!['stnew','stname','stinv'].includes(k))return;e.preventDefault();
 if(k==='stname'){const u=f.u.value.trim().replace(/^@/,'');if(!u)return;if(!/^[a-z0-9_.]{3,20}$/i.test(u)){toast('Usernames are 3–20 letters, numbers, dots or underscores.');return}
  if(ONLINE()){try{await API('/api/streaks/profile',{method:'PUT',body:{username:u}});STK.data=null;stLoad();toast('Username saved')}catch(er){toast(er.message)}}else{XS().username=u;save();toast('Username saved on this device');rerender()}return}
 if(k==='stinv'){const u=f.querySelector('input').value.trim();if(!u)return;try{await API(`/api/streaks/${f.dataset.id}/invite`,{method:'POST',body:{username:u}});toast(`Invite sent to @${u.replace(/^@/,'')}`);STK.data=null;stLoad()}catch(er){toast(er.message)}return}
 const title=f.t.value.trim()||scat(STK.pick)[4],friends=(f.f&&f.f.value||'').split(/[\s,]+/).map(x=>x.replace(/^@/,'')).filter(Boolean);
 if(ONLINE()){try{const r=await API('/api/streaks',{method:'POST',body:{category:STK.pick,title,invite:friends,kind:STK._kind||undefined}});STK.data=null;await stLoad();toast(r.missing&&r.missing.length?`Started. No one is called ${r.missing.map(x=>'@'+x).join(', ')} yet.`:r.invited&&r.invited.length?`Started, and invited ${r.invited.map(x=>'@'+x).join(', ')}.`:'Streak started. Check in today for your first node.')}catch(er){toast(er.message)}return}
 stLocal().push({id:'st'+Date.now().toString(36),category:STK.pick,kind:STK._kind||null,title,count:0,best:0,last_day:null,created:Date.now()});save();toast('Streak started. Check in today for your first node.');rerender()});

/* ---------- route, menu, and asking Orion ---------- */
(()=>{if(!APP_ROUTES.includes('streaks'))APP_ROUTES.push('streaks');if(!NAV2.some(n=>n[0]==='streaks')){const i=NAV2.findIndex(n=>n[0]==='goals');NAV2.splice(i<0?2:i+1,0,['streaks','Streaks','streak'])}
 const g=NAVG.find(x=>x[0]==='Your life');if(g&&!g[1].includes('streaks'))g[1].splice(1,0,'streaks');if(!NAV_BASE.includes('streaks'))NAV_BASE.splice(NAV_BASE.indexOf('goals')+1,0,'streaks');
 for(const id of ['aura','polaris']){const m=sigOf(id);if(!m.nav.includes('streaks'))m.nav.splice(2,0,'streaks')}})();
if(typeof HUES==='object')HUES.streaks='250 170 90';
render=(old=>function(){const r=location.hash.slice(1).split('?')[0]||'home';
 if(r==='streaks'){if(!S||!S.user)guestInit();stopDemo&&stopDemo();S.assistants.forEach(a=>{ensureWS(a);ensureSMS&&ensureSMS(a);ensurePrefs&&ensurePrefs(a)});const sy=scrollY;document.getElementById('root').innerHTML=shell(r,streaksPage());document.title='Streaks · Orion';if(render.keep)scrollTo(0,sy);render.keep=false;try{hueApply();sigPaint();railGroups();wmApply()}catch(e){}return}
 old()})(render);
brain=(old=>function(a,t,via){const s=String(t||'').trim();
 const mk=s.match(/^(?:start|begin|create)\s+(?:a|an|my)?\s*(\w+)\s+streak$/i);
 if(mk){const c=SCAT.find(x=>x[0]===mk[1].toLowerCase()||x[1].toLowerCase()===mk[1].toLowerCase());if(c){STK.pick=c[0];setTimeout(()=>location.hash='streaks',400);return{r:`Let's start a ${c[1].toLowerCase()} streak. I opened Streaks with ${c[1]} picked: name it and check in today for your first node.`,acts:['Opened Streaks']}}}
 if(/\b(my streaks?|streak leaderboard|leaderboard|check in (?:on )?my streaks?)\b/i.test(s)){setTimeout(()=>location.hash='streaks',400);const n=ONLINE()?(STK.data?.streaks||[]).length:stLocal().length;return{r:n?`Opening Streaks. You have ${n} going.`:'Opening Streaks. Pick one of 8 categories to start your first.',acts:['Opened Streaks']}}
 return old(a,t,via)})(brain);
/* honest copy: phone calls and texts are not live yet */
authView=(old=>function(mode){return old(mode).replace('Chat, text or call. It remembers','Talk or type. It remembers')})(authView);
{const f=FAQS.find(x=>/really free/.test(x[0]));if(f)f[1]=f[1].replace(/including chat, (?:texts, calls|calls, texts) and the (?:visual )?workspace/,'including chat, voice in the app and the workspace');}
/* deep links to #streaks: the route was added after the first redirect, so restore it */
{const h0=(window.__H0||'').slice(1).split('?')[0];if(h0==='streaks'&&location.hash!=='#streaks'&&(!S.user||location.hash==='#signin'))history.replaceState(null,'','#streaks')}
render();
{const fix={'Will Orion call or text me without asking?':"No. Phone calls and texts are coming soon. When they launch, you'll verify your number and agree to them separately, quiet hours and daily limits will apply, every call will say it's an AI, and you can reply STOP anytime.",
 'Can I call Orion from the app?':'You can talk to Orion by voice right in the app or website. Phone calls and texts are coming soon.'};
 for(let i=FAQS.length-1;i>=0;i--){const q=FAQS[i][0];if(fix[q])FAQS[i][1]=fix[q];else if(/really from Orion|talk on my phone while/i.test(q))FAQS.splice(i,1)}
 FAQS.splice(Math.min(4,FAQS.length),0,['What are streaks?','Pick something to do every day, in one of 8 categories, and check in. Each day adds a node to your network. Invite friends by username to keep a streak together, and see how you rank on the leaderboard (only if you choose a username and leave it on).'])}
