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
/* ---------- the sky: every check-in lights one star of a real constellation ---------- */
const SKY=[
 {n:'Orion',m:'The Hunter',s:[['Betelgeuse',.24,.16],['Bellatrix',.70,.20],['Mintaka',.60,.47],['Alnilam',.50,.51],['Alnitak',.40,.55],['Saiph',.30,.86],['Rigel',.74,.82]],l:[[0,1],[0,4],[1,2],[2,3],[3,4],[4,5],[2,6]]},
 {n:'Cassiopeia',m:'The Queen',s:[['Caph',.10,.34],['Schedar',.30,.62],['Navi',.50,.38],['Ruchbah',.70,.64],['Segin',.90,.40]],l:[[0,1],[1,2],[2,3],[3,4]]},
 {n:'Big Dipper',m:'The Great Bear',s:[['Dubhe',.80,.24],['Merak',.82,.50],['Phecda',.60,.56],['Megrez',.57,.32],['Alioth',.40,.30],['Mizar',.24,.25],['Alkaid',.08,.36]],l:[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]]},
 {n:'Lyra',m:'The Lyre',s:[['Vega',.42,.12],['Zeta',.50,.36],['Delta',.72,.40],['Gamma',.66,.80],['Sheliak',.42,.74]],l:[[0,1],[1,2],[2,3],[3,4],[4,1]]},
 {n:'Cygnus',m:'The Swan',s:[['Deneb',.50,.08],['Sadr',.50,.42],['Gienah',.16,.50],['Fawaris',.84,.34],['Eta',.50,.66],['Albireo',.50,.92]],l:[[0,1],[1,2],[1,3],[1,4],[4,5]]},
 {n:'Leo',m:'The Lion',s:[['Regulus',.24,.76],['Eta Leonis',.22,.56],['Algieba',.28,.40],['Adhafera',.20,.25],['Rasalas',.32,.13],['Zosma',.68,.44],['Denebola',.92,.60],['Chertan',.66,.68]],l:[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[6,7],[7,0]]},
 {n:'Gemini',m:'The Twins',s:[['Castor',.22,.10],['Pollux',.46,.14],['Mebsuta',.26,.42],['Wasat',.52,.46],['Tejat',.22,.70],['Mekbuda',.62,.62],['Propus',.10,.82],['Alhena',.50,.86]],l:[[0,1],[0,2],[2,4],[4,6],[1,3],[3,5],[5,7]]},
 {n:'Scorpius',m:'The Scorpion',s:[['Graffias',.84,.10],['Dschubba',.78,.24],['Pi Sco',.88,.36],['Antares',.62,.34],['Tau Sco',.55,.45],['Larawag',.48,.58],['Mu Sco',.44,.72],['Zeta Sco',.40,.86],['Sargas',.24,.92],['Shaula',.14,.80]],l:[[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9]]}];
