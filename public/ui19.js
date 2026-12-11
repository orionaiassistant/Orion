/* ui19: Connected Intelligence (optional outside AI providers) and the online chat path.
   Orion works with no outside account or key. Providers are an optional upgrade in Settings. */

const PROV=[
 {id:'anthropic',name:'Claude',maker:'Anthropic',mono:'Cl',enables:'Careful writing, long documents and step-by-step reasoning.',keysUrl:'https://platform.claude.com/settings/keys',console:'Claude Console',keyHint:'Starts with sk-ant-'},
 {id:'openai',name:'ChatGPT models',maker:'OpenAI',mono:'Op',enables:'Fast all-round answers, tools and structured planning.',keysUrl:'https://platform.openai.com/api-keys',console:'OpenAI Platform',keyHint:'Starts with sk-'},
 {id:'gemini',name:'Gemini',maker:'Google',mono:'Ge',enables:'Very long context and quick research summaries.',keysUrl:'https://aistudio.google.com/apikey',console:'Google AI Studio',keyHint:'From Google AI Studio'}];
const MODES=[['orion','Orion only','Uses Orion\'s own AI. Nothing leaves Orion. No keys needed.'],['enhanced','Orion Enhanced','Orion picks a connected provider when it would give a better answer.'],['custom','Custom','You choose which providers Orion may use and which comes first.']];
let CI=null,CI_OPEN=null,CI_HELP=null,CI_MSG={};
const ciLoad=()=>{if(!ONLINE()||CI)return;API('/api/ai').then(r=>{CI=r;rerender()}).catch(()=>{CI={err:true}})};
const ciPrefs=()=>ONLINE()?(CI&&CI.prefs)||{mode:'orion'}:{mode:'orion'};
const helpPrompt=p=>`I'm setting up an app called Orion and want to connect it to ${p.maker}'s API. Explain in plain, non-technical steps how to create an API key in the ${p.console} (${p.keysUrl}), how API billing works and how it is different from a ${p.id==='anthropic'?'Claude Pro':p.id==='openai'?'ChatGPT Plus':'Gemini app'} subscription, and how to set a monthly spending limit. Don't ask me for my key; I'll paste it into Orion myself.`;

