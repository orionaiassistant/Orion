/* ui88: Streaks as a game you want to come back to.
   "Your constellation": a night-sky path where every day you show up lights a star.
   Chunky, tappable 3D nodes, Sparky beside today's star, milestone chests, a stat bar, and tier badges.
   All original Orion art: Sparky, star nodes, star chests and tier gems. */
(()=>{
const RANKS=['Spark','Glimmer','Comet','Meteor','Star','Bright Star','Constellation','Nebula','Galaxy','North Star'];
const CATC={move:['#FF8A4C','#E0662A'],moving:['#FF8A4C','#E0662A'],read:['#5B8CFF','#3D6BE0'],reading:['#5B8CFF','#3D6BE0'],learn:['#9B6BFF','#7A4BE0'],learning:['#9B6BFF','#7A4BE0'],mind:['#8B7CF6','#6A5AE0'],health:['#FF6B8A','#E04B6B'],money:['#34C38F','#22A06F'],create:['#F5A524','#D98A0B'],gratitude:['#F5B83D','#D99A1B']};
const col=c=>CATC[c]||['#5B8CFF','#3D6BE0'];
let SEL=0;
const xpOf=ss=>ss.reduce((s,x)=>s+(x.count||0),0)*10+ss.filter(x=>x.checkedToday).length*5;
const lvlOf=xp=>1+Math.floor(Math.sqrt(xp/40));
const rk=l=>RANKS[Math.min(l,RANKS.length)-1];
/* ---------- art ---------- */
const STAR='M12 2.6l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.6l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z';
const icStar=(z=26,c='#fff')=>`<svg viewBox="0 0 24 24" width="${z}" height="${z}" aria-hidden="true"><path d="${STAR}" fill="${c}" stroke="${c}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const icCheck=(z=26)=>`<svg viewBox="0 0 24 24" width="${z}" height="${z}" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const icLock=(z=22)=>`<svg viewBox="0 0 24 24" width="${z}" height="${z}" aria-hidden="true"><path d="${STAR}" fill="#3A4766"/></svg>`;
function chest(open,z=70){return `<svg class="cp-chest${open?' open':''}" viewBox="0 0 80 72" width="${z}" height="${z*0.9}" aria-hidden="true">
 <rect x="8" y="30" width="64" height="36" rx="8" fill="${open?'#7C4DFF':'#2E3A5C'}"/><rect x="8" y="58" width="64" height="8" rx="4" fill="${open?'#5B2FE0':'#232D49'}"/>
 <g class="lid"><path d="M8 32 Q8 12 40 12 Q72 12 72 32 Z" fill="${open?'#9B7BFF':'#3A4766'}"/><rect x="8" y="27" width="64" height="7" rx="3.5" fill="${open?'#B9A3FF':'#46547A'}"/></g>
 <rect x="34" y="24" width="12" height="20" rx="4" fill="${open?'#FFD34D':'#56658C'}"/><path d="M40 29l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="${open?'#FFF5CC':'#7684A8'}"/>
 ${open?'<g class="cp-glint"><path d="M14 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFE27A"/><path d="M66 6l1.4 3.4 3.4 1.4-3.4 1.4L66 15.6l-1.4-3.4-3.4-1.4 3.4-1.4z" fill="#FFE27A"/></g>':''}</svg>`}
function gem(i,on,z=64){const C=[['#FFD34D','#F5A524'],['#7DE3FF','#3BB8E8'],['#B69CFF','#8461F0'],['#FF9DB8','#F0678E'],['#8CF0C4','#34C38F']][i%5];
 const shapes=['M32 6l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 23l16-2z','M32 6l20 14-8 30H20l-8-30z','M32 4l24 24-24 32L8 28z','M32 6c12 0 22 10 22 22S32 60 32 60 10 40 10 28 20 6 32 6z','M32 4l8 10 14 2-4 13 8 11-13 4-3 14-10-8-10 8-3-14-13-4 8-11-4-13 14-2z'];
 return `<svg class="cp-gem${on?' on':''}" viewBox="0 0 64 70" width="${z}" height="${z*1.09}" aria-hidden="true"><ellipse cx="32" cy="64" rx="20" ry="5" fill="${on?'rgba(0,0,0,.25)':'rgba(0,0,0,.18)'}"/>
 <path d="${shapes[i%5]}" fill="${on?C[1]:'#3A4766'}" transform="translate(0,3)"/><path d="${shapes[i%5]}" fill="${on?C[0]:'#46547A'}"/>
 ${on?`<path d="${shapes[i%5]}" fill="#fff" opacity=".28" clip-path="inset(0 50% 50% 0)"/>`:`<circle cx="32" cy="30" r="5" fill="#2E3A5C"/><rect x="29.5" y="31" width="5" height="10" rx="2" fill="#2E3A5C"/>`}</svg>`}
/* ---------- the path ---------- */
function path(s){const c=s.count||0,done=!!s.checkedToday,todayK=done?c:c+1,from=Math.max(1,todayK-2),to=todayK+4,[c1,c2]=col(s.category);
 const X=[50,72,58,30,22,40,66,74,52,28];
 const nodes=[];for(let k=from;k<=to;k++){const ms=SPX.find(m=>m[0]===k),state=k<todayK||(k===todayK&&done)?'done':k===todayK?'today':'lock';nodes.push({k,ms,state,x:X[(k-1)%X.length]})}
 const H=136,top=34,h=top+nodes.length*H;
 const pts=nodes.map((n,i)=>[n.x,top+i*H+40]);
 const line=pts.map((p,i)=>`${i?'L':'M'}${p[0]} ${p[1]}`).join(' ');
 const doneUpTo=nodes.findIndex(n=>n.state!=='done');const litPts=pts.slice(0,(doneUpTo<0?pts.length:doneUpTo+1));
 const lit=litPts.map((p,i)=>`${i?'L':'M'}${p[0]} ${p[1]}`).join(' ');
 return `<div class="cp-path" style="height:${h}px;--c1:${c1};--c2:${c2}">
 <svg class="cp-lines" viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${line}" class="cp-l0" vector-effect="non-scaling-stroke"/>${litPts.length>1?`<path d="${lit}" class="cp-l1" vector-effect="non-scaling-stroke"/>`:''}</svg>
 ${nodes.map((n,i)=>{const y=top+i*H;const lbl=n.ms?`<span class="cp-ml">${n.ms[1]} · ${n.k} days</span>`:'';
  if(n.ms&&n.state!=='today')return `<div class="cp-n cp-m ${n.state}" style="left:${n.x}%;top:${y}px">${chest(n.state==='done',74)}${lbl}</div>`;
  if(n.state==='today')return `<div class="cp-n cp-today" style="left:${n.x}%;top:${y}px"><span class="cp-tip">${n.ms?`Day ${n.k}: ${n.ms[1]}!`:'Check in'}</span><button class="cp-btn today" data-a="stin" data-id="${esc(s.id)}" aria-label="Check in for day ${n.k}">${icStar(40)}</button><span class="cp-ring"></span>
   <span class="cp-spk" aria-hidden="true">${typeof spark==='function'?spark('eager',64):''}</span></div>`;
  return `<div class="cp-n ${n.state}" style="left:${n.x}%;top:${y}px"><span class="cp-btn ${n.state}${n.state==='done'&&n.k===todayK?' now':''}">${n.state==='done'?(n.k===todayK?icCheck(34):icStar(32)):icLock(30)}</span>${n.state==='done'?`<em class="cp-d">Day ${n.k}</em>`:''}</div>`}).join('')}
 </div>`}
function panel(D){const ss=(D&&D.streaks)||[];if(!ss.length)return '';if(SEL>=ss.length)SEL=0;const s=ss[SEL],xp=xpOf(ss),lv=lvlOf(xp),[c1,c2]=col(s.category);
 const next=SPX.find(m=>m[0]>(s.count||0)),wd=new Date().toLocaleDateString(undefined,{weekday:'short'});
 return `<section class="cp" aria-label="Your streak">
 <div class="cp-stats"><span class="cp-av">${typeof spark==='function'?spark('happy',46):''}</span>
  <span class="cp-st s1">${icStar(24,'#FF9F1C')}<b>${s.count||0}</b></span><span class="cp-st s2"><i class="cp-gemi"></i><b>${xp.toLocaleString()}</b></span><span class="cp-st s3"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z" fill="#5BC0FF"/><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10z" fill="#3BA3E8"/></svg><b>${s.shields||0}</b></span></div>
 ${ss.length>1?`<div class="cp-pick">${ss.map((x,i)=>`<button class="${i===SEL?'on':''}" data-cpsel="${i}" style="--c1:${col(x.category)[0]}">${esc(x.title)}</button>`).join('')}</div>`:''}
 <div class="cp-banner" style="--c1:${c1};--c2:${c2}"><small>Level ${lv} · ${rk(lv)}</small><b>${esc(s.title||'My streak')}</b></div>
 <div class="cp-body"><div class="cp-side"><div class="cp-tile t1"><span>${typeof spark==='function'?spark(s.count?'happy':'eager',54):''}</span><b>${s.count||0} day${s.count===1?'':'s'}</b></div>
   <div class="cp-tile t2"><span><svg viewBox="0 0 24 24" width="40" height="40"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z" fill="#7DD3FC"/><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10z" fill="#38BDF8"/><path d="M9 12l2 2 4-4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><b>${s.shields||0} shield${s.shields===1?'':'s'}</b></div>
   <div class="cp-tile t3"><span class="cp-wd">${s.checkedToday?icCheck(30):icStar(30,'#FFD34D')}</span><b>${esc(wd)}</b></div></div>
  ${path(s)}</div>
 ${next?`<div class="cp-next"><i></i><span>${next[0]-(s.count||0)} more day${next[0]-(s.count||0)===1?'':'s'} to ${next[1]}</span><i></i></div>`:''}
 </section>`}
function tiers(D){const ss=(D&&D.streaks)||[];if(!ss.length)return '';const xp=xpOf(ss),lv=lvlOf(xp),cur=40*Math.pow(lv-1,2),nx=40*Math.pow(lv,2),p=Math.max(4,Math.round((xp-cur)/(nx-cur)*100));
 const start=Math.max(0,Math.min(lv-1,RANKS.length-4)),show=RANKS.slice(start,start+4);
 return `<div class="cp-tiers"><div class="cp-tg">${show.map((r,i)=>`<div class="cp-tier${start+i<lv?' on':''}${start+i===lv-1?' cur':''}">${gem(start+i,start+i<lv,start+i===lv-1?78:58)}</div>`).join('')}</div>
 <div class="cp-th"><b>${rk(lv)} tier</b><span>${(xp-cur).toLocaleString()} / ${(nx-cur).toLocaleString()} XP</span></div>
 <div class="cp-tb"><i style="width:${p}%"></i>${chest(false,44)}</div><p class="cp-tn">Every check-in earns 10 XP. Reach ${rk(lv+1)} to open the chest.</p></div>`}
function mount(){if(routeOf()!=='streaks')return;const root=document.querySelector('.stp');if(!root)return;const hero=root.querySelector('section.sx.sx2');const D=stData&&stData();
 if(!hero||!D||!(D.streaks||[]).length){root.querySelector('.cp')?.remove();root.classList.remove('cp-on');return}
 const h=panel(D);let el=root.querySelector('.cp');
 if(!el||el.dataset.h!==h){const t=document.createElement('div');t.innerHTML=h;const n=t.firstElementChild;n.dataset.h=h;if(el)el.replaceWith(n);else hero.before(n);el=n;
  const today=el.querySelector('.cp-today');if(today&&!mount.scrolled){mount.scrolled=1}}
 root.classList.add('cp-on');
 const ms=root.querySelector('.sk-pane[data-p="ms"]');if(ms){const th=tiers(D);let t=ms.querySelector('.cp-tiers');if(!t||t.dataset.h!==th){const w=document.createElement('div');w.innerHTML=th;const n=w.firstElementChild;if(n){n.dataset.h=th;t?t.replaceWith(n):ms.prepend(n)}}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cpsel]');if(!b)return;SEL=+b.dataset.cpsel;mount()});
render=(o=>function(){const r=o.apply(this,arguments);try{mount()}catch(e){console.warn(e)}return r})(render);
new MutationObserver(()=>{try{if(routeOf()==='streaks'){const root=document.querySelector('.stp');if(root&&root.querySelector('section.sx.sx2')&&(!root.querySelector('.cp')||!root.querySelector('.cp-tiers')))mount()}}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});
try{render()}catch(e){}
})();
