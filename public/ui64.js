/* ui64: streaks get a home base, and the landing page follows a clear path to sign up.
   Streak HQ: your level and XP, today's progress ring, the next badge, and a line from Sparky.
   Landing order: hero → see it work → how it works → features → voice → streaks → Plus → founders → questions → sign up. */
(()=>{
const RANKS=['Spark','Glimmer','Comet','Meteor','Star','Bright Star','Constellation','Nebula','Galaxy','North Star'];
const LINES=['Tiny steps, every day. That\'s the whole trick.','You showed up. That\'s the hard part.','Small and daily beats big and rare.','Future you is cheering right now.','One check-in keeps the streak alive.','Consistency is a superpower. You have it.'];
function hq(){const D=stData();const ss=(D&&D.streaks)||[];if(!ss.length)return '';
 const total=ss.reduce((s,x)=>s+(x.count||0),0),xp=total*10+ss.filter(x=>x.checkedToday).length*5;
 const lvl=1+Math.floor(Math.sqrt(xp/40)),cur=40*Math.pow(lvl-1,2),nxt=40*Math.pow(lvl,2),pc=Math.round((xp-cur)/(nxt-cur)*100);const ROM=['','II','III','IV','V','VI','VII','VIII','IX','X'],rk=l=>l<=RANKS.length?RANKS[l-1]:`North Star ${ROM[Math.min(9,l-RANKS.length)]||l-RANKS.length+1}`;
 const done=ss.filter(x=>x.checkedToday).length,n=ss.length,r=26,C=2*Math.PI*r;
 const best=ss.slice().sort((a,b)=>(b.count||0)-(a.count||0))[0],ms=STAGES.find(s=>s[0]>(best.count||0));
 const line=LINES[new Date().getDate()%LINES.length];
 return `<div class="hq"><div class="hq-lv"><div class="hq-badge"><b>${lvl}</b><em>Level</em></div><div class="hq-x"><span class="hq-rank">${rk(lvl)}</span><div class="hq-bar"><i style="--p:${pc}%"></i></div><span class="hq-xp">${xp.toLocaleString()} XP · ${(nxt-xp).toLocaleString()} to ${rk(lvl+1)}</span></div></div>
  <div class="hq-today"><svg viewBox="0 0 60 60" class="hq-ring"><circle cx="30" cy="30" r="${r}" class="b"/><circle cx="30" cy="30" r="${r}" class="f" style="opacity:${done?1:0}" stroke-dasharray="${(C*done/n).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 30 30)"/></svg><div><b>${done===n?'All done today!':`${done} of ${n} today`}</b><span>${done===n?'Sparky is glowing.':'Check in before midnight.'}</span></div></div>
  ${ms?`<div class="hq-next">${spark('happy',44)}<div><b>${ms[0]-(best.count||0)} day${ms[0]-(best.count||0)===1?'':'s'} to ${ms[1]}</b><span>on “${esc(best.title||'')}”</span></div></div>`:''}
  <p class="hq-say">${ic('sparkle',14)} ${line}</p></div>`}
streaksPage=(old=>function(){const h=old.apply(this,arguments);const x=hq();if(!x)return h;
 const m=h.match(/<\w+ class="sx sx2/)||h.match(/<div class="card/);const i=m?m.index:-1;return i>0?h.slice(0,i)+x+h.slice(i):x+h})(streaksPage);
/* landing: a clear path */
function landingFlow(){if(!document.querySelector('.lhero'))return;const root=document.getElementById('root');if(root.dataset.l64===location.hash+root.childElementCount)return;
 const hero=document.querySelector('.lhero'),demo=document.getElementById('demo'),how=document.getElementById('how2');
 const fin=document.querySelector('.lfin');
 if(fin&&!document.getElementById('faq')){const s=document.createElement('section');s.className='band lfaq';s.id='faq';
  s.innerHTML=`<div class="wrap"><div class="lhd"><span class="eyebrow">Questions</span><h2>Good to know.</h2></div><div class="fd-faq lf-faq">${[
   ['Is Orion really free?','Yes. Your first Orion is free, with no credit card. Orion Plus adds a second Orion for $9.99 a month, and you can cancel anytime.'],
   ['Do I need ChatGPT or any other AI account?','No. Orion has its own AI built in. You can connect Claude, ChatGPT or Gemini later if you want.'],
   ['Is my information private?','Your conversations and memories are yours. You can see, fix or delete anything Orion remembers, and Orion asks before it sends, buys or deletes anything.'],
   ['Does it work on my phone?','Yes. Orion works in any browser on phone or computer, and you can add it to your home screen like an app.'],
   ['Can I talk to it?','Yes. Tap Talk and speak naturally. Orion answers out loud, and you can interrupt anytime.']].map(([q,a])=>`<details><summary>${q}${ic('down',16)}</summary><p>${a}</p></details>`).join('')}</div></div>`;fin.before(s)}
 const feat=document.getElementById('features');if(feat&&!feat.querySelector('.lmid-cta')){const w=feat.querySelector('.wrap')||feat;w.insertAdjacentHTML('beforeend',`<div class="lmid-cta"><a class="btn lg" href="#join">Get started free ${ic('arrow',16)}</a><span>Takes about a minute · No credit card</span></div>`)}
 const nav=document.querySelector('header.lnav nav');if(nav){const a=[...nav.querySelectorAll('a[data-v]')];const order=['demo','how2','features','second'];a.sort((x,y)=>order.indexOf(x.dataset.v)-order.indexOf(y.dataset.v)).forEach(x=>nav.insertBefore(x,nav.querySelector('a:not([data-v])')))}
 root.dataset.l64=location.hash+root.childElementCount}
render=(o=>function(){const r=o.apply(this,arguments);try{landingFlow()}catch(e){}return r})(render);
new MutationObserver(()=>{try{landingFlow()}catch(e){}}).observe(document.getElementById('root'),{childList:true});
try{render()}catch(e){}
})();
