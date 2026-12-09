/* ui10: power. In-app calling up front, a live "everything Orion does" showcase, counters, animated bars. */

/* ---------- calling: in the app, on your phone, or by text ---------- */
dockHTML=(old=>function(a){let h=old(a);if(CALL.on)return h;
 return h.replace(/<button class="btn sm" data-a="callme" data-v="phone"([^>]*)>[\s\S]*?Call me<\/button>/,(m,attrs)=>`<button class="btn sm" data-a="callme" data-v="device"${attrs} title="Talk to Orion right here">${ic('mic',15)} Call</button>${isMobile()?`<button class="btn sm soft cphone" data-a="callme" data-v="phone"${attrs} aria-label="Have Orion call your phone" title="Have Orion call your phone">${ic('phone',15)}</button>`:''}`)
  .replace('<button data-a="callme" data-v="phone">',`<button data-a="callme" data-v="device">${ic('mic',18)}<span>Call in the app<small>Talk right here. Nothing to dial.</small></span></button><button data-a="callme" data-v="phone">`)})(dockHTML);
/* drop the old duplicate "Talk on this laptop" row now that "Call in the app" leads */
dockHTML=(old=>function(a){const h=old(a);return h.replace(/<button data-a="callme" data-v="device"><svg[^]*?<span>Talk on this laptop[\s\S]*?<\/button>/,'')})(dockHTML);

