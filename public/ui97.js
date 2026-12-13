/* ui97: voice time limit. When today's voice time is used up, Orion says so once,
   closes voice mode and carries on in chat (which has no limit). */
(()=>{
const KEY='orion.voiceOut',today=()=>new Date().toISOString().slice(0,10);
const out=()=>{try{return localStorage.getItem(KEY)===today()}catch(e){return false}};
let shown=false;
function voiceOut(msg){try{localStorage.setItem(KEY,today())}catch(e){}
 try{VM.tok++}catch(e){}try{vmStopAudio()}catch(e){}try{speechSynthesis.cancel()}catch(e){}
 if(!shown){shown=true;try{toast(msg||"That's today's voice time. Let's keep going in chat, it's unlimited.")}catch(e){}}
 try{vmClose()}catch(e){}setTimeout(()=>{try{const c=document.querySelector('#composer textarea,#composer input,.composer textarea');c&&c.focus()}catch(e){}},300)}
const f0=window.fetch.bind(window);
window.fetch=async function(u,o){const url=typeof u==='string'?u:(u&&u.url)||'';
 if(/\/api\/voice$/.test(url)&&out()){voiceOut();return new Response('{}',{status:429})}
 const r=await f0(u,o);
 if(r.status===429&&/\/api\/voice$/.test(url)){try{const j=await r.clone().json();if(j&&j.code==='voice_daily')voiceOut(j.error)}catch(e){}}
 return r};
/* opening voice mode after the limit: explain instead of starting */
if(typeof vmOpen==='function')vmOpen=(old=>function(){if(ONLINE()&&out()){voiceOut();return}return old.apply(this,arguments)})(vmOpen);
})();
try{render()}catch(e){}
