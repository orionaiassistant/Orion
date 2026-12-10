/* ui49: a simpler "See Orion at work", a cleaner Today's focus, and shorter replies where the card already shows the details. */

/* ---------- 1. See Orion at work: three clear examples, no mode picker ---------- */
const EX_SHORT=[['cal','Plan my day'],['spark','Launch an idea'],['chart','Build a budget']];
function exTidy(){const ch=document.querySelector('.ldemo .dchips');if(!ch)return;const head=document.querySelector('.ldemo .dhead');
 if(head&&ch.previousElementSibling!==head)head.after(ch);
 ch.classList.add('ex3');ch.setAttribute('role','tablist');
 document.querySelectorAll('.ldemo .db').forEach(d=>{const t=d.firstChild;if(t&&t.nodeType===3&&/^Your top 3 for today:/.test(t.nodeValue))t.nodeValue='Here\'s your focus for today: 3 things, picked from your goals and reminders. Tick them off as you go.'});
 ch.querySelectorAll('button.chip').forEach((b,i)=>{if(b.dataset.short)return;const s=EX_SHORT[i];if(!s)return;b.dataset.short=1;b.title=b.textContent.trim();b.setAttribute('role','tab');b.innerHTML=`${ic(s[0],16)}<span>${s[1]}</span>`})}
new MutationObserver(()=>{try{exTidy()}catch(e){}}).observe(document.body,{childList:true,subtree:true});
landing=(old=>function(){return old().replace(/Hand-picked examples from each mode, built by the real Orion engine\.\s*Pick a mode, then pick an example\./,'Tap an example and watch the real Orion engine build it.')})(landing);

/* ---------- 2. shorter replies when a card already shows everything ---------- */
brain=(old=>{const f=function(a,t,via){const r=old(a,t,via);if(r&&typeof r.r==='string'&&/^Your top 3 for today:/.test(r.r)){const n=(r.r.match(/\d\)/g)||[]).length||3;r.r=`Here's your focus for today: ${n} thing${n===1?'':'s'}, picked from your goals and reminders. Tick them off as you go.`}return r};f.base=old.base||old;return f})(brain);

/* ---------- 3. Today's focus: a satisfying tick ---------- */
let TF_JUST=null;
if(ACT.chk)ACT.chk=(old=>function(b){TF_JUST=b.dataset.pid+':'+b.dataset.i;setTimeout(()=>{TF_JUST=null},900);return old.apply(this,arguments)})(ACT.chk);
REG.check.render=(old=>function(a,p){let h=old(a,p);if(TF_JUST&&TF_JUST.startsWith(p.id+':')){const i=+TF_JUST.split(':')[1],parts=h.split('<li class="tf-i');if(parts[i+1])parts[i+1]=' just'+parts[i+1];h=parts.join('<li class="tf-i')}return h})(REG.check.render);

/* ---------- 4. sign-up and sign-in: no demo-account link; no preview note on the live site ---------- */
function authTidy(){const r=routeOf&&routeOf();if(r!=='join'&&r!=='signin')return;
 document.querySelectorAll('a[data-a="demo"]').forEach(a=>{const prev=a.previousSibling;if(prev&&prev.nodeType===3)prev.nodeValue=prev.nodeValue.replace(/\s*·\s*$/,'');a.remove()});
 if(ONLINE())document.querySelectorAll('p.small').forEach(p=>{if(/^Demo build:/.test(p.textContent.trim()))p.remove()})}
render=(old=>function(){const r=old.apply(this,arguments);try{authTidy()}catch(e){}return r})(render);
render();
