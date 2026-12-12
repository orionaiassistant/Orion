/* ui78: one consistent product.
   - Orion's look is fixed (no color, brightness or motion pickers, no Orb Studio), so it always looks its best.
   - Menu: Orion, Streaks, Suggest a feature first. Assistant and Integrations are removed (Orion covers them). */
(()=>{
/* fixed look */
try{localStorage.removeItem(typeof OP_KEY!=='undefined'?OP_KEY:'orion.orb')}catch(e){}
try{applyOrbPrefs()}catch(e){}
try{orbStudio=function(){return ''}}catch(e){}
/* Settings: no orb look section, no separate Assistant section (that is Orion) */
const cut=(h,id)=>{const i=h.indexOf(`<section class="card ps" id="${id}"`);if(i<0)return h;let d=0,j=i;const re=/<section\b|<\/section>/g;re.lastIndex=i;let m;while((m=re.exec(h))){d+=m[0]==='</section>'?-1:1;if(!d){j=m.index+10;break}}return h.slice(0,i)+h.slice(j)};
prefs=(o=>function(){let h=o.apply(this,arguments);for(let k=0;k<3;k++){h=cut(h,'ps-orb');h=cut(h,'ps-assistant')}h=h.replace(/<button class="chip"[^>]*data-v="(orb|assistant)"[^>]*>[^<]*<\/button>/g,'');
 const sc='<button class="chip" data-a="psgo" data-v="sound">Sound</button>';if(h.includes(sc)){h=h.replace(sc,'');const e=h.indexOf('</div>',h.indexOf('<div class="pnav">'));if(e>0)h=h.slice(0,e)+sc+h.slice(e)}
 return h})(prefs);
try{const i=LABS.findIndex(l=>l[0]==='orb_studio');if(i>=0)LABS.splice(i,1)}catch(e){}
try{TIPS.prefs='Turn chimes on or off in Sound, and choose how Orion can reach you.'}catch(e){}
/* menu: remove and reorder */
ICP.bulb='M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z';
try{const it=NAV2.find(n=>n[0]==='ideas');if(it)it[2]='bulb'}catch(e){}
const OUT=['assistant','integrations'];
const reorder=arr=>{if(!Array.isArray(arr))return;const key=x=>Array.isArray(x)?x[0]:x;for(let i=arr.length-1;i>=0;i--)if(OUT.includes(key(arr[i])))arr.splice(i,1);
 const want=['orion','streaks','ideas'];const picked=want.map(w=>arr.find(x=>key(x)===w)).filter(Boolean);picked.forEach(p=>arr.splice(arr.indexOf(p),1));arr.splice(0,0,...picked)};
try{reorder(NAV2)}catch(e){}try{reorder(NAV_BASE)}catch(e){}
try{NAVG.forEach(g=>{for(let i=g[1].length-1;i>=0;i--)if(OUT.includes(g[1][i])||g[1][i]==='streaks')g[1].splice(i,1)});const g0=NAVG[0];g0[0]='Orion';['ideas','streaks','orion'].forEach(k=>{const i=g0[1].indexOf(k);if(i>=0)g0[1].splice(i,1)});g0[1].unshift('orion','streaks','ideas')}catch(e){}
function tidy(){const gs=[...document.querySelectorAll('.ngrp')];const seen={};gs.forEach(g=>{const t=g.querySelector('.ngh')?.textContent.trim().toLowerCase();if(!t)return;if(seen[t]){[...g.querySelectorAll('a')].forEach(a=>seen[t].appendChild(a));g.remove()}else seen[t]=g});
 const r=routeOf();if(r==='assistant'){location.hash='#orion';return}if(r==='integrations'){location.hash='#prefs';return}
 document.querySelectorAll('a[href="#assistant"],a[href="#integrations"]').forEach(a=>{if(!a.closest('.ax'))(a.closest('li')||a).remove()});
 document.querySelectorAll('#ps-orb,[data-v="orb"].pnavb,.pnav [data-v="orb"]').forEach(e=>e.remove());
 document.querySelectorAll('.pnav button, .pnav a').forEach(b=>{if(/^\s*(Your Orion|Orb)\s*$/i.test(b.textContent))b.remove()});

}
render=(o=>function(){const r=o.apply(this,arguments);try{tidy()}catch(e){}return r})(render);
window.addEventListener('hashchange',()=>setTimeout(()=>{try{tidy()}catch(e){}},30));
try{render()}catch(e){}
})();
