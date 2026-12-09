/* ui30: a warmer, more intuitive first impression.
   - "orion" wordmark: lowercase, friendly geometry, the i's dot is a small North Star (the logo keeps its star)
   - hero intro: starlight gathers into the orb, the web connects, the words rise in (once per visit, never with reduced motion)
   - under the orb: a live mini-conversation that shows what Orion does, in each mode, instead of status pills
   - the canvas orbs no longer carry the star pendant (see ui27) */

const WM_STAR='M5 0C5.4 2.6 7.4 4.6 10 5 7.4 5.4 5.4 7.4 5 10 4.6 7.4 2.6 5.4 0 5 2.6 4.6 4.6 2.6 5 0Z';
const wordmark=(cls='')=>`<span class="wm ${cls}" role="img" aria-label="Orion"><span aria-hidden="true">or</span><span class="wm-i" aria-hidden="true">ı<svg viewBox="0 0 10 10"><path d="${WM_STAR}"/></svg></span><span aria-hidden="true">on</span></span>`;
function wmApply(){return;document.querySelectorAll('.brand>span:not(.wm):not([class])').forEach(s=>{if(s.textContent.trim()==='Orion'&&!s.children.length)s.outerHTML=wordmark()})}

/* ---------- the live conversation under the orb ---------- */
const HCONV=[
 {m:'polaris',u:'Remind me to pay rent tonight',st:'done',r:'Done. I\'ll remind you at 8 PM.',chip:['check','Reminder set']},
 {m:'nova',u:'Help me launch my candle shop',st:'executing',r:'Here\'s a 30-day plan: 4 milestones, 14 steps. It\'s on your screen.',chip:['flag','Plan ready']},
 {m:'atlas',u:'Are strawberries actually healthy?',st:'done',r:'Yes. They\'re rich in vitamin C and fiber. I separated what\'s proven from what\'s still debated.',chip:['book','Research ready']},
 {m:'aura',u:'I make $4,200 a month. Help me budget',st:'done',r:'Try $2,100 for needs, $1,260 for wants and $840 for savings.',chip:['chart','Budget chart']},
 {m:'polaris',u:'Tidy up my Downloads folder',st:'approval',r:'I\'ll sort 48 files into folders. Okay to go ahead?',ask:true}];
let HC_I=0,HC_T=[],HC_ON=false;
const hcClear=()=>{HC_T.forEach(clearTimeout);HC_T=[]};
const hcAt=(ms,f)=>HC_T.push(setTimeout(f,ms));
function hcOrb(st,pal){const o=document.querySelector('.lh2 .hmark .nx');if(!o)return;for(const s of NX_STATES)o.classList.toggle('s-'+s,s===st);if(pal!==undefined){if(pal)o.dataset.pal=pal;else delete o.dataset.pal}}
function hcRun(){const box=document.querySelector('.hconv');if(!box){HC_ON=false;hcClear();return}HC_ON=true;
 const x=HCONV[HC_I%HCONV.length],md=sigOf(x.m),rm=NXC.rm;HC_I++;
 box.style.setProperty('--c',md.h);box.classList.remove('out');
 box.innerHTML=`<div class="hc-mode">${ic(md.icon,12)} ${md.name}<span>${md.role}</span></div><div class="hc-u"><span class="hc-t"></span><i class="hc-caret"></i></div><div class="hc-o"><span class="hc-dots"><i></i><i></i><i></i></span></div>`;
 const t=box.querySelector('.hc-t'),o=box.querySelector('.hc-o');let k=0;
 hcOrb('listening',sigPal(x.m));
 const type=()=>{if(rm){t.textContent=x.u;return}t.textContent=x.u.slice(0,++k);if(k<x.u.length)hcAt(26+Math.random()*30,type)};type();
 const tType=rm?200:x.u.length*40+250;
 hcAt(tType,()=>{box.classList.add('typed');hcOrb('thinking')});
 hcAt(tType+1100,()=>{hcOrb(x.st);o.innerHTML=`<p>${esc(x.r)}</p>${x.chip?`<span class="hc-chip">${ic(x.chip[0],12)} ${x.chip[1]}</span>`:''}${x.ask?`<span class="hc-ask"><em>Not now</em><b>Approve</b></span>`:''}`;o.classList.add('in')});
 hcAt(tType+1100+(x.ask?3600:3000),()=>{box.classList.add('out');hcOrb('idle')});
 hcAt(tType+1100+(x.ask?3600:3000)+450,()=>{box.classList.remove('typed');hcRun()})}

