/* ui42: reaching you outside the app, and staying up to date.
   - Notifications: free, to your phone or computer. On iPhone, add Orion to your Home Screen first (Share, then Add to Home Screen).
   - "Text me…" / "Notify me…": Orion sends it as a notification (or a text/email, if that's what you have set up)
   - Texts: optional, when Orion's server has a text provider; your number is verified with a code
   - Updates: when a new version of Orion goes live, open tabs refresh themselves at a quiet moment */
const NTF={status:null,busy:false};
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent),isStandalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const pushOK='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function ntWhy(){if(!ONLINE())return'Notifications turn on once you\'re signed in to your Orion account.';if(isIOS&&!isStandalone)return'On iPhone: tap Share, then "Add to Home Screen", and open Orion from there. Then turn notifications on.';if(!pushOK)return'This browser doesn\'t support notifications. Try Chrome, Edge, Firefox or Safari.';if(Notification.permission==='denied')return'Notifications are blocked for Orion in this browser. Allow them in your browser\'s site settings, then try again.';return''}
const u8=b=>{const p='='.repeat((4-b.length%4)%4),s=atob((b+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(s,c=>c.charCodeAt(0))};
async function ntEnable(){const why=ntWhy();if(why){toast(why);return false}NTF.busy=true;rerender();
 try{const perm=await Notification.requestPermission();if(perm!=='granted'){toast('Notifications weren\'t allowed. You can turn them on any time.');return false}
  const reg=await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;const {publicKey}=await API('/api/push/key');
  const sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(publicKey)});
  await API('/api/push/subscribe',{method:'POST',body:{endpoint:sub.endpoint,device:(navigator.userAgentData?.platform||navigator.platform||'').slice(0,40)}});
  await API('/api/push/test',{method:'POST'});toast('Notifications are on. You should see a test one now.');NTF.status=null;return true}
 catch(e){toast(e.message||'Couldn\'t turn notifications on.');return false}finally{NTF.busy=false;rerender()}}
async function ntDisable(){try{const reg=await navigator.serviceWorker.getRegistration('/sw.js'),sub=reg&&await reg.pushManager.getSubscription();if(sub){await API('/api/push/subscribe',{method:'DELETE',body:{endpoint:sub.endpoint}});await sub.unsubscribe()}toast('Notifications are off on this device.');NTF.status=null;rerender()}catch(e){toast(e.message)}}
function ntLoad(){if(!ONLINE()||NTF.status||NTF.loading)return;NTF.loading=true;API('/api/notify/status').then(r=>{NTF.status=r;NTF.loading=false;rerender()}).catch(()=>{NTF.loading=false})}
function ntCard(){ntLoad();const st=NTF.status,on=!!st?.push,why=ntWhy(),sms=st?.sms;
 return `<section class="card ps nt-card" id="ps-reach"><div class="ch"><h3><span class="ptile">${ic('bell',15)}</span>How Orion reaches you</h3></div>
 <div class="nt-rows">
  <div class="nt-row"><div class="nt-i on">${ic('bell',18)}</div><div><b>Notifications <em class="nt-free">Free</em></b><span>Reminders and messages from Orion on this phone or computer.</span>${why&&!on?`<span class="nt-why">${esc(why)}</span>`:''}</div>
   ${on?`<div class="nt-act"><span class="pill ok">${ic('check',12)} On · ${st.devices} device${st.devices===1?'':'s'}</span><button class="btn sm ghost" data-a="ntoff">Turn off here</button></div>`:`<button class="btn sm" data-a="nton"${NTF.busy?' disabled':''}>${NTF.busy?'Turning on…':'Turn on'}</button>`}</div>
  <div class="nt-row"><div class="nt-i${st?.email?' on':''}">${ic('mail',18)}</div><div><b>Email <em class="nt-free">Free</em></b><span>${st?.email?'Orion can email you summaries and anything you ask for.':'Used when notifications can\'t reach you.'}</span></div>${st?.email?`<span class="pill ok">${ic('check',12)} Ready</span>`:'<span class="pill">Signed-in email</span>'}</div>
  <div class="nt-row"><div class="nt-i${sms?.verified?' on':''}">${ic('msg',18)}</div><div><b>Texts</b><span>${sms?.verified?`Texts go to ${esc(sms.verified)}.`:sms?.available?'Get reminders as texts. We\'ll send a code to confirm your number.':'Coming when Orion\'s text service is switched on. Notifications do the same job for free.'}</span></div>
   ${sms?.verified?`<span class="pill ok">${ic('check',12)} Verified</span>`:sms?.available?`<form class="nt-sms" data-form="ntsms"><input name="p" inputmode="tel" placeholder="Mobile number" aria-label="Mobile number"><button class="btn sm ghost">Send code</button></form>`:'<span class="pill">Soon</span>'}</div>
 </div>
 ${isIOS&&!isStandalone?`<div class="nt-ios">${ic('info',14)}<span><b>On iPhone:</b> tap <b>Share</b> ${ic('upload',13)} then <b>Add to Home Screen</b>. Open Orion from your Home Screen, then turn on notifications here.</span></div>`:''}
 <p class="small" style="margin:10px 0 0">Try it in chat: "Notify me at 5 PM to leave for the gym" or "Text me my shopping list".</p></section>`}
