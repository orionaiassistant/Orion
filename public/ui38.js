/* ui38: Orion, light edition.
   - clean white look (Apple/Meta-style): the light design tokens are back on, with a calm background
   - a real brand mark: the "O" ring crossed by Orion's Belt, used in the nav, footer, app and icons
   - the Plus assistant is called Orion 2
   - Voice mode: talk to Orion hands-free. It listens, answers out loud sentence by sentence as soon as the
     first sentence is ready, shows live captions, and stops the moment you start talking (barge-in). */

/* ---------- brand mark ---------- */
Object.assign(ICP,{stop:'M7 7h10v10H7z'});
let BMK=0;
function brandMark(z=28){const k='bm'+(++BMK),c=32,d=[.819,-.574],q=7.6,p1=[c-q*d[0],c-q*d[1]],p3=[c+q*d[0],c+q*d[1]];
 const star=(x,y,s)=>`<path d="M${x} ${y-s}C${x+s*.18} ${y-s*.18} ${x+s*.18} ${y-s*.18} ${x+s} ${y}C${x+s*.18} ${y+s*.18} ${x+s*.18} ${y+s*.18} ${x} ${y+s}C${x-s*.18} ${y+s*.18} ${x-s*.18} ${y+s*.18} ${x-s} ${y}C${x-s*.18} ${y-s*.18} ${x-s*.18} ${y-s*.18} ${x} ${y-s}Z"/>`;
 return `<svg class="bmk" width="${z}" height="${z}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${k}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2F6BFF"/><stop offset=".5" stop-color="#1D3FB8"/><stop offset="1" stop-color="#0B1736"/></linearGradient>
 <radialGradient id="${k}c"><stop offset="0" stop-color="#7DB4FF" stop-opacity=".55"/><stop offset="1" stop-color="#7DB4FF" stop-opacity="0"/></radialGradient><radialGradient id="${k}h" cx="30%" cy="22%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
 <rect width="64" height="64" rx="16" fill="url(#${k}g)"/><rect width="64" height="64" rx="16" fill="url(#${k}h)"/><circle cx="32" cy="32" r="15" fill="url(#${k}c)"/>
 <circle cx="${c}" cy="${c}" r="17.5" fill="none" stroke="#fff" stroke-width="5.2"/>
 <g fill="#fff">${star(p1[0],p1[1],3.6)}${star(c,c,5)}${star(p3[0],p3[1],3.6)}</g></svg>`}
const swapBrand=()=>document.querySelectorAll('.brand').forEach(b=>{const o=b.querySelector(':scope > .nx, :scope > .orbl');if(o&&!b.querySelector('.bmk'))o.outerHTML=brandMark(+(parseFloat(o.style.getPropertyValue('--z'))||26)+4)});
new MutationObserver(()=>swapBrand()).observe(document.getElementById('root'),{childList:true,subtree:true});

/* ---------- light, calm background ---------- */
skyStart=function(){const c=document.querySelector('.lh2 .hsky');if(c)c.remove()};
if(typeof S==='object'&&S&&S.assistants)S.assistants.forEach(a=>{if(a.name==='Lyra'||a.name==='Rigel')a.name='Orion 2'});

/* ---------- Voice mode ---------- */
const VM={on:false,st:'idle',rec:null,au:null,q:[],tok:0,stream:null,ctx:null,an:null,raf:0,muted:false,last:''};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function vmHTML(){const a=A(),md=curSig(),v=(VOICES.find(x=>x[0]===(a&&a.voice))||VOICES[0]);
 return `<div class="vm" role="dialog" aria-modal="true" aria-label="Voice mode"><div class="vm-top"><span class="vm-chip">${ic(md.icon,13)} ${md.name}</span><span class="vm-chip">${ic('mic',13)} ${v[1]} voice</span><button class="vm-x" data-a="vmend" aria-label="End voice mode">${ic('x',20)}</button></div>
 <div class="vm-orb" data-a="vmtap">${mark('idle',260,true)}</div><p class="vm-st" aria-live="polite">Starting…</p>
 <div class="vm-cap"><p class="vm-you"></p><p class="vm-orion"></p></div>
 <div class="vm-ctl"><button class="vm-b" data-a="vmmute" aria-pressed="false"><i class="vm-i">${ic('mic',20)}</i><em>Mute</em></button><button class="vm-b vm-main" data-a="vmtap"><i class="vm-i">${ic('stop',20)}</i><em>Interrupt</em></button><button class="vm-b" data-a="vmend"><i class="vm-i">${ic('x',20)}</i><em>End</em></button></div>
 <p class="vm-hint">Talk naturally. Start speaking anytime to interrupt. Everything is written in your chat too.</p></div>`}