/* ---------- the night sky behind the hero, and the intro ---------- */
let SKY=null;
/* circuit traces from the edges to the orb, drawn on a fine grid; small packets of light travel along them into Orion */
function skyStart(intro){const sec=document.querySelector('.lh2'),cv=sec&&sec.querySelector('.hsky');if(!cv)return;cancelAnimationFrame(SKY&&SKY.raf);
 const ctx=cv.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);let traces=[],key='';
 const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
 function build(W,H,ox,oy,or){const G=24*dpr,snap=v=>Math.round(v/G)*G,n=W<900*dpr?7:12,out=[];
  for(let i=0;i<n;i++){const side=i%4;
   const lim=Math.min(W,ox+or*1.6);let sx,sy;if(side<=1){sx=0;sy=snap(rnd()*H)}else if(side===2){sx=snap(rnd()*lim);sy=0}else{sx=snap(rnd()*lim);sy=H}
   const ang=Math.atan2(sy-oy,sx-ox)+(rnd()-.5)*.5,ex=ox+Math.cos(ang)*or,ey=oy+Math.sin(ang)*or;
   /* a right-angle route with a 45° bend near the end, like a board trace */
   const mx=snap(sx+(ex-sx)*(.35+rnd()*.3)),pts=[[sx,sy],[mx,sy],[mx,snap(ey)],[ex,ey]];
   let L=0;const seg=[];for(let k=1;k<pts.length;k++){const l=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);seg.push(l);L+=l}
   out.push({pts,seg,L,sp:(.08+rnd()*.1),ph:rnd(),c:i%5===0?[150,120,255]:i%3===0?[60,220,200]:[90,160,255]})}return out}
 const at=(t,d)=>{let k=0,acc=0;while(k<t.seg.length-1&&acc+t.seg[k]<d){acc+=t.seg[k];k++}const f=t.seg[k]?(d-acc)/t.seg[k]:0,a=t.pts[k],b=t.pts[k+1];return[a[0]+(b[0]-a[0])*Math.min(1,Math.max(0,f)),a[1]+(b[1]-a[1])*Math.min(1,Math.max(0,f))]};
 const path=(t,upTo)=>{ctx.beginPath();ctx.moveTo(t.pts[0][0],t.pts[0][1]);let acc=0;for(let k=1;k<t.pts.length;k++){const l=t.seg[k-1];if(acc+l>=upTo){const p=at(t,upTo);ctx.lineTo(p[0],p[1]);break}ctx.lineTo(t.pts[k][0],t.pts[k][1]);acc+=l}};
 SKY={raf:0,t0:performance.now(),intro};
 const frame=now=>{if(!document.body.contains(cv))return;const r=sec.getBoundingClientRect();if(r.bottom<0||document.hidden){SKY.raf=requestAnimationFrame(frame);return}
  const W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const orb=sec.querySelector('.hmark .nx');let ox=W*.3,oy=H*.45,or=120*dpr;if(orb){const q=orb.getBoundingClientRect();ox=(q.left+q.width/2-r.left)*dpr;oy=(q.top+q.height/2-r.top)*dpr;or=q.width/2*dpr*1.02}
  const k2=[W,H,Math.round(ox),Math.round(oy)].join();if(k2!==key){key=k2;traces=build(W,H,ox,oy,or)}
  ctx.clearRect(0,0,W,H);const t=(now-SKY.t0)/1000,draw=SKY.intro?Math.min(1,Math.max(0,(t-.15)/1.3)):1,ease=1-Math.pow(1-draw,3);
  /* fine grid, fading toward the edges */
  const G=24*dpr;ctx.fillStyle='rgba(140,170,230,.10)';for(let x=G;x<W;x+=G)for(let y=G;y<H;y+=G){const d=Math.hypot(x-ox,y-oy)/Math.hypot(W,H);if(d<.7)ctx.fillRect(x-dpr*.6,y-dpr*.6,1.2*dpr,1.2*dpr)}
  ctx.lineWidth=1*dpr;ctx.lineJoin='round';
  for(const tr of traces){const upTo=tr.L*ease;ctx.strokeStyle=`rgba(${tr.c},.16)`;path(tr,upTo);ctx.stroke();
   /* end pads */
   ctx.fillStyle=`rgba(${tr.c},.45)`;ctx.fillRect(tr.pts[0][0]-2*dpr,tr.pts[0][1]-2*dpr,4*dpr,4*dpr);
   if(draw<1){const p=at(tr,upTo);ctx.fillStyle=`rgba(220,236,255,.95)`;ctx.beginPath();ctx.arc(p[0],p[1],2*dpr,0,6.2832);ctx.fill();continue}
   /* packets */
   if(NXC.rm)continue;for(let j=0;j<2;j++){const f=((t*tr.sp+tr.ph+j*.5)%1),d=f*tr.L,len=34*dpr,g0=at(tr,Math.max(0,d-len)),g1=at(tr,d);
    const g=ctx.createLinearGradient(g0[0],g0[1],g1[0],g1[1]);g.addColorStop(0,`rgba(${tr.c},0)`);g.addColorStop(1,`rgba(${tr.c.map(v=>Math.min(255,v+80))},${.85*Math.min(1,(1-f)*4)})`);
    ctx.strokeStyle=g;ctx.lineWidth=1.8*dpr;path(tr,d);ctx.save();ctx.setLineDash([len,1e5]);ctx.lineDashOffset=-Math.max(0,d-len);ctx.stroke();ctx.restore();ctx.lineWidth=1*dpr}}
  if(!NXC.rm||draw<1)SKY.raf=requestAnimationFrame(frame)};
 SKY.raf=requestAnimationFrame(frame)}