Object.assign(ACT,{nton:()=>ntEnable(),ntoff:()=>ntDisable()});
document.addEventListener('submit',async e=>{const f=e.target;if(f.dataset.form==='ntsms'){e.preventDefault();const p=f.p.value;try{await API('/api/sms/start',{method:'POST',body:{phone:p}});f.outerHTML=`<form class="nt-sms" data-form="ntcode"><input name="c" inputmode="numeric" maxlength="6" placeholder="6-digit code" aria-label="Code"><button class="btn sm">Verify</button></form>`}catch(x){toast(x.message)}}
 if(f.dataset.form==='ntcode'){e.preventDefault();try{await API('/api/sms/verify',{method:'POST',body:{code:f.c.value.trim()}});toast('Your number is verified.');NTF.status=null;rerender()}catch(x){toast(x.message)}}});
/* Settings: put the card at the top of "Calls and texts" */
render=(old=>function(){const r=old.apply(this,arguments);if(routeOf()==='prefs'&&!document.getElementById('ps-reach')){const c=document.getElementById('ps-comm');if(c)c.insertAdjacentHTML('beforebegin',ntCard())}return r})(render);
/* chat: "text me / notify me / send me a notification ..." */
const NT_RX=/^(?:orion,?\s*)?(?:please\s+)?(?:text|notify|ping|message)\s+me\b\s*(?:at\s+([\d:]+\s*(?:am|pm)?)\s*)?(?:to|that|with|about|:)?\s*(.+)$/i;
function ntWhen(s){if(!s)return null;const m=s.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);if(!m)return null;let h=+m[1]%12,mi=+(m[2]||0);if(/pm/i.test(m[3]||'')||(!m[3]&&+m[1]<8))h+=12;const d=new Date();d.setHours(h,mi,0,0);if(d<Date.now())d.setDate(d.getDate()+1);return d}
brain=(old=>function(a,t,via){const s=String(t||'').trim(),m=s.match(NT_RX);
 if(m&&m[2]&&m[2].length>1){const when=ntWhen(m[1]),text=m[2].replace(/[.!]+$/,''),tstr=when?when.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):'';
  if(!ONLINE()){return{r:`In your account, I'd send "${text}" ${when?`at ${tstr} `:''}as a free notification to your phone. In this preview I'll keep it here in Orion instead.`,acts:['Preview']}}
  if(!NTF.status?.push&&!NTF.status?.email){setTimeout(()=>{location.hash='prefs';setTimeout(()=>document.getElementById('ps-reach')?.scrollIntoView({behavior:'smooth',block:'start'}),500)},600);return{r:'To reach you outside the app, turn on notifications. They\'re free. I opened the setting for you.',acts:['Opened settings']}}
  API('/api/notify/me',{method:'POST',body:{text,at:when?when.toISOString():undefined}}).then(r=>toast(when?`Scheduled for ${tstr}.`:`Sent by ${r.via==='push'?'notification':r.via}.`)).catch(e=>toast(e.message));
  return{r:when?`Done. I'll send "${text}" at ${tstr}.`:`Sending "${text}" to your phone now.`,acts:[when?'Scheduled notification':'Sent notification']}}
 return old(a,t,via)})(brain);
/* replies that used to say texts were coming soon now point to notifications */
if(typeof window!=='undefined')window.ORION_TEXT_NOTE='notifications';
/* ---------- staying up to date ---------- */
/* version.json changes with every deploy. Open tabs check it now and then and refresh when you're not in the middle of something. */
(()=>{if(location.protocol==='file:')return;let cur=null,pending=false;
 const check=async()=>{try{const r=await fetch('/version.json',{cache:'no-store'});if(!r.ok)return;const v=(await r.json()).v;if(cur===null)cur=v;else if(v!==cur)pending=true;if(pending)maybe()}catch(e){}};
 const busy=()=>{const el=document.activeElement;return(el&&/INPUT|TEXTAREA|SELECT/.test(el.tagName))||document.querySelector('.vm.on,.sx-mo,.pf-sheet')||(typeof VM==='object'&&VM.on)};
 const maybe=()=>{if(!pending)return;if(document.hidden&&!busy()){location.reload();return}if(!busy()&&!document.querySelector('.upd-note')){const n=document.createElement('div');n.className='upd-note';n.setAttribute('role','status');n.innerHTML=`${ic('sparkle',15)}<span>A new version of Orion is ready.</span><button class="btn sm">Refresh</button>`;n.querySelector('button').onclick=()=>location.reload();document.body.appendChild(n)}};
 check();setInterval(check,5*60e3);document.addEventListener('visibilitychange',()=>{if(document.hidden)maybe();else check()})})();
Object.assign(ICP,{mail:'M4 6h16v12H4zM4 7l8 6 8-6',upload:'M12 15V4M8 8l4-4 4 4M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5'});
render();
