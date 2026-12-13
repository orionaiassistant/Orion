/* ui91: small confirmations don't clutter the chat.
   "Got it, I'll remember that" becomes a quick pop-up that fades on its own (with an X and Undo), not a chat message. */
(()=>{
const ACK=/^(Got it, )?I'll remember that\b/i;
function memToast(text,undo){document.querySelector('.mtoast')?.remove();
 const el=document.createElement('div');el.className='mtoast';el.setAttribute('role','status');
 el.innerHTML=`<span class="mt-i">${ic('check',16)}</span><div class="mt-t"><b>Saved to memory</b><span>${esc(text)}</span></div>${undo?'<button class="mt-u">Undo</button>':''}<button class="mt-x" aria-label="Dismiss">${ic('x',16)}</button><i class="mt-bar"></i>`;
 document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('in'));
 let t=setTimeout(close,4200);function close(){clearTimeout(t);el.classList.remove('in');el.classList.add('out');setTimeout(()=>el.remove(),260)}
 el.querySelector('.mt-x').onclick=close;el.addEventListener('mouseenter',()=>{clearTimeout(t);el.classList.add('hold')});el.addEventListener('mouseleave',()=>{el.classList.remove('hold');t=setTimeout(close,1800)});
 const u=el.querySelector('.mt-u');if(u)u.onclick=()=>{undo();close();try{toast('Removed from memory')}catch(e){}}}
brain=(o=>function(a,t,via){const res=o.apply(this,arguments);
 if(res&&typeof res.r==='string'&&ACK.test(res.r)){const saved=(a.memory||[])[0];const text=saved?saved.text:String(t||'');
  setTimeout(()=>{const i=a.chat.map(m=>m.t).lastIndexOf(res.r);if(i>=0){a.chat.splice(i,1);try{save();rMsgs()}catch(e){}}
   memToast(text,saved?()=>{a.memory=(a.memory||[]).filter(x=>x!==saved);try{save()}catch(e){}}:null)},60)}
 return res})(brain);
window.orionToastMemory=memToast;
})();
