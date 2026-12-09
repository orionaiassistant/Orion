/* ui15: tighter homepage, a livelier workspace, suggestion box without voting, $5 pricing, real voice previews when the server is connected, and Claude/ChatGPT connections. */

/* where the Orion server lives once deployed, e.g. 'https://api.orionaiassistant.com'. Empty = preview mode. */
const ORION_API=(window.ORION_API||'').replace(/\/$/,'');
try{if(S&&S.admin&&S.admin.price!==5){S.admin.price=5;save()}}catch(e){}

/* ---------- menu: Suggest a feature sits right under Orion ---------- */
(()=>{const i=NAV2.findIndex(n=>n[0]==='ideas');if(i>0){const it=NAV2.splice(i,1)[0];NAV2.splice(1,0,it)}})();

/* ---------- homepage: fewer, stronger sections ---------- */
const DROP=['Pick up right where you left off','One conversation.','The everyday stuff, handled','Made for real life','Help shape what Orion does next'];
landing=(old=>function(){let h=old();
 const parts=h.split(/(?=<section )/);let out=[],pricing='';
 parts.forEach(p=>{if(DROP.some(t=>p.includes(t))&&p.startsWith('<section class="band')){const end=p.indexOf('</section>')+10;out.push(p.slice(end));return}
  if(p.startsWith('<section class="band') && p.includes('id="pricing"')){const end=p.indexOf('</section>')+10;pricing=p.slice(0,end);out.push(p.slice(end));return}out.push(p)});
 h=out.join('');
 /* pricing right after the workspace, so people know what they're signing up for early */
 if(pricing){const w=h.indexOf('id="workspace"');const we=w>0?h.indexOf('</section>',w)+10:-1;if(we>10)h=h.slice(0,we)+pricing+h.slice(we)}
 /* Claude + ChatGPT strip under the power bento */
 h=h.replace(/(<div class="bento">[\s\S]*?<\/div><\/div><\/section>)/,m=>m.replace(/<\/div><\/div><\/section>$/,`<div class="aiwith rv"><div><span class="pfl">Optional, never required</span><h3>Already use Claude, ChatGPT or Gemini?</h3><p>Orion has its own AI, so you don't need them. If you like, connect your own key and Orion will call on them when they help, or let Claude and ChatGPT add reminders and notes straight into Orion.</p></div><div class="aichips"><span>${ic('sparkle',14)} Works on its own</span><span>${ic('plug',14)} Claude, OpenAI, Gemini</span><span>${ic('check',14)} You choose what it can do</span></div></div></div></div></section>`));
 /* nav: shorter, with Suggest a feature visible */
 h=h.replace(/<a class="tl" href="#research">Research<\/a>/,'').replace('<a class="tl" href="#ideas">Ideas</a>','<a class="tl" href="#ideas">Suggest a feature</a>').replace('<a class="tl" href="#power">Features</a>','<a class="tl" href="#power">Features</a>');
 /* final section: invite ideas */
 h=h.replace(/(<section class="band final">[\s\S]*?)(<\/div><\/section>)/,(m,a,b)=>a+`<p class="small center" style="margin-top:18px">Have an idea for Orion? <a href="#ideas">Suggest a feature</a></p>`+b);
 let n=0;h=h.replace(/<section class="band( alt)?"/g,()=>`<section class="band${n++%2?'':' alt'}"`);
 return h})(landing);
FAQS.splice(0,FAQS.length,...FAQS.filter(f=>!/vote/i.test(f[1])));
if(!FAQS.some(f=>/ChatGPT|Claude/.test(f[0])))FAQS.splice(4,0,['Does Orion work with ChatGPT or Claude?','Yes. Add Orion as a connector in Claude or an app in ChatGPT, and they can add reminders, check your goals and save notes to Orion for you. You choose what they can do, and you can disconnect anytime.']);