function brainCardCI(){ciLoad();const live=ONLINE(),pr=ciPrefs(),list=live&&CI&&CI.providers?CI.providers:PROV.map(p=>({id:p.id,status:'not_connected'}));
 const P=id=>PROV.find(x=>x.id===id),connected=list.filter(x=>x.connected);
 const card=x=>{const p=P(x.id),open=CI_OPEN===x.id,msg=CI_MSG[x.id];
  const status=x.connected?`<span class="pill ok">Connected</span>`:x.status==='failed'?`<span class="pill warn">Needs attention</span>`:`<span class="pill">Not connected</span>`;
  return `<div class="cic${open?' open':''}"><div class="cih"><span class="cim">${p.mono}</span><div class="cit"><b>${p.name}</b><span class="small">${p.maker} · ${p.enables}</span></div>${status}</div>
  ${x.connected?`<div class="cirow"><span class="small">Key ending in <b>${esc(x.hint||'')}</b>${x.model?` · uses ${esc(x.model)}`:''}${x.verifiedAt?` · tested ${fmtD(Date.parse(x.verifiedAt))}`:''}</span><span class="row" style="gap:6px"><button class="btn sm ghost" data-a="citest" data-p="${x.id}">Test again</button><button class="btn sm danger" data-a="cidel" data-p="${x.id}">Disconnect and delete key</button></span></div>`
   :x.status==='failed'?`<div class="cirow"><span class="small" style="color:var(--warn)">${esc(x.error||'The last test failed.')}</span><span class="row" style="gap:6px"><button class="btn sm" data-a="ciopen" data-p="${x.id}">Replace key</button><button class="btn sm ghost" data-a="cidel" data-p="${x.id}">Remove</button></span></div>`
   :`<div class="cirow"><span class="small">Optional. Needs your own ${p.maker} API key.</span><span class="row" style="gap:6px"><button class="btn sm ghost" data-a="cihelp" data-p="${x.id}">Help me connect this</button><button class="btn sm" data-a="ciopen" data-p="${x.id}">Connect</button></span></div>`}
  ${CI_HELP===x.id?`<div class="cihelpbox"><p>An API key is like a password that lets Orion ask ${p.name} questions for you. ${p.maker} bills API use separately from any ${p.id==='anthropic'?'Claude Pro':p.id==='openai'?'ChatGPT Plus':'Gemini app'} subscription, usually a few cents per long conversation. You can set a spending limit in your ${p.console}.</p><p class="small" style="margin:8px 0 6px">Want another AI to walk you through it? Copy this. It never asks for your key.</p><code class="ciprompt">${esc(helpPrompt(p))}</code><div class="row" style="gap:8px;margin-top:8px"><button class="btn sm ghost" data-a="cicopy" data-p="${x.id}">Copy</button><button class="btn sm" data-a="ciopen" data-p="${x.id}">Start setup</button></div></div>`:''}
  ${open?`<ol class="cisteps">
   <li><b>Open the ${p.console}.</b> <a class="btn sm ghost" href="${p.keysUrl}" target="_blank" rel="noopener noreferrer">${ic('ext',13)} Open ${p.console}</a></li>
   <li><b>Create an API key.</b> Sign in or make a free account, then choose <i>Create key</i>.</li>
   <li><b>Copy the key.</b> Keep it private, like a password.</li>
   <li><b>Paste it here.</b> Not in chat: this field sends it straight to Orion's secure storage.
    <div class="cikey"><input type="password" id="cik-${x.id}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${p.keyHint}" aria-label="${p.name} API key" ${live?'':'disabled'}><button class="xs" data-a="cishow" data-p="${x.id}" aria-label="Show or hide key">${ic('eye',14)}</button></div></li>
   <li><b>Test the connection.</b> <button class="btn sm" data-a="ciput" data-p="${x.id}" ${live?'':'disabled'}>Test connection</button></li>
   <li><b>Done.</b> Once the test passes, ${p.name} joins Orion's available intelligence.</li></ol>
   <p class="small cinote">${p.maker} may charge you for use. Orion never sees your billing details and saves the key only after a successful test. You can delete it anytime.</p>
   ${live?'':'<p class="small cinote">Preview: keys are stored on Orion\'s server, never in your browser, so connecting works once Orion is online.</p>'}`:''}
  ${msg?`<p class="cimsg ${msg.ok?'ok':'bad'}" role="status">${esc(msg.t)}</p>`:''}</div>`};
 const custom=pr.mode==='custom'?`<div class="cicustom"><div class="srow"><span><b>First choice</b><span class="small">Orion tries this one first, then the others, then its own AI.</span></span><select data-cipref aria-label="First choice provider"><option value="">Let Orion decide</option>${PROV.map(p=>`<option value="${p.id}" ${pr.preferred===p.id?'selected':''} ${connected.some(c=>c.id===p.id)?'':'disabled'}>${p.name}</option>`).join('')}</select></div>
  <div class="srow"><span><b>Allowed providers</b></span><span class="row" style="gap:12px">${PROV.map(p=>`<label class="cichk"><input type="checkbox" data-ciallow="${p.id}" ${(pr.allowed||[]).includes(p.id)?'checked':''}> ${p.name}</label>`).join('')}</span></div>
  <div class="srow"><span><b>Second opinion</b><span class="small">A different model double-checks answers. Uses a little more of your provider credit.</span></span>${seg2('compare',pr.compare)}</div></div>`:'';
 return `<section class="card ps" id="ps-brain"><div class="ch"><h3><span class="ptile">${ic('sparkle',15)}</span>Connected Intelligence</h3><span class="pill ok">Orion is ready</span></div>
 <p class="small" style="margin:-4px 0 14px">Orion has its own AI and works fully without any outside account or API key. If you like, connect Claude, OpenAI or Gemini with your own key and Orion can use them when they help.</p>
 <div class="modes cimodes">${MODES.map(([k,l,d])=>`<button class="mode${pr.mode===k?' on':''}" data-a="cimode" data-v="${k}" ${!live&&k!=='orion'?'disabled':''}><b>${l}${k==='orion'?' <span class="pill ok" style="margin-left:4px">Default</span>':''}</b><span>${d}</span></button>`).join('')}</div>
 ${pr.mode!=='orion'&&!connected.length?'<p class="small cinote">Connect a provider below for this mode to make a difference. Until then Orion answers on its own.</p>':''}
 ${custom}
 <div class="cilist">${list.map(card).join('')}</div>
 ${live&&CI&&!CI.secureStorage?'<p class="small cinote">This server hasn\'t turned on secure key storage yet, so providers can\'t be connected. Orion works fully without them.</p>':''}
 <div class="srow" style="margin-top:6px"><span><b>Share my memories with providers</b><span class="small">Off: outside models get only the conversation, not what Orion remembers about you.</span></span>${seg2('shareMemory',pr.shareMemory,!live)}</div>
 <div class="srow"><span><b>Show which model answered</b></span>${seg2('showModels',pr.showModels!==false,!live)}</div></section>`}
