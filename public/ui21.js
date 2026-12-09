/* ui21: a more resourceful Orion.
   1. Answers more on its own: math, percentages, tips, unit conversions, dates and countdowns, checklists and notes.
   2. When it can't do something, it says why in plain words and offers next steps that fit that reason. */

/* ---------- exact answers Orion can work out itself ---------- */
const fmtN=n=>Math.abs(n)>=1e6||Number.isInteger(n)?n.toLocaleString('en-US',{maximumFractionDigits:2}):(+n.toFixed(4)).toLocaleString('en-US',{maximumFractionDigits:4});
const usd=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function safeCalc(expr){const e=expr.replace(/[×x]/g,'*').replace(/÷/g,'/').replace(/\^/g,'**').replace(/,/g,'');if(!/^[\d\s+\-*/().%*]+$/.test(e)||!/\d/.test(e)||!/[+\-*/%]/.test(e.replace(/^\s*-/,'')))return null;
 try{const v=Function('"use strict";return ('+e.replace(/(\d+(?:\.\d+)?)%/g,'($1/100)')+')')();return Number.isFinite(v)?v:null}catch(x){return null}}
const UNITS={km:['len',1000],kilometer:['len',1000],kilometers:['len',1000],m:['len',1],meter:['len',1],meters:['len',1],cm:['len',.01],centimeter:['len',.01],centimeters:['len',.01],mm:['len',.001],mi:['len',1609.344],mile:['len',1609.344],miles:['len',1609.344],ft:['len',.3048],foot:['len',.3048],feet:['len',.3048],in:['len',.0254],inch:['len',.0254],inches:['len',.0254],yd:['len',.9144],yard:['len',.9144],yards:['len',.9144],
 kg:['mass',1],kilogram:['mass',1],kilograms:['mass',1],g:['mass',.001],gram:['mass',.001],grams:['mass',.001],lb:['mass',.45359237],lbs:['mass',.45359237],pound:['mass',.45359237],pounds:['mass',.45359237],oz:['mass',.028349523],ounce:['mass',.028349523],ounces:['mass',.028349523],
 l:['vol',1],liter:['vol',1],liters:['vol',1],litre:['vol',1],litres:['vol',1],ml:['vol',.001],cup:['vol',.2365882],cups:['vol',.2365882],gallon:['vol',3.785411784],gallons:['vol',3.785411784],tbsp:['vol',.0147868],tablespoon:['vol',.0147868],tablespoons:['vol',.0147868],tsp:['vol',.00492892],teaspoon:['vol',.00492892],teaspoons:['vol',.00492892],
 mph:['speed',.44704],kph:['speed',.2777778],'km/h':['speed',.2777778]};
const TEMPS={c:'C',celsius:'C',f:'F',fahrenheit:'F',k:'K',kelvin:'K'};
function convert(t){const m=t.match(/(-?[\d.,]+)\s*(?:°\s*)?([a-z/]+)\s+(?:to|in|into)\s+(?:°\s*)?([a-z/]+)/i);if(!m)return null;const v=parseFloat(m[1].replace(/,/g,'')),a=m[2].toLowerCase(),b=m[3].toLowerCase();
 if(TEMPS[a]&&TEMPS[b]){const A=TEMPS[a],B=TEMPS[b];let c=A==='C'?v:A==='F'?(v-32)*5/9:v-273.15;const r=B==='C'?c:B==='F'?c*9/5+32:c+273.15;return `${fmtN(v)}°${A} is ${fmtN(+r.toFixed(1))}°${B}.`}
 const U1=UNITS[a],U2=UNITS[b];if(!U1||!U2)return null;if(U1[0]!==U2[0])return `I can't convert ${a} to ${b}: one measures ${({len:'length',mass:'weight',vol:'volume',speed:'speed'})[U1[0]]} and the other ${({len:'length',mass:'weight',vol:'volume',speed:'speed'})[U2[0]]}. Try two units of the same kind, like miles to km.`;
 return `${fmtN(v)} ${a} is ${fmtN(+(v*U1[1]/U2[1]).toPrecision(5))} ${b}.`}
