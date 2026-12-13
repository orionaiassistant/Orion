/* ui98: Orion's voice is male everywhere, starts speaking sooner, and greets you first.
   1. Device-voice fallback uses a male voice.
   2. The first spoken piece is short (cut at the first comma or ~8 words) so audio starts sooner.
   3. Opening voice mode: Orion says a short hello, then listens. */
(()=>{
if(typeof VPROF==='object'){VPROF.orion={g:'m',pitch:.94,rate:1};VPROF.bright=VPROF.orion}
/* short first piece: sentences() feeds vmSpeak; split a long first sentence */
if(typeof sentences==='function'){const s0=sentences;sentences=function(t){const a=s0(t);if(!a.length)return a;const f=a[0];
 if(f.length>60){const m=f.match(/^(.{18,60}?[,;:])\s+(.+)$/);if(m)return [m[1],m[2],...a.slice(1)];
  const w=f.split(' ');if(w.length>12)return [w.slice(0,8).join(' '),w.slice(8).join(' '),...a.slice(1)]}
 return a}}
/* greeting */
const first=()=>{try{const n=(S&&S.user&&(S.user.name||S.user.username)||'').trim().split(/\s+/)[0];return n&&n.length<20?n:''}catch(e){return''}};
function hello(){const n=first(),h=new Date().getHours();
 const part=h<5?'':h<12?'Good morning':h<17?'Good afternoon':'Good evening';
 const opts=[`${part?part+(n?', '+n:''):'Hey'+(n?' '+n:'')}. I'm here. What can I do for you?`,`Hey${n?' '+n:''}, I'm listening. What's on your mind?`,`${part||'Hi'}${n?', '+n:''}. What should we take care of?`];
 return opts[Math.floor(Date.now()/86400000)%opts.length]}   // same line all day, so it plays instantly from the cache
let greet=false;
if(typeof vmOpen==='function')vmOpen=(old=>function(){if(!VM.on)greet=true;return old.apply(this,arguments)})(vmOpen);
if(typeof vmListen==='function')vmListen=(old=>function(){if(greet&&VM.on){greet=false;const tok=VM.tok;try{const m=document.querySelector('.vm-orion');if(m)m.textContent=''}catch(e){}
  return vmSpeak(hello(),tok)}greet=false;return old.apply(this,arguments)})(vmListen);
})();
try{render()}catch(e){}
