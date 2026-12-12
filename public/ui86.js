/* ui86: Orion answers what you actually said.
   - Online, anything that isn't a concrete action (a reminder saved, a goal logged, a panel built) goes to Orion's AI,
     so canned offline replies (like reading out briefings) never answer a real question.
   - Voice mode keeps a flowing transcript, like a chat, instead of replacing one line with the next. */
(()=>{
const MARK=typeof SRV_MARK!=='undefined'?SRV_MARK:'⁣';
const ACTS={'reminders.add':'Reminder saved','goals.log':'Goal progress logged','memory.save':'Remembered','calendar.create':'Calendar event added'};
brain=(old=>function(a,t,via){const res=old.apply(this,arguments);
 if(!ONLINE()||!res||String(res.r||'').startsWith(MARK)||(res.acts&&res.acts.length)||res.pid)return res;
 const id=Math.random().toString(36).slice(2,9),fallback={...res};
 const hist=a.chat.filter(m=>(m.w==='u'||m.w==='j')&&!String(m.t||'').startsWith(MARK)).slice(-9,-1).map(m=>({role:m.w==='u'?'user':'assistant',content:String(m.t||'').slice(0,2000)}));
 const finish=r=>{const m=a.chat.find(x=>x.t===MARK+id);if(!m)return;
  if(r&&r.mode==='model'&&r.reply){m.t=r.reply;m.srv=1;m.acts=[...(r.done||[]).map(d=>ACTS[d.tool]||'Done'),...(r.pending||[]).map(p=>'Waiting for your OK: '+(p.title||''))]}
  else{m.t=fallback.r;m.opts=fallback.opts}
  try{save();rMsgs();ORB.set('done')}catch(e){}};
 API('/api/assist',{method:'POST',body:{text:t,history:hist,mode:typeof SIGM!=='undefined'?SIGM:undefined,via}}).then(finish).catch(()=>finish(null));
 setTimeout(()=>{try{ORB.set('thinking')}catch(e){}},0);return {r:MARK+id,acts:[]}})(brain);

/* voice mode: a running transcript */
function logTurn(){const you=document.querySelector('.vm-you'),or=document.querySelector('.vm-orion'),cap=document.querySelector('.vm-cap');if(!cap)return;
 let log=cap.querySelector('.vm-log');if(!log){log=document.createElement('div');log.className='vm-log';cap.prepend(log)}
 const y=(you?.textContent||'').trim(),o=(or?.textContent||'').trim();if(!y&&!o)return;
 if(y)log.insertAdjacentHTML('beforeend',`<p class="vl-you">${esc(y)}</p>`);if(o)log.insertAdjacentHTML('beforeend',`<p class="vl-or">${esc(o)}</p>`);
 while(log.children.length>8)log.firstElementChild.remove();
 if(you)you.textContent='';if(or)or.textContent='';log.scrollTop=log.scrollHeight}
// when a new turn starts listening, move the last exchange up into the transcript
vmListen=(old=>function(){try{const or=document.querySelector('.vm-orion');if(or&&or.textContent.trim())logTurn()}catch(e){}return old.apply(this,arguments)})(vmListen);
})();
