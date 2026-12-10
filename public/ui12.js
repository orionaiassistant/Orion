/* ui12: Orion dual theme (Premium Light default, Immersive Dark, or follow the device) + the compass-star orb. */

/* ---------- theme system ---------- */
const THK='orion.theme';
const thPref=()=>'light'; /* one theme for now: Immersive Dark. Light tokens stay in the CSS for later. */
const thResolve=p=>p==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p;
function applyTheme(p,animate){const r=document.documentElement,t=thResolve(p);if(animate){r.classList.add('theming');clearTimeout(applyTheme.t);applyTheme.t=setTimeout(()=>r.classList.remove('theming'),600)}
 r.dataset.theme=t;r.dataset.themePref=p;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#070B14':'#ffffff'}
function setTheme(p){try{localStorage.setItem(THK,p)}catch(e){}if(S&&S.user){S.user.theme=p;S.ui=S.ui||{};S.ui.theme=p==='system'?'auto':p;save()}applyTheme(p,true);themeInPlace()}
function themeInPlace(){const t=thResolve(thPref()),p=thPref();document.querySelectorAll('.app').forEach(a=>a.dataset.th=t);const hero=document.querySelector('.lhero');if(hero)hero.classList.toggle('dark',t==='dark');
 document.querySelectorAll('.themebtn button').forEach(b=>{b.classList.toggle('on',b.dataset.v===p);b.setAttribute('aria-pressed',b.dataset.v===p)});document.querySelectorAll('.thtog').forEach(b=>{const l='Switch to '+(t==='dark'?'light':'dark')+' mode';b.setAttribute('aria-label',l);b.title=l});if(t==='light')document.querySelector('.lnav')?.classList.remove('dk')}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(thPref()==='system'){applyTheme('system',true);themeInPlace()}});
applyTheme(thPref());
/* the app shell follows the global theme */
shell=(old=>function(r,inner){return old(r,inner).replace(/<div class="app"( data-th="[^"]*")?>/,`<div class="app" data-th="${thResolve(thPref())}">`)})(shell);
const THOPTS=[['light','Light','sun'],['dark','Dark','moon'],['system','Auto','monitor']];
Object.assign(ICP,{moon:'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z',monitor:'M3 5h18v11H3zM8 20h8M12 16v4'});
themeBtns=function(){return '';const p=thPref();return `<div class="themebtn" role="group" aria-label="Appearance">${THOPTS.map(x=>`<button data-a="theme" data-v="${x[0]}" class="${p===x[0]?'on':''}" aria-pressed="${p===x[0]}">${x[1]}</button>`).join('')}</div>`};
const thToggle=()=>'';const _thToggleOld=(cls='')=>{const t=thResolve(thPref());return `<button class="thtog ${cls}" data-a="thflip" aria-label="Switch to ${t==='dark'?'light':'dark'} mode" title="Switch to ${t==='dark'?'light':'dark'} mode"><span class="ths">${ic('sun',16)}</span><span class="thm">${ic('moon',16)}</span></button>`};
Object.assign(ACT,{theme:b=>setTheme(b.dataset.v),thflip:()=>setTheme(thResolve(thPref())==='dark'?'light':'dark')});

/* landing: light hero in light mode, toggle in the nav */
landing=(old=>function(){let h=old();const dark=thResolve(thPref())==='dark';
 if(!dark)h=h.replace('class="lhero dark center"','class="lhero center"');
 h=h.replace('<a class="tl" href="#signin">Sign in</a>',`${thToggle()}<a class="tl" href="#signin">Sign in</a>`);
 h=h.replace(/<header class="lnav dk">/,'<header class="lnav">').replace(/ · orionai\.com/g,'');
 return h})(landing);
/* keep the nav honest to the theme: dark only over dark surfaces in dark mode */
document.addEventListener('scroll',()=>{const n=document.querySelector('.lnav');if(n&&document.documentElement.dataset.theme==='light')n.classList.remove('dk')},{passive:true});
/* admin follows the theme too */
adminPage=(old=>function(){return old().replace('<div class="aside-f">',`<div class="aside-f">${thToggle('admt')}`)})(adminPage);
admGate=(old=>function(){return old().replace('<h1>Orion Admin</h1>',`<h1>Orion Admin</h1>`).replace('<div class="agc">',`<div class="agc"><div style="display:flex;justify-content:flex-end;margin:-12px -12px 0 0">${thToggle()}</div>`)})(admGate);
/* if the app shell has no visible toggle on phones, add one to the mobile top bar */

/* ---------- compass star orb ---------- */
/* An 8-point compass star lives inside the orb. It turns slowly, breathes, glows in the color of the current task,
   leans toward your pointer, and spins briefly when tapped. Speeds ease between states so nothing jumps. */
(()=>{/* the star sits still inside the haze; a tap gives it a soft glow pulse */
 document.addEventListener('pointerdown',e=>{const j=e.target.closest&&e.target.closest('.jm');if(!j)return;j.classList.remove('tap');void j.offsetWidth;j.classList.add('tap');setTimeout(()=>j.classList.remove('tap'),900)},{passive:true});})();
/* hero: color changes a little more slowly, and a tap moves to the next color */
heroCycle=function(){clearInterval(HERO_T);const ks=Object.keys(ORBK);const nextK=()=>{const o=document.querySelector('.lhero .hmark .jm');if(!o){clearInterval(HERO_T);return}const k=ks[HERO_I++%ks.length];[...o.classList].filter(c=>c.startsWith('f-')).forEach(c=>o.classList.remove(c));o.classList.add('f-'+k)};HERO_T=setInterval(nextK,4200);
 const o=document.querySelector('.lhero .hmark');if(o&&!o._tap){o._tap=1;o.style.cursor='pointer';o.addEventListener('click',()=>{nextK();clearInterval(HERO_T);HERO_T=setInterval(nextK,4200)})}};
render();
/* settings: Appearance section first */
prefs=(old=>function(){return old();let h=old();const card=`<section class="card ps" id="ps-look"><div class="ch"><h3><span class="ptile">${ic('sun',15)}</span>Appearance</h3></div><p class="small" style="margin:-4px 0 12px">Light is the default. Auto follows your device. ${S&&S.user&&!S.user.guest?'Saved to your account.':'Saved on this device.'}</p>${themeBtns()}</section>`;
 h=h.replace('<div class="pnav">','<div class="pnav"><button class="chip" data-a="psgo" data-v="look">Appearance</button>').replace('<section class="card ps" id="ps-assistant">',card+'<section class="card ps" id="ps-assistant">');return h})(prefs);
render();

more=(old=>function(){return old().replace(/<div class="card" style="margin-top:16px"><h3>Appearance<\/h3><\/div>/,'')})(more);
try{localStorage.removeItem(THK)}catch(e){}
render();
