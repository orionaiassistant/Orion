/* ui55: Today's focus, upgraded.
   - A calm header: progress ring, "2 of 3 done", time left and a realistic "done by" time.
   - Rows: tap the circle to tick; each open row has Focus (start a timer on it), Later (move to the end) and Remove.
   - Add your own item right in the card.
   - Focus timer: pick 15, 25 or 50 minutes, pause and resume, with a progress bar. Minutes focused are counted.
   - When everything's done: a small celebration with what you got through, and "Plan tomorrow". */
(()=>{
const isFocus=p=>/today'?s focus/i.test(p.title||'');
const clean=t=>String(t).replace(/\s*\((?:\w{3}, )?\w{3} \d[^)]*\)\s*$/,'');
const doneBy=m=>{const d=new Date(Date.now()+m*60e3);return d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
const tmr=p=>{const t=p.data.timer;if(!t)return null;if(t.paused)return t;return t.end>Date.now()?t:null};
const old=REG.check.render;let FX_JUST=null;
ACT.chk=(o=>function(b){FX_JUST=b.dataset.pid+':'+b.dataset.i;setTimeout(()=>{FX_JUST=null},900);return o.apply(this,arguments)})(ACT.chk);
REG.check.render=function(a,p){
 if(!isFocus(p))return old.apply(this,arguments);
 const it=p.data.items||[],n=it.length,d=it.filter(x=>x.done).length,nx=it.findIndex(x=>!x.done),all=n&&d===n;
 const left=it.filter(x=>!x.done).reduce((s,x)=>s+tfMin(x.t),0),t=tmr(p),fm=Math.round(p.data.focused||0);
 const head=`<div class="fx-head"><div class="fx-ring">${tfRing(d,n,58)}</div><div class="fx-ht">
  <b>${all?'All done. Nice work.':d?`${d} of ${n} done`:`${n} thing${n===1?'':'s'} for today`}</b>
  <span>${all?`You finished everything${fm?` · ${tfFmt(fm)} focused`:''}`:`About ${tfFmt(left)} left · ${new Date(Date.now()+left*60e3).getDate()===new Date().getDate()?`done by ${doneBy(left)}`:'a full day'}`}</span></div></div>`;
 const rows=it.map((x,i)=>{const s=x.mine?['you','You added','plus']:tfSrc(x.t),on=t&&t.i===i,nextUp=i===nx;
  return `<li class="fx-i${FX_JUST===p.id+':'+i?' just':''}${x.done?' done':''}${nextUp?' next':''}${on?' on':''}">
   <button class="fx-box" data-a="chk" data-pid="${p.id}" data-i="${i}" aria-label="${x.done?'Mark not done':'Mark done'}: ${esc(clean(x.t))}" aria-pressed="${!!x.done}">${ic('check',14)}</button>
   <div class="fx-tx"><span class="fx-t">${esc(clean(x.t))}</span>
    <span class="fx-meta"><em class="fx-src ${s[0]}">${s[1]}</em><em>~${tfFmt(tfMin(x.t))}</em>${nextUp&&!on?'<em class="fx-nx">Next up</em>':''}${on?'<em class="fx-nx live">Focusing</em>':''}</span></div>
   ${x.done?`<button class="fx-ib" data-a="fxdel" data-pid="${p.id}" data-i="${i}" aria-label="Remove">${ic('x',14)}</button>`:`<div class="fx-acts">
    ${on?'':`<button class="fx-go" data-a="fxgo" data-pid="${p.id}" data-i="${i}">${ic('play',12)} Focus</button>`}
    <button class="fx-ib" data-a="fxlater" data-pid="${p.id}" data-i="${i}" aria-label="Do later" title="Do later">${ic('down',14)}</button>
    <button class="fx-ib" data-a="fxdel" data-pid="${p.id}" data-i="${i}" aria-label="Remove" title="Remove">${ic('x',14)}</button></div>`}
  </li>`}).join('');
 const add=`<div class="fx-add">${ic('plus',16)}<input class="fx-in" data-pid="${p.id}" placeholder="Add something for today" maxlength="120" enterkeyhint="done"><button class="fx-addb" data-a="fxadd" data-pid="${p.id}">Add</button></div>`;
 let foot='';
 if(all)foot=`<div class="fx-done"><div class="fx-cele">${ic('check',22)}</div><div><b>${n} finished today</b><span>${fm?`${tfFmt(fm)} of focus · `:''}Want a head start on tomorrow?</span></div><button class="btn sm" data-a="sug" data-t="Help me plan tomorrow">Plan tomorrow</button></div>`;
 else if(t){const tot=t.len||25*60e3,rem=t.paused?t.rem:t.end-Date.now(),pc=Math.max(0,Math.min(100,100-rem/tot*100));
  foot=`<div class="fx-timer${t.paused?' paused':''}" data-end="${t.paused?'':t.end}" data-len="${tot}" data-pid="${p.id}">
   <div class="fx-tt"><span>${t.paused?'Paused ·':'Focusing on'} <b>${esc(clean(it[t.i]?.t||'').slice(0,46))}</b></span><strong class="fx-clock">${fmtMs(rem)}</strong></div>
   <div class="fx-bar"><i style="width:${pc.toFixed(1)}%"></i></div>
   <div class="fx-tb"><button class="fx-tbb" data-a="${t.paused?'fxresume':'fxpause'}" data-pid="${p.id}">${ic(t.paused?'play':'pause',13)} ${t.paused?'Resume':'Pause'}</button><button class="fx-tbb" data-a="fxfinish" data-pid="${p.id}">${ic('check',13)} Finished it</button><button class="fx-tbb" data-a="tfstop" data-pid="${p.id}">Stop</button></div></div>`}
 else if(nx>=0)foot=`<div class="fx-start"><span>Focus on the next item for</span><div class="fx-len">${[15,25,50].map(m=>`<button data-a="fxgo" data-pid="${p.id}" data-i="${nx}" data-m="${m}"${m===25?' class="on"':''}>${m} min</button>`).join('')}</div></div>`;
 return `<div class="fx${all?' alldone':''}">${head}<ol class="fx-list">${rows}</ol>${all?'':add}${foot}</div>`};
function fmtMs(ms){const s=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
const P=b=>getP(A(),b.dataset.pid);
function credit(p){const t=p.data.timer;if(!t)return;const used=(t.len||25*60e3)-(t.paused?t.rem:Math.max(0,t.end-Date.now()));p.data.focused=(p.data.focused||0)+Math.max(0,used)/60e3}
let FX_T=null;
function tick(){clearInterval(FX_T);FX_T=setInterval(()=>{const els=document.querySelectorAll('.fx-timer[data-end]:not([data-end=""])');if(!els.length){clearInterval(FX_T);return}
 els.forEach(e=>{const ms=+e.dataset.end-Date.now(),len=+e.dataset.len;if(ms<=0){const p=getP(A(),e.dataset.pid);if(p&&p.data.timer){credit(p);p.data.timer=null;save()}try{chime('done')}catch(x){}toast('Focus session done. Tick it off if you finished.');rerender();return}
  e.querySelector('.fx-clock').textContent=fmtMs(ms);e.querySelector('.fx-bar i').style.width=(100-ms/len*100).toFixed(1)+'%'})},500)}
function addItem(pid){const inp=document.querySelector(`.fx-in[data-pid="${pid}"]`),v=(inp&&inp.value||'').trim();if(!v){inp&&inp.focus();return}
 const p=getP(A(),pid);if(!p)return;p.data.items=p.data.items||[];const firstDone=p.data.items.findIndex(x=>x.done);const item={t:v,done:false,mine:true};
 if(firstDone<0)p.data.items.push(item);else p.data.items.splice(firstDone,0,item);
 if(p.data.timer&&firstDone>=0&&p.data.timer.i>=firstDone)p.data.timer.i++;
 save();rerender();setTimeout(()=>document.querySelector(`.fx-in[data-pid="${pid}"]`)?.focus(),30)}
Object.assign(ACT,{
 fxgo:b=>{const p=P(b);if(!p)return;if(p.data.timer)credit(p);const m=+b.dataset.m||25,i=+b.dataset.i;p.data.timer={i,end:Date.now()+m*60e3,len:m*60e3};save();rerender();tick();toast(`Focus started: ${m} minutes.`)},
 fxpause:b=>{const p=P(b),t=p&&p.data.timer;if(!t||t.paused)return;t.rem=Math.max(0,t.end-Date.now());t.paused=true;save();rerender()},
 fxresume:b=>{const p=P(b),t=p&&p.data.timer;if(!t||!t.paused)return;t.end=Date.now()+t.rem;t.paused=false;delete t.rem;save();rerender();tick()},
 fxfinish:b=>{const p=P(b),t=p&&p.data.timer;if(!t)return;credit(p);const x=p.data.items[t.i];if(x)x.done=true;p.data.timer=null;save();try{chime('done')}catch(e){}rerender()},
 tfstop:b=>{const p=P(b);if(p){credit(p);p.data.timer=null;save();rerender()}},
 fxlater:b=>{const p=P(b);if(!p)return;const i=+b.dataset.i,its=p.data.items,[x]=its.splice(i,1);const firstDone=its.findIndex(y=>y.done);if(firstDone<0)its.push(x);else its.splice(firstDone,0,x);
  if(p.data.timer){const ti=p.data.timer.i;if(ti===i)p.data.timer.i=its.indexOf(x);else if(ti>i&&ti<=its.indexOf(x))p.data.timer.i--}save();rerender()},
 fxdel:b=>{const p=P(b);if(!p)return;const i=+b.dataset.i,[x]=p.data.items.splice(i,1);if(p.data.timer){if(p.data.timer.i===i)p.data.timer=null;else if(p.data.timer.i>i)p.data.timer.i--}save();rerender();
  toastUndo(`Removed “${clean(x.t).slice(0,30)}”`,()=>{p.data.items.splice(i,0,x);save();rerender()})},
 fxadd:b=>addItem(b.dataset.pid)});
function toastUndo(msg,undo){const el=document.getElementById('toast');if(!el){toast(msg);return}toast(msg);setTimeout(()=>{if(!el.textContent.startsWith(msg.slice(0,10)))return;const u=document.createElement('button');u.className='fx-undo';u.textContent='Undo';u.onclick=()=>{undo();el.classList.remove('on')};el.appendChild(u)},20)}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('fx-in')){e.preventDefault();addItem(e.target.dataset.pid)}},true);
render=(o=>function(){const r=o.apply(this,arguments);if(document.querySelector('.fx-timer[data-end]:not([data-end=""])'))tick();return r})(render);
render();
})();
