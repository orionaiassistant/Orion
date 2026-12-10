/* ui28: modes that really behave differently, and a demo where you can switch them.
   Each mode has its own tools (they work in any mode, nothing is locked) and its own voice.
   POLARIS  focus list from your real reminders, goals and missions
   NOVA     name brainstorm, elevator pitch, business model canvas
   ATLAS    study plan, side-by-side decision table
   AURA     50/30/20 budget, savings plan, box breathing, reflection prompts, gratitude, habit tracker */

/* per-mode orb colors */
Object.assign(OPAL,{nova:{mid:[128,112,255],deep:[18,10,58],glow:[136,118,255],tint:[222,214,255],core:[240,236,255]},
 atlas:{mid:[60,180,236],deep:[4,24,44],glow:[70,196,240],tint:[200,240,255],core:[230,248,255]},
 aura:{mid:[186,150,240],deep:[30,14,46],glow:[214,160,236],tint:[246,222,255],core:[252,242,255]}});
const sigPal=id=>id==='polaris'||id==='orion'?'polaris':id;

/* richer prompts so each mode shows what it is for */
const SIG_PROMPTS={polaris:['What should I focus on today?','Plan my week','Remind me to call the dentist Wednesday at noon','Show my morning briefing','Make a checklist for today'],
 nova:['Brainstorm names for a coffee brand','Write an elevator pitch for a meal-prep app','Build a business model canvas','Help me launch a business in 30 days','My startup costs: domain $12, hosting $60, ads $300, tools $90'],
 atlas:['Make a study plan for my biology exam in 5 days','Should I rent or buy?','What are the benefits of eating strawberries?','How many days until Christmas?','Compare Shopify, Etsy and Amazon on cost and reach'],
 aura:['I make $4,200 a month. Build me a budget','Help me save $3,000 in 6 months','Guide me through a breathing exercise','Give me journal prompts','Build a habit tracker for reading']};
for(const m of SIG)if(SIG_PROMPTS[m.id])m.prompts=SIG_PROMPTS[m.id];
{const au=sigOf('aura');if(au.areas){au.areas[0][3]=['I make $4,200 a month. Build me a budget','Help me save $3,000 in 6 months','Tip on $64.50 at 20%'];au.areas[1][3]=['Guide me through a breathing exercise','Make me a meal plan','Run a 10K in 8 weeks'];au.areas[2][3]=['Give me journal prompts','Start a gratitude list','Remind me to take 10 minutes to reflect tonight'];au.areas[3][3]=['Build a habit tracker for reading','Show my goals as a chart','Make a checklist for a morning routine']}}

/* how each mode talks */
const SIG_VOICE={
 polaris:{close:['Handled. What\'s next?','On your list. I\'ll keep watch.','Done. One less thing to carry.'],opts:['What should I focus on today?','Plan my week']},
 nova:{close:['Good start. Let\'s make it bigger.','That\'s a foundation. Ready to build on it?','Now it\'s a plan, not just an idea.'],opts:['Write an elevator pitch','Build a business model canvas']},
 atlas:{close:['Want me to examine any part more closely?','That\'s the overview; the detail is one question away.','Tell me which piece to dig into.'],opts:['Make a study plan','Compare two options']},
 aura:{close:['Small steps count, and you just took one.','Go gently. This is progress.','One thing at a time. You\'ve got this.'],opts:['Guide me through a breathing exercise','Give me journal prompts']}};
const SIG_CAN={
 polaris:['pick your top 3 priorities for today from your reminders, goals and missions','plan your week and set reminders','give you a morning briefing','turn anything into a checklist'],
 nova:['brainstorm names for a brand or product','draft an elevator pitch','lay out a business model canvas','turn a goal into a 30-day launch plan with milestones'],
 atlas:['build a day-by-day study plan','set up a side-by-side table to weigh a decision','explain a topic and show sources to check','compare options on the things you care about'],
 aura:['split your income into a 50/30/20 budget','work out a savings plan per month and week','walk you through box breathing','give you reflection prompts, a gratitude list or a habit tracker']};

const cap1=s=>String(s||'').replace(/^\w/,c=>c.toUpperCase());
const money2=n=>'$'+(Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const pick=(arr,seed)=>arr[Math.abs(seed)%arr.length];
const hashS=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return h};

