/* ui23: Orion Plus, $9.99/month. One Orion is yours; add another for everything else.
   The dual North Star (sapphire + chrome) is the Plus symbol. No fake payments: the preview never marks anyone as subscribed. */

const PLUS_PRICE=9.99,PLUS_TXT='$9.99';
if(S&&S.admin){S.admin.price=PLUS_PRICE;save()}
/* the Plus symbol: two North Stars, a sapphire original and a chrome second, joined by a thread of light */
let plusMark=(z=22)=>`<span class="pmk" style="--z:${z}px" aria-hidden="true"><span class="pmk1">${markLogo('idle',z)}</span><i></i><span class="pmk2">${markLogo('idle',z)}</span></span>`;
let plusPair=(z=130,a='Orion',b='Your second Orion',na='',nb='')=>`<div class="ppair"><div class="ppo">${orbAs('idle',z,'polaris')}<b>${esc(a)}</b>${na?`<span>${esc(na)}</span>`:''}</div><div class="pplink"><i></i></div><div class="ppo">${orbAs('idle',z,'lunar')}<b>${esc(b)}</b>${nb?`<span>${esc(nb)}</span>`:''}</div></div>`;
/* only what the product actually does today */
const PLUS_FEATS=[['users','Two independent Orions','Each with its own name, role and instructions.'],['chat','Separate conversations','Every chat stays with the Orion you had it with.'],['layers','Personal and work, kept apart','Give each Orion its own responsibilities and workflows.'],['swap','Switch in one tap','The active Orion is always labeled, so you know who you\'re talking to.'],['sparkle','Optional teamwork','Let them split a big job or double-check each other.']];
const PLUS_SOON='Its own phone number: coming soon, when Orion\'s phone service launches.';
const PLUS_TERMS=`${PLUS_TXT} a month, billed monthly. Renews automatically until you cancel. Cancel anytime and keep Plus until the end of the month you paid for. If Plus ends, your second Orion is locked and everything it knows is kept, ready when you come back.`;
Object.assign(ICP,{swap:'M7 7h11l-3-3M17 17H6l3 3'});

/* ---------- upgrade screen ---------- */
function plusModal(){return `<div class="tour plusm" role="dialog" aria-modal="true" aria-labelledby="plust"><div class="tcard pcard"><button class="tx" data-a="plusclose" aria-label="Close">${ic('x',16)}</button>
 ${plusPair(104)}<span class="tstep">Orion Plus</span><h2 id="plust">Meet your second Orion.</h2><p>One assistant for one part of your world. Another for everything else.</p>
 <ul class="pfl">${PLUS_FEATS.map(([i,t,d])=>`<li>${ic(i,15)}<span><b>${t}</b> ${d}</span></li>`).join('')}<li class="soon">${ic('phone',15)}<span>${PLUS_SOON}</span></li></ul>
 <div class="pprice"><b>${PLUS_TXT}</b><span>/month</span></div><p class="small pterms">${PLUS_TERMS}</p>
 ${ONLINE()?'':'<p class="small pterms pnote">This is a preview: payments open once Orion is online. Nothing will be charged here.</p>'}
 <div class="tbtns"><button class="btn ghost" data-a="plusclose">Maybe later</button><span style="flex:1"></span><button class="btn" data-a="plusbuy">Unlock Orion Plus</button></div></div></div>`}
const plusOpen=()=>{document.querySelector('.plusm')?.remove();document.body.insertAdjacentHTML('beforeend',plusModal());document.querySelector('.plusm [data-a=plusbuy]')?.focus()};
Object.assign(ACT,{plus:plusOpen,plusclose:()=>document.querySelector('.plusm')?.remove(),
 plusbuy:async b=>{if(!ONLINE()){const p=document.querySelector('.plusm .pnote');if(p){p.classList.add('flash');p.textContent='Payments open once Orion is online, so nothing was charged and Plus was not turned on. You can explore everything else in the preview.'}return}
  b.disabled=true;b.textContent='Opening secure checkout…';try{const r=await API('/api/billing/checkout',{method:'POST'});location.href=r.url}catch(e){b.disabled=false;b.textContent='Unlock Orion Plus';toast(e.status===503?'Payments aren\'t switched on for this Orion yet, so nothing was charged.':e.message)}}});
addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.plusm')?.remove()});
/* the old preview checkout pretended to succeed; send it to the honest upgrade screen instead */
ACT.checkout=()=>plusOpen();ACT.renew=()=>plusOpen();

/* ---------- the Orion Plus page ---------- */
let PLUSD=null;const plusLoad=()=>{if(!ONLINE()||PLUSD)return;Promise.all([API('/api/billing'),API('/api/agents')]).then(([b,a])=>{PLUSD={b,a};rerender()}).catch(()=>{PLUSD={b:null,a:null}})};
second=function(){plusLoad();const live=ONLINE(),on=live?!!(PLUSD&&PLUSD.b&&PLUSD.b.plus):!!(S.sub&&S.sub.active),two=S.assistants[1],a1=S.assistants[0];
 const paid=/paid=1/.test(location.hash),canceled=/canceled=1/.test(location.hash);
 if(!on&&!two)return PH('Orion Plus','One Orion is yours. Add another for everything else.')+(canceled?`<div class="card okbar warnbar">${ic('x',15)} Checkout was canceled. Nothing was charged.</div>`:'')+(paid?`<div class="card okbar">${ic('check',15)} Payment received. Plus turns on as soon as Stripe confirms it, usually within seconds. Refresh in a moment.</div>`:'')+
  `<div class="card plushero">${plusPair(132,a1?a1.name:'Orion','Your second Orion','Yours today','For everything else')}<div class="phc"><h2>Meet your second Orion.</h2><p class="mute">Keep your personal assistant. Add a second Orion for work, business, or a completely separate responsibility. Two assistants, one Orion experience.</p>
  <ul class="pfl">${PLUS_FEATS.map(([i,t,d])=>`<li>${ic(i,15)}<span><b>${t}</b> ${d}</span></li>`).join('')}<li class="soon">${ic('phone',15)}<span>${PLUS_SOON}</span></li></ul>
  <div class="pprice"><b>${PLUS_TXT}</b><span>/month</span></div><p class="small">${PLUS_TERMS}</p><div class="row" style="gap:10px;margin-top:14px"><button class="btn lg" data-a="plus">Unlock Orion Plus</button><a class="btn lg ghost" href="#orion">Maybe later</a></div></div></div>
  <div class="card plusprev"><h3>A preview of Plus</h3><p class="small" style="margin:-4px 0 12px">This is how switching looks with two Orions. Your free Orion stays exactly as it is.</p>${switcherHTML(true)}</div>`;
 if(on&&!two)return PH('Orion Plus',`Active · ${PLUS_TXT}/month`)+`<div class="card plushero">${plusPair(110,a1?a1.name:'Orion','Your second Orion')}<div class="phc"><h2>Set up your second Orion.</h2><p class="mute">Give it a name and a job. It gets its own conversations and instructions.</p>
  <form class="pform" data-form="pcreate"><div class="fld"><label for="pcn">Name</label><input id="pcn" name="name" maxlength="40" value="Orion 2" required></div><div class="fld"><label for="pcr">Role</label><input id="pcr" name="role" maxlength="60" value="Work" placeholder="Work, Business, Family…"></div><div class="fld"><label for="pci">Instructions (optional)</label><textarea id="pci" name="instructions" maxlength="2000" rows="3" placeholder="e.g. Keep answers short. Only work topics."></textarea></div><button class="btn">Create my second Orion</button></form></div></div>`;
 const agents=live&&PLUSD&&PLUSD.a?PLUSD.a.agents:S.assistants.map((x,i)=>({id:'local'+i,name:x.name,is_second:i?1:0,role:x.purpose||(i?'Work':'Personal'),instructions:x.instr||'',status:locked(x)?'locked':'available',_i:i}));
 const sub=live?PLUSD?.b?.subscription:S.sub;
 return PH('Orion Plus',on?`Active · ${PLUS_TXT}/month`:'Plus has ended. Your second Orion is locked and its data is kept.')+(paid?`<div class="card okbar">${ic('check',15)} Welcome to Orion Plus.</div>`:'')+
  `<div class="grid">${agents.map((g,i)=>`<div class="card c6 pagent${g.is_second?' second':''}"><div class="pah">${orbAs('idle',56,g.is_second?'lunar':'polaris')}<div><b>${esc(g.name)}</b><span class="small">${g.is_second?'Second Orion':'Your first Orion'} · ${esc(g.role||'')}</span></div>${g.status==='locked'?'<span class="pill warn">Locked</span>':(i===S.cur||(!live&&g._i===S.cur))?'<span class="pill ok">In use</span>':''}</div>
   <form class="pform" data-form="pagent" data-id="${g.id}" data-i="${g._i??i}"><div class="fld"><label>Name</label><input name="name" maxlength="40" value="${esc(g.name)}" ${g.status==='locked'?'disabled':''}></div><div class="fld"><label>Role</label><input name="role" maxlength="60" value="${esc(g.role||'')}" placeholder="Personal, Work, Business…" ${g.status==='locked'?'disabled':''}></div>
   <div class="fld"><label>Instructions</label><textarea name="instructions" maxlength="2000" rows="3" placeholder="How should this Orion work? e.g. Keep answers short. Only work topics." ${g.status==='locked'?'disabled':''}>${esc(g.instructions||'')}</textarea></div>
   <div class="row" style="gap:8px"><button class="btn sm" ${g.status==='locked'?'disabled':''}>Save</button>${(g._i??i)!==S.cur&&g.status!=='locked'?`<button type="button" class="btn sm ghost" data-a="swA" data-i="${g._i??i}">Switch to ${esc(g.name)}</button>`:''}</div>
   ${g.is_second?`<p class="small soonline">${ic('phone',13)} ${PLUS_SOON}</p>`:''}</form></div>`).join('')}
  ${agents.length>1?teamCard():''}<div class="card c12"><h3>Billing</h3><p class="mute">${on?`Orion Plus · ${PLUS_TXT}/month. Renews monthly until you cancel.`:'Orion Plus is not active.'}</p><div class="row" style="gap:8px;margin-top:12px">${on?(live?'<button class="btn ghost" data-a="plusportal">Manage billing or cancel</button>':'<span class="small">Billing is managed online.</span>'):'<button class="btn" data-a="plus">Unlock Orion Plus again</button>'}</div></div></div>`};
