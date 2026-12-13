/* ui83: a tighter landing page.
   Order: hero, examples, how it works, features, streaks, voice, Plus (price card only), Founders, FAQ, final call.
   No "start talking" pressure, no sample-data link. */
(()=>{
try{HOW[0][2]='Open Orion and say what you need. Type or talk, whichever you like. No other accounts, keys or setup.'}catch(e){}
function tidyLanding(){if(!document.querySelector('.lhero'))return;
 const s=id=>document.getElementById(id);
 const streaks=s('streaks'),voice=s('voice');if(streaks&&voice&&voice.compareDocumentPosition(streaks)&Node.DOCUMENT_POSITION_FOLLOWING)voice.before(streaks);
 const plus=s('second');if(plus&&!plus.dataset.l83){plus.dataset.l83='1';plus.querySelectorAll('.pl-ex,.pl-grid').forEach(e=>e.remove());
  const buy=plus.querySelector('.pl-buy');if(buy&&!plus.querySelector('.l83-more')){buy.insertAdjacentHTML('afterend',`<p class="l83-more"><a href="#second">See how two Orions split the work ${ic('arrow',14)}</a></p>`)}}
 document.querySelectorAll('#how2 p, .finsteps p').forEach(p=>{if(/Open Orion and start talking/.test(p.textContent))p.textContent=HOW[0][2]});
 document.querySelectorAll('.lfoot a[href="#orion"]').forEach(a=>{if(/sample data/i.test(a.textContent))a.remove()});
 {const b=document.querySelector('.lhero a.btn, .lhero button.btn');if(b&&!document.querySelector('.l83-wk'))b.parentElement.insertAdjacentHTML('afterend','<p class="l83-wk"><span>✦</span> New updates every week, shaped by the community</p>')}
 document.querySelectorAll('.lnav a, .lfoot a').forEach(a=>{if(/^\s*Examples\s*$/.test(a.textContent))a.textContent='See it work'})}
render=(o=>function(){const r=o.apply(this,arguments);try{tidyLanding()}catch(e){}return r})(render);
new MutationObserver(()=>{try{const p=document.getElementById('second');if(document.querySelector('.lhero')&&(p&&!p.dataset.l83||!document.querySelector('.l83-wk')||document.querySelector('.lfoot a[href="#orion"]')))tidyLanding()}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});
try{tidyLanding()}catch(e){}
})();
