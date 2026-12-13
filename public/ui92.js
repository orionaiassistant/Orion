/* ui92: Projects. Work on something together, with Orion's help.
   Start a project, invite friends by username, let Orion break it into tasks, assign and tick them off,
   post updates, then mark it completed or end it. Works online with the server; offline it keeps a local copy for previewing. */
(()=>{
const P={list:null,invites:[],cur:null,busy:false,username:null,err:null,loaded:false};
const LKEY='orion.projects.local';
const loc={get(){try{return JSON.parse(localStorage.getItem(LKEY)||'[]')}catch(e){return []}},set(v){try{localStorage.setItem(LKEY,JSON.stringify(v))}catch(e){}}};
const nowIso=()=>new Date().toISOString();
async function req(method,path,body){const r=await fetch(path,{method,credentials:'same-origin',headers:{'Content-Type':'application/json','X-Orion':'1'},body:body===undefined?undefined:JSON.stringify(body)});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.error||"Something went wrong. Try again.");return j}
/* ---------- offline preview store ---------- */
const me=()=>((S&&S.user&&S.user.name)||'you').toLowerCase().replace(/[^a-z0-9_.]/g,'')||'you';
function lview(p){return {...p,youOwn:true,members:[{username:me(),role:'owner',status:'active',you:true},...(p.extra||[]).map(u=>({username:u,role:'member',status:'invited',you:false}))]}}
const LOCAL={
 async list(){const all=loc.get();return {username:me(),projects:all.filter(p=>p.status==='active'||true).map(p=>({id:p.id,title:p.title,goal:p.goal,status:p.status,tasks:p.tasks.length,done:p.tasks.filter(t=>t.done).length,people:[me(),...(p.extra||[])],youOwn:true})),invites:[]}},
 async get(id){const p=loc.get().find(x=>x.id===id);if(!p)throw new Error('Not found');return {project:lview(p)}},
 async mutate(id,fn){const all=loc.get();const p=all.find(x=>x.id===id);fn(p);loc.set(all);return {project:lview(p)}},
 async create(b){const all=loc.get();const p={id:'lp_'+Math.random().toString(36).slice(2,9),title:b.title,goal:b.goal||'',status:'active',tasks:[],events:[{kind:'start',text:'started the project',by:me(),at:nowIso()}],extra:(b.invite||[]).filter(Boolean)};all.unshift(p);loc.set(all);return {project:lview(p),invited:[],missing:p.extra}}
};
const LPLAN=g=>['Agree on what "done" looks like','Pick a date and a place','Split up the work','Do the first step','Check in halfway','Wrap up and celebrate'];
/* ---------- data ---------- */
async function loadList(){P.err=null;try{const r=ONLINE()?await req('GET','/api/projects'):await LOCAL.list();P.list=r.projects||[];P.invites=r.invites||[];P.username=r.username||null}catch(e){P.err=e.message;P.list=P.list||[]}P.loaded=true;render()}
async function open(id){P.busy=true;render();try{const r=ONLINE()?await req('GET','/api/projects/'+id):await LOCAL.get(id);P.cur=r.project}catch(e){toast(e.message)}P.busy=false;render();scrollTo(0,0)}
async function act(fn,okMsg){if(P.busy)return;P.busy=true;render();try{const r=await fn();if(r&&r.project)P.cur=r.project;if(okMsg)toast(okMsg)}catch(e){toast(e.message)}P.busy=false;render()}
/* ---------- view helpers ---------- */
const av=(n,z=30)=>{const c=['#5B8CFF','#FF8A4C','#34C38F','#9B6BFF','#FF6B8A','#F5A524'][[...String(n)].reduce((a,ch)=>a+ch.charCodeAt(0),0)%6];return `<span class="pj-av" style="--c:${c};--z:${z}px" title="@${esc(n)}">${esc(String(n)[0]||'?').toUpperCase()}</span>`};
const chip=st=>st==='completed'?`<span class="pj-st done">${ic('check',12)} Completed</span>`:st==='ended'?'<span class="pj-st end">Ended</span>':'<span class="pj-st on">Active</span>';
const ago=t=>{if(!t)return '';const s=(Date.now()-Date.parse(t))/1e3;return s<60?'just now':s<3600?Math.floor(s/60)+'m ago':s<86400?Math.floor(s/3600)+'h ago':Math.floor(s/86400)+'d ago'};
function listView(){
 const inv=P.invites.length?`<div class="pj-sec"><h3>Invites</h3>${P.invites.map(i=>`<div class="card pj-inv"><div><b>${esc(i.title)}</b><span>@${esc(i.from)} invited you${i.goal?` · ${esc(i.goal)}`:''}</span></div><div class="pj-row"><button class="btn sm" data-a="pjrsp" data-id="${i.id}" data-v="1">Join</button><button class="btn ghost sm" data-a="pjrsp" data-id="${i.id}" data-v="0">No thanks</button></div></div>`).join('')}</div>`:'';
 const needName=ONLINE()&&!P.username;
 const form=`<div class="card pj-new"><div class="pj-nh"><span class="pj-ni">${ic('users',20)}</span><div><h3>Start a project</h3><p class="small">Plan a trip, a study group, a move, an event. Invite friends and Orion will help split up the work.</p></div></div>
  <label class="pj-l">Project name<input id="pjt" maxlength="80" placeholder="e.g. Friendsgiving dinner"></label>
  <label class="pj-l">What are you trying to do? <span class="small">(optional)</span><textarea id="pjg" maxlength="400" rows="2" placeholder="e.g. Dinner for 8 at my place on the 28th, everyone brings a dish."></textarea></label>
  ${needName?`<div class="pj-name"><span>${ic('info',14)} Choose a username so friends can find you.</span><div class="pj-row"><input id="pjun" maxlength="20" placeholder="username"><button class="btn ghost sm" data-a="pjname">Save</button></div></div>`:''}
  <label class="pj-l">Invite friends <span class="small">(usernames, optional)</span><input id="pji" placeholder="e.g. jordan, priya"></label>
  <button class="btn pj-go" data-a="pjnew">${ic('sparkle',16)} Start project</button></div>`;
 const cards=(P.list||[]).map(p=>{const pct=p.tasks?Math.round(p.done/p.tasks*100):0;return `<button class="card pj-card${p.status!=='active'?' closed':''}" data-a="pjopen" data-id="${p.id}"><div class="pj-ch"><b>${esc(p.title)}</b>${chip(p.status)}</div>${p.goal?`<p>${esc(p.goal)}</p>`:''}<div class="pj-bar"><i style="width:${pct}%"></i></div><div class="pj-cf"><span class="pj-avs">${(p.people||[]).slice(0,5).map(n=>av(n,26)).join('')}</span><span class="small">${p.tasks?`${p.done} of ${p.tasks} tasks`:'No tasks yet'}</span></div></button>`}).join('');
 return PH('Projects','Work on something together. Orion helps plan it and keeps everyone on track.')+`<div class="pj">${inv}
  <div class="pj-grid">${form}<div class="pj-sec"><h3>Your projects</h3>${!P.loaded?'<div class="card pj-empty">Loading…</div>':cards||`<div class="card pj-empty">${ic('users',22)}<b>No projects yet</b><span>Start one and invite a friend. You can also ask Orion in chat: "Start a project with Jordan to plan our trip."</span></div>`}</div></div>
  ${P.err?`<p class="small" style="color:#B91C1C">${esc(P.err)}</p>`:''}${!ONLINE()?'<p class="small pj-off">Preview mode: projects are saved on this device only.</p>':''}</div>`}
function detailView(){const p=P.cur,open_=p.status==='active',done=p.tasks.filter(t=>t.done).length,pct=p.tasks.length?Math.round(done/p.tasks.length*100):0;
 const active=p.members.filter(m=>m.status==='active');
 const opts=a=>`<option value="">Anyone</option>${active.map(m=>`<option value="${esc(m.username)}"${m.username===a?' selected':''}>@${esc(m.username)}${m.you?' (you)':''}</option>`).join('')}`;
 return `<div class="pj pjd"><button class="pj-back" data-a="pjback">${ic('chev-l',16)||'‹'} All projects</button>
 <div class="card pj-hero"><div class="pj-ch"><h2>${esc(p.title)}</h2>${chip(p.status)}</div>${p.goal?`<p class="pj-goal">${esc(p.goal)}</p>`:''}
  <div class="pj-prog"><div class="pj-bar big"><i style="width:${pct}%"></i></div><span><b>${done}</b> of ${p.tasks.length} done</span></div>
  <div class="pj-mem">${p.members.map(m=>`<span class="pj-m${m.status==='invited'?' inv':''}">${av(m.username,32)}<span>@${esc(m.username)}${m.role==='owner'?' · owner':m.status==='invited'?' · invited':''}</span></span>`).join('')}</div>
  ${open_?`<div class="pj-row pj-invr"><input id="pjinv" placeholder="Invite by username"><button class="btn ghost sm" data-a="pjinvite">Invite</button></div>`:''}</div>
 <div class="pj-cols"><div class="card pj-tasks"><div class="pj-th"><h3>Tasks</h3>${open_?`<button class="btn sm pj-plan" data-a="pjplan">${ic('sparkle',15)} ${p.tasks.length?'Ask Orion for more':'Ask Orion to plan it'}</button>`:''}</div>
  ${p.tasks.length?`<ul class="pj-tl">${p.tasks.map(t=>`<li class="${t.done?'done':''}"><button class="pj-ck" data-a="pjtask" data-id="${t.id}" data-v="${t.done?0:1}" aria-label="${t.done?'Mark not done':'Mark done'}"${open_?'':' disabled'}>${t.done?ic('check',14):''}</button><span class="pj-tt">${esc(t.title)}${t.done&&t.doneBy?`<em>done by @${esc(t.doneBy)}</em>`:''}</span>${open_&&!t.done?`<select class="pj-as" data-id="${t.id}" aria-label="Who's doing this">${opts(t.assignee)}</select>`:t.assignee?`<span class="pj-who">@${esc(t.assignee)}</span>`:''}${open_?`<button class="pj-del" data-a="pjdel" data-id="${t.id}" aria-label="Delete task">${ic('x',14)}</button>`:''}</li>`).join('')}</ul>`:`<div class="pj-none">${ic('sparkle',20)}<span>No tasks yet. Let Orion suggest a plan, or add your own.</span></div>`}
  ${open_?`<div class="pj-row pj-add"><input id="pjnt" maxlength="120" placeholder="Add a task"><button class="btn ghost sm" data-a="pjadd">Add</button></div>`:''}</div>
 <div class="card pj-feed"><h3>Team updates</h3>${open_?`<div class="pj-row pj-add"><input id="pjnote" maxlength="400" placeholder="Share an update with the team"><button class="btn ghost sm" data-a="pjnote">Post</button></div>`:''}
  <ul class="pj-ev">${(p.events||[]).map(e=>`<li class="${e.kind}">${e.kind==='orion'?`<span class="pj-ob">${typeof brandMark==='function'?brandMark(22):''}</span>`:av(e.by||'?',22)}<div><span>${e.kind==='note'?`<b>@${esc(e.by||'friend')}</b> ${esc(e.text)}`:e.kind==='orion'?`<b>Orion</b> ${esc(e.text.replace(/^Orion /,''))}`:`<b>@${esc(e.by||'friend')}</b> ${esc(e.text)}`}</span><em>${ago(e.at)}</em></div></li>`).join('')||'<li class="small">Nothing yet.</li>'}</ul></div></div>
 <div class="pj-end">${p.youOwn?(open_?`<button class="btn pj-done" data-a="pjstatus" data-v="completed">${ic("check",16)} Complete project</button><button class="btn ghost" data-a="pjstatus" data-v="ended">End project</button>`:`<button class="btn ghost" data-a="pjstatus" data-v="active">Reopen project</button>`):`<button class="btn ghost" data-a="pjleave">Leave project</button>`}</div></div>`}
function projectsPage(){if(!P.loaded&&!P.loadingList){P.loadingList=true;setTimeout(()=>loadList().finally(()=>P.loadingList=false),0)}return P.cur?detailView():listView()}
window.projectsPage=projectsPage;
/* ---------- actions ---------- */
Object.assign(ACT,{
 pjopen:b=>open(b.dataset.id),
 pjback:()=>{P.cur=null;loadList()},
 pjname:async()=>{const v=($('#pjun')?.value||'').trim();if(!v)return;try{await req('PUT','/api/streaks/profile',{username:v});P.username=v;toast('Username saved');render()}catch(e){toast(e.message)}},
 pjnew:async()=>{const title=($('#pjt')?.value||'').trim();if(title.length<2){toast('Give your project a short name.');$('#pjt')?.focus();return}
  const goal=($('#pjg')?.value||'').trim(),invite=($('#pji')?.value||'').split(/[\s,]+/).map(s=>s.replace(/^@/,'')).filter(Boolean);
  await act(async()=>{const r=ONLINE()?await req('POST','/api/projects',{title,goal,invite}):await LOCAL.create({title,goal,invite});if(r.missing&&r.missing.length&&ONLINE())setTimeout(()=>toast(`No one has the username ${r.missing.map(x=>'@'+x).join(', ')} yet.`),300);return r},'Project started');P.loaded=false},
 pjrsp:b=>act(async()=>{await req('POST',`/api/projects/${b.dataset.id}/respond`,{accept:b.dataset.v==='1'});if(b.dataset.v==='1'){setTimeout(()=>open(b.dataset.id),50)}P.loaded=false;loadList();return null},b.dataset.v==='1'?'You joined the project':null),
 pjinvite:()=>{const u=($('#pjinv')?.value||'').trim().replace(/^@/,'');if(!u)return;act(()=>ONLINE()?req('POST',`/api/projects/${P.cur.id}/invite`,{username:u}):LOCAL.mutate(P.cur.id,p=>{p.extra=[...(p.extra||[]),u];p.events.unshift({kind:'invite',text:`invited @${u}`,by:me(),at:nowIso()})}),`Invited @${u}`)},
 pjplan:()=>act(()=>ONLINE()?req('POST',`/api/projects/${P.cur.id}/plan`):LOCAL.mutate(P.cur.id,p=>{LPLAN(p.goal).forEach(t=>p.tasks.push({id:'lt_'+Math.random().toString(36).slice(2,8),title:t,done:false,assignee:null}));p.events.unshift({kind:'orion',text:'Orion planned 6 tasks',by:null,at:nowIso()})}),'Orion added a plan. Assign tasks to people.'),
 pjadd:()=>{const t=($('#pjnt')?.value||'').trim();if(!t)return;act(()=>ONLINE()?req('POST',`/api/projects/${P.cur.id}/tasks`,{title:t}):LOCAL.mutate(P.cur.id,p=>p.tasks.push({id:'lt_'+Math.random().toString(36).slice(2,8),title:t,done:false,assignee:null})))},
 pjtask:b=>{const d=b.dataset.v==='1';act(()=>ONLINE()?req('PATCH',`/api/projects/${P.cur.id}/tasks/${b.dataset.id}`,{done:d}):LOCAL.mutate(P.cur.id,p=>{const t=p.tasks.find(x=>x.id===b.dataset.id);t.done=d;t.doneBy=d?me():null;if(d)p.events.unshift({kind:'done',text:`finished "${t.title}"`,by:me(),at:nowIso()})}));if(d)try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}},
 pjdel:b=>act(()=>ONLINE()?req('DELETE',`/api/projects/${P.cur.id}/tasks/${b.dataset.id}`):LOCAL.mutate(P.cur.id,p=>{p.tasks=p.tasks.filter(x=>x.id!==b.dataset.id)})),
 pjnote:()=>{const t=($('#pjnote')?.value||'').trim();if(!t)return;act(()=>ONLINE()?req('POST',`/api/projects/${P.cur.id}/note`,{text:t}):LOCAL.mutate(P.cur.id,p=>p.events.unshift({kind:'note',text:t,by:me(),at:nowIso()})))},
 pjstatus:b=>{const v=b.dataset.v;if(v==='ended'&&!confirmEnd())return;act(()=>ONLINE()?req('POST',`/api/projects/${P.cur.id}/status`,{status:v}):LOCAL.mutate(P.cur.id,p=>{p.status=v;p.events.unshift({kind:v,text:v==='completed'?'marked the project completed 🎉':v==='ended'?'ended the project':'reopened the project',by:me(),at:nowIso()})}),v==='completed'?'Project completed. Nice work, team!':v==='ended'?'Project ended':'Project reopened');if(v==='completed')celebrate()},
 pjleave:()=>{if(!confirmEnd('Leave this project? Your open tasks go back to the team.'))return;act(async()=>{await req('POST',`/api/projects/${P.cur.id}/leave`);P.cur=null;P.loaded=false;loadList();return null},'You left the project')}
});
function confirmEnd(msg){return window.confirm(msg||'End this project for everyone? You can reopen it later.')}
function celebrate(){const w=document.createElement('div');w.className='pj-conf';w.innerHTML=Array.from({length:28},(_,i)=>`<i style="--x:${Math.random()*100}vw;--d:${Math.random()*.6}s;--r:${Math.random()*360}deg;--c:${['#FFC83D','#5B8CFF','#34C38F','#FF6B8A','#9B6BFF'][i%5]}"></i>`).join('');document.body.appendChild(w);setTimeout(()=>w.remove(),2200)}
document.addEventListener('change',e=>{const s=e.target.closest?.('.pj-as');if(!s||!P.cur)return;const v=s.value;act(()=>ONLINE()?req('PATCH',`/api/projects/${P.cur.id}/tasks/${s.dataset.id}`,{assignee:v||null}):LOCAL.mutate(P.cur.id,p=>{p.tasks.find(x=>x.id===s.dataset.id).assignee=v||null}),v?`Assigned to @${v}`:'Anyone can take this one')});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.id)return;const map={pjnt:'pjadd',pjnote:'pjnote',pjinv:'pjinvite'};const a=map[e.target.id];if(a){e.preventDefault();ACT[a]()}});
/* register the page and menu entry: Orion, Streaks, Suggest a feature, Projects */
if(typeof PAGES16!=='undefined')PAGES16.projects=projectsPage;
if(!APP_ROUTES.includes('projects'))APP_ROUTES.push('projects');
if(!NAV2.some(n=>n[0]==='projects')){const k=NAV2.findIndex(n=>n[0]==='ideas');NAV2.splice(k>=0?k+1:NAV2.length,0,['projects','Projects','users'])}
try{const g0=NAVG[0][1];if(!g0.includes('projects')){const i=g0.indexOf('ideas');g0.splice(i>=0?i+1:3,0,'projects')}}catch(e){}
try{if(typeof TIPS!=='undefined')TIPS.projects='Start a project, invite friends by username, and let Orion split it into tasks.'}catch(e){}
/* from chat: "start a project with jordan to plan our trip" */
brain=(o=>function(a,t,via){const m=String(t||'').match(/^\s*(?:please\s+)?(?:start|create|make|set up)\s+(?:a\s+)?(?:shared\s+|group\s+|team\s+)?project(?:\s+with\s+([@\w.,\s]+?))?(?:\s+(?:to|for|about)\s+(.+))?\s*[.!]?$/i);
 if(m){const who=(m[1]||'').split(/[\s,]+|\band\b/).map(x=>x.replace(/^@/,'')).filter(x=>x&&!/^and$/i.test(x)),goal=(m[2]||'').trim();
  setTimeout(()=>{P.cur=null;location.hash='#projects';setTimeout(()=>{const t_=$('#pjt'),g_=$('#pjg'),i_=$('#pji');if(t_&&goal)t_.value=goal.replace(/^\w/,c=>c.toUpperCase()).slice(0,80);if(g_&&goal)g_.value=goal;if(i_&&who.length)i_.value=who.join(', ');t_&&t_.focus()},450)},400);
  return {r:`Let's set it up. I opened Projects${goal?` with "${goal}" filled in`:''}${who.length?` and ${who.map(x=>'@'+x).join(', ')} ready to invite`:''}. Check the details and tap Start project, then I can plan the tasks.`,acts:['Opened Projects']}}
 return o.apply(this,arguments)})(brain);
try{render()}catch(e){}
})();
