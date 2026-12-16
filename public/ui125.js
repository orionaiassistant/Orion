(function(){const COPY=[[/<b>Its own AI\. Any model you like\.<\/b><p>[^<]*<\/p>/,"<b>Its own AI. Any model you like.</b><p>Orion thinks for itself. Add Claude, ChatGPT or Gemini anytime.</p>"],[/<b>Memory you control<\/b><p>[^<]*<\/p>/,"<b>Memory you control</b><p>Remembers what matters. Edit or delete anything.</p>"],[/<b>Talk or type<\/b><p>[^<]*<\/p>/,"<b>Talk or type</b><p>Speak or type, in your language.</p>"],[/<b>Missions<\/b><p>[^<]*<\/p>/,"<b>Missions</b><p>Give it a goal. It plans every step.</p>"],[/<b>A workspace that builds itself<\/b><p>[^<]*<\/p>/,"<b>A workspace that builds itself</b><p>Plans and charts appear as you talk.</p>"]],MISSION=`<div class="bv miss2">
 <div class="m2h"><span class="m2i">${typeof ic=="function"?ic("flag",15):""}</span><div><b>Launch my bakery</b><em>Step 3 of 5 \xB7 on track</em></div><span class="m2p">62%</span></div>
 <div class="m2bar" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="cur"></i><i></i><i></i></div>
 <ul><li class="m2ok"><s>Pick a name</s></li><li class="m2ok"><s>Set up a website</s></li><li class="m2nx">Find first customers<span>Today</span></li></ul></div>`;landing=(old=>function(){let h=old();return COPY.forEach(([a,b])=>{h=h.replace(a,b)}),h=h.replace(/<div class="bv miss">[\s\S]*?<\/div><\/div>/,MISSION),h=h.replace(/<span class="vcall">/,'<div class="vlangs"><span>Hello</span><span>Hola</span><span>Bonjour</span><span>Ciao</span><span>\u3053\u3093\u306B\u3061\u306F</span><span>\u4F60\u597D</span><span>+5</span></div><span class="vcall">'),h=h.replace(/<div class="bento">/,'<div class="bento" id="bento">'),h})(landing);function mList(){try{return ONLINE()?MISS||[]:XS().missions||[]}catch{return[]}}function mSteps(m){return Array.isArray(m.tasks)?m.tasks.filter(t=>t.status!=="cancelled").map(t=>{const g=(m.plan||[]).find(p=>t.title.startsWith(p.title+": "));return{id:t.id,title:g?t.title.slice(g.title.length+2):t.title,done:t.status==="done"}}):(m.steps||[]).map(x=>({id:x.id,title:x.title,done:!!x.done}))}const segs=st2=>`<div class="m2bar m2in" style="grid-template-columns:repeat(${Math.min(st2.length,12)||1},1fr)">${st2.slice(0,12).map((x,i)=>{const n=st2.findIndex(y=>!y.done);return`<i class="${x.done?"on":i===n?"cur":""}"></i>`}).join("")}</div>`;if(typeof missionsPage=="function"){const mp=missionsPage;missionsPage=function(){let h=mp.apply(this,arguments);return mList().forEach(m=>{const st2=mSteps(m),nx=st2.find(x=>!x.done),d=st2.filter(x=>x.done).length,id=String(m.id).replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),label=m.status==="done"||!nx?"Complete":m.status==="paused"?"Paused":`Next: ${esc(nx.title)}`;h=h.replace(new RegExp(`(data-a="msel" data-id="${id}">[\\s\\S]*?<span class="small">)[^<]*(</span>)`),`$1${label}$2${st2.length?segs(st2):""}`),nx&&m.status==="active"&&(h=h.replace(`class="mstep" data-a="mstep" data-m="${m.id}" data-id="${nx.id}"`,`class="mstep m2next" data-a="mstep" data-m="${m.id}" data-id="${nx.id}"`)),st2.length&&(h=h.replace(new RegExp(`(<div class="card mdet"><div class="row"[^>]*><h3[^>]*>${esc(m.objective).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}</h3>[\\s\\S]*?</p>)`),`$1<div class="mdprog"><b>${Math.round(d/st2.length*100)}%</b><div>${segs(st2)}<span>${d} of ${st2.length} steps done</span></div></div>`))}),h},typeof PAGES16<"u"&&(PAGES16.missions=missionsPage)}function dots(){const b=document.getElementById("bento");if(!b||b.dataset.dots)return;b.dataset.dots=1;const n=b.children.length,d=document.createElement("div");d.className="bdots",d.innerHTML=Array.from({length:n},(_,i)=>`<i${i?"":' class="on"'}></i>`).join(""),b.after(d);const fit=k=>{if(innerWidth>760){b.style.height="";return}const c=b.children[k];c&&(b.style.height=c.offsetHeight+16+"px")};b.addEventListener("scroll",()=>{const w=b.children[0]?.getBoundingClientRect().width||1,k=Math.max(0,Math.min(n-1,Math.round(b.scrollLeft/(w+12))));d.querySelectorAll("i").forEach((x,i)=>x.classList.toggle("on",i===k)),fit(k)},{passive:!0}),requestAnimationFrame(()=>fit(0)),addEventListener("resize",()=>fit(0))}let io=null;function oneCta(){const bar=document.getElementById("mcta");if(!bar||bar.dataset.one)return;bar.dataset.one=1;const seen=new Set;io&&io.disconnect(),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target)),bar.classList.toggle("mcta-off",seen.size>0)},{threshold:.2}),document.querySelectorAll('a.btn[href="#join"]').forEach(a=>{!bar.contains(a)&&!a.closest(".lnav")&&io.observe(a)})}function tiers(){const g=document.querySelector("#founders .ft-grid");if(!g||g.dataset.sw||innerWidth>760)return;g.dataset.sw=1;const rec=[...g.children].find(c=>/Recommended/.test(c.textContent))||g.children[1];requestAnimationFrame(()=>{rec&&(g.scrollLeft=rec.offsetLeft-(g.clientWidth-rec.offsetWidth)/2)});const d=document.createElement("div");d.className="bdots",d.innerHTML=[...g.children].map(c=>`<i${c===rec?' class="on"':""}></i>`).join(""),g.after(d),g.addEventListener("scroll",()=>{const c=g.scrollLeft+g.clientWidth/2;let k=0,b=1e9;[...g.children].forEach((x,i)=>{const m=Math.abs(x.offsetLeft+x.offsetWidth/2-c);m<b&&(b=m,k=i)}),d.querySelectorAll("i").forEach((x,i)=>x.classList.toggle("on",i===k))},{passive:!0})}setInterval(()=>{location.hash&&location.hash!=="#home"&&location.hash!=="#"||(dots(),oneCta(),tiers())},800);const early=()=>{const H=innerHeight+120;document.querySelectorAll(".rvarm:not(.rvin)").forEach(e=>{e.getBoundingClientRect().top<H&&e.classList.add("rvin")})};addEventListener("scroll",early,{passive:!0}),setInterval(early,600);const css=`
/* hero conversation card: reserve the reply's space so the page never jumps */
.lhero .hc-o{min-height:72px}
/* feature cards: tighter everywhere */
.bento .bt2{padding:20px 20px 18px}
.bento .bthd p{font-size:14.5px;line-height:1.45;margin-top:4px}
.bento .bthd b{font-size:18px;letter-spacing:-.01em}
.bv.voice [class*="orb"],.bv.voice svg{max-width:52px;max-height:52px}

/* desktop: fill the empty slot, so the grid is three even rows of cards */
@media (min-width:761px){.bento#bento{grid-auto-flow:dense}.bento#bento>.bt2.w2:last-child{grid-column:span 1}}
.bv.models{display:flex!important;flex-wrap:wrap;align-items:flex-start;align-content:flex-start;gap:8px;flex-direction:row!important;height:auto!important}.bv.models>*{margin:0!important;flex:0 0 auto!important;width:auto!important;height:auto!important;white-space:nowrap}@media (max-width:760px){.bv.models{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))}.bv.models>*{font-size:12.5px;padding-left:10px!important;padding-right:10px!important}}
/* languages in the Talk card */
.bv.voice{flex-wrap:wrap;row-gap:12px}
.vlangs{flex:1 0 100%;display:flex;flex-wrap:wrap;gap:6px}
.vlangs span{font-size:12.5px;font-weight:600;color:#0F5132;background:#EEFAF3;border:1px solid #CDEFDC;padding:5px 10px;border-radius:99px;animation:vlIn .5s both}
.vlangs span:nth-child(2){animation-delay:.08s}.vlangs span:nth-child(3){animation-delay:.16s}.vlangs span:nth-child(4){animation-delay:.24s}.vlangs span:nth-child(5){animation-delay:.32s}.vlangs span:nth-child(6){animation-delay:.4s}.vlangs span:last-child{background:#fff;color:#64748B;border-color:#E2E8F0}
@keyframes vlIn{from{opacity:0;transform:translateY(4px)}}
/* mission card */
.bv.miss2{background:linear-gradient(180deg,#fff,#FAF8FF);border:1px solid #ECE6FF;border-radius:18px;padding:14px 14px 10px;box-shadow:0 14px 30px -22px rgb(124 92 255/.55)}
.m2h{display:flex;align-items:center;gap:10px}
.m2i{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#8B7CFF,#C084FC);box-shadow:0 6px 14px -6px rgb(139 92 246/.8)}
.m2h b{display:block;font-size:14.5px;color:#0F172A}.m2h em{font-style:normal;font-size:12px;color:#7C6BD6;font-weight:600}
.m2h>div{flex:1;min-width:0}
.m2p{font:800 18px var(--fd,inherit);background:linear-gradient(90deg,#6D5BFF,#C084FC);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.m2bar{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:12px 0 10px}
.m2bar i{height:7px;border-radius:99px;background:#EEEAFB;position:relative;overflow:hidden}
.m2bar i.on{background:linear-gradient(90deg,#7C6BFF,#A78BFA)}
.m2bar i.cur{background:#EEEAFB}.m2bar i.cur:after{content:"";position:absolute;inset:0;width:45%;border-radius:inherit;background:linear-gradient(90deg,#A78BFA,#C084FC);animation:m2fill 2.4s ease-in-out infinite alternate}
@keyframes m2fill{from{width:20%}to{width:70%}}
.bv.miss2 ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.bv.miss2 li{display:flex;align-items:center;gap:9px;padding:6px 0;font-size:13.5px;color:#0F172A;border-top:1px solid #F1EEFA}
.bv.miss2 li:first-child{border-top:0}
.bv.miss2 li:before{content:"";flex:none;width:16px;height:16px;border-radius:50%;border:1.6px solid #C9BEF5;box-sizing:border-box}
.bv.miss2 li.m2ok:before{border:0;background:#7C6BFF url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4.5 8.2l2.3 2.3 4.7-4.9' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/100% no-repeat}
.bv.miss2 li.m2ok s{color:#94A3B8;text-decoration-color:#CBD5E1}
.bv.miss2 li.m2nx{font-weight:700}.bv.miss2 li.m2nx:before{border-color:#8B7CFF;box-shadow:0 0 0 4px rgb(139 124 255/.15);animation:m2pulse 1.8s ease-in-out infinite}
.bv.miss2 li.m2nx span{margin-left:auto;font-size:11px;font-weight:700;color:#6D5BFF;background:#F1EDFF;padding:3px 8px;border-radius:99px}
@keyframes m2pulse{50%{box-shadow:0 0 0 7px rgb(139 124 255/.06)}}

/* progress rings everywhere: thicker, gradient, glowing end */
.mring{position:relative;background:conic-gradient(from -90deg,rgb(var(--hue,124 107 255)) 0,rgb(var(--hue,192 132 252)/.75) calc(var(--p)*1%),#ECEFF5 0)!important;box-shadow:0 6px 16px -8px rgb(var(--hue,124 107 255)/.7)}
.mring b{background:#fff!important;box-shadow:inset 0 1px 2px rgb(15 23 42/.06)}
.mring:after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 50% 3px,#fff 0 2px,transparent 2.5px);transform:rotate(calc(var(--p)*3.6deg));pointer-events:none}

/* in-app missions */
.mrow .m2in{margin:8px 0 0;gap:3px}.mrow .m2in i{height:5px}
.mrow>span:last-child{flex:1;min-width:0}.mrow .small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.mdprog{display:flex;align-items:center;gap:14px;margin:14px 0 6px;padding:12px 14px;border-radius:16px;background:linear-gradient(180deg,#FBFAFF,#F5F2FF);border:1px solid #ECE6FF}
.mdprog>b{font:800 24px var(--fd,inherit);background:linear-gradient(90deg,#6D5BFF,#C084FC);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.mdprog>div{flex:1}.mdprog .m2bar{margin:0 0 6px}.mdprog span{font-size:12px;color:#7C6BD6;font-weight:600}
.mstep.done .cbx{background:#7C6BFF!important;border-color:#7C6BFF!important;color:#fff!important}
.mst.done{border-color:#E4DCFF!important;background:#FBFAFF!important}.mst.done .msn{background:#7C6BFF!important;color:#fff!important}
.mstep.m2next{font-weight:700;background:#F6F3FF;border-radius:12px}
.mstep.m2next .cbx{border-color:#8B7CFF!important;box-shadow:0 0 0 4px rgb(139 124 255/.15);animation:m2pulse 1.8s ease-in-out infinite}
.mstep.m2next:after{content:"Up next";margin-left:auto;flex:none;white-space:nowrap;font-size:11px;font-weight:700;color:#6D5BFF;background:#fff;border:1px solid #E4DCFF;padding:3px 8px;border-radius:99px}
/* phones: the cards become a swipe row */
@media (max-width:760px){
 .bento#bento{display:flex!important;grid-template-columns:none!important;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin:0 -20px;padding:4px 20px 10px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
 .bento#bento::-webkit-scrollbar{display:none}
 .bento#bento{align-items:flex-start!important;transition:height .35s cubic-bezier(.2,.8,.2,1);overflow-y:hidden}
 .bv.models>*>*:last-child:not(:first-child){display:none}
 .bento#bento>.bt2{flex:0 0 84%;scroll-snap-align:center;min-height:0!important;height:auto!important;display:flex;flex-direction:column;gap:16px;opacity:1!important;transform:none!important}
 .bento#bento>.bt2>.bv{margin-top:0!important}
 #features.band{padding-bottom:28px!important}#second.band{padding-top:32px!important}
 .bento .bthd b{font-size:17px}.bento .bthd p{font-size:14px}
 .bv.chart>div{padding:3px 0}
 .bdots{display:flex;justify-content:center;gap:6px;margin:6px 0 4px}
 .bdots i{width:6px;height:6px;border-radius:99px;background:#D5DAE5;transition:width .25s,background .25s}
 .bdots i.on{width:18px;background:linear-gradient(90deg,#5B8DFF,#A78BFA)}
 #founders .ft-grid{display:flex!important;grid-template-columns:none!important;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin:0 -20px;padding:16px 20px 8px;scrollbar-width:none;align-items:stretch}
 #founders .ft-grid::-webkit-scrollbar{display:none}
 #founders .ft-grid>*{flex:0 0 82%;scroll-snap-align:center;margin:0!important;transform:none!important}
 #climate .lc-steps{gap:8px!important}#climate .lc-steps>li{padding:12px 14px!important}#climate .lc-steps>li p,#climate .lc-steps>li span:not(:first-child){font-size:13px}
 #mcta{transition:transform .3s cubic-bezier(.2,.8,.2,1),opacity .25s}
 #mcta.mcta-off{transform:translateY(130%);opacity:0;pointer-events:none}
}
@media (min-width:761px){.bdots{display:none}}
@media (prefers-reduced-motion:reduce){.m2bar i.cur:after,.bv.miss2 li.m2nx:before{animation:none}}
`,st=document.createElement("style");st.id="ui125",st.textContent=css,document.head.appendChild(st);try{render()}catch{}})();
