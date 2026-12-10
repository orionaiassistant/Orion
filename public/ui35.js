/* ui35: Streaks, revamped.
   - every category has curated, doable-for-anyone options (or write your own), and each option has its own leaderboard
   - the art evolves: a spark, then signal rings, a network, a sphere, a grid, a glowing core, and at 365 days
     it becomes a full Orion orb with a North Star burst. Every new stage gets a level-up moment. */

SCAT[0][1]='Movement';SCAT[0][4]='Take a 10-minute walk';
const SKINDS={
 fitness:[['walk10','Take a 10-minute walk'],['stretch5','Stretch for 5 minutes'],['move20','Move for 20 minutes, any way'],['squats10','Do 10 squats or chair stands'],['stairs','Take the stairs once'],['dance','Dance to one song']],
 reading:[['pages5','Read 5 pages'],['read10','Read for 10 minutes'],['audiobook','Listen to one audiobook chapter'],['article','Read one good article'],['bedtime','Read before bed'],['chapter','Finish one chapter']],
 learning:[['language10','Practice a language for 10 minutes'],['word','Learn one new word'],['lesson','Watch or take one lesson'],['instrument','Practice an instrument'],['puzzle','Do one puzzle'],['fact','Learn one new thing']],
 mindful:[['breathe2','Breathe slowly for 2 minutes'],['meditate5','Meditate for 5 minutes'],['noscreen5','Five minutes with no screen'],['notice3','Notice 3 things around me'],['reflect','Pray or reflect'],['outside','Step outside for fresh air']],
 health:[['water','Drink a glass of water with each meal'],['produce','Eat a fruit or vegetable'],['meds','Take my medication on time'],['bed11','Be in bed by 11'],['floss','Floss'],['vitamins','Take my vitamins']],
 money:[['logspend','Write down what I spent'],['nospend','No-spend day'],['save5','Move $5 to savings'],['balance','Check my balance'],['cook','Cook instead of eating out'],['skipbuy','Skip one impulse buy']],
 creative:[['write3','Write 3 sentences'],['sketch','Sketch something'],['photo','Take one photo I like'],['music10','Make music for 10 minutes'],['newdish','Cook something new'],['idea','Write down one idea']],
 gratitude:[['grateful1','Write one thing I\'m grateful for'],['thank','Thank someone'],['kind','Do one kind thing'],['text','Message someone I care about'],['moment','Note one good moment'],['compliment','Give one compliment']]};
const kindName=(c,k)=>(SKINDS[c]||[]).find(x=>x[0]===k)?.[1]||null;
STK.kind=STK.kind||null;STK.bkind=null;