const HOLI={christmas:[11,25],'new year':[0,1],"new year's":[0,1],halloween:[9,31],"valentine's":[1,14],valentines:[1,14],'independence day':[6,4],'fourth of july':[6,4],'4th of july':[6,4]};
function nextDate(mo,d){const n=new Date();let x=new Date(n.getFullYear(),mo,d);if(x<new Date(n.getFullYear(),n.getMonth(),n.getDate()))x=new Date(n.getFullYear()+1,mo,d);return x}
function parseDay(s){s=s.trim().toLowerCase().replace(/[?.!]/g,'');for(const k in HOLI)if(s.includes(k))return[nextDate(...HOLI[k]),k.replace(/^\w/,c=>c.toUpperCase())];
 const M=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];let m=s.match(/([a-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?/);if(m&&M.includes(m[1].slice(0,3))){const y=m[3]?+m[3]:null,mo=M.indexOf(m[1].slice(0,3)),d=+m[2];return[y?new Date(y,mo,d):nextDate(mo,d),null]}
 m=s.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);if(m){const y=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):null;return[y?new Date(y,+m[1]-1,+m[2]):nextDate(+m[1]-1,+m[2]),null]}return null}
function quickAnswer(t){const s=t.trim(),l=s.toLowerCase().replace(/[’']/g,"'");let m;
 if((m=l.match(/(?:what(?:'s| is)\s+)?(?:a\s+)?([\d.]+)\s*%\s*(?:tip\s+)?(?:of|on)\s+\$?([\d.,]+)/)))return `${m[1]}% of ${l.includes('$')||/tip/.test(l)?usd(+m[2].replace(/,/g,'')):fmtN(+m[2].replace(/,/g,''))} is ${/tip|\$/.test(l)?usd(+m[1]*+m[2].replace(/,/g,'')/100):fmtN(+(+m[1]*+m[2].replace(/,/g,'')/100).toFixed(4))}.`;
 if((m=l.match(/what percent(?:age)? (?:is|of)\s+([\d.,]+)\s+(?:of|is)\s+([\d.,]+)/)))return `${m[1]} is ${fmtN(+(parseFloat(m[1])/parseFloat(m[2])*100).toFixed(2))}% of ${m[2]}.`;
 if((m=l.match(/(?:tip|gratuity)\s+(?:on|for)\s+\$?([\d.,]+)(?:\s+at\s+([\d.]+)\s*%)?/))){const b=+m[1].replace(/,/g,''),p=m[2]?+m[2]:null;if(p)return `A ${p}% tip on ${usd(b)} is ${usd(b*p/100)}, so ${usd(b*(1+p/100))} total.`;return `Tip on ${usd(b)}: 15% is ${usd(b*.15)}, 18% is ${usd(b*.18)}, 20% is ${usd(b*.2)}.`}
 if((m=l.match(/split\s+\$?([\d.,]+)\s+(?:between|by|among|across|for|into|with)\s+(\d+)/)))return `${usd(+m[1].replace(/,/g,''))} split ${m[2]} ways is ${usd(+m[1].replace(/,/g,'')/+m[2])} each.`;
 if((m=l.match(/(?:convert\s+)?(-?[\d.,]+\s*°?\s*[a-z/]+\s+(?:to|in|into)\s+°?[a-z/]+)/))&&/(convert|how many|what is|what's|^-?[\d.])/.test(l)){const c=convert(m[1]);if(c)return c}
 if((m=l.match(/how many days (?:until|till|to|before)\s+(.+)/))||(m=l.match(/days (?:until|till|left until)\s+(.+)/))){const d=parseDay(m[1]);if(d){const n=new Date(),t0=new Date(n.getFullYear(),n.getMonth(),n.getDate()),days=Math.round((d[0]-t0)/864e5);return days===0?`${d[1]||'That'} is today!`:`${days} day${days===1?'':'s'} until ${d[1]||d[0].toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})}.`}}
 if((m=l.match(/what day (?:is|was|will be)\s+(.+)/))){const d=parseDay(m[1]);if(d)return `${d[1]?d[1]+' is on':'It\'s'} ${d[0].toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})}.`}
 if(/^(what(?:'s| is) )?(today'?s date|the date( today)?|today)\??$|what day is (it|today)/.test(l))return `Today is ${new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})}.`;
 if(/^(what(?:'s| is) )?(the )?time( is it)?( now)?\??$|what time is it/.test(l))return `It's ${new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})} where you are.`;
 m=l.replace(/^(what(?:'s| is)|calculate|compute|how much is|solve)\s+/,'').replace(/[=?]+\s*$/,'');const v=safeCalc(m);if(v!==null)return `${m.trim()} = ${fmtN(v)}`;
 return null}

/* ---------- checklists and notes, built here ---------- */
const CHK=[[/flight|trip|travel|vacation|holiday/,['Pick dates and a budget','Compare 3 flight options','Book flights and save the confirmation','Check passport and visa rules','Book a place to stay','Plan airport transport','Pack two days before','Check in online 24 hours before']],
 [/pack/,['Clothes for each day plus one spare','Toiletries and medicine','Phone charger and adapter','ID, passport and cards','Snacks and a water bottle','Headphones','A bag for laundry']],
 [/mov(e|ing)/,['Book movers or a truck','Get boxes and tape','Pack one room at a time','Change your address','Transfer utilities and internet','Pack a first-night box']],
 [/party|birthday|celebration/,['Set a date, time and budget','Make a guest list','Send invites','Plan food and drinks','Decorations','Music playlist','Day-of setup plan']],
 [/interview|job/,['Research the company','Match your experience to the role','Prepare 3 stories with results','Write 3 questions to ask','Plan your outfit and route','Send a thank-you note after']],
 [/grocer|shopping/,['Produce','Protein','Dairy or alternatives','Grains and bread','Snacks','Household items']],
 [/clean/,['Declutter surfaces','Dust top to bottom','Kitchen counters and sink','Bathroom','Vacuum and mop','Take out trash and recycling']],
 [/study|exam|test/,['List every topic','Mark your weakest three','Short daily study blocks','One practice set per topic','Full practice test','Light review the night before']],
 [/wedding/,['Set budget and guest count','Book venue','Book photographer and caterer','Send save-the-dates','Plan outfits','Finalize seating','Confirm vendors one week out']],
 [/launch|business|startup/,['One-line description of the offer','Pick a name and check the domain','Set up a simple website','List 20 people to reach out to','Set a launch date','Track sales weekly']]];
function checklistFor(topic){const s=topic.toLowerCase();const hit=CHK.find(([re])=>re.test(s));return hit?hit[1]:['Write down what "done" looks like','List what you need','Break it into small steps','Set a deadline','Do the first step today','Check progress at the end of the week']}

/* ---------- why it can't, and what will work instead ---------- */
function diagnose(t){const l=t.toLowerCase(),topic=t.replace(/^(please\s+)?(can you\s+|could you\s+|i want to\s+|help me\s+)?/i,'').replace(/[?.!]+$/,'');const online=ONLINE();
 if(/\b(book|order|buy|purchase|reserve|checkout|pay for)\b/.test(l))return{r:`I can't place orders, bookings or payments yet. That needs a store or booking service, and Orion never spends money without a service you've connected and approved. Here's how I can help you get it done:`,opts:[`Make a checklist for ${topic.replace(/^(book|order|buy|purchase|reserve|pay for)\b/i,w=>({book:'booking',order:'ordering',buy:'buying',purchase:'buying',reserve:'reserving','pay for':'paying for'})[w.toLowerCase()]).replace(/^\w/,c=>c.toLowerCase())}`,`Remind me to ${topic.replace(/^\w/,c=>c.toLowerCase())} tomorrow`,`Save a note: ${topic}`]};
 if(/\b(e-?mail|gmail|outlook)\b/.test(l)||/\bsend (a |an )?(message|note|text) to (?!me\b)/.test(l))return{r:online?`Sending email needs Gmail connected, and I'd ask you before anything is sent. You can connect it in Integrations. Meanwhile I can draft it here for you to copy.`:`I can't send email in this preview: sending needs Orion online with Gmail connected, and I always ask before sending. I can still help you write it:`,opts:['Open Integrations',`Remind me to ${topic.replace(/^\w/,c=>c.toLowerCase())} tomorrow`,'Save a note: draft this email']};
 if(/\b(weather|forecast|temperature outside|news|headline|stock|share price|bitcoin|crypto price|score|game tonight|traffic)\b/.test(l))return{r:`That needs live data${online?', and live lookups aren\'t turned on for this Orion yet':', which this preview doesn\'t fetch'}. I won't guess at something that changes by the minute. Here's what works now:`,opts:['Open my News page',`Remind me to check ${/weather|forecast/.test(l)?'the weather':/stock|price|crypto|bitcoin/.test(l)?'the price':/score|game/.test(l)?'the score':'the news'} in an hour`,'Show my morning briefing']};
 if(/^(open|launch|start|play|turn (on|off)|close|quit)\b/.test(l))return{r:`Opening apps, music or devices happens on your computer through the Orion desktop companion, and only for apps you approve. ${online?'You can pair it on the Desktop page.':'It works once Orion is online.'}`,opts:['Open Desktop',`Remind me to ${topic.replace(/^\w/,c=>c.toLowerCase())} later`,'What can you do?']};
 if(/^(who|what|when|where|why|how|which|is|are|was|were|does|do|did|can|could|should|will|would)\b/.test(l)||/\?$/.test(t.trim()))return{r:online?`I couldn't get an answer for that just now. I'd rather say so than guess. Try again in a moment, or let me look into it properly:`:`This preview doesn't include an AI model for open questions, so I won't guess. Once Orion is online, its own AI answers questions like this. For now I can:`,opts:[`Research ${topic.replace(/^\w/,c=>c.toLowerCase())}`,`Remind me to look up ${topic.replace(/^(who|what|when|where|why|how|which)\s+(is|are|was|were|does|do|did)?\s*/i,'').replace(/^\w/,c=>c.toLowerCase())} tonight`,`Save a note: ${topic}`]};
 if(t.trim().split(/\s+/).length<3||!/[aeiou]/i.test(t))return{r:`I didn't quite catch that. It might be a typo. Try one of these, or type / to see everything I can do:`,opts:['What can you do?','Help me organize my week','Make me a meal plan','Show my goals as a chart']};
 return{r:`I'm not sure what you'd like me to do with that. I can turn it into something useful, though:`,opts:[`Make a checklist for ${topic}`,`Remind me to ${topic.replace(/^\w/,c=>c.toLowerCase())} tomorrow`,`Save a note: ${topic}`]}}

brain=(old=>function(a,t,via){const s=String(t||'').trim(),l=s.toLowerCase();
 const q=quickAnswer(s);if(q)return{r:q,acts:[],opts:['What else can you do?']};
 /* things you tell it about yourself or people you know: remember them */
 if(/^(my|i)\b/i.test(s)&&/\b(likes?|loves?|hates?|prefers?|allergic|favorite|birthday is|is allergic|can't eat|don't eat|works at|lives in)\b/i.test(s)&&!/\?$/.test(s)){if(a.learn===false)return{r:"Learning is paused, so I didn't save that. Turn learning back on in Memory if you'd like me to remember things like this.",acts:[],opts:['Show my memory']};a.memory=a.memory||[];a.memory.unshift({id:uid(),text:s.replace(/^\w/,c=>c.toUpperCase()).replace(/[.!]*$/,''),cat:/^my\b/i.test(s)?'Person':'Preference',at:Date.now()});save();return{r:`Got it, I'll remember that. You can change it anytime in Memory.`,acts:['Remembered'],opts:['Show my memory']}}
 let m;
 if((m=s.match(/^(?:make|create|build|give me|write)\s+(?:me\s+)?(?:a\s+)?(?:check\s?list|to-?do list|todo list|packing list|list)\s+(?:for|to|about|of)?\s*(.+)$/i))||(m=s.match(/^(?:what do i need|checklist)\s+(?:for|to)\s+(.+)$/i))){
  const topic=m[1].replace(/[?.!]+$/,''),items=checklistFor(s),title=topic.replace(/^\w/,c=>c.toUpperCase());
  const p=addPanel(a,'check',via,{title:/pack/i.test(s)&&!/pack/i.test(title)?'Packing: '+title:title,data:{items:items.map(x=>({t:x,done:false}))}});save();
  return{r:`Here's a checklist for ${topic}: ${items.length} steps, on your screen. Tick them off as you go.`,acts:[`Checklist: ${items.length} items`],pid:p.id,opts:['Turn that into a timeline',`Remind me about ${topic} tomorrow`,'Make that bigger']}}
 if((m=s.match(/^(?:save|take|make|add)\s+(?:a\s+)?note[:\s]+(.+)$/i))||(m=s.match(/^note(?: that)?[:\s]+(.+)$/i))){const txt=m[1].trim();a.memory=a.memory||[];a.memory.unshift({id:uid(),text:txt,cat:'Note',at:Date.now()});save();return{r:`Saved to your notes: "${txt.slice(0,120)}". Find it in Memory anytime.`,acts:['Note saved'],opts:['Show my memory','Remind me about this tomorrow']}}
 if(/^try again$/i.test(s)){const last=[...a.chat].reverse().find(x=>x.retry);if(last){const t2=last.retry;delete last.retry;return brain(a,t2,via)}}
 if(/^open help$/i.test(s)){setTimeout(()=>location.hash='ideas',400);return{r:'Opening help. Tell us what happened and we\'ll look into it.',acts:[]}}
 if(/^open integrations$/i.test(s)){setTimeout(()=>location.hash='integrations',400);return{r:'Opening Integrations.',acts:[]}}
 if(/^open desktop$/i.test(s)){setTimeout(()=>location.hash='desktop',400);return{r:'Opening Desktop.',acts:[]}}
 if(/^open my news page$/i.test(s)){setTimeout(()=>location.hash='news',400);return{r:'Opening News.',acts:[]}}
 if(/^show my memory$/i.test(s)){setTimeout(()=>location.hash='memory',400);return{r:'Opening Memory.',acts:[]}}
 /* live-data questions: explain instead of a research placeholder */
 if(!ONLINE()&&/\b(weather|forecast|news today|stock price|share price|bitcoin|score)\b/i.test(l)){const d=diagnose(s);if(d)return{...d,acts:[],om:'open'}}
 const res=old(a,t,via);
 const fallback=/^(I'm not sure I caught that|I can't do that one yet)/.test(res.r||'');
 if(fallback){const d=diagnose(s);if(d)return{r:d.r,acts:[],opts:d.opts||res.opts,om:'open'}}
 return res})(brain);

/* ---------- online: errors always explain the cause and the fix ---------- */
const errHelp=(status,msg)=>status===429?{r:"I'm getting a lot of requests right now, so I paused for a moment to stay fast for everyone. Try again in a minute. Meanwhile I can still set reminders, notes and checklists.",opts:['Show my tasks','Make a checklist for today']}
 :status===423?{r:'Orion is stopped, so I can\'t run tasks. Resume from the Desktop page and try again.',opts:['Open Desktop']}
 :status===0||status===undefined?{r:"I couldn't reach Orion's server. Check your internet connection, then try again. Reminders, notes and checklists still work here.",opts:['Show my tasks','Make a checklist for today']}
 :{r:`Something went wrong on my side${msg?` (${msg})`:''}. Try again in a moment. If it keeps happening, tell us in Suggest a feature → Get help.`,opts:['Try again','Open help']};
window.API_ASSIST_ERR=errHelp;
