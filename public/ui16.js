/* ui16: Missions, Desktop, Activity, an integrations directory, and second-agent modes.
   Works two ways: online (talks to the Orion server on Cloudflare) or as this preview (runs in the browser, clearly labeled). */

/* ---------- server detection: same address as the site, or window.ORION_API ---------- */
let SERVER=null;   /* null = checking, false = preview, true = online */
const API=(p,o={})=>fetch((ORION_API||'')+p,{credentials:'include',...o,headers:{'Content-Type':'application/json','X-Orion':'1',...(()=>{try{const v=localStorage.getItem('orion.src');return v?{'X-Orion-Src':encodeURIComponent(v).slice(0,600)}:{}}catch(e){return{}}})(),...(o.headers||{})},body:o.body&&typeof o.body!=='string'?JSON.stringify(o.body):o.body}).then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok){window.ORB&&r.status>=500&&ORB.fail();throw Object.assign(new Error(j.error||'Something went wrong'),{status:r.status})}return j}).catch(e=>{if(e instanceof TypeError){e.status=0;window.ORB&&ORB.fail()}throw e});
(async()=>{try{const r=await fetch((ORION_API||'')+'/api/health',{credentials:'include'});SERVER=r.ok&&(await r.json()).ok===true}catch(e){SERVER=false}if(SERVER){render.keep=true;render()}})();
const ONLINE=()=>SERVER===true;

/* ---------- local store for the preview ---------- */
const XS=()=>{S.x=S.x||{missions:[],tasks:[],activity:[],perms:{},stopped:false,mode2:'independent'};return S.x};
const xlog=(kind,detail)=>{const x=XS();x.activity.unshift({at:Date.now(),kind,detail});x.activity=x.activity.slice(0,200);save()};

/* ---------- the same tool list the server uses (names, risk, where it runs) ---------- */
const XT=[['orion.today',"Today's overview",'orion','read','cloud'],['reminders.add','Add reminders','orion','write','cloud'],['goals.log','Log goal progress','orion','write','cloud'],['memory.save','Remember things','orion','write','cloud'],
 ['web.read_page','Read a web page','research','read','cloud'],['web.search','Search the web','research','read','cloud'],
 ['browser.read_tab','Read the current tab','browser','read','extension'],['browser.open','Open pages','browser','write','extension'],['browser.click','Click on pages','browser','write','extension'],['browser.fill','Fill in forms','browser','sensitive','extension'],['browser.extract','Pull tables and lists from pages','browser','read','extension'],['browser.screenshot','Screenshot a tab','browser','read','extension'],
 ['files.list','List folders','desktop','read','companion'],['files.read_text','Read documents','desktop','read','companion'],['files.create_folder','Create folders','desktop','write','companion'],['files.move','Move files','desktop','write','companion'],['files.organize','Organize folders','desktop','write','companion'],['files.write_text','Create documents','desktop','write','companion'],['apps.open','Open approved apps','desktop','sensitive','companion'],
 ['calendar.list','Read your calendar','productivity','read','cloud'],['calendar.create','Add calendar events','productivity','sensitive','cloud'],['gmail.search','Search your email','productivity','read','cloud']];
const xdef=t=>t[3]==='sensitive'?'ask':t[3]==='read'&&t[4]==='cloud'?'allow':t[4]==='cloud'&&t[2]==='orion'?'allow':'ask';
const xmode=n=>{const t=XT.find(x=>x[0]===n);let m=XS().perms[n]||xdef(t);if(t[3]==='sensitive'&&m==='allow')m='ask';return m};
Object.assign(ICP,{monitor:'M3 5h18v11H3zM8 20h8M12 16v4',flag:'M5 21V4h11l-1.5 4L16 12H5',history:'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',stopc:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9h6v6H9z',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',puzzle:'M10 3h4v3a2 2 0 1 0 4 0h3v5h-3a2 2 0 1 0 0 4h3v6h-6v-3a2 2 0 1 0-4 0v3H3v-6h3a2 2 0 1 0 0-4H3V6h7z'});

