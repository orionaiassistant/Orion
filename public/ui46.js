/* ui46: launch polish.
   1. The headline, rebuilt from scratch with its own class so no older style can touch it.
   2. The landing streak example is now Sparky's star sky, playing the real check-in animation.
   3. Orion leads every mode preview. */

/* ---------- 1. headline ---------- */
landing=(old=>function(){return old().replace(/<h1 class="hh">[\s\S]*?<\/h1>/,'<h1 class="hx"><span class="hx-l">Your own</span> <span class="hx-l hx-c">personal</span> <span class="hx-l">intelligence.</span></h1>')})(landing);

/* ---------- 2. Sparky on the landing page ---------- */
const LSD={busy:false,timer:null,io:null,seen:false};
function lsdStreak(done){const t=dnum(localDay());return{id:'lsdemo',category:'reading',title:'Read 5 pages',count:done?70:69,best:70,shields:1,checkedToday:!!done,last_day:dstr(done?t:t-1)}}
function lsdHTML(done){let h='';try{h=sxHero(lsdStreak(done))}catch(e){return ''}
 return h.replace('class="sx sx2','class="sx sx2 lsd').replace(/data-a="stin" data-id="[^"]*"/,'data-a="lsdplay"').replace(/data-a="sxfocus"/g,'data-x="0"')}
function lsdBurst(el,host){const r=el.getBoundingClientRect(),hr=host.getBoundingClientRect();
 for(let i=0;i<14;i++){const s=document.createElement('i'),a=i/14*Math.PI*2;s.className='stburst lsd-b';s.style.cssText=`position:absolute;left:${r.left-hr.left+r.width/2}px;top:${r.top-hr.top+r.height/2}px;--dx:${Math.cos(a)*(70+Math.random()*50)}px;--dy:${Math.sin(a)*(55+Math.random()*35)}px;--r:${Math.random()*360}deg`;host.appendChild(s);setTimeout(()=>s.remove(),950)}}
function lsdPlay(){const box=document.querySelector('.lsd-box');if(!box||LSD.busy)return;const card=box.querySelector('.lsd');if(!card)return;LSD.busy=true;
 const btn=card.querySelector('.sx2-btn'),rm=NXC.rm;
 if(btn){btn.classList.add('ignite','squish');lsdBurst(btn,box)}
 setTimeout(()=>{/* swap to the checked-in state, then animate the changes */
  box.innerHTML=lsdHTML(true);const c=box.querySelector('.lsd');if(!c){LSD.busy=false;return}c.classList.add('lsd-win');
  const n=c.querySelector('.sx3-n');if(n){n.dataset.done=1;n.innerHTML=sxOdo?sxOdo(69,70):'70';requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.add('roll')))}
  const days=c.querySelectorAll('.sx-week .sx-d.done');const today=days[days.length-1];if(today)today.classList.add('lsd-pop');
  const sp=c.querySelector('.sx2-spark .spk');if(sp)sp.classList.add('lsd-jump');
  if(!rm){const conf=document.createElement('div');conf.className='lsd-conf';const cols=['#FFD76A','#FF9F1C','#60A5FA','#A78BFA','#34D399','#F472B6'];
   conf.innerHTML=Array.from({length:26},(_,i)=>`<i class="${i%3===0?'st':''}" style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(.4+Math.random()*.8).toFixed(2)};--r:${Math.round(Math.random()*720-360)}deg;--d:${(Math.random()*.25).toFixed(2)}s;background:${cols[i%cols.length]}"></i>`).join('');c.appendChild(conf);setTimeout(()=>conf.remove(),2200)}
  /* reset so it can play again */
  clearTimeout(LSD.timer);LSD.timer=setTimeout(()=>{const b=document.querySelector('.lsd-box');if(b){b.classList.add('lsd-fade');setTimeout(()=>{b.innerHTML=lsdHTML(false);b.classList.remove('lsd-fade');LSD.busy=false;lsdArm()},350)}else LSD.busy=false},5200)},rm?0:460)}
function lsdArm(){clearTimeout(LSD.auto);if(!LSD.vis)return;LSD.auto=setTimeout(()=>{if(LSD.vis)lsdPlay()},LSD.seen?6500:1400);LSD.seen=true}
/* the old network demo is gone; its painter stands down */
lsPaint=(old=>function(){if(!document.querySelector('.lstreak .lsn'))return;return old.apply(this,arguments)})(lsPaint);
ACT.lsdplay=()=>{clearTimeout(LSD.auto);lsdPlay()};
streakSec=(old=>function(){let h=old();
 h=h.replace(/<div class="lsc lsmain"[\s\S]*?(?=<div class="lsc lsfr")/,`<div class="lsd-box">${lsdHTML(false)}</div>`)
  .replace('watch your streak grow into a living network','watch Sparky, your streak star, glow brighter every day')
  .replace(/<b>It grows as you do\.<\/b>[^<]*/,'<b>It grows as you do.</b> Sparky lights up, earns badges at 3, 7, 14 and 30 days, and keeps going all the way to a full year.');
 return h})(streakSec);
render=(old=>function(){const r=old.apply(this,arguments);try{const box=document.querySelector('.lsd-box');if(box&&!box.dataset.io){box.dataset.io=1;LSD.busy=false;LSD.seen=false;if(LSD.io)LSD.io.disconnect();
  LSD.io=new IntersectionObserver(es=>{LSD.vis=es.some(e=>e.isIntersecting);if(LSD.vis)lsdArm();else clearTimeout(LSD.auto)},{threshold:.45});LSD.io.observe(box)}}catch(e){}return r})(render);

/* Sparky leads the progress row too: no more network art, just the next badge */
sxHero=(old=>function(s){return old(s).replace(/<div class="sx2-art">[\s\S]*?<\/div><div><b>[^<]*<\/b>/,`<div class="sx2-art sx2-art-s">${spark('happy',44)}</div><div><b>Next badge</b>`)})(sxHero);

/* ---------- 3. Orion leads the previews ---------- */
try{LMODE='orion'}catch(e){}
try{if(typeof SHOWCASE==='object'&&!SHOWCASE.orion)SHOWCASE.orion=['What should I focus on today?','Help me launch a business in 30 days','I make $4,200 a month. Build me a budget'];DEMO_SIG='orion'}catch(e){}
landing=(old=>function(){return old()
 .replace('<b>Pick how it works</b>','<b>Make it yours</b>').replace(/Pick how it works<\/h3>/,'Make it yours</h3>')
 .replace('Choose a mode: POLARIS for your day, NOVA for building, ATLAS for research, AURA for life.','Orion handles everything. Want a sharper focus? Switch to POLARIS, NOVA, ATLAS or AURA anytime.')})(landing);
render();
