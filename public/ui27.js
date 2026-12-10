/* ui27: the orb, redesigned. "Neural North Star".
   A dark lens holding a slowly turning sphere of light points, a quiet network of thought, around a crisp North Star.
   The points are what change with Orion's state:
     idle: a calm, slow-turning constellation   · listening: it turns toward you and swells with your voice
     thinking: bands of points draw inward and the links brighten   · speaking: ripples run across the sphere
     working: a bright band sweeps from pole to pole   · needs you: warm and still   · done: the sphere opens, then settles
     together: half the constellation takes the second Orion's color  */

const NN={};function nnGeom(n){if(NN[n])return NN[n];const P=[],g=Math.PI*(3-Math.sqrt(5));
 for(let i=0;i<n;i++){const y=1-(i/(n-1))*2,r=Math.sqrt(1-y*y),t=g*i;P.push([Math.cos(t)*r,y,Math.sin(t)*r])}
 /* each point links to its 3 nearest neighbours: a light, even mesh */
 const L=new Set();for(let i=0;i<n;i++){const d=P.map((q,j)=>[j,(q[0]-P[i][0])**2+(q[1]-P[i][1])**2+(q[2]-P[i][2])**2]).filter(x=>x[0]!==i).sort((a,b)=>a[1]-b[1]).slice(0,3);for(const [j] of d)L.add(i<j?i+'-'+j:j+'-'+i)}
 return NN[n]={P,L:[...L].map(s=>s.split('-').map(Number))}}

const NN_T={idle:{spin:.16,glow:.55,link:.1,pull:0,band:0,warm:0,err:0,rim:0},listening:{spin:.08,glow:.7,link:.12,pull:0,band:0,warm:0,err:0,rim:.5},calling:{spin:.1,glow:.68,link:.12,pull:0,band:0,warm:0,err:0,rim:.45},
 thinking:{spin:.42,glow:.78,link:.26,pull:1,band:0,warm:0,err:0,rim:.15},speaking:{spin:.2,glow:.72,link:.14,pull:0,band:0,warm:0,err:0,rim:.25},executing:{spin:.6,glow:.82,link:.18,pull:0,band:1,warm:0,err:0,rim:.1},
 approval:{spin:.06,glow:.62,link:.1,pull:0,band:0,warm:1,err:0,rim:.6},done:{spin:.2,glow:.85,link:.18,pull:0,band:0,warm:0,err:0,rim:.35},error:{spin:.05,glow:.35,link:.05,pull:0,band:0,warm:0,err:1,rim:.4}};
const NN_HUE={idle:null,listening:[64,214,236],calling:[64,214,236],thinking:[156,124,255],speaking:[96,176,255],executing:[52,224,176],approval:[255,186,96],done:[110,232,160],error:[255,120,140]};

