/* ui73: Orion's face, chosen direction: Iridescent.
   A blue-to-violet sphere with soft cyan, lavender and pink light drifting inside, and Orion's belt (three white stars).
   Each state shifts the palette; motion stays slow and fluid. */
(()=>{
// per state: [base from, base to, light 1, light 2, light 3]
const PAL={idle:[[59,130,246],[124,58,237],[103,232,249],[199,210,254],[240,171,252]],
 listening:[[14,165,233],[59,130,246],[103,232,249],[186,230,253],[165,243,252]],calling:[[14,165,233],[59,130,246],[103,232,249],[186,230,253],[165,243,252]],
 thinking:[[124,58,237],[192,38,211],[196,181,253],[233,213,255],[249,168,212]],speaking:[[59,130,246],[99,102,241],[125,211,252],[199,210,254],[216,180,254]],
 executing:[[13,148,136],[37,99,235],[110,231,183],[153,246,228],[125,211,252]],approval:[[245,158,11],[219,39,119],[253,224,71],[254,215,170],[251,182,206]],
 done:[[22,163,74],[13,148,136],[134,239,172],[187,247,208],[103,232,249]],error:[[225,29,72],[190,24,93],[253,164,175],[254,205,211],[251,113,133]]};
const BELT=[[-.3,.11,1],[0,0,1.18],[.3,-.11,.9]];
const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${Math.max(0,Math.min(1,a)).toFixed(3)})`,lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function draw7(o,now){const el=o.el,cv=o.cv,ctx=o.ctx,rect=el.getBoundingClientRect();if(!rect.width)return;
 const dpr=Math.min(NXC.lite?1:2,window.devicePixelRatio||1),W=Math.round(rect.width*dpr);if(cv.width!==W||cv.height!==W){cv.width=cv.height=W}
 const dt=Math.min(.05,o.lt?(now-o.lt)/1000:.016);o.lt=now;
 let st='idle';for(const s of NX_STATES)if(el.classList.contains('s-'+s)){st=s;break}
 if(st!==o.st7){if(st==='done')o.bloom=1;o.st7=st}
 const lv=parseFloat(el.style.getPropertyValue('--lvl'))||0;o.lv=lerp(o.lv||0,lv,1-Math.exp(-dt*10));
 const k=NXC.rm?1:1-Math.exp(-dt*2),tg=PAL[st]||PAL.idle;o.p7=o.p7||tg.map(c=>c.slice());for(let j=0;j<5;j++)for(let i=0;i<3;i++)o.p7[j][i]=lerp(o.p7[j][i],tg[j][i],k);
 const want=x=>x?1:0;o.thk=lerp(o.thk||0,want(st==='thinking'),k);o.spk=lerp(o.spk||0,want(st==='speaking'),k);o.lis=lerp(o.lis||0,want(st==='listening'||st==='calling'),k);o.exe=lerp(o.exe||0,want(st==='executing'),k);
 o.bloom=(o.bloom||0)*Math.exp(-dt*1.5);
 const P=o.p7,R=W/2,t=NXC.rm?0:now/1000+o.seed;o.ph7=(o.ph7||o.seed)+dt*(1+o.thk*1.4+o.exe*1)*(NXC.rm?0:1);const T=o.ph7;
 const E=.85+o.spk*o.lv*.5+o.lis*.15+o.bloom*.4;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,W);ctx.save();ctx.beginPath();ctx.arc(R,R,R*(1+o.spk*o.lv*.012),0,6.283);ctx.clip();
 // base: blue to violet, turning slowly
 const ang=-.8+Math.sin(T*.15)*.25,dx=Math.cos(ang)*R,dy=Math.sin(ang)*R;let g=ctx.createLinearGradient(R-dx,R-dy,R+dx,R+dy);
 g.addColorStop(0,rgba(P[0],1));g.addColorStop(1,rgba(P[1],1));ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 // drifting lights: cyan (top right), lavender (top left), pink (bottom right)
 const L=[[P[2],.72,.28,.62,.0],[P[3],.3,.25,.58,2.1],[P[4],.74,.72,.6,4.2]];
 for(const [c,bx,by,sz,ph] of L){const x=R*2*(bx+Math.sin(T*.35+ph)*.07),y=R*2*(by+Math.cos(T*.3+ph)*.07),s=R*sz*(1+Math.sin(T*.5+ph)*.06);
  g=ctx.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,rgba(c,.72*E));g.addColorStop(.55,rgba(c,.22*E));g.addColorStop(1,rgba(c,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,W)}
 // volume: soft shade along the bottom, gentle light on top
 g=ctx.createLinearGradient(0,R*1.1,0,W);g.addColorStop(0,'rgba(30,27,75,0)');g.addColorStop(1,rgba(mix(P[1],[30,27,75],.6),.45));ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 g=ctx.createRadialGradient(R*.7,R*.45,0,R*.7,R*.45,R*.75);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 // listening: soft rings
 if(o.lis>.02)for(let i=0;i<2;i++){const u=((t*.5+i/2)%1);ctx.beginPath();ctx.arc(R,R,R*(.22+u*.72+o.lv*.08),0,6.283);ctx.lineWidth=Math.max(1,R*.018);ctx.strokeStyle=rgba([255,255,255],(1-u)*.5*o.lis);ctx.stroke()}
 // the belt
 const sway=Math.sin(t*.25)*R*.012;
 BELT.forEach(([x,y,m],i)=>{const px=R+x*R+sway,py=R+y*R;let lit=.2+o.spk*(.3+o.lv*.9)+o.bloom*.6+o.thk*Math.pow(Math.max(0,Math.sin(t*3.4-i*1.15)),6)*1.1;
  if(o.exe>.02)lit+=o.exe*Math.pow(Math.max(0,Math.sin(t*2.6-i*1.4)),4)*.8;
  const r=R*.04*m*(1+lit*.18);g=ctx.createRadialGradient(px,py,0,px,py,r*3.4);g.addColorStop(0,rgba([255,255,255],.7+lit*.3));g.addColorStop(1,rgba([255,255,255],0));
  ctx.fillStyle=g;ctx.fillRect(px-r*3.6,py-r*3.6,r*7.2,r*7.2);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px,py,r*1.5,0,6.283);ctx.fill()});
 // glass finish: depth at the edge, soft highlight, reflected light at the bottom
 g=ctx.createRadialGradient(R,R*.92,R*.62,R,R,R);g.addColorStop(0,'rgba(15,10,60,0)');g.addColorStop(1,'rgba(15,10,60,.28)');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 ctx.save();ctx.translate(R*.78,R*.5);ctx.rotate(-.45);ctx.scale(1,.55);g=ctx.createRadialGradient(0,0,0,0,0,R*.48);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(.6,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R*.48,0,6.283);ctx.fill();ctx.restore();
 ctx.beginPath();ctx.arc(R,R,R*.86,Math.PI*.22,Math.PI*.78);ctx.lineWidth=R*.05;ctx.lineCap='round';g=ctx.createLinearGradient(R*.4,0,R*1.6,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.strokeStyle=g;ctx.stroke();
 ctx.restore();
 // crisp rim: bright at the top, fading toward the bottom
 g=ctx.createLinearGradient(0,0,0,W);g.addColorStop(0,'rgba(255,255,255,.7)');g.addColorStop(.45,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,.28)');
 ctx.beginPath();ctx.arc(R,R,R-Math.max(.75,R*.012),0,6.283);ctx.lineWidth=Math.max(1,R*.022);ctx.strokeStyle=g;ctx.stroke()}
nxDraw=function(o,now){try{draw7(o,now)}catch(e){}};
/* small marks: the same iridescent sphere (keeps #2F6BFF etc. so the second Orion's purple version still recolors) */
let N=0;
brandMark=function(z=28){const k='b7'+(++N);
 return `<svg class="bmk bmk5 bmk7" width="${z}" height="${z}" viewBox="0 0 64 64" aria-hidden="true"><defs>
 <linearGradient id="${k}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2F6BFF"/><stop offset="1" stop-color="#7C3AED"/></linearGradient>
 <radialGradient id="${k}c" cx="72%" cy="26%" r="45%"><stop offset="0" stop-color="#67E8F9" stop-opacity=".95"/><stop offset="1" stop-color="#67E8F9" stop-opacity="0"/></radialGradient>
 <radialGradient id="${k}l" cx="28%" cy="24%" r="42%"><stop offset="0" stop-color="#C7D2FE" stop-opacity=".9"/><stop offset="1" stop-color="#C7D2FE" stop-opacity="0"/></radialGradient>
 <radialGradient id="${k}p" cx="76%" cy="74%" r="46%"><stop offset="0" stop-color="#F0ABFC" stop-opacity=".95"/><stop offset="1" stop-color="#F0ABFC" stop-opacity="0"/></radialGradient></defs>
 <circle cx="32" cy="32" r="31" fill="url(#${k}a)"/><circle cx="32" cy="32" r="31" fill="url(#${k}l)"/><circle cx="32" cy="32" r="31" fill="url(#${k}c)"/><circle cx="32" cy="32" r="31" fill="url(#${k}p)"/>
 <ellipse cx="25" cy="17" rx="13" ry="7" transform="rotate(-25 25 17)" fill="#fff" fill-opacity=".22"/><g fill="#fff"><circle cx="22.4" cy="35.5" r="3.2"/><circle cx="32" cy="32" r="3.8"/><circle cx="41.6" cy="28.5" r="2.9"/></g><circle cx="32" cy="32" r="30.3" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/></svg>`};
orbLogo=function(st='idle',z=28){return `<span class="nx sm orbl o5 s-${NX_ALIAS[st]||st}" style="--z:${z}px" aria-hidden="true">${brandMark(z).replace('class="bmk bmk5 bmk7"','class="o6"')}</span>`};
try{render()}catch(e){}
})();
