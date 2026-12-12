/* ui80: Briefings you can steer. Type what you want them to cover; "Web" is now "Chat"; no phone toggle (calls aren't live). */
(()=>{
let loaded=false;
const topics=()=>{const a=A();return (a&&a.briefTopics)||''};
async function loadTopics(){if(loaded||!ONLINE())return;loaded=true;try{const r=await fetch('/api/me',{credentials:'same-origin'}).then(r=>r.json());const t=r?.prefs?.briefTopics;if(t&&A()){A().briefTopics=t;save();render()}}catch(e){}}
const SUGG=['My classes and due dates','Markets and my budget','Tech news','Workouts and sleep','Local weather'];
briefings=(o=>function(){let h=o.apply(this,arguments).replace('Change any of these here, in chat, or on a call.','Change any of these here or just ask in chat.');const t=topics();
 h=h.replace(/(data-c="web"[^>]*>(?:<span[^>]*>[^<]*<\/span>)?<\/button>)Web/g,'$1Chat');
 h=h.replace(/<label class="row" style="margin:0;gap:8px"><button[^>]*data-c="phone"[\s\S]*?<\/button>Phone call<\/label>/g,'');
 const card=`<div class="card bt-card"><div class="bt-h"><span class="bt-i">${ic('sparkle',18)}</span><div><h3>What should briefings cover?</h3><p class="small">Write it like you'd tell a friend. Orion uses this in every briefing and when you ask for one in chat.</p></div></div>
 <textarea id="btopics" maxlength="300" rows="3" placeholder="e.g. My classes and due dates, the weather, and one headline about tech.">${esc(t)}</textarea>
 <div class="bt-row"><div class="bt-sugg">${SUGG.map(s=>`<button type="button" class="chip" data-a="btsug" data-v="${esc(s)}">+ ${s}</button>`).join('')}</div><button class="btn" data-a="btsave">Save</button></div></div>`;
 h=h.replace('<div class="c8" style="display:grid;gap:16px;align-content:start">','<div class="c8" style="display:grid;gap:16px;align-content:start">'+card);
 if(t)h=h.replace(/(<h3>Preview<\/h3><p class="mute" style="font-size:15px">)/,`$1<b class="bt-about">Focused on: ${esc(t)}</b><br>`);
 h=h.replace('<p class="small" style="margin-top:8px">Email delivery needs a mail provider on the server.</p>','');
 setTimeout(loadTopics,0);return h})(briefings);
Object.assign(ACT,{
 btsug:b=>{const el=$('#btopics');if(!el)return;const v=b.dataset.v;el.value=(el.value.trim()?el.value.trim().replace(/[.,]?$/,', '):'')+v;el.focus()},
 btsave:async b=>{const v=($('#btopics')?.value||'').replace(/\s+/g,' ').trim().slice(0,300);const a=A();if(!a)return;a.briefTopics=v;save();
  if(ONLINE()){b.disabled=true;try{const r=await fetch('/api/prefs',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Orion':'1'},body:JSON.stringify({briefTopics:v})});if(!r.ok)throw 0;toast(v?'Briefings will cover that':'Briefing topics cleared')}catch(e){toast("Couldn't save. Try again.")}b.disabled=false}
  else toast(v?'Briefings will cover that':'Briefing topics cleared');render()}});
})();
