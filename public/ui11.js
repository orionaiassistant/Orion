/* ui11: Orion brand orb (belt of three lights), calmer hero, smoother bars, Japan fund motion, feature suggestions, support, and the Admin Control Center preview.
   Preview note: there is no server in this build. Ideas, tickets, settings and the audit log live in this browser (localStorage key orion.ops.v1).
   No credentials are stored or checked here. The server package handles real admin sign-in. */

/* ---------- ops store (separate from the customer demo state) ---------- */
const OPSK='orion.ops.v1';
let OPS=(()=>{try{return JSON.parse(localStorage.getItem(OPSK))}catch(e){return null}})()||{};
OPS=Object.assign({ideas:[],tickets:[],myIdeas:[],myVotes:[],myTickets:[],audit:[],logins:[],errs:[],lastPost:0,
 content:{announce:{on:false,text:''},maint:{on:false,text:''},heroSub:'',faqs:null,roadmapNote:''},
 ai:{providers:[{id:'openai',name:'OpenAI',on:true},{id:'anthropic',name:'Anthropic',on:true},{id:'google',name:'Google',on:false}],models:[],def:'',backup:'',routes:{Chat:'',Research:'',Calls:'',Texts:''},limits:{perUserDaily:200,monthlyBudget:500,maxCostPerUser:2}},
 users:{suspended:[],deletion:[]},sessionMin:30},OPS);
