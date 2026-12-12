/* ui77: Orion's face, final design. Clear glass with a technical heart:
   a crisp glass sphere, a fine wireframe globe turning slowly inside, a thin iridescent rim,
   a sharp glass highlight, and Orion's belt as three crisp stars. No blur clouds. */
(()=>{
// per state: [glass deep, glass light, line color, rim A, rim B]
const PAL={idle:[[24,32,96],[72,90,220],[165,180,255],[103,232,249],[192,132,252]],
 listening:[[8,47,73],[14,116,184],[165,243,252],[103,232,249],[96,165,250]],calling:[[8,47,73],[14,116,184],[165,243,252],[103,232,249],[96,165,250]],
 thinking:[[46,16,101],[124,58,237],[221,214,254],[196,181,253],[244,114,182]],speaking:[[24,40,110],[59,110,240],[191,219,254],[125,211,252],[167,139,250]],
 executing:[[6,60,60],[13,148,136],[167,243,208],[110,231,183],[56,189,248]],approval:[[90,40,8],[217,119,6],[254,215,170],[253,224,71],[251,146,60]],
 done:[[6,70,40],[22,163,74],[187,247,208],[134,239,172],[103,232,249]],error:[[90,10,30],[225,29,72],[254,205,211],[253,164,175],[244,114,182]]};
const BELT=[[-.3,.11,1],[0,0,1.18],[.3,-.11,.9]];
const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${Math.max(0,Math.min(1,a)).toFixed(3)})`,lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function draw8(o,now){const el=o.el,cv=o.cv,ctx=o.ctx,rect=el.getBoundingClientRect();if(!rect.width)return;
 const dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(rect.width*dpr);if(cv.width!==W||cv.height!==W){cv.width=cv.height=W}
 const dt=Math.min(.05,o.lt?(now-o.lt)/1000:.016);o.lt=now;
 let st='idle';for(const s of NX_STATES)if(el.classList.contains('s-'+s)){st=s;break}
 if(st!==o.st8){if(st==='done')o.bloom=1;o.st8=st}
 const lv=parseFloat(el.style.getPropertyValue('--lvl'))||0;o.lv=lerp(o.lv||0,lv,1-Math.exp(-dt*10));
 const k=NXC.rm?1:1-Math.exp(-dt*2.2),tg=PAL[st]||PAL.idle;o.p8=o.p8||tg.map(c=>c.slice());for(let j=0;j<5;j++)for(let i=0;i<3;i++)o.p8[j][i]=lerp(o.p8[j][i],tg[j][i],k);
 const want=x=>x?1:0;o.thk=lerp(o.thk||0,want(st==='thinking'),k);o.spk=lerp(o.spk||0,want(st==='speaking'),k);o.lis=lerp(o.lis||0,want(st==='listening'||st==='calling'),k);o.exe=lerp(o.exe||0,want(st==='executing'),k);
 o.bloom=(o.bloom||0)*Math.exp(-dt*1.5);
 const P=o.p8,R=W/2,t=NXC.rm?0:now/1000+o.seed,small=W<120;o.rot=(o.rot||o.seed)+dt*(.18+o.thk*.6+o.exe*.5)*(NXC.rm?0:1);
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,W);
 ctx.save();ctx.beginPath();ctx.arc(R,R,R*.97,0,6.283);ctx.clip();
 // glass body: clear center, deeper toward the edge
 let g=ctx.createRadialGradient(R*.82,R*.7,R*.05,R,R,R*1.02);
 g.addColorStop(0,rgba(mix(P[1],[255,255,255],.18),1));g.addColorStop(.55,rgba(mix(P[1],P[0],.45),1));g.addColorStop(1,rgba(P[0],1));ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 // a small, defined core glow behind the belt (no clouds)
 g=ctx.createRadialGradient(R,R,0,R,R,R*.42);g.addColorStop(0,rgba(mix(P[2],[255,255,255],.4),.32+o.spk*o.lv*.3+o.bloom*.3));g.addColorStop(1,rgba(P[2],0));ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 // the technical heart: a crisp wireframe globe, turning slowly
 const tilt=.42,ct=Math.cos(tilt),stl=Math.sin(tilt),Rr=R*.8,lw=Math.max(.7,R*.007);
 const pr=(x,y,z)=>{const y1=y*ct-z*stl,z1=y*stl+z*ct;return [R+x*Rr,R+y1*Rr,z1]};
 const line=(pts,alpha)=>{for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],f=(a[2]+b[2])/2;ctx.strokeStyle=rgba(P[2],alpha*(f>0?1:.35));ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}};
 ctx.lineWidth=lw;const A0=small?.16:.2+o.thk*.12+o.exe*.12;
 for(let m=0;m<(small?3:5);m++){const ph=o.rot+m*Math.PI/(small?3:5),pts=[];for(let i=0;i<=40;i++){const v=-Math.PI/2+Math.PI*i/40;pts.push(pr(Math.cos(v)*Math.sin(ph),Math.sin(v),Math.cos(v)*Math.cos(ph)))}line(pts,A0)}
 for(const lat of (small?[0]:[-.5,0,.5])){const r=Math.cos(lat*Math.PI/2*1.0),y=Math.sin(lat*Math.PI/2),pts=[];for(let i=0;i<=48;i++){const a=i/48*6.283;pts.push(pr(Math.cos(a)*r,y,Math.sin(a)*r))}line(pts,A0*.9)}
 // an orbit ring with a moving point of light
 {const oa=-.35,ox=R,oy=R,rx=R*.9,ry=R*.28;ctx.save();ctx.translate(ox,oy);ctx.rotate(oa);ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,6.283);ctx.lineWidth=lw*1.2;ctx.strokeStyle=rgba(P[3],.35+o.exe*.3);ctx.stroke();
  const u=t*(.5+o.exe*1.2+o.thk*.8);ctx.fillStyle=rgba([255,255,255],.9);ctx.beginPath();ctx.arc(Math.cos(u)*rx,Math.sin(u)*ry,Math.max(1.2,R*.022),0,6.283);ctx.fill();ctx.restore()}
 // listening: crisp rings
 if(o.lis>.02)for(let i=0;i<2;i++){const u=((t*.55+i/2)%1);ctx.beginPath();ctx.arc(R,R,R*(.2+u*.75+o.lv*.06),0,6.283);ctx.lineWidth=lw*1.4;ctx.strokeStyle=rgba(P[2],(1-u)*.6*o.lis);ctx.stroke()}
 // the belt: three crisp stars with fine glints
 BELT.forEach(([x,y,m],i)=>{const px=R+x*R,py=R+y*R;let lit=o.spk*(.3+o.lv*.9)+o.bloom*.6+o.thk*Math.pow(Math.max(0,Math.sin(t*3.4-i*1.15)),6);if(o.exe>.02)lit+=o.exe*Math.pow(Math.max(0,Math.sin(t*2.6-i*1.4)),4)*.8;
  const r=R*.052*m*(1+lit*.15);g=ctx.createRadialGradient(px,py,0,px,py,r*2.2);g.addColorStop(0,rgba([255,255,255],.45+lit*.3));g.addColorStop(1,rgba([255,255,255],0));ctx.fillStyle=g;ctx.fillRect(px-r*2.3,py-r*2.3,r*4.6,r*4.6);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px,py,r*.62,0,6.283);ctx.fill();
  if(!small){const L=r*(1.7+lit*.8);ctx.strokeStyle=rgba([255,255,255],.75);ctx.lineWidth=Math.max(.8,R*.008);ctx.beginPath();ctx.moveTo(px-L,py);ctx.lineTo(px+L,py);ctx.moveTo(px,py-L);ctx.lineTo(px,py+L);ctx.stroke()}});
 // glass: edge depth, a sharp highlight and a small glint
 g=ctx.createRadialGradient(R,R,R*.7,R,R,R);g.addColorStop(0,'rgba(0,0,20,0)');g.addColorStop(1,'rgba(0,0,20,.35)');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 ctx.beginPath();ctx.ellipse(R*.78,R*.42,R*.42,R*.2,-.5,0,6.283);g=ctx.createLinearGradient(R*.5,R*.25,R*.95,R*.62);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fill();
 ctx.beginPath();ctx.arc(R*1.5,R*1.52,R*.045,0,6.283);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fill();
 ctx.restore();
 // crisp iridescent rim
 g=ctx.createLinearGradient(0,0,W,W);g.addColorStop(0,rgba(mix(P[3],[255,255,255],.35),1));g.addColorStop(.5,rgba(P[4],.9));g.addColorStop(1,rgba(P[3],.85));
 ctx.beginPath();ctx.arc(R,R,R*.97,0,6.283);ctx.lineWidth=Math.max(1.2,R*.03);ctx.strokeStyle=g;ctx.stroke();
 ctx.beginPath();ctx.arc(R,R,R*.94,Math.PI*1.05,Math.PI*1.55);ctx.lineWidth=Math.max(.8,R*.012);ctx.strokeStyle='rgba(255,255,255,.6)';ctx.stroke()}
nxDraw=function(o,now){try{draw8(o,now)}catch(e){}};
/* small marks, logo, icons: the same glass sphere (keeps #2F6BFF/#1D3FB8 so the second Orion's purple version still recolors) */
let N=0;
brandMark=function(z=28){const k='b8'+(++N),tiny=z<24;
 return `<svg class="bmk bmk8" width="${z}" height="${z}" viewBox="0 0 64 64" aria-hidden="true"><defs>
 <radialGradient id="${k}g" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#5F7CF5"/><stop offset=".55" stop-color="#1D3FB8"/><stop offset="1" stop-color="#151D5C"/></radialGradient>
 <linearGradient id="${k}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9CF0FF"/><stop offset=".5" stop-color="#C084FC"/><stop offset="1" stop-color="#67E8F9"/></linearGradient>
 <linearGradient id="${k}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
 <circle cx="32" cy="32" r="30" fill="url(#${k}g)"/>
 ${tiny?'':`<g fill="none" stroke="#B4C0FF" stroke-opacity=".3" stroke-width=".8"><ellipse cx="32" cy="32" rx="24" ry="9"/><ellipse cx="32" cy="32" rx="9" ry="24"/><ellipse cx="32" cy="32" rx="18" ry="24"/><line x1="8" y1="32" x2="56" y2="32"/></g>`}
 <ellipse cx="26" cy="19" rx="13" ry="6" transform="rotate(-28 26 19)" fill="url(#${k}h)"/>
 <g fill="#fff"><circle cx="22.4" cy="35.5" r="${tiny?3.4:2.8}"/><circle cx="32" cy="32" r="${tiny?4:3.3}"/><circle cx="41.6" cy="28.5" r="${tiny?3.2:2.6}"/></g>
 <circle cx="32" cy="32" r="30" fill="none" stroke="url(#${k}r)" stroke-width="2.2"/></svg>`};
orbLogo=function(st='idle',z=28){return `<span class="nx sm orbl o5 s-${NX_ALIAS[st]||st}" style="--z:${z}px" aria-hidden="true">${brandMark(z).replace('class="bmk bmk8"','class="o6"')}</span>`};
try{render()}catch(e){}
})();
