/* ui34: launch polish.
   - examples everyone relates to (no travel fund), hero bubbles fully visible
   - the "Inside the Orion mind" section is gone; the tour is 2 steps; new accounts start empty
   - Orion keeps its name; 4 voices (2 female, 2 male), real speech on the server when online
   - the small logo is now a little Orion orb, matching the big one
   - a stronger Orion Plus section */

/* ---------- universal sample data ---------- */
{const fixG=g=>{if(g&&/japan/i.test(g.title||'')){g.title='Emergency fund';g.cat='Savings'}};
 try{SEEDS.money.g=['Savings','Emergency fund',3000,1200,'$',70]}catch(e){}
 if(typeof S==='object'&&S&&S.assistants)S.assistants.forEach(a=>(a.goals||[]).forEach(fixG));
 const d=typeof DEMO!=='undefined'&&DEMO;if(d)(d.goals||[]).forEach(fixG)}
mkDA=(old=>function(){const a=old();(a.goals||[]).forEach(g=>{if(/japan/i.test(g.title)){g.title='Emergency fund';g.cat='Savings'}});return a})(mkDA);
HCONV.splice(0,HCONV.length,
 {m:'polaris',u:'Remind me to call Mom on Sunday',st:'done',r:'Done. I\'ll remind you Sunday at 10 AM.',chip:['check','Reminder set']},
 {m:'nova',u:'Help me turn my idea into a plan',st:'executing',r:'Here\'s a 30-day plan with 4 milestones. It\'s on your screen.',chip:['flag','Plan ready']},
 {m:'atlas',u:'Is coffee bad for me?',st:'done',r:'For most adults, 3 to 4 cups a day is fine. I separated what\'s proven from what\'s debated.',chip:['book','Research ready']},
 {m:'aura',u:'Help me budget $3,000 a month',st:'done',r:'Try $1,500 for needs, $900 for wants and $600 for savings.',chip:['chart','Budget chart']},
 {m:'polaris',u:'Tidy up my Downloads folder',st:'approval',r:'I\'ll sort 48 files into folders. Okay to go ahead?',ask:true});

/* ---------- tour: two steps ---------- */
TOUR.splice(0,TOUR.length,
 {st:'idle',t:'Meet Orion',d:'Just ask, by typing or talking. Orion\'s light shows what it\'s doing: cyan when it listens, violet when it thinks, aqua when it works, amber when it needs your OK.',v:'states'},
 {st:'executing',t:'Hand it a job',d:'Plans, charts and checklists appear in your workspace as you talk. Try one:',v:'try'});

/* ---------- Orion keeps its name; four voices ---------- */
VOICES.splice(0,VOICES.length,['bright','Bright','Female · clear and confident'],['warm','Warm','Female · caring and friendly'],['smooth','Smooth','Male · natural and clear'],['calm','Calm','Male · calm and polite']);
const VOICE_OLD={aria:'warm',nova:'bright',atlas:'calm',sage:'smooth'};
Object.assign(VPROF,{bright:{g:'f',pitch:1.08,rate:1.02},warm:{g:'f',pitch:1,rate:.97},smooth:{g:'m',pitch:.95,rate:1},calm:{g:'m',pitch:.86,rate:.94}});
if(typeof S==='object'&&S&&S.assistants)S.assistants.forEach((a,i)=>{if(VOICE_OLD[a.voice])a.voice=VOICE_OLD[a.voice];if(i===0)a.name='Orion'});
if(typeof ob==='object'&&ob){ob.name='Orion';if(VOICE_OLD[ob.voice]||!ob.voice)ob.voice=VOICE_OLD[ob.voice]||'bright'}
setupView=(old=>function(){if(ob){ob.name='Orion';if(!VOICES.some(v=>v[0]===ob.voice))ob.voice='bright'}let h=old();
 return h.replace(/<h2 style="font-size:30px">Name your assistant<\/h2><p class="mute"[^>]*>[^<]*<\/p><div class="fld"><label for="obn">Assistant name<\/label><input id="obn"[^>]*><\/div>/,
  '<h2 style="font-size:30px">Choose Orion\'s voice</h2><p class="mute" style="margin:8px 0 20px">Four voices to pick from. You can switch anytime in Settings.</p><input type="hidden" id="obn" value="Orion">')})(setupView);
