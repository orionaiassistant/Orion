/* ui20: color with meaning, a living hero, and a friendlier app.
   Every area of Orion gets its own hue (used for its icon, page badge and accents), and the hero orb shows
   how the North Star's light changes as Orion works. */

/* ---------- one hue per area ---------- */
const HUES={orion:'91 141 255',ideas:'242 170 76',missions:'156 124 255',desktop:'70 190 240',goals:'60 200 130',decide:'240 110 140',briefings:'250 190 90',news:'80 170 250',knowledge:'45 200 180',phone:'60 200 130',calls:'45 200 180',history:'45 200 180',memory:'176 128 255',assistant:'91 141 255',integrations:'45 200 180',activity:'70 190 240',second:'120 160 255',prefs:'140 160 200',admin:'140 160 200',more:'140 160 200'};
const routeOf=()=>location.hash.slice(1).split('?')[0]||'home';
function hueApply(){const r=routeOf(),h=HUES[r]||HUES.orion;document.documentElement.style.setProperty('--hue',h);document.documentElement.dataset.route=r;
 /* page badge: the area's icon in its color, next to the title */
 const ph=document.querySelector('#root .ph h1');if(ph&&!ph.querySelector('.phi')){const n=NAV2.find(x=>x[0]===r);if(n)ph.insertAdjacentHTML('afterbegin',`<span class="phi">${ic(n[2],20)}</span>`)}
 /* nav tiles get their own hue */
 document.querySelectorAll('.rail a.nl:not([data-h])').forEach(a=>{const k=(a.getAttribute('href')||'').slice(1);a.dataset.h=1;a.style.setProperty('--h',HUES[k]||HUES.orion)})}

/* ---------- the hero: the North Star at work ---------- */
const HERO_STATES=[['idle','Ready when you are'],['listening','Listening'],['thinking','Thinking it through'],['executing','Building your week'],['done','Done. It\'s on your screen'],['approval','Okay to text Sam?']];
let HERO_I2=0,HERO_T2=null,HERO_L=null;
function heroTick(){const o=document.querySelector('.lhero .hmark .nx'),c=document.querySelector('.hstat');if(!o||!c){clearInterval(HERO_T2);HERO_T2=null;return}
 const [st,label]=HERO_STATES[HERO_I2++%HERO_STATES.length];for(const s of NX_STATES)o.classList.toggle('s-'+s,s===st);
 c.dataset.s=st;c.querySelector('span').textContent=label;c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');
 clearInterval(HERO_L);o.style.setProperty('--lvl','0');if(st==='listening'){let n=0;HERO_L=setInterval(()=>{n++;o.style.setProperty('--lvl',(.15+.45*Math.abs(Math.sin(n*.31)*Math.sin(n*.13+.4))).toFixed(2))},90)}nxKick()}
landing=(old=>function(){let h=old();
 h=h.replace(/<div class="hmark">[\s\S]*?<\/div><h1>/,`<div class="hmark">${mark('idle',184)}<div class="hstat" data-s="idle"><i></i><span>Ready when you are</span></div></div><h1>`);
 /* colorful feature pills */
 const pc={Texts:'45 200 180',Calls:'60 200 130',Workspace:'91 141 255',Research:'250 190 90',Memory:'176 128 255',Goals:'240 110 140'};
 h=h.replace(/<div class="hpills">([\s\S]*?)<\/div>/,(m,inner)=>`<div class="hpills">${inner.replace(/<span>([\s\S]*?)<\/span>/g,(x,s)=>{const k=(s.replace(/<[^>]+>/g,'').trim());return `<span style="--h:${pc[k]||'91 141 255'}">${s}</span>`})}</div>`);
 return h})(landing);

render=(old=>function(){old();hueApply();if(routeOf()==='home'){clearInterval(HERO_T2);HERO_I2=0;setTimeout(heroTick,600);HERO_T2=setInterval(heroTick,3000)}else{clearInterval(HERO_T2);clearInterval(HERO_L)}})(render);
new MutationObserver(()=>{if(!hueApply.p){hueApply.p=1;requestAnimationFrame(()=>{hueApply.p=0;hueApply()})}}).observe(document.getElementById('root'),{childList:true,subtree:true});
render.keep=true;render();
