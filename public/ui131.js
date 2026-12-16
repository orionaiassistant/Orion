(function(){function stHead(){const s=document.getElementById("streaks");if(!s||s.querySelector(".ls2-head"))return;const wrap=s.querySelector(".wrap");wrap&&wrap.insertAdjacentHTML("afterbegin",'<div class="ls2-head"><span class="eyebrow">Habit Streaks</span><h2>Show up daily. <em>Light up the sky.</em></h2><p>Do one small thing a day, alone or with friends. Every check-in lights a star, and seven stars complete Orion.</p></div>')}const TILE={streaks:["#F59E0B","#F97316",'<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>'],more:["#64748B","#334155",'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>']};function heads(){const r=location.hash.slice(1).split("?")[0]||"home",h=document.querySelector(".main h1");if(!(!h||h.dataset.u131)&&(h.dataset.u131=1,h.closest("div")?.classList.add("pgh"),!h.querySelector(".phi")&&TILE[r])){const[a,b,p]=TILE[r];h.insertAdjacentHTML("afterbegin",`<span class="phi" style="background:linear-gradient(135deg,${a},${b});color:#fff"><svg class="ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${p}</svg></span>`)}}setInterval(()=>{try{stHead(),heads()}catch{}},600);const css=`
/* ===== landing ===== */
#streaks .ls2-head{text-align:center;max-width:640px;margin:0 auto 28px}
#streaks .ls2-head .eyebrow{background:rgb(253 230 138/.14);color:#FDE68A;border:1px solid rgb(253 230 138/.25)}
#streaks .ls2-head h2{color:#fff;font:800 clamp(30px,4.4vw,48px)/1.05 var(--fd,inherit);letter-spacing:-.03em;margin:14px 0 10px}
#streaks .ls2-head h2 em{font-style:normal;background:linear-gradient(90deg,#FDE68A,#FDBA74 60%,#F9A8D4);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
#streaks .ls2-head p{color:#C7D2FE;font-size:16.5px;line-height:1.55;margin:0}
@media (min-width:900px){
 #justask .ja-stage{max-width:680px;margin-left:auto!important;margin-right:auto!important;display:block!important}
 #justask .ja-stage .ja-chat{width:100%!important;max-width:none!important;margin:0!important}
 #justask .ja-tabs{justify-content:center}
 .bento#bento>.bt2{display:flex;flex-direction:column;gap:16px}
 .bento#bento>.bt2:not(#_){display:flex!important;flex-direction:column!important;justify-content:flex-start!important;align-content:start!important}
 .bento#bento>.bt2:not(#_)>.bv{margin-top:0!important;align-self:stretch!important;flex:0 0 auto!important}
}
/* even rhythm between landing sections */
html.lp .landing section.band:not(.lhero):not(#streaks){padding-top:72px;padding-bottom:72px}
@media (max-width:760px){html.lp .landing section.band:not(.lhero):not(#streaks){padding-top:52px;padding-bottom:52px}}

/* ===== app ===== */
/* page headers: one size, one tile, one subtitle */
.main .ph h1,.main .pgh>h1{font:800 30px/1.1 var(--fd,inherit)!important;letter-spacing:-.025em;display:flex;align-items:center;gap:12px;margin:0 0 6px}
.main .ph h1 .phi,.main .pgh>h1 .phi{width:40px;height:40px;border-radius:12px;display:inline-grid;place-items:center;flex:none;box-shadow:0 8px 18px -10px rgb(15 23 42/.5)}
.main .ph p,.main .pgh>p{font-size:15px!important;line-height:1.5;color:#64748B!important;margin:0}
/* tips: a small glass note above the dock, not a card over the content */
.tipc:not(#_){position:fixed!important;inset:auto!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;bottom:calc(var(--dock-h,96px) + 74px)!important;top:auto!important;width:min(360px,calc(100vw - 32px))!important;max-width:none!important;display:flex!important;align-items:center!important;padding:9px 10px 9px 14px!important;border-radius:16px!important;
 background:rgb(255 255 255/.86)!important;backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);border:1px solid rgb(15 23 42/.06)!important;box-shadow:0 14px 34px -18px rgb(15 23 42/.45)!important;font-size:13px!important;line-height:1.4!important;gap:10px!important}
.tipc:not(#_)>*:not(button){flex:1 1 auto;min-width:0}.tipc button.xs{flex:none;padding:5px 10px!important;font-size:12px!important;border-radius:99px!important}
@media (min-width:900px){.tipc:not(#_){bottom:28px!important}}
/* softer page glow */
body.has-dock .main::before,body.has-dock .main::after{opacity:.45!important}
/* one card style */
.main .card,.main .cu,.main .mrow,.main .mdet{border-radius:22px!important;border:1px solid rgb(15 23 42/.06)!important;box-shadow:0 1px 2px rgb(15 23 42/.04),0 14px 34px -26px rgb(15 23 42/.35)!important}
`,st=document.createElement("style");st.id="ui131",st.textContent=css,document.head.appendChild(st);try{render()}catch{}})();
