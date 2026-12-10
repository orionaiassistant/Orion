/* ui41: the Orion Founding Supporter Program, built into Orion itself.
   - one-time contributions (never a subscription): Supporter $10, Pioneer $25, Visionary $100, or any amount from $10
   - blue and silver badges that follow your username everywhere: leaderboards, shared streaks, your profile
   - tap any username to open their profile and see every badge they've earned
   - Pioneer and up: vote on upcoming features, turn on early-access features. Visionary: beta invitations and previews
   Everything is granted by the server after Stripe confirms the payment (orion-cloudflare/src/founders.js).
   In this preview nothing is charged and nothing is pretended: the sample people below are labelled as samples. */

Object.assign(ICP,{medal:'M12 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM8.5 13.3 7 21l5-2.6 5 2.6-1.5-7.7M12 6.4l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z',vote:'M7 11l5-6 5 6M12 5v14',lab:'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3M7.5 14h9'});
const FTIERS=[{id:'supporter',name:'Supporter',min:10,perks:['Exclusive Founding Supporter badge','Shown on your profile, leaderboards and everywhere your username appears']},
 {id:'pioneer',name:'Pioneer',min:25,perks:['Everything in Supporter','Vote on upcoming features','Early access to selected experimental features']},
 {id:'visionary',name:'Visionary',min:100,perks:['Everything in Pioneer','Priority beta invitations','Exclusive product previews']}];
const FRANK={supporter:1,pioneer:2,visionary:3};
const ftierFor=d=>d>=100?'visionary':d>=25?'pioneer':d>=10?'supporter':null;
const BADGE={founder_supporter:{name:'Founding Supporter',tier:'supporter',about:'Backed Orion with a one-time contribution.'},
 founder_pioneer:{name:'Founding Pioneer',tier:'pioneer',about:'Helps decide what Orion builds next.'},
 founder_visionary:{name:'Founding Visionary',tier:'visionary',about:'Among Orion\'s most committed early backers.'},
 plus:{name:'Orion Plus',tier:'plus',about:'Runs two Orions.'},streak_30:{name:'30-day streak',tier:'s30',about:'Kept a streak for a month.'},streak_100:{name:'100-day streak',tier:'s100',about:'Kept a streak for 100 days.'},streak_365:{name:'Year-long streak',tier:'s365',about:'Kept a streak for a full year.'}};

