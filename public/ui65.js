/* ui65: the 1% climate pledge, explained simply.
   Shown only when the admin turns it on (after Stripe Climate is switched on at 1%), so the promise is always true.
   Homepage: "1% for a cleaner AI" in three steps. Founders, Plus and the footer get a short line. */
(()=>{
Object.assign(ICP,{leaf:'M5 19c0-8 6-14 15-14 0 9-6 15-14 15-.4 0-.7 0-1-.1M5 19l7-7'});
let CL=null;
async function get(){if(!ONLINE()){CL={on:true,link:'',preview:true};paint();return}try{const r=await fetch('/api/content',{credentials:'same-origin'});const j=await r.json();CL=j&&j.climate||{on:false};paint()}catch(e){}}
const on=()=>CL&&CL.on;
const section=()=>`<section class="band lclim" id="climate"><div class="wrap"><div class="lc-in">
 <div class="lc-head"><span class="lc-leaf">${ic('leaf',22)}</span><span class="eyebrow">Our pledge</span><h2>1% for a cleaner AI.</h2>
 <p class="sub">Running AI uses energy. So 1% of everything Orion earns goes to removing carbon from the air, for good.</p></div>
 <ol class="lc-steps">${[['You use or support Orion','Plus, Founders: any payment counts.'],['1% is set aside automatically','Stripe Climate takes it from every payment. No extra cost to you.'],['It removes CO₂ permanently','Funding new tech, chosen by scientists, that pulls carbon out of the air and stores it.']].map(([t,d],i)=>`<li><b><em>${i+1}</em>${t}</b><span>${d}</span></li>`).join('')}</ol>
 <p class="lc-foot">${CL&&CL.link?`<a href="${esc(CL.link)}" target="_blank" rel="noopener">See our impact ${ic('arrow',14)}</a> · `:''}Through <a href="https://stripe.com/climate" target="_blank" rel="noopener">Stripe Climate</a>, with thousands of businesses worldwide.</p></div></div></section>`;
const chip='<span class="lc-chip">'+'%LEAF%'+' 1% goes to carbon removal</span>';
function paint(){if(!on())return;const leafChip=chip.replace('%LEAF%',ic('leaf',13));
 // homepage section, right before the founders offer
 const f=document.getElementById('founders');if(f&&!document.getElementById('climate'))f.insertAdjacentHTML('beforebegin',section());
 // short lines where people pay
 document.querySelectorAll('.ft-facts,.fd-facts .ft-facts').forEach(x=>{if(!x.querySelector('.lc-chip'))x.insertAdjacentHTML('beforeend',leafChip)});
 const plus=document.querySelector('#second .lplus-card, #second .ppcard, #second [class*="price"]');const pl=document.querySelector('#second');if(pl&&!pl.querySelector('.lc-chip')){const tgt=pl.querySelector('.small, p.small')||null;const cta=[...pl.querySelectorAll('a.btn')].pop();if(cta)cta.insertAdjacentHTML('afterend',`<div>${leafChip}</div>`)}
 const ft=document.querySelector('footer');if(ft&&!ft.querySelector('.lc-ft')){ft.insertAdjacentHTML('beforeend',`<p class="lc-ft">${ic('leaf',13)} 1% of what Orion earns goes to permanent carbon removal${CL.link?` · <a href="${esc(CL.link)}" target="_blank" rel="noopener">our impact</a>`:''}</p>`)}}
render=(o=>function(){const r=o.apply(this,arguments);try{paint()}catch(e){}return r})(render);
new MutationObserver(()=>{try{paint()}catch(e){}}).observe(document.getElementById('root'),{childList:true});
get();
})();
