(()=>{try{
  if(typeof view!=='undefined'&&view==='inbox')view='today';
  const clean=()=>document.querySelectorAll('.nav button,.mobile-nav button').forEach(b=>{if(/\bInbox\b/i.test(b.textContent||''))b.remove()});
  clean();new MutationObserver(clean).observe(document.getElementById('nav')||document.body,{childList:true,subtree:true});
}catch(e){console.warn('Flow final guard:',e)}})();