function vmSet(st,txt){VM.st=st;const o=document.querySelector('.vm-orb .nx');if(o)for(const s of NX_STATES)o.classList.toggle('s-'+s,s===({listening:'listening',thinking:'thinking',speaking:'speaking',idle:'idle',error:'error'}[st]||'idle'));
 const e=document.querySelector('.vm-st');if(e)e.textContent=txt||({listening:'Listening…',thinking:'Thinking…',speaking:'Speaking · start talking to interrupt',idle:'Tap the orb to talk'}[st]||'')}
async function vmOpen(){if(VM.on)return;if(!S||!S.user){location.hash='orion';setTimeout(vmOpen,600);return}VM.on=true;document.body.insertAdjacentHTML('beforeend',vmHTML());document.documentElement.classList.add('vm-open');
 try{VM.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});VM.ctx=new (window.AudioContext||window.webkitAudioContext)();const src=VM.ctx.createMediaStreamSource(VM.stream);VM.an=VM.ctx.createAnalyser();VM.an.fftSize=512;src.connect(VM.an);vmMeter()}
 catch(e){vmSet('error','Orion needs microphone access for voice mode. Allow it in your browser settings, or type instead.');return}
 if(!SR&&!ONLINE()){vmSet('error','This browser can\'t turn speech into text on its own. Try Chrome or Safari, or type instead.');return}
 vmListen()}
