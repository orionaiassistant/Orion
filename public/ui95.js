/* ui95: finishing touches from the design audit.
   - Streaks uses the same side menu as every other page.
   - Orion's first hello no longer mentions phone calls (they aren't live yet).
   - Goals: a friendly first goal with tap-to-fill examples.
   - "Orion is thinking…" with a soft shimmer and steps, so waiting feels shorter.
   - Add Orion to your home screen: one tap on Android/desktop, simple steps on iPhone. Opens to chat, with shortcuts. */
(()=>{
/* 1. one side menu everywhere */
new MutationObserver(()=>{try{const asw=document.querySelector('.rail .asw');if(asw&&!asw.dataset.p&&S&&S.user&&typeof paintSwitcher==='function')paintSwitcher()}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});
/* 2. honest first hello */
const OLD=/Talk to me here or on the phone; it's the same me either way\./;
function hello(){let ch=false;try{(S.assistants||[]).forEach(a=>{const m=a.chat&&a.chat[0];if(m&&m.w==='j'&&OLD.test(m.t)){m.t=m.t.replace(OLD,'Type or talk, whichever you like.');ch=true}});if(ch){try{save()}catch(e){}}}catch(e){}return ch}
/* 3. goals: first goal, made easy */
const EX=[['Save $500 for a trip','Money',500,0,'$'],['Read 12 books this year','Education',12,0,'books'],['Run a 5K','Fitness',5,0,'km'],['Learn 200 Spanish words','Education',200,0,'words'],['Drink 8 glasses of water a day','Health and habits',8,0,'glasses']];
function goalsEmpty(){if(routeOf()!=='goals')return;const e=document.querySelector('.main .c8 .empty');if(!e||e.dataset.ds)return;e.dataset.ds='1';e.classList.add('ge');
 e.innerHTML=`<span class="ge-i">${ic('target',22)}</span><b>Set your first goal</b><span>Pick one to start, change anything, then tap Add goal. Orion works out the pace and tells you when you slip.</span><div class="ge-x">${EX.map((x,i)=>`<button type="button" data-ge="${i}">${esc(x[0])}</button>`).join('')}</div>`}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-ge]');if(!b)return;const x=EX[+b.dataset.ge];const set=(id,v)=>{const el=document.getElementById(id);if(el){el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}};
 set('gt',x[0]);const c=document.getElementById('gc');if(c){c.value=x[1];c.dispatchEvent(new Event('change',{bubbles:true}))}set('gta',x[2]);set('gcu',x[3]);set('gu',x[4]);
 const f=document.getElementById('gt');f&&f.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>f&&f.focus(),300);b.parentElement.querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===b))});
/* 4. thinking */
msgHTML=(old=>function(a,m,i,last){if(m&&m.w==='j'&&typeof SRV_MARK!=='undefined'&&String(m.t).startsWith(SRV_MARK))
 return `<div class="mj"><div class="dmsg o th">${mark('thinking',24,true)}<div class="th-b"><span class="th-l"><span>Orion is thinking</span><span>Working on it</span><span>Putting it together</span><span>Almost there</span></span><span class="th-dots"><i></i><i></i><i></i></span></div></div></div>`;
 return old.apply(this,arguments)})(msgHTML);
/* 5. add to home screen */
let deferred=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;paintInstall()});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const ios=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)&&!/crios|fxios/i.test(navigator.userAgent);
function paintInstall(){if(standalone())return;if(routeOf()!=='more')return;const m=document.querySelector('.ds-more');if(!m||m.querySelector('.ds-inst'))return;if(!deferred&&!ios())return;
 m.insertAdjacentHTML('afterbegin',`<button class="ds-inst" data-a="dsinstall"><span class="ds-ii">${typeof brandMark==='function'?brandMark(40):''}</span><span class="ds-t"><b>Add Orion to your home screen</b><span>Opens straight to chat, like an app. Free.</span></span><span class="ds-ib">${deferred?'Add':'How'}</span></button>`)}
ACT.dsinstall=async()=>{if(deferred){deferred.prompt();try{const r=await deferred.userChoice;if(r.outcome==='accepted'){toast('Orion is on your home screen');document.querySelector('.ds-inst')?.remove()}}catch(e){}deferred=null;return}
 const s=document.createElement('div');s.className='ds-sheet';s.innerHTML=`<div class="ds-sh"><b>Add Orion to your iPhone</b><ol><li>Tap <span class="ds-k">${ic('share',15)||'Share'}</span> Share at the bottom of Safari.</li><li>Scroll and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Orion opens straight to chat.</li></ol><button class="btn" data-a="dsclose">Got it</button></div>`;document.body.appendChild(s);requestAnimationFrame(()=>s.classList.add('in'))};
ACT.dsclose=()=>{const s=document.querySelector('.ds-sheet');if(s){s.classList.remove('in');setTimeout(()=>s.remove(),250)}};
/* shortcut: #orion?remind */
function shortcut(){if(/[?&]remind/.test(location.hash)){history.replaceState(null,'','#orion');setTimeout(()=>{const b=document.querySelector('.convo textarea, textarea[placeholder*="Message"]');if(b){b.value='Remind me to ';b.focus()}},500)}}
render=(o=>function(){hello();const r=o.apply(this,arguments);try{if(hello()&&typeof rMsgs==='function')rMsgs();goalsEmpty();paintInstall();shortcut()}catch(e){}return r})(render);
new MutationObserver(()=>{try{if(routeOf()==='goals'&&document.querySelector('.main .c8 .empty:not([data-ds])'))goalsEmpty()}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});
try{render()}catch(e){}
})();
