/* ui14: "one request, done everywhere" showcase (replaces the counters), a real laptop + phone demo, and polish. */

const PFLOW=[
 {ch:'call',chl:'On a call',ask:'Move my workout to 7 and text me the list.',acts:[['cal','Calendar','Workout moved to 7:00 PM'],['msg','Text','Shopping list sent to your phone'],['clock','Reminder','Leave at 6:40 PM']]},
 {ch:'text',chl:'By text',ask:'remind me to pay rent friday',acts:[['clock','Reminder','Friday at 9:00 AM'],['cal','Calendar','Added to Friday'],['check','Done','Confirmed by text']]},
 {ch:'chat',chl:'In chat',ask:'Plan dinners for this week.',acts:[['note','Meal plan','7 dinners on your screen'],['check','Checklist','Shopping list ready'],['msg','Text','Sent to your phone']]}];
function pflowHTML(){const x=PFLOW[0];return `<div class="pflow rv" id="pflow"><div class="pfa"><span class="pfch c-${x.ch}" id="pfch">${ic(x.ch==='call'?'phone':x.ch==='text'?'msg':'chat',13)} ${x.chl}</span><p class="pfq"><span id="pfq"></span><i class="pfcur"></i></p></div>
 <div class="pfarrow" aria-hidden="true"><span></span><em class="pfdot"></em><span></span></div>
 <div class="pfb"><span class="pfl">Orion takes care of it</span><div class="pfacts" id="pfacts">${x.acts.map(a=>`<div class="pfact"><span class="pfi">${ic(a[0],15)}</span><span><b>${a[1]}</b>${a[2]}</span>${ic('check',15)}</div>`).join('')}</div></div></div>`}
let PF_T=null,PF_I=0;
function pflowRun(){clearTimeout(PF_T);const box=document.getElementById('pflow');if(!box)return;const q=document.getElementById('pfq'),acts=document.getElementById('pfacts'),ch=document.getElementById('pfch');
 const x=PFLOW[PF_I%PFLOW.length];PF_I++;ch.className='pfch c-'+x.ch;ch.innerHTML=`${ic(x.ch==='call'?'phone':x.ch==='text'?'msg':'chat',13)} ${x.chl}`;
 acts.innerHTML=x.acts.map(a=>`<div class="pfact"><span class="pfi">${ic(a[0],15)}</span><span><b>${a[1]}</b>${a[2]}</span>${ic('check',15)}</div>`).join('');q.textContent='';box.classList.remove('done');
 let k=0;const type=()=>{if(!document.getElementById('pflow'))return;q.textContent=x.ask.slice(0,++k);if(k<x.ask.length)PF_T=setTimeout(type,34);else{box.classList.add('think');PF_T=setTimeout(()=>{box.classList.remove('think');
  [...acts.children].forEach((c,i)=>setTimeout(()=>c.classList.add('in'),i*420));PF_T=setTimeout(pflowRun,4200)},900)}};PF_T=setTimeout(type,500)}

/* real laptop + phone demo */
function devicesHTML(cls){const ev=[[0,1,2,'Design review','b'],[1,3,2,'Dentist','o'],[2,0,1,'Gym','g'],[3,2,2,'Call with Sam','v'],[4,1,1,'Lunch','o'],[4,3,2,'Workout','g']];
 const cal=`<div class="dcal">${['Mon','Tue','Wed','Thu','Fri'].map((d,i)=>`<div><span>${d}</span>${ev.filter(e=>e[0]===i).map(e=>`<i class="e-${e[4]}" style="--r:${e[1]};--h:${e[2]}">${e[3]}</i>`).join('')}</div>`).join('')}</div>`;
 const donut=`<div class="ddon"><div class="ring2"><b>$2,410</b><span>this month</span></div><ul><li><i style="background:#3b82f6"></i>Rent<em>60%</em></li><li><i style="background:#22b8cf"></i>Food<em>22%</em></li><li><i style="background:#7c6cf2"></i>Fun<em>11%</em></li><li><i style="background:#2fb57c"></i>Travel<em>7%</em></li></ul></div>`;
 return `<section class="${cls}" id="devices"><div class="wrap"><div class="center rv"><span class="eyebrow">Laptop and phone</span><h2>Made for the screen you're on.</h2><p class="sub">Side by side on your laptop. One swipe away on your phone. Same Orion, same memory.</p></div>
 <div class="dshow">
  <div class="dlap rv"><div class="dlid"><div class="dscr"><div class="dbar"><i></i><i></i><i></i><span>Orion</span></div><div class="dapp">
   <div class="dchat"><div class="dmsg me">Plan my week and show my spending</div><div class="dmsg o">${mark('speaking',18)}<span>Done. Your week and budget are on screen. Rent is 60% of spending.</span></div><div class="dcallpill">${ic('phone',12)} Talking on your phone · mic off here</div></div>
   <div class="dcanvas"><div class="dp dp1"><h5>${ic('cal',12)} This week</h5>${cal}</div><div class="dp dp2"><h5>${ic('chart',12)} Spending</h5>${donut}</div></div>
  </div></div></div><div class="dbase"></div>
  <ul class="dlist"><li>${ic('grid',16)}Panels side by side, or focus on one</li><li>${ic('expand',16)}Drag to rearrange, resize from a corner</li><li>${ic('phone',16)}Talk on your phone while it works here</li></ul></div>
  <div class="dph rv"><div class="dphone"><span class="disl"></span><div class="dpscr"><div class="dptop">${mark('idle',22)}<b>Orion</b></div>
   <div class="dmsg me">How's my Japan fund?</div><div class="dmsg o"><span>You're at 58%, on pace for April.</span></div>
   <div class="dsheet"><i class="dgrab"></i><div class="dtrack"><div class="dcard"><h5>Japan fund</h5><div class="dring"><b>58%</b></div><span>$1,160 of $2,000</span></div><div class="dcard"><h5>This week</h5><div class="dmini">${[42,68,55,80,74].map((v,i)=>`<i style="--h:${v}%"></i>`).join('')}</div><span>Spending by day</span></div></div><div class="ddots"><i></i><i></i></div></div>
  </div></div>
  <ul class="dlist"><li>${ic('layers',16)}Details slide up from the bottom</li><li>${ic('repeat',16)}Swipe between them with one thumb</li><li>${ic('chat',16)}Keep chatting while you look</li></ul></div>
 </div></div></section>`}

landing=(old=>function(){let h=old();
 h=h.replace(/<div class="pcount rv">[\s\S]*?<p>[^<]*<\/p><\/div>/,pflowHTML());
 const m=h.match(/<section class="([^"]*)" id="devices">[\s\S]*?<\/section>/);if(m)h=h.replace(m[0],devicesHTML(m[1]));
 return h})(landing);
render=(old=>function(){old();if((location.hash.slice(1)||'home')==='home'){PF_I=0;setTimeout(pflowRun,300)}else clearTimeout(PF_T)})(render);
render();
FEATS.forEach(f=>{if(/evidence says/.test(f[3]))f[3]='What the evidence says, with sources when they matter.'});
render();
shell=(old=>function(r,inner){return old(r,inner).replace('<a class="btn sm" href="#join">Create your free assistant</a></div>','<a class="btn sm" href="#join"><span class="lgx">Create your free assistant</span><span class="smx">Sign up free</span></a></div>')})(shell);
render();
shell=(old=>function(r,inner){return old(r,inner).replace('</b> Nothing here is saved to an account.</span>','</b><span class="gx"> Nothing here is saved to an account.</span></span>')})(shell);
render();