/* ---------- the badges: blue and silver medals, each tier clearly its own ---------- */
let BDN=0;
function badgeSVG(id,z=20){const t=(BADGE[id]||{}).tier,k='bd'+(++BDN);
 const hex='M32 3 57 17.5v29L32 61 7 46.5v-29z',star='M32 19l3.6 7.5 8.2 1.1-6 5.7 1.5 8.1L32 37.5l-7.3 3.9 1.5-8.1-6-5.7 8.2-1.1z';
 if(t==='supporter')return `<svg class="bdg b-sup" width="${z}" height="${z}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#D5DCE6"/><stop offset="1" stop-color="#8A97AB"/></linearGradient></defs><path d="${hex}" fill="url(#${k})" stroke="#7D8AA0" stroke-width="2"/><path d="M32 9 52 20.5v23L32 55 12 43.5v-23z" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/><path d="${star}" fill="#2563EB"/></svg>`;
 if(t==='pioneer')return `<svg class="bdg b-pio" width="${z}" height="${z}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7DB4FF"/><stop offset=".5" stop-color="#2563EB"/><stop offset="1" stop-color="#1E3A8A"/></linearGradient><linearGradient id="${k}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#B8C3D3"/></linearGradient></defs><path d="${hex}" fill="url(#${k})" stroke="url(#${k}s)" stroke-width="3.2"/><circle cx="32" cy="32" r="18" fill="none" stroke="url(#${k}s)" stroke-width="2" stroke-dasharray="88 6 14 6" transform="rotate(-30 32 32)"/><circle cx="47.6" cy="23" r="2.6" fill="#fff"/><path d="${star}" fill="url(#${k}s)" transform="translate(32 32) scale(.78) translate(-32 -30.3)"/></svg>`;
 if(t==='visionary')return `<svg class="bdg b-vis" width="${z}" height="${z}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B82F6"/><stop offset=".45" stop-color="#1E3A8A"/><stop offset="1" stop-color="#0B1736"/></linearGradient><linearGradient id="${k}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#C9D3E1"/><stop offset="1" stop-color="#8794A8"/></linearGradient><radialGradient id="${k}g"><stop offset="0" stop-color="#BFDBFE" stop-opacity=".9"/><stop offset="1" stop-color="#BFDBFE" stop-opacity="0"/></radialGradient></defs>
  <path d="M12 44C5 36 6 22 14 15M52 44c7-8 6-22-2-29" fill="none" stroke="url(#${k}s)" stroke-width="3" stroke-linecap="round"/><path d="M10 33l-5-2M9 25l-5-3M12 18 8 13M54 33l5-2M55 25l5-3M52 18l4-5" stroke="url(#${k}s)" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M32 6 52 17.5v23L32 52 12 40.5v-23z" fill="url(#${k})" stroke="url(#${k}s)" stroke-width="3"/><circle cx="32" cy="29" r="13" fill="url(#${k}g)"/><path d="M32 16l3.4 7.4 8.1 1-6 5.6 1.6 8L32 34l-7.1 4 1.6-8-6-5.6 8.1-1z" fill="#fff"/><path d="M22 56h20l-3 5H25z" fill="url(#${k}s)"/></svg>`;
 if(t==='plus')return `<svg class="bdg b-plus" width="${z}" height="${z}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="32" r="17" fill="#2563EB"/><circle cx="40" cy="32" r="17" fill="#7C3AED" fill-opacity=".9"/><path d="M32 24v16M24 32h16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;
 const n=t==='s365'?'365':t==='s100'?'100':'30',c=t==='s365'?'#F59E0B':t==='s100'?'#A855F7':'#3B82F6';
 return `<svg class="bdg b-stk" width="${z}" height="${z}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="${c}"/><circle cx="32" cy="32" r="22" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><text x="32" y="38" text-anchor="middle" font-size="${n.length>2?17:20}" font-weight="800" fill="#fff" font-family="Inter,system-ui,sans-serif">${n}</text></svg>`}
/* the highest founder badge first, then the rest; at most 3 shown inline */
const bOrder=b=>['founder_visionary','founder_pioneer','founder_supporter','plus','streak_365','streak_100','streak_30'].indexOf(b);
const topFounder=bs=>(bs||[]).filter(b=>/^founder_/.test(b)).sort((a,b)=>bOrder(a)-bOrder(b)).slice(0,1);
function badgeRow(bs,z=16){const list=[...new Set(bs||[])].filter(b=>BADGE[b]).sort((a,b)=>bOrder(a)-bOrder(b));if(!list.length)return '';const shown=topFounder(list).concat(list.filter(b=>!/^founder_/.test(b))).slice(0,3);
 return `<span class="brow" title="${list.map(b=>BADGE[b].name).join(', ')}">${shown.map(b=>badgeSVG(b,z)).join('')}${list.length>shown.length?`<em>+${list.length-shown.length}</em>`:''}</span>`}

/* ---------- who has which badge ---------- */
const UB={};
const SAMPLE_PEOPLE={maya:{badges:['founder_visionary','streak_30'],joined:'2026-11',best:47,streaks:[['reading',47]]},leo:{badges:['founder_pioneer','plus','streak_30'],joined:'2026-11',best:39,streaks:[['fitness',39]]},priya:{badges:['founder_supporter','streak_30'],joined:'2026-12',best:31,streaks:[['learning',31]]},sam:{badges:[],joined:'2026-12',best:23,streaks:[['mindful',22]]}};
let FME=null;   /* my founder status, from the server */
function ubFill(){if(!ONLINE()){for(const[k,v]of Object.entries(SAMPLE_PEOPLE))UB[k]=v.badges}
 try{for(const r of (STK.board?.board||[]))if(r.username)UB[r.username.toLowerCase()]=r.badges||[];for(const s of (STK.data?.streaks||[]))for(const m of (s.members||[]))if(m.username)UB[m.username.toLowerCase()]=m.badges||[]}catch(e){}
 const me=(XS().username||'').toLowerCase();if(me&&FME)UB[me]=FME.badges||[]}
/* turn every @username in community spaces into a tappable name with its badges */
const UT_SEL='.stlist li b,.lslb li b,.sx-f b,.lsav b,.stme,.stinv b,.ft-wall b,.vt-by';
function utEnhance(){ubFill();document.querySelectorAll(UT_SEL).forEach(el=>{if(el.dataset.ut)return;const m=el.textContent.trim().match(/^@([a-z0-9_.]{2,20})\b/i);if(!m)return;el.dataset.ut=1;const u=m[1];
 const b=UB[u.toLowerCase()]||[];el.innerHTML=`<button type="button" class="utag" data-a="profile" data-u="${esc(u)}" aria-label="Open @${esc(u)}'s profile">@${esc(u)}</button>${badgeRow(b,15)}${el.innerHTML.replace(/^\s*@[a-z0-9_.]+/i,'').replace(/^<svg[\s\S]*?<\/svg>/,'')}`})}
new MutationObserver(()=>{clearTimeout(utEnhance.t);utEnhance.t=setTimeout(utEnhance,30)}).observe(document.getElementById('root'),{childList:true,subtree:true});

/* ---------- profiles ---------- */
async function profileOpen(u){document.querySelector('.pf-sheet')?.remove();const el=document.createElement('div');el.className='pf-sheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',`@${u}'s profile`);
 el.innerHTML=`<div class="pf-card"><button class="pf-x" data-close aria-label="Close">${ic('x',18)}</button><div class="pf-load">Loading…</div></div>`;document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('in'));
 const close=()=>{el.classList.remove('in');setTimeout(()=>el.remove(),250);document.removeEventListener('keydown',key)},key=e=>{if(e.key==='Escape')close()};
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-close]'))close()});document.addEventListener('keydown',key);
 let P=null,sample=false;const me=(XS().username||'').toLowerCase()===u.toLowerCase();
 if(ONLINE()){try{P=await API('/api/profile/'+encodeURIComponent(u))}catch(e){el.querySelector('.pf-load').textContent=e.message;return}}
 else if(SAMPLE_PEOPLE[u.toLowerCase()]){const s=SAMPLE_PEOPLE[u.toLowerCase()];sample=true;P={username:u,joined:s.joined,badges:s.badges,bestStreak:s.best,streaks:s.streaks.map(([category,count])=>({category,count})),founderSince:s.badges.some(b=>/^founder/.test(b))?s.joined+'-05':null}}
 else{const L=stLocal();P={username:u,joined:new Date().toISOString().slice(0,7),badges:[],bestStreak:Math.max(0,...L.map(s=>s.best||0)),streaks:L.filter(s=>sxAlive(s)>0).map(s=>({category:s.category,count:sxAlive(s)})),you:true}}
 const bs=[...(P.badges||[])];if(P.bestStreak>=365)bs.push('streak_365');else if(P.bestStreak>=100)bs.push('streak_100');else if(P.bestStreak>=30)bs.push('streak_30');
 const list=[...new Set(bs)].filter(b=>BADGE[b]).sort((a,b)=>bOrder(a)-bOrder(b)),f=topFounder(list)[0],ft=f?BADGE[f].tier:null;
 const mo=d=>{try{return new Date(d+'-15').toLocaleDateString(undefined,{month:'long',year:'numeric'})}catch(e){return d}};
 el.querySelector('.pf-card').innerHTML=`<button class="pf-x" data-close aria-label="Close">${ic('x',18)}</button>
  <div class="pf-top${ft?' t-'+ft:''}"><div class="pf-av"><span>${esc(P.username[0].toUpperCase())}</span>${f?`<i>${badgeSVG(f,34)}</i>`:''}</div>
   <h3>@${esc(P.username)}</h3><p>${f?`${BADGE[f].name}${P.founderSince?` since ${mo(P.founderSince.slice(0,7))}`:''}`:`Joined ${mo(P.joined)}`}</p>${sample?'<span class="pf-sample">Sample profile</span>':''}</div>
  <div class="pf-sec"><h4>Badges</h4>${list.length?`<div class="pf-badges">${list.map(b=>`<div class="pf-b t-${BADGE[b].tier}">${badgeSVG(b,52)}<b>${BADGE[b].name}</b><span>${BADGE[b].about}</span></div>`).join('')}</div>`:`<p class="small">${P.you||me?'No badges yet. Keep a streak for 30 days, or become a Founding Supporter.':'No badges yet.'}</p>`}</div>
  <div class="pf-sec pf-stats"><div><b>${P.bestStreak||0}</b><span>best streak</span></div><div><b>${(P.streaks||[]).length}</b><span>live streak${(P.streaks||[]).length===1?'':'s'}</span></div><div><b>${list.length}</b><span>badge${list.length===1?'':'s'}</span></div></div>
  ${(P.streaks||[]).length?`<div class="pf-sec"><h4>Streaks</h4><div class="pf-st">${P.streaks.map(s=>{const c=scat(s.category);return `<span style="--c:${c[3]}">${ic(c[2],13)} ${c[1]} <b>${s.count} days</b></span>`}).join('')}</div></div>`:''}
  ${P.you||me?`<div class="pf-foot">${f?'':`<a class="btn sm" href="#founders" data-close>${ic('medal',14)} Become a Founding Supporter</a>`}${ONLINE()?`<button class="btn sm ghost" data-a="pfvis">Hide my profile</button>`:''}</div>`:''}`}
