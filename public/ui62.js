/* ui62: Orion's face, final. A calm glass sphere holding the Orion constellation.
   The three belt stars sit at the center: the "organized" heart of Orion.
   Motion is slow and continuous (no jitter, no loops you can spot). Each state has one clear behavior:
   listening: soft ripples · thinking: the belt lights star by star · speaking: the belt breathes with the voice
   working: light travels along the constellation · needs you: warm amber · done: a gentle bloom · error: dim rose. */
(()=>{
// Orion, on the front of the sphere (x right, y down). 0-2 belt, 3 Betelgeuse, 4 Bellatrix, 5 Saiph, 6 Rigel, 7 Meissa
const ST=[[-.17,.03,1.1],[0,-.01,1.15],[.16,-.06,1.05],[-.36,-.5,1.35],[.3,-.44,.95],[-.27,.52,.9],[.36,.46,1.3],[-.02,-.72,.7]];
const ED=[[7,3],[7,4],[3,0],[4,2],[0,1],[1,2],[0,5],[2,6]];
const TONE={idle:[[150,190,255],[96,140,255]],listening:[[125,226,252],[56,189,248]],calling:[[125,226,252],[56,189,248]],thinking:[[196,181,253],[139,92,246]],
 speaking:[[165,205,255],[96,165,250]],executing:[[110,231,183],[16,185,129]],approval:[[253,214,130],[245,158,11]],done:[[134,239,172],[34,197,94]],error:[[253,164,175],[244,63,94]]};
const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${Math.max(0,Math.min(1,a)).toFixed(3)})`;
const lerp=(a,b,t)=>a+(b-a)*t;
let DUST=null;
function dust(){if(DUST)return DUST;DUST=[];let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<70;i++){const u=r()*2-1,a=r()*6.283,q=Math.sqrt(1-u*u);DUST.push([q*Math.cos(a),u,q*Math.sin(a),r(),r()])}return DUST}
function draw5(o,now){const el=o.el,cv=o.cv,ctx=o.ctx,rect=el.getBoundingClientRect();if(!rect.width)return;
 const dpr=Math.min(NXC.lite?1:2,window.devicePixelRatio||1),W=Math.round(rect.width*dpr);if(cv.width!==W||cv.height!==W){cv.width=cv.height=W}
 const dt=Math.min(.05,o.lt?(now-o.lt)/1000:.016);o.lt=now;
 let st='idle';for(const s of NX_STATES)if(el.classList.contains('s-'+s)){st=s;break}
 if(st!==o.st5){if(st==='done')o.bloom=1;o.st5=st;o.t5=0}o.t5=(o.t5||0)+dt;
 const lvlRaw=parseFloat(el.style.getPropertyValue('--lvl'))||0;o.lv=lerp(o.lv||0,lvlRaw,1-Math.exp(-dt*10));
 const k=NXC.rm?1:1-Math.exp(-dt*2.2),tg=TONE[st]||TONE.idle;
 o.c1=o.c1||tg[0].slice();o.c2=o.c2||tg[1].slice();for(let i=0;i<3;i++){o.c1[i]=lerp(o.c1[i],tg[0][i],k);o.c2[i]=lerp(o.c2[i],tg[1][i],k)}
 const want={listening:1,calling:1}[st]?1:0;o.rip=lerp(o.rip||0,want,k);
 const wantT=st==='thinking'?1:0;o.thk=lerp(o.thk||0,wantT,k);
 const wantX=st==='executing'?1:0;o.exe=lerp(o.exe||0,wantX,k);
 const wantS=st==='speaking'?1:0;o.spk=lerp(o.spk||0,wantS,k);
 const dim=lerp(o.dim||0,st==='error'?1:0,k);o.dim=dim;
 o.bloom=(o.bloom||0)*Math.exp(-dt*1.6);
 const t=NXC.rm?0:now/1000+o.seed,R=W/2,c1=o.c1,c2=o.c2,sm=W<90;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,W);ctx.save();ctx.beginPath();ctx.arc(R,R,R,0,Math.PI*2);ctx.clip();
 // body: deep night glass, lit softly from within
 let g=ctx.createRadialGradient(R*.92,R*.86,0,R,R,R*1.02);
 g.addColorStop(0,rgba([22,38,96],1));g.addColorStop(.55,rgba([10,18,52],1));g.addColorStop(1,rgba([3,6,22],1));ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 ctx.globalCompositeOperation='lighter';
 // nebula: two very slow, wide washes of the state color
 for(let i=0;i<2;i++){const a=t*.05+i*2.6,x=R+Math.cos(a)*R*.28,y=R+Math.sin(a*.8)*R*.22,s=R*(.95-i*.2);g=ctx.createRadialGradient(x,y,0,x,y,s);
  g.addColorStop(0,rgba(i?c2:c1,(.16+o.bloom*.12+o.spk*o.lv*.12)*(1-dim*.5)));g.addColorStop(1,rgba(c2,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,W)}
 // view: a slow sway, so the sky feels deep, never spinning
 const yaw=Math.sin(t*.13)*.16+Math.sin(t*.051)*.07,pit=Math.sin(t*.09+1)*.06,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
 const proj=(x,y,z)=>{const x1=x*cy+z*sy,z1=-x*sy+z*cy,y1=y*cp-z1*sp,z2=y*sp+z1*cp;return [R+x1*R*1.02,R+y1*R*1.02,z2]};
 // distant dust
 if(!sm)for(const d of dust()){const p=proj(d[0],d[1],d[2]);if(p[2]<0)continue;const tw=.55+.45*Math.sin(t*(.6+d[4])+d[3]*40);ctx.fillStyle=rgba([200,215,255],(.1+p[2]*.28)*tw*(1-dim*.6));ctx.beginPath();ctx.arc(p[0],p[1],R*(.004+d[3]*.006),0,6.283);ctx.fill()}
 // constellation
 const P=ST.map(([x,y])=>{const z=Math.sqrt(Math.max(0,1-x*x-y*y));return proj(x,y,z)});
 ctx.lineCap='round';
 for(let e=0;e<ED.length;e++){const [a,b]=ED[e],A=P[a],B=P[b];const belt=a<3&&b<3;
  ctx.strokeStyle=rgba(belt?[220,232,255]:c1,(belt?.42:.24)*(1-dim*.5)+o.thk*(belt?.25:.08));ctx.lineWidth=Math.max(.8,R*(belt?.012:.008));ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();
  if(o.exe>.02){const u=((t*.55+e*.37)%1),x=lerp(A[0],B[0],u),y=lerp(A[1],B[1],u);g=ctx.createRadialGradient(x,y,0,x,y,R*.07);g.addColorStop(0,rgba([255,255,255],.85*o.exe));g.addColorStop(1,rgba(c1,0));ctx.fillStyle=g;ctx.fillRect(x-R*.08,y-R*.08,R*.16,R*.16)}}
 // listening: ripples from the belt
 if(o.rip>.02){for(let i=0;i<3;i++){const u=((t*.45+i/3)%1),rr=R*(.12+u*.75+o.lv*.08);ctx.strokeStyle=rgba(c1,(1-u)*.35*o.rip);ctx.lineWidth=Math.max(1,R*.012);ctx.beginPath();ctx.arc(P[1][0],P[1][1],rr,0,6.283);ctx.stroke()}}
 // stars
 for(let i=0;i<ST.length;i++){const p=P[i],m=ST[i][2],belt=i<3;
  let lit=0;if(belt){lit+=o.thk*Math.pow(Math.max(0,Math.sin(t*3.2-i*1.1)),6)*1.2;lit+=o.spk*(.25+o.lv*.9);}
  lit+=o.bloom*.6;const tw=.88+.12*Math.sin(t*(1.3+i*.17)+i);
  const base=(belt?1:.8)*m*tw*(1-dim*.45),rr=R*(.018+.012*m)*(1+lit*.5);
  g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],rr*5.5);g.addColorStop(0,rgba(belt?[230,240,255]:c1,(.55+lit*.4)*base));g.addColorStop(1,rgba(c2,0));ctx.fillStyle=g;ctx.fillRect(p[0]-rr*6,p[1]-rr*6,rr*12,rr*12);
  ctx.fillStyle=rgba(i===3?[255,214,170]:i===6?[214,230,255]:[255,255,255],Math.min(1,.85*base+lit*.3));ctx.beginPath();ctx.arc(p[0],p[1],rr,0,6.283);ctx.fill();
  if(!sm&&(belt||m>1.2)){const L=rr*(3.2+lit*2.5);ctx.strokeStyle=rgba([255,255,255],(.22+lit*.3)*base);ctx.lineWidth=Math.max(.6,R*.004);ctx.beginPath();ctx.moveTo(p[0]-L,p[1]);ctx.lineTo(p[0]+L,p[1]);ctx.moveTo(p[0],p[1]-L);ctx.lineTo(p[0],p[1]+L);ctx.stroke()}}
 ctx.globalCompositeOperation='source-over';
 // glass: depth at the edge, a soft window highlight, a clean rim
 g=ctx.createRadialGradient(R,R,R*.68,R,R,R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(1,3,14,.6)');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
 g=ctx.createLinearGradient(0,0,0,R*.9);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(R*.86,R*.42,R*.62,R*.34,-.35,0,6.283);ctx.fill();
 ctx.restore();
 ctx.beginPath();ctx.arc(R,R,R-Math.max(.5,R*.008),0,6.283);ctx.lineWidth=Math.max(1,R*.016);
 g=ctx.createLinearGradient(0,0,W,W);g.addColorStop(0,rgba([200,220,255],.55));g.addColorStop(.5,rgba(c1,.18));g.addColorStop(1,rgba(c2,.4));ctx.strokeStyle=g;ctx.stroke()}
nxDraw=function(o,now){try{draw5(o,now)}catch(e){}};
// the small logo version: the same constellation, simplified
const SV=ST.map(([x,y])=>[32+x*27,32+y*27]);
orbLogo=function(st='idle',z=28){const k='o5'+Math.random().toString(36).slice(2,7),tiny=z<20;
 return `<span class="nx sm orbl o5 s-${NX_ALIAS[st]||st}" style="--z:${z}px" aria-hidden="true"><svg viewBox="0 0 64 64"><defs><radialGradient id="${k}" cx="46%" cy="42%" r="62%"><stop offset="0" stop-color="#22357A"/><stop offset=".6" stop-color="#0C1640"/><stop offset="1" stop-color="#040820"/></radialGradient><radialGradient id="${k}g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7EA6FF" stop-opacity=".45"/><stop offset="1" stop-color="#7EA6FF" stop-opacity="0"/></radialGradient></defs>
 <circle cx="32" cy="32" r="31" fill="url(#${k})"/><circle cx="32" cy="32" r="22" fill="url(#${k}g)"/>
 ${tiny?'':`<g stroke="#9DB8FF" stroke-opacity=".5" stroke-width="1.1" stroke-linecap="round">${ED.map(([a,b])=>`<line x1="${SV[a][0].toFixed(1)}" y1="${SV[a][1].toFixed(1)}" x2="${SV[b][0].toFixed(1)}" y2="${SV[b][1].toFixed(1)}"/>`).join('')}</g>`}
 <g fill="#fff">${SV.map(([x,y],i)=>(tiny&&i>2&&i!==3&&i!==6)?'':`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i<3?(tiny?3:2.5):(tiny?2.4:1.9)}"/>`).join('')}</g>
 <circle cx="32" cy="32" r="30.5" fill="none" stroke="#C7D7FF" stroke-opacity=".35"/></svg></span>`};
try{render()}catch(e){}
})();