/* ---------- the tools ---------- */
const MODE_TOOLS=[
 /* what can you do: answered in the current mode */
 [/^(?:what can you do|what do you do|what are you good at|help)\??$/i,(a,m,via)=>{const md=curSig();return{r:`In ${md.name} mode (${md.role.toLowerCase()}) I can ${SIG_CAN[md.id].join(', ')}. Switch modes anytime; everything else still works too.`,acts:[],opts:md.prompts.slice(0,3)}}],
 /* POLARIS: today's focus from real data */
 [/\b(what should i (?:focus on|do first|prioriti[sz]e|work on)|(?:my )?top (?:3|three)? ?priorities|my priorities|focus (?:for )?today)\b/i,(a,m,via)=>{
  const t1=sod(Date.now())+DAY,items=[];
  (a.reminders||[]).filter(r=>!r.done&&r.at<t1).sort((x,y)=>x.at-y.at).slice(0,2).forEach(r=>items.push(`${r.text} (${fmtD(r.at)})`));
  (a.goals||[]).map(g=>[g,goalPace(g)]).filter(([g,q])=>q.st[0]!=='ok').slice(0,2).forEach(([g,q])=>items.push(`Move "${g.title}" forward: ${String(q.per).replace(/\.00\b/g,"")}`));
  try{(XS().missions||[]).filter(x=>x.status==='active').slice(0,1).forEach(mi=>{const s=(mi.steps||[]).find(x=>!x.done);if(s)items.push(`${mi.objective}: ${s.title}`)})}catch(e){}
  const fill=['Block 90 minutes for your most important work','Clear quick replies in one 20-minute batch','Plan tomorrow before you stop for the day'];
  const top=items.slice(0,3);for(const f of fill){if(top.length>=3)break;top.push(f)}
  const p=addPanel(a,'check',via,{title:'Today\'s focus',data:{items:top.map(t=>({t,done:false}))}});
  return{r:`Your top 3 for today: 1) ${top[0]}. 2) ${top[1]}. 3) ${top[2]}. ${items.length?'I picked these from your reminders, goals and missions.':'Your list is clear, so I suggested a solid default.'}`,acts:['Today\'s focus'],pid:p.id,opts:['Plan my week','Remind me to start at 9']}}],
 /* NOVA: names */
 [/\b(?:brainstorm|come up with|give me|suggest)\s+(?:some\s+)?(?:names?|name ideas)(?:\s+for\s+((?:a|an|my|the)\s+)?(.+))?$/i,(a,m,via)=>{
  m=[m[0],m[2],m[1]];const art=m[2]||'';
  const topic=(m[1]||'new venture').replace(/[?.!]+$/,'').trim(),words=topic.split(/\s+/).filter(w=>!/^(brand|company|business|startup|product|app|shop|store|service)$/i.test(w)),base=cap1((words[0]||topic.split(/\s+/)[0]||'Nova').toLowerCase());
  const n=hashS(topic);
  const pats=[b=>`True ${b}`,b=>`${b} & Co.`,b=>`North ${b}`,b=>`${b}craft`,b=>`The ${b} Lab`,b=>`Bright ${b}`,b=>`${b} Theory`,b=>`Little ${b}`,b=>`Kind ${b}`,b=>`${b}works`,b=>`${b} Collective`,b=>`${b} Society`];
  const names=[];for(let i=0;i<8;i++)names.push(pats[(i+n)%pats.length](base));
  const p=addPanel(a,'check',via,{title:`Name ideas: ${topic}`,data:{items:names.map(t=>({t,done:false}))}});
  return{r:`Eight names for ${art}${topic}: ${names.join(', ')}. Tick the ones you like and I'll riff on those. Check trademarks and domains before you commit.`,acts:['8 name ideas'],pid:p.id,opts:[`Write an elevator pitch for ${topic}`,'Build a business model canvas']}}],
 /* NOVA: pitch */
 [/\b(?:write|draft|make|give me)?\s*(?:an?\s+)?elevator pitch(?:\s+for\s+(.+))?$/i,(a,m,via)=>{
  const x=(m[1]||'your idea').replace(/[?.!]+$/,'').trim(),xt=x.replace(/^(a|an|my|the)\s+/i,'');
  const sec=[['Hook (1 line)',`Most people who need ${x} waste time getting it right.`],['Problem',`Who is stuck today, and what does it cost them? Name one real person or number.`],['Solution',`${cap1(x)} fixes that by [the one thing you do better]. Say it in plain words.`],['Why you, why now',`What do you know or have that others don't, and what changed recently that makes this work now?`],['Proof',`One early signal: a sign-up count, a pilot, a quote from a customer.`],['The ask',`End with one clear next step: try it, meet for 15 minutes, or join the waitlist.`],['Time it','Aim for 30 seconds, about 75 words. Read it out loud twice and cut anything you stumble on.']];
  const p=addPanel(a,'note',via,{title:`Elevator pitch: ${xt}`,data:{sec}});
  return{r:`Here's a 30-second pitch structure for ${x}, with a first line already written. Fill in the brackets with your specifics and I'll tighten it.`,acts:['Pitch outline'],pid:p.id,opts:['Build a business model canvas',`Brainstorm names for ${x}`]}}],
 /* NOVA: canvas */
 [/\b(?:business model|lean)\s+canvas\b/i,(a,m,via)=>{
  const items=['Customer segments: who exactly is this for?','Value proposition: what do they get that they can\'t get now?','Channels: where will they find you?','Customer relationships: self-serve, personal, or community?','Revenue streams: who pays, how much, how often?','Key resources: what must you have to deliver?','Key activities: what must you do every week?','Key partners: who can you lean on?','Cost structure: biggest costs, fixed and variable'];
  const p=addPanel(a,'check',via,{title:'Business model canvas',data:{items:items.map(t=>({t,done:false}))}});
  return{r:'Your business model canvas: nine blocks, each with the one question to answer. Work top to bottom; the first two decide everything else.',acts:['Canvas: 9 blocks'],pid:p.id,opts:['Help me launch a business in 30 days','Write an elevator pitch']}}],
 /* ATLAS: study plan */
 [/\b(?:make|build|create|give me)?\s*(?:a\s+)?study (?:plan|schedule)(?:\s+for\s+(.+?))?(?:\s+in\s+(\d+)\s+days?)?[?.!]*$/i,(a,m,via)=>{
  const subj=(m[1]||'your exam').trim(),subjT=subj.replace(/^(a|an|my|the)\s+/i,''),days=Math.max(2,Math.min(14,parseInt(m[2]||'7',10))),items=[];
  for(let d=1;d<=days;d++){const left=days-d;const t=d===1?'Map the topics: list everything that could be tested and mark your weakest 3':left===0?'Light review of your summary sheet, then rest. Sleep beats cramming':left===1?'Full practice test under time, then fix every mistake':d%3===0?'Practice questions on the weakest topics, no notes':d%3===1?'Active recall: close the book and write what you remember, then check':'Teach it back: explain one hard topic out loud in 5 minutes';items.push({t:`Day ${d}: ${t}`,done:false})}
  const p=addPanel(a,'check',via,{title:`Study plan: ${subjT}`,data:{items}});
  return{r:`A ${days}-day plan for ${subj}: it maps topics first, mixes active recall with practice questions, and saves a timed practice test for the day before. Short focused sessions (about 25–50 minutes) beat long ones.`,acts:[`${days}-day study plan`],pid:p.id,opts:['Remind me to study at 7 every day','Make me a pomodoro checklist']}}],
 /* ATLAS: decision between two options */
 [/^(?:should i|do i)\s+(.+?)\s+or\s+(.+?)\??$/i,(a,m,via)=>{
  const A1=cap1(m[1].trim()),B1=cap1(m[2].trim().replace(/[?.!]+$/,''));
  const p=addPanel(a,'compare',via,{title:`${A1} or ${B1}?`,data:{crit:DEFCRIT(),opts:[{name:A1,v:[]},{name:B1,v:[]}]}});
  return{r:`Let's weigh it instead of guessing. I set up ${A1} vs ${B1} on cost, time and fit with your goals. Fill in your numbers (or tell me them) and the table scores both. Change the criteria if something else matters more.`,acts:['Decision table'],pid:p.id,opts:['Add a criterion: stress level','Show that as a chart']}}],
 /* AURA: 50/30/20 budget */
 [/(?:i (?:make|earn|take home|bring home|get paid)|my (?:income|salary|take-home|pay) is)\s*(?:about|around)?\s*\$?\s*([\d,]+(?:\.\d+)?)\s*(k)?(?:\s*(?:a|per|\/|each)\s*(month|year|week|mo|yr|paycheck))?/i,(a,m,via)=>{
  let n=parseFloat(m[1].replace(/,/g,''))*(m[2]?1000:1);const per=(m[3]||'month').toLowerCase();if(/^(year|yr)$/.test(per))n/=12;else if(per==='week')n*=52/12;
  if(!(n>0))return null;const v=[n*.5,n*.3,n*.2];
  const p=addPanel(a,'chart',via,{title:'Your 50/30/20 budget',data:{kind:'donut',labels:['Needs 50%','Wants 30%','Savings 20%'],values:v.map(x=>Math.round(x)),unit:'$'}});
  return{r:`On ${money2(n)} a month: needs ${money2(v[0])} (rent, food, bills), wants ${money2(v[1])} (fun, eating out), savings and debt ${money2(v[2])}. It's a starting point, not a rule. If rent alone is over half, trim wants first.${/(year|yr|week)/.test(per)?' I converted your income to monthly.':''}`,acts:['Budget chart'],pid:p.id,opts:['Help me save $3,000 in 6 months','My spending: rent $1450, food $520, transport $180, fun $260']}}],
 /* AURA: savings plan */
 [/\bsave\s+\$?\s*([\d,]+(?:\.\d+)?)\s*(k)?\s*(?:in|over|within|by)\s*(\d+)\s*(months?|weeks?|years?)\b/i,(a,m,via)=>{
  const amt=parseFloat(m[1].replace(/,/g,''))*(m[2]?1000:1),k=parseInt(m[3],10),u=m[4].toLowerCase(),weeks=u.startsWith('week')?k:u.startsWith('month')?k*52/12:k*52;if(!(amt>0&&weeks>0))return null;
  const pw=amt/weeks,pm=pw*52/12,pd=pw/7;
  const sec=[['Per month',money2(pm)],['Per week',money2(pw)],['Per day',`${money2(pd)}, about the cost of ${pd<6?'a coffee':pd<15?'a lunch out':'a dinner out'}`],['Make it automatic','Set a transfer for the day after payday so the money moves before you can spend it.'],['Check in','Halfway through, look at the total. Ahead? Keep going. Behind? Adjust the amount or the date, not your goal.']];
  const p=addPanel(a,'note',via,{title:`Save ${money2(amt)} in ${k} ${u}`,data:{sec}});
  return{r:`To save ${money2(amt)} in ${k} ${u}: ${money2(pm)} a month, ${money2(pw)} a week, or ${money2(pd)} a day. Automating the transfer is the single thing that helps most.`,acts:['Savings plan'],pid:p.id,opts:['Remind me every payday to transfer','I make $4,200 a month. Build me a budget']}}],
 /* AURA: breathing */
 [/\b(breathing (?:exercise|guide)|box breathing|help me (?:breathe|calm down|relax)|i(?:'m| am) (?:so )?(?:stressed|anxious|overwhelmed|nervous))\b/i,(a,m,via)=>{
  const items=['Sit comfortably and drop your shoulders','Breathe in through your nose for 4','Hold gently for 4','Breathe out slowly for 4','Hold for 4, then repeat','Do 4 rounds (about a minute)','Notice one thing you can hear and one you can see'];
  const p=addPanel(a,'check',via,{title:'Box breathing · 1 minute',data:{items:items.map(t=>({t,done:false}))}});
  const hard=/stressed|anxious|overwhelmed|nervous/i.test(m[0]);
  return{r:`Let's slow things down together. Breathe in for 4, hold for 4, out for 4, hold for 4, and repeat four times. The steps are on your screen.${hard?' If this feeling keeps coming back, talking to someone you trust or a professional can really help.':''}`,acts:['Breathing guide'],pid:p.id,opts:['Give me journal prompts','Remind me to take a 5-minute break at 3']}}],
 /* AURA: reflection prompts */
 [/\b(journal(?:ing)? prompts?|reflection prompts?|help me reflect|questions? to reflect on)\b/i,(a,m,via)=>{
  const ALL=[['Today','What gave you energy today, and what drained it?'],['Proud of','One thing you handled well this week, however small.'],['Let go','What are you holding onto that you could put down?'],['Values','When did you feel most like yourself recently?'],['Ahead','What would make tomorrow feel 10% better?'],['Kindness','Who could you thank or check on this week?'],['Learn','What did a mistake teach you lately?'],['Meaning','What do you want more of in your life this month?']];
  const o=new Date().getDate()%ALL.length,sec=[...ALL.slice(o),...ALL.slice(0,o)].slice(0,5);
  const p=addPanel(a,'note',via,{title:'Reflection prompts',data:{sec:sec.concat([['How to use these','Pick one. Write for five minutes without editing. There are no wrong answers.']])}});
  return{r:'Five prompts for today, on your screen. Pick just one and write for five minutes; that\'s enough.',acts:['Reflection prompts'],pid:p.id,opts:['Remind me to journal tonight at 9','Start a gratitude list']}}],
 /* AURA: gratitude */
 [/\b(gratitude (?:list|journal)|start a gratitude|what am i grateful for)\b/i,(a,m,via)=>{
  const p=addPanel(a,'check',via,{title:'Gratitude · '+new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'}),data:{items:['Something small that went well today','A person I\'m thankful for, and why','Something I\'m looking forward to'].map(t=>({t,done:false}))}});
  return{r:'Three gentle prompts for gratitude. Tick each one once you\'ve thought of your answer, or tell me and I\'ll save it as a note.',acts:['Gratitude list'],pid:p.id,opts:['Save a note: today I am grateful for','Remind me every night at 9']}}],
 /* AURA: habit tracker */
 [/\b(?:habit tracker|track (?:a |my )?habit)(?:\s+(?:for|of)\s+(.+?))?[?.!]*$/i,(a,m,via)=>{
  const h=(m[1]||'my habit').trim(),d0=new Date();const items=[];for(let i=0;i<7;i++){const d=new Date(d0.getTime()+i*DAY);items.push({t:`${d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}: ${h}`,done:false})}
  const p=addPanel(a,'check',via,{title:`Habit: ${h}`,data:{items}});
  return{r:`A 7-day tracker for ${h}. Tick each day you do it. Start smaller than you think: two minutes counts, and not breaking the chain matters more than doing a lot.`,acts:['7-day habit tracker'],pid:p.id,opts:[`Remind me every day at 8 to ${/^my /.test(h)?'do it':h}`,'Show my goals as a chart']}}]];