const seg2=(k,on,dis)=>`<span class="seg3"><button class="${on?'on':''}" data-a="ciflag" data-k="${k}" data-v="1" ${dis?'disabled':''}>On</button><button class="${on?'':'on'}" data-a="ciflag" data-k="${k}" data-v="0" ${dis?'disabled':''}>Off</button></span>`;
brainCard=brainCardCI;
Object.assign(ICP,{ext:'M14 4h6v6M20 4l-9 9M18 14v5H5V6h5',eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6'});
const ciSave=async(body)=>{try{const r=await API('/api/ai/mode',{method:'PUT',body});CI.prefs=r.prefs;rerender()}catch(e){toast(e.message)}};
Object.assign(ACT,{
 cimode:b=>{if(!ONLINE()){toast('Orion only is on. Other modes work once Orion is online.');return}ciSave({mode:b.dataset.v})},
 ciflag:b=>{if(ONLINE())ciSave({[b.dataset.k]:b.dataset.v==='1'})},
 ciopen:b=>{CI_OPEN=CI_OPEN===b.dataset.p&&!b.closest('.cihelpbox')?null:b.dataset.p;CI_HELP=null;CI_MSG[b.dataset.p]=null;rerender();setTimeout(()=>document.getElementById('cik-'+b.dataset.p)?.focus(),50)},
 cihelp:b=>{CI_HELP=CI_HELP===b.dataset.p?null:b.dataset.p;rerender()},
 cicopy:b=>{const p=PROV.find(x=>x.id===b.dataset.p);navigator.clipboard?.writeText(helpPrompt(p)).then(()=>toast('Copied'),()=>toast('Select the text and copy it'))},
 cishow:b=>{const i=document.getElementById('cik-'+b.dataset.p);if(i)i.type=i.type==='password'?'text':'password'},
 ciput:async b=>{const id=b.dataset.p,i=document.getElementById('cik-'+id),key=(i?.value||'').trim();if(!key){CI_MSG[id]={ok:false,t:'Paste your key first.'};rerender();return}
  b.disabled=true;b.textContent='Testing…';try{const r=await fetch((ORION_API||'')+'/api/ai/providers/'+id,{method:'PUT',credentials:'include',headers:{'Content-Type':'application/json','X-Orion':'1'},body:JSON.stringify({key})}).then(x=>x.json());
   if(i)i.value='';CI_MSG[id]={ok:!!r.connected,t:r.connected?r.message:(r.error||'That didn\'t work. Try again.')};if(r.connected){CI_OPEN=null;ORB.set('done')}CI=null}catch(e){CI_MSG[id]={ok:false,t:"Couldn't reach Orion. Check your connection and try again."}}rerender()},
 citest:async b=>{const id=b.dataset.p;b.disabled=true;b.textContent='Testing…';try{const r=await fetch((ORION_API||'')+'/api/ai/providers/'+id+'/test',{method:'POST',credentials:'include',headers:{'X-Orion':'1'}}).then(x=>x.json());CI_MSG[id]={ok:!!r.connected,t:r.connected?r.message:r.error}}catch(e){CI_MSG[id]={ok:false,t:"Couldn't reach Orion."}}CI=null;rerender()},
 cidel:async b=>{const id=b.dataset.p,p=PROV.find(x=>x.id===id);if(!window.confirm(`Disconnect ${p.name} and delete the stored key?`))return;try{await API('/api/ai/providers/'+id,{method:'DELETE'});CI_MSG[id]={ok:true,t:`${p.name} disconnected. The key was deleted from Orion.`};CI=null;rerender()}catch(e){toast(e.message)}}});
document.addEventListener('change',e=>{const t=e.target;if(t.matches('[data-cipref]'))ciSave({preferred:t.value||null});if(t.matches('[data-ciallow]')){const allowed=[...document.querySelectorAll('[data-ciallow]')].filter(x=>x.checked).map(x=>x.dataset.ciallow);ciSave({allowed})}});
prefs=(old=>function(){return old().replace('data-v="brain">Intelligence</button>','data-v="brain">Connected Intelligence</button>')})(prefs);

/* ---------- chat when Orion is online: Orion's own tools first, the server's AI for everything else ---------- */
const SRV_MARK='⁣';
brain=(old=>function(a,t,via){const res=old(a,t,via);if(!ONLINE()||(res.acts&&res.acts.length))return res;
 const needsServer=/^(I'm not sure I caught that|I can't do that one yet)/.test(res.r||'')||/(research|retrieval) runs on the server/i.test(res.r||'');
 if(!needsServer)return res;
 if(res.pid&&/runs on the server/.test(res.r||'')){a.ws.panels=a.ws.panels.filter(p=>p.id!==res.pid);delete res.pid}   // drop the offline placeholder panel; the real answer replaces it
 if(res.pid)return res;
 const id=Math.random().toString(36).slice(2,9),fallback={...res};const hist=a.chat.filter(m=>m.w==='u'||m.w==='j').slice(-9,-1).map(m=>({role:m.w==='u'?'user':'assistant',content:String(m.t||'').slice(0,2000)}));
 API('/api/assist',{method:'POST',body:{text:t,history:hist,mode:typeof SIGM!=='undefined'?SIGM:undefined,via}}).then(r=>finish(r)).catch(e=>finish({mode:'fail',status:e.status,msg:e.message}));
 function finish(r){const m=a.chat.find(x=>x.t===SRV_MARK+id);if(!m)return;
  if(r.mode!=='model'){const h=r.mode==='fail'&&window.API_ASSIST_ERR?API_ASSIST_ERR(r.status,r.status>=500?'':r.msg):r.mode==='unavailable'?{r:"Orion's AI didn't respond just now. That's usually a brief hiccup on the model service, so try again in a moment. Reminders, notes, checklists and math still work instantly.",opts:['Try again','Make a checklist for today']}:(typeof diagnose==='function'&&diagnose(t))||fallback;
   m.t=h.r;m.opts=h.opts||fallback.opts;m.om='open';if(r.mode==='fail'||r.mode==='unavailable')m.retry=t}
  else{m.t=r.reply;m.srv=1;m.by=r.models&&r.models.length?r.models:null;m.review=r.review||null;
   m.acts=[...(r.done||[]).map(d=>({'reminders.add':'Reminder saved','goals.log':'Goal progress logged','memory.save':'Remembered','calendar.create':'Calendar event added'}[d.tool]||'Done: '+d.tool)),...(r.pending||[]).map(p=>'Waiting for your OK in Desktop: '+(p.title||''))]}
  save();rMsgs();ORB.set(r.pending&&r.pending.length?'approval':'done');if(via==='call')speak(m.t)}
 setTimeout(()=>ORB.set('thinking'),0);return{r:SRV_MARK+id,acts:[]}})(brain);
msgHTML=(old=>function(a,m,i,last){if(m.w==='j'&&String(m.t).startsWith(SRV_MARK))return `<div class="mj${last?' fade':''}"><div class="dmsg o">${mark('thinking',22,true)}<div class="bub"><span class="typing"><i></i><i></i><i></i></span></div></div></div>`;
 let h=old(a,m,i,last);if(m.w==='j'&&m.srv){const extra=`<div class="mby">${m.by?`<span>${ic('sparkle',11)} ${m.by.map(esc).join(' · ')}</span>`:''}${m.review?`<span class="mrev">${esc(m.review.by)} suggests: ${esc(m.review.note)}</span>`:''}<span class="mfb"><button class="xs${m.fb===1?' on':''}" data-a="rfb" data-i="${i}" data-v="1" aria-label="Good answer">${ic('thumb',12)}</button><button class="xs${m.fb===-1?' on':''}" data-a="rfb" data-i="${i}" data-v="-1" aria-label="Not helpful">${ic('thumbd',12)}</button></span></div>${m.fb===-1&&!m.fbn?`<form class="mini mfbf" data-form="rfbn" data-i="${i}"><input name="n" maxlength="300" placeholder="What should Orion do differently? (optional)" aria-label="Feedback"><button class="btn sm">Save</button></form>`:''}`;
  h=h.replace(/(<\/div>)(<\/div>)$/,extra+'$1$2')}return h})(msgHTML);
ACT.rfb=b=>{const a=A(),m=a.chat[+b.dataset.i];if(!m)return;m.fb=+b.dataset.v;save();rMsgs();if(m.fb===1)API('/api/feedback',{method:'POST',body:{kind:'reply',rating:1}}).catch(()=>{})};
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.form!=='rfbn')return;e.preventDefault();const a=A(),m=a.chat[+f.dataset.i];const n=new FormData(f).get('n');if(!m)return;m.fbn=1;save();API('/api/feedback',{method:'POST',body:{kind:'reply',rating:-1,note:String(n||'')}}).then(r=>toast(r.savedCorrection?'Thanks. Orion will remember that.':'Thanks for the feedback.')).catch(()=>{});rMsgs()});

/* ---------- first experience: say it plainly ---------- */
landing=(old=>function(){return old().replace('Set up in about a minute','No AI accounts or API keys needed')})(landing);
setupView=(old=>function(){const h=old();return h.includes('ciready')?h:h.replace(/(<h2[^>]*>)/,`<p class="ciready">${ic('check',14)} Orion is ready. No outside AI accounts or API keys required.</p>$1`)})(setupView);
FAQS.forEach(f=>{if(/ChatGPT or Claude/.test(f[0]))f[1]="Only if you want to. Orion has its own AI and works fully on its own, with no sign-in and no API keys. In Settings → Connected Intelligence you can add Claude, OpenAI or Gemini with your own API key, and Orion will use them when they help. API use is billed by that provider and is separate from a ChatGPT Plus or Claude Pro subscription. Disconnect anytime and your key is deleted."});
render.keep=true;render();
