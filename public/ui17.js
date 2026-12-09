/* ui17: the North Star. One orb component, one state machine, driven only by real events.
   The star is the intelligence; the orb is its presence.
   States: idle · listening · thinking · speaking · executing · approval · done · error  (+ duo when two Orions work together)
   Sources: chat pipeline (thinking/reply), speech output (speaking + loudness), microphone (listening + loudness),
   Desktop tasks (executing/approval), API failures (error), second-agent mode (duo). */

/* ---------- shared star geometry, defined once ---------- */
(()=>{if(document.getElementById('nx-sprite'))return;
 const pt=(L,s,rot,cls)=>`<g transform="rotate(${rot})"><path class="${cls}l" d="M0,${-L} L${-s},${-s} L0,0Z"/><path class="${cls}d" d="M0,${-L} L${s},${-s} L0,0Z"/></g>`;
 const g=`<svg id="nx-sprite" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true"><defs>
 <linearGradient id="nxL" x1=".5" y1="0" x2=".5" y2="1"><stop offset="0" style="stop-color:rgb(var(--o-tint));stop-opacity:.9"/><stop offset=".72" style="stop-color:#fff"/><stop offset="1" style="stop-color:#fff"/></linearGradient>
 <linearGradient id="nxD" x1=".5" y1="0" x2=".5" y2="1"><stop offset="0" style="stop-color:rgb(var(--o-mid));stop-opacity:.85"/><stop offset="1" style="stop-color:rgb(var(--o-tint))"/></linearGradient>
 <linearGradient id="nxSL" x1=".5" y1="0" x2=".5" y2="1"><stop offset="0" style="stop-color:rgb(var(--o-tint));stop-opacity:.55"/><stop offset="1" style="stop-color:#fff;stop-opacity:.9"/></linearGradient>
 <linearGradient id="nxSD" x1=".5" y1="0" x2=".5" y2="1"><stop offset="0" style="stop-color:rgb(var(--o-mid));stop-opacity:.45"/><stop offset="1" style="stop-color:rgb(var(--o-tint));stop-opacity:.85"/></linearGradient>
 </defs></svg>`;
 window.NX_STAR=`<g class="nx-diag">${[45,135,225,315].map(r=>pt(29,5.6,r,'s')).join('')}</g><g class="nx-card">${[0,90,180,270].map(r=>pt(47,8.4,r,'c')).join('')}</g>`;
 document.body.insertAdjacentHTML('afterbegin',g)})();

/* ---------- the component ---------- */
const NX_STATES=['idle','listening','thinking','speaking','executing','approval','done','error','calling'];
const NX_ALIAS={generating:'executing',working:'executing'};
mark=function(st='idle',z=28,live=false){st=NX_ALIAS[st]||st;const sm=z<40,tiny=z<24;
 return `<span class="nx s-${st}${live?' live':''}${sm?' sm':''}${tiny?' tiny':''}" style="--z:${z}px" aria-hidden="true"><i class="nx-au"></i><span class="nx-b"><i class="nx-hz"></i>${sm?'':'<i class="nx-ry"></i><i class="nx-fl"></i>'}<span class="nx-s"><i class="nx-c"></i><svg viewBox="-50 -50 100 100">${NX_STAR}</svg>${sm?'':'<i class="nx-p"></i><i class="nx-p"></i><i class="nx-p"></i><i class="nx-p"></i><i class="nx-p"></i>'}<span class="nx-du"><i></i><b></b><b></b></span></span></span><i class="nx-gl"></i><i class="nx-rm"></i></span>`};

