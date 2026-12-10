/* ui47: new mode icons, Sparky grows all the way to 365, multitasking, learning from feedback, ad-ready tracking. */

/* ---------- 1. mode icons: each one its own clear shape ---------- */
Object.assign(ICP,{
 mOrion:'M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6zM2.6 15.4a10 3.6-20 1 0 18.8-6.8 10 3.6-20 1 0-18.8 6.8z',
 mPolaris:'M12 2.5l2 7.5 7.5 2-7.5 2-2 7.5-2-7.5-7.5-2 7.5-2z',
 mNova:'M12 2.8c2.9 1.9 4.6 5.4 4.6 9.2l-1.9 3.7H9.3L7.4 12c0-3.8 1.7-7.3 4.6-9.2zM12 8.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zM9.3 15.7l-1.9 3.6 2.9-.9M14.7 15.7l1.9 3.6-2.9-.9M12 17.5v3.7',
 mAtlas:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.6 8.4l-2.2 5-5 2.2 2.2-5z',
 mAura:'M12 5.5c2 2 2.6 5.2 0 9-2.6-3.8-2-7 0-9zM12 14.5c-3.2 0-6.2-2-8-5.8 3.2-.2 6.2 1.6 8 5.8zM12 14.5c3.2 0 6.2-2 8-5.8-3.2-.2-6.2 1.6-8 5.8zM5.5 18.5h13'});
for(const [id,k] of [['orion','mOrion'],['polaris','mPolaris'],['nova','mNova'],['atlas','mAtlas'],['aura','mAura']]){const m=SIG.find(x=>x.id===id);if(m)m.icon=k}
try{sigApply()}catch(e){}

/* ---------- 2. Sparky's journey to 365 ---------- */
/* every milestone gives Sparky something new to wear */
const SPX=[[3,'Glow','A warm glow'],[7,'Twinkle','Twinkling sparkles'],[14,'Halo','A golden halo'],[30,'Crown','A tiny crown'],[50,'Comet','A comet trail'],[100,'Nova','Orbiting stars'],[200,'Galaxy','A galaxy sky'],[365,'Supernova','Full supernova']];
const spxLevel=n=>SPX.filter(x=>n>=x[0]).length;
STAGES.splice(0,STAGES.length,[1,'Little Sparky'],[3,'Glowing Sparky'],[7,'Twinkling Sparky'],[14,'Haloed Sparky'],[30,'Crowned Sparky'],[60,'Comet Sparky'],[100,'Nova Sparky'],[365,'Supernova Sparky']);
const CROWN='<svg viewBox="0 0 40 24" width="40" height="24" aria-hidden="true"><path d="M3 21l3-15 8 8 6-11 6 11 8-8 3 15z" fill="url(#spxc)" stroke="#B45309" stroke-width="1.6" stroke-linejoin="round"/><defs><linearGradient id="spxc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A0"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs><circle cx="20" cy="15" r="2.4" fill="#60A5FA"/></svg>';
function spxGear(n,mood){const L=spxLevel(n);let g='';
 if(L>=2)g+=`<span class="spx-tw" aria-hidden="true">${'<i></i>'.repeat(6)}</span>`;
 if(L>=3)g+='<i class="spx-halo" aria-hidden="true"></i>';
 if(L>=4&&mood!=='proud')g+=`<i class="spx-crown" aria-hidden="true">${CROWN}</i>`;
 if(L>=5)g+=`<span class="spx-trail" aria-hidden="true">${'<i></i>'.repeat(5)}</span>`;
 if(L>=6)g+=`<span class="spx-orbit" aria-hidden="true"><i></i><i></i><i></i></span>`;
 return g}
function sxJourney(n){const L=spxLevel(n),next=SPX.find(x=>n<x[0]);
 const lo=L?SPX[L-1][0]:0,hi=next?next[0]:365,seg=100/SPX.length,pos=Math.min(100,(L*seg)+(next?((n-lo)/(hi-lo))*seg:0));
 return `<div class="sxj" style="--p:${pos.toFixed(1)}%"><div class="sxj-h"><b>Sparky's journey to 365</b><span>${next?`Day ${n} · ${next[0]-n} day${next[0]-n===1?'':'s'} until <b>${next[1]}</b>`:'Supernova reached. Legendary.'}</span></div>
 <div class="sxj-track"><div class="sxj-rail"><i></i></div><span class="sxj-me" title="Sparky is here">${spark(n>=365?'proud':'happy',30)}</span>
 ${SPX.map(([d,name,what],i)=>`<div class="sxj-n${n>=d?' got':''}${next&&next[0]===d?' next':''}" style="--i:${i}" title="${d} days: ${what}"><span class="sxj-g">${n>=d?ic('check',13):`<b>${d}</b>`}</span><em>${name}</em><small>${d===365?'1 year':d+' days'}</small></div>`).join('')}</div></div>`}