document.addEventListener('submit',async e=>{const f=e.target;if(f.dataset.form!=='pcreate')return;e.preventDefault();const d=Object.fromEntries(new FormData(f));
 if(ONLINE()){try{await API('/api/agents',{method:'POST',body:d});PLUSD=null}catch(err){toast(err.message);return}}else if(!(S.sub&&S.sub.active)){plusOpen();return}
 const x=mkA({name:String(d.name||'Orion 2').slice(0,40),focus:[]});x.purpose=String(d.role||'Work').slice(0,60);x.instr=String(d.instructions||'').slice(0,2000);S.assistants.push(x);save();toast(`${x.name} is ready`);rerender()});
const teamCard=()=>{const m=XS().mode2||'independent',modes=[['independent','Separate','Each works on its own responsibilities.','layers'],['collaborator','Split big jobs','Both take parts of a mission at the same time.','users'],['supervisor','Double-check','One reviews the other\'s answers.','shield']];
 return `<div class="card c12"><h3>How your two Orions work together</h3><div class="modes">${modes.map(x=>`<button class="mode${m===x[0]?' on':''}" data-a="mode2" data-v="${x[0]}"><span class="dvi">${ic(x[3],18)}</span><b>${x[1]}</b><span>${x[2]}</span></button>`).join('')}</div></div>`};
ACT.plusportal=async()=>{try{const r=await API('/api/billing/portal',{method:'POST'});location.href=r.url}catch(e){toast(e.message)}};
document.addEventListener('submit',async e=>{const f=e.target;if(f.dataset.form!=='pagent')return;e.preventDefault();const d=Object.fromEntries(new FormData(f));const i=+f.dataset.i,x=S.assistants[i];
 if(x){x.name=String(d.name||x.name).slice(0,40);x.purpose=String(d.role||'').slice(0,60);x.instr=String(d.instructions||'').slice(0,2000);save()}
 if(ONLINE()&&!f.dataset.id.startsWith('local')){try{await API('/api/agents/'+f.dataset.id,{method:'PATCH',body:{name:d.name,role:d.role,instructions:d.instructions}});PLUSD=null}catch(err){toast(err.message);return}}toast('Saved');rerender()});

