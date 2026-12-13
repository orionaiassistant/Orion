/* ui99: one orb everywhere, an exciting first visit to Streaks, a bolder Today's focus,
   and no "Add to Home Screen" row yet. */
(()=>{
/* 1. Small orb marks (chat avatar, header, menus) use a still of the real glass orb, the same one
      as the landing page and voice mode. Transparent, so no square behind it. The data-c colour is
      swapped by brandMark2 for the second (purple) Orion, which CSS turns into a hue shift. */
brandMark=function(z=28){return `<img class="bmk bmk9" src="img/orb-192.png" width="${z}" height="${z}" alt="" aria-hidden="true" data-c="#1D3FB8" draggable="false">`};
try{orbLogo=function(st='idle',z=28){return `<span class="orbl bml o9" style="--z:${z}px">${brandMark(z)}</span>`}}catch(e){}

/* 2. Streaks, first visit: a night sky with Orion waiting to be lit */
const ORI=[[30,20],[70,25],[43,52],[51,50],[59,48],[35,82],[68,80]],LINES=[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[0,1]];
function sky(){const L=LINES.map(([a,b])=>`<line x1="${ORI[a][0]}" y1="${ORI[a][1]}" x2="${ORI[b][0]}" y2="${ORI[b][1]}"/>`).join('');
 const S=ORI.map(([x,y],i)=>`<circle class="${i===0?'sh-first':'sh-st'}" cx="${x}" cy="${y}" r="${i===0?2.6:1.7}"/>`).join('');
 return `<svg class="sh-sky" viewBox="0 0 100 100" aria-hidden="true"><g class="sh-ln">${L}</g>${S}<circle class="sh-ring" cx="30" cy="20" r="6"/></svg>`}
const days=()=>[1,2,3,4,5,6,7].map(d=>`<li class="${d===1?'on':''}"><i></i><span>${d===7?'★':'Day '+d}</span></li>`).join('');
sxEmpty=function(){return `<section class="sx sxh" aria-label="Start your first streak">
 <div class="sh-stars"></div>${sky()}
 <div class="sh-body"><span class="sh-eye">Tonight's sky</span><h3>Light your first star.</h3>
  <p>Do one tiny thing a day. Each check-in lights a star, and seven stars complete Orion.</p>
  <button class="sh-go" data-a="sxhgo">✦ Start my streak</button>
  <ol class="sh-days">${days()}</ol>
  <div class="sh-rw"><span>🛡️ Shield at day 7</span><span>✦ Orion at 7 stars</span><span>🏆 Climb the league</span></div></div></section>`};
ACT.sxhgo=()=>{const h=[...document.querySelectorAll('.main h3')].find(x=>/Pick your next streak|Start a streak/.test(x.textContent));
 const t=h?(h.closest('.card,section')||h):document.querySelector('.stcats,.st-cats,.sxp');if(t)t.scrollIntoView({behavior:'smooth',block:'start'});else toast('Pick a category below to start.')};
/* the older empty card some paths still draw */
function swapOld(){if(!/^#streaks/.test(location.hash))return;document.querySelectorAll('.stfeat.empty,.sx.empty:not(.sxh)').forEach(e=>{if(document.querySelector('.sxh'))e.remove();else e.outerHTML=sxEmpty()})}

/* 3. no Add to Home Screen row for now */
try{paintInstall=function(){}}catch(e){}
const tidy=()=>{try{swapOld();document.querySelectorAll('.ds-inst').forEach(e=>e.remove())}catch(e){}};
render=(o=>function(){const r=o.apply(this,arguments);tidy();return r})(render);
new MutationObserver(()=>{if(document.querySelector('.stfeat.empty,.sx.empty:not(.sxh),.ds-inst'))tidy()}).observe(document.documentElement,{childList:true,subtree:true});
})();
try{render()}catch(e){}