/* the voice preview says who it is, and only what Orion really does */
vpreview=function(id,btn){document.querySelectorAll('.vplay.on').forEach(b=>b.classList.remove('on'));if(VPLAY===id){VPLAY=null;voiceStop();return}VPLAY=id;btn&&btn.classList.add('on');
 voiceSay("Hi, I'm Orion. I can plan your day, remember what matters, and keep everything on track.",id,()=>{VPLAY=null;btn&&btn.classList.remove('on')})};
/* real voices: online, the server speaks with the chosen voice; offline, the device voice stands in */
let VOAUD=null;
function voiceStop(){try{VOAUD&&VOAUD.pause()}catch(e){}VOAUD=null;try{speechSynthesis.cancel()}catch(e){}}
async function voiceSay(text,voice,done){voiceStop();const v=VOICES.some(x=>x[0]===voice)?voice:'bright';
 if(ONLINE()){try{const r=await fetch((window.ORION_API||'')+'/api/voice',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json','X-Orion':'1'},body:JSON.stringify({text:String(text).slice(0,900),voice:v})});
   if(r.ok){const url=URL.createObjectURL(await r.blob()),au=new Audio(url);VOAUD=au;try{ORB.audio=au}catch(e){}au.onended=au.onerror=()=>{URL.revokeObjectURL(url);if(VOAUD===au)VOAUD=null;try{ORB.audio=null}catch(e){}done&&done()};await au.play();return}}catch(e){}}
 if(!('speechSynthesis' in window)){done&&done();return}const p=VPROF[v]||VPROF.bright,u=new SpeechSynthesisUtterance(text);const pv=vpick(p.g);if(pv)u.voice=pv;u.pitch=p.pitch;u.rate=p.rate;u.onend=u.onerror=()=>done&&done();speechSynthesis.speak(u)}
speak=(old=>function(t){const on=(typeof CALL==='object')&&(CALL.audio==='device'||CALL.tts);if(!on)return old(t);/* keeps the transcript (ui33) */
const a=S&&S.user&&A();if(a){const txt=String(t||'').trim(),last=[...a.chat].reverse().find(m=>m.w==='j');if(txt&&(!last||String(last.t).trim()!==txt)){a.chat.push({w:'j',t:txt,at:Date.now(),spoken:true});save();try{rMsgs()}catch(e){}}else if(last)last.spoken=true}
 voiceSay(t,a&&a.voice)})(speak);

/* ---------- the small logo is a tiny Orion orb ---------- */
let OLG=0;
const NODES=[[32,14],[45,19],[51,31],[46,44],[33,50],[20,45],[14,32],[19,20],[32,32],[26,25],[39,26],[40,38],[25,38]];
const LINKS=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0],[8,9],[8,10],[8,11],[8,12],[9,7],[10,1],[11,3],[12,5],[9,10],[11,12]];
function orbLogo(st='idle',z=28){const k='ol'+(++OLG),tiny=z<20;
 return `<span class="nx sm orbl s-${NX_ALIAS[st]||st}" style="--z:${z}px" aria-hidden="true"><svg viewBox="0 0 64 64"><defs>
 <radialGradient id="${k}a" cx="50%" cy="44%" r="56%"><stop offset="0" stop-color="#4C7DFF"/><stop offset=".45" stop-color="#1D3A9E"/><stop offset="1" stop-color="#060C26"/></radialGradient>
 <radialGradient id="${k}b" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#E8F1FF" stop-opacity=".95"/><stop offset=".35" stop-color="#8FB4FF" stop-opacity=".45"/><stop offset="1" stop-color="#8FB4FF" stop-opacity="0"/></radialGradient></defs>
 <circle cx="32" cy="32" r="30" fill="url(#${k}a)"/>
 <g stroke="#A9C6FF" stroke-opacity="${tiny?.55:.45}" stroke-width="${tiny?1.4:1}" fill="none">${(tiny?LINKS.slice(0,12):LINKS).map(([a,b])=>`<line x1="${NODES[a][0]}" y1="${NODES[a][1]}" x2="${NODES[b][0]}" y2="${NODES[b][1]}"/>`).join('')}</g>
 <circle cx="32" cy="32" r="15" fill="url(#${k}b)"/>
 <g fill="#F2F7FF">${(tiny?NODES.slice(0,9):NODES).map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===8?2.6:tiny?2:1.6}"/>`).join('')}</g>
 <circle cx="32" cy="32" r="29.5" fill="none" stroke="#fff" stroke-opacity=".22"/><ellipse cx="24" cy="15" rx="11" ry="5" fill="#fff" fill-opacity=".10"/></svg></span>`}
mark=(old=>function(st='idle',z=28,live=false){return z<40?orbLogo(st,z):old(st,z,live)})(mark);
plusMark=(z=22)=>`<span class="pmk" style="--z:${z}px" aria-hidden="true"><span class="pmk1">${orbLogo('idle',z)}</span><i></i><span class="pmk2 pmk2v">${orbLogo('idle',z)}</span></span>`;

/* ---------- Orion Plus: show what two can do ---------- */
function plusSec(){return `<section class="band lplus" id="second"><div class="wrap">
 <div class="lhd" data-rv><span class="eyebrow">Orion Plus · $9.99/month</span><h2>Two Orions. Twice the progress.</h2><p class="sub">Add a second Orion with its own role, instructions and conversations. While one runs your day, the other is already working on the next big thing.</p></div>
 <div class="pl-lanes" data-rv aria-label="One Orion versus two">
  <div class="pl-lane one"><span class="pl-h">One Orion</span><div class="pl-row">${['Plan the week','Research gyms','Draft the budget'].map((t,i)=>`<i style="--i:${i}">${t}</i>`).join('')}</div><em>One thing after another</em></div>
  <div class="pl-lane two"><span class="pl-h">With Orion Plus</span><div class="pl-row"><i>Plan the week</i><i>Draft the budget</i></div><div class="pl-row b"><i>Research gyms</i><i>Review the plan</i></div><em>Two lanes, finished sooner</em></div>
 </div>
 <div class="pl-grid" data-rv>
  ${[['swap','Work in parallel','One Orion handles today while the other researches, plans or drafts. Two jobs move at once.'],
     ['flag','Split big goals','Hand over a goal and the two Orions divide the steps, then bring the results back together in one mission.'],
     ['check','A second opinion','Have your second Orion review important answers and plans before you act on them.'],
     ['layers','Life and work, apart','Give each Orion its own role and instructions, like home and business. Conversations stay separate.']].map(([i,t,d])=>`<div class="pl-card">${ic(i,18)}<b>${t}</b><p>${d}</p></div>`).join('')}
 </div>
 <div class="pl-buy" data-rv><div class="pl-pair">${plusPair?plusPair(96,'Orion','Orion 2','Your day','Your next big thing'):''}</div>
  <div class="pl-price"><b>$9.99</b><span>per month · about 33¢ a day</span><ul><li>${ic('check',14)} Your second Orion, with its own role</li><li>${ic('check',14)} Teamwork on big goals</li><li>${ic('check',14)} Reviews before you act</li><li>${ic('check',14)} Cancel anytime</li></ul>
  <a class="btn lg" href="#join">Start free, add Plus anytime ${ic('arrow',16)}</a><p class="small">Your first Orion is free forever. Its own phone number is coming soon.</p></div></div>
</div></section>`}

/* ---------- landing assembly ---------- */
landing=(old=>function(){let h=old();
 const [,ms,me]=secOf(h,'mind');if(ms>=0)h=h.slice(0,ms)+h.slice(me);
 h=h.replace(/<a class="tl" href="#home" data-a="lgo" data-v="mind">[^<]*<\/a>/,'');
 const [,ps,pe]=secOf(h,'second');if(ps>=0)h=h.slice(0,ps)+plusSec()+h.slice(pe);
 h=h.replace(/Run 2 miles · together/g,'Walk 15 minutes · together');
 return h})(landing);
render();
