/* ui43: polish round 3.
   1. Voice previews only when they're the real thing: Orion's own voices from the server. Nowhere else.
   2. Streaks, more fun: chunky colourful category tiles, better words, a podium for the top three, livelier list cards
   3. Orion Plus: the price first, then a real example of the two Orions working together */

/* ---------- 1. voice previews ---------- */
/* Is Orion's server here? (On the live site, yes. In a file or an artifact preview, no.) */
window.ORION_SRV=null;
(async()=>{if(location.protocol==='file:'){ORION_SRV=false;return}try{const r=await fetch((window.ORION_API||'')+'/api/health',{cache:'no-store'});const j=r.ok&&/json/.test(r.headers.get('content-type')||'')?await r.json():null;ORION_SRV=!!(j&&j.ok)}catch(e){ORION_SRV=false}if(ORION_SRV)rerender()})();
let VPA=null;
async function vSrvPreview(voice,btn){try{VPA&&VPA.pause()}catch(e){}document.querySelectorAll('.lv-vb.on,.vplay.on').forEach(x=>x.classList.remove('on'));if(btn&&btn.dataset.playing){delete btn.dataset.playing;return}
 btn&&btn.classList.add('on','loading');if(btn)btn.dataset.playing=1;
 try{const r=await fetch((window.ORION_API||'')+'/api/voice/preview',{method:'POST',headers:{'Content-Type':'application/json','X-Orion':'1'},body:JSON.stringify({voice})});if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||'Voice preview isn\'t available right now.');
  const url=URL.createObjectURL(await r.blob());VPA=new Audio(url);btn&&btn.classList.remove('loading');VPA.onended=()=>{btn&&btn.classList.remove('on');if(btn)delete btn.dataset.playing;URL.revokeObjectURL(url)};await VPA.play()}
 catch(e){btn&&btn.classList.remove('on','loading');if(btn)delete btn.dataset.playing;toast(e.message)}}
ACT.lvplay=b=>{if(!ORION_SRV)return;vSrvPreview(b.dataset.v,b)};
vpreview=(old=>function(id,btn){if(ORION_SRV)return vSrvPreview(id,btn)})(vpreview);
/* landing: real previews on the live site; elsewhere, the voices are shown without a play button */
voiceSec=(old=>function(){let h=old().replace('<b>Interrupt anytime.</b> Start talking and Orion stops to listen.','<b>Interrupt naturally.</b> Say "wait" or just start talking. A quick "mm-hmm" won\'t stop it.').replace('<b>Four voices, four moods.</b> Pick a voice; each mode changes how Orion sounds and speaks.','<b>Four voices, real feeling.</b> Orion sounds upbeat with good news, gentle with hard news, and each mode has its own delivery.');if(ORION_SRV)return h.replace(/<p class="small lv-n">[\s\S]*?<\/p>/,'<p class="small lv-n">Tap a voice to hear Orion. These are the same voices you hear inside Orion.</p>');
 return h.replace(/<button class="lv-vb" data-a="lvplay" data-v="(\w+)">[\s\S]*?<b>([^<]*)<\/b><span>([^<]*)<\/span><\/button>/g,'<div class="lv-vb still"><b>$2</b><span>$3</span></div>').replace(/<p class="small lv-n">[\s\S]*?<\/p>/,'<p class="small lv-n">Hear all four voices inside Orion once you sign up.</p>')})(voiceSec);
/* setup and settings: no preview button unless it's the real voice */
render=(old=>function(){const r=old.apply(this,arguments);if(!ORION_SRV){document.querySelectorAll('.vplay').forEach(b=>b.remove());document.querySelectorAll('.vnote').forEach(n=>{n.textContent='You\'ll hear your Orion\'s voice the first time it speaks.'})}else document.querySelectorAll('.vnote').forEach(n=>{n.textContent='Tap play to hear Orion\'s real voice.'});return r})(render);

