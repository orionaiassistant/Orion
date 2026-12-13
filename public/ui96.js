/* ui96: Studio. A bolder, editorial look for the first thing people see.
   Warm paper background, big confident type, one Orion gradient used sparingly, glowing product cards,
   and a "what Orion does" showcase that steps through real screens. */
(()=>{
const SHOW=[['remind','Reminders','Say it once. Orion reminds you on time, in chat or your inbox.'],['plan','Plans','Your week laid out, with tasks you can tick off.'],['goals','Goals','Show up daily and light up real constellations.'],['together','Together','Shared projects. Orion splits the work between friends.']];
let IDX=0,TMR=null;
function hero(){const h=document.querySelector('.lhero .hx');if(!h||h.dataset.st)return;h.dataset.st='1';
 h.innerHTML='<span class="st-l">Your day,</span><span class="st-l"><span class="st-pill">handled.</span></span>';
 const s=document.querySelector('.lhero .lh2s');if(s)s.textContent='Orion is your personal assistant. It remembers what matters, plans your week, reminds you on time and keeps your goals going.';
 document.querySelector('.lhero')?.classList.add('st-hero')}
function showcase(){const hero=document.querySelector('.lhero');if(!hero)return;const ex=document.getElementById('stshow');if(ex){if(hero.nextElementSibling!==ex)hero.after(ex);return}
 const sec=document.createElement('section');sec.id='stshow';sec.className='band st-show';
 sec.innerHTML=`<div class="st-in"><div class="st-left"><span class="st-eye">What Orion does</span><ul class="st-list">${SHOW.map(([k,l,d],i)=>`<li data-sh="${i}" class="${i===0?'on':''}"><button type="button"><i></i><b>${l}</b></button><p>${d}</p></li>`).join('')}</ul></div>
 <div class="st-right"><div class="st-card">${SHOW.map(([k],i)=>`<img src="img/show-${k}.jpg" alt="" loading="lazy" class="${i===0?'on':''}" data-si="${i}">`).join('')}</div></div></div>`;
 hero.after(sec);sec.addEventListener('click',e=>{const li=e.target.closest('[data-sh]');if(!li)return;go(+li.dataset.sh,true)});start()}
function go(i,user){IDX=i;document.querySelectorAll('.st-list li').forEach((li,k)=>li.classList.toggle('on',k===i));document.querySelectorAll('.st-card img').forEach((im,k)=>im.classList.toggle('on',k===i));if(user){clearInterval(TMR);TMR=setInterval(()=>go((IDX+1)%SHOW.length),5200)}}
function start(){clearInterval(TMR);TMR=setInterval(()=>{if(!document.getElementById('stshow')){clearInterval(TMR);return}go((IDX+1)%SHOW.length)},3600)}
function paint(){if(!document.querySelector('.lhero'))return;document.body.classList.add('st-land');hero();showcase()}
render=(o=>function(){const r=o.apply(this,arguments);try{document.body.classList.toggle('st-land',!!document.querySelector('.lhero'));paint()}catch(e){}return r})(render);
new MutationObserver(()=>{try{const lh=document.querySelector('.lhero');if(lh&&(!document.getElementById('stshow')||lh.nextElementSibling!==document.getElementById('stshow')||!document.querySelector('.lhero .hx[data-st]')))paint()}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});
try{paint()}catch(e){}
})();
