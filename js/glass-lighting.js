/* Visual-only: pointer reflections + aurora. Does not touch any sound/app logic. */
(()=>{const aur=document.createElement('div');aur.className='flow-aurora';aur.innerHTML='<i></i><i></i><i></i>';document.body.prepend(aur);
if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const halo=document.createElement('div');halo.id='flowLight';document.body.appendChild(halo);
const SEL='.sidebar,.topbar,.content,.section,.task,.rail-card,.panel,.project,.day,.focus-card,.year-month-card';
let x=0,y=0,t=null,raf=0;
const tick=()=>{raf=0;halo.style.transform='translate3d('+x+'px,'+y+'px,0)';halo.style.opacity=1;
 for(let el=t;el&&el!==document.body;el=el.parentElement){if(el.matches&&el.matches(SEL)){const r=el.getBoundingClientRect();el.style.setProperty('--mx',(x-r.left)+'px');el.style.setProperty('--my',(y-r.top)+'px')}}};
addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;t=e.target;if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{halo.style.opacity=0});
})();
