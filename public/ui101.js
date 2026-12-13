/* ui101: chat polish. No square behind the orb on iPhone, a clear placeholder, copy on Orion's
   replies, a "Jump to latest" button, and gentle entrance for new messages. */
(()=>{
const CP='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
const OK='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
function polish(){
 /* placeholder: short and readable on a phone */
 document.querySelectorAll('textarea[placeholder*="type / for"],input[placeholder*="type / for"]').forEach(t=>{t.placeholder='Message Orion…';t.setAttribute('aria-label','Message Orion. Type / for ideas')});
 /* copy button next to thumbs */
 document.querySelectorAll('.mfb').forEach(f=>{if(f.querySelector('.mcopy'))return;const b=f.querySelector('[data-i]');if(!b)return;
  f.insertAdjacentHTML('beforeend',`<button class="xs mcopy" data-a="mcopy" data-i="${b.dataset.i}" aria-label="Copy reply" title="Copy">${CP}</button>`)});
 jump()}
ACT.mcopy=async(el)=>{try{const m=A().chat[+el.dataset.i];const t=String(m&&m.t||'').replace(/[*_`#>]/g,'').trim();await navigator.clipboard.writeText(t);el.innerHTML=OK;el.classList.add('on');setTimeout(()=>{el.innerHTML=CP;el.classList.remove('on')},1400)}catch(e){try{toast('Could not copy on this device')}catch(x){}}};
/* jump to latest */
let sc=null;
function scroller(){const m=document.querySelector('.msgs');if(!m)return null;let p=m;while(p&&p!==document.body){const s=getComputedStyle(p);if(/(auto|scroll)/.test(s.overflowY)&&p.scrollHeight>p.clientHeight+4)return p;p=p.parentElement}return null}
function jump(){const s=scroller();if(!s)return;let b=document.querySelector('.mjump');
 if(!b){document.body.insertAdjacentHTML('beforeend','<button class="mjump" aria-label="Jump to latest message"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12l7 7 7-7"/></svg></button>');b=document.querySelector('.mjump');b.onclick=()=>{const t=scroller();t&&t.scrollTo({top:t.scrollHeight,behavior:'smooth'})}}
 if(sc!==s){sc=s;s.addEventListener('scroll',()=>upd(s),{passive:true})}upd(s)}
function upd(s){const b=document.querySelector('.mjump');if(!b)return;const far=s.scrollHeight-s.scrollTop-s.clientHeight>320;b.classList.toggle('on',far&&!!document.querySelector('.msgs')&&/^#(orion|chat)?$/.test(location.hash.replace(/\?.*/,'')||'#orion'))}
const run=()=>{try{polish()}catch(e){}};
render=(o=>function(){const r=o.apply(this,arguments);run();return r})(render);
new MutationObserver(()=>{clearTimeout(run.t);run.t=setTimeout(run,60)}).observe(document.documentElement,{childList:true,subtree:true});
setInterval(()=>{if(document.querySelector(".mfb:not(:has(.mcopy))")||document.querySelector("[placeholder*=\"type / for\"]"))run()},800);
})();
try{render()}catch(e){}
