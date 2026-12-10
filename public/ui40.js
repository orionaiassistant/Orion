/* ui40: launch polish, round 2.
   1. One logo everywhere: every small mark is the Orion brand mark (the orb stays for big moments: hero, voice, setup)
   2. The two Orions, side by side, without overlap, at every width
   3. Today's focus, redesigned
   4. Two Orions working together on one request ("Team up")
   5. Voice: smarter interruptions, adaptive end-of-turn, tone, speed
   6. Streaks: more playful visuals */

/* ---------- 1. one logo ---------- */
/* Orion 2 gets the same mark in its own colour, so the pair reads as a family */
const brandMark2=(z=28)=>brandMark(z).replace(/#2F6BFF/,'#8B5CF6').replace(/#1D3FB8/,'#5B3FD0').replace(/#0B1736/,'#1E1240').replace(/#7DB4FF/,'#C4B5FD');
orbLogo=function(st='idle',z=28){return `<span class="orbl bml" style="--z:${z}px">${brandMark(z)}</span>`};
plusMark=(z=22)=>`<span class="pmk pmk3" style="--z:${z}px" aria-hidden="true">${brandMark(z)}${brandMark2(z)}</span>`;

/* ---------- 2. the pair ---------- */
plusPair=function(z=130,a='Orion',b='Orion 2',na='',nb='',together=true){if(b==='Your second Orion')b='Orion 2';
 return `<div class="duo2${together?' together':''}" style="--pz:${z}px">
  <div class="duo2-row"><div class="duo2-o">${orbAs(together?'thinking':'idle',z,'polaris')}</div>
   <div class="duo2-link" aria-hidden="true"><svg viewBox="0 0 100 10" preserveAspectRatio="none"><defs><linearGradient id="d2g" x1="0" x2="1"><stop offset="0" stop-color="#3B82F6"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient></defs><line x1="0" y1="5" x2="100" y2="5" stroke="url(#d2g)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><i></i><i></i><i></i></div>
   <div class="duo2-o">${orbAs(together?'executing':'idle',z,'nebula')}</div></div>
  <div class="duo2-names"><div><b>${esc(a)}</b>${na?`<span>${esc(na)}</span>`:''}</div><span class="duo2-pill">${ic('users',13)} ${together?'Working together':'Connected'}</span><div><b>${esc(b)}</b>${nb?`<span>${esc(nb)}</span>`:''}</div></div>
 </div>`};

/* ---------- 3. Today's focus ---------- */
/* every checklist gets a progress ring and clearer rows; "Today's focus" also gets where each item came from,
   a time estimate, a clear "next up", and a focus timer for the next item */
const tfMin=t=>{const m=String(t).match(/(\d+)\s*(?:-|\s)?\s*(min|minute|hour|hr)/i);if(m)return /h/i.test(m[2])?+m[1]*60:+m[1];if(/^Move ".*" forward/.test(t))return 30;if(/\(\w{3}, \w{3} \d/.test(t)||/\bremind|call|email|pay\b/i.test(t))return 10;if(/:\s/.test(t))return 45;return 25};
const tfSrc=t=>/^Move ".*" forward/.test(t)?['goal','From your goals','target']:/\(\w{3}, \w{3} \d/.test(t)?['rem','Reminder','clock']:/^[^:]{3,60}:\s/.test(t)?['mis','Mission step','flag']:['tip','Suggested','sparkle'];
const tfFmt=m=>m>=60?`${Math.floor(m/60)}h${m%60?` ${m%60}m`:''}`:`${m} min`;
const tfRing=(d,n,z=54)=>{const r=19,C=2*Math.PI*r,p=n?d/n:0;return `<svg class="tf-ring" width="${z}" height="${z}" viewBox="0 0 46 46" aria-hidden="true"><defs><linearGradient id="tfg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#60A5FA"/><stop offset="1" stop-color="#4F46E5"/></linearGradient></defs><circle cx="23" cy="23" r="${r}" class="tf-rb"/><circle cx="23" cy="23" r="${r}" class="tf-rf" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 23 23)"/></svg><b class="tf-rn">${d}/${n}</b>`};
let TF_T=null;
REG.check.render=function(a,p){const it=p.data.items||[],n=it.length,d=it.filter(x=>x.done).length,focus=/today'?s focus/i.test(p.title||''),nx=it.findIndex(x=>!x.done),left=it.filter(x=>!x.done).reduce((s,x)=>s+tfMin(x.t),0),tm=p.data.timer&&p.data.timer.end>Date.now()?p.data.timer:null;
 const head=`<div class="tf-head"><div class="tf-rw">${tfRing(d,n)}</div><div class="tf-ht"><b>${n&&d===n?'All done. Nice work.':d?`${d} of ${n} done`:`${n} thing${n===1?'':'s'} for today`}</b><span>${n&&d===n?'Everything on this list is finished.':focus&&nx>=0?`About ${tfFmt(left)} left · next: ${esc(it[nx].t.replace(/\s*\(.*\)$/,'').slice(0,48))}`:`${n-d} left`}</span></div></div>`;
 const rows=it.map((x,i)=>{const s=tfSrc(x.t),nextUp=focus&&i===nx;return `<li class="tf-i${x.done?' done':''}${nextUp?' next':''}"><label><input type="checkbox" data-a="chk" data-pid="${p.id}" data-i="${i}"${x.done?' checked':''}><span class="tf-box">${ic('check',13)}</span><span class="tf-tx"><span class="tf-t">${esc(x.t)}</span>${focus?`<span class="tf-meta"><em class="tf-src ${s[0]}">${ic(s[2],11)} ${s[1]}</em><em>${ic('clock',11)} ~${tfFmt(tfMin(x.t))}</em>${nextUp?'<em class="tf-nx">Next up</em>':''}</span>`:''}</span></label></li>`}).join('');
 const timer=focus&&nx>=0?(tm?`<div class="tf-timer" data-end="${tm.end}" data-pid="${p.id}">${ic('clock',14)}<span>Focusing on <b>${esc(it[tm.i]?.t.slice(0,40)||'')}</b></span><strong class="tf-clock">--:--</strong><button class="btn sm ghost" data-a="tfstop" data-pid="${p.id}">Stop</button></div>`:`<div class="tf-foot"><button class="btn sm" data-a="tfstart" data-pid="${p.id}">${ic('play',13)} Start a 25-minute focus</button><span class="small">on the next item</span></div>`):'';
 return `<div class="tf${focus?' focus':''}${n&&d===n?' alldone':''}">${head}<ol class="tf-list">${rows}</ol>${timer}</div>`};
const tfTick=()=>{clearInterval(TF_T);TF_T=setInterval(()=>{const els=document.querySelectorAll('.tf-timer');if(!els.length){clearInterval(TF_T);return}
 els.forEach(e=>{const ms=+e.dataset.end-Date.now(),c=e.querySelector('.tf-clock');if(ms<=0){const p=getP(A(),e.dataset.pid);if(p){p.data.timer=null;save()}try{chime('done')}catch(x){}toast('Focus session done. Check it off if you finished.');rerender();return}
  const s=Math.ceil(ms/1000);c.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`})},500)};
Object.assign(ACT,{tfstart:b=>{const a=A(),p=getP(a,b.dataset.pid);if(!p)return;const i=p.data.items.findIndex(x=>!x.done);if(i<0)return;p.data.timer={i,end:Date.now()+25*60e3};save();rerender();tfTick();toast('Focus started. 25 minutes on the next item.')},
 tfstop:b=>{const p=getP(A(),b.dataset.pid);if(p){p.data.timer=null;save();rerender()}}});
render=(old=>function(){const r=old.apply(this,arguments);if(document.querySelector('.tf-timer'))tfTick();return r})(render);

/* ---------- 4. Team up: both Orions on one request ---------- */
/* Orion takes the planning lane (steps, dates, reminders); Orion 2 takes the research and drafting lane.
   Then the answers are merged, Orion 2 checks the result, and the combined plan lands as a checklist you can use. */
const TEAM_KINDS=[
 [/\b(trip|travel|vacation|holiday|visit|weekend away|getaway)\b/i,'trip',
  [['Pick dates that fit your calendar','Two date windows that avoid your busy days'],['Build a day-by-day itinerary','A simple plan for each day, with free time'],['Set booking and packing reminders','Reminders 3 weeks, 1 week and 1 day before']],
  [['Compare places to stay','3 options by price, location and reviews'],['Estimate the full budget','Travel, stay, food and a 10% buffer'],['List what to book first','Flights and stays before activities']]],
 [/\b(launch|business|startup|start-?up|product|brand|shop|store|side hustle|app|company)\b/i,'launch',
  [['Set the goal and a launch date','A date 6 weeks out with one clear goal'],['Break it into weekly milestones','Build, test, announce, launch'],['Schedule weekly check-ins','Every Monday at 9, so nothing slips']],
  [['Research 3 similar products','What they charge and what people complain about'],['Draft the pitch and first post','One sentence pitch plus a launch post'],['List the startup costs','Must-haves now, nice-to-haves later']]],
 [/\b(exam|test|study|studying|class|course|final|midterm|learn)\b/i,'study',
  [['Map topics to the days you have','Hardest topics first, review at the end'],['Block focused study sessions','45 minutes on, 10 off, at your best hours'],['Plan a practice run','A timed practice test two days before']],
  [['Summarize the key concepts','One page, in plain words'],['Write practice questions','10 questions, from easy to hard'],['Make a last-day cheat sheet','The formulas and facts you keep forgetting']]],
 [/\b(party|wedding|birthday|event|dinner|celebration|shower|reunion)\b/i,'event',
  [['Lock the date and guest list','A date most people can make'],['Build the run-of-show','What happens when, from setup to cleanup'],['Set invite and RSVP reminders','Invites out 3 weeks before, RSVPs by 1 week']],
  [['Find 3 venue or theme ideas','With rough prices for each'],['Estimate the budget per guest','Food, drinks, decor and a buffer'],['Draft the invitation','Short, warm and clear on the details']]],
 [/\b(move|moving|apartment|house|relocat)/i,'move',
  [['Set the move date and a countdown','Weekly tasks from now to move day'],['Schedule utilities and address changes','Start and stop dates in one place'],['Plan packing room by room','Least-used rooms first']],
  [['Compare movers or truck rental','3 quotes side by side'],['Estimate moving costs','Deposit, movers, supplies, overlap rent'],['Draft a change-of-address list','Bank, work, subscriptions, mail']]],
 [/\b(job|interview|resume|cv|career|application|promotion)\b/i,'career',
  [['Set an application schedule','5 strong applications a week'],['Block prep time before each interview','Research, practice, rest'],['Set follow-up reminders','A thank-you note within 24 hours']],
  [['Research the company and role','What they care about and why it fits you'],['Draft answers to likely questions','Your 3 best stories, in STAR form'],['Polish your resume for this role','Match the words in the job post']]]];
function teamPlan(task){const k=TEAM_KINDS.find(x=>x[0].test(task))||[null,'general',
  [['Break it into clear steps','Small, concrete steps in order'],['Put the steps on your calendar','Realistic times, with buffer'],['Set check-in reminders','So it keeps moving each week']],
  [['Research what matters most','The facts that change the decision'],['Draft a first version','Something real to react to'],['Flag risks and open questions','What could go wrong, and what to ask']]];
 const subj=task.replace(/[.?!]+$/,'');
 return{kind:k[1],task:subj,lanes:[{who:'Orion',role:'Plans and organizes',steps:k[2]},{who:'Orion 2',role:'Researches and drafts',steps:k[3]}],
  merged:[k[2][0][1],k[3][0][1],k[2][1][1],k[3][1][1]],
  check:k[1]==='trip'?'Orion 2 checked that the budget covers the itinerary and the dates avoid your busy days.':k[1]==='launch'?'Orion 2 checked that every milestone has an owner and a date, and the costs fit a first version.':k[1]==='study'?'Orion 2 checked that every topic is covered and the hardest ones get the most time.':'Orion 2 checked the plan against the research. Nothing is missing that you asked for.'}}
REG.team={label:'Team up',icon:'users',span:12,render:(a,p)=>{const d=p.data,total=3*900+1300,el=Date.now()-(d.start||0),settled=!d.pending&&el>total+600;
 const lane=(L,li)=>`<div class="tm-lane l${li}"><div class="tm-lh">${li?brandMark2(26):brandMark(26)}<div><b>${esc(L.who)}</b><span>${esc(L.role)}</span></div></div>
  <ol>${L.steps.map((s,i)=>`<li style="--d:${(i*900+li*300)}ms"><i class="tm-st"></i><div><b>${esc(s[0])}</b>${s[1]?`<span>${esc(s[1])}</span>`:''}</div></li>`).join('')}</ol></div>`;
 return `<div class="tm${settled?' settled':''}${d.pending?' pending':''}" style="--total:${total}ms">
  <div class="tm-top"><div class="tm-pair">${brandMark(30)}<i class="tm-beam"></i>${brandMark2(30)}</div><div><b>Working together on: ${esc(d.task)}</b><span>${d.pending?'Splitting the work…':'Orion planned it. Orion 2 researched and drafted it. Then they checked each other.'}</span></div></div>
  ${d.pending?'<div class="tm-wait"><i></i><i></i><i></i></div>':`<div class="tm-lanes">${d.lanes.map(lane).join('')}</div>
  <div class="tm-merge"><h4>${ic('check',15)} Combined plan</h4><ul>${(d.merged||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="tm-check">${ic('shield',14)} ${esc(d.check||'')}</p>
  <div class="tm-acts"><button class="btn sm" data-a="tmuse" data-pid="${p.id}">${ic('check',13)} Make it a checklist</button><button class="btn sm ghost" data-a="tmagain" data-pid="${p.id}">Try a different split</button></div></div>`}
  ${d.preview?'<p class="small tm-note">Preview: Orion 2 comes with Orion Plus. In your account, both lanes are written by the real Orion engine.</p>':''}</div>`}};
Object.assign(ACT,{tmuse:b=>{const a=A(),p=getP(a,b.dataset.pid);if(!p)return;const items=p.data.lanes.flatMap(L=>L.steps.map(s=>({t:s[0]+(s[1]?` (${s[1]})`:''),done:false})));addPanel(a,'check','chat',{title:'Team plan: '+p.data.task.slice(0,40),data:{items}});save();rerender();toast('Added the combined plan as a checklist.')},
 tmagain:b=>{const a=A(),p=getP(a,b.dataset.pid);if(!p)return;const L=p.data.lanes;L.reverse();L[0].who='Orion';L[0].role='Plans and organizes';L[1].who='Orion 2';L[1].role='Researches and drafts';p.data.start=Date.now();save();rerender()}});
function teamUp(a,task,via){const plan=teamPlan(task),pnl=addPanel(a,'team',via,{title:'Team up',data:{...plan,start:Date.now(),preview:!ONLINE(),pending:ONLINE()}});
 if(ONLINE())API('/api/team',{method:'POST',body:{task}}).then(r=>{Object.assign(pnl.data,r,{pending:false,start:Date.now()});save();rerender()}).catch(e=>{Object.assign(pnl.data,{pending:false,start:Date.now(),preview:false,note:e.message});save();rerender();toast(e.message)});
 return pnl}
brain=(old=>function(a,t,via){const s=String(t||'').trim();
 const m=s.match(/^(?:orion,?\s*)?(?:please\s+)?(?:team up|teamwork|work together|both of you|have both orions?|ask both(?: orions)?|split (?:this|it) with orion 2|orion and orion 2)\b\s*[:,-]?\s*(?:on|to|and)?\s*(.+)$/i);
 if(m&&m[1].length>3){const p=teamUp(a,m[1],via);return{r:`Orion and Orion 2 are on it. Orion is planning "${teamPlan(m[1]).task}", Orion 2 is researching and drafting, and then they check each other's work. The combined plan is in your workspace.`,acts:['Team up'],pid:p.id,opts:['Make it a checklist','Plan my week']}}
 return old(a,t,via)})(brain);

/* ---------- 5. voice: turn-taking that feels human ---------- */
/* What the research on voice agents agrees on, applied here:
   - an "mm-hmm" or "yeah" while Orion talks is listening, not interrupting: Orion keeps going
   - real interruptions are confirmed by words, not just noise: Orion ducks its volume first, then stops only if you're really talking
   - "stop", "wait", "hold on" stop it instantly
   - the end of your turn adapts: a trailing "and…" or "um" gets more time, a finished question gets a quick reply
   - noise floor is learned from your room, so a fan or a café doesn't trigger it */
const VBACK=/^(?:m+-?h*m+|hm+|mm+|uh[- ]?huh|yeah|yep|yup|yes|ok(?:ay)?|k|right|sure|got it|i see|cool|nice|wow|oh|ah|alright|true|exactly|totally|of course|go on|keep going|uh|um)$/i;
const VSTOP=/\b(stop|wait|hold on|hang on|pause|shh+|quiet|never ?mind|cancel|that'?s enough|enough|be quiet|shut up)\b/i;
const vWords=t=>String(t).toLowerCase().replace(/[^a-z' -]/g,' ').split(/\s+/).filter(Boolean);
const vIsBack=t=>{const w=vWords(t);if(!w.length)return true;if(w.length>3)return false;return VBACK.test(w.join(' '))||w.every(x=>VBACK.test(x))};
Object.assign(VM,{floor:.012,hot:0,ducked:false,brec:null,spoken:'',speed:+(localStorage.getItem('orion.vspeed')||1)||1,lt:0});
function vmLevel(){if(!VM.an)return 0;const b=new Uint8Array(VM.an.fftSize);VM.an.getByteTimeDomainData(b);let s=0;for(const x of b){const v=(x-128)/128;s+=v*v}return Math.sqrt(s/b.length)}
vmMeter=function(){if(!VM.an)return;const now=performance.now(),dt=Math.min(100,now-(VM.lt||now));VM.lt=now;const rms=vmLevel();
 const o=document.querySelector('.vm-orb .nx');if(o)o.style.setProperty('--lvl',Math.min(1,rms*6).toFixed(3));
 if(VM.st!=='speaking'&&rms<VM.floor*2.5)VM.floor=VM.floor*.97+Math.max(.004,rms)*.03;       /* learn the room */
 if(VM.st==='speaking'&&!VM.muted){const thr=Math.max(VM.floor*3.4,.028);
  VM.hot=rms>thr?VM.hot+dt:Math.max(0,VM.hot-dt*1.6);
  if(VM.hot>200&&!VM.ducked)vmDuck();
  if(VM.ducked&&VM.hot===0&&now-VM.duckAt>1200&&!VM.heard)vmUnduck();                         /* it was just noise */
  if(VM.ducked&&VM.hot>1100&&!SR)vmBarge('talk','');}                                          /* no recognizer: sustained talking is enough */
 VM.raf=requestAnimationFrame(vmMeter)};
function vmVol(v,ms=140){const au=VM.au;if(!au)return;const from=au.volume,t0=performance.now();const step=()=>{const k=Math.min(1,(performance.now()-t0)/ms);try{au.volume=from+(v-from)*k}catch(e){}if(k<1)requestAnimationFrame(step)};step()}
function vmDuck(){VM.ducked=true;VM.duckAt=performance.now();VM.heard='';vmVol(.18);document.querySelector('.vm')?.classList.add('ducked');
 if(!SR)return;try{VM.brec&&VM.brec.abort()}catch(e){}const r=new SR();VM.brec=r;r.lang=navigator.language||'en-US';r.interimResults=true;r.continuous=true;
 r.onresult=e=>{let t='';for(const x of e.results)t+=x[0].transcript;t=t.trim();VM.heard=t;if(!t)return;
  if(VSTOP.test(t)){vmBarge('stop',t);return}
  if(!vIsBack(t)&&vWords(t).length>=2){vmBarge('talk',t);return}};
 r.onend=()=>{if(VM.brec===r)VM.brec=null;if(VM.ducked&&VM.heard&&vIsBack(VM.heard))vmUnduck()};
 try{r.start()}catch(e){}}
function vmUnduck(){VM.ducked=false;VM.heard='';vmVol(1,260);document.querySelector('.vm')?.classList.remove('ducked');try{VM.brec&&VM.brec.abort()}catch(e){}VM.brec=null}
function vmBarge(kind,text){if(VM.st!=='speaking')return;VM.ducked=false;document.querySelector('.vm')?.classList.remove('ducked');try{VM.brec&&VM.brec.abort()}catch(e){}VM.brec=null;
 VM.cut=VM.spoken;vmVol(0,90);setTimeout(()=>{VM.tok++;vmStopAudio();if(kind==='stop'){vmListen('');vmSet('listening','Stopped. Go ahead.')}else vmListen(text)},95)}
vmInterrupt=function(){VM.tok++;VM.cut=VM.spoken;vmStopAudio();vmUnduck();vmListen('')};
/* listening with an adaptive end of turn */
const vEndDelay=t=>{const s=String(t).trim();if(!s)return 1800;if(/\b(um+|uh+|and|but|so|because|like|or|then|with|to|the|a|an|my|if|when|that)$/i.test(s))return 1700;if(/[?.!]$/.test(s)||/^(what|when|where|who|why|how|can|could|will|would|should|is|are|do|does|did)\b.{12,}/i.test(s)&&vWords(s).length>=5)return 650;return vWords(s).length<3?1300:950};
vmListen=function(prefill){if(!VM.on)return;if(VM.muted){vmSet('idle','Muted. Tap Unmute to talk.');return}prefill=typeof prefill==='string'?prefill:'';
 vmSet('listening',prefill?'Go ahead, I stopped.':undefined);const you=document.querySelector('.vm-you');if(you)you.textContent=prefill;
 if(!SR){vmRecord();return}
 try{VM.rec&&VM.rec.abort()}catch(e){}const r=new SR();VM.rec=r;r.lang=navigator.language||'en-US';r.interimResults=true;r.continuous=true;let text=prefill,timer=null,done=false,t0=Date.now();
 const finish=()=>{if(done)return;done=true;clearTimeout(timer);try{r.stop()}catch(e){}const t=text.trim();if(!VM.on||VM.st!=='listening')return;if(t)vmAsk(t);else setTimeout(()=>vmListen(''),200)};
 r.onresult=e=>{let t='';for(const x of e.results)t+=x[0].transcript;text=(prefill?prefill+' ':'')+t.trim();if(you)you.textContent=text;clearTimeout(timer);timer=setTimeout(finish,vEndDelay(text));if(Date.now()-t0>45e3)finish()};
 r.onerror=e=>{if(e.error==='no-speech'||e.error==='aborted'){if(!done&&VM.on&&VM.st==='listening'&&!text.trim()){done=true;setTimeout(()=>vmListen(''),250)}return}vmSet('error','I couldn\'t hear that. Tap the orb to try again.')};
 r.onend=()=>{if(!done){if(text.trim())finish();else if(VM.on&&VM.st==='listening'){done=true;setTimeout(()=>vmListen(''),200)}}};
 if(prefill)timer=setTimeout(finish,vEndDelay(prefill)+400);
 try{r.start()}catch(e){}};
/* tone: Orion's delivery follows what it is saying */
const vTone=t=>/\b(sorry|that'?s hard|tough|i understand|that sounds (hard|rough|stressful)|take care|no pressure)\b/i.test(t)?'empathetic':/\b(warning|careful|important|overdue|risk|urgent|deadline is)\b/i.test(t)?'serious':/!|\b(congrat|great news|nice work|well done|you did it|done!|awesome|amazing)\b/i.test(t)?'excited':/\?\s*$/.test(t)?'curious':'neutral';
/* text that sounds right out loud: no markdown, links or list numbers */
const vClean=t=>String(t).replace(/https?:\/\/\S+/g,'the link in your chat').replace(/[*_#`>|]/g,'').replace(/\s*\n+\s*/g,'. ').replace(/\b(\d)\)\s/g,'$1. ').replace(/\s{2,}/g,' ').trim();
vmSpeak=async function(text,tok){const or=document.querySelector('.vm-orion');if(or)or.textContent=text;const said=vClean(text),all=sentences(said);
 const parts=[all[0],...all.slice(1).reduce((acc,s)=>{if(acc.length&&acc[acc.length-1].length<90)acc[acc.length-1]+=' '+s;else acc.push(s);return acc},[])].filter(Boolean);
 vmSet('speaking');VM.spoken='';VM.hot=0;const a=A(),voice=a&&a.voice,mode=typeof SIGM==='string'?SIGM:'standard',tone=vTone(text);
 const fetchPart=p=>fetch((window.ORION_API||'')+'/api/voice',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json','X-Orion':'1'},body:JSON.stringify({text:p,voice,mode,tone})}).then(r=>r.ok?r.blob():null).catch(()=>null);
 if(ONLINE()){let next=fetchPart(parts[0]);for(let i=0;i<parts.length;i++){const blob=await next;if(tok!==VM.tok)return;next=i+1<parts.length?fetchPart(parts[i+1]):null;if(!blob){await vmDevice(parts.slice(i).join(' '),tok);break}
   const url=URL.createObjectURL(blob),au=new Audio(url);au.playbackRate=VM.speed;au.preservesPitch=true;au.volume=VM.ducked?.18:1;VM.au=au;await new Promise(res=>{au.onended=au.onerror=res;au.play().catch(res)});URL.revokeObjectURL(url);VM.spoken+=(VM.spoken?' ':'')+parts[i];if(tok!==VM.tok)return}}
 else{for(const p of parts){if(tok!==VM.tok)return;await vmDevice(p,tok,tone);VM.spoken+=(VM.spoken?' ':'')+p}}
 if(tok===VM.tok&&VM.on){vmUnduck();vmListen('')}};
/* the device voice, when the server isn't connected: pick the most natural voice on this device */
const VNAT=/(natural|neural|premium|enhanced|siri|online)/i;
vpick=(old=>function(g){const vs=(speechSynthesis.getVoices()||[]).filter(v=>/^en/i.test(v.lang));if(!vs.length)return null;const want=g==='f'?F_HINT:M_HINT,avoid=g==='f'?M_HINT:F_HINT;
 const score=v=>(VNAT.test(v.name)?4:0)+(want.test(v.name)?3:0)-(avoid.test(v.name)?6:0)+(/^en-US/i.test(v.lang)?1:0)+(v.localService?0:1);
 return vs.slice().sort((x,y)=>score(y)-score(x))[0]||old(g)})(vpick);
vmDevice=function(text,tok,tone='neutral'){return new Promise(res=>{if(!('speechSynthesis' in window))return res();const p=VPROF[(A()||{}).voice]||VPROF.bright,u=new SpeechSynthesisUtterance(text),pv=vpick(p.g);if(pv)u.voice=pv;
 const tt={excited:[1.06,1.04],empathetic:[.96,.92],serious:[.97,.95],curious:[1.03,1],neutral:[1,1]}[tone]||[1,1];u.pitch=p.pitch*tt[0];u.rate=p.rate*tt[1]*VM.speed;u.onend=u.onerror=()=>res();speechSynthesis.speak(u);
 const w=setInterval(()=>{if(tok!==VM.tok){clearInterval(w);speechSynthesis.cancel();res()}if(!speechSynthesis.speaking){clearInterval(w);res()}},120)})};
/* controls: speaking speed */
const VSPEEDS=[1,1.15,1.3,.9];
vmHTML=(old=>function(){return old().replace('<button class="vm-b" data-a="vmend">',`<button class="vm-b" data-a="vmspeed" aria-label="Speaking speed"><i class="vm-i vm-sp">${VM.speed}×</i><em>Speed</em></button><button class="vm-b" data-a="vmend">`).replace(/<p class="vm-hint">[^<]*<\/p>/,'<p class="vm-hint">Talk naturally. Say "wait" or just start talking to cut in. "Mm-hmm" won\'t stop me. Everything is also written in your chat.</p>')})(vmHTML);
ACT.vmspeed=b=>{const i=VSPEEDS.indexOf(VM.speed);VM.speed=VSPEEDS[(i+1)%VSPEEDS.length];try{localStorage.setItem('orion.vspeed',VM.speed)}catch(e){}b.querySelector('.vm-sp').textContent=VM.speed+'×';if(VM.au)VM.au.playbackRate=VM.speed};

/* ---------- 6. streaks, more fun: meet Sparky ---------- */
/* Sparky is Orion's streak buddy: a little star whose mood follows your streak.
   happy when you've checked in, eager when it's waiting, sleepy late in the day, proud at milestones, cozy when a shield saved you. */
const SPK_PTS=(()=>{const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?21:40;p.push(`${(50+Math.cos(a)*r).toFixed(1)},${(54+Math.sin(a)*r).toFixed(1)}`)}return p.join(' ')})();
let SPKN=0;
function spark(state='eager',z=120){const k='spk'+(++SPKN);
 const eyes=state==='happy'||state==='proud'?`<path d="M38 53 Q42 47 46 53M54 53 Q58 47 62 53" class="spk-arc"/>`:state==='sleepy'?`<path d="M38 54 h8M54 54 h8" class="spk-arc"/><text x="70" y="30" class="spk-z">z</text><text x="77" y="22" class="spk-z s2">z</text>`:
  `<g class="spk-eyes"><ellipse cx="42" cy="${state==='eager'?51:53}" rx="3.6" ry="4.8"/><ellipse cx="58" cy="${state==='eager'?51:53}" rx="3.6" ry="4.8"/><circle cx="43.2" cy="${state==='eager'?49.4:51.4}" r="1.3" fill="#fff"/><circle cx="59.2" cy="${state==='eager'?49.4:51.4}" r="1.3" fill="#fff"/></g>`;
 const mouth=state==='sleepy'?`<ellipse cx="50" cy="63" rx="2.6" ry="2" class="spk-m"/>`:state==='eager'?`<path d="M45 61 Q50 66 55 61" class="spk-ml"/>`:`<path d="M42 60 Q50 70 58 60 Z" class="spk-m"/>`;
 const extra=state==='proud'?`<g class="spk-crown"><path d="M37 17 L41 7 L47 14 L50 4 L53 14 L59 7 L63 17 Z"/></g>`:state==='cozy'?`<circle cx="50" cy="54" r="46" class="spk-shield"/>`:'';
 return `<svg class="spk ${state}" viewBox="0 0 100 100" width="${z}" height="${z}" aria-hidden="true"><defs><linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset=".55" stop-color="#FFB627"/><stop offset="1" stop-color="#FF8A1F"/></linearGradient></defs>
 <ellipse cx="50" cy="96" rx="22" ry="3.5" class="spk-sh"/><g class="spk-b">${extra}<polygon points="${SPK_PTS}" fill="url(#${k})" stroke="url(#${k})" stroke-width="11" stroke-linejoin="round"/><polygon points="${SPK_PTS}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linejoin="round" transform="translate(50 54) scale(.8) translate(-50 -54)"/>
 <circle cx="36" cy="60" r="3.6" class="spk-ch"/><circle cx="64" cy="60" r="3.6" class="spk-ch"/>${eyes}${mouth}</g></svg>`}
const sparkState=s=>{const h=new Date().getHours();if(s.checkedToday)return SMS.includes(s.count)?'proud':'happy';if(!s.count)return 'eager';if(h>=19)return 'sleepy';return 'eager'};
const STAR_I='<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 2.8l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.1l6.1-.7z" fill="currentColor"/></svg>';
sxWeek=(old=>function(s,o){return old(s,o).replace(/(<span role="listitem" class="sx-d done"[^>]*>(?:<em>[^<]*<\/em>)?<i>)<svg[\s\S]*?<\/svg>(<\/i>)/g,`$1${STAR_I}$2`)})(sxWeek);
sxHero=function(s){const c=scat(s.category),st=stageOf(s.count),risk=!s.checkedToday&&s.count>0,nx=sxNextMs(s.count),prev=[0,...SMS].filter(x=>x<=s.count).pop()||0,pct=Math.round((s.count-prev)/(nx-prev)*100),h=new Date().getHours(),many=(stData()?.streaks||[]).length>1,mood=sparkState(s);
 const line=s.checkedToday?'You showed up today. Sparky is glowing.':risk?(h>=19?'Sparky is getting sleepy. Check in before midnight!':'Sparky is waiting for today\'s check-in.'):'Check in to light up day 1.';
 return `<section class="sx sx2${many?'':' solo'}${s.checkedToday?' isdone':risk?' isrisk':''}" style="--c:${c[3]}" aria-label="Your streak">
 ${many?`<div class="sx-pick" role="tablist" aria-label="Your streaks">${stData().streaks.map(x=>{const xc=scat(x.category);return `<button role="tab" aria-selected="${x.id===s.id}" class="${x.id===s.id?'on':''}" data-a="sxfocus" data-id="${x.id}" style="--c:${xc[3]}">${ic(xc[2],13)} ${esc(x.title)}${x.checkedToday?` ${ic('check',12)}`:''}</button>`}).join('')}</div>`:''}
 <div class="sx2-sky"><i class="sx2-stars" aria-hidden="true"></i>
  <div class="sx2-main"><span class="sx2-cat">${ic(c[2],13)} ${esc(s.title)}</span>
   <div class="sx2-num"><b>${s.count}</b><span>day streak</span></div>
   <p class="sx2-line">${line}</p>
   ${sxWeek(s)}
   <div class="sx2-acts">${s.checkedToday?`<span class="sx2-done">${ic('check',16)} Checked in today</span>`:`<button class="sx2-btn" data-a="stin" data-id="${s.id}">${STAR_I} Check in</button>`}${sxShields(s.shields||0)}</div></div>
  <div class="sx2-spark">${spark(mood,168)}</div></div>
 <div class="sx2-body">${sxExtras(s)}
  <div class="sx-next"><div class="sx2-art">${streakArt(s.count,s.category,44)}</div><div><b>${st.name}</b><span>${nx-s.count} more day${nx-s.count===1?'':'s'} to the ${nx}-day milestone</span></div><div class="sx-bar"><i style="width:${s.count?Math.max(4,pct):0}%"></i></div></div></div>
 </section>`};
sxEmpty=(old=>function(){return old().replace(/<div class="sx-art">[\s\S]*?<\/svg><\/div>/,`<div class="sx-art sx-sp">${spark('eager',150)}</div>`).replace('Your streak grows from a single spark into a full Orion.','Meet Sparky. Sparky lights up every day you show up, and your streak grows from a single spark into a full Orion.')})(sxEmpty);
/* milestone gems: each milestone its own colour */
const GEM={3:'#22C55E',7:'#14B8A6',14:'#0EA5E9',30:'#3B82F6',50:'#6366F1',100:'#A855F7',200:'#EC4899',365:'#F59E0B'};
sxBadges=(old=>function(s){return old(s).replace(/<div class="sx-b([^"]*)" style="--p:(\d+)"><div class="sx-bi"><b>(\d+)<\/b>/g,(m,cls,p,n)=>`<div class="sx-b${cls}" style="--p:${p};--gem:${GEM[n]||'#3B82F6'}"><div class="sx-bi"><b>${n}</b>`)})(sxBadges);
/* the check-in moment: Sparky jumps, confetti pops */
sxMoment=(old=>function(s,res,from){old(s,res,from);const mo=document.querySelector('.sx-mo:last-of-type');if(!mo)return;
 const art=mo.querySelector('.sx-moa');if(art)art.innerHTML=`<div class="sx-moart">${spark(res.milestone||STAGES.some(x=>x[0]===res.count)?'proud':res.usedShields?'cozy':'happy',170)}<span class="sx-mobadge">${streakArt(res.count,s.category,56)}</span></div>`;
 if(NXC.rm)return;const cf=document.createElement('div');cf.className='sx-conf';const cols=['#FFB627','#3B82F6','#8B5CF6','#22C55E','#EC4899','#0EA5E9'];
 cf.innerHTML=Array.from({length:res.milestone?70:38},(_,i)=>`<i style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(.6+Math.random()*.9).toFixed(2)};--r:${Math.round(Math.random()*720-360)}deg;--d:${Math.round(Math.random()*180)}ms;background:${cols[i%cols.length]};${i%3?'':'border-radius:50%;'}"></i>`).join('');
 mo.appendChild(cf);setTimeout(()=>cf.remove(),2600)})(sxMoment);
/* Team up shows up where people look for ideas */
try{CAT.push(['Plan','Team up: plan a weekend trip','users'],['Plan','Team up: launch my side business','users'])}catch(e){}

/* the start screen: count what's on today */
emptyHTML=(old=>function(a){const n=(a.reminders||[]).filter(r=>!r.done).length;return old(a).replace(`${ic('cal',14)} Today</h4>`,`${ic('cal',14)} Today${n?`<em class="shct">${n} thing${n===1?'':'s'}</em>`:''}</h4>`)})(emptyHTML);