/* ---------- the evolving art ---------- */
const SPH=(()=>{const P=[],n=90,g=Math.PI*(3-Math.sqrt(5));for(let i=0;i<n;i++){const y=1-(i+.5)/n*2,r=Math.sqrt(1-y*y),t=g*i;P.push([Math.cos(t)*r,y,Math.sin(t)*r])}return P.map((_,i)=>P[(i*37)%n])})();
const STAR8='M50 4 L55 42 L96 50 L55 58 L50 96 L45 58 L4 50 L45 42Z';
let SART=0;
var streakArt=function(count,cat,z=96,{fresh=false}={}){const st=stageOf(count),L=st.lvl,c=scat(cat)[3],k='sa'+(++SART),years=Math.floor(count/365);
 const tilt=.42,proj=(p,R)=>{const [x,y,zz]=p,y2=y*Math.cos(tilt)-zz*Math.sin(tilt),z2=y*Math.sin(tilt)+zz*Math.cos(tilt);return[50+x*R,50+y2*R,z2]};
 let body='';
 if(L===0)body=`<circle cx="50" cy="50" r="3" class="sa-dot"/><circle cx="50" cy="50" r="14" class="sa-dash"/>`;
 else if(L<=2){/* spark and signal: a glowing point with rings going out */
  const rings=L===1?1:Math.min(3,1+Math.floor((count-3)/2));body=`${Array.from({length:rings},(_,i)=>`<circle cx="50" cy="50" r="10" class="sa-wave" style="animation-delay:${-i*1.1}s"/>`).join('')}<circle cx="50" cy="50" r="${L===1?4:5}" class="sa-core"/>`}
 else if(L<=4){/* node and network: a growing web on a golden spiral */
  const n=Math.min(29,count),sc=Math.sqrt(Math.max(n,10)),pts=Array.from({length:n},(_,i)=>{const a=i*2.39996,q=Math.sqrt(i+.6)/sc*34;return[50+Math.cos(a)*q,50+Math.sin(a)*q]});
  const ln=[];for(let i=1;i<n;i++){let b=0,bd=1e9;for(let j=0;j<i;j++){const d=(pts[i][0]-pts[j][0])**2+(pts[i][1]-pts[j][1])**2;if(d<bd){bd=d;b=j}}ln.push([i,b]);if(L===4&&i>4&&i%3===0)ln.push([i,Math.max(0,b-2)])}
  body=`<g class="sa-links">${ln.map(([a,b])=>`<line x1="${pts[a][0].toFixed(1)}" y1="${pts[a][1].toFixed(1)}" x2="${pts[b][0].toFixed(1)}" y2="${pts[b][1].toFixed(1)}"/>`).join('')}</g><g class="sa-nodes">${pts.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i===0?2.6:1.5}" ${i===n-1?'class="sa-new"':''}/>`).join('')}</g>`}
 else{/* cluster, grid, supercore, north star: the web wraps into a sphere and becomes the orb */
  const R=L>=8?38:L>=7?36:34,n=Math.min(SPH.length,30+Math.floor((Math.min(count,365)-30)/4)),pts=SPH.slice(0,n).map(p=>proj(p,R));
  const ln=[];for(let i=0;i<n;i++){let b=-1,bd=1e9;for(let j=0;j<n;j++){if(j===i)continue;const d=(pts[i][0]-pts[j][0])**2+(pts[i][1]-pts[j][1])**2;if(d<bd){bd=d;b=j}}if(b>i||!ln.some(x=>x[0]===b&&x[1]===i))ln.push([i,b])}
  const grid=L>=6?`<g class="sa-grid">${[-.6,-.3,0,.3,.6].map(v=>{const ry=R*Math.sqrt(1-v*v);return `<ellipse cx="50" cy="${(50+v*R*Math.cos(tilt)).toFixed(1)}" rx="${ry.toFixed(1)}" ry="${(ry*Math.sin(tilt)).toFixed(1)}"/>`}).join('')}${[0,45,90,135].map(a=>`<ellipse cx="50" cy="50" rx="${(R*Math.abs(Math.cos(a*Math.PI/180))).toFixed(1)}" ry="${R}"/>`).join('')}</g>`:'';
  body=`${L>=8?`<g class="sa-burst"><path d="${STAR8}" transform="rotate(22.5 50 50) translate(50 50) scale(.86) translate(-50 -50)"/><path d="${STAR8}" transform="translate(50 50) scale(1.04) translate(-50 -50)"/></g>`:''}
  <circle cx="50" cy="50" r="${R+1}" class="sa-lens" fill="url(#${k}l)"/>${grid}
  <g class="sa-links">${ln.map(([a,b])=>`<line x1="${pts[a][0].toFixed(1)}" y1="${pts[a][1].toFixed(1)}" x2="${pts[b][0].toFixed(1)}" y2="${pts[b][1].toFixed(1)}" style="opacity:${(.3+(pts[a][2]+1)*.3).toFixed(2)}"/>`).join('')}</g>
  ${L>=7?`<circle cx="50" cy="50" r="${R*.55}" fill="url(#${k}c)" class="sa-heart"/>`:''}
  <g class="sa-nodes">${pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(.7+(p[2]+1)*.6).toFixed(2)}" style="opacity:${(.35+(p[2]+1)*.32).toFixed(2)}"/>`).join('')}</g>
  ${L>=7?`<g class="sa-orbit"><ellipse cx="50" cy="50" rx="${R+5}" ry="${(R+5)*.32}"/><circle cx="${50+R+5}" cy="50" r="1.6"/></g>`:''}
  <circle cx="50" cy="50" r="${R+1}" class="sa-rim"/>${L>=8?`<path class="sa-star" d="${STAR8}" transform="translate(50 50) scale(.2) translate(-50 -50)"/>`:''}`}
 const yr=years>=1?Array.from({length:Math.min(4,years)},(_,i)=>`<circle cx="50" cy="50" r="${45+i*2.2}" class="sa-year"/>`).join(''):'';
 return `<svg class="sart L${L}${fresh?' fresh':''}" viewBox="0 0 100 100" width="${z}" height="${z}" style="--c:${c}" role="img" aria-label="${count} day streak: ${st.name}${years>=1?`, year ${years}`:''}">
 <defs><radialGradient id="${k}l" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="rgb(${L>=8?'90 140 255':c})" stop-opacity="${L>=7?.55:.32}"/><stop offset=".7" stop-color="#0A1430" stop-opacity=".9"/><stop offset="1" stop-color="#050A1A"/></radialGradient>
 <radialGradient id="${k}c" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="rgb(${L>=8?'150 190 255':c})" stop-opacity=".6"/><stop offset="1" stop-color="rgb(${c})" stop-opacity="0"/></radialGradient>
 <radialGradient id="${k}g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="rgb(${c})" stop-opacity="${Math.min(.45,.1+L*.05)}"/><stop offset="1" stop-color="rgb(${c})" stop-opacity="0"/></radialGradient></defs>
 <rect x="2" y="2" width="96" height="96" rx="22" class="sa-tile"/><circle cx="50" cy="50" r="46" fill="url(#${k}g)"/>${yr}${body}</svg>`};
constellation=(count,cat,z,o)=>streakArt(count,cat,z,o);

/* ---------- level-up moment ---------- */
function levelUp(count,cat){if(NXC.rm)return;const st=stageOf(count);const big=st.lvl>=8;const el=document.createElement('div');el.className='sa-lvl'+(big?' ns':'');
 el.innerHTML=`<div class="sa-lvlc">${streakArt(count,cat,big?240:200)}<span>${big?'You reached':'New stage'}</span><b>${st.name}</b><em>${count} days${big?' · a full year of showing up':''}</em></div>`;document.body.appendChild(el);
 try{chime(big?'done':'success')}catch(e){}requestAnimationFrame(()=>el.classList.add('in'));const close=()=>{el.classList.remove('in');setTimeout(()=>el.remove(),400)};el.onclick=close;setTimeout(close,big?3600:2400)}
ACT.stin=(old=>async function(b){const id=b.dataset.id,list=()=>ONLINE()?(STK.data?.streaks||[]):stLocal();await old(b);const s=list().find(x=>x.id===id);const n=s&&s.count;if(n&&STAGES.some(x=>x[0]===n))setTimeout(()=>levelUp(n,s.category),500)})(ACT.stin);

/* ---------- start-a-streak: curated options ---------- */
ACT.stpick=b=>{STK.pick=b.dataset.v;STK.kind=SKINDS[STK.pick][0][0];rerender()};
ACT.stkind=b=>{STK.kind=b.dataset.v;const f=document.querySelector('.stform input[name=t]');if(f){f.value=b.dataset.v==='own'?'':kindName(STK.pick,b.dataset.v);if(b.dataset.v==='own')f.focus()}document.querySelectorAll('.stkinds button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.stkinds button').forEach(x=>x.setAttribute('aria-checked',x===b))};
ACT.stbk=b=>{STK.bkind=b.value||null;if(ONLINE()){API(`/api/streaks/leaderboard?category=${STK.cat}${STK.bkind?'&kind='+STK.bkind:''}`).then(r=>{STK.board=r;rerender()}).catch(e=>toast(e.message))}else rerender()};
ACT.stcat=b=>{STK.cat=b.dataset.v;STK.bkind=null;if(ONLINE()){API('/api/streaks/leaderboard?category='+STK.cat).then(r=>{STK.board=r;rerender()}).catch(e=>toast(e.message))}else rerender()};
streaksPage=(old=>function(){if(!STK.kind||!kindName(STK.pick,STK.kind)&&STK.kind!=='own')STK.kind=SKINDS[STK.pick][0][0];let h=old();
 const opts=`<div class="stkinds" role="radiogroup" aria-label="Pick one">${SKINDS[STK.pick].map(([id,t])=>`<button type="button" role="radio" aria-checked="${STK.kind===id}" class="${STK.kind===id?'on':''}" data-a="stkind" data-v="${id}">${esc(t)}</button>`).join('')}<button type="button" role="radio" aria-checked="${STK.kind==='own'}" class="own${STK.kind==='own'?' on':''}" data-a="stkind" data-v="own">${ic('plus',13)} Write my own</button></div>`;
 h=h.replace(/(<form data-form="stnew" class="stform"><input name="t" maxlength="60" required placeholder=")[^"]*(")/,`${opts}$1Or write your own$2 value="${STK.kind==='own'?'':esc(kindName(STK.pick,STK.kind)||'')}"`);
 h=h.replace('<h3>Start a streak</h3>','<h3>Start a streak</h3><p class="small stsub">Pick a category, then one small thing you can do every day. Anything counts.</p>');
 /* leaderboard per streak type */
 if(STK.cat!=='all'&&SKINDS[STK.cat])h=h.replace(/(<\/div><\/div>\s*)(<ol class="stlist">|<p class="small stlbe">)/,`$1<label class="stbk"><span>Leaderboard for</span><select data-a="stbk" aria-label="Streak type">${[['','All '+scat(STK.cat)[1].toLowerCase()+' streaks'],...SKINDS[STK.cat]].map(([v,t])=>`<option value="${v}" ${STK.bkind===v||(!STK.bkind&&!v)?'selected':''}>${esc(t)}</option>`).join('')}</select></label>$2`);
 return h})(streaksPage);
/* the preview board filters by type too */
stBoard=(old=>function(){if(ONLINE())return STK.board;const me=XS().username||'you',list=stLocal().filter(s=>(STK.cat==='all'||s.category===STK.cat)&&(!STK.bkind||s.kind===STK.bkind)).map(s=>({username:me,category:s.category,count:aliveCount(s),you:true})).filter(x=>x.count>0).sort((a,b)=>b.count-a.count).slice(0,1);return{board:list.map((x,i)=>({...x,rank:i+1})),local:true}})(stBoard);
document.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('select[data-a=stbk]'))ACT.stbk(e.target)});
/* new streaks remember their type */
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset&&f.dataset.form==='stnew'){const t=f.t.value.trim(),k=STK.kind!=='own'&&kindName(STK.pick,STK.kind)===t?STK.kind:null;STK._kind=k}},true);

/* ---------- landing: watch it evolve to the North Star ---------- */
lsRun=function(){clearInterval(LS_T);LS_N=1;lsPaint(1);if(NXC.rm){LS_N=372;lsPaint(372);return}let last=0;
 LS_T=setInterval(()=>{const step=LS_N<14?1:LS_N<60?2:LS_N<150?5:9;LS_N=Math.min(372,LS_N+step);const lv=stageOf(LS_N).lvl;lsPaint(LS_N,{pop:lv!==last});last=lv;if(LS_N>=372)clearInterval(LS_T)},90)};
landing=(old=>function(){let h=old();
 h=h.replace(/<strong>(\d+)<\/strong><\/li>/g,'<strong>$1<small> days</small></strong></li>');
 h=h.replace('<b>It grows as you do.</b> Sparky, Signal, Node, Network, Cluster, Grid, Supercore, and the North Star at 365 days.','<b>It grows as you do.</b> A spark becomes a network, then a sphere, then a glowing core. At 365 days it becomes a full Orion orb.');
 h=h.replace('<b>8 categories.</b> Fitness, reading, learning, mindfulness, health, money, creativity and gratitude.','<b>8 categories, made for anyone.</b> Pick a small daily win, like a 10-minute walk, 5 pages, or one thing you\'re grateful for.');
 h=h.replace(/Fitness<\/span>/g,'Movement</span>').replace(/<span class="cat">([^]*?) Fitness<\/span>/g,'<span class="cat">$1 Movement</span>');
 h=h.replace('<span class="stk">'+ic('book',12)+' Read 10 pages</span>','<span class="stk">'+ic('book',12)+' Read 5 pages</span>');
 return h})(landing);
render();