/* ---------- agent switcher: the active Orion is always clear; free users see the Plus slot ---------- */
function switcherHTML(preview){const L=preview?[{name:S.assistants[0]?.name||'Orion',purpose:'Personal'},{name:'Orion 2',purpose:'Work'}]:S.assistants;
 return `<div class="psw${preview?' prev':''}"><div class="pswh">${plusMark(16)}<span>${!preview&&S.assistants.length<2?'Orion':'Orion Plus'}</span></div>${L.map((x,i)=>`<button class="pswb${i===(preview?0:S.cur)?' on':''}${i?' two':''}" ${preview?'disabled':`data-a="swA" data-i="${i}"`} title="${esc(x.name)}">${markLogo('idle',24).replace('class="nx ',`class="nx ${i?'chrome ':''}`)}<span><b>${esc(x.name)}</b><span class="small">${!preview&&locked(x)?'Locked':esc(x.purpose||(i?'Second Orion':'Personal'))}</span></span>${i===(preview?0:S.cur)?'<span class="pill ok">In use</span>':''}</button>`).join('')}
 ${!preview&&S.assistants.length<2?`<button class="pswb add" data-a="plus">${plusMark(14)}<span><b>Add a second Orion</b><span class="small">Orion Plus · ${PLUS_TXT}/mo</span></span></button>`:''}</div>`}
function paintSwitcher(){const asw=document.querySelector('.rail .asw');if(asw&&!asw.dataset.p){asw.dataset.p=1;asw.outerHTML=switcherHTML(false)}}
ACT.swA=(old=>b=>{const before=S.cur;if(old)old(b);else{S.cur=+b.dataset.i;save();rerender()}if(S.cur!==before){document.body.classList.remove('aswap');void document.body.offsetWidth;document.body.classList.add('aswap');setTimeout(()=>document.body.classList.remove('aswap'),900);toast(`Now talking to ${A().name}`)}})(ACT.swA);

/* ---------- names and copy everywhere ---------- */
{const n=NAV2.find(x=>x[0]==='second');if(n){n[1]='Orion Plus';n[2]='swap'}}
TOUR[2]={st:'listening',t:'Voice and Orion Plus',d:'Tap Call to talk out loud. With Orion Plus you can add a second Orion for work or anything else, with its own name, role and conversations.',v:'agents'};
landing=(old=>function(){let h=old();const i=h.indexOf('<section class="band" id="second">'),j=h.indexOf('</section>',i)+10;if(i<0)return h;
 const sec=`<section class="band" id="second"><div class="wrap"><div class="sg2"><div class="sg2v">${plusPair(150,'Orion','Your second Orion','Your personal assistant','For everything else')}</div>
  <div class="sg2t"><span class="eyebrow pl">${plusMark(16)} Orion Plus</span><h2>One Orion is yours. Add another for everything else.</h2><p class="sub">Keep your personal assistant. Add a second Orion for work, business, or a completely separate responsibility. Two assistants, one Orion experience.</p>
  <ul class="sg2l">${PLUS_FEATS.slice(0,4).map(([ic2,t,d])=>`<li>${ic(ic2,16)} <span><b>${t}.</b> ${d}</span></li>`).join('')}</ul>
  <div class="sg2p"><div><b>${PLUS_TXT}</b><span>/month</span></div><a class="btn lg" href="#join" data-a="want2">Get started free</a></div><p class="small">Start with your free Orion. Add Plus anytime; it renews monthly and you can cancel anytime.</p></div></div></div></section>`;
 return h.slice(0,i)+sec+h.slice(j)})(landing);
landing=(old=>function(){return old().replace('>Second Orion</a>','>Orion Plus</a>').replace('Try the live demo</button></div>','Try the live demo</button></div>')})(landing);
FAQS.forEach(f=>{if(/cancel the second/i.test(f[0]))f[1]='Your second Orion is locked and everything it knows is kept. Turn Plus back on anytime and it picks up where it left off.';if(/really free/i.test(f[0]))f[1]=`Yes. Your Orion is free. The only paid option is Orion Plus (${PLUS_TXT}/month), which adds a second, independent Orion.`});

render=(old=>function(){old();if(S&&S.user&&APP_ROUTES.includes(routeOf()))paintSwitcher()})(render);
render.keep=true;render();
