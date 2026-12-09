/* ui26: a bigger design step.
   - The second Orion gets its own color (amethyst), and the pair visibly works together: a living beam of light between them.
   - Landing reorganized: hero with real "moments" around the orb → live demo → four modes → a bento of capabilities
     with small live visuals → Orion Plus, together → three steps and one clear call to action. */

/* ---------- the pair: sapphire + amethyst, joined by light ---------- */
plusPair=function(z=130,a='Orion',b='Your second Orion',na='',nb='',together=true){
 return `<div class="ppair2${together?' together':''}" style="--pz:${z}px"><div class="ppo">${orbAs(together?'thinking':'idle',z,'polaris')}<b>${esc(a)}</b>${na?`<span>${esc(na)}</span>`:''}</div>
  <div class="ppbeam" aria-hidden="true"><i></i><i></i><i></i><span>${together?'Working together':'Connected'}</span></div>
  <div class="ppo">${orbAs(together?'executing':'idle',z,'nebula')}<b>${esc(b)}</b>${nb?`<span>${esc(nb)}</span>`:''}</div></div>`};
plusMark=(z=22)=>`<span class="pmk" style="--z:${z}px" aria-hidden="true"><span class="pmk1">${markLogo('idle',z)}</span><i></i><span class="pmk2">${markLogo('idle',z)}</span></span>`;

/* ---------- landing ---------- */
const BENTO=[
 {w:2,h:'91 141 255',i:'sparkle',t:'Its own AI. Any model you like.',d:'Orion thinks on its own from day one. Connect Claude, ChatGPT or Gemini with your key if you want more.',v:()=>`<div class="bv models">${[['Orion','Default','91 141 255'],['Claude','Optional','217 130 91'],['ChatGPT','Optional','63 163 127'],['Gemini','Optional','124 112 255']].map(([n,s,c])=>`<span style="--c:${c}"><i></i><b>${n}</b><em>${s}</em></span>`).join('')}</div>`},
 {w:1,h:'176 128 255',i:'brain',t:'Memory you control',d:'Remembers what matters. Fix or delete anything.',v:()=>`<div class="bv mem"><span>${ic('brain',12)} Prefers short briefings</span><span>${ic('brain',12)} Sister's birthday: March 3</span><span class="pin">${ic('check',12)} Allergic to peanuts</span></div>`},
 {w:1,h:'60 200 130',i:'phone',t:'Talk, call or text',d:'In the app, on a call, or by text. Same Orion.',v:()=>`<div class="bv voice">${mark('listening',64)}<span class="vcall">${ic('phone',13)} On a call · 0:42</span></div>`},
 {w:1,h:'156 124 255',i:'flag',t:'Missions',d:'Give it a goal. It plans the steps and keeps you moving.',v:()=>`<div class="bv miss"><span class="mring" style="--p:62"><b>62%</b></span><div><span class="done">${ic('check',11)} Pick a name</span><span class="done">${ic('check',11)} Set up a website</span><span>Find first customers</span></div></div>`},
 {w:1,h:'250 190 90',i:'shield',t:'Real work, with your OK',d:'Works in your browser and files only after you approve.',v:()=>`<div class="bv appr"><b>Organize your Downloads?</b><span>Sorts 48 files into folders</span><div><em>Deny</em><strong>Approve</strong></div></div>`},
 {w:2,h:'64 190 230',i:'chart',t:'A workspace that builds itself',d:'Plans, charts, checklists and comparisons appear as you talk, and stay until you close them.',v:()=>`<div class="bv chart">${[['Rent',60,'91 141 255'],['Food',22,'64 190 230'],['Fun',11,'156 124 255'],['Travel',7,'60 200 130']].map(([l,p,c])=>`<div><span>${l}</span><i style="--w:${p}%;--c:${c}"></i><em>${p}%</em></div>`).join('')}</div>`}];
