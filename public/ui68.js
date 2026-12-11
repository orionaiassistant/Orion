/* ui68: UX fixes from a screen-by-screen review.
   - Settings: the old "Modes" tab and section are gone (Orion does everything now).
   - Tips: smaller, and they tuck themselves away after a few seconds instead of covering the page. */
(()=>{
function tidy(){document.querySelectorAll('.pnav [data-v="modes"]').forEach(b=>b.remove());
 document.querySelectorAll('section.card.ps, .ps').forEach(s=>{const h=s.querySelector('h2,h3');if(h&&/^\s*Modes\b/.test(h.textContent))s.remove()});
 const t=document.querySelector('.tipc:not([data-t68])');if(t){t.dataset.t68=1;setTimeout(()=>{if(t.isConnected){t.classList.add('t68-out');setTimeout(()=>t.remove(),350)}},7000)}}
render=(o=>function(){const r=o.apply(this,arguments);try{tidy()}catch(e){}return r})(render);
new MutationObserver(()=>{try{tidy()}catch(e){}}).observe(document.body,{childList:true});
try{tidy()}catch(e){}
})();
