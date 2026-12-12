/* ui81: a calmer Streaks page. One hero (today's streak + check in), then tabs: Calendar, Milestones, My streaks, League.
   The extra Sparky cards are gone, so there's one Sparky and one check-in button. */
(()=>{
let TAB='cal';
const TABS=[['cal','Calendar','cal'],['ms','Milestones','trophy'],['mine','My streaks','streak'],['lb','League','medal']];
function organize(){if(routeOf()!=='streaks')return;const root=document.querySelector('.stp');if(!root)return;
 const hero=root.querySelector('section.sx.sx2');if(!hero||!hero.querySelector('.sx2-sky'))return; // empty state stays as is
 root.querySelectorAll('.sph,.hq').forEach(e=>e.remove());
 if(root.querySelector('.sk-tabs'))return show(root);
 const cal=root.querySelector('.sx-cal'),ms=root.querySelector('.sx-ms'),cols=root.querySelector('.stcols'),lb=root.querySelector('.stlb'),mine=cols?[...cols.children].find(c=>c!==lb):null,prof=root.querySelector('.stprof');
 const bar=document.createElement('div');bar.className='sk-tabs';bar.setAttribute('role','tablist');
 bar.innerHTML=TABS.map(([k,l,i])=>`<button role="tab" data-skt="${k}">${ic(i,15)}<span>${l}</span></button>`).join('');
 const wrap=document.createElement('div');wrap.className='sk-panels';
 const pane=(k,els)=>{const p=document.createElement('div');p.className='sk-pane';p.dataset.p=k;els.filter(Boolean).forEach(e=>p.appendChild(e));wrap.appendChild(p)};
 if(prof&&lb){const box=document.createElement('div');box.className='card sk-prof';box.innerHTML='<b>Your league name</b><span class="small">Pick a username so friends can find you.</span>';box.appendChild(prof);pane('lb',[box,lb])}else pane('lb',[lb]);
 pane('cal',[cal]);pane('ms',[ms]);pane('mine',[mine]);
 const order=['cal','ms','mine','lb'];order.forEach(k=>{const p=wrap.querySelector(`[data-p="${k}"]`);if(p)wrap.appendChild(p)});
 hero.after(bar);bar.after(wrap);root.querySelector('.sx-row')?.remove();cols?.remove();
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-skt]');if(!b)return;TAB=b.dataset.skt;show(root)});
 show(root)}
function show(root){root.querySelectorAll('[data-skt]').forEach(b=>{const on=b.dataset.skt===TAB;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 root.querySelectorAll('.sk-pane').forEach(p=>p.hidden=p.dataset.p!==TAB)}
render=(o=>function(){const r=o.apply(this,arguments);try{organize()}catch(e){}return r})(render);
new MutationObserver(()=>{try{if(routeOf()==='streaks'){const root=document.querySelector('.stp');if(root&&root.querySelector('section.sx.sx2 .sx2-sky')&&(!root.querySelector('.sk-tabs')||root.querySelector('.sph,.hq')))organize()}}catch(e){}}).observe(document.body,{childList:true,subtree:true});
try{render()}catch(e){}
})();
