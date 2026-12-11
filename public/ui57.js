/* ui57: Orion's new face. A glass sphere of living light:
   flowing aurora ribbons, a breathing core, drifting stars, glass highlight and rim light.
   It eases between states (listening, thinking, working, needs you…) and reacts to the voice level. */
(()=>{
const S4={
 idle:{e:.45,sp:.5,sw:.35,core:.55,stars:.6,orbit:0,warm:0,err:0},
 listening:{e:.65,sp:.7,sw:.25,core:.7,stars:.5,orbit:0,warm:0,err:0},
 calling:{e:.65,sp:.8,sw:.3,core:.7,stars:.5,orbit:0,warm:0,err:0},
 thinking:{e:.8,sp:1.5,sw:1,core:.8,stars:.9,orbit:.3,warm:0,err:0},
 speaking:{e:.72,sp:.9,sw:.4,core:.85,stars:.5,orbit:0,warm:0,err:0},
 executing:{e:.9,sp:1.8,sw:.6,core:.85,stars:.8,orbit:1,warm:0,err:0},
 approval:{e:.55,sp:.45,sw:.3,core:.6,stars:.4,orbit:0,warm:1,err:0},
 done:{e:.85,sp:.7,sw:.35,core:1,stars:.7,orbit:0,warm:0,err:0},
 error:{e:.35,sp:.35,sw:.2,core:.4,stars:.3,orbit:0,warm:0,err:1}};
const HUE={idle:[[96,165,250],[129,140,248],[56,189,248]],listening:[[56,212,240],[96,165,250],[34,211,238]],calling:[[56,212,240],[96,165,250],[34,211,238]],
 thinking:[[167,139,250],[129,140,248],[232,121,249]],speaking:[[96,165,250],[125,211,252],[129,140,248]],executing:[[52,211,153],[45,212,191],[96,165,250]],
 approval:[[251,191,36],[251,146,60],[253,224,71]],done:[[74,222,128],[96,165,250],[52,211,153]],error:[[251,113,133],[244,114,182],[248,113,113]]};
const c=(a,al)=>`rgba(${a[0]|0},${a[1]|0},${a[2]|0},${Math.max(0,Math.min(1,al)).toFixed(3)})`;
const mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function draw4(o,now){const el=o.el,cv=o.cv,ctx=o.ctx,rect=el.getBoundingClientRect();if(!rect.width)return;
 const dpr=Math.min(NXC.lite?1:2,window.devicePixelRatio||1),W=Math.round(rect.width*dpr);if(cv.width!==W||cv.height!==W){cv.width=cv.height=W}
 const dt=Math.min(.05,o.lt?(now-o.lt)/1000:.016);o.lt=now;
 let st='idle';for(const s of NX_STATES)if(el.classList.contains('s-'+s)){st=s;break}
 const lvl=parseFloat(el.style.getPropertyValue('--lvl'))||0,pal=el.dataset.pal;
 if(st!==o.st){if(st==='done')o.bloom=1;o.st=st}
 if(el.classList.contains('ack')){if(!o.acked){o.bloom=Math.max(o.bloom||0,.6);o.acked=true}}else o.acked=false;
 const k=NXC.rm?1:1-Math.exp(-dt*2.4),tg=S4[st]||S4.idle;o.q4=o.q4||{...S4.idle};for(const key in tg)o.q4[key]+=(tg[key]-o.q4[key])*k;
 o.bloom=(o.bloom||0)*Math.exp(-dt*1.8);
 let th=HUE[st]||HUE.idle;if(pal==='lunar'&&st==='idle')th=[[167,139,250],[192,132,252],[129,140,248]];
 o.h4=o.h4||th.map(x=>x.slice());for(let j=0;j<3;j++)for(let i=0;i<3;i++)o.h4[j][i]+=(th[j][i]-o.h4[j][i])*k;
 const q=o.q4,H=o.h4;o.ph=(o.ph||o.seed)+dt*q.sp*(NXC.rm?0:1);const T=o.ph,tt=now/1000+o.seed;
 const R=W/2,E=q.e+lvl*.5+o.bloom*.5+Math.sin(tt*.9)*.04;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,W);ctx.save();ctx.beginPath();ctx.arc(R,R,R*.985,0,Math.PI*2);ctx.clip();
 // 1. deep glass body
 const deep=[6,10,32];let g=ctx.createRadialGradient(R*.9,R*.8,0,R,R,R);
 g.addColorStop(0,c(mx(deep,H[1],.35),1));g.addColorStop(.55,c(mx(deep,H[1],.12),1));g.addColorStop(1,c([2,4,16],1));ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 ctx.globalCompositeOperation='lighter';
 // 2a. soft nebula
 for(let i=0;i<4;i++){const a=T*.4+i*1.6,x=R+Math.cos(a)*R*.35,y=R+Math.sin(a*1.3)*R*.3,sz=R*(.55+.1*Math.sin(T+i));const gg=ctx.createRadialGradient(x,y,0,x,y,sz);gg.addColorStop(0,c(H[i%3],.16*(.6+E*.6)));gg.addColorStop(1,c(H[i%3],0));ctx.fillStyle=gg;ctx.fillRect(0,0,W,W)}
 // 2. aurora ribbons
 for(let r=0;r<3;r++){const col=H[r],ph=T*(.55+r*.17)+r*2.1,amp=R*(.22+.1*q.sw+lvl*.12),yb=R*(1+(r-1)*.22)+Math.sin(T*.3+r)*R*.08,rot=-.35+Math.sin(T*.12+r)*.25+(q.sw*T*.18)*(r%2?1:-1);
  ctx.save();ctx.translate(R,R);ctx.rotate(rot);ctx.translate(-R,-R);
  for(let pass=0;pass<3;pass++){ctx.beginPath();for(let i=0;i<=40;i++){const x=-R*.1+(W*1.2)*i/40,u=i/40,y=yb+Math.sin(u*5.2+ph)*amp*.6+Math.sin(u*2.3-ph*1.3+r)*amp*.5;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}
   ctx.lineWidth=R*[.6,.3,.1][pass];ctx.lineCap='round';ctx.strokeStyle=c(mx(col,[255,255,255],pass*.25),[.06,.08,.1][pass]*(.6+E*.7));ctx.stroke()}
  ctx.restore()}
 // 3. stars drifting on a slow 3D turn
 if(!o.st4){o.st4=[];for(let i=0;i<46;i++){const u=Math.random()*2-1,a=Math.random()*Math.PI*2,s=Math.sqrt(1-u*u);o.st4.push([s*Math.cos(a),u,s*Math.sin(a),Math.random()])}}
 const yaw=tt*.12*(1+q.orbit*2),cy=Math.cos(yaw),sy=Math.sin(yaw);
 for(const s of o.st4){const x=s[0]*cy-s[2]*sy,z=s[0]*sy+s[2]*cy,dep=(z+1)/2,px=R+x*R*.78,py=R+s[1]*R*.78,tw=.5+.5*Math.sin(tt*2+s[3]*20);
  const a=(.15+dep*.6)*q.stars*(.5+tw*.5);if(a<.03)continue;const rr=R*(.006+dep*.012);
  ctx.fillStyle=c(mx(H[2],[255,255,255],.6),a);ctx.beginPath();ctx.arc(px,py,rr,0,Math.PI*2);ctx.fill()}
 // orbit streaks when working
 if(q.orbit>.05)for(let i=0;i<3;i++){const a0=tt*(1.6+i*.4)+i*2.1;ctx.beginPath();ctx.ellipse(R,R,R*(.55+i*.1),R*(.2+i*.06),i*.9+.3,a0,a0+1.1);ctx.lineWidth=R*.02;ctx.strokeStyle=c(mx(H[0],[255,255,255],.5),.5*q.orbit);ctx.stroke()}
 // 4. the core
 const cr=R*(.36+E*.14);g=ctx.createRadialGradient(R,R,0,R,R,cr*1.9);
 g.addColorStop(0,c([255,255,255],.95*q.core+o.bloom*.2));g.addColorStop(.12,c(mx(H[0],[255,255,255],.6),.8*q.core));g.addColorStop(.4,c(H[0],.35*q.core));g.addColorStop(1,c(H[0],0));
 ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 ctx.globalCompositeOperation='source-over';
 // 5. glass: inner shadow, rim light, highlight
 g=ctx.createRadialGradient(R,R,R*.72,R,R,R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(2,4,20,.55)');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 ctx.globalCompositeOperation='lighter';
 g=ctx.createRadialGradient(R*1.05,R*1.55,R*.2,R,R*1.2,R*1.05);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.85,c(H[2],0));g.addColorStop(.97,c(mx(H[2],[255,255,255],.3),.35+E*.15));g.addColorStop(1,c(H[2],0));ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 g=ctx.createRadialGradient(R*.62,R*.42,0,R*.62,R*.42,R*.5);g.addColorStop(0,'rgba(255,255,255,.32)');g.addColorStop(1,'rgba(255,255,255,0)');
 ctx.save();ctx.translate(R*.62,R*.42);ctx.rotate(-.6);ctx.scale(1,.55);ctx.translate(-R*.62,-R*.42);ctx.fillStyle=g;ctx.beginPath();ctx.arc(R*.62,R*.42,R*.5,0,Math.PI*2);ctx.fill();ctx.restore();
 ctx.restore();
 ctx.globalCompositeOperation='source-over';
 // thin bright edge
 ctx.beginPath();ctx.arc(R,R,R*.975,0,Math.PI*2);ctx.lineWidth=Math.max(1,R*.012);ctx.strokeStyle=c(mx(H[0],[255,255,255],.5),.35);ctx.stroke()}
nxDraw=function(o,now){try{draw4(o,now)}catch(e){}};
})();