sxHero=(old=>function(s){const n=s.count||0,L=spxLevel(n),mood=s.checkedToday?'happy':'';let h=old(s);
 h=h.replace('class="sx sx2',`class="sx sx2 spx-l${L}${n>=365?' spx-max':''}`);
 h=h.replace(/(<div class="sx2-spark"[^>]*>)/,`$1${spxGear(n,/spk proud/.test(h)?'proud':mood)}`);
 h=h.replace(/(<div class="sx-next">)/,`${sxJourney(n)}$1`);
 return h})(sxHero);

/* ---------- 3. multitasking: several requests in one message ---------- */
const MT_VERB='(?:remind|open|pull up|bring up|show|close|hide|make|create|add|set|start|track|plan|text|email|save|note|put|schedule|build|research|compare|calculate|tip|summarize|log|cancel|delete|turn|play|find|check|give|draft|write)';
const MT_SPLIT=new RegExp(`\\s*(?:\\n+|;|,?\\s+and then|,?\\s+then|,?\\s+also|,?\\s+plus|,?\\s+and|,)\\s+(?=${MT_VERB}\\b)`,'i');
const MT_START=new RegExp(`^(?:please\\s+|can you\\s+|could you\\s+)?${MT_VERB}\\b`,'i');
brain=(old=>{const f=function(a,t,via){const s=String(t||'').trim();
 if(s.length<12||!MT_START.test(s))return old(a,t,via);
 const parts=s.split(MT_SPLIT).map(x=>x.trim().replace(/[.,]$/,'')).filter(Boolean);
 if(parts.length<2||parts.length>6||parts.some(x=>x.split(/\s+/).length<2))return old(a,t,via);
 const res=parts.map(p=>{try{return old(a,p,via)}catch(e){return null}}).filter(Boolean);
 if(!res.length)return old(a,t,via);
 const okN=res.filter(r=>!r.om).length;
 return{r:`On it: ${okN===res.length?`all ${res.length} done`:`${okN} of ${res.length} done`}.\n${res.map((r,i)=>`${i+1}. ${(r.r||'').replace(/\s*Say "close it"[^.]*\./,'')}`).join('\n')}`,
  acts:res.flatMap(r=>r.acts||[]),pid:[...res].reverse().find(r=>r.pid)?.pid,opts:res[res.length-1].opts,multi:res.length}};f.base=old;return f})(brain);

/* ---------- 4. helping Orion get better: rate any reply ---------- */
msgHTML=(old=>function(a,m,i,last){let h=old(a,m,i,last);
 if(m.w!=='j'||m.srv||m.modeNote||!m.t||i===0||/data-a="rfb"/.test(h))return h;
 const fb=`<div class="mby lfb"><span class="mfb"><button class="xs${m.fb===1?' on':''}" data-a="rfb" data-i="${i}" data-v="1" aria-label="Good answer">${ic('thumb',12)}</button><button class="xs${m.fb===-1?' on':''}" data-a="rfb" data-i="${i}" data-v="-1" aria-label="Not helpful">${ic('thumbd',12)}</button></span></div>${m.fb===-1&&!m.fbn?`<form class="mini mfbf" data-form="rfbn" data-i="${i}"><input name="n" maxlength="300" placeholder="What should Orion do differently? (optional)" aria-label="Feedback"><button class="btn sm">Save</button></form>`:''}`;
 const k=h.lastIndexOf('</div>');return k>0?h.slice(0,k)+fb+h.slice(k):h+fb})(msgHTML);
/* corrections are kept on this device too, and Orion uses them to phrase things the way you like */
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.form!=='rfbn')return;try{const n=String(new FormData(f).get('n')||'').trim();if(!n)return;const a=A();a.memory=a.memory||[];if(Array.isArray(a.memory)){a.memory.push({t:`Feedback: ${n.slice(0,200)}`,at:Date.now(),src:'feedback'});save()}}catch(err){}},true);

/* ---------- 5. ready for ads: remember where a visitor came from ---------- */
(()=>{try{const q=new URLSearchParams(location.search),keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','ref'],got={};
 for(const k of keys){const v=q.get(k);if(v)got[k]=v.slice(0,80)}
 if(Object.keys(got).length&&!localStorage.getItem('orion.src')){got.landed=new Date().toISOString();got.page=location.pathname+location.hash;localStorage.setItem('orion.src',JSON.stringify(got))}}catch(e){}})();
window.ORION_SRC=()=>{try{return JSON.parse(localStorage.getItem('orion.src')||'null')}catch(e){return null}};
render();