ACT.profile=b=>profileOpen(b.dataset.u);
ACT.pfvis=async b=>{try{await API('/api/profile',{method:'PUT',body:{public:false}});toast('Your profile is now hidden from others.');b.remove()}catch(e){toast(e.message)}};

/* ---------- founder status ---------- */
async function fmeLoad(){if(!ONLINE())return;try{const m=await API('/api/me');FME={...(m.founder||{}),badges:m.badges||[]};utEnhance();if(routeOf()==='founders')rerender()}catch(e){}}
setTimeout(fmeLoad,400);

/* ---------- the founders page and the landing section ---------- */
let FAMT='';
const fChoose=(id,big)=>{const t=FTIERS.find(x=>x.id===id);return `<div class="ft-card t-${id}${id==='pioneer'?' rec':''}">${id==='pioneer'?'<span class="ft-rec">Recommended</span>':''}
 <div class="ft-medal">${badgeSVG('founder_'+id,big?84:72)}</div><h3>${t.name}</h3><div class="ft-price"><b>$${t.min}</b><span>one time</span></div>
 <ul>${t.perks.map(p=>`<li>${ic('check',14)}<span>${p}</span></li>`).join('')}</ul>
 <button class="btn${id==='pioneer'?'':' ghost'} ft-go" data-a="fgo" data-v="${id}">Become a ${t.name}</button></div>`};