brain=(old=>function(a,t,via){const s=String(t||'').trim();let res=null;
 for(const [re,fn] of MODE_TOOLS){const m=s.match(re);if(m){try{res=fn(a,m,via)}catch(e){res=null}if(res){save();break}}}
 if(!res)res=old(a,t,via);
 /* the mode's voice: a short closer when Orion did something, and follow-ups that fit the mode */
 try{const v=SIG_VOICE[SIGM];if(v&&res&&res.r&&!/^⁣/.test(res.r)&&!/^(Opening|Cancelled|No )/i.test(res.r)&&((res.acts&&res.acts.length)||res.pid)&&res.r.length<420&&!/\?$/.test(res.r.trim())){res.r=res.r.trim()+' '+pick(v.close,hashS(s))}
  if(v&&res&&(!res.opts||!res.opts.length))res.opts=v.opts.slice()}catch(e){}
 return res})(brain);

/* ---------- demo: switch modes right inside it ---------- */
let DEMO_SIG='polaris',DEMO_HOME=true;
const demoTabs=()=>`<div class="dmodes" role="tablist" aria-label="Orion modes">${SIG.map(m=>`<button role="tab" aria-selected="${m.id===DEMO_SIG}" class="${m.id===DEMO_SIG?'on':''}" data-a="dmode" data-v="${m.id}" style="--c:${m.h}">${ic(m.icon,13)}<b>${m.name}</b></button>`).join('')}</div><p class="drole"><b>${curDemo().role}</b> · ${curDemo().line}</p>`;
const curDemo=()=>sigOf(DEMO_SIG);
const demoChips=()=>curDemo().prompts.slice(0,5).map(t=>`<button class="chip" data-a="demo" data-t="${esc(t)}">${esc(t.length>40?t.slice(0,38)+'…':t)}</button>`).join('');
const withDemoSig=f=>{const keep=SIGM;SIGM=DEMO_SIG;try{return f()}finally{SIGM=keep}};
demoSend=(old=>function(t){DEMO_HOME=false;return withDemoSig(()=>old(t))})(demoSend);
const demoHome=()=>{let h='';withDemoSig(()=>{const keepA=S.assistants,keepC=S.cur;try{const a=demoInit();h=emptyHTML(a)}catch(e){h=''}finally{S.assistants=keepA;S.cur=keepC}});
 return h.replace(/data-a="sug"/g,'data-a="demo"').replace(/class="nx nxc/g,`data-pal="${sigPal(DEMO_SIG)}" class="nx nxc`)};
const demoHomeHTML=()=>`<div class="dhome" style="--sig:${curDemo().h}">${demoHome()}</div>`;
demoPaint=(old=>function(){old();const st=document.querySelector('.dstage'),m=document.querySelector('.dmsgs');if(st&&DEMO_HOME){st.innerHTML=demoHomeHTML()}
 /* mode switches read as dividers in the chat, like in the app */
 if(m){const a=demoInit();if(a.chat.length){const shown=a.chat.slice(-6),els=[...m.children];if(els.length===shown.length)shown.forEach((x,i)=>{if(x.modeNote){const s=sigOf(x.modeNote);els[i].outerHTML=`<div class="sigdiv" style="--s:${s.h}"><i></i><span>${ic(s.icon,12)} ${s.name} · ${s.role}</span><i></i></div><div class="dm o">${mark('idle',22)}<div class="db">${esc(s.welcome)}</div></div>`}})}}})(demoPaint);
ACT.dmode=b=>{const id=b.dataset.v;if(id===DEMO_SIG)return;DEMO_SIG=id;DEMO_HOME=true;const md=curDemo(),a=demoInit();
 const note={w:'j',t:`${md.name} · ${md.role}. ${md.welcome}`,acts:[],at:Date.now(),modeNote:id},last=a.chat[a.chat.length-1];if(last&&last.modeNote)a.chat[a.chat.length-1]=note;else a.chat.push(note);
 const root=document.querySelector('.ldemo');if(root){root.style.setProperty('--sig',md.h);const tb=root.querySelector('.dtabs');if(tb)tb.innerHTML=demoTabs();const ch=root.querySelector('.dchips');if(ch)ch.innerHTML=demoChips();
  const st=root.querySelector('.dstage');if(st){st.classList.remove('swap');void st.offsetWidth;st.classList.add('swap')}}
 try{chime('switch')}catch(e){}demoPaint()};
/* ui25 previews: "Try this" now opens the demo in the same mode */
ACT.lmtry=b=>{const id=typeof LMODE!=='undefined'?LMODE:DEMO_SIG;document.getElementById('demo')?.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>{if(id!==DEMO_SIG){const x=document.createElement('button');x.dataset.v=id;ACT.dmode(x)}demoSend(b.dataset.t)},450)};

/* ---------- landing: the demo moves near the end, with mode tabs ---------- */
landing=(old=>function(){let h=old();
 const [demo,ds,de]=secOf(h,'demo');if(ds<0)return h;let d=demo;
 d=d.replace(/<span class="eyebrow">Live demo<\/span><h2>[^<]*<\/h2><p class="sub">[^<]*<\/p>/,`<span class="eyebrow">Try it yourself</span><h2>Now take Orion for a spin.</h2><p class="sub">Switch modes and watch the workspace, suggestions and personality change. It's the real engine, and nothing here is saved.</p>`);
 d=d.replace('<span class="small">Demo · not saved</span>','<span class="small">Demo · not saved</span></div><div class="dtabs">'+demoTabs());
 d=d.replace(/<div class="dchips">[\s\S]*?<\/div>\s*<form/,`<div class="dchips">${demoChips()}</div>\n   <form`);
 d=d.replace('class="band ldemo"',`class="band ldemo" style="--sig:${curDemo().h}"`);
 d=d.replace(/<div class="dstage">[\s\S]*?<\/div><div class="dnudge/,`<div class="dstage">${demoHomeHTML()}</div><div class="dnudge`);
 h=h.slice(0,ds)+h.slice(de);
 const fin=h.indexOf('<section class="band final lfin"');h=fin>0?h.slice(0,fin)+d+h.slice(fin):h+d;
 return h})(landing);
CHIMES.switch=ac=>{const t=ac.currentTime;tone(ac,784,t,.35,.022);tone(ac,1174.7,t+.07,.5,.018)};

render();
