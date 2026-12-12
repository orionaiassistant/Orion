/* ui82: live means live. On the real site there is no sample data, no "demo"/"preview" wording and no guest sandbox:
   visitors who open the app without an account go to sign up. Public pages (Plus, Founders, Suggest a feature, Support) stay open.
   The offline build (file preview) still uses sample data for testing. */
(()=>{
const OPEN=['ideas','founders','second','support','home','join','signin','admin','reset'];
const isLive=()=>ONLINE();
const oGI=guestInit;
guestInit=function(){if(!isLive())return oGI.apply(this,arguments);
 // a clean, empty guest so public pages render; nothing seeded, nothing fake
 S=blank();S.user={name:'Guest',email:'',tz:TZ,guest:true};const a=mkA({name:'Orion',focus:[]});S.assistants=[a];S.cur=0;
 const r=routeOf();if(!OPEN.includes(r.split('/')[0]))setTimeout(()=>{location.hash='#join'},0)};
function wipeOldGuest(){if(!isLive()||!S||!S.user||!S.user.guest)return;
 // someone who browsed the old sample workspace: drop it
 const a=S.assistants&&S.assistants[0];if(a&&((a.goals||[]).length||(a.phone&&a.phone.number==='+1 (555) 010-0142'))){S=blank();try{save()}catch(e){}}}
function scrub(){if(!isLive())return;const r=routeOf();
 if(S&&S.user&&S.user.guest&&!OPEN.includes(r.split('/')[0])&&(APP_ROUTES.includes(r)||['phone','calls','inbox'].includes(r))){location.hash='#join';return}
 document.querySelectorAll('.demo').forEach(e=>{if(/^\s*Demo/.test(e.textContent))e.remove()});
 document.querySelectorAll('.guestbar:not([data-live])').forEach(g=>{g.dataset.live='1';const s=g.querySelector('span');if(s)s.innerHTML='<b>Get your own Orion.</b> Free, and your progress is saved to your account.';const a=g.querySelector('a.btn');if(a){a.innerHTML='<span class="lgx">Sign up free</span><span class="smx">Sign up free</span>'}});
 document.querySelectorAll('a[href="#orion"]').forEach(a=>{if(/Explore with sample data/.test(a.textContent))a.remove()});
 const fix=[[/In this preview, everything stays in this browser\. Nothing is sent to a server\./,'Your data is stored securely on Orion\'s servers and is never sold.'],
  [/You're exploring with sample data\./,'Create a free account to save your progress.'],
  [/A scripted walk-through using the real Orion components and sample data\./,'A quick look at Orion in action.'],
  [/Scripted walk-throughs using the real Orion components and sample data\./,'A quick look at Orion in action.'],
  [/Sample players shown in this preview\.[^<]*/,'The league fills up as more people join. Invite a friend to get it going.'],
  [/Demo build:[^<]*/,'']];
 const w=document.createTreeWalker(document.getElementById('root')||document.body,NodeFilter.SHOW_TEXT);let n;const todo=[];
 while((n=w.nextNode())){for(const [re,to] of fix)if(re.test(n.nodeValue))todo.push([n,re,to])}
 todo.forEach(([n,re,to])=>{n.nodeValue=n.nodeValue.replace(re,to)})}
render=(o=>function(){try{wipeOldGuest()}catch(e){}const r=o.apply(this,arguments);try{scrub()}catch(e){}return r})(render);
new MutationObserver(()=>{try{if(isLive()&&document.querySelector('.demo,.guestbar:not([data-live])'))scrub()}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});
})();