function nxDraw3(o,now){const el=o.el,cv=o.cv,ctx=o.ctx,C=NXC.col,rect=el.getBoundingClientRect();if(!rect.width)return;
 const dpr=Math.min(NXC.lite?1:2,window.devicePixelRatio||1),W=Math.round(rect.width*dpr);if(cv.width!==W||cv.height!==W){cv.width=cv.height=W}
 const dt=Math.min(.05,o.lt?(now-o.lt)/1000:.016);o.lt=now;const T=(now/1000)*C.int+o.seed;
 let st='idle';for(const s of NX_STATES)if(el.classList.contains('s-'+s)){st=s;break}
 const duo=el.classList.contains('duo'),lvl=parseFloat(el.style.getPropertyValue('--lvl'))||0,pxv=parseFloat(el.style.getPropertyValue('--px'))||0,pyv=parseFloat(el.style.getPropertyValue('--py'))||0;
 if(st!==o.st){if(st==='done')o.bloom=1;o.st=st}if(el.classList.contains('ack')){if(!o.acked){o.bloom=Math.max(o.bloom||0,.6);o.acked=true}}else o.acked=false;
 const k=NXC.rm?1:1-Math.exp(-dt*2.4),tg=NN_T[st]||NN_T.idle;o.q=o.q||{...NN_T.idle};for(const key in tg)o.q[key]+=(tg[key]-o.q[key])*k;o.bloom=(o.bloom||0)*Math.exp(-dt*1.8);
 o.dd=(o.dd||0)+((duo?1:0)-(o.dd||0))*k;const q=o.q,R=W/2,cx=R,cy=R,B=C.bright;
 const hz=NN_HUE[st];o.hue=o.hue||C.glow.slice();o.hk=o.hk||0;for(let i=0;i<3;i++)o.hue[i]+=((hz||C.glow)[i]-o.hue[i])*k;o.hk+=((hz?1:0)-o.hk)*k;
 const HU=o.hue.map(Math.round),hw=el.dataset.pal?.25:1,glowC=mixc(C.glow,HU,o.hk*.75*hw),tintC=mixc(C.tint,mixc(HU,[255,255,255],.5),o.hk*.35*hw),twoC=[184,104,255];
 /* the sphere turns; it leans toward the pointer */
 o.ry=(o.ry||o.seed)+dt*q.spin*C.int*(NXC.rm?0:1);const ry=o.ry+pxv*6,rx=.38+pyv*5+Math.sin(T*.13)*.05,cyr=Math.cos(ry),syr=Math.sin(ry),cxr=Math.cos(rx),sxr=Math.sin(rx);
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,W);ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.clip();
 if(el.dataset.intro){const t=Math.min(1,(now-+el.dataset.intro)/1900);o.ia=t<1?1-Math.pow(1-t,3):1;if(t>=1){delete el.dataset.intro;o.bloom=1}}else o.ia=1;const IA=o.ia;
 /* 1. the lens: deep, clean, with a faint core light */
 let g=ctx.createRadialGradient(cx,cy*.92,0,cx,cy,R);g.addColorStop(0,rgb(mixc(C.mid,C.deep,.35),.95));g.addColorStop(.55,rgb(mixc(C.deep,[2,6,18],.25),1));g.addColorStop(1,rgb([2,5,14],1));ctx.fillStyle=g;ctx.globalAlpha=Math.min(1,.25+IA);ctx.fillRect(0,0,W,W);ctx.globalAlpha=1;
 const energy=q.glow+lvl*.35+o.bloom*.4+Math.sin(T*.8)*.03;
 g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*(.55+energy*.25));g.addColorStop(0,rgb(glowC,(.28+energy*.22)*B));g.addColorStop(1,rgb(glowC,0));ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 /* 1b. aurora: two slow currents of colour drifting through the lens */
 for(const [ph,col,sz] of [[0,glowC,.62],[2.6,mixc([132,104,255],HU,o.hk*.5),.52]]){const a=T*.22+ph,ax=cx+Math.cos(a)*R*.34,ay=cy+Math.sin(a*1.3)*R*.26;g=ctx.createRadialGradient(ax,ay,0,ax,ay,R*sz);g.addColorStop(0,rgb(col,.16*B*IA));g.addColorStop(1,rgb(col,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,W)}
 /* 2. the constellation */
 const n=W<120?54:W<260?96:140,G=nnGeom(n),SR0=R*.8,pts=new Array(n),sweep=((T*.55)%2.4)-1.2;
 for(let i=0;i<n;i++){let [x,y,z]=G.P[i];const lat=y;
  let r=SR0*(1+o.bloom*.12)*(IA<1?Math.min(1,IA*1.15+Math.sin(i*1.7)*.08*(1-IA)):1);
  if(q.pull>.01)r*=1-q.pull*.2*(.5+.5*Math.sin(T*2.2+lat*5));
  if(st==='speaking'||st==='listening')r*=1+lvl*.07*Math.sin(lat*6+T*7+i*.3);
  const x1=x*cyr+z*syr,z1=-x*syr+z*cyr,y2=y*cxr-z1*sxr,z2=y*sxr+z1*cxr;
  const band=q.band>.01?Math.exp(-((lat-sweep)**2)/.018)*q.band:0;
  pts[i]=[cx+x1*r,cy+y2*r,z2,band,i%2===1&&o.dd>.02,i]}
 ctx.lineWidth=Math.max(.6,R*.0045);
 for(const [a,b] of G.L){const p=pts[a],r2=pts[b],zz=(p[2]+r2[2])/2;if(zz<-.35)continue;const al=(q.link+(p[3]+r2[3])*.25)*(zz+.35)*B*IA*IA;if(al<.01)continue;
  ctx.strokeStyle=rgb(p[4]&&r2[4]?mixc(twoC,glowC,.3):tintC,Math.min(.6,al));ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(r2[0],r2[1]);ctx.stroke()}
 for(const p of pts){const d=(p[2]+1)/2,s=R*(.006+d*.011)*(1+p[3]*.8),al=(.12+d*.7+p[3]*.6)*B*Math.min(1,IA*1.6)*(NXC.rm?1:.82+.18*Math.sin(T*2.6+p[5]*12.9));const c=p[4]?mixc(twoC,[255,255,255],d*.18):mixc(glowC,[255,255,255],d*.55+p[3]*.3);
  ctx.fillStyle=rgb(c,Math.min(1,al));ctx.beginPath();ctx.arc(p[0],p[1],s,0,6.2832);ctx.fill()}
 /* 2b. signals: small lights that travel along the web, more of them while Orion thinks or works */
 if(!NXC.rm&&W>=60){o.pl=o.pl||[];const rate=({thinking:9,executing:7,speaking:4,listening:3,done:5}[st]||1.6)*(W<120?.5:1);o.pa=(o.pa||0)+dt*rate;
  while(o.pa>1&&o.pl.length<24){o.pa--;o.pl.push({e:(Math.random()*G.L.length)|0,t:0,v:.7+Math.random()*.9,f:Math.random()<.5})}
  o.pl=o.pl.filter(P=>(P.t+=dt*P.v)<1);
  for(const P of o.pl){const [a,b]=G.L[P.e],A=pts[P.f?a:b],Bp=pts[P.f?b:a],zz=(A[2]+Bp[2])/2;if(zz<-.15)continue;const x=A[0]+(Bp[0]-A[0])*P.t,y=A[1]+(Bp[1]-A[1])*P.t,fade=Math.sin(P.t*Math.PI)*(zz+.15)*B*IA,rr=R*(.012+zz*.008);
   g=ctx.createRadialGradient(x,y,0,x,y,rr*3.2);g.addColorStop(0,rgb(mixc(glowC,[255,255,255],.7),Math.min(1,fade)));g.addColorStop(1,rgb(glowC,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,rr*3.2,0,6.2832);ctx.fill()}}
 /* 3. no pendant: a soft living core of light at the centre of the web */
 {const ia=o.ia??1;g=ctx.createRadialGradient(cx+pxv*R*.4,cy+pyv*R*.4,0,cx,cy,R*.5);g.addColorStop(0,rgb(mixc(C.core,HU,o.hk*.6*hw),(.42+energy*.3)*B*ia));g.addColorStop(.35,rgb(glowC,.2*B*ia));g.addColorStop(1,rgb(glowC,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,W)}
 ctx.globalCompositeOperation='source-over';ctx.restore();
 /* 4. the rim: a thin, precise edge, brighter at the top, with a state light when Orion needs you or is listening */
 g=ctx.createLinearGradient(0,0,0,W);g.addColorStop(0,'rgba(255,255,255,.32)');g.addColorStop(.45,rgb(C.tint,.08));g.addColorStop(1,rgb(glowC,.25));ctx.strokeStyle=g;ctx.lineWidth=Math.max(1,R*.014);ctx.beginPath();ctx.arc(cx,cy,R-ctx.lineWidth/2,0,6.2832);ctx.stroke();
 g=ctx.createRadialGradient(cx-R*.35,cy-R*.62,0,cx-R*.35,cy-R*.62,R*.5);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.fill();
 /* glass: a thin specular arc along the upper left, like light on a lens */
 if(W>=80){g=ctx.createLinearGradient(cx-R,cy-R,cx,cy);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.38)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.strokeStyle=g;ctx.lineWidth=Math.max(1,R*.018);ctx.lineCap='round';ctx.beginPath();ctx.arc(cx,cy,R*.9,3.55,4.55);ctx.stroke()}
 const rimA=q.rim*(st==='approval'?.55+.45*Math.sin(T*1.6):st==='listening'?.6+lvl*.6:1)+o.bloom*.5;
 if(rimA>.02){ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,6.2832);ctx.clip();ctx.shadowColor=rgb(glowC,1);ctx.shadowBlur=R*.16;ctx.strokeStyle=rgb(glowC,.5*rimA);ctx.lineWidth=R*.025;ctx.beginPath();ctx.arc(cx,cy,R-R*.012,0,6.2832);ctx.stroke();ctx.restore()}}
/* keep per-orb palettes (the second Orion's color) */
nxDraw=function(o,now){const pal=o.el.dataset.pal;if(!pal||!OPAL[pal])return nxDraw3(o,now);const keep=NXC.col;NXC.col={...keep,...OPAL[pal]};try{nxDraw3(o,now)}finally{NXC.col=keep}};
nxKick();