/* ---------- state machine ---------- */
Object.assign(STL,{executing:'Working',approval:'Needs you',error:'Something went wrong',done:'Done',calling:'Calling',listening:'Listening',thinking:'Thinking',speaking:'Speaking',idle:'Ready'});
const ORB={st:'idle',t:null,lvl:0,tgt:0,raf:0,audio:0,
 duo(){try{const two=S&&S.assistants&&S.assistants.length>1,m=XS().mode2;return !!two&&(m==='collaborator'||m==='supervisor')&&['thinking','executing'].includes(this.st)}catch(e){return false}},
 counts(){try{const L=ONLINE()?(DSK?.tasks||ORB.remote||[]):XS().tasks;return{pend:L.filter(t=>t.status==='awaiting_approval').length,run:L.filter(t=>t.status==='running'||(t.status==='queued'&&t.target==='cloud')).length}}catch(e){return{pend:0,run:0}}},
 base(){if(CALL&&CALL.on)return CALL.state==='connected'?'listening':'calling';if(this.audio)return 'speaking';const c=this.counts();return c.pend?'approval':c.run?'executing':'idle'},
 set(st,ms){st=NX_ALIAS[st]||st;if(!NX_STATES.includes(st))st='idle';
  /* "speaking" only while sound is actually playing; a silent text reply is a brief "done" */
  if(st==='speaking'&&!this.audio&&!(window.speechSynthesis&&speechSynthesis.speaking))st='done';
  this.st=st;clearTimeout(this.t);
  const hold=st==='done'?1500:st==='error'?2600:ms;if(hold)this.t=setTimeout(()=>this.settle(),hold);
  this.apply()},
 settle(){this.set(this.base())},
 apply(){const duo=this.duo();document.querySelectorAll('.nx.live').forEach(e=>{for(const s of NX_STATES)e.classList.toggle('s-'+s,s===this.st);e.classList.toggle('duo',duo)});
  document.querySelectorAll('.jstate').forEach(e=>e.textContent=STL[this.st]||'');document.documentElement.dataset.orb=this.st},
 /* loudness 0..1 from real audio; smoothed so it feels organic, not mechanical */
 level(v){this.tgt=Math.max(0,Math.min(1,v));if(!this.raf)this.raf=requestAnimationFrame(()=>this.tick())},
 tick(){this.lvl+=(this.tgt-this.lvl)*(this.tgt>this.lvl?.45:.12);this.tgt*=.9;const v=this.lvl.toFixed(3);document.querySelectorAll('.nx.live').forEach(e=>e.style.setProperty('--lvl',v));this.raf=this.lvl>.004||this.tgt>.004?requestAnimationFrame(()=>this.tick()):0},
 notice(){document.querySelectorAll('.nx.live').forEach(e=>{e.classList.remove('ack');void e.offsetWidth;e.classList.add('ack')});setTimeout(()=>document.querySelectorAll('.nx.ack').forEach(e=>e.classList.remove('ack')),900)},
 fail(){this.set('error')}};
window.ORB=ORB;
setMark=function(st,ms){markSt=st;ORB.set(st,ms)};
orbFocus=function(){};heroCycle=function(){clearInterval(HERO_T)};

/* ---------- real signals ---------- */
/* speech synthesis: speaking while the voice actually plays; word boundaries drive the light */
if(window.speechSynthesis){const sp=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{try{const os=u.onstart,ob=u.onboundary,oe=u.onend,oer=u.onerror;
  u.onstart=e=>{ORB.audio++;ORB.set('speaking');ORB.level(.7);os&&os(e)};u.onboundary=e=>{ORB.level(.55+Math.random()*.4);ob&&ob(e)};
  const fin=e=>{ORB.audio=Math.max(0,ORB.audio-1);ORB.settle();};u.onend=e=>{fin();oe&&oe(e)};u.onerror=e=>{fin();oer&&oer(e)}}catch(e){}return sp(u)}}
/* audio elements (voice previews, recorded voices): measure real loudness */
let NX_AC=null;const NX_SRC=new WeakMap();
const nxAC=()=>NX_AC||(NX_AC=new (window.AudioContext||window.webkitAudioContext)());
function nxMeter(an,alive){const d=new Uint8Array(an.fftSize);const loop=()=>{if(!alive())return;an.getByteTimeDomainData(d);let s=0;for(let i=0;i<d.length;i+=4){const x=(d[i]-128)/128;s+=x*x}ORB.level(Math.min(1,Math.sqrt(s/(d.length/4))*4.2));requestAnimationFrame(loop)};loop()}
document.addEventListener('play',e=>{const el=e.target;if(!(el instanceof HTMLMediaElement))return;ORB.audio++;ORB.set('speaking');
 try{if(!NX_SRC.has(el)){const ac=nxAC(),src=ac.createMediaElementSource(el),an=ac.createAnalyser();an.fftSize=512;src.connect(an);an.connect(ac.destination);NX_SRC.set(el,an)}nxAC().resume();nxMeter(NX_SRC.get(el),()=>!el.paused&&!el.ended)}catch(x){}},true);
