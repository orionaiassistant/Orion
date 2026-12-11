/* ui59: voice fixes found by simulated conversations.
   A recognizer that has been replaced can still fire "ended" or "result" a moment later.
   Before, that stale signal restarted listening and cut off what you were saying (after Unmute or Interrupt).
   Now only the current recognizer can act. A failed answer also gets a spoken, friendly retry. */
vmListen=function(prefill){if(!VM.on)return;if(VM.muted){vmSet('idle','Muted. Tap Unmute to talk.');return}prefill=typeof prefill==='string'?prefill:'';
 vmSet('listening',prefill?'Go ahead, I stopped.':undefined);const you=document.querySelector('.vm-you');if(you)you.textContent=prefill;
 if(!SR){vmRecord();return}
 const old=VM.rec;VM.rec=null;try{old&&old.abort()}catch(e){}
 const r=new SR();VM.rec=r;r.lang=navigator.language||'en-US';r.interimResults=true;r.continuous=true;let text=prefill,timer=null,done=false,t0=Date.now();
 const live=()=>VM.rec===r&&VM.on;
 const again=ms=>setTimeout(()=>{if(live()&&VM.st==='listening'&&!VM.muted)vmListen('')},ms);
 const finish=()=>{if(done||!live())return;done=true;clearTimeout(timer);try{r.stop()}catch(e){}const t=text.trim();if(VM.st!=='listening')return;if(t)vmAsk(t);else again(200)};
 r.onresult=e=>{if(!live())return;let t='';for(const x of e.results)t+=x[0].transcript;text=(prefill?prefill+' ':'')+t.trim();if(you)you.textContent=text;clearTimeout(timer);timer=setTimeout(finish,vEndDelay(text));if(Date.now()-t0>45e3)finish()};
 r.onerror=e=>{if(!live())return;if(e.error==='no-speech'||e.error==='aborted'){if(!done&&VM.st==='listening'&&!text.trim()){done=true;again(250)}return}
  if(e.error==='not-allowed'||e.error==='service-not-allowed'){vmSet('error','Orion needs microphone access. Allow it in your browser settings, then tap to try again.');return}
  vmSet('error','I couldn\'t hear that. Tap the orb to try again.')};
 r.onend=()=>{if(!live()||done)return;if(text.trim())finish();else if(VM.st==='listening'){done=true;again(200)}};
 if(prefill)timer=setTimeout(finish,vEndDelay(prefill)+400);
 try{r.start()}catch(e){}};
/* if the answer never arrives, say so out loud and keep the conversation going */
vmAsk=(old=>function(t){const r=old.apply(this,arguments);const tok=VM.tok,t0=Date.now();
 const chk=()=>{if(tok!==VM.tok||!VM.on)return;if(VM.st==='error'){const a=A(),last=a&&[...a.chat].reverse().find(m=>m.w==='j');return}
  if(VM.st!=='thinking')return;if(Date.now()-t0>12e3){VM.tok++;vmSpeak('Sorry, I\'m having trouble connecting right now. Try asking again in a moment.',VM.tok);return}setTimeout(chk,500)};setTimeout(chk,500);return r})(vmAsk);