/* ---------- Missions ---------- */
const MTPL=[[/business|company|launch|side hustle|shop|store/i,[['Shape the idea',['Write a one-line description of what you sell and to whom','List three competitors and how you are different','Pick a name and check the domain']],['Set up the basics',['Register the business','Open a separate bank account','Put up a simple website']],['Find the first customers',['Write a short offer you can share','Reach out to 20 people who might buy','Adjust the offer from feedback']],['Launch and track',['Pick a launch date and announce it','Track weekly sales and costs','Plan the next 30 days']]]],
 [/move|moving|apartment|house/i,[['Plan',['Set a moving date and budget','Compare three movers']],['Pack',['Pack one room at a time','Set aside a first-night box']],['Update',['Change your address','Transfer utilities and internet']],['Settle in',['Unpack essentials first','Find nearby grocery, pharmacy and doctor']]]],
 [/study|exam|test|class|learn|course/i,[['Map it out',['List every topic','Mark the weakest three']],['Practice',['Schedule short daily study blocks','One practice set per topic']],['Review',['Teach a topic out loud','Take a full practice test']],['Final week',['Light review only','Rest well before the day']]]],
 [/fit|run|marathon|weight|gym|workout|health/i,[['Start',['Set a realistic weekly target','Put three workouts in your calendar']],['Build',['Increase a little each week','Note how you feel after each session']],['Keep going',['Plan a lighter week every fourth week','Celebrate a milestone']]]],
 [/job|career|interview|resume|hired/i,[['Get ready',['Update your resume','List 20 companies you like']],['Apply',['Send five tailored applications a week','Ask two people for introductions']],['Interview',['Practice common questions','Prepare three questions to ask']],['Decide',['Compare offers','Negotiate and accept']]]],
 [/save|money|budget|debt|invest/i,[['See the picture',['List income and fixed costs','Track spending for two weeks']],['Plan',['Set a monthly savings amount','Automate a transfer on payday']],['Stay on track',['Check progress every Sunday','Adjust if a month runs over']]]]];
const MDEF=[['Clarify',['Write down what "done" looks like','Set a target date']],['Plan',['Break the work into weekly chunks','Note what you need from other people']],['Do',['Work on it in short daily blocks','Check progress every Sunday']],['Finish',['Close out what is left','Note what you would do differently']]];
let MISS=null,MSEL=null;
function missionsPage(){const live=ONLINE(),L=live?(MISS||[]):XS().missions;if(live&&MISS===null){API('/api/missions').then(r=>{MISS=r;rerender()}).catch(()=>{MISS=[]});}
 const prog=m=>{const ts=live?m.tasks.filter(t=>t.status!=='cancelled'):m.steps,d=ts.filter(t=>t.status==='done'||t.done).length;return ts.length?Math.round(d/ts.length*100):0};
 const sel=L.find(m=>m.id===MSEL)||L[0];
 return PH('Missions','Give Orion a goal. It breaks it into milestones, tracks progress, and does the parts it has permission to do.')+
 `<div class="card mnew"><div class="row" style="gap:10px;flex-wrap:nowrap"><span class="mico">${ic('flag',18)}</span><input id="mobj" maxlength="300" aria-label="Your goal" placeholder="e.g. Help me launch a business in 30 days"><button class="btn" data-a="mcreate">Start mission</button></div>
  <div class="chips" style="margin-top:10px">${['Help me launch a business in 30 days','Get ready for my finals','Plan my move next month','Run a 10K in 8 weeks'].map(t=>`<button class="chip" data-a="msug" data-t="${t}">${t}</button>`).join('')}</div></div>
 ${L.length?`<div class="mgrid"><div class="mlist">${L.map(m=>{const p=prog(m);return `<button class="mrow${sel&&sel.id===m.id?' on':''}" data-a="msel" data-id="${m.id}"><span class="mring" style="--p:${p}"><b>${p}%</b></span><span><b>${esc(m.objective)}</b><span class="small">${m.status==='done'?'Complete':m.status==='paused'?'Paused':m.status==='cancelled'?'Cancelled':'In progress'} · ${fmtD(live?Date.parse(m.created_at):m.at)}</span></span></button>`}).join('')}</div>
  <div class="card mdet">${sel?missionDetail(sel,live):''}</div></div>`:`<div class="card empty-state">${mark('idle',56)}<h3>No missions yet</h3><p class="mute">Start with a goal above. Orion plans it with its own know-how and only asks an outside AI if one is set up.</p></div>`}
 ${live?'':'<p class="small" style="margin-top:12px">Preview: missions are saved in this browser.</p>'}`}