['pause','ended'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target instanceof HTMLMediaElement){ORB.audio=Math.max(0,ORB.audio-1);ORB.settle()}},true));
/* microphone: listening while it is open, light follows your voice */
if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){const gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
 navigator.mediaDevices.getUserMedia=async c=>{const s=await gum(c);try{if(c&&c.audio){const ac=nxAC(),an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(s).connect(an);ac.resume();
  const live=()=>s.getAudioTracks().some(t=>t.readyState==='live');if(ORB.st!=='speaking')ORB.set('listening');nxMeter(an,()=>{if(live())return true;ORB.settle();return false})}}catch(e){}return s}}
/* tasks online: refresh the approval / working state from the server, only while the tab is visible */
setInterval(()=>{if(document.hidden||!ONLINE())return;API('/api/tasks').then(t=>{const before=JSON.stringify(ORB.counts());ORB.remote=t;if(DSK)DSK.tasks=t;if(JSON.stringify(ORB.counts())!==before&&['idle','approval','executing'].includes(ORB.st))ORB.settle()}).catch(()=>{})},30000);

/* new work acknowledged with a soft glow */
['drun','mcreate','tappr'].forEach(k=>{const f=ACT[k];if(f)ACT[k]=async(...a)=>{ORB.notice();const r=await f(...a);ORB.settle();return r}});
['tdeny','tcancel','dstop','dresume'].forEach(k=>{const f=ACT[k];if(f)ACT[k]=async(...a)=>{const r=await f(...a);ORB.settle();return r}});

/* ---------- presence: lean toward the pointer, acknowledge touch ---------- */
(()=>{let raf=0,px=0,py=0;
 addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;
  document.querySelectorAll('.nx.live:not(.sm),.hmark .nx').forEach(o=>{const r=o.getBoundingClientRect();if(!r.width)return;const cx=r.left+r.width/2,cy=r.top+r.height/2,dx=px-cx,dy=py-cy,d=Math.hypot(dx,dy),reach=r.width*1.8,k=Math.max(0,1-d/reach);
   o.style.setProperty('--px',(dx/Math.max(d,1)*k*.05).toFixed(3));o.style.setProperty('--py',(dy/Math.max(d,1)*k*.05).toFixed(3));o.style.setProperty('--near',k.toFixed(2))})})},{passive:true});
 addEventListener('pointerdown',e=>{const o=e.target.closest&&e.target.closest('.nx');if(!o)return;o.classList.remove('ack');void o.offsetWidth;o.classList.add('ack');setTimeout(()=>o.classList.remove('ack'),900)},{passive:true})})();