/* ---------- 2. streaks: more fun ---------- */
/* each category gets its own little illustration and a friendlier name */
const CAT_FUN={fitness:['Move','Walk, stretch, dance'],reading:['Read','Pages and chapters'],learning:['Learn','A skill a day'],mindful:['Mind','Breathe and reset'],health:['Health','Water, sleep, food'],money:['Money','Save and track'],creative:['Create','Write, draw, make'],gratitude:['Gratitude','One good thing']};
SCAT.forEach(c=>{if(CAT_FUN[c[0]])c[1]=CAT_FUN[c[0]][0]});
function catArt(id,z=44){const W='#fff',k='ca'+id;const art={
 fitness:`<path d="M5 19h5M4 24h6M6 29h4" stroke="${W}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><path d="M13 31.5l1.6-13c.2-1.3 1.5-2 2.7-1.6l3.4 1.2c.9 2.1 3 3.3 5.2 3.1l2.5 2.6 6.4 2.3c2.3.8 3.8 2.8 3.9 5.2v.2z" fill="${W}"/><path d="M12.5 31.5h26.6c.6 0 1 .5 1 1v.5c0 1.4-1.1 2.5-2.5 2.5H14.2c-1.3 0-2.3-1-2.3-2.3v-.9c0-.4.3-.8.6-.8z" fill="${W}" opacity=".78"/><path d="M21.6 23.2l2-1.6M24.2 25l2-1.6M26.8 26.8l2-1.6" stroke="var(--cd)" stroke-width="1.7" stroke-linecap="round"/><path d="M13.4 28h7" stroke="var(--cd)" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`,
 reading:`<path d="M8 13c5-2 10-2 14 1v19c-4-3-9-3-14-1z" fill="${W}"/><path d="M36 13c-5-2-10-2-14 1v19c4-3 9-3 14-1z" fill="${W}" opacity=".8"/><path d="M12 18h6M12 22h6M26 18h6M26 22h6" stroke="var(--cd)" stroke-width="1.6" stroke-linecap="round"/>`,
 learning:`<path d="M22 9a9 9 0 0 0-5 16.5V29h10v-3.5A9 9 0 0 0 22 9z" fill="${W}"/><path d="M18 32h8M19 35h6" stroke="${W}" stroke-width="2.4" stroke-linecap="round"/><path d="M22 15v6M19.5 18.5h5" stroke="var(--cd)" stroke-width="2" stroke-linecap="round"/>`,
 mindful:`<path d="M22 12c3 4 3 9 0 14-3-5-3-10 0-14z" fill="${W}"/><path d="M11 20c5 0 9 3 11 7-5 1-10-2-11-7zM33 20c-5 0-9 3-11 7 5 1 10-2 11-7z" fill="${W}" opacity=".85"/><path d="M10 31h24" stroke="${W}" stroke-width="2.4" stroke-linecap="round"/>`,
 health:`<path d="M22 34s-11-7-11-15a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 8-11 15-11 15z" fill="${W}"/><path d="M15 21h4l2-3 3 6 2-3h3" stroke="var(--cd)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
 money:`<circle cx="28" cy="17.5" r="8" fill="${W}" opacity=".6"/><circle cx="20" cy="25" r="10.5" fill="${W}"/><circle cx="20" cy="25" r="7.8" fill="none" stroke="var(--cd)" stroke-width="1.3" opacity=".35"/><text x="20" y="29.8" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="13.5" font-weight="800" fill="var(--cd)">$</text>`,
 creative:`<path d="M29 9l6 6-14 14-7 1 1-7z" fill="${W}"/><path d="M26 12l6 6" stroke="var(--cd)" stroke-width="2"/><circle cx="12" cy="33" r="2.5" fill="${W}"/><circle cx="18" cy="35" r="1.8" fill="${W}" opacity=".8"/>`,
 gratitude:`<circle cx="22" cy="22" r="7" fill="${W}"/><path d="M22 8v4M22 32v4M8 22h4M32 22h4M12 12l3 3M29 29l3 3M32 12l-3 3M15 29l-3 3" stroke="${W}" stroke-width="2.4" stroke-linecap="round"/><path d="M22 25s-3-2-3-4a1.6 1.6 0 0 1 3-1 1.6 1.6 0 0 1 3 1c0 2-3 4-3 4z" fill="var(--cd)"/>`}[id]||'';
 const c=scat(id)[3];return `<svg class="catart" width="${z}" height="${z}" viewBox="0 0 44 44" aria-hidden="true" style="--cd:rgb(${c.split(' ').map(x=>Math.round(x*.55)).join(' ')})"><defs><linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(${c})"/><stop offset="1" stop-color="rgb(${c.split(' ').map(x=>Math.round(x*.72)).join(' ')})"/></linearGradient></defs><rect width="44" height="44" rx="13" fill="url(#${k})"/><rect x="1" y="1" width="42" height="21" rx="12" fill="#fff" opacity=".14"/>${art}</svg>`}
/* the podium for the top three */
function podium(rows){const top=rows.slice(0,3);if(!top.length)return '';const order=[top[1],top[0],top[2]].filter(Boolean),med={1:['#FDE68A','#F59E0B'],2:['#E5E7EB','#9CA3AF'],3:['#FED7AA','#C2410C']};
 return `<div class="pod">${order.map(r=>{const c=scat(r.category);return `<div class="pod-c r${r.rank}${r.you?' you':''}"><div class="pod-av" style="--m1:${med[r.rank][0]};--m2:${med[r.rank][1]}">${r.rank===1?`<i class="pod-crown">${spark('proud',40)}</i>`:''}<span>${esc((r.username||'?')[0].toUpperCase())}</span><em>${r.rank}</em></div>
  <b class="pod-n">@${esc(r.username)}</b><span class="pod-d">${r.count} days</span><span class="pod-cat" style="--c:${c[3]}">${ic(c[2],11)} ${c[1]}</span><div class="pod-step"></div></div>`}).join('')}</div>`}
streaksPage=(old=>function(){let h=old();const D=stData(),B=stBoard();
 /* header and the start card */
 h=h.replace(/Show up every day\. Watch your network grow\./,'Show up a little every day. Sparky gets brighter, your badges stack up, and friends can cheer you on.');
 h=h.replace(/<h3>Start a streak<\/h3>(<p class="small stsub">[^<]*<\/p>)?/,'<h3>Pick your next streak</h3><p class="small stnew-s">Small and daily beats big and rare. Choose a category, then one tiny thing.</p>');
 h=h.replace(/(<button type="button" role="radio" aria-checked="(?:true|false)" class="(on)?" data-a="stpick" data-v="(\w+)" style="--c:[^"]*">)[\s\S]*?<\/button>/g,(m,open,on,id)=>`${open}${catArt(id,44)}<span class="ct-n">${(CAT_FUN[id]||[scat(id)[1]])[0]}</span><span class="ct-s">${(CAT_FUN[id]||['',''])[1]}</span></button>`);
 h=h.replace(/(<form data-form="stnew" class="stform">[\s\S]*?)<button class="btn">[\s\S]*?Start<\/button>/,`$1<button class="sx2-btn st-go">${STAR_I} Start my streak</button>`);
 /* the leaderboard: a podium, then the rest */
 if(B&&B.board&&B.board.length){const rest=B.board.slice(3);h=h.replace(/<ol class="stlist">[\s\S]*?<\/ol>/,m=>podium(B.board)+(rest.length?m.replace(/<li[\s\S]*?<\/li>/g,(li,i)=>/<span class="rk[^"]*">([123])<\/span>/.test(li)?'':li):''))}
 /* each streak card shows its week */
 for(const s of (D?.streaks||[])){h=h.replace(new RegExp(`(data-sid="${s.id}">[\\s\\S]*?<\\/p>)`),`$1${sxWeek(s,{label:true}).replace('class="sx-week"','class="sx-week sm"')}`)}
 return h})(streaksPage);

/* ---------- 3. Orion Plus: price first, then the two Orions actually working together ---------- */
function teamDemo(task='Plan a weekend trip to Sedona',live=true){const p=teamPlan(task);
 return `<div class="tdemo${live?' play':''}" aria-label="Example: both Orions working on one request">
  <div class="td-ask"><span class="td-you">You</span><p>"${esc(task)}"</p></div>
  <div class="td-split" aria-hidden="true"><i></i><span>${ic('users',13)} Orion splits the work</span><i></i></div>
  <div class="td-lanes">${p.lanes.map((L,li)=>`<div class="td-lane l${li}"><div class="td-lh">${li?brandMark2(26):brandMark(26)}<div><b>${L.who}</b><span>${L.role}</span></div></div>
   <ol>${L.steps.map((s,i)=>`<li style="--d:${(i*700+li*350)}ms"><i class="td-st"></i><div><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div></li>`).join('')}</ol></div>`).join('')}</div>
  <div class="td-merge" style="--d:2600ms"><div class="td-mh">${ic('check',15)} <b>One plan, ready to use</b></div><ul>${p.merged.slice(0,3).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p>${ic('shield',13)} ${esc(p.check)}</p></div>
 </div>`}
plusSec=function(){return `<section class="band lplus" id="second"><div class="wrap">
 <div class="lhd" data-rv><span class="eyebrow">Orion Plus</span><h2>Two Orions. Twice the progress.</h2><p class="sub">Add a second Orion with its own role and conversations. Give them one request and they split it: one plans, the other researches and drafts, then they check each other's work.</p></div>
 <div class="pl-buy pl-top" data-rv><div class="pl-pair">${plusPair(104,'Orion','Orion 2','Plans and organizes','Researches and drafts')}</div>
  <div class="pl-price"><span class="pl-tag">Working together</span><b>$9.99</b><span>per month · about 33¢ a day</span><ul><li>${ic('check',14)} Your second Orion, with its own role</li><li>${ic('check',14)} Team up on any request</li><li>${ic('check',14)} Reviews before you act</li><li>${ic('check',14)} Cancel anytime</li></ul>
  <a class="btn lg" href="#join">Start free, add Plus anytime ${ic('arrow',16)}</a><p class="small">Your first Orion is free forever.</p></div></div>
 <div class="pl-ex" data-rv><div class="pl-exh"><span class="eyebrow">How they work together</span><h3>One request. Two Orions. One finished plan.</h3></div>${teamDemo()}</div>
 <div class="pl-grid" data-rv>
  ${[['swap','Work in parallel','One Orion handles today while the other researches, plans or drafts. Two jobs move at once.'],
     ['flag','Split big goals','Hand over a goal and the two Orions divide the steps, then bring the results back together.'],
     ['check','A second opinion','Orion 2 reviews important answers and plans before you act on them.'],
     ['layers','Life and work, apart','Give each Orion its own role and instructions, like home and business.']].map(([i,t,d])=>`<div class="pl-card">${ic(i,18)}<b>${t}</b><p>${d}</p></div>`).join('')}
 </div>
</div></section>`};
/* the app's Orion Plus page shows the same example under the offer */
second=(old=>function(){let h=old();if(/class="card plushero"/.test(h)&&!/class="tdemo/.test(h))h=h.replace(/(<div class="card plusprev">)/,`<div class="card pl-ex-app"><h3>How they work together</h3><p class="small" style="margin:-4px 0 14px">Ask for anything with "Team up". Here's what happens.</p>${teamDemo('Launch my side business',true)}</div>$1`);return h.replace(/'Your second Orion'|Your second Orion<\/b>/g,m=>m.replace('Your second Orion','Orion 2'))})(second);
/* the demo plays when it scrolls into view, once */
new MutationObserver(()=>{document.querySelectorAll('.tdemo:not([data-io])').forEach(el=>{el.dataset.io=1;el.classList.remove('play');if(!('IntersectionObserver' in window)||NXC.rm){el.classList.add('play','done');return}
 const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){el.classList.add('play');io.disconnect()}},{threshold:.35});io.observe(el)})}).observe(document.getElementById('root'),{childList:true,subtree:true});
render();
