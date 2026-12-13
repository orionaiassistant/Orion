/* ui93: Streaks feel alive and social.
   - Friends on your streak, right under your sky: cheer them when they've checked in (👏 🔥 ⭐ ❤️ 💪), nudge them when they haven't.
   - Cheers you get pop up on your panel.
   - After checking in: "How did it go?" with a mood and a short private note. Your recent notes stay with the streak.
   - A shooting star crosses the sky now and then. */
(()=>{
const KINDS=[['clap','👏'],['fire','🔥'],['star','⭐'],['heart','❤️'],['muscle','💪']];
const EMO=Object.fromEntries(KINDS);
const MOODS=[['great','😄','Great'],['good','🙂','Good'],['okay','😐','Okay'],['tough','😮‍💨','Tough']];
const LNK='orion.streak.notes';
const lnotes=()=>{try{return JSON.parse(localStorage.getItem(LNK)||'{}')}catch(e){return {}}};
const raw=id=>((typeof STK!=='undefined'&&STK.data&&STK.data.streaks)||[]).find(s=>s.id===id)||null;
async function post(path,body){const r=await fetch(path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Orion':'1'},body:JSON.stringify(body||{})});let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.error||'Something went wrong.');return j}
function current(){const D=typeof stData==='function'?stData():null;const ss=(D&&D.streaks)||[];const pick=document.querySelector('.cp-pick button.on');const i=pick?+pick.dataset.cpsel:0;return ss[i]||ss[0]||null}
function friendsHTML(s){const r=raw(s.id);const mem=(r&&r.members||[]).filter(m=>m.status==='active');
 if(!ONLINE())return `<div class="zf"><div class="zf-h"><b>Friends on this streak</b></div><p class="zf-empty">Invite friends when you start a streak and you'll see each other here, cheer each other on and keep each other going.</p></div>`;
 if(!mem.length)return `<div class="zf"><div class="zf-h"><b>Friends on this streak</b></div><p class="zf-empty">It's just you for now. Streaks are easier together. Invite a friend from <b>My streaks</b>.</p></div>`;
 return `<div class="zf"><div class="zf-h"><b>Friends on this streak</b><span>${mem.filter(m=>m.checkedToday).length} of ${mem.length} checked in today</span></div>${mem.map(m=>{const c=['#5B8CFF','#FF8A4C','#34C38F','#9B6BFF','#FF6B8A','#F5A524'][[...m.username].reduce((a,ch)=>a+ch.charCodeAt(0),0)%6];
  return `<div class="zf-r"><span class="zf-av" style="--c:${c}">${esc(m.username[0]||'?').toUpperCase()}${m.checkedToday?'<i class="zf-ok"></i>':''}</span><div class="zf-n"><b>@${esc(m.username)}</b><span>${m.count||0} day${m.count===1?'':'s'}${m.checkedToday?' · checked in today':' · not yet today'}</span></div>
  ${m.checkedToday?(m.cheered?`<span class="zf-sent">${EMO[m.cheered]||'👏'} Cheered</span>`:`<div class="zf-cheer">${KINDS.map(([k,e])=>`<button data-a="sfcheer" data-id="${esc(s.id)}" data-u="${esc(m.username)}" data-k="${k}" aria-label="Send ${k}">${e}</button>`).join('')}</div>`):(m.nudged?'<span class="zf-sent">👋 Nudged</span>':`<button class="zf-nudge" data-a="sfnudge" data-id="${esc(s.id)}" data-u="${esc(m.username)}">👋 Nudge</button>`)}</div>`}).join('')}</div>`}
function reflectHTML(s){if(!s.checkedToday)return '';const r=raw(s.id);const day=typeof localDay==='function'?localDay():'';
 const mine=ONLINE()?((r&&r.notes)||[]):((lnotes()[s.id])||[]);const today=mine.find(n=>n.day===day);
 if(today)return `<div class="zr done"><span class="zr-m">${(MOODS.find(m=>m[0]===today.mood)||[])[1]||'📝'}</span><div><b>Today's note</b><span>${esc(today.note||'You checked in. That counts.')}</span></div></div>${notesHTML(mine.filter(n=>n.day!==day))}`;
 return `<div class="zr"><b>How did it go today?</b><div class="zr-moods">${MOODS.map(([k,e,l])=>`<button data-a="srmood" data-k="${k}"><span>${e}</span>${l}</button>`).join('')}</div><div class="zr-row"><input id="srnote" maxlength="140" placeholder="Add a private note (optional)"><button class="btn sm" data-a="srsave" data-id="${esc(s.id)}">Save</button></div></div>${notesHTML(mine)}`}
function notesHTML(list){if(!list.length)return '';return `<div class="zn"><b>Your recent notes</b>${list.slice(0,4).map(n=>`<div class="zn-r"><span>${(MOODS.find(m=>m[0]===n.mood)||[])[1]||'📝'}</span><em>${new Date(n.day+'T12:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</em><p>${esc(n.note||'')}</p></div>`).join('')}</div>`}
function cheersPop(s){const r=raw(s.id);const cs=(r&&r.cheers)||[];if(!cs.length)return '';const key='orion.cheers.seen.'+s.id+'.'+(typeof localDay==='function'?localDay():'');let seen=0;try{seen=+localStorage.getItem(key)||0}catch(e){}
 const fresh=cs.length>seen;return `<div class="zc${fresh?' fresh':''}" data-k="${key}" data-n="${cs.length}">${cs.slice(0,4).map(c=>`<span class="zc-b">${EMO[c.kind]||'👏'}</span>`).join('')}<span class="zc-t"><b>${cs.slice(0,2).map(c=>'@'+esc(c.from)).join(' and ')}${cs.length>2?` +${cs.length-2}`:''}</b> cheered you on</span></div>`}
let mood=null;
function mount(){if(routeOf()!=='streaks')return;const cp=document.querySelector('.cp');if(!cp)return;const s=current();if(!s)return;
 const h=cheersPop(s)+'<div class="cp-social">'+reflectHTML(s)+friendsHTML(s)+'</div>';
 let el=cp.querySelector('.cp-live');if(el&&el.dataset.h===h)return;
 if(!el){el=document.createElement('div');el.className='cp-live';const sky=cp.querySelector('.cp-sky');(sky||cp.lastElementChild).after(el)}
 el.dataset.h=h;el.innerHTML=h;const sc=el.querySelector('.zc.fresh');if(sc)setTimeout(()=>{try{localStorage.setItem(sc.dataset.k,sc.dataset.n)}catch(e){}},2500);
 if(!cp.querySelector('.cp-shoot')){const st=document.createElement('i');st.className='cp-shoot';cp.prepend(st)}}
Object.assign(ACT,{
 sfcheer:async b=>{b.closest('.zf-cheer')?.classList.add('busy');try{await post(`/api/streaks/${b.dataset.id}/cheer`,{username:b.dataset.u,kind:b.dataset.k});const m=(raw(b.dataset.id)?.members||[]).find(x=>x.username===b.dataset.u);if(m)m.cheered=b.dataset.k;burst(b,EMO[b.dataset.k]);toast(`Sent ${EMO[b.dataset.k]} to @${b.dataset.u}`);setTimeout(mount,500)}catch(e){toast(e.message);b.closest('.zf-cheer')?.classList.remove('busy')}},
 sfnudge:async b=>{try{await post(`/api/streaks/${b.dataset.id}/nudge`,{username:b.dataset.u});const m=(raw(b.dataset.id)?.members||[]).find(x=>x.username===b.dataset.u);if(m)m.nudged=true;toast(`Nudged @${b.dataset.u}. They'll see it when they open Orion.`);mount()}catch(e){toast(e.message)}},
 srmood:b=>{mood=b.dataset.k;b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))},
 srsave:async b=>{const note=($('#srnote')?.value||'').trim();if(!mood&&!note){toast('Pick how it went, or write a note.');return}const day=localDay();
  try{if(ONLINE()){await post(`/api/streaks/${b.dataset.id}/note`,{note,mood});const r=raw(b.dataset.id);if(r){r.notes=[{day,note,mood},...(r.notes||[]).filter(n=>n.day!==day)]}}
   else{const all=lnotes();all[b.dataset.id]=[{day,note,mood},...((all[b.dataset.id]||[]).filter(n=>n.day!==day))].slice(0,30);localStorage.setItem(LNK,JSON.stringify(all))}
   mood=null;toast('Saved to your streak');mount()}catch(e){toast(e.message)}}
});
function burst(el,e){const r=el.getBoundingClientRect();for(let i=0;i<7;i++){const s=document.createElement('span');s.className='zf-burst';s.textContent=e;s.style.left=(r.left+r.width/2)+'px';s.style.top=(r.top+r.height/2)+'px';s.style.setProperty('--dx',(Math.random()*120-60)+'px');s.style.setProperty('--dy',(-40-Math.random()*80)+'px');document.body.appendChild(s);setTimeout(()=>s.remove(),900)}}
render=(o=>function(){const r=o.apply(this,arguments);try{mount()}catch(e){}return r})(render);
new MutationObserver(()=>{try{if(routeOf()==='streaks'&&document.querySelector('.cp')&&!document.querySelector('.cp-live'))mount()}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('click',e=>{if(e.target.closest('[data-cpsel]'))setTimeout(mount,30)});
})();
