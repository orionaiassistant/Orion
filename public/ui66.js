/* ui66: email is a headline feature, sign-up is a simple email link, and updates feel polished.
   - Homepage: a "New" chip in the hero and an email card leading the features.
   - Live sign-up / sign-in: no password. Orion emails a link (and a welcome email for new people).
   - "New version" notice: a calm card with the Orion mark, a one-tap update and "Later". */
(()=>{
/* ---------- email up front ---------- */
function emailHighlights(){const hero=document.querySelector('.lhero');if(!hero)return;
 const eb=hero.querySelector('.eyebrow');if(eb&&!hero.querySelector('.new-chip')){eb.insertAdjacentHTML('beforebegin',`<a class="new-chip" href="#home" data-a="lgo" data-v="demo"><em>New</em>${ic('mail',14)} Orion can email you reminders ${ic('arrow',13)}</a>`)}
 const feat=document.getElementById('features');if(feat&&!feat.querySelector('.ef-card')){const grid=feat.querySelector('.lhd');if(grid)grid.insertAdjacentHTML('afterend',`<div class="ef-card"><div class="ef-tx"><span class="ef-ico">${ic('mail',20)}</span><em class="ef-new">New</em><h3>Reminders that land in your inbox.</h3><p>Just say "Email me a reminder to pay rent Friday at 9." Orion sends it right on time, so nothing slips, even when the app is closed.</p><ul><li>${ic('check',14)} Reminders and to-dos by email</li><li>${ic('check',14)} Schedule them minutes or months ahead</li><li>${ic('check',14)} Only ever sent to your own address</li></ul></div>
  <div class="ef-mock" aria-hidden="true"><div class="ef-bar"><i></i><i></i><i></i><span>Inbox</span></div>${[['Reminder: pay rent','Friday · 9:00 AM','now'],['Call Mom','Sunday · 5:00 PM','Sun'],['Your week, planned','Monday · 8:00 AM','Mon']].map(([t,s,w],i)=>`<div class="ef-row${i?'':' fresh'}"><img src="email-logo.png" alt="" width="34" height="34"><div><b>Orion</b><span>${t}</span><small>${s}</small></div><em>${w}</em></div>`).join('')}</div></div>`)}}
/* ---------- passwordless sign-up and sign-in on the live site ---------- */
function authTidy(){if(!ONLINE())return;const f=document.querySelector('form[data-form="auth"]');if(!f||f.dataset.pl)return;f.dataset.pl=1;
 const pw=f.querySelector('input[type="password"]');if(pw){const wrap=pw.closest('.fld')||pw.parentElement;wrap&&wrap.remove()}
 const join=f.dataset.mode==='join';const btn=f.querySelector('button[type="submit"],button:not([type])');if(btn)btn.textContent=join?'Create my Orion':'Email me a sign-in link';
 btn&&btn.insertAdjacentHTML('afterend',`<p class="small pl-note">${ic('mail',13)} ${join?'No password needed. We\'ll email you a welcome and a link to confirm.':'We\'ll email you a link. No password to remember.'}</p>`)}
document.addEventListener('submit',e=>{const f=e.target;if(!ONLINE()||!f.dataset||f.dataset.form!=='auth')return;
 const d=Object.fromEntries(new FormData(f)),join=f.dataset.mode==='join',email=String(d.email||'').trim();if(!email)return;
 if(!join){e.preventDefault();e.stopImmediatePropagation();API('/api/signin',{method:'POST',body:{email}}).then(r=>{const c=f.closest('.card')||f;c.innerHTML=`<div class="pl-sent">${ic('mail',28)}<h2>Check your email</h2><p>We sent a sign-in link to <b>${esc(email)}</b>. It works for 20 minutes.</p><a class="btn ghost" href="#home">Back to Orion</a></div>`}).catch(x=>toast(x.message||'Could not send the link. Try again.'));return}
 API('/api/signin',{method:'POST',body:{email,name:String(d.name||'').trim(),welcome:true}}).then(()=>setTimeout(()=>toast('Welcome! We emailed you a link to confirm your address.'),900)).catch(()=>{})},true);
/* ---------- the update notice ---------- */
const upd=()=>{const n=document.querySelector('.upd-note:not(.u2)');if(!n)return;n.classList.add('u2');
 n.innerHTML=`<span class="u2-mark">${mark('idle',30)}</span><div class="u2-tx"><b>A fresh version of Orion is ready</b><span>Update in a second. Nothing you've done is lost.</span></div><button class="u2-later" aria-label="Later">Later</button><button class="u2-go">${ic('undo',14)}Update</button>`;
 n.querySelector('.u2-go').onclick=()=>{n.classList.add('going');setTimeout(()=>location.reload(),250)};n.querySelector('.u2-later').onclick=()=>{n.classList.add('bye');setTimeout(()=>n.remove(),300)}};
Object.assign(ICP,{undo:'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7'});
new MutationObserver(upd).observe(document.body,{childList:true});
const run=()=>{try{emailHighlights();authTidy()}catch(e){}};
render=(o=>function(){const r=o.apply(this,arguments);run();return r})(render);
new MutationObserver(run).observe(document.getElementById('root'),{childList:true});
try{render()}catch(e){}
})();
