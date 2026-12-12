/* ui79: a short, calm setup. Two steps: name and voice, then what to help with (short list, "Not sure yet" allowed).
   No personality picker: Orion sounds the same everywhere. The last button is "Done", not "Start talking". */
(()=>{
const FOCUS=[['organized','Stay organized'],['study','School'],['career','Work and career'],['money','Money'],['fitness','Health'],['news','Stay informed']];
const UNSURE='unsure';
setupView=(old=>function(){if(ob.step>1)ob.step=1;ob.personality='Warm and direct';
 let h=old();
 // step count: 2
 h=h.replace(/Step (\d) of 3/,'Step $1 of 2').replace(/<div class="steps">[\s\S]*?<\/div>/,`<div class="steps">${[0,1].map(i=>`<i class="${i<=ob.step?'on':''}"></i>`).join('')}</div>`);
 if(ob.step===1){const unsure=ob.focus.includes(UNSURE);
  h=h.replace(/<p class="mute" style="margin:8px 0 20px">[^<]*<\/p><div class="chips">[\s\S]*?<\/div>/,`<p class="mute" style="margin:8px 0 20px">Pick any, or skip for now. You can change this later.</p><div class="chips obf2">${FOCUS.map(f=>`<button class="chip${ob.focus.includes(f[0])?' on':''}" data-a="obf" data-f="${f[0]}">${f[1]}</button>`).join('')}<button class="chip ghostc${unsure?' on':''}" data-a="obf" data-f="${UNSURE}">Not sure yet</button></div>`);
  h=h.replace(/data-a="obnext">[^<]*</,'data-a="obnext">Done<')}
 return h})(setupView);
const oF=ACT.obf;ACT.obf=b=>{const f=b.dataset.f;if(f===UNSURE){ob.focus=ob.focus.includes(UNSURE)?[]:[UNSURE];render();return}ob.focus=ob.focus.filter(x=>x!==UNSURE);oF(b)};
const oN=ACT.obnext;ACT.obnext=b=>{if(ob.step===0)return oN(b);ob.step=2;ob.personality='Warm and direct';ob.focus=ob.focus.filter(x=>x!==UNSURE);return oN(b)};
})();
