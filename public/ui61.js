/* ui61: a more appealing Founders page, easy to find after sign-up.
   Hero with the three badges floating, what your support builds, the tiers, your own amount, honest FAQ.
   In the app: a "Founders" entry near the top of the menu and a gentle line on the chat's first screen. */
(()=>{
const hero=()=>`<div class="fd-hero"><div class="fd-badges">${['supporter','pioneer','visionary'].map((t,i)=>`<span class="fd-b fd-b${i}">${badgeSVG('founder_'+t,i===1?112:84)}</span>`).join('')}</div>
 <span class="eyebrow">Founding Supporter Program</span><h1>Help build Orion.<br><em>Wear it forever.</em></h1>
 <p class="sub">Back Orion while it's new. You get a badge that stays next to your name for good, and a real say in what we build next.</p>
 <div class="fd-why">${[['medal','A badge for life','On your profile, leaderboards and everywhere your name shows'],['vote','A real say','Vote on what Orion learns to do next'],['lab','First in line','Early access and previews of new features']].map(([i,t,d])=>`<div><span>${ic(i,18)}</span><b>${t}</b><em>${d}</em></div>`).join('')}</div></div>`;
const faq=()=>`<div class="fd-faq"><h3>Questions</h3>${[
 ['Is this an investment in the company?','No. It\'s a one-time contribution to Orion\'s development. It doesn\'t give ownership, equity or any financial return.'],
 ['Is it a subscription?','Never. You pay once and your badge stays. Orion Plus ($9.99/month) is separate.'],
 ['Where does my badge show?','On your profile, on streak leaderboards and next to your username everywhere in Orion.'],
 ['Is checkout safe?','Yes. Payment is handled by Stripe. Orion never sees your card details.'],
 ['Can I upgrade later?','Yes. Your badge follows the total you\'ve contributed, so adding more moves you up a tier.']].map(([q,a])=>`<details><summary>${q}${ic('down',16)}</summary><p>${a}</p></details>`).join('')}</div>`;
foundersPage=(old=>function(){let h=old.apply(this,arguments);
 h=h.replace(/<div class="ft-hero">[\s\S]*?<\/div>(\s*)(?=<div class="card ft-me|<div class="ft-grid")/,()=>hero()+`<div class="fd-facts">${fFacts}</div>`);
 h=h.replace(/(<div class="card ft-how">)/,faq()+'$1');return h})(foundersPage);
/* in the app: easy to find */
function navTidy(){const nav=document.querySelector('.side nav, nav.snav, .sb nav')||document.querySelector('a[href="#founders"]')?.parentElement;const a=document.querySelector('.side a[href="#founders"], nav a[href="#founders"]');
 if(a&&!a.dataset.f61){a.dataset.f61=1;a.classList.add('fd-nav');const sp=[...a.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim()==='Founders');if(sp)sp.nodeValue='Become a founder';
  const first=a.parentElement&&[...a.parentElement.querySelectorAll('a')].find(x=>/#ideas/.test(x.getAttribute('href')||''));if(first&&first!==a)first.after(a)}
 const hero2=document.querySelector('.cx-hero');if(hero2&&!hero2.querySelector('.fd-line')&&S&&S.user&&!S.user.guest&&!(typeof FME!=='undefined'&&FME&&FME.tier)){hero2.insertAdjacentHTML('beforeend',`<a class="fd-line" href="#founders">${badgeSVG('founder_pioneer',18)} Love Orion? Become a Founding Supporter</a>`)}}
render=(o=>function(){const r=o.apply(this,arguments);try{navTidy()}catch(e){}return r})(render);
try{render()}catch(e){}
})();