function vmClose(){VM.on=false;VM.tok++;vmStopAudio();try{VM.rec&&VM.rec.abort()}catch(e){}cancelAnimationFrame(VM.raf);try{VM.stream&&VM.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{VM.ctx&&VM.ctx.close()}catch(e){}VM.stream=VM.ctx=VM.an=null;document.querySelector('.vm')?.remove();document.documentElement.classList.remove('vm-open')}
/* mic level drives the orb, and starting to talk while Orion speaks interrupts it */
let VM_LOUD=0;
function vmMeter(){if(!VM.an)return;const b=new Uint8Array(VM.an.fftSize);VM.an.getByteTimeDomainData(b);let s=0;for(const x of b){const v=(x-128)/128;s+=v*v}const rms=Math.sqrt(s/b.length);
 const o=document.querySelector('.vm-orb .nx');if(o)o.style.setProperty('--lvl',Math.min(1,rms*6).toFixed(3));
 if(VM.st==='speaking'&&!VM.muted){VM_LOUD=rms>.075?VM_LOUD+1:Math.max(0,VM_LOUD-1);if(VM_LOUD>14){VM_LOUD=0;vmInterrupt()}}
 VM.raf=requestAnimationFrame(vmMeter)}
function vmInterrupt(){VM.tok++;vmStopAudio();vmListen()}
function vmStopAudio(){VM.q=[];try{VM.au&&VM.au.pause()}catch(e){}VM.au=null;try{speechSynthesis.cancel()}catch(e){}}
/* listening: browser speech recognition with live captions; ends the turn after a short pause */
function vmListen(){if(!VM.on)return;if(VM.muted){vmSet('idle','Muted. Tap Mute again to talk.');return}vmSet('listening');const you=document.querySelector('.vm-you');if(you)you.textContent='';
 if(!SR){vmRecord();return}
 try{VM.rec&&VM.rec.abort()}catch(e){}const r=new SR();VM.rec=r;r.lang=navigator.language||'en-US';r.interimResults=true;r.continuous=false;let fin='';
 r.onresult=e=>{let t='';for(const x of e.results){t+=x[0].transcript;if(x.isFinal)fin=t}if(you)you.textContent=t};
 r.onerror=e=>{if(e.error==='no-speech'||e.error==='aborted'){if(VM.on&&VM.st==='listening')setTimeout(vmListen,250);return}vmSet('error','I couldn\'t hear that. Tap the orb to try again.')};
 r.onend=()=>{const t=(fin||you?.textContent||'').trim();if(!VM.on||VM.st!=='listening')return;if(t)vmAsk(t);else setTimeout(vmListen,200)};
 try{r.start()}catch(e){}}
/* no browser speech recognition: record a short clip and let the server transcribe it */
async function vmRecord(){if(!VM.stream||typeof MediaRecorder==='undefined'){vmSet('error','Voice input isn\'t supported in this browser. Please type instead.');return}
 const rec=new MediaRecorder(VM.stream),chunks=[];rec.ondataavailable=e=>chunks.push(e.data);let quiet=0,spoke=false;const tok=VM.tok;
 const chk=setInterval(()=>{const b=new Uint8Array(VM.an.fftSize);VM.an.getByteTimeDomainData(b);let s=0;for(const x of b){const v=(x-128)/128;s+=v*v}const rms=Math.sqrt(s/b.length);if(rms>.05){spoke=true;quiet=0}else if(spoke)quiet++;if((spoke&&quiet>9)||tok!==VM.tok){clearInterval(chk);try{rec.stop()}catch(e){}}},100);
 rec.onstop=async()=>{if(tok!==VM.tok||!spoke){if(VM.on&&tok===VM.tok)vmListen();return}vmSet('thinking','Transcribing…');
  try{const r=await fetch((window.ORION_API||'')+'/api/voice/listen',{method:'POST',credentials:'include',headers:{'Content-Type':rec.mimeType||'audio/webm','X-Orion':'1'},body:new Blob(chunks,{type:rec.mimeType||'audio/webm'})});const j=await r.json();if(!r.ok)throw new Error(j.error||'');const t=(j.text||'').trim();document.querySelector('.vm-you').textContent=t;t?vmAsk(t):vmListen()}catch(e){vmSet('error','I couldn\'t hear that. Tap the orb to try again.')}};
 rec.start()}
/* thinking: the same brain as the chat; the reply lands in the chat transcript too */
function vmAsk(t){const a=A();if(!a)return;vmSet('thinking');const n=a.chat.length,tok=++VM.tok;const or=document.querySelector('.vm-orion');if(or)or.textContent='';
 try{converse(t,'voice')}catch(e){}
 const t0=Date.now(),poll=()=>{if(tok!==VM.tok||!VM.on)return;const r=a.chat.slice(n).reverse().find(m=>m.w==='j'&&m.t);if(r){vmSpeak(r.t,tok);return}if(Date.now()-t0>25e3){vmSet('error','That took too long. Tap the orb to try again.');return}setTimeout(poll,90)};poll()}
/* speaking: sentence by sentence, the first one starts as soon as it is ready, the next is fetched while the first plays */
function sentences(t){return String(t).replace(/\s+/g,' ').match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g)?.map(s=>s.trim()).filter(Boolean)||[t]}
async function vmSpeak(text,tok){const or=document.querySelector('.vm-orion');if(or)or.textContent=text;const parts=sentences(text).reduce((acc,s)=>{if(acc.length&&acc[acc.length-1].length<60)acc[acc.length-1]+=' '+s;else acc.push(s);return acc},[]);
 vmSet('speaking');const a=A(),voice=a&&a.voice,mode=typeof SIGM==='string'?SIGM:'standard';
 const fetchPart=p=>fetch((window.ORION_API||'')+'/api/voice',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json','X-Orion':'1'},body:JSON.stringify({text:p,voice,mode})}).then(r=>r.ok?r.blob():null).catch(()=>null);
 if(ONLINE()){let next=fetchPart(parts[0]);for(let i=0;i<parts.length;i++){const blob=await next;if(tok!==VM.tok)return;next=i+1<parts.length?fetchPart(parts[i+1]):null;if(!blob){await vmDevice(parts.slice(i).join(' '),tok);break}
   const url=URL.createObjectURL(blob),au=new Audio(url);VM.au=au;await new Promise(res=>{au.onended=au.onerror=au.onpause=res;au.play().catch(res)});URL.revokeObjectURL(url);if(tok!==VM.tok)return}}
 else await vmDevice(text,tok);
 if(tok===VM.tok&&VM.on)vmListen()}
function vmDevice(text,tok){return new Promise(res=>{if(!('speechSynthesis' in window))return res();const p=VPROF[(A()||{}).voice]||VPROF.bright,u=new SpeechSynthesisUtterance(text),pv=vpick(p.g);if(pv)u.voice=pv;u.pitch=p.pitch;u.rate=p.rate;u.onend=u.onerror=()=>res();speechSynthesis.speak(u);const w=setInterval(()=>{if(tok!==VM.tok){clearInterval(w);speechSynthesis.cancel();res()}if(!speechSynthesis.speaking){clearInterval(w);res()}},150)})}
Object.assign(ACT,{vmopen:()=>vmOpen(),vmend:()=>vmClose(),vmtap:()=>{if(VM.st==='speaking'||VM.st==='thinking')vmInterrupt();else vmListen()},
 vmmute:b=>{VM.muted=!VM.muted;b.setAttribute('aria-pressed',VM.muted);b.querySelector('em').textContent=VM.muted?'Unmute':'Mute';if(VM.muted){try{VM.rec&&VM.rec.abort()}catch(e){}vmSet('idle','Muted. Tap Unmute to talk.')}else vmListen()}});
document.addEventListener('keydown',e=>{if(VM.on&&e.key==='Escape')vmClose()});
/* entry point: the dock's "Call" button (talk to Orion right here) now opens Voice mode, labeled Talk */
ACT.callme=(old=>b=>{if(b&&b.dataset&&b.dataset.v==='device'){vmOpen();return}return old(b)})(ACT.callme);
new MutationObserver(()=>document.querySelectorAll('[data-a=callme][data-v=device]:not([data-vm])').forEach(b=>{b.dataset.vm=1;b.title='Talk to Orion (voice mode)';const t=[...b.childNodes].find(n=>n.nodeType===3&&n.textContent.trim()==='Call');if(t)t.textContent=' Talk'})).observe(document.getElementById('root'),{childList:true,subtree:true});
brain=(old=>function(a,t,via){if(/^(voice mode|talk to me|let'?s talk|start voice( mode)?|talk mode)$/i.test(String(t).trim())){setTimeout(vmOpen,300);return{r:'Opening voice mode. Just start talking.',acts:['Voice mode']}}return old(a,t,via)})(brain);

/* ---------- landing: the voice section ---------- */
function voiceSec(){return `<section class="band lvoice" id="voice"><div class="wrap"><div class="lv-g">
 <div class="lv-t" data-rv><span class="eyebrow">Voice</span><h2>Talk to Orion like you'd talk to a person.</h2><p class="sub">Tap Talk and just speak. Orion answers out loud right away, and you can cut in anytime, the way a real conversation works.</p>
 <ul class="lv-l"><li>${ic('bolt',18)}<span><b>Starts answering fast.</b> Orion speaks its first sentence while it prepares the rest.</span></li>
 <li>${ic('mic',18)}<span><b>Interrupt anytime.</b> Start talking and Orion stops to listen.</span></li>
 <li>${ic('chat',18)}<span><b>Live captions and a transcript.</b> Every spoken word is also written in your chat.</span></li>
 <li>${ic('sparkle',18)}<span><b>Four voices, four moods.</b> Pick a voice; each mode changes how Orion sounds and speaks.</span></li></ul>
 <div class="lv-v">${VOICES.map(v=>`<button class="lv-vb" data-a="lvplay" data-v="${v[0]}">${ic('play',14)}<b>${v[1]}</b><span>${v[2].split(' · ')[0]}</span></button>`).join('')}</div>
 <p class="small lv-n">Previews here use your device's voice. Inside Orion you hear Orion's own voices.</p></div>
 <div class="lv-demo" data-rv aria-hidden="true"><div class="lv-orb">${mark('speaking',220)}</div><div class="lv-cap"><p class="y">"What's my day look like?"</p><p class="o">You have three things today. First up, the dentist at noon…</p><span class="lv-int">${ic('mic',12)} You started talking · Orion stopped to listen</span></div></div>
 </div></div></section>`}
ACT.lvplay=b=>{const v=b.dataset.v;document.querySelectorAll('.lv-vb.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');voiceSay("Hi, I'm Orion. I can plan your day, remember what matters, and keep everything on track.",v,()=>b.classList.remove('on'))};
landing=(old=>function(){let h=old();const [,,fe]=secOf(h,'features');if(fe>0&&!h.includes('id="voice"'))h=h.slice(0,fe)+voiceSec()+h.slice(fe);
 h=h.replace('data-v="features">Features</a>','data-v="features">Features</a><a class="tl" href="#home" data-a="lgo" data-v="voice">Voice</a>');return h})(landing);
render();