/* ---------- workspace showcase: a live board ---------- */
const WSCMD=['Make me a meal plan','Show my spending this month','How am I doing on my goals?','Track my savings'];
let WS_T=null;
function wsBoard(){const wsx=document.querySelector('#workspace .wsx');if(!wsx||wsx.closest('.wsboard'))return;
 const board=document.createElement('div');board.className='wsboard rv in';
 board.innerHTML=`<div class="wsbar"><i></i><i></i><i></i><span>Workspace</span><em>${ic('grid',13)} Side by side</em></div><div class="wscmd"><span class="jmw">${mark('thinking',22)}</span><span class="wst"></span><i class="pfcur"></i></div><div class="wscur" aria-hidden="true">${ic('cursor',18)}</div>`;
 wsx.parentNode.insertBefore(board,wsx);board.appendChild(wsx);
 [...wsx.children].forEach((c,i)=>c.classList.add('wsp','wsp'+i));
 let k=0;const cycle=()=>{if(!document.body.contains(board)){clearTimeout(WS_T);return}const i=k%WSCMD.length,t=WSCMD[i],el=board.querySelector('.wst');let j=0;board.querySelectorAll('.wsp').forEach(p=>p.classList.remove('hl'));
  board.dataset.at=i;const typ=()=>{el.textContent=t.slice(0,++j);if(j<t.length)WS_T=setTimeout(typ,38);else{const p=board.querySelector('.wsp'+i);p&&p.classList.add('hl');k++;WS_T=setTimeout(cycle,3200)}};typ()};
 clearTimeout(WS_T);cycle()}
Object.assign(ICP,{cursor:'M5 3l14 8-6 1.5L10 19z'});
render=(old=>function(){old();if((location.hash.slice(1)||'home')==='home')setTimeout(wsBoard,60);else clearTimeout(WS_T)})(render);

/* ---------- Claude and ChatGPT in Integrations ---------- */
integrations=(old=>function(){const h=old();const card=`<div class="card c12 aiint"><h3>${ic('plug',16)} Claude and ChatGPT</h3><p class="mute" style="margin:4px 0 14px">Connect Orion so Claude or ChatGPT can add reminders, check your goals and save notes to Orion. You can disconnect anytime.</p>
 <div class="grid"><div class="card c6"><b>Claude</b><ol class="small"><li>In Claude, open Settings → Connectors and choose Add custom connector.</li><li>Paste your personal Orion connector link.</li><li>Turn on Orion in any chat.</li></ol></div>
 <div class="card c6"><b>ChatGPT</b><ol class="small"><li>In ChatGPT, turn on Developer mode, then open Apps and choose Create.</li><li>Paste the same Orion connector link.</li><li>Pick Orion from the tools menu in a chat.</li></ol></div></div>
 <div class="row" style="gap:10px;margin-top:12px;flex-wrap:wrap">${ORION_API?'<button class="btn" data-a="mkconn">Create my connector link</button>':'<span class="pill">Available once your account is live</span>'}<span class="small">Your link works like a password. Keep it private and remove it here anytime.</span></div></div>`;
 return h.replace('<div class="card scroll">',card.replace('card c12 aiint','card aiint')+'<div class="card scroll" style="margin-top:16px">')})(integrations);

/* ---------- voices: real provider audio when the server is connected ---------- */
const VCACHE={};
vpreview=(old=>function(id,btn){if(!ORION_API)return old(id,btn);
 document.querySelectorAll('.vplay.on').forEach(b=>b.classList.remove('on'));if(vpreview.a){vpreview.a.pause();if(vpreview.cur===id){vpreview.cur=null;return}}
 const name=(document.getElementById('obn')?.value||'Orion').trim()||'Orion',key=id+'|'+name;btn&&btn.classList.add('on');vpreview.cur=id;
 const play=url=>{const a=new Audio(url);vpreview.a=a;a.onended=a.onerror=()=>{btn&&btn.classList.remove('on');vpreview.cur=null};a.play().catch(()=>old(id,btn))};
 if(VCACHE[key])return play(VCACHE[key]);
 fetch(ORION_API+'/api/voice/preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({voice:id,name})}).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{VCACHE[key]=URL.createObjectURL(b);play(VCACHE[key])}).catch(()=>{btn&&btn.classList.remove('on');old(id,btn)})})(vpreview);
render();