/* ---------- landing: power showcase ---------- */
const PCOUNT=[[38,'calls handled'],[214,'texts sent'],[61,'reminders kept'],[27,'visuals built']];
function powerHTML(){const tile=(cls,ico,k,t,body)=>`<div class="bt ${cls} rv"><div class="pth"><span class="pti">${ic(ico,16)}</span><span class="ptk">${k}</span></div><h3>${t}</h3>${body}</div>`;
 const bars=[42,68,55,80,47,72,60].map((v,i)=>`<i style="--h:${v}%;--d:${i*70}ms"><b>${'MTWTFSS'[i]}</b></i>`).join('');
 return `<section class="pw" id="power"><div class="wide"><div class="center rv"><span class="eyebrow">Everything, working together</span><h2>One assistant.<br><span class="gr">Serious power.</span></h2><p class="sub">Calls, texts, live visuals, memory, research and planning, all connected and running in the background so you don't have to.</p></div>
 <div class="pcount rv">${PCOUNT.map(c=>`<div><b data-n="${c[0]}">0</b><span>${c[1]}</span></div>`).join('')}<p>In one sample week with the demo data</p></div>
 <div class="bento">
 ${tile('t-call','mic','Call','Talk to it, live',`<div class="pcall"><div class="pcl">${mark('speaking',58)}<div><b>Orion</b><span class="ptimer">In the app · <em>0:00</em></span></div></div><div class="pways"><span class="on">${ic('mic',13)} In the app</span><span>${ic('phone',13)} Your phone</span><span>${ic('msg',13)} Text</span></div><div class="ptx"><p><span>You</span>Move my workout to 7 and text me the list.</p><p><span>Orion</span>Done. Workout's at 7, and the list is in your messages.</p></div></div>`)}
 ${tile('t-text','msg','Text','Texts like a person',`<div class="ptext"><div class="b me">running late, push my 3pm?</div><div class="b o">Moved to 3:30 and told Sam.</div><div class="b o typing"><i></i><i></i><i></i></div></div>`)}
 ${tile('t-bars','chart','Visuals','Live charts, on request',`<div class="pbars">${bars}</div><span class="small pbl">Spending this week · updating live</span>`)}
 ${tile('t-mem','sparkle','Memory','Remembers what matters',`<div class="pmem">${['Prefers morning workouts','Mom\'s birthday · Mar 3','Allergic to peanuts','Saving for Japan','Hates early meetings'].map((x,i)=>`<span style="--d:${i*.6}s">${x}</span>`).join('')}</div>`)}
 ${tile('t-goal','target','Goals','Goals that track themselves',`<div class="pgoal"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="32" class="g0"/><circle cx="40" cy="40" r="32" class="g1"/></svg><div><b class="pgv">0%</b><span>Japan fund · on pace</span></div></div>`)}
 ${tile('t-res','book','Research','Answers you can act on',`<div class="pres"><div class="q">What should I eat for more energy?</div>${['Eat regular meals; don\'t skip breakfast','Pair whole grains with protein','Drink water through the day'].map((x,i)=>`<div class="f" style="--d:${.4+i*.5}s">${ic('check',13)}${x}</div>`).join('')}<span class="small">Turned into a 4-day meal plan</span></div>`)}
 ${tile('t-day','cal','Planning','Plans your day around you',`<div class="pday">${[['9:00','Design review'],['12:00','Dentist'],['3:30','Call with Sam'],['7:00','Workout']].map((x,i)=>`<div><time>${x[0]}</time><span>${x[1]}</span></div>`).join('')}<i class="now"></i></div>`)}
 </div></div></section>`}

landing=(old=>function(){let h=old();const heroEnd=h.indexOf('</section>')+10;h=h.slice(0,heroEnd)+powerHTML()+h.slice(heroEnd);
 h=h.replace(/<h2>Call\. Text\. Ask\.<br>Get things moving\.<\/h2><p class="sub">[^<]*<\/p>/,'<h2>Call it in the app.<br>Or on your phone. Or text it.</h2><p class="sub">Tap Call to talk to Orion right in the app or website. Have it ring your phone when you\'re on the go. Or just text it like you\'d text a friend.</p>');
 h=h.replace(`<div class="rv">${ic('msg',20)}<span style="display:block">Send instructions by text</span></div>`,`<div class="rv">${ic('mic',20)}<span style="display:block">Call right in the app</span></div><div class="rv">${ic('msg',20)}<span style="display:block">Send instructions by text</span></div>`);
 h=h.replace(`<div class="rv">${ic('users',20)}<span style="display:block">A second Orion for someone else</span></div>`,'');
 h=h.replace('<a class="tl" href="#workspace">Workspace</a>','<a class="tl" href="#power">Features</a><a class="tl" href="#workspace">Workspace</a>');
 return h})(landing);
FAQS.splice(3,0,['Can I call Orion from the app?','Yes. Tap Call to talk to Orion right in the app or website, no phone number needed. You can also have it call your phone, or text it anytime.']);

/* motion for the showcase */
let PW_T=null;
function pwStart(){clearInterval(PW_T);const sec=document.getElementById('power');if(!sec)return;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.disconnect();sec.classList.add('go');
  sec.querySelectorAll('.pcount b').forEach(b=>{const n=+b.dataset.n,t0=performance.now();const f=now=>{const k=Math.min(1,(now-t0)/1600),v=Math.round(n*(1-Math.pow(1-k,3)));b.textContent=v;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
  const g=sec.querySelector('.pgoal .g1'),gv=sec.querySelector('.pgv');if(g){const C=2*Math.PI*32;g.style.strokeDasharray=C;g.style.strokeDashoffset=C;requestAnimationFrame(()=>{g.style.strokeDashoffset=C*(1-.72)});const t0=performance.now();const f=now=>{const k=Math.min(1,(now-t0)/1800);gv.textContent=Math.round(72*(1-Math.pow(1-k,3)))+'%';if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}),{threshold:.2});
 io.observe(sec);
 let sec0=0;PW_T=setInterval(()=>{if(!document.getElementById('power')){clearInterval(PW_T);return}
  sec0++;const tm=sec.querySelector('.ptimer em');if(tm)tm.textContent=`${Math.floor(sec0/60)}:${String(sec0%60).padStart(2,'0')}`;
  if(sec0%3===0)sec.querySelectorAll('.pbars i').forEach(i=>i.style.setProperty('--h',(30+Math.round(Math.random()*62))+'%'));
  if(sec0%5===0){const tx=sec.querySelector('.ptext');if(tx){tx.classList.remove('loop');void tx.offsetWidth;tx.classList.add('loop')}}},1000)}
render=(old=>function(){old();if((location.hash.slice(1)||'home')==='home')pwStart();else clearInterval(PW_T)})(render);
render();
document.addEventListener('scroll',()=>{const n=document.querySelector('.lnav'),pw=document.getElementById('power');if(n&&pw&&pw.getBoundingClientRect().bottom>52&&pw.getBoundingClientRect().top<52)n.classList.add('dk')},{passive:true});
