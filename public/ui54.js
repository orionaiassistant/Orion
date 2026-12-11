/* ui54: a simpler, calmer chat, like the best assistants.
   Header: menu, Orion, voice, workspace. First visit: a clean "How can I help today?" with four ideas.
   Composer: attach, message, mic, send. Feedback buttons only on the latest reply. */
Object.assign(ICP,{wave:'M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4'});
const START4=[['cal','Plan my week','Help me plan my week'],['target','Focus for today','What should I focus on today?'],['chart','Make a budget','Help me make a monthly budget'],['mail','Email me a reminder','Email me a reminder to call Mom on Sunday at 5 PM']];
function chatEmpty(a){return !a||!a.chat||a.chat.filter(m=>m.w==='u').length===0}
msgHTML=(old=>function(a,m,i,last){
 if(i===0&&m&&m.w==='j'){
  if(!chatEmpty(a))return '';
  return `<div class="cx-hero"><div class="cx-orb">${mark('idle',88)}</div><h2>How can I help today?</h2><p>Ask me anything, or try one of these.</p><div class="cx-ideas">${START4.map(([ico,t,q])=>`<button class="cx-idea" data-a="sug" data-t="${esc(q)}"><span>${ic(ico,18)}</span><b>${t}</b></button>`).join('')}</div></div>`}
 return old.apply(this,arguments)})(msgHTML);
function chatTidy(){const head=document.querySelector('.jhead');if(!head)return;
 if(!head.querySelector('.cx-talk')){const t=document.createElement('button');t.className='ib cx-talk';t.dataset.a='vmopen';t.setAttribute('aria-label','Talk to Orion');t.innerHTML=`${ic('mic',18)}<span>Talk</span>`;const ws=head.querySelector('[data-a="shtoggle"]');head.insertBefore(t,ws||null)}
 const cmp=document.querySelector('.composer');if(cmp&&!cmp.querySelector('.cx-talk2')){const t=document.createElement('button');t.type='button';t.className='ib cx-talk2';t.dataset.a='vmopen';t.setAttribute('aria-label','Talk to Orion');t.title='Talk to Orion';t.innerHTML=ic('wave',18);const send=cmp.querySelector('.send');cmp.insertBefore(t,send||null)}
 document.body.classList.toggle('cx-empty',chatEmpty(A()))}
render=(old=>function(){const r=old.apply(this,arguments);try{chatTidy()}catch(e){}return r})(render);
render();
