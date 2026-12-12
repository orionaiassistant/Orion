/* ui71: real accounts on the live site.
   Sign up: name, email, password. Log in: email, password. Forgot password: a secure, one-time email link.
   Passwords are only ever sent to Orion's server over HTTPS and stored hashed; they never stay in the browser. */
(()=>{
let AUTH_OK=false; // lets the original form flow finish after the server says yes
const errBox=(f,msg)=>{let e=f.querySelector('.au-err');if(!e){e=document.createElement('p');e.className='au-err';e.setAttribute('role','alert');const b=f.querySelector('button[type="submit"],button:not([type])');b?b.before(e):f.appendChild(e)}e.textContent=msg;e.hidden=!msg};
const busy=(f,on,label)=>{const b=f.querySelector('button[type="submit"],button:not([type="button"])');if(!b)return;if(on){b.dataset.t=b.textContent;b.disabled=true;b.innerHTML=`<span class="spin70"></span> ${label}`}else{b.disabled=false;b.textContent=b.dataset.t||b.textContent}};
function tidyForm(){if(!ONLINE())return;const f=document.querySelector('form[data-form="auth"]');if(!f||f.dataset.a71)return;f.dataset.a71=1;
 const join=f.dataset.mode==='join',pw=f.querySelector('input[type="password"]');
 if(pw){pw.setAttribute('autocomplete',join?'new-password':'current-password');pw.minLength=8;pw.required=true;
  if(join){const hint=document.createElement('p');hint.className='au-hint';hint.textContent='At least 8 characters, with a letter and a number.';(pw.closest('.pw56')||pw).after(hint);
   pw.addEventListener('input',()=>{const v=pw.value,ok=v.length>=8&&/[A-Za-z]/.test(v)&&/\d/.test(v);hint.classList.toggle('ok',ok);hint.textContent=ok?'Strong enough.':'At least 8 characters, with a letter and a number.'})}}
 const em=f.querySelector('input[type="email"],input[name="email"]');if(em)em.setAttribute('autocomplete','email');
 const btn=f.querySelector('button[type="submit"],button:not([type="button"])');if(btn&&join)btn.textContent='Create my account';if(btn&&!join)btn.textContent='Log in';
 if(!join&&!f.querySelector('.au-forgot')){(pw&&(pw.closest('.pw56')||pw)||btn).insertAdjacentHTML('afterend',`<button type="button" class="au-forgot" data-a="auforgot">Forgot password?</button>`)}
 f.querySelectorAll('.pl-note').forEach(n=>n.remove())}
document.addEventListener('submit',async e=>{const f=e.target;if(!ONLINE()||!f.dataset||f.dataset.form!=='auth')return;if(AUTH_OK){AUTH_OK=false;return}
 e.preventDefault();e.stopImmediatePropagation();const d=Object.fromEntries(new FormData(f)),join=f.dataset.mode==='join';errBox(f,'');
 d.password=(f.querySelector('input[type="password"],.pw56 input')||{}).value||d.password||'';if(!d.email){const em=f.querySelector('input[type="email"]');if(em)d.email=em.value}
 busy(f,true,join?'Creating your account…':'Logging in…');
 try{const r=await API(join?'/api/auth/signup':'/api/auth/login',{method:'POST',body:join?{name:String(d.name||'').trim(),email:String(d.email||'').trim(),password:d.password}:{email:String(d.email||'').trim(),password:d.password}});
  f.querySelectorAll('input[type="password"]').forEach(i=>i.value='Orion-account-ok1');
  if(!join){const nm=r.name||String(d.email).split('@')[0];S=blank();S.user={name:nm,email:r.email,tz:TZ};save();location.hash='#orion';setTimeout(()=>location.reload(),60);return}
  AUTH_OK=true;busy(f,false);f.requestSubmit();setTimeout(()=>toast('Account created. We sent a welcome email to '+r.email+'.'),700)}
 catch(x){busy(f,false);errBox(f,x.message||'Something went wrong. Try again.')}},true);
/* forgot password */
ACT.auforgot=()=>{const card=document.querySelector('form[data-form="auth"]')?.closest('.card');if(!card)return;const em=card.querySelector('input[type="email"],input[name="email"]')?.value||'';
 card.innerHTML=`<div class="au-pane"><span class="au-ico">${ic('lock',22)}</span><h2>Reset your password</h2><p>Enter your email and we'll send a secure link to choose a new password.</p>
 <form class="au-f" data-form="auforgot"><label class="fld"><span>Email</span><input name="email" type="email" required autocomplete="email" value="${esc(em)}"></label><button class="btn">Email me a reset link</button></form><a class="au-back" href="#signin" onclick="setTimeout(()=>rerender(),0)">Back to log in</a></div>`};
/* reset page: #reset/<token> */
function resetPage(){const m=location.hash.match(/^#reset\/([\w-]{20,})/);if(!m)return false;
 const root=document.getElementById('root');if(root.dataset.r71===m[1])return true;root.dataset.r71=m[1];
 root.innerHTML=`<div class="auth"><div class="form"><div class="card"><a class="brand" href="#home">${brandMark(28)}<span>Orion</span></a><div class="au-pane"><span class="au-ico">${ic('lock',22)}</span><h2>Choose a new password</h2><p>Make it something you don't use anywhere else.</p>
 <form class="au-f" data-form="aureset" data-t="${m[1]}"><label class="fld"><span>New password</span><input name="password" type="password" required minlength="8" autocomplete="new-password"></label><p class="au-hint">At least 8 characters, with a letter and a number.</p><button class="btn">Save and log in</button></form></div></div></div></div>`;return true}
document.addEventListener('submit',async e=>{const f=e.target,k=f.dataset&&f.dataset.form;if(k!=='auforgot'&&k!=='aureset')return;e.preventDefault();errBox(f,'');
 if(k==='auforgot'){busy(f,true,'Sending…');try{const r=await API('/api/auth/forgot',{method:'POST',body:{email:f.email.value.trim()}});f.closest('.au-pane').innerHTML=`<span class="au-ico ok">${ic('mail',22)}</span><h2>Check your email</h2><p>${esc(r.message||'If that email has an account, a reset link is on its way.')} The link works once, for 30 minutes.</p><a class="btn ghost" href="#signin">Back to log in</a>`}catch(x){busy(f,false);errBox(f,x.message)}return}
 busy(f,true,'Saving…');try{const r=await API('/api/auth/reset',{method:'POST',body:{token:f.dataset.t,password:f.password.value}});S=blank();S.user={name:r.name||r.email.split('@')[0],email:r.email,tz:TZ};save();location.hash='#orion';setTimeout(()=>location.reload(),60)}catch(x){busy(f,false);errBox(f,x.message)}});
/* sign out ends the server session too */
const out=ACT.out;ACT.out=function(){if(ONLINE())API('/api/auth/logout',{method:'POST'}).catch(()=>{});return out.apply(this,arguments)};
/* welcome email confirm link lands here */
function verified(){if(/verified=1/.test(location.hash)){history.replaceState(null,'','#orion');setTimeout(()=>toast('Email confirmed. Thanks!'),400)}}
render=(o=>function(){if(resetPage())return;const r=o.apply(this,arguments);try{tidyForm();verified()}catch(e){}return r})(render);
window.addEventListener('hashchange',()=>{if(/^#reset\//.test(location.hash))render()});
{const h0=window.__H0||'';if(/^#reset\/[\w-]{20,}/.test(h0)&&location.hash!==h0)history.replaceState(null,'',h0)}
try{render()}catch(e){}
})();
