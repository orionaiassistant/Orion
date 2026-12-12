/* ui75: Contact support. A calm form that lands straight in the admin panel (Feedback → Support).
   Reachable from the menu, Settings, More, and the website footer. */
(()=>{
const TYPES=[['Bug report','Something isn\'t working','x'],['Account problem','Signing in, password, account','lock'],['Billing question','Plus, Founders, payments','chart'],['Something else','Anything at all','chat']];
let SUP={type:'Bug report',sent:null};
function page(){const signed=S&&S.user&&S.user.email;if(SUP.sent)return `<div class="sp"><div class="sp-done"><span class="sp-ok">${ic('check',26)}</span><h1>Thanks, we got it</h1><p>Your message is in. Reference <b>${esc(SUP.sent)}</b>. We'll reply to ${signed?`<b>${esc(S.user.email)}</b>`:'the email you gave'} as soon as we can.</p><div class="sp-acts"><a class="btn" href="#orion">Back to Orion</a><button class="btn ghost" data-a="supnew">Send another</button></div></div></div>`;
 return `<div class="sp"><div class="sp-head"><span class="sp-ico">${ic('chat',22)}</span><h1>Contact support</h1><p>Tell us what's going on. A real person reads every message.</p></div>
 <form class="sp-f" data-form="support"><div class="sp-types" role="radiogroup" aria-label="What is this about?">${TYPES.map(([t,d,i])=>`<button type="button" role="radio" aria-checked="${SUP.type===t}" class="sp-t${SUP.type===t?' on':''}" data-a="suptype" data-v="${t}"><span>${ic(i,16)}</span><b>${t}</b><em>${d}</em></button>`).join('')}</div>
  <label class="fld"><span>Subject</span><input name="subject" maxlength="120" required placeholder="A few words about it"></label>
  <label class="fld"><span>Details</span><textarea name="body" rows="5" maxlength="4000" required placeholder="What happened, and what did you expect? Steps help a lot."></textarea></label>
  ${signed?`<p class="sp-me">${ic('mail',14)} We'll reply to <b>${esc(S.user.email)}</b></p>`:`<label class="fld"><span>Your email</span><input name="email" type="email" required autocomplete="email" placeholder="So we can reply"></label>`}
  <input name="website" tabindex="-1" autocomplete="off" class="sp-hp" aria-hidden="true">
  <p class="au-err" hidden></p><button class="btn lg sp-go">Send message</button></form>
 <p class="sp-alt">Have an idea instead? <a href="#ideas">Suggest a feature</a></p></div>`}
ACT.suptype=b=>{SUP.type=b.dataset.v;document.querySelectorAll('.sp-t').forEach(x=>{const on=x.dataset.v===SUP.type;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)})};
ACT.supnew=()=>{SUP.sent=null;rerender()};
document.addEventListener('submit',async e=>{const f=e.target;if(!f.dataset||f.dataset.form!=='support')return;e.preventDefault();const d=Object.fromEntries(new FormData(f)),err=f.querySelector('.au-err'),btn=f.querySelector('.sp-go');
 const show=m=>{err.textContent=m;err.hidden=!m};show('');
 if(String(d.subject||'').trim().length<4||String(d.body||'').trim().length<10){show('Add a short subject and a few details.');return}
 btn.disabled=true;btn.innerHTML='<span class="spin70"></span> Sending…';
 if(!ONLINE()){setTimeout(()=>{SUP.sent='SUP-PREVIEW';rerender()},500);return}
 try{const r=await fetch('/api/support',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Orion':'1'},body:JSON.stringify({type:SUP.type,subject:d.subject,body:d.body,email:d.email||(S.user&&S.user.email)||'',website:d.website||''})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Could not send. Try again.');SUP.sent=j.ref||'received';rerender();window.scrollTo(0,0)}
 catch(x){btn.disabled=false;btn.textContent='Send message';show(x.message)}});
/* the route */
render=(o=>function(){if(location.hash.replace(/\?.*/,'')==='#support'&&!(S&&S.user)){const root=document.getElementById('root');root.innerHTML=`<div class="auth"><div class="form sp-solo"><div class="card"><a class="brand" href="#home">${brandMark(28)}<span>Orion</span></a>${page()}</div></div></div>`;return}
 if(location.hash.replace(/\?.*/,'')==='#support'){const r=o.apply(this,arguments);const main=document.querySelector('.main');if(main&&!main.querySelector('.sp')){const top=main.querySelector('.mtop');main.innerHTML=(top?top.outerHTML:'')+page()}else if(main){const sp=main.querySelector('.sp');const fresh=page();if(SUP.sent&&!sp.querySelector('.sp-done'))sp.outerHTML=fresh}return r}
 const r=o.apply(this,arguments);try{links()}catch(e){}return r})(render);
/* ways in */
function links(){const nav=document.querySelector('.side nav, nav');document.querySelectorAll('.ngrp').forEach(g=>{const h=g.querySelector('.ngh');if(h&&/^Account$/i.test(h.textContent.trim())&&!g.querySelector('a[href="#support"]')){const ref=g.querySelector('a[href="#prefs"]')||g.querySelector('a');if(ref){const a=ref.cloneNode(true);a.setAttribute('href','#support');a.classList.remove('on','active');a.removeAttribute('aria-current');const ico=a.querySelector('svg');if(ico)ico.outerHTML=ic('chat',18);[...a.childNodes].forEach(n=>{if(n.nodeType===3&&n.nodeValue.trim())n.nodeValue='Contact support'});const sp=a.querySelector('span:not(.nico):last-child');if(sp&&!/Contact/.test(a.textContent))sp.textContent='Contact support';ref.after(a)}}});
 const more=document.querySelector('.main .list');if(routeOf()==='more'&&more&&!more.querySelector('a[href="#support"]'))more.insertAdjacentHTML('beforeend',`<a class="li" href="#support" style="color:var(--ink)"><span class="row">${ic('chat',18)} Contact support</span></a>`);
 const ft=document.querySelector('footer');if(ft&&!ft.querySelector('a[href="#support"]')){const a=ft.querySelector('a[href="#privacy"],a[href="#terms"]');if(a)a.insertAdjacentHTML('afterend',` <a href="#support">Contact support</a>`)}}
window.addEventListener('hashchange',()=>{if(location.hash==='#support'){SUP.sent=null;setTimeout(()=>render(),0)}});
{const h0=window.__H0||'';if(h0==='#support'&&location.hash!==h0)history.replaceState(null,'',h0)}
try{render()}catch(e){}
})();
