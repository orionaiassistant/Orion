/* ui18: the living orb. Large orbs are drawn with light on a canvas so the star sits deep inside the glass:
   haze drifts in front of and behind it, it tilts with depth, its glow lights the fog, and the sphere refracts it.
   Small sizes keep the crisp logo (the SVG mark from ui17). Same states and the same state machine (ORB). */

const markLogo=mark;
mark=function(st='idle',z=28,live=false){if(z<40)return markLogo(st,z,live);st=NX_ALIAS[st]||st;
 return `<span class="nx nxc s-${st}${live?' live':''}" style="--z:${z}px" aria-hidden="true"><i class="nx-au"></i><canvas class="nx-cv"></canvas><i class="nx-rm"></i></span>`};

const NXC={orbs:new Set(),raf:0,col:null,lite:false};
const rgb=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${Math.max(0,Math.min(1,a)).toFixed(3)})`;
const mixc=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
function nxCol(){const cs=getComputedStyle(document.documentElement),g=k=>(cs.getPropertyValue(k).trim()||'0 0 0').split(/\s+/).map(Number);
 NXC.col={core:g('--o-core'),mid:g('--o-mid'),deep:g('--o-deep'),glow:g('--o-glow'),tint:g('--o-tint'),warm:g('--o-warm'),err:g('--o-err'),bright:+cs.getPropertyValue('--o-bright')||1,int:+cs.getPropertyValue('--o-int')||1};
 NXC.rm=document.documentElement.classList.contains('orb-rm');NXC.lite=document.documentElement.classList.contains('orb-lite');nxKick()}
new MutationObserver(nxCol).observe(document.documentElement,{attributes:true,attributeFilter:['data-orbp','style','class']});

/* what each state asks of the light; the orb eases toward it, so interrupted states flow into each other */
const NX_T={
 idle:{e:.34,glow:.55,haze:1,rays:0,parts:0,str:0,warm:0,err:0,rim:0,focus:0,fog:1,sway:.05,drift:.022,fq:1},
 listening:{e:.5,glow:.72,haze:1.3,rays:0,parts:0,str:0,warm:0,err:0,rim:.55,focus:.2,fog:.8,sway:.03,drift:.016,fq:1.2},
 calling:{e:.5,glow:.7,haze:1.4,rays:0,parts:0,str:0,warm:0,err:0,rim:.45,focus:.2,fog:.8,sway:.04,drift:.02,fq:1.3},
 thinking:{e:.62,glow:.75,haze:1.6,rays:.55,parts:1,str:0,warm:0,err:0,rim:0,focus:1,fog:.7,sway:.09,drift:.04,fq:1.1},
 speaking:{e:.5,glow:.7,haze:1.3,rays:0,parts:0,str:0,warm:0,err:0,rim:.2,focus:.3,fog:.8,sway:.045,drift:.02,fq:1.4},
 executing:{e:.8,glow:.82,haze:2.4,rays:0,parts:.25,str:1,warm:0,err:0,rim:0,focus:.4,fog:.7,sway:.07,drift:.03,fq:2},
 approval:{e:.4,glow:.6,haze:.6,rays:0,parts:0,str:0,warm:1,err:0,rim:.6,focus:.1,fog:1,sway:.025,drift:.012,fq:.7},
 done:{e:.6,glow:.85,haze:1,rays:0,parts:0,str:0,warm:0,err:0,rim:.3,focus:.3,fog:.8,sway:.05,drift:.022,fq:1},
 error:{e:.22,glow:.35,haze:.7,rays:0,parts:0,str:0,warm:0,err:1,rim:.45,focus:0,fog:1,sway:.02,drift:.01,fq:.6}};
/* each state has its own light color, blended into the orb's own palette */
const NX_HUE={idle:null,listening:[64,214,236],calling:[64,214,236],thinking:[156,124,255],speaking:[96,176,255],executing:[52,224,176],approval:[255,186,96],done:[110,232,160],error:[255,120,140]};
const NX_KEYS=Object.keys(NX_T.idle);

function nxReg(el){if(el.dataset.c)return;el.dataset.c=1;const cv=el.querySelector('canvas');if(!cv)return;
 const o={el,cv,ctx:cv.getContext('2d'),p:{...NX_T.idle},parts:[],seed:Math.random()*100,lt:0,st:null,bloom:0,acked:false,vis:true};
 NXC.orbs.add(o);if(NX_IO2)NX_IO2.observe(el);el._nx=o;nxKick()}
const NX_IO2='IntersectionObserver' in window?new IntersectionObserver(es=>{es.forEach(e=>{if(e.target._nx)e.target._nx.vis=e.isIntersecting});nxKick()},{rootMargin:'60px'}):null;
function nxKick(){if(!NXC.raf)NXC.raf=requestAnimationFrame(nxFrame)}
document.addEventListener('visibilitychange',nxKick);
function nxFrame(now){NXC.raf=0;if(!NXC.col)nxCol();let any=false;
 for(const o of NXC.orbs){if(!o.el.isConnected){NXC.orbs.delete(o);continue}if(!o.vis)continue;any=true;nxDraw(o,now)}
 if(any&&!document.hidden&&!NXC.rm)NXC.raf=requestAnimationFrame(nxFrame)}

/* one 8-point star, same geometry as the logo */
/* each point can reach a little further or settle back, so the star feels alive rather than stamped */
let NX_PL=null;
function starPath(ctx,R){const P=[];for(let i=0;i<8;i++){const card=i%2===0,k=NX_PL?NX_PL[i]:1,L=(card?.47:.29)*R*k,s=(card?.08:.054)*R,a=i*Math.PI/4-Math.PI/2;P.push({a,L,s,card})}return P}
/* arms with gently curved (concave) sides: softer and more organic than straight facets */
const armCP=(ca,sa,L,s,side)=>[ca*L*.34-side*sa*s*.42,sa*L*.34+side*ca*s*.42];
function facet(ctx,a,L,s,side){const ca=Math.cos(a),sa=Math.sin(a),tip=[ca*L,sa*L],sh=[ca*s-side*sa*s,sa*s+side*ca*s],cp=armCP(ca,sa,L,s,side);ctx.beginPath();ctx.moveTo(tip[0],tip[1]);ctx.quadraticCurveTo(cp[0],cp[1],sh[0],sh[1]);ctx.lineTo(0,0);ctx.closePath();return tip}
function drawStar(ctx,R,c,p,yaw,mode){const P=starPath(ctx,R);
 if(mode==='sil'||mode==='path'){ctx.beginPath();for(const q of P){const ca=Math.cos(q.a),sa=Math.sin(q.a),c1=armCP(ca,sa,q.L,q.s,1),c2=armCP(ca,sa,q.L,q.s,-1);ctx.moveTo(ca*q.L,sa*q.L);ctx.quadraticCurveTo(c1[0],c1[1],ca*q.s-sa*q.s,sa*q.s+ca*q.s);ctx.lineTo(0,0);ctx.lineTo(ca*q.s+sa*q.s,sa*q.s-ca*q.s);ctx.quadraticCurveTo(c2[0],c2[1],ca*q.L,sa*q.L);ctx.closePath()}if(mode!=='path')ctx.fill();return}
 for(const pass of [0,1])for(const q of P){if((pass===0)!==!q.card)continue;
  for(const side of [-1,1]){const tip=facet(ctx,q.a,q.L,q.s,side);if(mode==='sil'){ctx.fill();continue}
   const g=ctx.createLinearGradient(tip[0],tip[1],0,0),lit=side<0;const k=lit?1:(.72+yaw*.6);
   if(lit){g.addColorStop(0,rgb(c.tint,.75*k));g.addColorStop(.5,rgb(mixc(c.mid,[255,255,255],.42),.95*k));g.addColorStop(1,rgb(c.core,.98))}
   else{g.addColorStop(0,rgb(mixc(c.mid,c.deep,.3),.85*k));g.addColorStop(.6,rgb(c.mid,.9*k));g.addColorStop(1,rgb(mixc(c.mid,[255,255,255],.5),.95))}
   ctx.fillStyle=g;ctx.globalAlpha=q.card?1:.82;ctx.fill()}}ctx.globalAlpha=1}

function nxDraw(o,now){const el=o.el,cv=o.cv,ctx=o.ctx,C=NXC.col,rect=el.getBoundingClientRect();if(!rect.width)return;
 const dpr=Math.min(NXC.lite?1:2,window.devicePixelRatio||1),W=Math.round(rect.width*dpr);if(cv.width!==W||cv.height!==W){cv.width=cv.height=W}
 const dt=Math.min(.05,o.lt?(now-o.lt)/1000:.016);o.lt=now;const T=(now/1000)*C.int+o.seed;
 let st='idle';for(const s of NX_STATES)if(el.classList.contains('s-'+s)){st=s;break}
 const duo=el.classList.contains('duo'),lvl=parseFloat(el.style.getPropertyValue('--lvl'))||0,pxv=parseFloat(el.style.getPropertyValue('--px'))||0,pyv=parseFloat(el.style.getPropertyValue('--py'))||0;
 if(st!==o.st){if(st==='done')o.bloom=1;o.st=st}
 if(el.classList.contains('ack')){if(!o.acked){o.bloom=Math.max(o.bloom,.6);o.acked=true}}else o.acked=false;
 const tg=NX_T[st]||NX_T.idle,k=NXC.rm?1:1-Math.exp(-dt*2.6);for(const key of NX_KEYS)o.p[key]+=(tg[key]-o.p[key])*k;
 o.p.duo=(o.p.duo||0)+((duo?1:0)-(o.p.duo||0))*k;o.bloom*=Math.exp(-dt*2);
 const hz=NX_HUE[st];o.hue=o.hue||C.glow.slice();o.hk=o.hk||0;const ht=hz||C.glow;for(let i=0;i<3;i++)o.hue[i]+=(ht[i]-o.hue[i])*k;o.hk+=((hz?1:0)-o.hk)*k;
 const p=o.p,R=W/2,cx=R,cy=R,B=C.bright;
 /* natural variation: slow sums of sines, never a loop you can spot */
 const breathe=Math.sin(T*.83)*.6+Math.sin(T*1.37+1.3)*.3+Math.sin(T*.29+2)*.4;
 const energy=p.e+lvl*.45+o.bloom*.45+breathe*.03;
 const HU=o.hue.map(Math.round),glowC=mixc(C.glow,HU,o.hk*.7),tintC=mixc(C.tint,mixc(HU,[255,255,255],.55),o.hk*.3),hazeC=mixc(C.mid,HU,o.hk*.45);
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,W);ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.clip();
 /* 1. the body of the sphere */
 const bodyC=mixc(C.mid,HU,o.hk*.28);let g=ctx.createRadialGradient(cx,cy*1.06,0,cx,cy,R);g.addColorStop(0,rgb(bodyC,.45));g.addColorStop(.38,rgb(mixc(bodyC,C.deep,.45),.75));g.addColorStop(.78,rgb(C.deep,.95));g.addColorStop(1,rgb(mixc(C.deep,[0,0,0],.35),1));ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 /* 2. deep haze behind the star; it gathers toward the center when Orion is thinking */
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<4;i++){const a=T*.11*p.haze+i*1.7+Math.sin(T*.07+i)*.8,rr=R*(.42-p.focus*.22)*(1+.15*Math.sin(T*.19+i*2)),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a*1.1)*rr*.8,s=R*(.5+.1*Math.sin(T*.23+i));
  g=ctx.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,rgb(i%2?tintC:hazeC,(.12+energy*.06)*p.fog*B));g.addColorStop(1,rgb(C.mid,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,W)}
 /* 3. the star's light in the fog */
 o.ph=(o.ph||0)+dt*p.fq*C.int;const PH=o.ph,sx=cx+pxv*R*1.1+(Math.sin(PH*.45)+Math.sin(PH*.83+1.7)*.4)*R*p.drift,sy=cy+pyv*R*1.1+(Math.sin(PH*.9+.6)*.8+Math.cos(PH*.37)*.3)*R*p.drift-lvl*R*.012,gl=R*(.48+energy*.28+o.bloom*.25);
 g=ctx.createRadialGradient(sx,sy,0,sx,sy,gl);g.addColorStop(0,rgb(mixc(C.core,HU,o.hk*.35),(.3+energy*.4)*p.glow*B));g.addColorStop(.35,rgb(glowC,(.16+energy*.16)*p.glow*B));g.addColorStop(1,rgb(glowC,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 /* 4. thinking: fine rays turning slowly */
 if(p.rays>.02){ctx.save();ctx.translate(sx,sy);ctx.rotate(T*.12);for(let i=0;i<18;i++){const a=i/18*Math.PI*2,fl=.5+.5*Math.sin(T*1.4+i*1.9),len=R*(.55+.25*fl);ctx.rotate(Math.PI*2/18);
   const lg=ctx.createLinearGradient(0,R*.14,0,len);lg.addColorStop(0,rgb(C.core,0));lg.addColorStop(.3,rgb(C.core,.14*p.rays*fl));lg.addColorStop(1,rgb(C.core,0));ctx.fillStyle=lg;ctx.fillRect(-R*.004,R*.14,R*.008,len-R*.14)}ctx.restore()}
 /* 5. working: streams of light sweeping one way */
 if(p.str>.02){for(let s=0;s<2;s++){const rad=R*(.64+s*.1),head=T*(1.5+s*.25)+s*2.1;for(let j=0;j<16;j++){const a0=head-j*.06,a1=a0-.06;ctx.beginPath();ctx.arc(cx,cy,rad,a1,a0);ctx.strokeStyle=rgb(s===1?tintC:glowC,.42*p.str*(1-j/16));ctx.lineWidth=Math.max(1,R*.014*(1-j/20));ctx.stroke()}}}
 /* 6. thought particles: drawn in from the edge, gathering into the star */
 if(p.parts>.05&&!NXC.lite&&!NXC.rm){if(Math.random()<p.parts*dt*18)o.parts.push({a:Math.random()*6.28,r:.92,w:(1.1+Math.random()*.9)*(Math.random()<.5?1:-1),s:.6+Math.random()*.6})}
 o.parts=o.parts.filter(q=>{q.r-=dt*(.22+(1-q.r)*.35);q.a+=q.w*dt;if(q.r<.07)return false;const x=sx+Math.cos(q.a)*q.r*R,y=sy+Math.sin(q.a)*q.r*R*.92,al=Math.sin(Math.PI*(1-q.r))*.9,rs=R*.022*q.s;
  g=ctx.createRadialGradient(x,y,0,x,y,rs*3);g.addColorStop(0,rgb(mixc(C.core,HU,.35),al));g.addColorStop(1,rgb(glowC,0));ctx.fillStyle=g;ctx.fillRect(x-rs*3,y-rs*3,rs*6,rs*6);return true});
 ctx.globalCompositeOperation='source-over';
 /* 7. the North Star, suspended: tilts in depth, breathes, lit from inside */
 const yaw=Math.max(-.3,Math.min(.3,pxv*4+Math.sin(T*.27)*.06)),pitch=Math.max(-.3,Math.min(.3,pyv*4+Math.sin(T*.21+1)*.045));
 /* how the points move says what Orion is doing:
    idle: slow independent breathing · listening: the points facing you lean in · thinking: a wave travels around the star
    speaking: points pulse with the voice · working: a brisk wave · done: everything opens up, then settles */
 {const pl=o.pl||(o.pl=new Array(8).fill(1)),pd=Math.hypot(pxv,pyv)||1;
  for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,card=i%2===0;let t=1+Math.sin(T*(.5+i*.07)+i*1.9+o.seed)*.025;
   if(st==='listening'||st==='calling')t+=Math.max(0,(Math.cos(a)*pxv+Math.sin(a)*pyv)/pd)*Math.min(1,pd*14)*.09+lvl*.06;
   if(st==='thinking')t+=Math.max(0,Math.sin(T*2.4-i*Math.PI/4))*.11;
   if(st==='executing')t+=Math.max(0,Math.sin(T*4-i*Math.PI/4))*.07;
   if(st==='speaking')t+=lvl*(card?.12:.06)*(.6+.4*Math.sin(T*9+i));
   if(st==='approval')t+=(card&&(i===0||i===4)?.05:0)*(.5+.5*Math.sin(T*1.6));
   t+=o.bloom*.12;if(NXC.rm)t=1;pl[i]+=(t-pl[i])*Math.min(1,dt*7)}}
 const SR=R*1.12*(1+breathe*.012+lvl*.07+o.bloom*.06+p.focus*.02);
 const rot=Math.sin(PH*.6)*p.sway+Math.sin(PH*1.31+2)*p.sway*.35+o.bloom*.35*Math.sin(o.bloom*3.1);
 ctx.save();ctx.translate(sx,sy);ctx.rotate(rot);ctx.transform(Math.cos(yaw),Math.sin(pitch)*.12,Math.sin(yaw)*.12,Math.cos(pitch),0,0);
 NX_PL=o.pl; ctx.shadowColor=rgb(glowC,.95*B);ctx.shadowBlur=R*(.1+energy*.1+o.bloom*.12);ctx.fillStyle=rgb(tintC,.5);drawStar(ctx,SR,C,p,yaw,'sil');ctx.shadowBlur=0;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.16+energy*.1;ctx.scale(1.08,1.08);ctx.fillStyle=rgb(tintC,.5);if('filter' in ctx)ctx.filter=`blur(${(R*.03).toFixed(1)}px)`;drawStar(ctx,SR,C,p,yaw,'sil');ctx.restore();
 if('filter' in ctx)ctx.filter=`blur(${Math.max(.3,R*.005).toFixed(2)}px)`;ctx.globalAlpha=.9-p.err*.25;drawStar(ctx,SR,{...C,tint:tintC,mid:mixc(mixc(C.mid,[40,110,255],.25),HU,o.hk*.35)},p,yaw,'lit');ctx.filter='none';
 /* a slow sweep of light across the facets: never the same twice */
 const sw=((T*.07)%1.8)-.3;if(sw>-.2&&sw<1.2){ctx.save();drawStar(ctx,SR,C,p,0,'path');ctx.clip();ctx.globalCompositeOperation='lighter';const L=SR*.5,lg=ctx.createLinearGradient(-L+sw*2*L-L*.3,-L,-L+sw*2*L+L*.3,L);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(.5,'rgba(255,255,255,.16)');lg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=lg;ctx.fillRect(-L,-L,L*2,L*2);ctx.restore()}
 ctx.restore();
 NX_PL=null;
 /* 8. fog drifting in front of the star, so it reads as inside */
 for(let i=0;i<3;i++){const a=T*.09*p.haze+i*2.1,x=cx+Math.cos(a)*R*.3,y=cy+Math.sin(a*.9+.5)*R*.26,s=R*(.36+.06*i);g=ctx.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,rgb(mixc(C.mid,C.deep,.35),.2*p.fog));g.addColorStop(1,rgb(C.deep,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,W)}
 /* 9. depth: darker toward the rim, plus the star refracted in the lower glass */
 g=ctx.createRadialGradient(cx,cy,R*.45,cx,cy,R);g.addColorStop(0,rgb(C.deep,0));g.addColorStop(1,rgb(mixc(C.deep,[0,0,0],.4),.55));ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(cx-(sx-cx)*.6,cy+R*.8);ctx.scale(1,.28);g=ctx.createRadialGradient(0,0,0,0,0,R*.55);g.addColorStop(0,rgb(tintC,(.16+energy*.14)*B));g.addColorStop(1,rgb(tintC,0));ctx.fillStyle=g;ctx.fillRect(-R,-R,R*2,R*2);ctx.restore();
 /* 10. two Orions: two lights, independent but connected */
 if(p.duo>.02){const a1=T*.85,a2=T*.62+Math.PI+Math.sin(T*.5)*.7,r1=R*.42*(1+.12*Math.sin(T*1.3)),r2=R*.38*(1+.12*Math.sin(T*1.1+2));
  const P1=[cx+Math.cos(a1)*r1,cy+Math.sin(a1)*r1*.62],P2=[cx+Math.cos(a2)*r2,cy+Math.sin(a2)*r2*.62];ctx.globalCompositeOperation='lighter';
  const lg=ctx.createLinearGradient(P1[0],P1[1],P2[0],P2[1]);lg.addColorStop(0,rgb(C.tint,.0));lg.addColorStop(.5,rgb(C.core,.35*p.duo));lg.addColorStop(1,rgb(C.warm,0));ctx.strokeStyle=lg;ctx.lineWidth=Math.max(1,R*.008);ctx.beginPath();ctx.moveTo(P1[0],P1[1]);ctx.quadraticCurveTo(sx,sy,P2[0],P2[1]);ctx.stroke();
  for(const [P,cc] of [[P1,C.tint],[P2,C.warm]]){g=ctx.createRadialGradient(P[0],P[1],0,P[0],P[1],R*.11);g.addColorStop(0,rgb([255,255,255],.95*p.duo));g.addColorStop(.25,rgb(cc,.7*p.duo));g.addColorStop(1,rgb(cc,0));ctx.fillStyle=g;ctx.fillRect(P[0]-R*.11,P[1]-R*.11,R*.22,R*.22)}ctx.globalCompositeOperation='source-over'}
 ctx.restore();
 /* 11. the glass: a soft highlight that moves against the star, a lit rim, and a state ring of light */
 const hx=cx-R*.3-pxv*R*.8,hy=cy-R*.46-pyv*R*.8;g=ctx.createRadialGradient(hx,hy,0,hx,hy,R*.62);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.5,'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R,0,6.283);ctx.fill();
 g=ctx.createLinearGradient(0,0,0,W);g.addColorStop(0,'rgba(255,255,255,.28)');g.addColorStop(.5,rgb(C.tint,.06));g.addColorStop(1,rgb(tintC,.22));ctx.strokeStyle=g;ctx.lineWidth=Math.max(1,R*.018);ctx.beginPath();ctx.arc(cx,cy,R-ctx.lineWidth/2,0,6.283);ctx.stroke();
 const rimA=p.rim*(st==='approval'?.55+.45*Math.sin(T*1.6):st==='listening'||st==='speaking'?.6+lvl*.6:1)+o.bloom*.5;
 if(rimA>.02){const rc=st==='done'||o.bloom>.3?mixc(glowC,[120,230,180],o.bloom*.6):glowC;ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,6.283);ctx.clip();ctx.shadowColor=rgb(rc,1);ctx.shadowBlur=R*.18;ctx.strokeStyle=rgb(rc,.55*rimA);ctx.lineWidth=R*.03;ctx.beginPath();ctx.arc(cx,cy,R-R*.015,0,6.283);ctx.stroke();ctx.restore()}
}

/* register new orbs as pages render */
const nxScan=()=>document.querySelectorAll('.nx.nxc:not([data-c])').forEach(nxReg);
new MutationObserver(()=>{if(!nxScan.p){nxScan.p=1;requestAnimationFrame(()=>{nxScan.p=0;nxScan();nxKick()})}}).observe(document.body,{childList:true,subtree:true});
/* any state change, sound level or pointer move wakes the loop (it sleeps when nothing is on screen) */
const _apply=ORB.apply.bind(ORB);ORB.apply=function(){_apply();nxKick()};
addEventListener('pointermove',nxKick,{passive:true});

/* ---------- landing: one compact, self-explaining preview ---------- */
const NX_PV=[['idle','Ready','Calm light. Awake, not asking for attention.'],['listening','Listening','Leans in. The light follows your voice.'],['thinking','Thinking','Light gathers toward the star.'],['speaking','Speaking','Glows with every word.'],['executing','Working','Streams of light while it gets things done.'],['approval','Needs you','A warm glow while it waits for your OK.'],['done','Done','A brief bloom, then rest.'],['together','Together','Two lights when your two Orions team up.']];
let NXP=0,NXP_USER=false,NXP_T=null;
landing=(old=>function(){let h=old();const a=h.indexOf('<section class="band'),s=h.indexOf('id="northstar"');
 if(s>0){const st=h.lastIndexOf('<section',s),en=h.indexOf('</section>',s)+10;
  const sec=`<section class="band nxsec2" id="northstar"><div class="wrap nxrow"><div class="nxstage2">${mark('idle',220)}</div><div class="nxcopy"><span class="eyebrow">The North Star</span><h2>You can see what it's doing.</h2>
   <div class="nxpills" role="tablist" aria-label="Orion's states">${NX_PV.map(([k,l],i)=>`<button role="tab" class="${i===NXP?'on':''}" data-a="nxpv" data-i="${i}">${l}</button>`).join('')}</div><p class="nxcap" id="nxcap">${NX_PV[NXP][2]}</p></div></div></section>`;
  h=h.slice(0,st)+sec+h.slice(en)}
 return h})(landing);
function nxPreview(i,user){NXP=i;if(user)NXP_USER=true;const o=document.querySelector('.nxstage2 .nx');if(!o)return;const k=NX_PV[i][0],st=k==='together'?'thinking':k;
 for(const s of NX_STATES)o.classList.toggle('s-'+s,s===st);o.classList.toggle('duo',k==='together');
 clearInterval(nxPreview.v);o.style.setProperty('--lvl','0');if(k==='listening'||k==='speaking'){let n=0;nxPreview.v=setInterval(()=>{n++;o.style.setProperty('--lvl',(k==='speaking'?.2+.7*Math.abs(Math.sin(n*.55)*Math.sin(n*.21+1)):.15+.35*Math.abs(Math.sin(n*.18))).toFixed(2));nxKick()},90)}
 document.querySelectorAll('.nxpills button').forEach((b,j)=>b.classList.toggle('on',j===i));const c=document.getElementById('nxcap');if(c)c.textContent=NX_PV[i][2];nxKick()}
ACT.nxpv=b=>nxPreview(+b.dataset.i,true);
/* gentle tour while the section is on screen, until the visitor picks a state */
setInterval(()=>{if(NXP_USER||document.hidden)return;const s=document.getElementById('northstar');if(!s)return;const r=s.getBoundingClientRect();if(r.bottom<innerHeight*.2||r.top>innerHeight*.8)return;nxPreview((NXP+1)%NX_PV.length)},3400);

render.keep=true;render();nxCol();
