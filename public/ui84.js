/* ui84: Briefings, rebuilt for phones.
   - Each briefing: one tidy card with a summary line and an on/off switch.
   - Time is a slider (no pop-up picker). Days and channels are tap chips.
   - Taps update in place: no re-render, so the page never jumps. */
(()=>{
const ICONS={Morning:'sun',Afternoon:'clock',Evening:'moon',Weekly:'cal'};
const iconFor=n=>ICONS[(n||'').split(' ')[0]]||'sun';
const toMin=t=>{const [h,m]=(t||'07:30').split(':').map(Number);return h*60+(m||0)};
const toHM=v=>`${String(Math.floor(v/60)).padStart(2,'0')}:${String(v%60).padStart(2,'0')}`;
const nice=v=>{const h=Math.floor(v/60),m=v%60,ap=h<12?'AM':'PM',h12=h%12||12;return `${h12}:${String(m).padStart(2,'0')} ${ap}`};
const daysText=d=>{const s=[...d].sort().join('');if(s==='0123456')return 'Every day';if(s==='12345')return 'Weekdays';if(s==='06')return 'Weekends';if(!d.length)return 'No days';return d.slice().sort().map(i=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]).join(', ')};
const chText=ch=>{const c=[ch.web&&'Chat',ch.email&&'Email'].filter(Boolean);return c.length?c.join(' + '):'Nowhere yet'};
const sum=b=>`${daysText(b.days)} · ${nice(toMin(b.time))} · ${chText(b.ch)}`;
const SUGG=['My classes and due dates','Markets and my budget','Tech news','Workouts and sleep','Local weather'];
let loaded=false;
async function loadTopics(){if(loaded||!ONLINE())return;loaded=true;try{const r=await fetch('/api/me',{credentials:'same-origin'}).then(r=>r.json());const t=r?.prefs?.briefTopics;if(t&&A()&&A().briefTopics!==t){A().briefTopics=t;save();const el=$('#btopics');if(el&&!el.value)el.value=t}}catch(e){}}
function card(b){const v=toMin(b.time);
 return `<div class="bf${b.on?' on':''}" data-bid="${b.id}">
 <div class="bf-h"><span class="bf-i">${ic(iconFor(b.name),18)}</span><div class="bf-t"><b>${esc(b.name)}</b><span class="bf-s">${b.on?esc(sum(b)):'Off'}</span></div>${sw(b.on,'bfon',`data-id="${b.id}" aria-label="${esc(b.name)} on or off"`)}</div>
 <div class="bf-body">
  <div class="bf-time"><div class="bf-tl"><span>Time</span><b class="bf-tv">${nice(v)}</b></div>
   <input class="bf-range" type="range" min="0" max="1435" step="5" value="${v}" data-id="${b.id}" aria-label="${esc(b.name)} time" style="--p:${(v/1435*100).toFixed(1)}%">
   <div class="bf-ticks"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>11 PM</span></div></div>
  <div class="bf-row"><span class="bf-lab">Days</span><div class="bf-days">${DL.map((l,i)=>`<button type="button" class="${b.days.includes(i)?'on':''}" data-a="bfday" data-id="${b.id}" data-d="${i}" aria-pressed="${b.days.includes(i)}" aria-label="${DOW[i]}">${l}</button>`).join('')}</div></div>
  <div class="bf-row"><span class="bf-lab">Send to</span><div class="bf-ch">${[['web','Chat','chat'],['email','Email','mail']].map(([c,l,i])=>`<button type="button" class="${b.ch[c]?'on':''}" data-a="bfch" data-id="${b.id}" data-c="${c}" aria-pressed="${!!b.ch[c]}">${ic(i,15)}${l}</button>`).join('')}</div></div>
 </div></div>`}
briefings=function(){const a=A(),t=a.briefTopics||'';setTimeout(loadTopics,0);
 return PH('Daily briefings','Short updates on what matters to you, at the times you pick.')+`<div class="bfw">
 <div class="card bt-card"><div class="bt-h"><span class="bt-i">${ic('sparkle',18)}</span><div><h3>What should briefings cover?</h3><p class="small">Write it like you'd tell a friend. Orion uses this in every briefing and when you ask for one in chat.</p></div></div>
 <textarea id="btopics" maxlength="300" rows="3" placeholder="e.g. My classes and due dates, the weather, and one headline about tech.">${esc(t)}</textarea>
 <div class="bt-sugg">${SUGG.map(s=>`<button type="button" class="chip" data-a="btsug" data-v="${esc(s)}">+ ${s}</button>`).join('')}</div>
 <button class="btn bt-save" data-a="btsave">Save topics</button></div>
 <div class="bf-list">${a.briefings.map(card).join('')}</div>
 <p class="small bf-note">${ic('info',13)} Briefings show up in Chat${ONLINE()?' and, if you turn it on, in your email':''}. Change anything here or just ask Orion.</p></div>`};
const find=id=>A().briefings.find(q=>q.id===id);
const refresh=(b)=>{const c=document.querySelector(`.bf[data-bid="${b.id}"]`);if(!c)return;c.classList.toggle('on',!!b.on);const s=c.querySelector('.bf-s');if(s)s.textContent=b.on?sum(b):'Off'};
Object.assign(ACT,{
 bfon:el=>{const b=find(el.dataset.id);if(!b)return;b.on=!b.on;save();el.classList.toggle('on',b.on);el.setAttribute('aria-checked',b.on);refresh(b)},
 bfday:el=>{const b=find(el.dataset.id),d=+el.dataset.d;if(!b)return;b.days=b.days.includes(d)?b.days.filter(y=>y!==d):[...b.days,d].sort();save();const on=b.days.includes(d);el.classList.toggle('on',on);el.setAttribute('aria-pressed',on);refresh(b)},
 bfch:el=>{const b=find(el.dataset.id),c=el.dataset.c;if(!b)return;b.ch[c]=!b.ch[c];save();el.classList.toggle('on',!!b.ch[c]);el.setAttribute('aria-pressed',!!b.ch[c]);refresh(b)}});
// slider: live label while dragging, save when released
document.addEventListener('input',e=>{const r=e.target.closest?.('.bf-range');if(!r)return;const v=+r.value,c=r.closest('.bf');r.style.setProperty('--p',(v/1435*100).toFixed(1)+'%');const tv=c?.querySelector('.bf-tv');if(tv)tv.textContent=nice(v);const b=find(r.dataset.id);if(b){b.time=toHM(v);refresh(b)}},true);
document.addEventListener('change',e=>{const r=e.target.closest?.('.bf-range');if(!r)return;const b=find(r.dataset.id);if(b){b.time=toHM(+r.value);save();try{logA(A(),`${b.name} → ${nice(+r.value)}`)}catch(x){}}},true);
// keep ui80's save from re-rendering (which scrolled the page): update in place
const oSave=ACT.btsave;ACT.btsave=async b=>{const keep=render;let skipped=false;render=function(){skipped=true};try{await oSave(b)}finally{render=keep}};
try{render()}catch(e){}
})();
