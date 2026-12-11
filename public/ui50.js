/* ui50: the admin page talks to the real server on the live site.
   Sign in, two-step code, "Forgot password" email, setting a new password from the email link,
   and a live overview: people, subscriptions, where sign-ups came from, and server health.
   In the preview (no server) the old preview admin stays as it was. */
const ADMX={me:null,checked:false,step:'login',data:null,busy:false,msg:'',ok:''};
async function admApi(path,body){const r=await fetch('/admin/api'+path,{method:body?'POST':'GET',credentials:'same-origin',headers:body?{'Content-Type':'application/json','X-Orion-Admin':'1'}:{},body:body?JSON.stringify(body):undefined});
 let j={};try{j=await r.json()}catch(e){}if(!r.ok){const e=new Error(j.error||j.message||'Something went wrong. Try again.');e.status=r.status;throw e}return j}
const admEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const admMoney=c=>c==null?'—':'$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function admShell(inner){return `<div class="admx"><header class="admx-h"><a href="#home" class="admx-b">${mark('idle',28)}<b>Orion <em>Admin</em></b></a>${ADMX.me?`<span class="admx-who">${admEsc(ADMX.me.email)}<button class="link" data-a="admxout">Sign out</button></span>`:''}</header><main class="admx-m">${inner}</main></div>`}
function admMsg(){return `${ADMX.msg?`<p class="admx-err" role="alert">${admEsc(ADMX.msg)}</p>`:''}${ADMX.ok?`<p class="admx-ok" role="status">${admEsc(ADMX.ok)}</p>`:''}`}
function admLogin(){
 if(ADMX.step==='mfa')return admShell(`<form class="admx-card" data-form="admxmfa"><h1>Two-step code</h1><p class="small">Enter the 6-digit code from your authenticator app.</p><input name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="123456" aria-label="Code" required>${admMsg()}<button class="btn" style="width:100%"${ADMX.busy?' disabled':''}>Verify</button></form>`);
 if(ADMX.step==='forgot')return admShell(`<form class="admx-card" data-form="admxforgot"><h1>Reset your password</h1><p class="small">We'll email you a link to set a new password. It works for 30 minutes.</p><input name="email" type="email" autocomplete="email" placeholder="you@example.com" aria-label="Email" required>${admMsg()}<button class="btn" style="width:100%"${ADMX.busy?' disabled':''}>Email me a link</button><button type="button" class="link" data-a="admxstep" data-v="login">Back to sign in</button></form>`);
 return admShell(`<form class="admx-card" data-form="admxlogin"><h1>Admin sign in</h1><p class="small">For the people who run Orion.</p><input name="email" type="email" autocomplete="username" placeholder="Email" aria-label="Email" required><input name="password" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password" required>${admMsg()}<button class="btn" style="width:100%"${ADMX.busy?' disabled':''}>Sign in</button><button type="button" class="link" data-a="admxstep" data-v="forgot">Forgot password?</button></form>`)}
