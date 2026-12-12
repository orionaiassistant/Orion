/* ui87: a short, skippable intro the first time someone opens their workspace.
   Five quick scenes, story-style: you ask, Orion does it. Tap to skip ahead, or Skip to close. Shown once. */
(()=>{
const KEY='orion.intro.v1';
const SCENES=[
 {ask:'Remind me to call Mom on Sunday',say:'Done. I\'ll remind you Sunday at 10 AM.',card:`<div class="oi-c oi-rem"><span class="oi-ci">${ic('bell',18)}</span><div><b>Call Mom</b><span>Sunday · 10:00 AM · Email + Chat</span></div><em>${ic('check',14)} Set</em></div>`},
 {ask:'Plan my week',say:'Here\'s a plan. Tick things off as you go.',card:`<div class="oi-c oi-list"><b>This week</b>${['Finish essay outline','Gym Mon, Wed, Fri','Grocery run Thursday','Call the bank'].map((t,i)=>`<label style="--d:${i*0.18}s"><i></i>${t}</label>`).join('')}</div>`},
 {ask:'Make me a budget for $2,000',say:'Built it. Rent first, then the rest.',card:`<div class="oi-c oi-bud"><b>Monthly budget</b>${[['Rent',60],['Food',22],['Fun',11],['Saving',7]].map(([l,p],i)=>`<div class="oi-bar"><span>${l}</span><i style="--w:${p}%;--d:${i*0.15}s"></i><em>${p}%</em></div>`).join('')}</div>`},
 {ask:'Start a streak: read 5 pages',say:'Day 1 starts now. Sparky\'s cheering.',card:`<div class="oi-c oi-stk"><div class="oi-n"><b>1</b><span>day streak</span></div><div class="oi-wk">${['M','T','W','T','F','S','S'].map((d,i)=>`<i class="${i===4?'on':''}">${d}</i>`).join('')}</div><span class="oi-fx">${ic('streak',16)} Nice start!</span></div>`},
 {ask:'Best way to learn Spanish fast?',say:'Short daily practice wins. Here\'s why.',card:`<div class="oi-c oi-res"><b>Learn Spanish fast</b><p>15 minutes a day beats a 2-hour weekend session. Mix listening, speaking and spaced review.</p><span>${ic('search',13)} 3 sources checked</span></div>`}];
const DUR=5200;let LOOPED=false;
let T=null,I=0;
function html(){return `<div class="oi" role="dialog" aria-label="What Orion can do"><div class="oi-top"><div class="oi-prog">${SCENES.map(()=>'<i><b></b></i>').join('')}</div><button class="oi-skip" data-oi="skip">Skip</button></div>
 <div class="oi-head">${brandMark(40)}<div><b>Here's what Orion can do</b><span>Just ask, in your own words.</span></div></div>
 <div class="oi-stage" data-oi="next"></div>
 <div class="oi-foot"><button class="btn oi-go" data-oi="skip">Start using Orion</button></div></div>`}
function scene(i){const s=SCENES[i],st=document.querySelector('.oi-stage');if(!st)return;
 st.innerHTML=`<div class="oi-scene"><p class="oi-u">${esc(s.ask)}</p><div class="oi-j"><span class="oi-av">${brandMark(26)}</span><p>${esc(s.say)}</p></div>${s.card}</div>`;
 document.querySelectorAll('.oi-prog i').forEach((b,k)=>{b.className=k<i?'done':k===i?'on':''});
 document.querySelector('.oi')?.classList.toggle('oi-last',LOOPED||i===SCENES.length-1);
 clearTimeout(T);T=setTimeout(()=>{if(i<SCENES.length-1)scene(++I);else{LOOPED=true;I=0;scene(0)}},DUR)}
function open(){if(document.querySelector('.oi'))return;document.body.insertAdjacentHTML('beforeend',html());document.documentElement.classList.add('oi-open');LOOPED=false;I=0;scene(0)}
function close(){clearTimeout(T);try{localStorage.setItem(KEY,'1')}catch(e){}const o=document.querySelector('.oi');if(o){o.classList.add('oi-out');setTimeout(()=>o.remove(),280)}document.documentElement.classList.remove('oi-open')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-oi]');if(!b)return;if(b.dataset.oi==='skip')close();else if(b.dataset.oi==='next'){if(I<SCENES.length-1)scene(++I);else{LOOPED=true;I=0;scene(0)}}});
document.addEventListener('keydown',e=>{if(document.querySelector('.oi')&&e.key==='Escape')close()});
function maybe(){let seen=false;try{seen=!!localStorage.getItem(KEY)}catch(e){}
 if(seen||routeOf()!=='orion'||!S||!S.user||S.user.guest||document.querySelector('.oi,.vm,.onb'))return;setTimeout(()=>{if(routeOf()==='orion')open()},700)}
render=(o=>function(){const r=o.apply(this,arguments);try{maybe()}catch(e){}return r})(render);
window.orionIntro=open;
ACT.tour=()=>{if(routeOf()!=='orion'){location.hash='#orion';setTimeout(open,500)}else open()};
/* the old step-by-step tour is replaced by this intro */
try{localStorage.setItem('orion.tour.v1','done')}catch(e){}
})();