const opsSave=()=>{try{localStorage.setItem(OPSK,JSON.stringify(OPS))}catch(e){}};
const rid=p=>p+'-'+Array.from(crypto.getRandomValues(new Uint8Array(4))).map(x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('')+Math.floor(Math.random()*90+10);
const audit=(act,det='')=>{OPS.audit.unshift({at:Date.now(),act,det,who:'Preview admin'});OPS.audit=OPS.audit.slice(0,300);opsSave()};
addEventListener('error',e=>{OPS.errs.unshift({at:Date.now(),m:String(e.message||'Error').slice(0,200),src:(e.filename||'').split('/').pop()+':'+(e.lineno||'')});OPS.errs=OPS.errs.slice(0,50);opsSave()});
if(OPS.content.faqs)FAQS.splice(0,FAQS.length,...OPS.content.faqs);

/* ---------- orb: Orion's belt ---------- */
/* three lights sit in a gently tilted row, like the belt of Orion. Idle: they drift and breathe in turn.
   Listening: the row leans toward you. Thinking: the row turns slowly. Speaking: they pulse left to right. */
/* orb motion moved to ui12 (compass star) */

/* ---------- hero: no status chip, the orb speaks for itself ---------- */
heroCycle=function(){clearInterval(HERO_T);const ks=Object.keys(ORBK);HERO_T=setInterval(()=>{const o=document.querySelector('.lhero .hmark .jm');if(!o){clearInterval(HERO_T);return}const k=ks[HERO_I++%ks.length];[...o.classList].filter(c=>c.startsWith('f-')).forEach(c=>o.classList.remove(c));o.classList.add('f-'+k)},3200)};

/* ---------- landing additions ---------- */
landing=(old=>function(){let h=old();
 h=h.replace(/<span class="orbst"[\s\S]*?<\/span><\/span>/,'');
 if(OPS.content.heroSub)h=h.replace(/(<h1>[\s\S]*?<\/h1><p class="sub">)[\s\S]*?(<\/p>)/,`$1${esc(OPS.content.heroSub)}$2`);
 if(OPS.content.announce.on&&OPS.content.announce.text)h=`<div class="annbar">${ic('sparkle',14)}<span>${esc(OPS.content.announce.text)}</span></div>`+h;
 if(OPS.content.maint.on&&OPS.content.maint.text)h=`<div class="annbar warn">${ic('clock',14)}<span>${esc(OPS.content.maint.text)}</span></div>`+h;
 /* goal tile: Japan fund that grows */
 h=h.replace(/<div class="pgoal">[\s\S]*?<\/div><\/div>/,`<div class="pgoal"><div class="pgr"><svg viewBox="0 0 80 80"><defs><linearGradient id="pgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ee0ff"/><stop offset="1" stop-color="#5fe3a1"/></linearGradient></defs><circle cx="40" cy="40" r="32" class="g0"/><circle cx="40" cy="40" r="32" class="g2"/></svg><b class="pgv2">0%</b></div><div class="pgm"><span class="pga">$0</span><span class="pgt">of $2,000 · Japan trip fund</span><span class="pgs">On pace for April</span></div><span class="pgadd"></span></div>`);
 /* bars: brand colors, today highlighted, average line */
 h=h.replace(/<div class="pbars">[\s\S]*?<\/div><span class="small pbl">[^<]*<\/span>/,`<div class="pbars2"><i class="avg"><em>avg $64</em></i>${[42,68,55,80,74,47,60].map((v,i)=>`<div class="bc${i===4?' today':''}" style="--h:${v}%"><b>$${Math.round(v*1.05)}</b><i></i><span>${'MTWTFSS'[i]}</span></div>`).join('')}</div><span class="small pbl">Daily spending · updates as you log purchases</span>`);
 h=h.replace('<a href="#faq">FAQ</a>','<a href="#faq">FAQ</a> · <a href="#ideas">Suggest a feature</a>');
 h=h.replace('<a class="tl" href="#pricing">Pricing</a>','<a class="tl" href="#pricing">Pricing</a><a class="tl" href="#ideas">Ideas</a>');
 const idea=`<section class="band" id="shape"><div class="wrap center"><div class="rv"><span class="eyebrow">Built with you</span><h2>Help shape what Orion does next.</h2><p class="sub">Suggest a feature, vote on ideas from the community, and get notified when yours ships.</p></div><div class="row rv" style="justify-content:center;gap:14px;margin-top:26px"><a class="btn lg" href="#ideas">Suggest a feature</a><a class="btn lg ghost" href="#ideas" data-a="ideatab" data-v="vote">See community ideas</a></div></div></section>`;
 h=h.replace('<section class="band final">',idea+'<section class="band final">');
 let n=0;h=h.replace(/<section class="band( alt)?"/g,()=>`<section class="band${n++%2?'':' alt'}"`);
 return h})(landing);

/* motion: Japan fund deposits and smooth bars */
let SHOW_T=null;
function showcaseMotion(){clearInterval(SHOW_T);const sec=document.getElementById('power');if(!sec)return;
 const g=sec.querySelector('.pgoal .g2'),gv=sec.querySelector('.pgv2'),ga=sec.querySelector('.pga'),gs=sec.querySelector('.pgs'),gadd=sec.querySelector('.pgadd'),C=2*Math.PI*32,T=2000;let cur=1040,shown=0;
 if(g){g.style.strokeDasharray=C;g.style.strokeDashoffset=C}
 const count=(from,to,ms)=>{const t0=performance.now();const f=now=>{const k=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-k,3),v=from+(to-from)*e;ga.textContent='$'+Math.round(v).toLocaleString();gv.textContent=Math.round(v/T*100)+'%';if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
 const setRing=v=>{if(g)g.style.strokeDashoffset=C*(1-v/T)};
 const deposit=()=>{if(!g)return;const add=[50,75,40,120,60][Math.floor(Math.random()*5)];
  if(cur+add>T*.94){count(cur,T*.94,600);cur=1040;setTimeout(()=>{setRing(cur);count(T*.94,cur,1400);gs.textContent='Starting a new month';},900);return}
  gadd.textContent='+$'+add+' saved';gadd.classList.remove('pop');void gadd.offsetWidth;gadd.classList.add('pop');const from=cur;cur+=add;setRing(cur);count(from,cur,1400);
  const pace=cur/T;gs.textContent=pace>.7?'Ahead of pace':pace>.55?'On pace for April':'A little behind, $40 a week catches up'};
 const io=new IntersectionObserver(es=>{if(es[0].isIntersecting&&!shown){shown=1;setRing(cur);count(0,cur,1600)}},{threshold:.2});const tile=sec.querySelector('.t-goal');if(tile)io.observe(tile);
 const bars=[...sec.querySelectorAll('.pbars2 .bc')],base=[42,68,55,80,74,47,60];let tk=0;
 SHOW_T=setInterval(()=>{if(!document.getElementById('power')){clearInterval(SHOW_T);return}tk++;
  if(shown&&tk%4===0)deposit();
  bars.forEach((b,i)=>{const v=Math.max(18,Math.min(96,base[i]+9*Math.sin(tk*.45+i*.9)));b.style.setProperty('--h',v.toFixed(1)+'%');b.querySelector('b').textContent='$'+Math.round(v*1.05)});
  const avg=bars.reduce((s,b)=>s+parseFloat(b.style.getPropertyValue('--h')),0)/bars.length;const al=sec.querySelector('.pbars2 .avg');if(al){al.style.bottom=`calc(22px + (100% - 22px) * ${avg/100})`;al.querySelector('em').textContent='avg $'+Math.round(avg*1.05)}},1500)}
/* retire the older jittery bar loop */
pwStart=(old=>function(){old();const sec=document.getElementById('power');if(sec)sec.querySelectorAll('.pbars i').forEach(i=>i.remove())})(pwStart);

/* ---------- in-app goal progress animates for real ---------- */
const GANIM={};
brain=(old=>function(a,t,via){const before={};(a.goals||[]).forEach(g=>before[g.id||g.title]=goalPace(g).pct);const r=old(a,t,via);
 try{let changed=false;(a.goals||[]).forEach(g=>{const k=g.id||g.title,p0=before[k];if(p0!==undefined){const p1=goalPace(g).pct;if(Math.abs(p1-p0)>1e-6){GANIM[k]={from:p0,to:p1,add:fmtU(Math.abs((p1-p0)*g.target),g.unit),up:p1>p0};changed=true}}});
  if(changed&&!r.pid){const ws=ensureWS(a);let p=ws.panels.find(x=>x.type==='goals');if(p)toFront(a,p);else p=addPanel(a,'goals',via);r.pid=p.id;r.opts=r.opts||['How am I doing on my goals?','Remind me every Sunday to save']}}catch(e){}return r})(brain);
REG.goals.render=(old=>function(a,p){let h=old(a,p);(a.goals||[]).forEach((g,i)=>{const k=g.id||g.title,an=GANIM[k];if(!an)return;
 h=h.replace(`<span>${esc(g.title)}</span></div>`,`<span>${esc(g.title)}</span><em class="gadd${an.up?'':' dn'}">${an.up?'+':'−'}${an.add}</em></div>`).replace(new RegExp(`<div class="ring">((?:(?!<div class="ring">)[\\s\\S])*?<span>${esc(g.title).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}</span>)`),`<div class="ring" data-gk="${esc(k)}">$1`)});return h})(REG.goals.render);
rWork=(old=>function(...x){old(...x);setTimeout(()=>{document.querySelectorAll('.ring[data-gk]').forEach(r=>{const an=GANIM[r.dataset.gk];if(!an)return;delete GANIM[r.dataset.gk];const rp=r.querySelector('.rp'),b=r.querySelector('b'),C=2*Math.PI*34;
  rp.style.animation='none';rp.style.transition='none';rp.style.strokeDashoffset=C*(1-an.from);void rp.getBoundingClientRect();rp.style.transition='stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)';rp.style.strokeDashoffset=C*(1-an.to);
  const t0=performance.now();const f=now=>{const k=Math.min(1,(now-t0)/1400),e=1-Math.pow(1-k,3);b.textContent=Math.round((an.from+(an.to-an.from)*e)*100)+'%';if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);r.classList.add('bump')})},60)})(rWork);

/* ---------- feature suggestions + support (customer side) ---------- */
const ICATS=['New Features','AI Intelligence','Voice and Calling','Orb and Visual Design','Memory and Personalization','Integrations','Bug Reports','Other'];
const ISTAT={New:'',Approved:'blue',Rejected:'warn',Archived:'',Planned:'blue','In Development':'blue',Testing:'warn',Released:'ok'};
const PUBLIC=['Approved','Planned','In Development','Testing','Released'];
let ITAB='suggest',IFILT={cat:'',sort:'top'};
function ideasPage(){const tabs=[['suggest','Suggest a feature','sparkle'],['road','Roadmap','flow'],['mine','Your submissions','list'],['help','Get help','msg']];
 const head=PH('Help shape Orion','Share ideas with the Orion team and see what\'s coming next.')+`<div class="itabs" role="tablist">${tabs.map(t=>`<button class="${ITAB===t[0]?'on':''}" data-a="ideatab" data-v="${t[0]}" role="tab">${ic(t[2],15)} ${t[1]}</button>`).join('')}</div>`;
 let body='';
 if(ITAB==='suggest')body=`<div class="grid"><div class="card c7"><h3>Suggest a feature</h3><p class="small" style="margin:-2px 0 14px">Every idea gets a reference number so you can follow it.</p>
  <div class="fld"><label for="i_cat">Category</label><select id="i_cat">${ICATS.map(c=>`<option>${c}</option>`).join('')}</select></div>
  <div class="fld"><label for="i_t">Your idea, in a sentence</label><input id="i_t" maxlength="120" placeholder="e.g. Let Orion read my emails out loud on a call"></div>
  <div class="fld"><label for="i_b">Details (optional)</label><textarea id="i_b" rows="4" maxlength="2000" placeholder="What would it help you do? When would you use it?"></textarea></div>
  <div class="fld"><label for="i_e">Email for updates (optional)</label><input id="i_e" type="email" maxlength="160" placeholder="We'll only use it to tell you when it ships"></div>
  <div class="hp" aria-hidden="true"><label>Leave this empty<input id="i_hp" tabindex="-1" autocomplete="off"></label></div>
  <button class="btn" data-a="ideapost">${ic('send',15)} Submit idea</button><p class="small" id="i_msg" style="margin-top:10px"></p></div>
  <div class="card c5"><h3>What happens next</h3><div class="rq">${['You get a reference number right away','The Orion team reads every idea','Ideas the team picks move onto the roadmap','You can follow its status under Your submissions','If you left an email, you hear when it ships'].map((x,i)=>`<div class="rstep"><span>${i+1}</span>${x}</div>`).join('')}</div></div></div>`;
 if(ITAB==='road'){const col=s=>{const L=OPS.ideas.filter(x=>x.status===s);return `<div class="rcol"><h4>${s}<span>${L.length}</span></h4>${L.length?L.map(x=>`<div class="rcard"><b>${esc(x.title)}</b><span class="small">${esc(x.cat)}</span></div>`).join(''):'<div class="small" style="padding:10px 2px">Nothing here yet</div>'}</div>`};
  body=`${OPS.content.roadmapNote?`<div class="card" style="margin-bottom:14px"><p style="margin:0">${esc(OPS.content.roadmapNote)}</p></div>`:''}<div class="road">${['Planned','In Development','Testing','Released'].map(col).join('')}</div>`}
 if(ITAB==='mine'){const L=OPS.ideas.filter(x=>OPS.myIdeas.includes(x.id)),T=OPS.tickets.filter(x=>OPS.myTickets.includes(x.id));
  body=`<div class="grid"><div class="card c6"><h3>Your ideas</h3>${L.length?L.map(x=>`<div class="li"><span><b style="font-weight:600">${esc(x.title)}</b><span class="small" style="display:block">${x.id} · ${fmtD(x.at)}${x.notified?' · You were notified it shipped':''}</span></span><span class="pill ${ISTAT[x.status]}">${x.status==='New'?'In review':x.status}</span></div>`).join(''):'<div class="empty">Ideas you submit from this browser show up here.</div>'}</div>
  <div class="card c6"><h3>Your support requests</h3>${T.length?T.map(x=>`<div class="li"><span><b style="font-weight:600">${esc(x.subj)}</b><span class="small" style="display:block">${x.id} · ${fmtD(x.at)}</span></span><span class="pill ${x.status==='Resolved'?'ok':x.status==='Closed'?'':'blue'}">${x.status}</span></div>`).join(''):'<div class="empty">Requests you send from this browser show up here.</div>'}</div></div>`}
 if(ITAB==='help')body=`<div class="grid"><div class="card c7"><h3>Get help</h3><div class="fld"><label for="s_type">What's it about?</label><select id="s_type">${['Bug report','Account problem','Billing question','Something else'].map(c=>`<option>${c}</option>`).join('')}</select></div>
  <div class="fld"><label for="s_subj">Subject</label><input id="s_subj" maxlength="120"></div><div class="fld"><label for="s_body">Tell us what happened</label><textarea id="s_body" rows="5" maxlength="4000"></textarea></div>
  <div class="fld"><label for="s_e">Email so we can reply</label><input id="s_e" type="email" maxlength="160"></div><div class="hp" aria-hidden="true"><label>Leave this empty<input id="s_hp" tabindex="-1" autocomplete="off"></label></div>
  <button class="btn" data-a="ticketpost">${ic('send',15)} Send</button><p class="small" id="s_msg" style="margin-top:10px"></p></div>
  <div class="card c5"><h3>Common answers</h3>${FAQS.slice(0,4).map(f=>`<details class="kf"><summary><b>${esc(f[0])}</b>${ic('down',14)}</summary><p>${esc(f[1])}</p></details>`).join('')}</div></div>`;
 return head+body+`<p class="small" style="margin-top:16px">Preview: ideas and requests are saved in this browser. On the live service they go to the Orion team's inbox.</p>`}
const okEmail=e=>!e||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
Object.assign(ACT,{
 ideatab:b=>{ITAB=b.dataset.v;if(location.hash!=='#ideas')location.hash='ideas';else rerender()},
 ifsort:b=>{IFILT.sort=b.dataset.v;rerender()},
 ideapost:()=>{const v=id=>document.getElementById(id).value.trim(),m=document.getElementById('i_msg'),t=v('i_t'),e=v('i_e');
  if(v('i_hp')){m.textContent='Thanks!';return}
  if(t.length<8){m.textContent='Add a few more words so we understand the idea.';return}
  if(!okEmail(e)){m.textContent='That email doesn\'t look right.';return}
  if(Date.now()-OPS.lastPost<20000){m.textContent='Please wait a few seconds before sending another.';return}
  const dup=OPS.ideas.find(x=>x.title.toLowerCase()===t.toLowerCase());if(dup){m.innerHTML=`That idea is already in, as ${dup.id}. ${PUBLIC.includes(dup.status)?'You can follow it on the Roadmap.':''}`;return}
  const x={id:rid('ORN'),cat:v('i_cat'),title:t,body:v('i_b'),email:e,at:Date.now(),votes:1,status:'New',featured:false,notes:[],notified:false};
  OPS.ideas.unshift(x);OPS.myIdeas.push(x.id);OPS.myVotes.push(x.id);OPS.lastPost=Date.now();opsSave();
  m.innerHTML=`<b style="color:var(--ink)">Thanks! Your reference is ${x.id}.</b> You can follow it under Your submissions.`;['i_t','i_b'].forEach(id=>document.getElementById(id).value='');toast('Idea submitted · '+x.id)},
 ivote:b=>{const x=OPS.ideas.find(i=>i.id===b.dataset.id);if(!x)return;const on=OPS.myVotes.includes(x.id);if(on){OPS.myVotes=OPS.myVotes.filter(i=>i!==x.id);x.votes=0}else{OPS.myVotes.push(x.id);x.votes++}opsSave();rerender()},
 ticketpost:()=>{const v=id=>document.getElementById(id).value.trim(),m=document.getElementById('s_msg');if(v('s_hp')){m.textContent='Sent.';return}
  if(v('s_subj').length<4||v('s_body').length<10){m.textContent='Add a subject and a few details.';return}if(!v('s_e')||!okEmail(v('s_e'))){m.textContent='Add an email so we can reply.';return}
  if(Date.now()-OPS.lastPost<20000){m.textContent='Please wait a few seconds before sending another.';return}
  const x={id:rid('SUP'),type:v('s_type'),subj:v('s_subj'),body:v('s_body'),email:v('s_e'),at:Date.now(),status:'Open',notes:[]};OPS.tickets.unshift(x);OPS.myTickets.push(x.id);OPS.lastPost=Date.now();opsSave();
  m.innerHTML=`<b style="color:var(--ink)">Got it. Your request number is ${x.id}.</b>`;['s_subj','s_body'].forEach(id=>document.getElementById(id).value='');toast('Request sent · '+x.id)}});
INP.ifcat=b=>{IFILT.cat=b.value;rerender()};

/* ---------- Admin Control Center ---------- */
let ADM_TAB='dash',ADM_Q='',ADM_F={st:'',cat:''},ADM_SEL=null;
const admOn=()=>{try{const s=JSON.parse(sessionStorage.getItem('orion.adm'));return s&&Date.now()-s.last<OPS.sessionMin*60000}catch(e){return false}};
const admTouch=()=>{try{const s=JSON.parse(sessionStorage.getItem('orion.adm'))||{};s.last=Date.now();sessionStorage.setItem('orion.adm',JSON.stringify(s))}catch(e){}};
const ATABS=[['dash','Dashboard','grid'],['users','Users','users'],['ai','AI models','spark'],['agents','Agents','user'],['subs','Subscriptions','target'],['ideas','Suggestions','sparkle'],['phone','Phone and calls','phone'],['analytics','Analytics','chart'],['support','Support','msg'],['content','Website content','note'],['health','System health','shield'],['security','Security','lock']];
const kpi=(l,v,s='')=>`<div class="akpi"><span>${l}</span><b>${v}</b>${s?`<em>${s}</em>`:''}</div>`;
const live=t=>`<div class="aempty">${ic('plug',18)}<span>${t}</span></div>`;
function admData(){let mins=0,calls=0,msgs=0,fails=0;const today=sod(Date.now());let act=false;
 S&&S.assistants&&S.assistants.forEach(a=>{(a.calls||[]).forEach(c=>{calls++;mins+=c.mins||0;if(/fail|missed/i.test(c.status||''))fails++});msgs+=(a.chat||[]).length;if((a.chat||[]).some(m=>m.at>=today))act=true});
 const ad=(S&&S.admin)||{costMin:.13,costMsg:.002,price:5},subA=!!(S&&S.sub&&S.sub.active);
 return{users:S&&S.user?1:0,act,assist:S&&S.assistants?S.assistants.length:0,mins,calls,msgs,fails,aiCost:msgs*ad.costMsg,phCost:mins*ad.costMin,subA,mrr:subA?ad.price:0,canc:S&&S.sub&&S.sub.ended?1:0,ad}}
function admGate(){return `<div class="agate"><div class="agc">${mark('idle',64)}<h1>Orion Admin</h1><p class="mute">Sign in with your administrator account.</p>
 <div class="fld"><label for="ag_e">Email</label><input id="ag_e" type="email" autocomplete="username"></div><div class="fld"><label for="ag_p">Password</label><input id="ag_p" type="password" autocomplete="current-password"></div>
 <button class="btn" style="width:100%" data-a="agsign">Sign in</button><button class="link" style="margin-top:12px" data-a="agforgot">Forgot password?</button>
 <p class="small" id="ag_msg" style="margin-top:12px"></p>
 <div class="agnote"><b>This is a preview with no server.</b> Admin sign-in, password reset and MFA run on the Orion server. Nothing you type here is checked or saved. <button class="link" data-a="agpreview">Open the admin preview with this browser's data</button></div></div></div>`}
function admTab(){const d=admData(),t=ADM_TAB;
 if(t==='dash')return `<div class="akpis">${kpi('Registered users',d.users,'this browser')}${kpi('Active today',d.act?1:0)}${kpi('Active this month',d.users)}${kpi('Second-agent subscriptions',d.subA?1:0)}${kpi('Monthly recurring revenue',money(d.mrr))}${kpi('Cancellations',d.canc)}${kpi('AI messages',num(d.msgs),'est. '+money(d.aiCost))}${kpi('Call minutes',num(d.mins),'est. '+money(d.phCost))}</div>
  <div class="grid" style="margin-top:14px"><div class="card c7"><h3>Recent activity</h3>${OPS.audit.slice(0,6).map(x=>`<div class="li"><span>${esc(x.act)}<span class="small" style="display:block">${esc(x.det)}</span></span><span class="small">${fmtD(x.at)}</span></div>`).join('')||'<div class="empty">Admin actions you take show up here.</div>'}</div>
  <div class="card c5"><h3>Platform health</h3>${healthRows().slice(0,5).map(r=>`<div class="hrow"><i class="hdot ${r[1]}"></i><span>${r[0]}</span><b>${r[2]}</b></div>`).join('')}<button class="link" data-a="admtab" data-v="health" style="margin-top:8px">All checks</button></div>
  <div class="card c6"><h3>New suggestions</h3>${OPS.ideas.filter(x=>x.status==='New').slice(0,4).map(x=>`<div class="li"><span>${esc(x.title)}<span class="small" style="display:block">${x.id} · ${esc(x.cat)}</span></span><button class="btn sm soft" data-a="admidea" data-id="${x.id}">Review</button></div>`).join('')||'<div class="empty">No new suggestions.</div>'}</div>
  <div class="card c6"><h3>Open support requests</h3>${OPS.tickets.filter(x=>x.status==='Open').slice(0,4).map(x=>`<div class="li"><span>${esc(x.subj)}<span class="small" style="display:block">${x.id} · ${esc(x.type)}</span></span><button class="btn sm soft" data-a="admtk" data-id="${x.id}">Open</button></div>`).join('')||'<div class="empty">No open requests.</div>'}</div></div>`;
 if(t==='users'){const u=S&&S.user;const id='this-browser',sus=OPS.users.suspended.includes(id),del=OPS.users.deletion.includes(id);
  return `<div class="card"><div class="ifil"><input placeholder="Search by name or email" value="${esc(ADM_Q)}" data-a="admq" aria-label="Search users"></div>
  ${u&&(!ADM_Q||(u.name+' '+(u.email||'')).toLowerCase().includes(ADM_Q.toLowerCase()))?`<div class="scroll"><table class="stack"><thead><tr><th>User</th><th>Joined</th><th>Plan</th><th>Assistants</th><th>Usage</th><th>Status</th><th></th></tr></thead><tbody><tr><td><b>${esc(u.name||'Guest')}</b><span class="small" style="display:block">${u.email?esc(u.email.replace(/^(.).*(@.*)$/,'$1•••$2')):'No email (guest)'}</span></td><td>${S.assistants[0]?.created?fmtD(S.assistants[0].created):'—'}</td><td>${d.subA?'<span class="pill blue">Second Orion</span>':'Free'}</td><td>${d.assist}</td><td>${num(d.msgs)} msgs · ${num(d.mins)} min</td><td>${sus?'<span class="pill warn">Suspended</span>':'<span class="pill ok">Active</span>'}${del?' <span class="pill warn">Deletion requested</span>':''}</td><td><button class="btn sm ghost" data-a="admsus">${sus?'Restore':'Suspend'}</button></td></tr></tbody></table></div>`:'<div class="empty">No matching users.</div>'}
  <p class="small" style="margin-top:12px">Conversations and memories are private and are not shown here. Email addresses are masked.</p></div>${live('Connected to the server, this lists every account with search, filters and paging.')}`}
 if(t==='ai'){const A2=OPS.ai;return `<div class="grid"><div class="card c6"><h3>Providers</h3>${A2.providers.map(p=>`<div class="li"><span><b style="font-weight:600">${p.name}</b><span class="small" style="display:block">API key: set on the server · status unknown in preview</span></span><button class="tog${p.on?' on':''}" data-a="aiprov" data-id="${p.id}" aria-pressed="${p.on}"><i></i></button></div>`).join('')}<p class="small" style="margin-top:10px">API keys are stored only as server environment variables and never shown here.</p></div>
  <div class="card c6"><h3>Models</h3>${A2.models.length?A2.models.map((m,i)=>`<div class="li"><span><b style="font-weight:600">${esc(m.id)}</b><span class="small" style="display:block">${esc(m.prov)}</span></span><span class="row" style="gap:6px"><button class="tog${m.on?' on':''}" data-a="aimtog" data-i="${i}" aria-pressed="${m.on}"><i></i></button><button class="xs" data-a="aimdel" data-i="${i}" aria-label="Remove">${ic('trash',12)}</button></span></div>`).join(''):'<div class="empty">Add the model IDs your providers offer.</div>'}
   <div class="row" style="margin-top:10px;gap:8px;flex-wrap:nowrap"><select id="ai_p" aria-label="Provider">${A2.providers.map(p=>`<option>${p.name}</option>`).join('')}</select><input id="ai_m" placeholder="Model ID" style="flex:1"><button class="btn sm" data-a="aimadd">Add</button></div></div>
  <div class="card c6"><h3>Default, backup and routing</h3>${[['def','Default model'],['backup','Backup if the default fails']].map(f=>`<div class="fld"><label>${f[1]}</label><select data-a="aisel" data-k="${f[0]}"><option value="">Not set</option>${A2.models.filter(m=>m.on).map(m=>`<option${A2[f[0]]===m.id?' selected':''}>${esc(m.id)}</option>`).join('')}</select></div>`).join('')}
   ${Object.keys(A2.routes).map(k=>`<div class="fld"><label>${k} uses</label><select data-a="airoute" data-k="${k}"><option value="">Default model</option>${A2.models.filter(m=>m.on).map(m=>`<option${A2.routes[k]===m.id?' selected':''}>${esc(m.id)}</option>`).join('')}</select></div>`).join('')}</div>
  <div class="card c6"><h3>Limits and safeguards</h3>${[['perUserDaily','Messages per user per day'],['monthlyBudget','Monthly AI budget ($)'],['maxCostPerUser','Max AI cost per user per month ($)']].map(f=>`<div class="fld"><label for="al_${f[0]}">${f[1]}</label><input id="al_${f[0]}" type="number" min="0" step="any" value="${A2.limits[f[0]]}" data-a="ailim" data-k="${f[0]}"></div>`).join('')}<p class="small">Changes apply without a rebuild: the server reads this configuration on each request.</p></div></div>${live('Connected to the server, this shows live API usage, error rates and cost per model.')}`}
 if(t==='agents')return `<div class="card scroll"><h3>Agents in this browser</h3><table class="stack"><thead><tr><th>Name</th><th>Type</th><th>Memories</th><th>Messages</th><th>Calls</th><th>Status</th></tr></thead><tbody>${(S&&S.assistants||[]).map((a,i)=>`<tr><td><b>${esc(a.name)}</b></td><td>${i?'Second agent':'Primary'}</td><td>${(a.memory||[]).length}</td><td>${(a.chat||[]).length}</td><td>${(a.calls||[]).length}</td><td>${typeof locked==='function'&&locked(a)?'<span class="pill warn">Locked</span>':'<span class="pill ok">Available</span>'}</td></tr>`).join('')||'<tr><td colspan="6">No agents yet.</td></tr>'}</tbody></table></div>${live('Connected to the server, this lists every agent with second-agent activations, memory storage and error diagnostics.')}`;
 if(t==='subs')return `<div class="akpis">${kpi('Active subscriptions',d.subA?1:0)}${kpi('MRR',money(d.mrr))}${kpi('Price','$9.99 / month','second Orion only')}${kpi('Cancellations',d.canc)}${kpi('Failed payments','0','none in preview')}${kpi('Refunds','0')}</div>
  <div class="card" style="margin-top:14px"><h3>History</h3>${S&&S.sub&&(S.sub.since||S.sub.ended)?`${S.sub.since?`<div class="li"><span>Second Orion activated</span><span class="small">${fmtD(S.sub.since)}</span></div>`:''}${S.sub.ended?`<div class="li"><span>Cancelled</span><span class="small">${fmtD(S.sub.ended)}</span></div>`:''}`:'<div class="empty">No subscription events in this browser.</div>'}
  <p class="small" style="margin-top:10px">Orion has one paid product: a second independent assistant for $9.99 a month. Refunds are issued through Stripe from the server.</p></div>${live('Connected to Stripe, this shows every subscription, failed payment and refund, with one-click refunds.')}`;
 if(t==='ideas'){const L=OPS.ideas.filter(x=>(!ADM_F.st||x.status===ADM_F.st)&&(!ADM_F.cat||x.cat===ADM_F.cat)&&(!ADM_Q||(x.title+' '+x.body+' '+x.id).toLowerCase().includes(ADM_Q.toLowerCase())));const sel=OPS.ideas.find(x=>x.id===ADM_SEL);
  return `<div class="akpis">${['New','Approved','Planned','In Development','Testing','Released'].map(s=>kpi(s,OPS.ideas.filter(x=>x.status===s).length)).join('')}</div>
  <div class="grid" style="margin-top:14px"><div class="card c7"><div class="ifil"><input placeholder="Search ideas or ORN-…" value="${esc(ADM_Q)}" data-a="admq" aria-label="Search suggestions"><select data-a="admfst" aria-label="Status"><option value="">All statuses</option>${Object.keys(ISTAT).map(s=>`<option${ADM_F.st===s?' selected':''}>${s}</option>`).join('')}</select><select data-a="admfcat" aria-label="Category"><option value="">All categories</option>${ICATS.map(c=>`<option${ADM_F.cat===c?' selected':''}>${c}</option>`).join('')}</select></div>
   ${L.length?L.map(x=>`<button class="arow${ADM_SEL===x.id?' on':''}" data-a="admidea" data-id="${x.id}"><span><b>${x.featured?'★ ':''}${esc(x.title)}</b><span class="small" style="display:block">${x.id} · ${esc(x.cat)} · ${fmtD(x.at)}</span></span><span class="pill ${ISTAT[x.status]}">${x.status}</span></button>`).join(''):'<div class="empty">No suggestions match.</div>'}</div>
   <div class="card c5">${sel?`<span class="small">${sel.id} · ${esc(sel.cat)} · ${fmtD(sel.at)}</span><h3 style="margin-top:6px">${esc(sel.title)}</h3><p>${esc(sel.body||'No details.')}</p><p class="small">${sel.email?'Submitter left an email for updates':'No email left'}</p>
    <div class="fld"><label>Status</label><select data-a="admist">${Object.keys(ISTAT).map(s=>`<option${sel.status===s?' selected':''}>${s}</option>`).join('')}</select></div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" data-a="admiset" data-v="Approved">Approve</button><button class="btn sm ghost" data-a="admiset" data-v="Rejected">Reject</button><button class="btn sm ghost" data-a="admiset" data-v="Archived">Archive</button><button class="btn sm ghost" data-a="admifeat">${sel.featured?'Unfeature':'Feature'}</button>${sel.status==='Released'&&sel.email&&!sel.notified?'<button class="btn sm soft" data-a="adminotify">Notify submitter</button>':''}</div>
    <h4 style="margin-top:16px">Internal notes</h4>${sel.notes.map(n=>`<div class="anote">${esc(n.t)}<span class="small">${fmtD(n.at)}</span></div>`).join('')||'<p class="small">No notes yet.</p>'}<div class="row" style="gap:8px;flex-wrap:nowrap"><input id="adm_note" placeholder="Add a note only admins can see" style="flex:1"><button class="btn sm" data-a="adminote">Add</button></div>`:'<div class="empty">Pick a suggestion to review it.</div>'}</div></div>`}
 if(t==='phone'){const C=[];(S&&S.assistants||[]).forEach(a=>(a.calls||[]).forEach(c=>C.push({...c,an:a.name})));C.sort((x,y)=>(y.at||0)-(x.at||0));
  return `<div class="akpis">${kpi('Assigned numbers',(S&&S.assistants||[]).filter(a=>a.phone&&a.phone.number).length)}${kpi('Calls',d.calls,'simulated')}${kpi('Minutes',num(d.mins))}${kpi('Failed',d.fails)}${kpi('Est. telephony cost',money(d.phCost))}${kpi('Calling service','Not connected')}</div>
  <div class="card scroll" style="margin-top:14px"><h3>Recent calls</h3>${C.length?`<table class="stack"><thead><tr><th>When</th><th>Agent</th><th>Type</th><th>Minutes</th><th>Status</th></tr></thead><tbody>${C.slice(0,12).map(c=>`<tr><td>${c.at?fmtD(c.at):'—'}</td><td>${esc(c.an)}</td><td>${esc(c.kind||c.type||'Call')}</td><td>${c.mins||0}</td><td>${esc(c.status||'Simulated')}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">No calls in this browser yet.</div>'}<p class="small" style="margin-top:10px">Recordings and transcripts are never shown here. On the server, access requires Super Admin and is logged.</p></div>${live('Connected to Vapi and Twilio, this shows every number, inbound and outbound call, failure and cost.')}`}
 if(t==='analytics'){const days=14,lab=[],val=[],t0=sod(Date.now())-(days-1)*DAY;for(let i=0;i<days;i++){lab.push(new Date(t0+i*DAY).toLocaleDateString(undefined,{month:'short',day:'numeric'}));val.push(0)}
  (S&&S.assistants||[]).forEach(a=>(a.chat||[]).forEach(m=>{const k=Math.floor((m.at-t0)/DAY);if(k>=0&&k<days&&m.w==='u')val[k]++}));
  const pop={};(S&&S.assistants||[]).forEach(a=>((a.ws&&a.ws.panels)||[]).forEach(p=>{const l=(REG[p.type]&&REG[p.type].label)||p.type;pop[l]=(pop[l]||0)+1}));const pk=Object.keys(pop).sort((x,y)=>pop[y]-pop[x]).slice(0,6);
  return `<div class="grid"><div class="card c7"><h3>Messages you sent, last 14 days</h3>${vzHTML({labels:lab,values:val,unit:''},'bar')}<p class="small">From this browser's real activity.</p></div>
  <div class="card c5"><h3>Feature popularity</h3>${pk.length?vzHTML({labels:pk,values:pk.map(k=>pop[k]),unit:''},'donut'):'<div class="empty">Open some workspace panels to see this fill in.</div>'}</div>
  <div class="card c12"><div class="akpis">${kpi('Premium conversion',d.users?Math.round((d.subA?1:0)/d.users*100)+'%':'—')}${kpi('Avg. cost per user',money(d.users?(d.aiCost+d.phCost)/d.users:0),'estimate')}${kpi('Revenue this month',money(d.mrr))}</div></div></div>${live('Connected to the server, this tracks user growth, retention cohorts, DAU/MAU and revenue trends across all accounts.')}`}
 if(t==='support'){const L=OPS.tickets.filter(x=>(!ADM_F.st||x.status===ADM_F.st)&&(!ADM_Q||(x.subj+' '+x.id).toLowerCase().includes(ADM_Q.toLowerCase())));const sel=OPS.tickets.find(x=>x.id===ADM_SEL);
  return `<div class="grid"><div class="card c7"><div class="ifil"><input placeholder="Search requests or SUP-…" value="${esc(ADM_Q)}" data-a="admq" aria-label="Search requests"><select data-a="admfst" aria-label="Status"><option value="">All statuses</option>${['Open','Pending','Resolved','Closed'].map(s=>`<option${ADM_F.st===s?' selected':''}>${s}</option>`).join('')}</select></div>
   ${L.length?L.map(x=>`<button class="arow${ADM_SEL===x.id?' on':''}" data-a="admtk" data-id="${x.id}"><span><b>${esc(x.subj)}</b><span class="small" style="display:block">${x.id} · ${esc(x.type)} · ${fmtD(x.at)}</span></span><span class="pill ${x.status==='Resolved'?'ok':x.status==='Open'?'blue':''}">${x.status}</span></button>`).join(''):'<div class="empty">No support requests.</div>'}</div>
   <div class="card c5">${sel?`<span class="small">${sel.id} · ${esc(sel.type)} · ${fmtD(sel.at)}</span><h3 style="margin-top:6px">${esc(sel.subj)}</h3><p>${esc(sel.body)}</p><div class="fld"><label>Status</label><select data-a="admtst">${['Open','Pending','Resolved','Closed'].map(s=>`<option${sel.status===s?' selected':''}>${s}</option>`).join('')}</select></div>
    <h4>Internal notes</h4>${sel.notes.map(n=>`<div class="anote">${esc(n.t)}<span class="small">${fmtD(n.at)}</span></div>`).join('')||'<p class="small">No notes yet.</p>'}<div class="row" style="gap:8px;flex-wrap:nowrap"><input id="adm_note" placeholder="Add an internal note" style="flex:1"><button class="btn sm" data-a="admtnote">Add</button></div>`:'<div class="empty">Pick a request to open it.</div>'}</div></div>`}
 if(t==='content'){const c=OPS.content;return `<div class="grid"><div class="card c6"><h3>Homepage announcement</h3><div class="fld"><label for="c_ann">Text</label><input id="c_ann" maxlength="140" value="${esc(c.announce.text)}"></div><div class="row" style="gap:8px"><button class="btn sm" data-a="cset" data-k="announce">Save</button><button class="tog${c.announce.on?' on':''}" data-a="ctog" data-k="announce" aria-pressed="${c.announce.on}"><i></i></button><span class="small">${c.announce.on?'Showing':'Hidden'}</span></div></div>
  <div class="card c6"><h3>Maintenance notice</h3><div class="fld"><label for="c_maint">Text</label><input id="c_maint" maxlength="140" value="${esc(c.maint.text)}" placeholder="e.g. Calls may be delayed tonight from 1–2 AM"></div><div class="row" style="gap:8px"><button class="btn sm" data-a="cset" data-k="maint">Save</button><button class="tog${c.maint.on?' on':''}" data-a="ctog" data-k="maint" aria-pressed="${c.maint.on}"><i></i></button><span class="small">${c.maint.on?'Showing':'Hidden'}</span></div></div>
  <div class="card c6"><h3>Homepage description</h3><div class="fld"><label for="c_hero">Line under the headline</label><textarea id="c_hero" rows="3" maxlength="240" placeholder="Leave empty to use the default">${esc(c.heroSub)}</textarea></div><button class="btn sm" data-a="cset" data-k="hero">Save</button></div>
  <div class="card c6"><h3>Public roadmap note</h3><div class="fld"><label for="c_road">Shown above the roadmap</label><textarea id="c_road" rows="3" maxlength="300">${esc(c.roadmapNote)}</textarea></div><button class="btn sm" data-a="cset" data-k="road">Save</button><p class="small">Roadmap columns fill automatically from suggestion statuses.</p></div>
  <div class="card c12"><h3>FAQs</h3>${FAQS.map((f,i)=>`<div class="faqe"><input value="${esc(f[0])}" data-fq="${i}" aria-label="Question ${i+1}"><textarea rows="2" data-fa="${i}" aria-label="Answer ${i+1}">${esc(f[1])}</textarea><button class="xs" data-a="faqdel" data-i="${i}" aria-label="Delete">${ic('trash',12)}</button></div>`).join('')}<div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" data-a="faqsave">Save FAQs</button><button class="btn sm ghost" data-a="faqadd">Add question</button></div>
  <p class="small" style="margin-top:10px">Pricing is fixed: the first Orion is free and a second Orion is $9.99 a month. No other tiers can be created here.</p></div></div>`}
 if(t==='health')return `<div class="card">${healthRows().map(r=>`<div class="hrow"><i class="hdot ${r[1]}"></i><span>${r[0]}</span><b>${r[2]}</b></div>`).join('')}</div><div class="card" style="margin-top:14px"><h3>Error log</h3>${OPS.errs.length?OPS.errs.slice(0,10).map(e=>`<div class="li"><span><code>${esc(e.m)}</code><span class="small" style="display:block">${esc(e.src)}</span></span><span class="small">${fmtD(e.at)}</span></div>`).join(''):'<div class="empty">No errors captured in this browser.</div>'}</div>`;
 if(t==='security')return `<div class="grid"><div class="card c6"><h3>Roles</h3><div class="scroll"><table class="stack"><thead><tr><th>Permission</th><th>Super Admin</th><th>Admin</th></tr></thead><tbody>${[['Users and support',1,1],['Feature suggestions',1,1],['Analytics and health',1,1],['AI providers and API settings',1,0],['Billing and finance',1,0],['Manage administrators',1,0],['Security settings',1,0],['Recordings and transcripts',1,0]].map(r=>`<tr><td>${r[0]}</td><td>${r[1]?ic('check',15):'—'}</td><td>${r[2]?ic('check',15):'Only if granted'}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="card c6"><h3>Sessions and sign-in</h3><div class="fld"><label for="sec_min">Sign out after inactivity (minutes)</label><input id="sec_min" type="number" min="5" max="240" value="${OPS.sessionMin}" data-a="secmin"></div><div class="li"><span>Multi-factor authentication<span class="small" style="display:block">Authenticator app codes, set up on the server</span></span><span class="pill">Server</span></div><div class="li"><span>Password reset<span class="small" style="display:block">Emailed one-time link, expires in 30 minutes</span></span><span class="pill">Server</span></div><div class="li"><span>Change admin email or password<span class="small" style="display:block">Requires the current password</span></span><span class="pill">Server</span></div></div>
  <div class="card c6"><h3>Login history</h3>${OPS.logins.slice(0,8).map(l=>`<div class="li"><span>${esc(l.k)}</span><span class="small">${fmtD(l.at)}</span></div>`).join('')||'<div class="empty">No sign-ins yet.</div>'}</div>
  <div class="card c6"><h3>Audit log</h3><div style="max-height:320px;overflow:auto">${OPS.audit.slice(0,40).map(x=>`<div class="li"><span>${esc(x.act)}<span class="small" style="display:block">${esc(x.det)}</span></span><span class="small">${fmtD(x.at)}</span></div>`).join('')||'<div class="empty">Every admin action is recorded here.</div>'}</div></div></div>`;
 return ''}
function healthRows(){let ls='ok',lsT='Working';try{localStorage.setItem('orion.t','1');localStorage.removeItem('orion.t')}catch(e){ls='bad';lsT='Blocked'}
 return [['Website',`ok`,'Loaded'],['Browser storage',ls,lsT],['Backend API','warn','Not connected (preview)'],['Database','warn','Not connected (preview)'],['AI providers','warn','Not configured'],['Calling service','warn','Not configured'],['Payments','warn','Not configured'],['Background jobs','warn','Runs on the server'],['Backups','warn','Runs on the server'],['Errors in this browser',OPS.errs.length?'warn':'ok',String(OPS.errs.length)]]}
function adminPage(){if(!admOn())return admGate();admTouch();
 return `<div class="adm"><aside class="aside"><a class="brand" href="#home">${mark('idle',26)}<span>Orion <em>Admin</em></span></a><nav>${ATABS.map(t=>`<button class="${ADM_TAB===t[0]?'on':''}" data-a="admtab" data-v="${t[0]}">${ic(t[2],16)}<span>${t[1]}</span></button>`).join('')}</nav><div class="aside-f"><span class="pill blue">Super Admin · preview</span><button class="link" data-a="agout">Sign out</button></div></aside>
 <main class="amain"><div class="abar"><div><h1>${ATABS.find(t=>t[0]===ADM_TAB)[1]}</h1><p class="small">Preview: numbers come from this browser only. On the live server they come from the database.</p></div><select class="amob" data-a="admtabsel" aria-label="Section">${ATABS.map(t=>`<option value="${t[0]}"${ADM_TAB===t[0]?' selected':''}>${t[1]}</option>`).join('')}</select></div>${admTab()}</main></div>`}
const adSel=()=>{const L=ADM_TAB==='support'?OPS.tickets:OPS.ideas;return L.find(x=>x.id===ADM_SEL)};
Object.assign(ACT,{
 agsign:()=>{document.getElementById('ag_msg').textContent='Sign-in needs the Orion server, which isn\'t connected in this preview. Nothing was checked or saved.'},
 agforgot:()=>{document.getElementById('ag_msg').textContent='Password reset emails a one-time link from the server. It isn\'t available in this preview.'},
 agpreview:()=>{sessionStorage.setItem('orion.adm',JSON.stringify({last:Date.now()}));OPS.logins.unshift({at:Date.now(),k:'Preview session opened in this browser'});audit('Opened admin preview');rerender()},
 agout:()=>{sessionStorage.removeItem('orion.adm');audit('Signed out');rerender()},
 admtab:b=>{ADM_TAB=b.dataset.v;ADM_Q='';ADM_F={st:'',cat:''};ADM_SEL=null;rerender()},
 admidea:b=>{ADM_TAB='ideas';ADM_SEL=b.dataset.id;rerender()},admtk:b=>{ADM_TAB='support';ADM_SEL=b.dataset.id;rerender()},
 admiset:b=>{const x=adSel();x.status=b.dataset.v;audit('Suggestion '+b.dataset.v.toLowerCase(),x.id+' · '+x.title);opsSave();rerender()},
 admifeat:()=>{const x=adSel();x.featured=!x.featured;audit(x.featured?'Featured suggestion':'Unfeatured suggestion',x.id);opsSave();rerender()},
 adminotify:()=>{const x=adSel();x.notified=true;audit('Notified submitter',x.id);opsSave();toast('Notification queued. The server sends the email.');rerender()},
 adminote:()=>{const x=adSel(),v=document.getElementById('adm_note').value.trim();if(!v)return;x.notes.push({t:v,at:Date.now()});audit('Added note',x.id);opsSave();rerender()},
 admtnote:()=>ACT.adminote(),
 admsus:()=>{const id='this-browser',on=OPS.users.suspended.includes(id);OPS.users.suspended=on?OPS.users.suspended.filter(x=>x!==id):[...OPS.users.suspended,id];audit(on?'Restored account':'Suspended account','this browser');opsSave();rerender()},
 aiprov:b=>{const p=OPS.ai.providers.find(x=>x.id===b.dataset.id);p.on=!p.on;audit((p.on?'Enabled ':'Disabled ')+p.name);opsSave();rerender()},
 aimadd:()=>{const m=document.getElementById('ai_m').value.trim(),p=document.getElementById('ai_p').value;if(!m)return;if(OPS.ai.models.some(x=>x.id===m)){toast('Already added');return}OPS.ai.models.push({id:m,prov:p,on:true});audit('Added model',m+' · '+p);opsSave();rerender()},
 aimtog:b=>{const m=OPS.ai.models[+b.dataset.i];m.on=!m.on;audit((m.on?'Enabled model ':'Disabled model ')+m.id);opsSave();rerender()},
 aimdel:b=>{const m=OPS.ai.models.splice(+b.dataset.i,1)[0];['def','backup'].forEach(k=>{if(OPS.ai[k]===m.id)OPS.ai[k]=''});audit('Removed model',m.id);opsSave();rerender()},
 cset:b=>{const c=OPS.content,k=b.dataset.k;if(k==='announce')c.announce.text=document.getElementById('c_ann').value.trim();if(k==='maint')c.maint.text=document.getElementById('c_maint').value.trim();if(k==='hero')c.heroSub=document.getElementById('c_hero').value.trim();if(k==='road')c.roadmapNote=document.getElementById('c_road').value.trim();audit('Updated website content',k);opsSave();toast('Saved');rerender()},
 ctog:b=>{const o=OPS.content[b.dataset.k];o.on=!o.on;audit((o.on?'Showed ':'Hid ')+b.dataset.k);opsSave();rerender()},
 faqsave:()=>{const L=FAQS.map((f,i)=>[document.querySelector(`[data-fq="${i}"]`).value.trim(),document.querySelector(`[data-fa="${i}"]`).value.trim()]).filter(f=>f[0]&&f[1]);FAQS.splice(0,FAQS.length,...L);OPS.content.faqs=L;audit('Saved FAQs',L.length+' questions');opsSave();toast('FAQs saved');rerender()},
 faqadd:()=>{FAQS.push(['New question','Answer']);rerender()},faqdel:b=>{FAQS.splice(+b.dataset.i,1);rerender()}});
Object.assign(INP,{
 admq:b=>{ADM_Q=b.value;rerender();const e=document.querySelector('[data-a=admq]');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}},
 admfst:b=>{ADM_F.st=b.value;rerender()},admfcat:b=>{ADM_F.cat=b.value;rerender()},admtabsel:b=>{ADM_TAB=b.value;ADM_SEL=null;rerender()},
 admist:b=>{const x=adSel();x.status=b.value;audit('Suggestion status: '+b.value,x.id);opsSave();rerender()},
 admtst:b=>{const x=adSel();x.status=b.value;audit('Request status: '+b.value,x.id);opsSave();rerender()},
 aisel:b=>{OPS.ai[b.dataset.k]=b.value;audit('Set '+(b.dataset.k==='def'?'default':'backup')+' model',b.value||'none');opsSave()},
 airoute:b=>{OPS.ai.routes[b.dataset.k]=b.value;audit('Routing: '+b.dataset.k,b.value||'default');opsSave()},
 ailim:b=>{OPS.ai.limits[b.dataset.k]=Math.max(0,+b.value||0);audit('Limit changed',b.dataset.k+' = '+OPS.ai.limits[b.dataset.k]);opsSave()},
 secmin:b=>{OPS.sessionMin=Math.min(240,Math.max(5,+b.value||30));audit('Session timeout',OPS.sessionMin+' min');opsSave()}});

/* ---------- routes ---------- */
(()=>{const j=NAV2.findIndex(n=>n[0]==='admin');if(j>=0)NAV2.splice(j,1,['ideas','Suggest a feature','sparkle']);if(!APP_ROUTES.includes('ideas'))APP_ROUTES.push('ideas')})();
render=(old=>function(){const r=location.hash.slice(1)||'home';
 if(r==='admin'){stopDemo&&stopDemo();document.getElementById('root').innerHTML=adminPage();document.title='Admin · Orion';render.keep=false;return}
 if(r==='ideas'){if(!S||!S.user)guestInit();stopDemo&&stopDemo();S.assistants.forEach(a=>{ensureWS(a);ensureSMS&&ensureSMS(a);ensurePrefs&&ensurePrefs(a)});const sy=scrollY;document.getElementById('root').innerHTML=shell(r,ideasPage());document.title='Ideas · Orion';if(render.keep)scrollTo(0,sy);render.keep=false;return}
 old();if(r==='home')setTimeout(showcaseMotion,30);
 const app=document.querySelector('.shell');if(app&&OPS.content.maint.on&&OPS.content.maint.text&&!document.querySelector('.annbar'))app.insertAdjacentHTML('beforebegin',`<div class="annbar warn">${ic('clock',14)}<span>${esc(OPS.content.maint.text)}</span></div>`)})(render);
setInterval(()=>{if(location.hash==='#admin'&&!admOn()&&document.querySelector('.adm')){toast('Signed out after inactivity');render()}},30000);
document.addEventListener('pointerdown',()=>{if(location.hash==='#admin'&&admOn())admTouch()},{passive:true});
render();
