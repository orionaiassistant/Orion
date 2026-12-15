(()=>{const WORDS=["week","plans","goals","habits","day"];let wi=WORDS.length-1,loopOn=!1;function measure(r,txt){const m=document.createElement("span");m.className="hx-w hx-m",m.textContent=txt,r.appendChild(m);const w=m.getBoundingClientRect().width;return m.remove(),Math.ceil(w)}function heroWords(){const l=document.querySelector(".lhero h1.hx .st-l");if(!l)return;if(!l.querySelector(".hx-rot")){if(!/^\s*Your day,\s*$/.test(l.textContent.replace(/ /g," ")))return;l.innerHTML='Your <span class="hx-rot"><span class="hx-w">day</span></span><span class="hx-c">,</span>'}const r=l.querySelector(".hx-rot");if(r&&!r.style.width){const w=r.querySelector(".hx-w:last-child");w&&(r.style.width=measure(r,w.textContent)+"px")}loopOn||matchMedia("(prefers-reduced-motion: reduce)").matches||(loopOn=!0,setTimeout(step,4200))}function step(){const r=document.querySelector(".hx-rot");if(!r){loopOn=!1;return}if(document.hidden||r.getBoundingClientRect().bottom<0){setTimeout(step,1500);return}r.querySelectorAll(".hx-w").forEach((w,i,all)=>{i<all.length-1&&w.remove()});const cur=r.querySelector(".hx-w");wi=(wi+1)%WORDS.length;const word=WORDS[wi];cur&&cur.classList.add("out"),setTimeout(()=>{cur&&cur.remove(),r.style.width=measure(r,word)+"px",setTimeout(()=>{const n=document.createElement("span");n.className="hx-w in",n.textContent=word,r.appendChild(n),setTimeout(step,word==="day"?4600:1700)},200)},240)}addEventListener("resize",()=>{const r=document.querySelector(".hx-rot");if(r){const w=r.querySelector(".hx-w:not(.out)");w&&(r.style.width=measure(r,w.textContent)+"px")}}),document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a,button");if(!a)return;const tgt=(a.getAttribute("href")||"")+" "+(a.dataset.t||"")+" "+(a.dataset.v||"");/\b(demo|how2)\b/.test(tgt)&&document.getElementById("justask")&&(e.preventDefault(),e.stopPropagation(),document.getElementById("justask").scrollIntoView({behavior:"smooth",block:"start"}))},!0);function streaksCopy(){const s=document.querySelector(".band.lstreak");if(!s||s.dataset.v2)return;s.dataset.v2=1;const eb=s.querySelector(".eyebrow");eb&&(eb.textContent="Habit Streaks");const h=s.querySelector("h2");h&&(h.dataset.acc=1,h.innerHTML="Show up daily. <em>Light up the sky.</em>");const p=s.querySelector(".sub");p&&(p.textContent="Pick one tiny habit and check in once a day. Every check-in lights a star, shields cover busy days, and your friends keep you going.");const list=[...s.querySelectorAll(".lsg span, .lsg li")].filter(x=>x.children.length<=1),tiles=`<div class="ls2"><div class="ls2-t"><span>\u{1F46F}</span><b>Streaks with friends</b><em>Check in together and cheer each other on.</em></div>
  <div class="ls2-t"><span>\u{1F6E1}\uFE0F</span><b>Shields for busy days</b><em>Miss a day and your streak survives.</em></div>
  <div class="ls2-t"><span>\u{1F3C6}</span><b>A weekly league</b><em>Climb the leaderboard. Top 3 earn gold.</em></div></div>
  <div class="ls2-cta"><a class="ls2-go" href="#join">\u2605 Start my streak</a><span>Free \xB7 takes 10 seconds</span></div>`,live=`<div class="ls2-live" aria-hidden="true"><div class="ls2-wk">${["M","T","W","T","F","S","S"].map((d,i)=>`<div style="--i:${i}"><b>\u2605</b><em>${d}</em></div>`).join("")}</div>
  <div class="ls2-spark">${typeof spark=="function"?spark("proud",112):""}<span class="ls2-say">Day 7! Orion is complete \u2726</span></div><div class="ls2-num"><span>7</span><small>day streak</small></div>
  <div class="ls2-tick"><div class="ls2-tr">${[["\u2B50","@maya","12-day streak"],["\u2728","@leo","just checked in"],["\u{1F6E1}\uFE0F","@sam","saved a streak with a shield"],["\u{1F3C6}","@priya","made the top 3"],["\u{1F44F}","@jordan","cheered @maya"],["\u{1F31F}","@ava","completed Orion"],["\u2B50","@noah","30-day streak"]].concat([["\u2B50","@maya","12-day streak"],["\u2728","@leo","just checked in"],["\u{1F6E1}\uFE0F","@sam","saved a streak with a shield"],["\u{1F3C6}","@priya","made the top 3"],["\u{1F44F}","@jordan","cheered @maya"],["\u{1F31F}","@ava","completed Orion"],["\u2B50","@noah","30-day streak"]]).map(([e,u,t])=>`<span>${e} <b>${u}</b> ${t}</span>`).join("")}</div></div>
  <p class="ls2-ex">Example of a streak circle</p></div>`,old=s.querySelector(".lsg")||s.querySelector(".lst");old?(old.insertAdjacentHTML("beforebegin",tiles),old.classList.add("ls2-hide")):p&&p.insertAdjacentHTML("afterend",tiles);const host=s.querySelector(".ls2-cta");host&&host.insertAdjacentHTML("afterend",live),s.classList.add("ls2-on")}function placeStreaks(){const j=document.getElementById("justask"),st=document.querySelector(".band.lstreak");j&&st&&j.nextElementSibling!==st&&j.after(st)}function run(){try{heroWords()}catch{}try{streaksCopy()}catch{}try{placeStreaks()}catch{}}let pinN=0;const pinS=setInterval(()=>{try{placeStreaks()}catch{}++pinN>45&&clearInterval(pinS)},300);render=(o=>function(){const x=o.apply(this,arguments);return run(),x})(render),setTimeout(run,300);const css=document.createElement("style");css.textContent=`
/* hero word rotation: clipped slot, gliding width */
.hx-rot{position:relative;display:inline-block;vertical-align:top;overflow:hidden;height:1.18em;margin-bottom:-.14em;transition:width .2s cubic-bezier(.4,0,.2,1)}
.hx-w{position:absolute;left:0;top:0;white-space:nowrap;line-height:inherit;color:#0b0d1a}
.hx-m{position:absolute;visibility:hidden}
.hx-w.in{animation:hxIn .38s cubic-bezier(.2,.8,.2,1) both}.hx-w.out{animation:hxOut .24s ease-in forwards}
.hx-c{margin-left:.02em}
@keyframes hxIn{from{transform:translateY(38%);opacity:0;filter:blur(6px)}to{transform:none;opacity:1;filter:none}}
@keyframes hxOut{to{transform:translateY(-30%);opacity:0;filter:blur(6px)}}
html.lp .lhero .st-pill{background-size:220% 100%!important;animation:hxFlow 6s ease-in-out infinite}
@keyframes hxFlow{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
/* no empty space under the hero */
html.lp .lhero{min-height:0!important;padding-bottom:28px!important}
html.lp .lhero .hmark{height:auto!important;min-height:0!important;padding:0!important;margin:0!important}
html .lhero h1.hx .hx-c,html .lhero h1.hx .hx-w{-webkit-text-fill-color:#0b0d1a!important;color:#0b0d1a!important;background:none!important}
/* a shorter page: these now live inside "Just ask" and Habit Streaks */
html.lp section.sx.sx2,html.lp .band.lvoice{display:none!important}
html.lp .band.st-show,html.lp .band.ldemo,html.lp .band.lhow2,body.st-land .band.st-show,body.st-land .band.ldemo,body.st-land .band.lhow2{display:none!important}
html.lp .lnav a[href*="how2"],html.lp .lnav a[href*="how2"]+*:empty{display:none!important}
html.lp .band,body.st-land .band{padding-top:68px!important;padding-bottom:68px!important}
@media (max-width:760px){html.lp .band,body.st-land .band{padding-top:48px!important;padding-bottom:48px!important}}
html.lp .ja{padding-top:44px!important}
/* streaks section: a night sky, flames across the week, a live circle of friends */
html.lp .band.lstreak.ls2-on{background:radial-gradient(90% 70% at 20% 0%,#3B2A8F 0%,transparent 60%),radial-gradient(80% 60% at 90% 30%,#7C2D92 0%,transparent 60%),linear-gradient(180deg,#141a46,#0d1033)!important;color:#fff;overflow:hidden}
html.lp .band.lstreak.ls2-on:before{background:radial-gradient(2px 2px at 10% 20%,#fff,transparent),radial-gradient(1.5px 1.5px at 30% 70%,#c7d2fe,transparent),radial-gradient(2px 2px at 70% 15%,#fde68a,transparent),radial-gradient(1.5px 1.5px at 85% 60%,#fff,transparent),radial-gradient(1.5px 1.5px at 55% 40%,#c7d2fe,transparent),radial-gradient(2px 2px at 20% 85%,#fde68a,transparent)!important;opacity:.8}
html.lp .lstreak.ls2-on h2{color:#fff!important}html.lp .lstreak.ls2-on h2 em{background:linear-gradient(100deg,#FDE68A,#F59E0B 50%,#FB7185)!important;-webkit-background-clip:text!important;background-clip:text!important}
html.lp .lstreak.ls2-on .sub{color:#C7D2FE!important}html.lp .lstreak.ls2-on .eyebrow{background:rgb(253 230 138/.14)!important;color:#FDE68A!important}
html.lp .lstreak.ls2-on .ls2-t{background:rgb(255 255 255/.07)!important;border:1px solid rgb(255 255 255/.12)!important;box-shadow:none!important;backdrop-filter:blur(6px)}
html.lp .lstreak.ls2-on .ls2-t b{color:#fff}html.lp .lstreak.ls2-on .ls2-t em{color:#C7D2FE}
html.lp .lstreak.ls2-on .lscat{opacity:.9}
.ls2-go{display:inline-flex;align-items:center;gap:8px;padding:15px 26px;border-radius:999px;background:linear-gradient(135deg,#FDE68A,#F59E0B 45%,#EF4444);color:#1F1300;font:800 17px var(--fd);text-decoration:none;box-shadow:0 18px 36px -16px rgb(245 158 11/.9);transition:transform .15s}
.ls2-go:hover{transform:translateY(-2px)}.ls2-go:active{transform:scale(.98)}
html.lp .lstreak.ls2-on .ls2-cta span{color:#A5B4FC}
.ls2-live{margin-top:28px;padding:22px 18px 16px;border-radius:26px;background:rgb(255 255 255/.06);border:1px solid rgb(255 255 255/.12);text-align:center}
.ls2-wk{display:flex;justify-content:center;gap:10px}
.ls2-wk div{display:flex;flex-direction:column;align-items:center;gap:4px}
.ls2-wk b{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:22px;color:#FDE68A;text-shadow:0 0 12px rgb(253 230 138/.8);background:rgb(255 255 255/.08);filter:grayscale(1) brightness(.6);animation:lsLight 7s calc(var(--i)*.5s) infinite}
.ls2-wk em{font:600 12px var(--fd);font-style:normal;color:#A5B4FC}
@keyframes lsLight{0%,4%{filter:grayscale(1) brightness(.6);transform:scale(1);background:rgb(255 255 255/.08)}9%{transform:scale(1.25)}14%,88%{filter:none;transform:scale(1);background:radial-gradient(circle,rgb(251 191 36/.45),rgb(245 158 11/.15))}100%{filter:grayscale(1) brightness(.6);background:rgb(255 255 255/.08)}}
.ls2-num{margin:14px 0 4px}.ls2-num span{font:900 54px/1 var(--fd);background:linear-gradient(180deg,#FDE68A,#F59E0B);-webkit-background-clip:text;background-clip:text;color:transparent}.ls2-num small{display:block;font:700 15px var(--fd);color:#FDE68A}
.ls2-tick{overflow:hidden;margin:14px -18px 0;-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
.ls2-tr{display:flex;gap:10px;width:max-content;animation:lsTick 28s linear infinite}
.ls2-tr span{flex:none;padding:8px 13px;border-radius:999px;background:rgb(255 255 255/.08);border:1px solid rgb(255 255 255/.1);font:500 13.5px var(--fd);color:#E0E7FF;white-space:nowrap}.ls2-tr b{color:#fff}
@keyframes lsTick{to{transform:translateX(-50%)}}
.ls2-spark{position:relative;width:112px;height:112px;margin:14px auto 0;animation:lsHop 2.8s ease-in-out infinite}.ls2-spark svg{width:100%;height:100%;filter:drop-shadow(0 12px 22px rgb(245 158 11/.45))}
.ls2-say{position:absolute;left:96px;top:6px;white-space:nowrap;padding:7px 11px;border-radius:14px 14px 14px 4px;background:#fff;color:#1F1300;font:700 12.5px var(--fd);box-shadow:0 10px 20px -12px rgb(0 0 0/.5);animation:lsSay 5.6s ease-in-out infinite}
@keyframes lsHop{0%,100%{transform:translateY(0)}12%{transform:translateY(-14px) rotate(-4deg)}22%{transform:translateY(0) scaleY(.94)}28%{transform:none}}
@keyframes lsSay{0%,8%{opacity:0;transform:scale(.8)}14%,70%{opacity:1;transform:none}80%,100%{opacity:0}}
@media (max-width:420px){.ls2-say{left:auto;right:-6px;top:-30px;border-radius:14px 14px 4px 14px}}
.ls2-ex{margin:12px 0 0;font-size:12px;color:#818CF8;letter-spacing:.06em;text-transform:uppercase}
@media (prefers-reduced-motion: reduce){.ls2-wk b,.ls2-tr{animation:none!important;filter:none}}
@media (min-width:900px){html.lp .lstreak.ls2-on .wrap{display:grid;grid-template-columns:1.1fr .9fr;column-gap:40px;align-items:start}html.lp .lstreak.ls2-on .wrap>*{grid-column:1}html.lp .lstreak.ls2-on .ls2-live{grid-column:2;grid-row:1 / span 6;margin-top:40px}}
/* (base styles) */
.ls2{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:22px 0 18px;text-align:left}
.ls2-t{padding:16px;border-radius:20px;background:rgb(255 255 255/.92);border:1px solid rgb(99 102 241/.12);box-shadow:0 20px 40px -32px rgb(49 46 129/.5)}
.ls2-t span{font-size:24px}.ls2-t b{display:block;margin:6px 0 2px;font:700 16px var(--fd);color:#0b0d1a}.ls2-t em{font-style:normal;font-size:14px;color:#475569;line-height:1.4}
.ls2-cta{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.ls2-cta span{color:#64748b;font-size:14px}
.ls2-cta .btn{border-radius:999px!important;background:linear-gradient(135deg,#F59E0B,#EF4444)!important;color:#fff!important;border:0!important;box-shadow:0 16px 30px -16px rgb(239 68 68/.8)!important}
.ls2-hide{display:none!important}
@media (max-width:760px){.ls2{grid-template-columns:1fr;gap:10px}.ls2-t{display:grid;grid-template-columns:36px 1fr;column-gap:10px;align-items:center;padding:12px 14px}.ls2-t span{grid-row:span 2}.ls2-t b{margin:0}}`,document.head.appendChild(css)})();try{render()}catch{}
