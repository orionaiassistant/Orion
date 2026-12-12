/* ui72: Orion's face, refined to fit the product: a luminous sky-blue sphere with soft light drifting inside,
   and Orion's belt (three small stars) at its heart. Calm, continuous motion; one color per state. */
(()=>{
const TONE={idle:[[96,165,250],[37,99,235]],listening:[[103,232,249],[14,165,233]],calling:[[103,232,249],[14,165,233]],thinking:[[196,181,253],[124,58,237]],
 speaking:[[147,197,253],[59,130,246]],executing:[[110,231,183],[5,150,105]],approval:[[253,224,140],[217,119,6]],done:[[134,239,172],[22,163,74]],error:[[253,164,175],[225,29,72]]};
const BELT=[[-.3,.11,1],[0,0,1.15],[.3,-.11,.92]];
const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${Math.max(0,Math.min(1,a)).toFixed(3)})`,lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function draw6(o,now){const el=o.el,cv=o.cv,ctx=o.ctx,rect=el.getBoundingClientRect();if(!rect.width)return;
 const dpr=Math.min(NXC.lite?1:2,window.devicePixelRatio||1),W=Math.round(rect.width*dpr);if(cv.width!==W||cv.height!==W){cv.width=cv.height=W}
 const dt=Math.min(.05,o.lt?(now-o.lt)/1000:.016);o.lt=now;
 let st='idle';for(const s of NX_STATES)if(el.classList.contains('s-'+s)){st=s;break}
 if(st!==o.st6){if(st==='done')o.bloom=1;o.st6=st}
 const lv=parseFloat(el.style.getPropertyValue('--lvl'))||0;o.lv=lerp(o.lv||0,lv,1-Math.exp(-dt*10));
 const k=NXC.rm?1:1-Math.exp(-dt*2.2),tg=TONE[st]||TONE.idle;o.a6=o.a6||tg[0].slice();o.b6=o.b6||tg[1].slice();
 for(let i=0;i<3;i++){o.a6[i]=lerp(o.a6[i],tg[0][i],k);o.b6[i]=lerp(o.b6[i],tg[1][i],k)}
 const want=x=>x?1:0;o.thk=lerp(o.thk||0,want(st==='thinking'),k);o.spk=lerp(o.spk||0,want(st==='speaking'),k);o.lis=lerp(o.lis||0,want(st==='listening'||st==='calling'),k);o.exe=lerp(o.exe||0,want(st==='executing'),k);
 o.bloom=(o.bloom||0)*Math.exp(-dt*1.5);
 const A=o.a6,B=o.b6,R=W/2,t=NXC.rm?0:now/1000+o.seed,speed=1+o.thk*1.6+o.exe*1.2,E=.5+o.spk*o.lv*.7+o.lis*.25+o.bloom*.5;
 o.ph6=(o.ph6||o.seed)+dt*speed*(NXC.rm?0:1);const T=o.ph6;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,W);ctx.save();ctx.beginPath();ctx.arc(R,R,R*(1+o.spk*o.lv*.012),0,6.283);ctx.clip();
 // body: light from the top left, deeper color toward the edge
 let g=ctx.createRadialGradient(R*.7,R*.55,R*.05,R,R,R*1.05);
 g.addColorStop(0,rgba(mix(A,[255,255,255],.55),1));g.addColorStop(.5,rgba(mix(A,B,.35),1));g.addColorStop(1,rgba(mix(B,[20,30,90],.2),1));
 ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 // soft clouds of light drifting inside
 ctx.globalCompositeOperation='screen';
 for(let i=0;i<4;i++){const a=T*(.22+i*.05)+i*1.7,x=R+Math.cos(a)*R*(.38+.06*i),y=R+Math.sin(a*1.3+i)*R*(.3+.05*i),s=R*(.55+.12*Math.sin(T*.5+i));
  g=ctx.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,rgba(i%2?[255,255,255]:mix(A,[255,255,255],.6),.28*E));g.addColorStop(1,rgba([255,255,255],0));ctx.fillStyle=g;ctx.fillRect(0,0,W,W)}
 ctx.globalCompositeOperation='source-over';
 // volume: gentle shade at the lower right
 g=ctx.createRadialGradient(R*.75,R*.65,R*.55,R,R,R*1.02);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,rgba(mix(B,[10,15,60],.6),.4));ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 // listening: soft rings from the center
 if(o.lis>.02){for(let i=0;i<2;i++){const u=((t*.5+i/2)%1);ctx.beginPath();ctx.arc(R,R,R*(.25+u*.7+o.lv*.08),0,6.283);ctx.lineWidth=Math.max(1,R*.018);ctx.strokeStyle=rgba([255,255,255],(1-u)*.45*o.lis);ctx.stroke()}}
 // the belt: three small stars
 ctx.globalCompositeOperation='lighter';
 const sway=Math.sin(t*.25)*R*.015;
 BELT.forEach(([x,y,m],i)=>{const px=R+x*R+sway,py=R+y*R;let lit=.15+o.spk*(.3+o.lv*.9)+o.bloom*.6;lit+=o.thk*Math.pow(Math.max(0,Math.sin(t*3.4-i*1.15)),6);
  if(o.exe>.02)lit+=o.exe*Math.pow(Math.max(0,Math.sin(t*2.6-i*1.4)),4)*.8;
  const r=R*.04*m*(1+lit*.2);g=ctx.createRadialGradient(px,py,0,px,py,r*2.8);g.addColorStop(0,rgba([255,255,255],.5+lit*.3));g.addColorStop(1,rgba([255,255,255],0));
  ctx.fillStyle=g;ctx.fillRect(px-r*3,py-r*3,r*6,r*6);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px,py,r*.55,0,6.283);ctx.fill()});
 ctx.globalCompositeOperation='source-over';
 // glass: a crisp top highlight and a thin rim
 g=ctx.createRadialGradient(R*.62,R*.32,0,R*.62,R*.32,R*.7);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 ctx.restore();
 ctx.beginPath();ctx.arc(R,R,R-Math.max(.5,R*.01),0,6.283);ctx.lineWidth=Math.max(1,R*.02);ctx.strokeStyle='rgba(255,255,255,.18)';ctx.stroke()}
nxDraw=function(o,now){try{draw6(o,now)}catch(e){}};
/* small marks to match: light sky sphere with the belt */
let N=0;
brandMark=function(z=28){const k='b6'+(++N);
 return `<svg class="bmk bmk5" width="${z}" height="${z}" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="${k}" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="#9EC2FF"/><stop offset=".45" stop-color="#2F6BFF"/><stop offset=".82" stop-color="#1D3FB8"/><stop offset="1" stop-color="#0B1736"/></radialGradient></defs>
 <circle cx="32" cy="32" r="31" fill="url(#${k})"/>
 <g fill="#fff"><circle cx="22.4" cy="35.5" r="3.4"/><circle cx="32" cy="32" r="3.9"/><circle cx="41.6" cy="28.5" r="3.1"/></g><circle cx="32" cy="32" r="30.4" fill="none" stroke="#fff" stroke-opacity=".3"/></svg>`};
orbLogo=function(st='idle',z=28){return `<span class="nx sm orbl o5 s-${NX_ALIAS[st]||st}" style="--z:${z}px" aria-hidden="true">${brandMark(z).replace('class="bmk bmk5"','class="o6"')}</span>`};
try{render()}catch(e){}
})();
