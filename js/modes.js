/* Default / Light / Dark switch with a circular reveal. Visual only: no sound or app logic is touched. */
(()=>{const MODES=['light','dark'],root=document.documentElement,rm=matchMedia('(prefers-reduced-motion:reduce)');
let cur=MODES.includes(root.dataset.mode)?root.dataset.mode:'dark';
const sw=document.createElement('div');sw.className='mode-switch';sw.setAttribute('role','group');sw.setAttribute('aria-label','Appearance mode');
sw.innerHTML='<i></i>'+[['light','☀','Light'],['dark','☾','Neon']].map(a=>'<button type="button" data-mode="'+a[0]+'" title="'+a[2]+' mode" aria-label="'+a[2]+' mode">'+a[1]+'</button>').join('');
const ta=document.querySelector('.top-actions');ta.insertBefore(sw,document.getElementById('addBtn'));
function apply(m){cur=m;root.dataset.mode=m;try{localStorage.setItem('flow_mode',m)}catch(e){}
 try{if(typeof applyTheme==='function')applyTheme(m==='dark'?'dark':'light');else document.body.classList.toggle('dark',m==='dark')}catch(e){}
 sw.style.setProperty('--i',MODES.indexOf(m));
 sw.querySelectorAll('button').forEach(b=>{const on=b.dataset.mode===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
function go(m,x,y){if(m===cur)return;
 if(!document.startViewTransition||rm.matches){root.classList.add('mode-anim');apply(m);setTimeout(()=>root.classList.remove('mode-anim'),800);return}
 const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)),t=document.startViewTransition(()=>apply(m));
 t.ready.then(()=>{const o={duration:1100,easing:'cubic-bezier(.65,0,.35,1)',fill:'both'};
  root.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+r+'px at '+x+'px '+y+'px)'],opacity:[.15,1]},Object.assign({pseudoElement:'::view-transition-new(root)'},o));
  root.animate({opacity:[1,.5]},Object.assign({pseudoElement:'::view-transition-old(root)'},o))}).catch(()=>{})}
sw.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=b.getBoundingClientRect();let m=b.dataset.mode;
 if(m===cur&&matchMedia('(max-width:850px)').matches)m=MODES[(MODES.indexOf(cur)+1)%2];
 go(m,q.left+q.width/2,q.top+q.height/2)});
apply(cur);
})();