const MOMENTS=[['check','60 200 130','Reminder set','Pay rent · tonight 8 PM'],['flag','156 124 255','Plan ready','4 milestones, 14 steps'],['book','64 190 230','Research ready','5 sources, checked']];
function secOf(h,id){const k=h.indexOf(`id="${id}"`);if(k<0)return['',-1,-1];const st=h.lastIndexOf('<section',k),en=h.indexOf('</section>',k)+10;return[h.slice(st,en),st,en]}
landing=(old=>function(){let h=old();
 /* hero: moments from a real day float around the orb */
 h=h.replace('<div class="hstat" data-s="idle">',`<div class="hmom">${MOMENTS.map(([i,c,t,d],n)=>`<div class="mom m${n}" style="--c:${c}"><span>${ic(i,13)}</span><div><b>${t}</b><em>${esc(d)}</em></div></div>`).join('')}</div><div class="hstat" data-s="idle">`);
 /* pull the modes out of features into their own section */
 const lm=h.match(/<h3 class="sigsh"[\s\S]*?<\/h3>/),li=h.indexOf('<div class="lmodes"'),le=li<0?-1:h.indexOf('<p class="captrust">',li);
 let modes='';if(li>0&&le>0){modes=h.slice(li,le);h=h.slice(0,li)+h.slice(le)}if(lm)h=h.replace(lm[0],'');
 const modesSec=`<section class="band lsig" id="modes"><div class="wrap"><div class="lhd" data-rv><span class="eyebrow">Signature modes</span><h2>One Orion. Four ways to work.</h2><p class="sub">Switch anytime. The workspace, suggestions and the way Orion answers all adapt, and your conversation stays.</p></div>${modes}</div></section>`;
 /* bento instead of a flat grid */
 h=h.replace(/<div class="capg">[\s\S]*?<\/div>\s*<p class="captrust">/,`<div class="bento">${BENTO.map((b,n)=>`<div class="bt2 w${b.w}" data-rv style="--h:${b.h};--d:${(n%3)*80}ms"><div class="bthd"><span class="capi">${ic(b.i,18)}</span><div><b>${b.t}</b><p>${b.d}</p></div></div>${b.v()}</div>`).join('')}</div><p class="captrust">`);
 h=h.replace('<h2>Simple to start. Powerful as you grow.</h2>','<h2>Everything you need, nothing you don\'t.</h2>');
 /* how it works joins the final call to action */
 const [how,hs,he]=secOf(h,'how');let steps='';if(hs>0){const a1=how.indexOf('<div class="howg">'),a2=how.indexOf('<div class="howcta"');if(a1>0&&a2>a1)steps=how.slice(a1,a2);h=h.slice(0,hs)+h.slice(he)}
 h=h.replace('<section class="band final lfin"><div class="wrap">',`<section class="band final lfin"><div class="wrap">${steps?`<div class="finsteps" data-rv><div class="lhd"><span class="eyebrow">How it works</span><h2>From hello to handled in three steps.</h2></div>${steps}</div>`:''}`);
 /* order: hero, demo, modes, features, plus, final */
 const [demo]=secOf(h,'demo');h=h.replace(demo,demo+modesSec);
 h=h.replace('data-v="features">Features</a>','data-v="features">Features</a><a class="tl" href="#home" data-a="lgo" data-v="modes">Modes</a>');
 return h})(landing);

/* ---------- app: group the menu so it reads at a glance ---------- */
const NAVG=[['Assistant',['orion','ideas','missions','desktop','activity']],['Your life',['goals','decide','briefings','news','knowledge','memory']],['Connect',['phone','calls','history','integrations']],['Account',['second','assistant','prefs','more','admin']]];
function railGroups(){const rail=document.querySelector('.rail');if(!rail||rail.dataset.g)return;rail.dataset.g=1;const links=[...rail.querySelectorAll('a.nl')];if(!links.length)return;
 const key=a=>(a.getAttribute('href')||'').slice(1),mode=curSig();const first=new Set(['orion','ideas',...mode.nav]);
 /* the mode's areas lead; everything else is grouped */
 const box=document.createElement('div');box.className='navg';const top=document.createElement('div');top.className='ngrp';top.innerHTML=`<span class="ngh">${mode.name}</span>`;
 links.filter(a=>first.has(key(a))).forEach(a=>top.appendChild(a));box.appendChild(top);
 for(const [label,keys] of NAVG){const g=document.createElement('div');g.className='ngrp';g.innerHTML=`<span class="ngh">${label}</span>`;links.filter(a=>keys.includes(key(a))&&!first.has(key(a))).forEach(a=>g.appendChild(a));if(g.children.length>1)box.appendChild(g)}
 links.filter(a=>!a.parentElement.classList.contains('ngrp')).forEach(a=>top.appendChild(a));
 const me=rail.querySelector('.me');me?rail.insertBefore(box,me):rail.appendChild(box)}
render=(old=>function(){old();if(S&&S.user&&APP_ROUTES.includes(routeOf()))railGroups();if(routeOf()==='home')setTimeout(()=>{rvArm();nxKick()},0)})(render);
render.keep=true;render();

/* goals typed in chat become a real plan: milestones on screen, and a mission you can track */
brain=(old=>function(a,t,via){const s=String(t||'').trim(),m=s.match(/^(?:please\s+)?(?:help me|i want to|i need to|let's|lets)\s+((?:launch|start|plan|get ready|prepare|organi[sz]e|run|build|train|save|move|study|learn|find)\b.*)$/i)||s.match(/^((?:get ready for|run a|train for)\b.*)$/i);
 if(/^open missions$/i.test(s)){setTimeout(()=>location.hash='missions',400);return{r:'Opening Missions.',acts:[]}}
 if(!m||/\b(my (week|day)|calendar|schedule|inbox|downloads|folder)\b/i.test(s))return old(a,t,via);const goal=m[1].replace(/[?.!]+$/,''),tpl=(MTPL.find(([re])=>re.test(goal))||[0,MDEF])[1];
 const items=tpl.flatMap(([ms,steps])=>steps.map(x=>({t:`${ms}: ${x}`,done:false})));const p=addPanel(a,'check',via,{title:goal.replace(/^\w/,c=>c.toUpperCase()),data:{items}});
 let tracked=false;if(a===A()&&S.user){const mi={id:'mi'+Date.now(),objective:goal.replace(/^\w/,c=>c.toUpperCase()),status:'active',planner:'template',at:Date.now(),plan:tpl.map(([title,steps])=>({title,steps:steps.map(x=>({id:'s'+Math.random().toString(36).slice(2,9),title:x,done:false}))}))};mi.steps=mi.plan.flatMap(g=>g.steps);XS().missions.unshift(mi);tracked=true}
 save();return{r:`Here's a plan: ${tpl.length} milestones and ${items.length} steps, on your screen.${tracked?' I also saved it as a mission so you can track progress.':''}`,acts:[`Plan: ${tpl.length} milestones`],pid:p.id,opts:tracked?['Open Missions','Turn that into a timeline','Remind me to start tomorrow']:['Turn that into a timeline','Make that bigger']}})(brain);