function missionDetail(m,live){
 const groups=live?m.plan.map(ms=>({title:ms.title,steps:m.tasks.filter(t=>t.title.startsWith(ms.title+':')).map(t=>({id:t.id,title:t.title.slice(ms.title.length+2),done:t.status==='done',status:t.status}))})):m.plan;
 return `<div class="row" style="justify-content:space-between;gap:10px"><h3 style="margin:0">${esc(m.objective)}</h3><span class="pill ${m.status==='done'?'ok':m.status==='active'?'blue':''}">${m.status==='active'?'In progress':m.status==='done'?'Complete':m.status}</span></div>
 <p class="small">${m.planner==='model'?'Planned with your AI model':'Planned by Orion'} · Steps Orion can do itself show up for approval in Desktop.</p>
 <div class="mstones">${groups.map((g,i)=>{const d=g.steps.filter(s=>s.done).length;return `<div class="mst${d===g.steps.length?' done':''}"><div class="msh"><span class="msn">${d===g.steps.length?ic('check',13):i+1}</span><b>${esc(g.title)}</b><span class="small">${d}/${g.steps.length}</span></div>${g.steps.map(s=>`<button class="mstep${s.done?' done':''}" data-a="mstep" data-m="${m.id}" data-id="${s.id}" ${s.done?'disabled':''}><span class="cbx">${s.done?ic('check',12):''}</span>${esc(s.title)}</button>`).join('')}</div>`}).join('')}</div>
 <div class="row" style="gap:8px;margin-top:14px">${m.status==='active'?`<button class="btn sm ghost" data-a="mstat" data-id="${m.id}" data-v="paused">Pause</button>`:m.status==='paused'?`<button class="btn sm" data-a="mstat" data-id="${m.id}" data-v="active">Resume</button>`:''}${m.status!=='cancelled'&&m.status!=='done'?`<button class="btn sm ghost" data-a="mstat" data-id="${m.id}" data-v="cancelled">Cancel mission</button>`:''}</div>`}
Object.assign(ACT,{
 msug:b=>{const i=document.getElementById('mobj');if(i){i.value=b.dataset.t;i.focus()}},
 msel:b=>{MSEL=b.dataset.id;rerender()},
 mcreate:async()=>{const v=(document.getElementById('mobj')?.value||'').trim();if(v.length<6){toast('Tell Orion a little more about the goal.');return}
  if(ONLINE()){try{const r=await API('/api/missions',{method:'POST',body:{objective:v}});MSEL=r.id;MISS=null;toast('Mission planned');rerender()}catch(e){toast(e.message)}return}
  const tpl=(MTPL.find(([re])=>re.test(v))||[0,MDEF])[1],m={id:'mi'+Date.now(),objective:v,status:'active',planner:'template',at:Date.now(),plan:tpl.map(([title,steps])=>({title,steps:steps.map((t,j)=>({id:'s'+Date.now()+Math.random().toString(36).slice(2,6),title:t,done:false}))}))};
  m.steps=m.plan.flatMap(g=>g.steps);XS().missions.unshift(m);MSEL=m.id;xlog('mission','Started: '+v);save();toast('Mission planned');rerender()},
 mstep:async b=>{if(ONLINE()){try{await API(`/api/tasks/${b.dataset.id}/done`,{method:'POST'});MISS=null;rerender()}catch(e){toast(e.message)}return}
  const m=XS().missions.find(x=>x.id===b.dataset.m);const s=m&&m.plan.flatMap(g=>g.steps).find(x=>x.id===b.dataset.id);if(!s)return;s.done=true;m.steps=m.plan.flatMap(g=>g.steps);if(m.steps.every(x=>x.done)){m.status='done';toast('Mission complete!')}xlog('done',s.title);save();rerender()},
 mstat:async b=>{if(ONLINE()){try{await API('/api/missions/'+b.dataset.id,{method:'PATCH',body:{status:b.dataset.v}});MISS=null;rerender()}catch(e){toast(e.message)}return}
  const m=XS().missions.find(x=>x.id===b.dataset.id);if(m){m.status=b.dataset.v;xlog('mission',m.objective+' → '+b.dataset.v);save();rerender()}}});

