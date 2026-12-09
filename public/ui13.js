/* ui13: voice previews everywhere a voice is picked, a clearer setup flow (voice asked once), and voice mapping in Admin. */

/* ---------- voice preview ---------- */
const VPROF={aria:{g:'f',pitch:1.08,rate:1},atlas:{g:'m',pitch:.82,rate:.92},nova:{g:'f',pitch:1.25,rate:1.07},sage:{g:'m',pitch:.97,rate:.95}};
const F_HINT=/samantha|victoria|karen|moira|tessa|zira|jenny|aria|female|fiona|serena|allison|ava|susan|google us english/i,M_HINT=/daniel|alex|fred|david|guy|male|tom|aaron|arthur|oliver|rishi|google uk english male/i;
let VPLAY=null;
function vpick(g){const vs=(speechSynthesis.getVoices()||[]).filter(v=>/^en/i.test(v.lang));if(!vs.length)return null;const want=g==='f'?F_HINT:M_HINT,avoid=g==='f'?M_HINT:F_HINT;return vs.find(v=>want.test(v.name)&&!avoid.test(v.name))||vs.find(v=>!avoid.test(v.name))||vs[0]}
function vpreview(id,btn){if(!('speechSynthesis' in window)){toast('Voice preview isn\'t supported in this browser.');return}
 speechSynthesis.cancel();document.querySelectorAll('.vplay.on').forEach(b=>b.classList.remove('on'));if(VPLAY===id){VPLAY=null;return}
 const p=VPROF[id]||VPROF.aria,name=(document.getElementById('obn')?.value||(typeof ob!=='undefined'&&ob?.name)||(A&&A()?.name)||'Orion').trim()||'Orion';
 const u=new SpeechSynthesisUtterance(`Hi, I'm ${name}. I can call you with your morning briefing, text you reminders, and keep your plans on track.`);
 const v=vpick(p.g);if(v)u.voice=v;u.pitch=p.pitch;u.rate=p.rate;u.onend=u.onerror=()=>{VPLAY=null;btn&&btn.classList.remove('on')};VPLAY=id;btn&&btn.classList.add('on');speechSynthesis.speak(u)}
if('speechSynthesis' in window)speechSynthesis.getVoices();
ACT.vprev=b=>vpreview(b.dataset.v,b);
const withPreview=h=>h.replace(/(<button(?: type="button")? class="[^"]*" data-a="(?:obv|setvoice)" data-v="(\w+)">[\s\S]*?<\/button>)/g,(m,btn,id)=>`<div class="vwrap">${btn}<button type="button" class="vplay" data-a="vprev" data-v="${id}" aria-label="Preview ${id} voice" title="Preview">${ic('play',14)}</button></div>`);
const VNOTE='<p class="small vnote">Tap play to hear a preview. Previews use your device\'s speech, so on calls the voice sounds more natural.</p>';

/* ---------- setup: voice once, personality as its own clear step ---------- */
setupView=(old=>function(){let h=withPreview(old());
 if(ob.step===0)h=h.replace(/(<div class="vo">(?:<div class="vwrap">[\s\S]*?<\/div>)+<\/div>)/,'$1'+VNOTE);
 if(ob.step===2)h=h.replace(/<h2 style="font-size:30px">How should ([^<]*) talk\?<\/h2><p class="mute"[^>]*>[^<]*<\/p><div class="vo">([\s\S]*?)<\/div>/,(m,n,inner)=>`<h2 style="font-size:30px">Pick a personality</h2><p class="mute" style="margin:8px 0 20px">This shapes how ${n} words things in chat, texts and calls. Your voice is already set.</p><div class="chips">${inner.replace(/<button type="button" class="(on)?" data-a="obp" data-v="([^"]*)"><b>([^<]*)<\/b><\/button>/g,(x,on,v,t)=>`<button type="button" class="chip${on?' on':''}" data-a="obp" data-v="${v}">${t}</button>`)}</div>`);
 return h})(setupView);
/* settings and assistant pages get the same previews */
prefs=(old=>function(){return withPreview(old())})(prefs);
if(typeof assistant==='function')assistant=(old=>function(){return withPreview(old())})(assistant);
if(typeof second==='function')second=(old=>function(){return withPreview(old())})(second);

/* ---------- Admin: map each Orion voice to a real provider voice ---------- */
OPS.ai.voices=OPS.ai.voices||VOICES.map(v=>({id:v[0],name:v[1],provider:'',voiceId:''}));
admTab=(old=>function(){let h=old();if(ADM_TAB!=='ai')return h;
 const card=`<div class="card c12" style="margin-top:14px"><h3>Voices</h3><p class="small" style="margin:-2px 0 12px">Connect each Orion voice to a voice from your speech provider. Website previews, voice replies and calls all use these. ElevenLabs Flash is the fast choice for live calls.</p>
  <div class="scroll"><table class="stack"><thead><tr><th>Orion voice</th><th>Provider</th><th>Provider voice ID</th><th></th></tr></thead><tbody>${OPS.ai.voices.map((v,i)=>`<tr><td><b>${esc(v.name)}</b></td><td><select data-a="vprov" data-i="${i}" aria-label="Provider for ${esc(v.name)}"><option value="">Not set</option>${[['ElevenLabs','ElevenLabs (recommended)'],['OpenAI','OpenAI (speech API retires Jan 2027)']].map(p=>`<option value="${p[0]}"${v.provider===p[0]?' selected':''}>${p[1]}</option>`).join('')}</select></td><td><input value="${esc(v.voiceId)}" placeholder="Voice ID from the provider" data-a="vvid" data-i="${i}" aria-label="Voice ID for ${esc(v.name)}"></td><td><button class="btn sm ghost" data-a="vprev" data-v="${v.id}">${ic('play',13)} Preview</button></td></tr>`).join('')}</tbody></table></div></div>`;
 return h.replace(/(<\/div>)(<div class="aempty">[\s\S]*$)/,`$1${card}$2`)})(admTab);
Object.assign(INP,{vprov:b=>{OPS.ai.voices[+b.dataset.i].provider=b.value;audit('Voice provider set',OPS.ai.voices[+b.dataset.i].name+' → '+(b.value||'none'));opsSave()},vvid:b=>{OPS.ai.voices[+b.dataset.i].voiceId=b.value.trim().slice(0,120);audit('Voice ID set',OPS.ai.voices[+b.dataset.i].name);opsSave()}});
render();
