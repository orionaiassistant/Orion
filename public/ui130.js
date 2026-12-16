(function(){const isPV=()=>/^#pricing/.test(location.hash),HEAD=`<section class="pv-head" id="pvhead"><div class="wrap">
 <span class="eyebrow">Pricing</span>
 <h1>Orion is free.<br><em>Extras are optional.</em></h1>
 <p>Everything on the home page \u2014 your calendar, reminders, streaks, memory and chat \u2014 is free with no credit card. Upgrade only if you want more.</p>
 <div class="pv-free"><b>Free</b><span>Your own Orion, calendar, reminders, Habit Streaks, memory, any language</span><a class="btn" href="#join">Get started free</a></div>
</div></section>`;function apply(){const pv=isPV();if(document.documentElement.classList.toggle("pv",pv),!(document.querySelector(".landing")||document.getElementById("root")))return;const hero=document.querySelector(".lhero");pv&&hero&&!document.getElementById("pvhead")&&(hero.insertAdjacentHTML("beforebegin",HEAD),scrollTo(0,0)),pv||document.getElementById("pvhead")?.remove(),document.querySelectorAll("#founders .eyebrow, #founders [class*=eyebrow]").forEach(e=>{/invest/i.test(e.textContent)&&(e.textContent="Founding supporters")}),document.querySelectorAll(".lnav a").forEach(a=>{if(/^\s*Pricing\s*$/.test(a.textContent)&&a.getAttribute("href")!=="#pricing"){const n=a.cloneNode(!0);n.setAttribute("href","#pricing"),a.replaceWith(n)}}),document.querySelectorAll("footer nav, .lfoot nav").forEach(n=>{n.querySelector('a[href="#pricing"]')||n.insertAdjacentHTML("afterbegin",'<a href="#pricing">Pricing</a>')}),pv&&document.querySelectorAll('.lnav a[href="#home"]').forEach(a=>{a.dataset.pvb||(a.dataset.pvb=1,a.addEventListener("click",e=>{isPV()&&(e.preventDefault(),e.stopImmediatePropagation(),location.hash="home",scrollTo(0,0))},!0))})}document.addEventListener("click",e=>{e.target.closest&&e.target.closest('a[href="#pricing"]')&&(e.preventDefault(),e.stopImmediatePropagation(),location.hash==="#pricing"?(apply(),scrollTo(0,0)):location.hash="pricing")},!0),addEventListener("hashchange",()=>{apply(),isPV()&&scrollTo(0,0)}),setInterval(apply,600);const css=`
/* landing: no prices */
html:not(.pv) .landing #second,html:not(.pv) .landing #founders,html:not(.pv) #root #second,html:not(.pv) #root #founders{display:none!important}
/* pricing view: only the header, the two offers, FAQ, the closing band and footer */
html.pv #root section:not(#pvhead):not(#second):not(#founders):not(#faq):not(.lcta):not(.band){display:none!important}
html.pv #root #features,html.pv #root #justask,html.pv #root #streaks,html.pv #root .lhero,html.pv #root #climate{display:none!important}
.pv-head{padding:72px 0 24px;text-align:center}
.pv-head h1{font:800 clamp(34px,5vw,56px)/1.05 var(--fd,inherit);letter-spacing:-.03em;margin:14px 0 12px;color:#0B0D1A}
.pv-head h1 em{font-style:normal;background:linear-gradient(90deg,#3B6CFF,#8B5CF6 55%,#EC4899);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.pv-head p{max-width:560px;margin:0 auto;color:#475569;font-size:17px;line-height:1.55}
.pv-free{display:flex;align-items:center;gap:16px;max-width:720px;margin:28px auto 0;padding:18px 20px;border-radius:20px;background:#fff;border:1px solid #E2E8F0;box-shadow:0 18px 40px -30px rgb(15 23 42/.4);text-align:left}
.pv-free b{font:800 22px var(--fd,inherit);color:#0B0D1A;flex:none}
.pv-free span{flex:1;color:#475569;font-size:14.5px;line-height:1.45}
.pv-free .btn{flex:none}
@media (max-width:640px){.pv-head{padding:44px 0 8px}.pv-free{flex-direction:column;align-items:flex-start}.pv-free .btn{width:100%;text-align:center}}
`,st=document.createElement("style");st.id="ui130",st.textContent=css,document.head.appendChild(st),render=(old=>function(){if(isPV()){const root=document.getElementById("root");root.innerHTML=landing(),document.title="Pricing \xB7 Orion",document.documentElement.classList.add("pv"),apply();return}return document.documentElement.classList.remove("pv"),old.apply(this,arguments)})(render);try{render()}catch{}})();
