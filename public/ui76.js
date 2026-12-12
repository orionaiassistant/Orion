/* ui76: pay without leaving Orion. Stripe's secure payment form opens in a polished window on Orion's own page.
   Card details go straight to Stripe inside its own secure frame (Orion never sees them).
   If the embedded form isn't available, Orion falls back to Stripe's hosted page automatically. */
(()=>{
const APPEAR={theme:'stripe',labels:'auto',inputs:'spaced',variables:{borderRadius:'4px',colorBackground:'#ffffff',colorDanger:'#df1b41',colorPrimary:'#0570de',colorSuccess:'#00c853',colorText:'#30313d',fontFamily:'default',fontSizeBase:'16px',spacingUnit:'4px'}};
let SJS=null;
const loadStripe=()=>SJS||(SJS=new Promise((ok,no)=>{if(window.Stripe)return ok(window.Stripe);const s=document.createElement('script');s.src='https://js.stripe.com/dahlia/stripe.js';s.onload=()=>ok(window.Stripe);s.onerror=()=>{SJS=null;no(new Error('Could not load the secure payment form.'))};document.head.appendChild(s)}));
function shell({title,sub,price,note}){document.querySelector('.paym')?.remove();const el=document.createElement('div');el.className='paym';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',title);
 el.innerHTML=`<div class="pm-card"><div class="pm-top"><div class="pm-id">${brandMark(34)}<div><b>${esc(title)}</b><span>${esc(sub)}</span></div></div><button class="pm-x" aria-label="Close">${ic('x',18)}</button></div>
  <div class="pm-price"><b>${esc(price)}</b>${note?`<span>${esc(note)}</span>`:''}</div>
  <div class="pm-form" id="checkout-form"><div class="pm-load"><span class="spin70 dark"></span> Loading secure payment form…</div></div>
  <p class="pm-err" hidden></p>
  <p class="pm-safe">${ic('lock',13)} Secure payment by Stripe. Orion never sees your card.</p></div>`;
 document.body.appendChild(el);document.body.classList.add('pm-open');
 const close=()=>{el.classList.add('out');document.body.classList.remove('pm-open');setTimeout(()=>{el.remove();try{rerender()}catch(e){}},250)};
 el.querySelector('.pm-x').onclick=close;el.addEventListener('click',e=>{if(e.target===el)close()});document.addEventListener('keydown',function esc(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',esc)}});
 return {el,close,err:m=>{const p=el.querySelector('.pm-err');p.textContent=m;p.hidden=!m}}}
async function pay(path,body,meta){if(!ONLINE())return false;
 let r;try{r=await API(path,{method:'POST',body:{...body,embedded:true}})}catch(e){toast(e.status===503?'Payments aren\'t switched on yet, so nothing was charged.':e.message);return true}
 if(r.url&&!r.client_secret){location.href=r.url;return true}
 const ui=shell(meta);
 try{const Stripe=await loadStripe();const stripe=Stripe(r.publishable_key);
  const checkout=stripe.initCheckoutFormSdk({clientSecret:Promise.resolve(r.client_secret),appearance:APPEAR});
  const form=checkout.createForm({layout:'expanded'});ui.el.querySelector('.pm-load')?.remove();form.mount('#checkout-form');
  const la=await checkout.loadActions();
  if(la.type==='success'){form.on('confirm',async event=>{ui.err('');try{const res=await la.actions.confirm({formConfirmEvent:event});if(res&&res.type==='error')ui.err(res.error&&res.error.message||'The payment didn\'t go through. Try again.')}catch(e){ui.err('The payment didn\'t go through. Try again.')}})}
  else ui.err('The payment form could not start. Close this and try again.')}
 catch(e){ui.err(e.message||'Something went wrong.')}
 return true}
/* Orion Plus: one tap from the page straight to the form */
const plusMeta={title:'Orion Plus',sub:'A second Orion for everything else',price:'$9.99 / month',note:'Billed monthly until you cancel. Cancel anytime.'};
const startPlus=async()=>{if(!(await pay('/api/billing/checkout',{},plusMeta))){const o=ACT.__plusOld;o&&o()}};
ACT.__plusOld=ACT.plus;ACT.plus=function(){if(ONLINE())return startPlus();return ACT.__plusOld&&ACT.__plusOld.apply(this,arguments)};
const pb=ACT.plusbuy;ACT.plusbuy=function(b){if(ONLINE()){document.querySelector('.plusm')?.remove();return startPlus()}return pb.apply(this,arguments)};
const co=ACT.checkout;ACT.checkout=function(){if(ONLINE())return startPlus();return co&&co.apply(this,arguments)};
/* Founders: same window */
const TN={supporter:'Supporter',pioneer:'Pioneer',visionary:'Visionary'};
fPay=async function(body){if(!S||!S.user||S.user.guest){try{sessionStorage.setItem('orion.after','founders')}catch(e){}location.hash='join';toast('Create your free Orion first. You\'ll come right back here to finish.');return}
 if(!ONLINE()){toast('Nothing can be charged in this preview. Contributions open when Orion goes live.');return}
 const amt=body.amount?`$${Number(body.amount).toFixed(2).replace(/\.00$/,'')}`:({supporter:'$10',pioneer:'$25',visionary:'$100'}[body.tier]||'');
 await pay('/api/founders/checkout',body,{title:`Founding ${TN[body.tier]||'Supporter'}`,sub:'One-time contribution · badge for life',price:amt,note:'One time. Never renews.'})};
ACT.fgo=b=>fPay({tier:b.dataset.v});
})();
