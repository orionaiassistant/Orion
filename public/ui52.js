/* ui52: voice mode that just works, and a cleaner chat.
   1. Voice mode reads Orion's real reply, never the "thinking" placeholder (that was the stray "slz7c2k").
   2. iPhone audio: the first tap unlocks one shared player, so replies are heard even though they arrive later.
   3. Clear controls: the main button says what it will do (Tap to talk, Listening, Stop, Interrupt), Mute is obvious, Speed shows its value.
   4. "Orion noticed" is gone; the chat never drags sideways on a phone. */

/* ---------- 1. speak the real reply ---------- */
const isPlaceholder=m=>typeof SRV_MARK!=='undefined'&&String(m.t||'').startsWith(SRV_MARK);
vmAsk=function(t){const a=A();if(!a)return;vmSet('thinking');const n=a.chat.length,tok=++VM.tok;const or=document.querySelector('.vm-orion');if(or)or.textContent='';
 try{converse(t,'voice')}catch(e){}
 const t0=Date.now(),poll=()=>{if(tok!==VM.tok||!VM.on)return;const r=a.chat.slice(n).reverse().find(m=>m.w==='j'&&m.t&&!isPlaceholder(m));
  if(r){vmSpeak(r.t,tok);return}if(Date.now()-t0>30e3){vmSet('error','That took too long. Tap the orb to try again.');return}setTimeout(poll,90)};poll()};

/* ---------- 2. iPhone: unlock audio on the first tap and reuse that player ---------- */
const OrigAudio=window.Audio;let VM_PLAYER=null;
const silentWav=(()=>{const n=800,b=new ArrayBuffer(44+n),v=new DataView(b),w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);for(let i=0;i<n;i++)v.setUint8(44+i,128);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))})();
function vmUnlock(){if(VM_PLAYER)return;try{const a=new OrigAudio();a.setAttribute('playsinline','');a.preload='auto';a.src=silentWav;const p=a.play();if(p&&p.catch)p.catch(()=>{});VM_PLAYER=a}catch(e){}}
window.Audio=function(src){if(VM_PLAYER&&typeof VM!=='undefined'&&VM.on){const a=VM_PLAYER;a.onended=a.onerror=a.onpause=a.onplay=null;try{a.pause()}catch(e){}a.src=src||'';a.playbackRate=1;a.volume=1;return a}return new OrigAudio(src)};
window.Audio.prototype=OrigAudio.prototype;
for(const k of ['vmopen','vmtap','vmmute']){const f=ACT[k];if(f)ACT[k]=function(){vmUnlock();return f.apply(this,arguments)}}
document.addEventListener('pointerdown',e=>{if(e.target.closest('[data-a="vmopen"],.vm'))vmUnlock()},true);

/* ---------- 3. controls that say what they do ---------- */
const VM_MAIN={idle:['mic','Tap to talk'],listening:['mic','Listening'],thinking:['stop','Stop'],speaking:['stop','Interrupt'],error:['mic','Try again']};
function vmControls(){const b=document.querySelector('.vm-main');if(!b)return;const st=VM.muted?'muted':(VM.st||'idle'),m=VM.muted?['mic','Muted']:(VM_MAIN[st]||VM_MAIN.idle);
 b.dataset.st=st;b.querySelector('.vm-i').innerHTML=ic(m[0],22);b.querySelector('em').textContent=m[1];b.setAttribute('aria-label',m[1]);
 const mu=document.querySelector('[data-a="vmmute"]');if(mu){mu.classList.toggle('on',!!VM.muted);mu.querySelector('.vm-i').innerHTML=ic(VM.muted?'micoff':'mic',20);mu.querySelector('em').textContent=VM.muted?'Unmute':'Mute'}}
Object.assign(ICP,{micoff:'M3 3l18 18M9 9v2a3 3 0 0 0 5.1 2.1M15 9.3V5a3 3 0 0 0-5.9-.8M19 11a7 7 0 0 1-1.2 3.9M5 11a7 7 0 0 0 11.4 5.4M12 18v3'});
vmSet=(old=>function(){const r=old.apply(this,arguments);try{vmControls()}catch(e){}return r})(vmSet);
for(const k of ['vmmute','vmtap']){const f=ACT[k];if(f)ACT[k]=function(){const r=f.apply(this,arguments);setTimeout(()=>{try{vmControls()}catch(e){}},0);return r}}
if(ACT.vmspeed){const f=ACT.vmspeed;ACT.vmspeed=function(b){const r=f.apply(this,arguments);const n=b&&b.querySelector('.vm-sp');if(n){n.classList.remove('bump');void n.offsetWidth;n.classList.add('bump')}toast(`Speaking speed ${VM.speed}×`);return r}}
vmHTML=(old=>function(){return old()})(vmHTML);
new MutationObserver(()=>{if(document.querySelector('.vm-main:not([data-st])'))try{vmControls()}catch(e){}}).observe(document.body,{childList:true,subtree:true});
render();
