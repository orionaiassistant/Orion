/* ui51: the live site speaks like a finished product.
   On the live server: no "Demo" banners, no "Preview:" notes, a real footer line.
   Everywhere: "open my phone's settings" gets an honest answer instead of opening Orion's settings. */
function liveTidy(){if(!ONLINE())return;
 document.querySelectorAll('.main .demo, main > .demo').forEach(e=>e.remove());
 document.querySelectorAll('p.small, span.small, .cinote, .tm-note').forEach(p=>{const t=p.textContent.trim();if(/^(Preview:|Demo build|In this preview|Sample ideas in this preview)/.test(t))p.remove()});
 document.querySelectorAll('footer span').forEach(s=>{if(/Demo build|simulated in this preview|Preview: calls/.test(s.textContent)&&!s.querySelector('a'))s.textContent=`© ${new Date().getFullYear()} Orion · orionaiassistant.com`});
 document.querySelectorAll('.nxlab').forEach(l=>{l.textContent=l.textContent.replace(/^Preview:\s*/,'')});
 document.querySelectorAll('.guestbar').forEach(g=>{if(S.user&&!S.user.guest)g.remove()});}
render=(old=>function(){const r=old.apply(this,arguments);try{liveTidy()}catch(e){}return r})(render);
new MutationObserver(()=>{if(ONLINE())try{liveTidy()}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});

/* "open phone settings": a website can't open the phone's own settings, so say so plainly and offer what Orion can do */
const DEVICE_SET=/\b(phone|iphone|android|ipad|device|wi-?fi|bluetooth|system|computer|laptop|mac|windows|screen time|notification center)('s)?\b[\s\S]{0,20}\bsettings?\b|\bsettings?\b[\s\S]{0,20}\b(on|of|for) (my|the) (phone|iphone|android|ipad|device|computer|laptop|mac)\b/i;
brain=(old=>{const f=function(a,t,via){const s=String(t||'');
 if(DEVICE_SET.test(s)&&/\b(open|pull up|bring up|show|go to|launch)\b/i.test(s)){const ios=/iphone|ipad|ios/i.test(navigator.userAgent);
  return{r:`I can't open your ${/iphone|ipad/i.test(s)||ios?'iPhone':'phone'}'s settings from a website. ${ios?'Swipe down on your home screen, type "Settings" and tap it.':'Open the Settings app from your home screen or app list.'} If you meant Orion's own settings, I can pull those up.`,acts:[],opts:['Open Orion settings']}}
 if(/^open orion settings$/i.test(s.trim()))return old(a,'open settings',via);
 return old(a,t,via)};f.base=old.base||old;return f})(brain);
render();