function fCustom(){const d=parseFloat(FAMT),t=ftierFor(d);return `<div class="ft-custom"><div><b>Choose your own amount</b><span>Any amount from $10. Your badge follows the total you've contributed.</span></div>
 <form data-form="famt" class="ft-amt"><label for="famt" class="sr">Amount in US dollars</label><span>$</span><input id="famt" name="a" inputmode="decimal" placeholder="40" value="${esc(FAMT)}" aria-describedby="famt-n"><button class="btn">Contribute</button></form>
 <p id="famt-n" class="ft-unlock">${t?`${badgeSVG('founder_'+t,18)} $${d%1?d.toFixed(2):d} unlocks <b>${FTIERS.find(x=>x.id===t).name}</b>`:FAMT?'The smallest contribution is $10.':'Type an amount to see which badge it unlocks.'}</p></div>`}
const fFacts=`<div class="ft-facts"><span>${ic('check',14)} One-time. Never a subscription, never renews.</span><span>${ic('check',14)} Separate from Orion Plus ($9.99/month).</span><span>${ic('lock',14)} Secure checkout by Stripe.</span><span>${ic('medal',14)} Your badge is tied to your account.</span></div>`;
function foundersPage(){const t=FME?.tier,T=t&&FTIERS.find(x=>x.id===t),thanks=/thanks=1/.test(location.hash);
 const status=t?`<div class="card ft-me t-${t}"><div class="ft-me-b">${badgeSVG('founder_'+t,88)}</div><div><span class="eyebrow">Your status</span><h3>You're a Founding ${T.name}</h3><p class="small">Thank you. You've contributed $${((FME.total||0)/100).toFixed(2)} in total${FME.since?` since ${new Date(FME.since).toLocaleDateString(undefined,{month:'long',year:'numeric'})}`:''}.</p>
  <div class="ft-perks"><a class="ft-p on" href="#founders" data-a="profile" data-u="${esc(XS().username||'you')}">${ic('medal',15)} Your badge <em>On your profile</em></a>
  <a class="ft-p${FME.vote?' on':''}" href="#ideas" data-a="ideatab" data-v="vote">${ic('vote',15)} Vote on features <em>${FME.vote?'Open':'Pioneer and up'}</em></a>
  <a class="ft-p${FME.early?' on':''}" href="#prefs">${ic('lab',15)} Early access <em>${FME.early?'In Settings':'Pioneer and up'}</em></a>
  <button class="ft-p${FME.previews?' on':''}" data-a="fprev">${ic('sparkle',15)} Previews and beta <em>${FME.previews?'Open':'Visionary'}</em></button></div></div></div>`:'';
 return `<div class="ft-page">${thanks?`<div class="card ft-thanks">${ic('check',18)} Thank you. Your badge appears as soon as Stripe confirms the payment, usually within a few seconds.</div>`:''}
 <div class="ft-hero"><span class="eyebrow">Orion Founding Supporter Program</span><h1>Help build Orion.<br>Wear it forever.</h1><p class="sub">Founding Supporters back Orion while it's new. In return you get a badge that stays on your profile for good, and a real say in what comes next.</p>${fFacts}</div>
 ${status}<div class="ft-grid">${FTIERS.map(x=>fChoose(x.id)).join('')}</div>${fCustom()}
 <div class="card ft-how"><h3>How it works</h3><ol><li><b>Pick a tier or an amount.</b> You pay once through Stripe.</li><li><b>Your badge appears.</b> On your profile, on leaderboards and next to your username everywhere in Orion.</li><li><b>Your perks turn on.</b> Voting, early access, beta invitations and previews, depending on your tier.</li></ol><p class="small">Investing in Orion here means a one-time contribution to its development. It isn't a share of the company: it doesn't give ownership, equity or any financial return. Contributions aren't donations to a charity and aren't tax-deductible. Badges can't be bought separately or transferred. If a payment is refunded, the badge for it is removed.</p></div>
 ${ONLINE()?'':`<p class="small ft-note">${ic('info',13)} This is a preview: nothing can be charged here. Contributions open when Orion's live server is connected.</p>`}</div>`}
const foundersSec=()=>`<section class="band lfound" id="founders"><div class="wrap"><div class="ft-hero center" data-rv><span class="eyebrow">Invest in Orion</span><h2>Help build Orion. Wear it forever.</h2><p class="sub">A one-time contribution, never a subscription, and not a share of the company. Get a blue-and-silver badge that follows your name across Orion, and a say in what we build next.</p></div>
 <div class="ft-grid" data-rv>${FTIERS.map(x=>fChoose(x.id)).join('')}</div><div data-rv>${fFacts}</div>
 <div class="ft-wall" data-rv><span class="small">Founders in this preview (samples):</span>${Object.entries(SAMPLE_PEOPLE).filter(([k,v])=>v.badges.some(b=>/^founder/.test(b))).map(([k])=>`<b>@${k}</b>`).join('')}</div></div></section>`;
landing=(old=>function(){let h=old();const i=h.indexOf('<section class="band final lfin');const s=foundersSec();
 h=i>0?h.slice(0,i)+s+h.slice(i):h.replace(/(<footer)/,s+'$1');
 h=h.replace('data-v="features">Features</a>','data-v="features">Features</a><a class="tl tl-inv" href="#home" data-a="lgo" data-v="founders">Invest in Orion</a>');
 /* a cleaner top bar: the voice and the examples speak for themselves further down the page */
 return h.replace(/<a class="tl"[^>]*data-v="(?:voice|demo)"[^>]*>[^<]*<\/a>/g,'')})(landing);
/* paying: signed in and online → Stripe; new here → create the account first, then come back */
async function fPay(body){if(!S||!S.user||S.user.guest){try{sessionStorage.setItem('orion.after','founders')}catch(e){}location.hash='join';toast('Create your free Orion first. You\'ll come right back here to finish.');return}
 if(!ONLINE()){toast('Nothing can be charged in this preview. Contributions open when Orion goes live.');return}
 try{const r=await API('/api/founders/checkout',{method:'POST',body});location.href=r.url}catch(e){toast(e.message)}}
ACT.fgo=b=>fPay({tier:b.dataset.v});
ACT.fprev=async()=>{if(!FME?.previews){toast('Previews and beta invitations are for Visionary founders.');return}try{const r=await API('/api/previews');toast(r.previews?.length?`${r.previews.length} preview${r.previews.length===1?'':'s'} ready. You're on the priority beta list.`:'You\'re on the priority beta list. Previews will appear here first.')}catch(e){toast(e.message)}};
document.addEventListener('input',e=>{if(e.target.id!=='famt')return;FAMT=e.target.value.replace(/[^\d.]/g,'').slice(0,7);const n=document.getElementById('famt-n'),d=parseFloat(FAMT),t=ftierFor(d);if(n)n.innerHTML=t?`${badgeSVG('founder_'+t,18)} $${d%1?d.toFixed(2):d} unlocks <b>${FTIERS.find(x=>x.id===t).name}</b>`:FAMT?'The smallest contribution is $10.':'Type an amount to see which badge it unlocks.'});
document.addEventListener('submit',e=>{if(e.target.dataset.form!=='famt')return;e.preventDefault();const d=parseFloat(FAMT);if(!(d>=10)){toast('The smallest contribution is $10.');return}if(d>5000){toast('For more than $5,000, please contact us.');return}fPay({amount:d})});
/* route and menu */
(()=>{if(!APP_ROUTES.includes('founders'))APP_ROUTES.push('founders');if(!NAV2.some(n=>n[0]==='founders'))NAV2.push(['founders','Founders','medal']);
 const g=NAVG.find(x=>x[0]==='Account');if(g&&!g[1].includes('founders'))g[1].splice(g[1].indexOf('second')+1,0,'founders');if(!NAV_BASE.includes('founders'))NAV_BASE.push('founders');
 if(typeof HUES==='object')HUES.founders='59 130 246'})();
render=(old=>function(){const r=location.hash.slice(1).split('?')[0]||'home';
 try{if(S&&S.user&&!S.user.guest&&S.assistants&&S.assistants.length&&sessionStorage.getItem('orion.after')==='founders'&&r!=='founders'&&r!=='setup'&&r!=='join'){sessionStorage.removeItem('orion.after');location.hash='founders';return}}catch(e){}
 if(r==='founders'){document.querySelector('.tipc')?.remove();if(!S||!S.user)guestInit();stopDemo&&stopDemo();S.assistants.forEach(a=>{ensureWS(a);ensureSMS&&ensureSMS(a);ensurePrefs&&ensurePrefs(a)});document.getElementById('root').innerHTML=shell(r,foundersPage());document.title='Founding Supporters · Orion';try{hueApply();sigPaint();railGroups();wmApply()}catch(e){}return}
 return old()})(render);

/* ---------- voting on upcoming features (Pioneer and up) ---------- */
const VSAMPLE=[['ORN-SAMP01','Calendar sync with Outlook','Integrations',128],['ORN-SAMP02','Orion on Apple Watch','New Features',96],['ORN-SAMP03','Shared lists with family','New Features',74],['ORN-SAMP04','Custom wake word','Voice and Calling',51],['ORN-SAMP05','Orb colour studio','Orb and Visual Design',33]];
let VDATA=null;
function voteBody(){const can=!!FME?.vote,items=ONLINE()?(VDATA?.items||[]):VSAMPLE.map(([ref,title,category,votes])=>({ref,title,category,votes,mine:false}));
 if(ONLINE()&&!VDATA){API('/api/features').then(r=>{VDATA=r;rerender()}).catch(()=>{VDATA={items:[]};rerender()});return '<p class="small">Loading ideas…</p>'}
 return `<div class="card vt"><div class="vt-h"><div><h3>${ic('vote',18)} Vote on what's next</h3><p class="small">Ideas the team is weighing right now. The most-voted move up the roadmap.</p></div>${can?`<span class="pill ok">${badgeSVG('founder_'+FME.tier,15)} You can vote</span>`:`<a class="btn sm" href="#founders">${badgeSVG('founder_pioneer',15)} Pioneers vote</a>`}</div>
 ${items.length?`<ol class="vt-list">${items.map(x=>`<li><button class="vt-b${x.mine?' on':''}" data-a="fvote" data-v="${x.ref}" ${can?'':'aria-disabled="true"'} aria-pressed="${!!x.mine}" aria-label="Vote for ${esc(x.title)}">${ic('vote',15)}<b>${x.votes}</b></button><div><b>${esc(x.title)}</b><span>${esc(x.category)}</span></div></li>`).join('')}</ol>`:'<p class="small">No ideas are open for voting right now.</p>'}
 ${ONLINE()?'':'<p class="small">Sample ideas in this preview.</p>'}</div>`}
ideasPage=(old=>function(){let h=old();h=h.replace(/(<div class="itabs" role="tablist">[\s\S]*?)(<\/div>)/,`$1<button class="${ITAB==='vote'?'on':''}" data-a="ideatab" data-v="vote" role="tab">${ic('vote',15)} Vote</button>$2`);
 if(ITAB==='vote')h=h.replace(/(<div class="itabs" role="tablist">[\s\S]*?<\/div>)/,`$1${voteBody()}`);return h})(ideasPage);
ACT.fvote=async b=>{if(!FME?.vote){toast('Voting is for Pioneer and Visionary founders.');location.hash='founders';return}try{const r=await API(`/api/features/${b.dataset.v}/vote`,{method:'POST'});const it=VDATA?.items.find(x=>x.ref===b.dataset.v);if(it){it.mine=r.voted;it.votes=r.votes}rerender()}catch(e){toast(e.message)}};

/* ---------- early access in Settings (Pioneer and up) ---------- */
const LABS=[['voice_next','Next-generation voice','Try Orion\'s newest voice engine first.'],['team_live','Live Team up view','Watch both Orions work side by side.'],['orb_studio','Orb studio','Design your own orb colours and motion.']];
let LDATA=null;
function labsCard(){const can=!!FME?.early,on=id=>!!(LDATA?.labs||[]).find(l=>l.id===id&&l.on);
 if(ONLINE()&&can&&!LDATA){API('/api/labs').then(r=>{LDATA=r;rerender()}).catch(()=>{})}
 return `<section class="card ps" id="ps-labs"><div class="ch"><h3><span class="ptile">${ic('lab',15)}</span>Early access</h3>${can?`<span class="pill ok">${badgeSVG('founder_'+FME.tier,14)} Founder</span>`:''}</div>
 <p class="small" style="margin:-4px 0 12px">Experimental features, for Pioneer and Visionary founders. They may change before everyone gets them.</p>
 ${LABS.map(([id,n,d])=>`<div class="srow"><div><b>${n}</b><span class="small">${d}</span></div>${can?`<button class="sw${on(id)?' on':''}" data-a="flab" data-v="${id}" role="switch" aria-checked="${on(id)}" aria-label="${n}"><span class="small">toggle</span></button>`:`<span class="pill">Pioneer and up</span>`}</div>`).join('')}
 ${can?'':`<a class="btn sm" href="#founders" style="margin-top:12px">${ic('medal',14)} See Founding Supporter perks</a>`}</section>`}
ACT.flab=async b=>{const on=b.getAttribute('aria-checked')!=='true';try{await API('/api/labs',{method:'PUT',body:{id:b.dataset.v,on}});const l=(LDATA?.labs||[]).find(x=>x.id===b.dataset.v);if(l)l.on=on;rerender()}catch(e){toast(e.message)}};
render=(old=>function(){const r=old.apply(this,arguments);if(routeOf()==='prefs'&&!document.getElementById('ps-labs')){const all=document.querySelectorAll('section.ps'),acc=document.getElementById('ps-acct')||all[all.length-1];if(acc)acc.insertAdjacentHTML('afterend',labsCard())}return r})(render);
/* opening #founders directly (from an email, Stripe, or a shared link) lands on the page, not on sign-in */
{const h0=(window.__H0||'').slice(1).split('?')[0];if(h0==='founders'&&location.hash!==window.__H0)history.replaceState(null,'',window.__H0)}
render();
