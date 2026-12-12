/* ui89: chat gets its own clear space on desktop.
   A labeled chat panel on the left (your messages and Orion's replies, with the box to type in pinned below),
   the workspace on the right with your calendar, plans and cards. Both always fit side by side; nothing covers the other. */
(()=>{
function head(){if(routeOf()!=='orion')return;const c=document.querySelector('.convo');if(!c||c.querySelector('.cv-h'))return;
 const h=document.createElement('div');h.className='cv-h';h.innerHTML=`<span class="cv-t">${ic('chat',16)}<b>Chat</b></span><span class="cv-s">Your conversation with Orion</span>`;c.prepend(h)}
render=(o=>function(){const r=o.apply(this,arguments);try{head()}catch(e){}return r})(render);
new MutationObserver(()=>{try{if(routeOf()==='orion'&&document.querySelector('.convo')&&!document.querySelector('.cv-h'))head()}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});
try{head()}catch(e){}
})();