/* ---------- Desktop ---------- */
let DSK=null,PAIR=null;
function deskLoad(){if(!ONLINE()||DSK)return;Promise.all([API('/api/devices'),API('/api/tasks'),API('/api/tools'),API('/api/me')]).then(([d,t,tools,me])=>{DSK={devices:d,tasks:t,tools,stopped:!!(me.prefs||{}).stopped};rerender()}).catch(e=>{DSK={devices:[],tasks:[],tools:[],err:e.message};rerender()})}
function planInstruction(t){const s=t.toLowerCase(),steps=[];const folder=(t.match(/(downloads|documents|desktop|pictures)/i)||[])[1];
 if(/organi[sz]e|clean up|sort/.test(s)&&folder){steps.push(['files.list',`Look at your ${folder} folder`]);steps.push(['files.organize',`Sort ${folder} into folders by type`])}
 else if(/this page|this tab|current page|summari[sz]e (the|this)/.test(s))steps.push(['browser.read_tab','Read the page you have open']);
 else if(/open (https?:\/\/\S+|\S+\.(com|org|net|io)\S*)/.test(s)){steps.push(['browser.open','Open '+(t.match(/open (\S+)/i)||[])[1]])}
 else if(/table|list of|extract|pull/.test(s))steps.push(['browser.extract','Pull the data out of the page']);
 else if(/remind/.test(s))steps.push(['reminders.add','Add the reminder']);
 else if(/calendar|schedule|meeting/.test(s))steps.push(['calendar.list','Check your calendar']);
 else if(/email|inbox|mail/.test(s))steps.push(['gmail.search','Search your email']);
 else if(/read|summari[sz]e|look up|research/.test(s)&&/https?:\/\//.test(s))steps.push(['web.read_page','Read the page']);
 return steps}
let DPLAN=null;
function desktopPage(){const live=ONLINE();deskLoad();const x=XS();
 const devs=live?(DSK?.devices||[]):[],ext=devs.find(d=>d.kind==='extension'),comp=devs.find(d=>d.kind==='companion'),stopped=live?DSK?.stopped:x.stopped;
 const tasks=live?(DSK?.tasks||[]):x.tasks,pend=tasks.filter(t=>t.status==='awaiting_approval'),act=tasks.filter(t=>['queued','running'].includes(t.status)),hist=tasks.filter(t=>['done','failed','cancelled'].includes(t.status)).slice(0,12);
 const dcard=(kind,d,ico,title,what)=>`<div class="dvc"><span class="dvi">${ic(ico,20)}</span><div><b>${title}</b><span class="small">${d?`${esc(d.label)} · seen ${d.last_seen?fmtD(Date.parse(d.last_seen)):'just now'}`:what}</span></div>${d?`<span class="pill ok">Connected</span><button class="btn sm ghost" data-a="dunpair" data-id="${d.id}">Remove</button>`:`<button class="btn sm" data-a="dpair" data-k="${kind}">${kind==='extension'?'Pair browser':'Pair computer'}</button>`}</div>`;
 return PH('Desktop','Let Orion work in your browser and on your computer, only where you allow and only after you approve.')+
 `${stopped?`<div class="card stopbar">${ic('stopc',18)}<b>Orion is stopped.</b><span class="mute">No tasks will run until you resume.</span><button class="btn sm" data-a="dresume">Resume</button></div>`:''}
 <div class="grid"><div class="card c7"><h3>Tell Orion what to do</h3><div class="row" style="gap:8px;flex-wrap:nowrap"><input id="dins" maxlength="300" aria-label="What should Orion do" placeholder="e.g. Organize my Downloads folder into documents and images"><button class="btn" data-a="dplan">Plan it</button></div>
  <div class="chips" style="margin-top:10px">${['Organize my Downloads folder','Summarize this page','Pull the table from this page','Open orionaiassistant.com'].map(t=>`<button class="chip" data-a="dsug" data-t="${t}">${t}</button>`).join('')}</div>
  ${DPLAN?`<div class="dplan"><h4>Orion's plan</h4>${DPLAN.length?DPLAN.map((s,i)=>{const t=XT.find(z=>z[0]===s[0]),need=t[4]==='extension'?!ext:t[4]==='companion'?!comp:false;return `<div class="dps"><span class="msn">${i+1}</span><span>${esc(s[1])}<span class="small" style="display:block">${t[1]} · ${xmode(s[0])==='allow'?'allowed':'asks you first'}${t[3]==='sensitive'?' · always asks':''}${need?` · needs the ${t[4]==='extension'?'browser extension':'desktop companion'}`:''}</span></span></div>`}).join('')+`<div class="row" style="gap:8px;margin-top:10px"><button class="btn sm" data-a="drun">Approve and run</button><button class="btn sm ghost" data-a="dclear">Cancel</button></div>`:'<p class="mute">Orion could not match that to a tool yet. Try one of the examples, or ask in chat.</p>'}</div>`:''}</div>
 <div class="card c5"><h3>Devices</h3>${dcard('extension',ext,'globe','Browser extension','Reads and acts on web pages you allow')}${dcard('companion',comp,'monitor','Desktop companion','Works in folders you approve')}
  ${PAIR?`<div class="paircode"><span class="small">Enter this code in the ${PAIR.kind==='extension'?'Orion extension':'companion'} within 10 minutes</span><b>${PAIR.code}</b></div>`:''}
  ${!live?'<p class="small" style="margin-top:8px">Pairing works once Orion is online. The extension and companion are in the downloads.</p>':''}</div>
 <div class="card c6"><h3>Waiting for you ${pend.length?`<span class="pill warn">${pend.length}</span>`:''}</h3>${pend.length?pend.map(t=>`<div class="li"><span><b style="font-weight:600">${esc(t.title)}</b><span class="small" style="display:block">${esc((XT.find(z=>z[0]===t.tool)||[,t.tool])[1])} · ${t.target==='cloud'?'online':t.target==='extension'?'in your browser':'on your computer'}</span></span><span class="row" style="gap:6px"><button class="btn sm" data-a="tappr" data-id="${t.id}">Approve</button><button class="btn sm ghost" data-a="tdeny" data-id="${t.id}">Deny</button></span></div>`).join(''):'<div class="empty">Nothing needs approval.</div>'}</div>
 <div class="card c6"><h3>Running</h3>${act.length?act.map(t=>`<div class="li"><span>${esc(t.title)}<span class="small" style="display:block">${t.status==='running'?'Working…':t.target==='cloud'?'Queued':'Waiting for your '+(t.target==='extension'?'browser':'computer')}</span></span><button class="btn sm ghost" data-a="tcancel" data-id="${t.id}">Cancel</button></div>`).join(''):'<div class="empty">Nothing running.</div>'}
  <button class="btn sm danger" style="margin-top:12px" data-a="dstop">${ic('stopc',14)} Stop everything</button></div>
 <div class="card c12"><h3>Permissions</h3><p class="small" style="margin:-4px 0 10px">Choose what Orion may do on its own, what it asks about first, and what is off. Sending, submitting, deleting and opening apps always ask.</p>
  <div class="perms">${['browser','desktop','research','productivity','orion'].map(cat=>`<div><h4>${{browser:'Browser',desktop:'Computer',research:'Research',productivity:'Email and calendar',orion:'Orion'}[cat]}</h4>${XT.filter(t=>t[2]===cat).map(t=>{const m=live?((DSK?.tools||[]).find(z=>z.name===t[0])?.mode||xdef(t)):xmode(t[0]);return `<div class="prow"><span>${t[1]}</span><span class="seg3">${['allow','ask','off'].map(v=>`<button class="${m===v?'on':''}" data-a="tperm" data-t="${t[0]}" data-v="${v}" ${t[3]==='sensitive'&&v==='allow'?'disabled title="Always asks first"':''}>${{allow:'Allow',ask:'Ask',off:'Off'}[v]}</button>`).join('')}</span></div>`}).join('')}</div>`).join('')}</div></div>
 <div class="card c12"><h3>History</h3>${hist.length?hist.map(t=>`<div class="li"><span>${esc(t.title)}${t.error?`<span class="small" style="display:block;color:var(--warn)">${esc(t.error)}</span>`:''}</span><span class="pill ${t.status==='done'?'ok':t.status==='failed'?'warn':''}">${t.status==='done'?'Done':t.status==='failed'?'Failed':'Cancelled'}</span></div>`).join(''):'<div class="empty">Finished tasks show here.</div>'}</div></div>
 ${live?'':'<p class="small" style="margin-top:12px">Preview: nothing here touches your browser or files. Online, tasks run only on devices you pair and only after you approve.</p>'}`}
const dRefresh=()=>{DSK=null;rerender()};
Object.assign(ACT,{
 dsug:b=>{const i=document.getElementById('dins');if(i){i.value=b.dataset.t;i.focus()}},
 dplan:()=>{const v=(document.getElementById('dins')?.value||'').trim();if(!v)return;DPLAN=planInstruction(v);DPLAN.src=v;xlog('plan',v);rerender()},
 dclear:()=>{DPLAN=null;rerender()},
 drun:async()=>{const plan=DPLAN||[];DPLAN=null;if(ONLINE()){for(const s of plan){try{const r=await API('/api/tools/run',{method:'POST',body:{tool:s[0],args:argsFor(s[0],plan.src)}});toast(r.status==='done'?'Done':'Waiting for '+(r.status==='awaiting_approval'?'approval':'your device'))}catch(e){toast(e.message);break}}dRefresh();return}
  const x=XS();plan.forEach(s=>{const t=XT.find(z=>z[0]===s[0]);x.tasks.unshift({id:'t'+Date.now()+Math.random().toString(36).slice(2,5),title:s[1],tool:s[0],target:t[4],status:t[4]==='cloud'?'awaiting_approval':'queued',at:Date.now()})});xlog('queued',plan.map(s=>s[1]).join(', '));save();toast('Added. In this preview, device tasks wait for a paired device.');rerender()},
 dpair:async b=>{if(!ONLINE()){toast('Pairing works once Orion is online.');return}try{const r=await API('/api/devices/pair-code',{method:'POST',body:{kind:b.dataset.k}});PAIR={kind:b.dataset.k,code:r.code};rerender();setTimeout(()=>{PAIR=null;dRefresh()},10*60e3)}catch(e){toast(e.message)}},
 dunpair:async b=>{if(!confirmAction('Remove this device? It will stop working with Orion.'))return;try{await API('/api/devices/'+b.dataset.id,{method:'DELETE'});dRefresh()}catch(e){toast(e.message)}},
 dstop:async()=>{if(ONLINE()){try{const r=await API('/api/stop',{method:'POST'});toast(`Stopped. ${r.cancelled} task${r.cancelled===1?'':'s'} cancelled.`);dRefresh()}catch(e){toast(e.message)}return}const x=XS();x.stopped=true;x.tasks.forEach(t=>{if(['queued','running','awaiting_approval'].includes(t.status))t.status='cancelled'});xlog('stopped','Everything stopped');save();rerender()},
 dresume:async()=>{if(ONLINE()){await API('/api/resume',{method:'POST'}).catch(()=>{});dRefresh();return}XS().stopped=false;xlog('resumed','');save();rerender()},
 tappr:async b=>{if(ONLINE()){try{const r=await API(`/api/tasks/${b.dataset.id}/approve`,{method:'POST'});toast(r.status==='done'?'Done':r.status==='queued'?'Sent to your device':r.error||'Failed')}catch(e){toast(e.message)}dRefresh();return}
  const t=XS().tasks.find(z=>z.id===b.dataset.id);if(t){t.status=t.target==='cloud'?'done':'queued';xlog('approved',t.title);save();rerender()}},
 tdeny:async b=>{if(ONLINE()){await API(`/api/tasks/${b.dataset.id}/deny`,{method:'POST'}).catch(e=>toast(e.message));dRefresh();return}const t=XS().tasks.find(z=>z.id===b.dataset.id);if(t){t.status='cancelled';xlog('denied',t.title);save();rerender()}},
 tcancel:async b=>{if(ONLINE()){await API(`/api/tasks/${b.dataset.id}/cancel`,{method:'POST'}).catch(e=>toast(e.message));dRefresh();return}const t=XS().tasks.find(z=>z.id===b.dataset.id);if(t){t.status='cancelled';xlog('cancelled',t.title);save();rerender()}},
 tperm:async b=>{if(ONLINE()){try{await API('/api/tools/permission',{method:'POST',body:{tool:b.dataset.t,mode:b.dataset.v}});dRefresh()}catch(e){toast(e.message)}return}XS().perms[b.dataset.t]=b.dataset.v;xlog('permission',b.dataset.t+' → '+b.dataset.v);save();rerender()}});
const confirmAction=m=>window.confirm(m);
function argsFor(tool,src=''){const f=(src.match(/(downloads|documents|desktop|pictures)/i)||[])[1];const home='~/'+(f?f[0].toUpperCase()+f.slice(1).toLowerCase():'');
 if(tool==='files.list'||tool==='files.organize')return{folder:home};if(tool==='browser.open')return{url:/^https?:/.test((src.match(/open (\S+)/i)||[])[1]||'')?(src.match(/open (\S+)/i)||[])[1]:'https://'+((src.match(/open (\S+)/i)||[])[1]||'')};
 if(tool==='browser.extract')return{what:/link/i.test(src)?'links':/table/i.test(src)?'tables':'main'};if(tool==='reminders.add')return{text:src.replace(/^remind me (to )?/i,'')};if(tool==='gmail.search')return{query:src.replace(/.*(email|mail|inbox)( about| from)?/i,'').trim()||'is:unread'};
 if(tool==='web.read_page')return{url:(src.match(/https?:\/\/\S+/)||[''])[0]};return{}}

/* ---------- Activity ---------- */
let ACTV=null;
function activityPage(){const live=ONLINE();if(live&&ACTV===null)API('/api/activity').then(r=>{ACTV=r;rerender()}).catch(()=>{ACTV=[]});
 const L=live?(ACTV||[]).map(a=>({at:Date.parse(a.at),kind:a.kind,detail:typeof a.detail==='string'?(()=>{try{const j=JSON.parse(a.detail);return j.title||j.objective||j.tool||j.provider||j.label||''}catch(e){return a.detail}})():''})):XS().activity;
 const label={tool:'Used a tool',done:'Finished',failed:'Failed',queued:'Queued',approval_needed:'Asked for approval',approved:'You approved',denied:'You denied',cancelled:'Cancelled',stopped:'Stopped everything',resumed:'Resumed',permission:'Changed a permission',mission:'Mission',device_paired:'Paired a device',device_removed:'Removed a device',connected:'Connected',disconnected:'Disconnected',connector_link:'Created a connector link',plan:'Planned'};
 return PH('Activity','Everything Orion did, asked about, or was told to stop, newest first.')+`<div class="card">${L.length?`<div class="tlx">${L.slice(0,150).map(a=>`<div class="tli"><i class="k-${esc(a.kind)}"></i><div><b>${esc(label[a.kind]||a.kind)}</b>${a.detail?`<span> · ${esc(String(a.detail).slice(0,140))}</span>`:''}<span class="small" style="display:block">${fmtD(a.at)}</span></div></div>`).join('')}</div>`:'<div class="empty">Nothing yet. Missions, approvals and device tasks show up here.</div>'}</div>`}

/* ---------- Integrations directory ---------- */
const DIR=[
 ['Built in',[['orion','Orion memory and planning','Reminders, goals, notes and missions. No account needed.','sparkle',['Remember','Plan','Remind'],'built'],['reader','Web page reader','Reads public pages you point it to, and treats them as untrusted.','globe',['Read pages'],'server']]],
 ['Browser and computer',[['extension','Orion for Chrome','Read the page you are on, pull tables, open tabs and fill forms you approve.','globe',['Read tab','Extract','Open','Fill forms'],'pair'],['companion','Desktop companion','Organize folders, read and create documents, only in folders you approve.','monitor',['Folders','Documents','Organize'],'pair']]],
 ['Productivity',[['google','Google: Gmail and Calendar','Search mail, see your schedule, and add events after you approve.','cal',['Read mail','Calendar'],'oauth'],['drive','Google Drive','Find and read your documents.','note',['Search','Read'],'soon'],['outlook','Microsoft Outlook and OneDrive','Mail, calendar and files from Microsoft 365.','msg',['Mail','Calendar','Files'],'soon'],['notion','Notion','Search and add to your pages.','book',['Search','Write'],'soon'],['slack','Slack','Catch up on channels and draft replies.','chat',['Read','Draft'],'soon']]],
 ['Research',[['search','Web search','Search the web when Orion needs fresh facts.','search',['Search'],'server'],['docs','Documents and PDFs','Read files you share and pull out what matters.','note',['Read','Summarize'],'companion']]],
 ['AI assistants (optional)',[['claude','Claude','Let Claude add reminders, check goals and save notes to Orion.','plug',['Reminders','Goals','Memory'],'link'],['chatgpt','ChatGPT','Let ChatGPT do the same through developer mode.','plug',['Reminders','Goals','Memory'],'link']]]];
let INTG=null,LINK=null;
integrations=function(){const live=ONLINE();if(live&&INTG===null){Promise.all([API('/api/connections'),API('/api/devices'),API('/api/connector-links')]).then(([c,d,l])=>{INTG={c,d,l};rerender()}).catch(()=>{INTG={c:{connected:[],available:{}},d:[],l:[]}})}
 const st=(id,kind)=>{if(kind==='built')return['Built in','ok'];if(kind==='soon')return['Coming soon',''];if(!live)return[kind==='link'?'Optional':'Needs Orion online',''];const I=INTG||{c:{connected:[],available:{}},d:[],l:[]};
  if(kind==='pair'){return I.d.some(x=>x.kind===id)?['Connected','ok']:['Not paired','']}if(kind==='oauth'){const c=I.c.connected.find(x=>x.provider===id);return c?[c.status==='connected'?'Connected':'Reconnect',c.status==='connected'?'ok':'warn']:I.c.available[id]?['Not connected','']:['Setup needed','']}
  if(kind==='link'){return I.l.some(x=>x.label.toLowerCase()===id)?['Connected','ok']:['Optional','']}return['Ready','ok']};
 const btn=(id,kind,status)=>{if(kind==='built')return'';if(kind==='soon')return`<button class="btn sm ghost" data-a="ideatab" data-v="suggest">Request it</button>`;if(kind==='pair'||kind==='companion')return`<a class="btn sm ${status==='Connected'?'ghost':''}" href="#desktop">${status==='Connected'?'Manage':'Set up'}</a>`;
  if(kind==='oauth')return status==='Connected'?`<button class="btn sm ghost" data-a="idisc" data-p="${id}">Disconnect</button>`:`<button class="btn sm" data-a="iconn" data-p="${id}">Connect</button>`;
  if(kind==='link')return status==='Connected'?`<button class="btn sm ghost" data-a="ilinkoff" data-p="${id}">Disconnect</button>`:`<button class="btn sm" data-a="ilink" data-p="${id}">Get link</button>`;return''};
 return PH('Integrations','Orion works on its own. Connect other apps only if you want them, and disconnect anytime.')+
 (LINK?`<div class="card linkbox"><b>Your ${LINK.p==='chatgpt'?'ChatGPT':'Claude'} connector link</b><p class="small">Shown once. Treat it like a password.</p><code>${esc(LINK.url)}</code><div class="row" style="gap:8px;margin-top:10px"><button class="btn sm" data-a="icopy">Copy link</button><button class="btn sm ghost" data-a="ilinkclose">Done</button></div>
  <ol class="small">${LINK.p==='chatgpt'?'<li>In ChatGPT, turn on Developer mode, then open Apps and choose Create.</li><li>Paste the link and pick No authentication (the link is the key).</li>':'<li>In Claude, open Settings → Connectors → Add custom connector.</li><li>Paste the link.</li>'}<li>Turn Orion on in a chat.</li></ol></div>`:'')+
 DIR.map(([cat,items])=>`<h3 class="dirh">${cat}</h3><div class="dirg">${items.map(([id,name,desc,ico,caps,kind])=>{const [s,cls]=st(id,kind);return `<div class="dirc"><div class="dirt"><span class="diri">${ic(ico,20)}</span><span class="pill ${cls}">${s}</span></div><b>${name}</b><p>${desc}</p><div class="dirk">${caps.map(c=>`<span>${c}</span>`).join('')}</div><div class="dirb">${btn(id,kind,s)}${kind!=='built'&&kind!=='soon'?`<a class="link" href="#desktop">Permissions</a>`:''}</div></div>`}).join('')}</div>`).join('')+
 (live?'':'<p class="small" style="margin-top:14px">Preview: connections work once Orion is online.</p>')};
Object.assign(ACT,{
 iconn:async b=>{if(!ONLINE()){toast('Connections work once Orion is online.');return}try{const r=await API(`/api/connections/${b.dataset.p}/start`,{method:'POST'});location.href=r.url}catch(e){toast(e.message)}},
 idisc:async b=>{try{await API('/api/connections/'+b.dataset.p,{method:'DELETE'});INTG=null;rerender()}catch(e){toast(e.message)}},
 ilink:async b=>{if(!ONLINE()){toast('Connector links work once Orion is online. Orion works fine without them.');return}try{const r=await API('/api/connector-links',{method:'POST',body:{label:b.dataset.p}});LINK={p:b.dataset.p,url:r.url};INTG=null;rerender()}catch(e){toast(e.message)}},
 ilinkoff:async b=>{const l=(INTG?.l||[]).find(x=>x.label.toLowerCase()===b.dataset.p);if(l){await API('/api/connector-links/'+l.id,{method:'DELETE'}).catch(()=>{});INTG=null;rerender()}},
 icopy:()=>{navigator.clipboard?.writeText(LINK.url).then(()=>toast('Copied')).catch(()=>toast('Select the link and copy it'))},
 ilinkclose:()=>{LINK=null;rerender()}});

/* ---------- second agent: three ways to work together ---------- */
second=(old=>function(){const h=old(),m=XS().mode2||'independent';const modes=[['collaborator','Collaborator','Both Orions split a big job and work on it at the same time.','users'],['supervisor','Supervisor','One does the work, the other double-checks it and suggests fixes.','shield'],['independent','Independent','Each works on separate projects with its own memory.','layers']];
 const card=`<div class="card" style="margin-top:16px"><h3>How the two should work together</h3><p class="small" style="margin:-4px 0 12px">Your first Orion stays your main contact. You can change this anytime. Nothing in Orion needs the second one.</p><div class="modes">${modes.map(x=>`<button class="mode${m===x[0]?' on':''}" data-a="mode2" data-v="${x[0]}"><span class="dvi">${ic(x[3],18)}</span><b>${x[1]}</b><span>${x[2]}</span></button>`).join('')}</div></div>`;
 return h+card})(second);
ACT.mode2=b=>{XS().mode2=b.dataset.v;save();toast('Saved');rerender()};

/* ---------- navigation and routes ---------- */
(()=>{const add=(after,item)=>{if(NAV2.some(n=>n[0]===item[0]))return;const i=NAV2.findIndex(n=>n[0]===after);NAV2.splice(i+1,0,item)};
 add('ideas',['missions','Missions','flag']);add('missions',['desktop','Desktop','monitor']);add('integrations',['activity','Activity','history']);
 ['missions','desktop','activity'].forEach(r=>{if(!APP_ROUTES.includes(r))APP_ROUTES.push(r)})})();
const PAGES16={missions:missionsPage,desktop:desktopPage,activity:activityPage};
render=(old=>function(){const r=location.hash.slice(1).split('?')[0]||'home';
 if(PAGES16[r]){if(!S||!S.user)guestInit();stopDemo&&stopDemo();S.assistants.forEach(a=>{ensureWS(a);ensureSMS&&ensureSMS(a);ensurePrefs&&ensurePrefs(a)});const sy=scrollY;document.getElementById('root').innerHTML=shell(r,PAGES16[r]());document.title=r[0].toUpperCase()+r.slice(1)+' · Orion';if(render.keep)scrollTo(0,sy);render.keep=false;return}
 if(r!=='desktop'){DPLAN=null}old()})(render);
FAQS.forEach(f=>{if(/ChatGPT or Claude/.test(f[0]))f[1]='Yes, if you want. Orion works fully on its own, with no sign-in. If you also use Claude or ChatGPT, you can connect them so they can add reminders, check your goals and save notes to Orion. Disconnect anytime.'});
{const h0=(window.__H0||'').slice(1).split('?')[0];if(h0&&APP_ROUTES.includes(h0)&&location.hash!==window.__H0&&(!S.user||location.hash==='#signin'))history.replaceState(null,'',window.__H0)}
render();