/* ---------- efficiency: pause what is off screen or hidden; lighter effects on small devices ---------- */
const NX_IO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)),{rootMargin:'80px'}):null;
document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('orb-paused',document.hidden));
if((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3)document.documentElement.classList.add('orb-lite');
let NX_AGENT=null;
const nxMount=()=>{document.querySelectorAll('.nx:not([data-o])').forEach(o=>{o.dataset.o=1;NX_IO&&NX_IO.observe(o)});ORB.apply();
 const a=typeof A==='function'&&S&&S.user?A():null;if(a&&NX_AGENT&&NX_AGENT!==a.id){document.querySelectorAll('.nx.live').forEach(o=>{o.classList.remove('swap');void o.offsetWidth;o.classList.add('swap')})}if(a)NX_AGENT=a.id};
new MutationObserver(()=>{if(!nxMount.p){nxMount.p=1;requestAnimationFrame(()=>{nxMount.p=0;nxMount()})}}).observe(document.getElementById('root'),{childList:true,subtree:true});

/* ---------- personalization ---------- */
const ORB_PRESETS={polaris:['Polaris','Clear night blue'],aurora:['Aurora','Teal and sea glass'],nebula:['Nebula','Soft violet'],ember:['Ember','Warm gold'],lunar:['Lunar','Moonlit silver']};
const OP_KEY='orion.orb.v1';
const orbPrefs=()=>{try{return Object.assign({preset:'polaris',bright:1,motion:'balanced',ambient:true,reduced:'system'},JSON.parse(localStorage.getItem(OP_KEY)||'{}'))}catch(e){return{preset:'polaris',bright:1,motion:'balanced',ambient:true,reduced:'system'}}};
function applyOrbPrefs(){const p=orbPrefs(),h=document.documentElement;h.dataset.orbp=p.preset in ORB_PRESETS?p.preset:'polaris';h.style.setProperty('--o-bright',String(Math.min(1.3,Math.max(.6,+p.bright||1))));
 h.style.setProperty('--o-int',{calm:'.7',balanced:'1',lively:'1.35'}[p.motion]||'1');h.classList.toggle('orb-noamb',!p.ambient);
 h.classList.toggle('orb-rm',p.reduced==='on'||(p.reduced==='system'&&matchMedia('(prefers-reduced-motion: reduce)').matches))}
applyOrbPrefs();matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',applyOrbPrefs);
const saveOrb=ch=>{try{localStorage.setItem(OP_KEY,JSON.stringify(Object.assign(orbPrefs(),ch)))}catch(e){}applyOrbPrefs()};
function orbStudio(){const p=orbPrefs(),seg=(k,opts)=>`<span class="seg3">${opts.map(([v,l])=>`<button class="${String(p[k])===String(v)?'on':''}" data-a="orbset" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</span>`;
 return `<section class="card ps" id="ps-orb"><div class="ch"><h3><span class="ptile">${ic('sparkle',15)}</span>Your Orion</h3></div><p class="small" style="margin:-4px 0 14px">Make the North Star yours. It stays recognizable in every color. Saved on this device.</p>
 <div class="ostu"><div class="oprev">${mark('idle',112,true)}<span class="small jstate">${STL[ORB.st]}</span></div>
 <div class="opick">${Object.entries(ORB_PRESETS).map(([k,[n,d]])=>`<button class="opre${p.preset===k?' on':''}" data-a="orbset" data-k="preset" data-v="${k}" data-orbp="${k}"><span class="osw"></span><b>${n}</b><span class="small">${d}</span></button>`).join('')}</div></div>
 <div class="srow"><span><b>Brightness</b></span><input type="range" min=".6" max="1.3" step=".05" value="${p.bright}" data-orbr="bright" aria-label="Orb brightness"></div>
 <div class="srow"><span><b>Motion</b><span class="small">How much the light moves</span></span>${seg('motion',[['calm','Calm'],['balanced','Balanced'],['lively','Lively']])}</div>
 <div class="srow"><span><b>Ambient glow</b><span class="small">Soft light around the orb</span></span>${seg('ambient',[['true','On'],['false','Off']])}</div>
 <div class="srow"><span><b>Reduce motion</b><span class="small">Keeps the states, removes movement</span></span>${seg('reduced',[['system','Device'],['on','On'],['off','Off']])}</div></section>`}
ACT.orbset=b=>{let v=b.dataset.v;if(v==='true'||v==='false')v=v==='true';saveOrb({[b.dataset.k]:v});render.keep=true;render()};
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.orbr;if(k)saveOrb({[k]:+e.target.value})});

/* ---------- Intelligence: Orion's own brain, optional outside ones ---------- */
let BRAINS=null;
function brainCard(){const live=ONLINE();if(live&&BRAINS===null)API('/api/me').then(r=>{BRAINS={list:r.brains||[],prefer:(r.prefs||{}).provider||'orion',learn:(r.prefs||{}).learn!==false};rerender()}).catch(()=>{BRAINS={list:[],prefer:'orion'}});
 const pref=live?(BRAINS?.prefer||'orion'):(XS().brain||'orion'),L=live?(BRAINS?.list||[]):[{id:'orion',name:'Orion',ready:true,note:'Built in. Works with no account.'},{id:'claude',name:'Claude',ready:false,note:'Optional'},{id:'chatgpt',name:'ChatGPT',ready:false,note:'Optional'}];
 return `<section class="card ps" id="ps-brain"><div class="ch"><h3><span class="ptile">${ic('sparkle',15)}</span>Intelligence</h3></div><p class="small" style="margin:-4px 0 14px">Orion thinks with its own built-in models. You never need a Claude or ChatGPT account. If you pick one, Orion still keeps its own memory, history and tools, and only that request goes to the provider.</p>
 <div class="modes">${L.map(b=>`<button class="mode${pref===b.id?' on':''}" data-a="brain" data-v="${b.id}" ${!b.ready&&b.id!=='orion'?'disabled':''}><span class="dvi">${b.id==='orion'?mark('idle',22):ic('plug',18)}</span><b>${b.name}${b.id==='orion'?' <span class="pill ok" style="margin-left:4px">Default</span>':''}</b><span>${b.id==='orion'?(live&&!b.ready?'On-device engine in this browser':b.note):b.ready?'Available. Used only when you pick it.':'Not set up on this server'}</span></button>`).join('')}</div>
 ${live?'':'<p class="small" style="margin-top:10px">Preview: answers come from Orion\'s on-device engine in this browser.</p>'}</section>`}
ACT.brain=async b=>{const v=b.dataset.v;if(ONLINE()){try{await API('/api/prefs',{method:'PUT',body:{provider:v}});BRAINS.prefer=v}catch(e){toast(e.message)}}else XS().brain=v,save();toast(v==='orion'?'Orion will use its own brain':'Orion will ask '+(v==='claude'?'Claude':'ChatGPT')+' when you chat');render.keep=true;render()};

prefs=(old=>function(){let h=old();h=h.replace('<div class="pnav">','<div class="pnav"><button class="chip" data-a="psgo" data-v="orb">Your Orion</button><button class="chip" data-a="psgo" data-v="brain">Intelligence</button>');
 const i=h.indexOf('<section class="card ps"');return i<0?h+orbStudio()+brainCard():h.slice(0,i)+orbStudio()+brainCard()+h.slice(i)})(prefs);

/* ---------- Memory: how Orion learns, learned workflows, export ---------- */
memory=(old=>function(){const h=old(),x=XS(),wf=x.workflows||[],a=A(),learn=a.learn!==false;
 const card=`<div class="card mlearn"><div class="mlh">${mark('idle',44)}<div><h3>How Orion learns</h3><p class="small">Orion keeps what you share as memories you can read and change, looks them up when they matter, and reuses plans that worked. It never retrains an AI model on your data.</p></div>
 <span class="row" style="gap:8px;margin-left:auto;flex-wrap:nowrap"><button class="btn sm ${learn?'ghost':''}" data-a="learnt">${learn?'Pause learning':'Turn learning on'}</button><button class="btn sm ghost" data-a="mexport">${ic('download',14)} Export</button></span></div>
 <div class="mlk"><span><b>Memories</b>Facts and preferences you shared</span><span><b>Recall</b>The right ones, pulled in when relevant</span><span><b>Workflows</b>Plans that worked, reused next time</span><span><b>Feedback</b>Your ratings change what it prefers</span></div>
 ${wf.length?`<h4 style="margin:16px 0 6px">Learned workflows</h4>${wf.map(w=>`<div class="li"><span>${esc(w.name)}<span class="small" style="display:block">Used ${w.uses} time${w.uses===1?'':'s'} · ${w.ok} finished${w.rating?` · rated ${w.rating>0?'up':'down'}`:''}</span></span><button class="xs" data-a="wfdel" data-id="${w.id}">${ic('trash',12)}</button></div>`).join('')}`:'<p class="small" style="margin-top:12px">Finish a mission and Orion saves its plan here as a workflow for similar goals.</p>'}</div>`;
 const i=h.indexOf('<div class="grid">');return i<0?h+card:h.slice(0,i)+card+h.slice(i)})(memory);
Object.assign(ACT,{
 learnt:()=>{const a=A();a.learn=a.learn===false;save();if(ONLINE())API('/api/prefs',{method:'PUT',body:{learn:a.learn!==false}}).catch(()=>{});toast(a.learn===false?'Learning paused. Nothing new will be saved.':'Learning is on');render.keep=true;render()},
 mexport:async()=>{let data;if(ONLINE()){try{data=await fetch((ORION_API||'')+'/api/memory/export',{credentials:'include'}).then(r=>r.json())}catch(e){toast("Couldn't export right now");return}}
  else{const a=A();data={exportedAt:new Date().toISOString(),note:'Everything Orion keeps about you in this browser. Orion does not train models on this data.',assistant:a.name,memories:a.memory,instructions:a.instr,goals:a.goals,reminders:a.reminders,missions:XS().missions,workflows:XS().workflows||[],activity:XS().activity,chat:a.chat}}
  const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='orion-export.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('Export downloaded')},
 wfdel:b=>{const x=XS();x.workflows=(x.workflows||[]).filter(w=>w.id!==b.dataset.id);save();render.keep=true;render()}});

/* local workflow learning, same rules as the server: finished missions become workflows, failures and down-ratings retire them */
const kw=t=>[...new Set(String(t).toLowerCase().match(/[a-z0-9]{3,}/g)||[])].filter(w=>!/^(the|and|for|with|help|my|me|in|to|a|an|of|on|this|that|your|days?|weeks?|months?)$/.test(w));
function findWF(obj){const ws=kw(obj);let best=null,bs=0;for(const w of XS().workflows||[]){const ov=ws.filter(x=>w.kw.includes(x)).length/Math.max(3,Math.min(ws.length,w.kw.length)),q=(w.ok+1)/(w.ok+w.fail+2)+w.rating*.15;if(ov>=.5&&q>=.45&&ov*q>bs){best=w;bs=ov*q}}return best}
ACT.mcreate=(old=>async(...args)=>{const v=(document.getElementById('mobj')?.value||'').trim();if(!ONLINE()&&v.length>=6){const w=findWF(v);if(w){const m={id:'mi'+Date.now(),objective:v,status:'active',planner:'learned',wf:w.id,at:Date.now(),plan:w.plan.map(g=>({title:g.title,steps:g.steps.map(s=>({id:'s'+Date.now()+Math.random().toString(36).slice(2,6),title:s.title,done:false}))}))};m.steps=m.plan.flatMap(g=>g.steps);XS().missions.unshift(m);w.uses++;MSEL=m.id;xlog('mission','Started from a learned workflow: '+v);save();ORB.notice();toast('Planned from a workflow that worked before');rerender();return}}return old(...args)})(ACT.mcreate);
ACT.mstep=(old=>async b=>{await old(b);if(ONLINE())return;const m=XS().missions.find(x=>x.id===b.dataset.m);if(m&&m.status==='done'&&!m.learned){m.learned=1;const x=XS();x.workflows=x.workflows||[];if(m.wf){const w=x.workflows.find(w=>w.id===m.wf);if(w)w.ok++}else if(A().learn!==false)x.workflows.unshift({id:'w'+Date.now(),name:m.objective,kw:kw(m.objective),plan:m.plan.map(g=>({title:g.title,steps:g.steps.map(s=>({title:s.title}))})),uses:0,ok:1,fail:0,rating:0});save();ORB.set('done');rerender()}})(ACT.mstep);
ACT.mstat=(old=>async b=>{await old(b);if(ONLINE()||b.dataset.v!=='cancelled')return;const m=XS().missions.find(x=>x.id===b.dataset.id),w=m&&m.wf&&(XS().workflows||[]).find(w=>w.id===m.wf);if(w){w.fail++;save()}})(ACT.mstat);
ACT.mrate=async b=>{const r=+b.dataset.v,id=b.dataset.id;if(ONLINE()){await API('/api/feedback',{method:'POST',body:{kind:'mission',id,rating:r}}).catch(()=>{})}else{const m=XS().missions.find(x=>x.id===id);if(m){m.rated=r;const w=m.wf&&(XS().workflows||[]).find(w=>w.id===m.wf);if(w)w.rating=Math.max(-3,Math.min(3,w.rating+r));save()}}toast(r>0?'Thanks. Orion will lean on plans like this.':'Got it. Orion will rely on this plan less.');rerender()};
missionDetail=(old=>function(m,live){const h=old(m,live);return h+`<div class="mrate"><span class="small">Was this plan useful?</span><button class="xs${m.rated===1?' on':''}" data-a="mrate" data-id="${m.id}" data-v="1" aria-label="Useful">${ic('thumb',13)}</button><button class="xs${m.rated===-1?' on':''}" data-a="mrate" data-id="${m.id}" data-v="-1" aria-label="Not useful">${ic('thumbd',13)}</button>${m.planner==='learned'?'<span class="pill blue">From a learned workflow</span>':''}</div>`})(missionDetail);
Object.assign(ICP,{thumb:'M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.3 20H7',thumbd:'M7 13V4H4v9zM7 13l4 8a2 2 0 0 0 2-2v-4h5.5a2 2 0 0 0 2-2.3l-1.2-7A2 2 0 0 0 17.3 4H7',download:'M12 4v11M7 10l5 5 5-5M5 20h14'});

/* ---------- landing: the North Star, explained by trying it ---------- */
const NX_DEMO=[['idle','Ready','Quiet light. Awake, not asking for attention.'],['listening','Listening','Leans in. The light follows your voice.'],['thinking','Thinking','Light gathers toward the center.'],['speaking','Speaking','Pulses with the words, never a sound wave.'],['executing','Working','Streams of light while it does the task.'],['approval','Needs you','A calm amber glow when it is waiting for your OK.'],['done','Done','A brief bloom, then back to rest.']];
let NXD=0;
landing=(old=>function(){const h=old();const sec=`<section class="band nxsec" id="northstar"><div class="wrap"><div class="nxg"><div class="nxstage">${mark(NX_DEMO[NXD][0],200)}<span class="nxlab">Preview: ${NX_DEMO[NXD][1]}</span></div>
 <div><span class="eyebrow">The North Star</span><h2>Read Orion at a glance.</h2><p class="sub">The star is Orion's mind. The light around it shows what it's doing, so you rarely need to read a status. Tap a state to see it.</p>
 <div class="nxst">${NX_DEMO.map(([k,l,d],i)=>`<button class="${i===NXD?'on':''}" data-a="nxdemo" data-i="${i}"><b>${l}</b><span>${d}</span></button>`).join('')}<button class="${NXD===7?'on':''}" data-a="nxdemo" data-i="7"><b>Together</b><span>Two lights inside one orb when your two Orions team up.</span></button></div></div></div></div></section>`;
 const w=h.indexOf('id="workspace"'),at=w>0?h.lastIndexOf('<section',w):-1;let out=at>0?h.slice(0,at)+sec+h.slice(at):h+sec;
 let n=0;return out.replace(/<section class="band( alt)?( nxsec)?"/g,(_,x,y)=>`<section class="band${n++%2?'':' alt'}${y||''}"`)})(landing);
ACT.nxdemo=b=>{NXD=+b.dataset.i;const st=document.querySelector('.nxstage .nx');if(st){const want=NXD===7?'thinking':NX_DEMO[NXD][0];for(const s of NX_STATES)st.classList.toggle('s-'+s,s===want);st.classList.toggle('duo',NXD===7);st.classList.remove('ack');void st.offsetWidth;st.classList.add('ack');
 if(NXD===5||NXD===1||NXD===3){let n=0;clearInterval(ACT.nxdemo.t);if(NXD!==5)ACT.nxdemo.t=setInterval(()=>{st.style.setProperty('--lvl',(.25+.6*Math.abs(Math.sin(n++*.9+Math.sin(n*.37)))).toFixed(2));if(n>400)clearInterval(ACT.nxdemo.t)},110)}else{clearInterval(ACT.nxdemo.t);st.style.setProperty('--lvl','0')}}
 document.querySelectorAll('.nxst button').forEach((x,i)=>x.classList.toggle('on',i===NXD));const l=document.querySelector('.nxlab');if(l)l.textContent='Preview: '+(NXD===7?'Together':NX_DEMO[NXD][1])};

/* ---------- second agent: switching agents and the collaboration light ---------- */
ACT.mode2=(old=>b=>{old(b);ORB.notice()})(ACT.mode2);
render=(old=>function(){old();nxMount()})(render);
render.keep=true;render();
