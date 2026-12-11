/* ui53: one Orion. The modes (POLARIS, NOVA, ATLAS, AURA) are gone from the landing page and the app;
   Orion does all of it, so there's nothing to pick and nothing to confuse. */
try{SIGM='orion';sigSave({def:'orion',cur:'orion',orionMain:1});sigApply&&sigApply()}catch(e){}
/* any old "switch mode" action just stays on Orion */
ACT.sigset=()=>{try{SIGM='orion';sigSave({def:'orion',cur:'orion'})}catch(e){}toast('Orion handles all of that. Just ask.');rerender()};
/* chat: no mode-change dividers */
msgHTML=(old=>function(a,m,i,last){if(m&&m.modeNote)return '';return old.apply(this,arguments)})(msgHTML);
/* asking to switch modes gets a friendly answer */
brain=(old=>{const f=function(a,t,via){const s=String(t||'');
 if(/\b(switch|change|go|use|turn on|enable)\b[\s\S]{0,20}\b(polaris|nova|atlas|aura)\b|\b(polaris|nova|atlas|aura) mode\b/i.test(s))
  return{r:"There's just one Orion now, and it does everything those modes did: planning your day, building ideas, research and taking care of you. Just tell me what you need.",acts:[]};
 return old(a,t,via)};f.base=old.base||old;return f})(brain);
/* landing copy: no mode talk */
landing=(old=>function(){return old()
 .replace(/<a class="tl" href="#home" data-a="lgo" data-v="modes">Modes<\/a>/g,'')
 .replace(/Orion handles everything\. Want a sharper focus\? Switch to POLARIS, NOVA, ATLAS or AURA anytime\./g,'Orion handles everything: your day, your ideas, research and your wellbeing. Just ask.')
 .replace(/, and each mode has its own delivery\.?/g,'.')})(landing);
function noModes(){
 document.querySelectorAll('#modes, .lsig, .sigstrip, .mmodes, .sigrail, .sigw, .om-opts, .sigcards, .vm-top .vm-chip:first-child').forEach(e=>{
  const card=e.classList.contains('sigcards')?e.closest('.card'):null;(card||e).remove()});
 document.querySelectorAll('.hc-mode').forEach(e=>{e.textContent='ORION'});
 document.querySelectorAll('.sig-orion .eyebrow').forEach(e=>{e.textContent='Orion'});}
render=(old=>function(){const r=old.apply(this,arguments);try{noModes()}catch(e){}return r})(render);
new MutationObserver(()=>{try{if(document.querySelector('#modes,.lsig,.sigstrip,.mmodes,.sigrail,.sigw,.om-opts,.sigcards')||[...document.querySelectorAll('.hc-mode')].some(e=>e.textContent!=='ORION'))noModes()}catch(e){}}).observe(document.body,{childList:true,subtree:true});
render();