function heroIntro(){const sec=document.querySelector('.lh2');if(!sec)return;let first=false;try{first=!sessionStorage.getItem('orion.intro');sessionStorage.setItem('orion.intro','1')}catch(e){}
 const intro=first&&!NXC.rm;sec.classList.toggle('intro',intro);
 const orb=sec.querySelector('.hmark .nx');if(orb&&intro)orb.dataset.intro=performance.now()+700;
 skyStart(intro);hcClear();HC_I=0;hcAt(intro?700:250,hcRun)}

/* ---------- landing: new hero visual ---------- */
landing=(old=>function(){let h=old();
 h=h.replace(/<div class="hmark">[\s\S]*?<\/div><\/div><\/section>/,`<div class="hmark hm2">${mark('idle',300)}<div class="hconv" aria-hidden="true"></div></div></div><canvas class="hsky" aria-hidden="true"></canvas></section>`);
 h=h.replace('<h1>Your own personal assistant.</h1>','<h1><span class="w">Your</span> <span class="w">own</span> <span class="w hl">personal</span> <span class="w">assistant.</span></h1>');
 return h})(landing);

render=(old=>function(){old();wmApply();const home=routeOf()==='home';document.documentElement.classList.toggle('lp',home);
 if(home)requestAnimationFrame(heroIntro);else{hcClear();HC_ON=false;if(SKY)cancelAnimationFrame(SKY.raf)}})(render);
render.keep=true;
document.addEventListener('visibilitychange',()=>{if(document.hidden)hcClear();else if(routeOf()==='home'&&document.querySelector('.hconv'))hcRun()});
render();