const SKYLEN=SKY.reduce((a,c)=>a+c.s.length,0);
function skyAt(count){let rest=count%SKYLEN,round=Math.floor(count/SKYLEN);for(let i=0;i<SKY.length;i++){const n=SKY[i].s.length;if(rest<n||(rest===n&&i===SKY.length-1))return {i,lit:rest,round};rest-=n}return {i:0,lit:0,round:round+1}}
function sky(s){const c=s.count||0,done=!!s.checkedToday;
 // the constellation you're on: if today's star just completed one, keep showing it complete
 let pos=skyAt(c);if(done&&pos.lit===0&&c>0){const prev=skyAt(c-1);pos={i:prev.i,lit:SKY[prev.i].s.length,round:prev.round}}
 const C=SKY[pos.i],lit=pos.lit,nextI=done?-1:lit,complete=lit>=C.s.length;
 const W=320,H=280,P=(x,y)=>[18+x*(W-36),16+y*(H-32)];
 const lines=C.l.map(([a,b])=>{const [x1,y1]=P(C.s[a][1],C.s[a][2]),[x2,y2]=P(C.s[b][1],C.s[b][2]);const on=a<lit&&b<lit;return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${on?'on':''}"/>`}).join('');
 const stars=C.s.map(([nm,x,y],k)=>{const [px,py]=P(x,y),st=k<lit?'lit':k===nextI?'next':'dim';
  return `<g class="cs ${st}" transform="translate(${px} ${py})"${st==='next'?` data-a="stin" data-id="${esc(s.id)}" role="button" aria-label="Light ${nm}"`:''}>${st==='next'?'<circle r="22" class="cs-ring"/>':''}${st==='lit'?'<circle r="14" class="cs-halo"/>':''}<path d="M0 -${st==='dim'?5:9} L${st==='dim'?1.4:2.6} -${st==='dim'?1.4:2.6} L${st==='dim'?5:9} 0 L${st==='dim'?1.4:2.6} ${st==='dim'?1.4:2.6} L0 ${st==='dim'?5:9} L-${st==='dim'?1.4:2.6} ${st==='dim'?1.4:2.6} L-${st==='dim'?5:9} 0 L-${st==='dim'?1.4:2.6} -${st==='dim'?1.4:2.6}Z" class="cs-p"/>${st!=='dim'?`<text y="${y>.8?-18:24}" class="cs-n">${nm}</text>`:''}</g>`}).join('');
 const nextStar=!done&&!complete?C.s[lit][0]:null;
 return `<div class="cp-sky${complete?' done':''}"><div class="cp-skyh"><div><small>${pos.round?`Sky ${pos.round+1} · `:''}Constellation ${pos.i+1} of ${SKY.length}</small><b>${C.n}</b><span>${C.m}</span></div><em>${Math.min(lit,C.s.length)} / ${C.s.length} stars</em></div>
 <svg class="cp-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="${C.n}: ${lit} of ${C.s.length} stars lit">${lines}${stars}</svg>
 ${complete?`<div class="cp-done">${icStar(18,'#FFD34D')} ${C.n} complete! Next up: ${SKY[(pos.i+1)%SKY.length].n}</div>`:''}
 ${done?`<div class="cp-cta done">${icCheck(20)} Star lit for today. See you tomorrow!</div>`:`<button class="cp-cta" data-a="stin" data-id="${esc(s.id)}">${icStar(20)} Check in and light ${nextStar||'a star'}</button>`}
 </div>`}
function chart(s){const c=s.count||0,pos=skyAt(c);let acc=0;
 return `<div class="cp-chart"><b class="cp-chh">Your star chart</b><div class="cp-chg">${SKY.map((C,i)=>{const start=acc;acc+=C.s.length;const got=pos.round>0||c>=acc,cur=!got&&c>=start;const pct=got?100:cur?Math.round((c-start)/C.s.length*100):0;
  const lines=C.l.map(([a,b])=>`<line x1="${6+C.s[a][1]*52}" y1="${6+C.s[a][2]*40}" x2="${6+C.s[b][1]*52}" y2="${6+C.s[b][2]*40}"/>`).join('');
  return `<div class="cp-ch${got?' got':''}${cur?' cur':''}"><svg viewBox="0 0 64 52">${lines}${C.s.map(([n,x,y])=>`<circle cx="${6+x*52}" cy="${6+y*40}" r="2.2"/>`).join('')}</svg><span>${C.n}</span>${cur?`<i style="--p:${pct}%"></i>`:''}</div>`}).join('')}</div></div>`}
function panel(D){const ss=(D&&D.streaks)||[];if(!ss.length)return '';if(SEL>=ss.length)SEL=0;const s=ss[SEL],xp=xpOf(ss),lv=lvlOf(xp),[c1,c2]=col(s.category);
 return `<section class="cp" aria-label="Your streak">
 <div class="cp-stats"><span class="cp-av">${typeof spark==='function'?spark(s.checkedToday?'happy':'eager',46):''}</span>
  <span class="cp-st s1" title="Day streak">${icStar(24,'#FF9F1C')}<b>${s.count||0}</b><small>days</small></span><span class="cp-st s2" title="XP"><i class="cp-gemi"></i><b>${xp.toLocaleString()}</b><small>XP</small></span><span class="cp-st s3" title="Shields"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z" fill="#5BC0FF"/><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10z" fill="#3BA3E8"/></svg><b>${s.shields||0}</b><small>shields</small></span></div>
 ${ss.length>1?`<div class="cp-pick">${ss.map((x,i)=>`<button class="${i===SEL?'on':''}" data-cpsel="${i}" style="--c1:${col(x.category)[0]}">${esc(x.title)}</button>`).join('')}</div>`:''}
 <div class="cp-banner" style="--c1:${c1};--c2:${c2}"><small>Level ${lv} · ${rk(lv)}</small><b>${esc(s.title||'My streak')}</b></div>
 ${sky(s)}${chart(s)}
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