function admReset(token){return admShell(`<form class="admx-card" data-form="admxreset" data-t="${admEsc(token)}"><h1>Set a new password</h1><p class="small">At least 12 characters, with upper and lower case letters, a number and a symbol.</p><input name="p1" type="password" autocomplete="new-password" placeholder="New password" aria-label="New password" required><input name="p2" type="password" autocomplete="new-password" placeholder="Type it again" aria-label="Confirm password" required>${admMsg()}<button class="btn" style="width:100%"${ADMX.busy?' disabled':''}>Save password</button></form>`)}
function admDash(){const d=ADMX.data;if(!d)return admShell(`<div class="admx-card"><p class="small">Loading…</p></div>`);
 const k=(l,v,s)=>`<div class="admx-k"><span>${l}</span><b>${v}</b>${s?`<em>${s}</em>`:''}</div>`,D=d.dash||{},H=d.health||{},S=(d.an&&d.an.sources)||[],U=Array.isArray(d.users)?d.users:(d.users&&d.users.rows)||[];
 return admShell(`<h1 class="admx-t">Overview</h1>
 <div class="admx-ks">${k('People',D.users??'—')}${k('Active today',D.dau??'—')}${k('Active this month',D.mau??'—')}${k('Plus subscribers',D.activeSubscriptions??'—')}${k('Monthly revenue',admMoney(D.mrrCents))}${k('AI messages this month',D.ai?.messages??'—')}</div>
 <div class="admx-g"><section class="admx-card"><h2>Where people came from</h2>${S.length?`<table><tr><th>Source</th><th>Campaign</th><th>Visitors</th><th>Sign-ups</th></tr>${S.map(r=>`<tr><td>${admEsc(r.source)}</td><td>${admEsc(r.campaign||'—')}</td><td>${r.users}</td><td>${r.signups||0}</td></tr>`).join('')}</table>`:'<p class="small">No visitors yet. Tag your ad links like ?utm_source=tiktok to see them here.</p>'}</section>
 <section class="admx-card"><h2>Newest people</h2>${U.length?`<table><tr><th>Name</th><th>Email</th><th>Joined</th><th>Plus</th></tr>${U.slice(0,12).map(u=>`<tr><td>${admEsc(u.name||'—')}</td><td>${admEsc(u.email||'—')}</td><td>${u.created_at?new Date(u.created_at).toLocaleDateString():'—'}</td><td>${u.premium?'Yes':''}</td></tr>`).join('')}</table>`:'<p class="small">No sign-ups yet.</p>'}</section>
 <section class="admx-card"><h2>Server health</h2><p>${H.database==='ok'?'<span class="admx-dot ok"></span> Everything is running':'<span class="admx-dot bad"></span> The database is not answering'}${H.dbLatencyMs!=null?` <span class="small">· ${H.dbLatencyMs} ms</span>`:''}</p>${H.configured?`<ul class="admx-cfg">${Object.entries(H.configured).map(([n,v])=>`<li><span class="admx-dot ${v?'ok':'off'}"></span>${admEsc(n)}</li>`).join('')}</ul>`:''}</section></div>
 ${ADMX.me?.mfa?'':`<p class="small admx-tip">Tip: turn on two-step sign-in for extra safety. Ask Claude to add the setup screen when you're ready.</p>`}`)}
async function admLoad(){try{const [dash,an,health,users]=await Promise.all([admApi('/dashboard'),admApi('/analytics').catch(()=>null),admApi('/health').catch(()=>null),admApi('/users').catch(()=>null)]);ADMX.data={dash,an,health,users}}catch(e){if(e.status===401){ADMX.me=null}else ADMX.msg=e.message}rerender()}
async function admCheck(){ADMX.checked=true;try{ADMX.me=await admApi('/me');admLoad()}catch(e){ADMX.me=null;if(e.status===403&&/two-step|mfa/i.test(e.message))ADMX.step='mfa';rerender()}}
render=(old=>function(){const r=routeOf();
 if(ONLINE()&&(r==='admin'||r.startsWith('admin-reset/'))){try{stopDemo&&stopDemo()}catch(e){}const root=document.getElementById('root');document.title='Admin · Orion';
  if(r.startsWith('admin-reset/')){root.innerHTML=admReset(r.slice(12));return}
  if(!ADMX.checked){root.innerHTML=admShell('<div class="admx-card"><p class="small">Loading…</p></div>');admCheck();return}
  root.innerHTML=ADMX.me?admDash():admLogin();return}
 return old.apply(this,arguments)})(render);
Object.assign(ACT,{admxstep:b=>{ADMX.step=b.dataset.v;ADMX.msg='';ADMX.ok='';rerender()},
 admxout:async()=>{try{await admApi('/logout',{})}catch(e){}ADMX.me=null;ADMX.data=null;ADMX.step='login';ADMX.ok='Signed out.';rerender()}});
document.addEventListener('submit',async e=>{const f=e.target,kind=f.dataset&&f.dataset.form;if(!kind||!kind.startsWith('admx'))return;e.preventDefault();
 const v=Object.fromEntries(new FormData(f));ADMX.busy=true;ADMX.msg='';ADMX.ok='';rerender();
 try{
  if(kind==='admxlogin'){const r=await admApi('/login',{email:v.email,password:v.password});if(r.mfaRequired){ADMX.step='mfa'}else{ADMX.me=await admApi('/me');admLoad()}}
  if(kind==='admxmfa'){await admApi('/login/mfa',{code:String(v.code||'').trim()});ADMX.step='login';ADMX.me=await admApi('/me');admLoad()}
  if(kind==='admxforgot'){const r=await admApi('/password/forgot',{email:v.email});ADMX.ok=r.message||'If that email belongs to an admin, a reset link is on its way.'}
  if(kind==='admxreset'){if(v.p1!==v.p2)throw new Error("The two passwords don't match.");await admApi('/password/reset',{token:f.dataset.t,password:v.p1});ADMX.ok='Password saved. Sign in with your new password.';ADMX.step='login';ADMX.checked=true;ADMX.me=null;history.replaceState(null,'','#admin')}
 }catch(x){ADMX.msg=x.message}ADMX.busy=false;rerender()});
/* opening the email link (or #admin) directly must not be redirected to the user sign-in */
{const h0=window.__H0||'';if((h0==='#admin'||h0.startsWith('#admin-reset/'))&&location.hash!==h0)history.replaceState(null,'',h0)}
render();
