/* ui67: streaks never run out of road.
   After 365 days, Sparky starts Year 2 (the journey to 730), then Year 3, and so on: a fresh track of
   cosmic milestones every year. Anniversaries, 500 and 1,000 days get their own big moments. */
(()=>{
const YN=[[30,'Starlight'],[60,'Aurora'],[100,'Pulsar'],[150,'Quasar'],[200,'Nebula'],[250,'Starfield'],[300,'Galaxy'],[365,'Orbit']];
const yrs=n=>n===365?'1 year':n%365===0?`${n/365} years`:`${n} days`;
// celebrated milestones beyond the first year (used by "next milestone", the big check-in moment and level badges)
const extra=[[500,'Legendary Sparky'],[1000,'Thousand-Day Sparky']];for(let y=2;y<=20;y++)extra.push([365*y,`${['','','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'][y]||y}-Orbit Sparky`]);
extra.sort((a,b)=>a[0]-b[0]).forEach(e=>{if(!STAGES.some(s=>s[0]===e[0]))STAGES.push(e)});STAGES.sort((a,b)=>a[0]-b[0]);
const base=sxJourney;
sxJourney=function(n){n=n||0;if(n<365)return base(n);
 const Y=Math.floor(n/365)+1,start=365*(Y-1),nodes=YN.map(([o,name])=>[start+o,o===365?`${Y} years`:name,o]);
 const next=nodes.find(x=>n<x[0]),L=nodes.filter(x=>n>=x[0]).length,lo=L?nodes[L-1][0]:start,hi=next?next[0]:start+365,seg=100/nodes.length;
 const pos=Math.min(100,L*seg+(next?((n-lo)/(hi-lo))*seg:0));
 return `<div class="sxj yr" style="--p:${pos.toFixed(1)}%"><div class="sxj-h"><b>Year ${Y}: the journey to ${(start+365).toLocaleString()}</b><span>Day ${n.toLocaleString()} · ${next?`${next[0]-n} day${next[0]-n===1?'':'s'} until <b>${next[1]}</b>`:'Another orbit complete!'}</span></div>
 <div class="sxj-yrs">${Array.from({length:Y-1},(_,i)=>`<span title="${i+1} year${i?'s':''} complete">${ic('check',11)} Year ${i+1}</span>`).join('')}</div>
 <div class="sxj-track"><div class="sxj-rail"><i></i></div><span class="sxj-me" title="Sparky is here">${spark('proud',30)}</span>
 ${nodes.map(([d,name,o],i)=>`<div class="sxj-n${n>=d?' got':''}${next&&next[0]===d?' next':''}" style="--i:${i}" title="Day ${d}"><span class="sxj-g">${n>=d?ic('check',13):`<b>${o===365?Y:o}</b>`}</span><em>${name}</em><small>${o===365?yrs(d):'+'+o}</small></div>`).join('')}</div></div>`};
})();
/* the brand mark everywhere (headers, sign-in, menus): Orion's belt in a glass sphere.
   Colors stay #2F6BFF/#1D3FB8/#0B1736 so the second Orion's purple version still recolors it. */
(()=>{let N=0;
brandMark=function(z=28){const k='bb'+(++N);
 return `<svg class="bmk bmk5" width="${z}" height="${z}" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="${k}g" cx="44%" cy="40%" r="66%"><stop offset="0" stop-color="#2F6BFF"/><stop offset=".48" stop-color="#1D3FB8"/><stop offset="1" stop-color="#0B1736"/></radialGradient><radialGradient id="${k}h" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#BFD5FF" stop-opacity=".55"/><stop offset="1" stop-color="#BFD5FF" stop-opacity="0"/></radialGradient></defs>
 <circle cx="32" cy="32" r="31" fill="url(#${k}g)"/><ellipse cx="32" cy="32" rx="21" ry="12" transform="rotate(-21 32 32)" fill="url(#${k}h)"/>
 <g fill="#fff"><circle cx="21.2" cy="36.1" r="3.6"/><circle cx="32" cy="32" r="4.2"/><circle cx="42.8" cy="27.9" r="3.4"/></g>
 <path d="M14 18a22 22 0 0 1 22-9" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.2" stroke-linecap="round"/>
 <circle cx="32" cy="32" r="30.4" fill="none" stroke="#fff" stroke-opacity=".22"/></svg>`};
try{render()}catch(e){}})();
