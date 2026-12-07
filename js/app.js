/* Tiny satisfying UI sound + tactile ripples (enabled after first interaction by browser policy) */
let audioCtx;
const soundProfiles={
  tap:{freq:410,to:490,dur:.085,vol:0.105,type:'sine'},
  click:{freq:520,to:650,dur:.085,vol:0.115,type:'sine'},
  open:{freq:330,to:500,dur:.14,vol:0.105,type:'sine'},
  switch:{freq:250,to:430,dur:.11,vol:0.10,type:'triangle'},
  success:{freq:520,to:820,dur:.18,vol:0.12,type:'sine'},
  complete:{freq:392,to:784,dur:.26,vol:0.135,type:'sine'},
  close:{freq:560,to:350,dur:.11,vol:0.095,type:'sine'},
  today:{freq:390,to:540,dur:.11,vol:0.10,type:'sine'},
  inbox:{freq:430,to:590,dur:.11,vol:0.10,type:'sine'},
  upcoming:{freq:470,to:650,dur:.12,vol:0.10,type:'sine'},
  projects:{freq:520,to:700,dur:.12,vol:0.10,type:'triangle'},
  calendar:{freq:570,to:760,dur:.12,vol:0.10,type:'sine'},
  focus:{freq:300,to:470,dur:.15,vol:0.105,type:'sine'},
  completed:{freq:620,to:830,dur:.14,vol:0.11,type:'triangle'},
  search:{freq:680,to:860,dur:.11,vol:0.095,type:'sine'},
  taskOpen:{freq:360,to:570,dur:.13,vol:0.10,type:'sine'},
  scheduled:{freq:500,to:790,dur:.17,vol:0.105,type:'sine'},
  focusStart:{freq:280,to:560,dur:.23,vol:0.115,type:'sine'},
  focusPause:{freq:520,to:290,dur:.14,vol:0.095,type:'sine'},
  focusReset:{freq:430,to:330,dur:.11,vol:0.09,type:'triangle'},
  scroll:{freq:330,to:455,dur:.075,vol:0.085,type:'sine'},
  hover:{freq:300,to:370,dur:.05,vol:0.027,type:'sine'}
};
function ensureAudio(){
  audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended') audioCtx.resume();
  return audioCtx;
}
function tone(freq,to,dur,vol,type,when=0){
  const c=ensureAudio(),o=c.createOscillator(),g=c.createGain(),now=c.currentTime+when;
  o.type=type;o.frequency.setValueAtTime(freq,now);
  o.frequency.exponentialRampToValueAtTime(to,now+dur);
  g.gain.setValueAtTime(.0001,now);
  g.gain.exponentialRampToValueAtTime(vol,now+.008);
  g.gain.exponentialRampToValueAtTime(.0001,now+dur);
  o.connect(g).connect(c.destination);o.start(now);o.stop(now+dur+.012);
}
function uiSound(type='tap'){
  try{
    const p=soundProfiles[type]||soundProfiles.tap;
    tone(p.freq,p.to,p.dur,p.vol,p.type);
    if(type==='success'||type==='complete') tone(p.to,p.to*1.16,.10,p.vol*.55,p.type,.075);
  }catch(e){}
}
function viewSound(v){uiSound(soundProfiles[v]?v:'switch')}
// A gentle, layered glass-bell / warm-pad logo signature (~2.7 seconds).
function playFlowASMR(){
  try{
    const c=ensureAudio(), start=c.currentTime+.015;
    const master=c.createGain(); master.gain.setValueAtTime(.0001,start); master.gain.linearRampToValueAtTime(.42,start+.22); master.gain.setValueAtTime(.42,start+1.15); master.gain.exponentialRampToValueAtTime(.0001,start+2.72); master.connect(c.destination);
    // Soft warm pad with slow attack and a long, rounded release.
    [174.61,261.63,349.23].forEach((f,i)=>{
      const o=c.createOscillator(),g=c.createGain(),t=start+i*.12;
      o.type='sine'; o.frequency.setValueAtTime(f,t);
      g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.32/(i+1),t+.32); g.gain.setValueAtTime(.23/(i+1),t+1.1); g.gain.exponentialRampToValueAtTime(.0001,start+2.65);
      o.connect(g).connect(master); o.start(t); o.stop(start+2.75);
    });
    // Three airy, high glass notes, softly staggered.
    [[523.25,.18,.48],[659.25,.64,.52],[783.99,1.12,.68],[659.25,1.68,.82]].forEach(([f,delay,dur])=>{
      const o=c.createOscillator(),g=c.createGain(),t=start+delay;
      o.type='sine'; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*.997,t+dur);
      g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.10,t+.025); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g).connect(master); o.start(t); o.stop(t+dur+.02);
    });
  }catch(e){}
}
function taskOpenSound(t){
  if(t?.time) uiSound('scheduled'); else uiSound('taskOpen');
}
let lastScrollSound=0,lastScrollY=window.scrollY||0;
const flowScrollPositions=new WeakMap();
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b){
    let sound='tap';
    if(b.classList.contains('check')) sound='click';
    else if(b.classList.contains('task-more')){
      const card=b.closest('.task,[data-id]'), t=card?.dataset.id?tasks.find(x=>x.id===card.dataset.id):null;
      sound=t?.time?'scheduled':'taskOpen';
    }
    else if(b.id==='saveBtn') sound=(document.getElementById('taskTime')?.value?'scheduled':'success');
    else if(b.id==='toggleTimer' || (b.classList.contains('primary') && /Start focus|Pause/i.test(b.textContent||''))){
      sound=/Pause/i.test(b.textContent||'')?'focusPause':'focusStart';
    }
    else if(b.id==='resetTimer' || (b.classList.contains('secondary') && /Reset/i.test(b.textContent||''))) sound='focusReset';
    else if(b.closest('.nav')||b.closest('.mobile-nav')){
      const m=b.getAttribute('onclick')?.match(/setView\('([^']+)'/);
      sound=m&&soundProfiles[m[1]]?m[1]:'switch';
    }else if(b.id==='quickFocus') sound='focus';
    else if(b.id==='addBtn') sound='open';
    else if(b.id==='cancelBtn') sound='close';
    else if(b.id==='soundTest') sound='success';
    else if(b.classList.contains('theme-option')||b.classList.contains('theme')) sound='switch';
    else if(b.classList.contains('search-delete')) sound='close';
    else if(/Reset all/i.test(b.textContent||'')) sound='success';
    else if(b.classList.contains('secondary')) sound='click';
    else if(b.classList.contains('primary')) sound='open';
    uiSound(sound);
    const r=document.createElement('span'),rect=b.getBoundingClientRect(),size=Math.max(rect.width,rect.height);
    r.className='ripple';r.style.width=r.style.height=size+'px';
    r.style.left=(e.clientX-rect.left-size/2)+'px';r.style.top=(e.clientY-rect.top-size/2)+'px';
    b.appendChild(r);setTimeout(()=>r.remove(),600);
    return;
  }
  const taskBody=e.target.closest('.task-body,.task-more,.cal-task,.project');
  if(taskBody){
    const card=taskBody.closest('.task,[data-id]');
    const id=card?.dataset.id;
    const t=id?tasks.find(x=>x.id===id):null;
    if(t) taskOpenSound(t); else uiSound('click');
    return;
  }
  if(e.target.closest('.search')) uiSound('search');
  else if(e.target.closest('.panel,.day')) uiSound('click');
},{passive:true});

document.addEventListener('mouseover',e=>{
  const el=e.target.closest('.task,.project,.cal-task,.panel,.iconbtn');
  if(el && !el.dataset.flowHover){
    el.dataset.flowHover='1';
    uiSound('hover');
    setTimeout(()=>delete el.dataset.flowHover,350);
  }
},{passive:true});

function flowScrollFeedback(e){
  const target=e.target;
  const viewportTarget=target===window||target===document||target===document.documentElement||target===document.body;
  const key=viewportTarget?document:target;
  const y=viewportTarget?(window.scrollY||document.documentElement.scrollTop||0):(target?.scrollTop||0);
  const previous=flowScrollPositions.has(key)?flowScrollPositions.get(key):(viewportTarget?lastScrollY:y);
  const delta=Math.abs(y-previous);
  flowScrollPositions.set(key,y);
  if(viewportTarget)lastScrollY=y;
  if(delta<28)return;
  const now=performance.now();
  if(now-lastScrollSound<320)return;
  lastScrollSound=now;
  uiSound('scroll');
}
/* Capture scrolls from the page and inner scrolling panels (including the music modal). */
 document.addEventListener('scroll',flowScrollFeedback,{capture:true,passive:true});
 window.addEventListener('scroll',flowScrollFeedback,{passive:true});

document.addEventListener('keydown',e=>{
  if(e.key==='Enter' && (document.activeElement?.matches('input,textarea,select')||document.activeElement?.tagName==='BUTTON')) uiSound('click');
  else if(e.key==='Escape') uiSound('close');
},{passive:true});
document.addEventListener('pointerdown',()=>{try{ensureAudio()}catch(e){}},{once:true,passive:true});


const key='flow_tasks_v1';
const projectKey='flow_projects_v1';
const defaultProjects=[{id:'school',name:'School',emoji:'📚'},{id:'personal',name:'Personal',emoji:'🏠'},{id:'ideas',name:'Ideas',emoji:'💡'}];
let tasks=JSON.parse(localStorage.getItem(key)||'null')||[
{id:'1',title:'Finish science project',date:today(),time:'17:00',project:'school',priority:2,done:false,notes:'Prepare final presentation and review it.',tags:['school']},
{id:'2',title:'Study mathematics',date:today(),time:'19:00',project:'school',priority:1,done:false,tags:['school']},
{id:'3',title:'Reply to Alex',date:today(),time:'',project:'personal',priority:0,done:false},
{id:'4',title:'Online class',date:today(),time:'16:00',project:'school',priority:0,done:false},
{id:'5',title:'Organize desk',date:today(),time:'',project:'personal',priority:0,done:false},
{id:'6',title:'Read chapter 5',date:today(),time:'',project:'school',priority:0,done:false},
{id:'7',title:'Prepare presentation',date:tomorrow(),time:'',project:'school',priority:1,done:false}
];
let projects=JSON.parse(localStorage.getItem(projectKey)||'null')||defaultProjects;
let view='today', editId=null, timerDuration=25*60, timer=25*60, timerRunning=false, timerInterval=null;
const icons={today:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/></svg>',inbox:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><path d="M4 14h4l1.5 2h5l1.5-2h4"/></svg>',upcoming:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>',projects:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h4l2 2H17.5A2.5 2.5 0 0 1 20 9.5v7A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/></svg>',calendar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',focus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/></svg>',completed:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="8.5"/><path d="m8 12 2.7 2.7L16.5 9"/></svg>',search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4 4"/></svg>'};
function today(){return new Date().toISOString().slice(0,10)}function tomorrow(){let d=new Date();d.setDate(d.getDate()+1);return d.toISOString().slice(0,10)}
function save(){localStorage.setItem(key,JSON.stringify(tasks));localStorage.setItem(projectKey,JSON.stringify(projects));}
function migrateBuckets(){
  let changed=false;
  tasks.forEach(t=>{
    if(t.bucket)return;
    if(t.focusDone || (t.priority===2 && !t.date))t.bucket='focus';
    else if(!t.date)t.bucket='whenever';
    else if(t.date>today())t.bucket='next';
    else t.bucket='scheduled';
    changed=true;
  });
  if(changed)save();
}

function esc(s=''){return String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]))}
function fmtDate(d){if(!d)return '';if(d===today())return 'Today';if(d===tomorrow())return 'Tomorrow';return new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'})}
function projectName(id){return projects.find(p=>p.id===id)?.name||''}
let flowToastTimer=0;function toast(s){const t=document.getElementById('toast');if(!t)return;t.textContent=String(s??'');t.classList.add('show');clearTimeout(flowToastTimer);flowToastTimer=setTimeout(()=>t.classList.remove('show'),2200)}
function formatTime12(time){
  if(!time)return '';
  const m=String(time).match(/^(\\d{1,2}):(\\d{2})$/);
  if(!m)return time;
  let h=Number(m[1]),min=m[2],ap=h>=12?'PM':'AM';
  h=h%12||12;
  return `${h}:${min} ${ap}`;
}
function taskLocationText(t){
  const parts=[];
  if(t.date)parts.push(fmtDate(t.date));
  if(t.time)parts.push(formatTime12(t.time));
  return parts.join(' · ');
}
function taskHTML(t,focusMode=false){
  const bucketLabel={focus:'Focus',scheduled:'Scheduled',whenever:'Whenever',next:'Next'}[t.bucket]||'Inbox';
  return `<div class="task ${t.done?'done':''} ${focusMode?'focus-task':''} ${t.bucket==='focus'?'bucket-focus':''}" data-id="${t.id}">
    <button class="check" onclick="${focusMode?`toggleFocusTask('${t.id}')`:`toggleTask('${t.id}')`}" aria-label="Mark task done">${t.done?'✓':''}</button>
    <div class="task-body" onclick="openTask('${t.id}')"><div class="title">${esc(t.title)}</div><div class="meta"><span class="bucket-badge bucket-${t.bucket||'inbox'}">${bucketLabel}</span>${t.project?`<span class="pill">${esc(projectName(t.project))}</span>`:''}${t.priority?`<span class="priority ${t.priority===2?'p1':''}">${t.priority===2?'URGENT':'IMPORTANT'}</span>`:''}</div>${t.notes?`<div class="task-notes">${esc(t.notes).replace(/\n/g,'<br>')}</div>`:''}</div>
    <div class="due">${taskLocationText(t)}</div><button class="task-more" type="button" onclick="event.stopPropagation();openTask('${t.id}')" aria-label="Edit task" title="Edit task">⋯</button>
  </div>`
}
function renderNav(){let items=[['today','Today'],['upcoming','Upcoming'],['projects','Projects'],['calendar','Calendar'],['focus','Focus'],['completed','Completed'],['search','Search']];if(view==='inbox')view='today';document.getElementById('nav').innerHTML=items.map(([id,n])=>`<button class="${view===id?'active':''}" onclick="setView('${id}')"><span>${icons[id]}</span>${n}</button>`).join('');document.getElementById('mobileNav').innerHTML=items.slice(0,4).concat([['calendar','Calendar'],['focus','Focus']]).map(([id,n])=>`<button class="${view===id?'active':''}" onclick="setView('${id}')"><span>${icons[id]}</span>${n}</button>`).join('')+`<button class="music-nav" onclick="openMusic()"><span style="font-size:24px;line-height:24px">♫</span>Music</button>`}
function setView(v){if(v==='inbox')v='today';view=v;renderNav();render()}
function render(){if(view==='inbox')view='today';const c=document.getElementById('content');if(view.startsWith('project:'))renderProjectDetail(c,view.slice(8));else if(view==='today')renderToday(c);else if(view==='upcoming')renderUpcoming(c);else if(view==='projects')renderProjects(c);else if(view==='calendar')renderCalendar(c);else if(view==='focus')renderFocus(c);else if(view==='completed')renderCompleted(c);else renderSearch(c);renderRightRail()}
function renderRightRail(){const total=tasks.length,done=tasks.filter(t=>t.done).length,pct=total?Math.round(done/total*100):0;const timerEl=document.getElementById('railTimer');if(timerEl)timerEl.textContent=timeText(timer);const play=document.getElementById('railPlay');if(play){play.textContent=timerRunning?'Ⅱ':'▶';play.setAttribute('aria-label',timerRunning?'Pause focus':'Start focus')}const ring=document.getElementById('todayRing');if(ring)ring.style.setProperty('--progress',pct+'%');const d=document.getElementById('todayDone');if(d)d.textContent=done+'/'+total;const bar=document.getElementById('todayProgressBar');if(bar)bar.style.width=pct+'%';const txt=document.getElementById('todayProgressText');if(txt)txt.textContent=total?`${pct}% of your task list completed`:'Add your first task to begin';document.querySelectorAll('.rail-presets button').forEach(b=>b.classList.toggle('selected',parseInt(b.textContent)===Math.round(timerDuration/60)|| (b.textContent==='1h'&&Math.round(timerDuration/60)===60)));}
function railPreset(mins){if(timerRunning){toast('Pause the timer before changing duration');return}timerDuration=mins*60;timer=timerDuration;updateTimerUI();renderRightRail();if(view==='focus')renderFocus(document.getElementById('content'));}
function railToggleFocus(){if(view!=='focus'){setView('focus')}toggleTimer();renderRightRail();}
function openQuickBucket(bucket){openNew();const b=document.getElementById('taskBucket');if(b){b.value=bucket;syncTaskBucket()}document.getElementById('modalTitle').textContent='Quick add · '+({focus:'Focus',scheduled:'Scheduled',whenever:'Whenever',next:'Next'}[bucket]||'Task');}
function exportFlowData(){const payload={app:'Flow',version:2,exportedAt:new Date().toISOString(),tasks,projects,theme:localStorage.getItem('flow_theme')||'light',customAccent:localStorage.getItem('flow_custom_accent')||''};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='flow-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(url);toast('Flow data exported ✓')}
function importFlowData(event){const file=event.target.files&&event.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(!Array.isArray(data.tasks)||!Array.isArray(data.projects))throw new Error('This file is not a Flow backup');if(!confirm(`Import ${data.tasks.length} tasks and ${data.projects.length} projects? This replaces the current task and project data.`))return;tasks=data.tasks;projects=data.projects;save();if(data.theme){applyTheme(data.theme)}if(data.customAccent){localStorage.setItem('flow_custom_accent',data.customAccent);document.body.style.setProperty('--accent',data.customAccent);const picker=document.getElementById('customAccent');if(picker)picker.value=data.customAccent}render();renderRightRail();toast('Flow data imported ✓')}catch(err){toast('Could not import this file. Choose a valid Flow backup.')}finally{event.target.value=''}};reader.readAsText(file)}
function heading(title,sub,btn=true){return `<div class="hero"><div><div class="eyebrow">${new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</div><h1>${title}</h1><p>${sub}</p></div>${btn?'<button class="primary" onclick="openNew()">＋ Add task</button>':''}</div>`}
function listSection(title,items,sub=''){
  const live=items.length>0;
  return `<section class="section"><div class="section-head"><span class="section-title ${live?'bucket-live':''}">${title}</span><span class="section-sub ${live?'bucket-live':''}">${live?`${items.length} task${items.length===1?'':'s'}${sub?' · '+sub:''}`:sub}</span></div><div class="tasklist">${live?items.map(taskHTML).join(''):`<div class="empty">Nothing here. Enjoy the breathing room.</div>`}</div></section>`
}
function renderToday(c){
  // Today is a master view: every task appears here, while the original
  // bucket sections remain available below it. A task can therefore appear
  // in Today AND in Focus/Scheduled/Whenever/Next without being moved.
  const all=tasks.slice().sort((a,b)=>{
    if(a.done!==b.done) return a.done?1:-1;
    const ad=(a.date||'9999-12-31')+(a.time||'99:99');
    const bd=(b.date||'9999-12-31')+(b.time||'99:99');
    return ad.localeCompare(bd);
  });
  const focus=tasks.filter(t=>t.bucket==='focus'),
        scheduled=tasks.filter(t=>t.bucket==='scheduled'),
        whenever=tasks.filter(t=>t.bucket==='whenever'),
        next=tasks.filter(t=>t.bucket==='next').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const openCount=all.filter(t=>!t.done).length;
  c.innerHTML=heading(greeting(),`You have ${openCount} open task${openCount===1?'':'s'} in Flow.`)
    +listSection('📋 All Tasks',all,all.length?`${openCount} open · every task is shown here`: 'No tasks yet')
    +listSection('🔥 Focus',focus,focus.some(t=>!t.done)?'Active focus':'No open focus tasks')
    +listSection('Scheduled',scheduled,scheduled.some(t=>!t.done)?'Scheduled tasks':'No open scheduled tasks')
    +listSection('Whenever',whenever,whenever.some(t=>!t.done)?'No fixed date':'No open whenever tasks')
    +listSection('Next',next,next.some(t=>!t.done)?'Upcoming':'No open next tasks');
}
function greeting(){let h=new Date().getHours();return h<12?'☀️ Good morning':h<18?'🌤️ Good afternoon':'🌙 Good evening'}
function renderInbox(c){const items=tasks.filter(t=>!t.done&&!t.bucket);c.innerHTML=heading('Inbox','Capture first. Organize when you are ready.')+`<div class="panel" style="margin-bottom:18px"><b>Smart organize</b><p>Flow can suggest dates, projects and priorities for your inbox.</p><button class="primary" onclick="smartOrganize()">Organize inbox</button></div>`+listSection('📥 Inbox',items,'Frictionless capture')}
function renderUpcoming(c){const items=tasks.filter(t=>!t.done&&t.bucket==='next').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));c.innerHTML=heading('Upcoming','See what is coming without losing focus on today.')+listSection('Next up',items,'Scheduled tasks')}
function renderProjects(c){c.innerHTML=heading('Projects','Keep bigger outcomes organized without clutter.')+`<div class="panel"><button class="secondary" onclick="newProject()">＋ New project</button><div style="height:14px"></div>${projects.map(p=>{let n=tasks.filter(t=>t.project===p.id&&!t.done).length;return `<div class="project"><div class="project-info"><span class="project-dot"></span><div><b>${esc(p.emoji||'□')} ${esc(p.name)}</b><div class="section-sub">${n} open task${n===1?'':'s'}</div></div></div><button onclick="openProject('${p.id}')">→</button></div>`}).join('')}</div>`}
function renderCalendar(c){
  const year=Number(window.flowCalendarYear||new Date().getFullYear());
  const today=new Date();
  const todayKey=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const festivals={
    '2026-01-01':[{name:'New Year',type:'global',short:'New Year'}],
    '2026-02-14':[{name:"Valentine's Day",type:'global',short:'♥ Valentine’s Day'}],
    '2026-03-08':[{name:'International Women’s Day',type:'global',short:'♀ Women’s Day'}],
    '2026-04-22':[{name:'Earth Day',type:'global',short:'🌎 Earth Day'}],
    '2026-06-05':[{name:'World Environment Day',type:'global',short:'🌱 Environment Day'}],
    '2026-06-21':[{name:'International Yoga Day',type:'national',short:'🧘 Yoga Day'}],
    '2026-09-05':[{name:'Teachers’ Day (India)',type:'national',short:'✏ Teachers’ Day'}],
    '2026-11-14':[{name:'Children’s Day (India)',type:'national',short:'★ Children’s Day'}],
    '2026-12-31':[{name:'New Year’s Eve',type:'global',short:'✨ New Year’s Eve'}],
    '2026-01-13':[{name:'Lohri',type:'regional',short:'Lohri'}],
    '2026-01-14':[{name:'Makar Sankranti / Pongal',type:'hindu',short:'Sankranti · Pongal'}],
    '2026-01-26':[{name:'Republic Day',type:'national',short:'Republic Day'}],
    '2026-02-15':[{name:'Maha Shivaratri',type:'hindu',short:'Shivaratri'}],
    '2026-03-04':[{name:'Holi',type:'hindu',short:'Holi'}],
    '2026-03-21':[{name:'Eid al-Fitr (date may vary)',type:'islamic',short:'Eid al-Fitr'}],
    '2026-03-26':[{name:'Ram Navami',type:'hindu',short:'Ram Navami'}],
    '2026-03-31':[{name:'Mahavir Jayanti',type:'jain',short:'Mahavir Jayanti'}],
    '2026-04-03':[{name:'Good Friday',type:'christian',short:'Good Friday'}],
    '2026-04-14':[{name:'Baisakhi / Tamil New Year',type:'regional',short:'Baisakhi · New Year'}],
    '2026-05-01':[{name:'Buddha Purnima',type:'buddhist',short:'Buddha Purnima'}],
    '2026-05-27':[{name:'Eid al-Adha / Bakrid (date may vary)',type:'islamic',short:'Bakrid'}],
    '2026-06-26':[{name:'Muharram (date may vary)',type:'islamic',short:'Muharram'}],
    '2026-07-16':[{name:'Rath Yatra',type:'hindu',short:'Rath Yatra'}],
    '2026-08-15':[{name:'Independence Day',type:'national',short:'Independence Day'}],
    '2026-08-26':[{name:'Milad-un-Nabi (date may vary)',type:'islamic',short:'Milad-un-Nabi'}],
    '2026-08-28':[{name:'Raksha Bandhan',type:'hindu',short:'Raksha Bandhan'}],
    '2026-09-04':[{name:'Janmashtami',type:'hindu',short:'Janmashtami'}],
    '2026-09-14':[{name:'Ganesh Chaturthi',type:'hindu',short:'Ganesh Chaturthi'}],
    '2026-10-02':[{name:'Gandhi Jayanti',type:'national',short:'Gandhi Jayanti'}],
    '2026-10-20':[{name:'Dussehra / Vijayadashami',type:'hindu',short:'Dussehra'}],
    '2026-10-29':[{name:'Karwa Chauth',type:'hindu',short:'Karwa Chauth'}],
    '2026-11-08':[{name:'Diwali / Deepavali',type:'hindu',short:'Diwali'}],
    '2026-11-09':[{name:'Govardhan Puja',type:'hindu',short:'Govardhan Puja'}],
    '2026-11-11':[{name:'Bhai Dooj',type:'hindu',short:'Bhai Dooj'}],
    '2026-11-15':[{name:'Chhath Puja',type:'regional',short:'Chhath Puja'}],
    '2026-11-24':[{name:'Guru Nanak Jayanti',type:'sikh',short:'Guru Nanak Jayanti'}],
    '2026-12-25':[{name:'Christmas',type:'christian',short:'Christmas'}]
  };
  const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const weekdays=['S','M','T','W','T','F','S'];
  const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const safeTasksFor=key=>tasks.filter(t=>t.date===key&&!t.done);
  const monthCards=monthNames.map((name,month)=>{
    const first=new Date(year,month,1); const offset=first.getDay(); const count=new Date(year,month+1,0).getDate();
    let cells='';
    for(let i=0;i<offset;i++) cells+=`<div class="year-date empty-date" aria-hidden="true"></div>`;
    for(let day=1;day<=count;day++){
      const d=new Date(year,month,day); const key=dateKey(d); const isSunday=d.getDay()===0; const isSaturday=d.getDay()===6; const isToday=key===todayKey;
      const fest=festivals[key]||[]; const dayTasks=safeTasksFor(key);
      const festivalMarkup=fest.map(f=>`<span class="festival-chip festival-${f.type}" title="${esc(f.name)}">${esc(f.short)}</span>`).join('');
      const taskMarkup=dayTasks.slice(0,2).map(t=>`<button class="year-task-chip" title="${esc(t.title)}${t.time?' · '+esc(t.time):''}" onclick="event.stopPropagation();openTask('${String(t.id).replace(/'/g,"\'")}')">${esc(t.title)}</button>`).join('');
      const more=dayTasks.length>2?`<span class="year-more-tasks">+${dayTasks.length-2} more</span>`:'';
      const dayLabel=`${key}${fest.length?' · '+fest.map(f=>f.name).join(', '):''}${dayTasks.length?' · '+dayTasks.map(t=>t.title).join(', '):''}`;
      cells+=`<div class="year-date ${isSunday?'is-sunday':''} ${isSaturday?'is-saturday':''} ${isToday?'is-today':''} ${fest.length?'has-festival':''} ${((offset+day-1)%7)===0?'date-first-col':''} ${((offset+day-1)%7)===6?'date-last-col':''}" tabindex="0" role="button" onclick="openNewForDate('${key}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openNewForDate('${key}')}" aria-label="${esc(dayLabel)}. Click to add a task" title="${esc(dayLabel)} · Click to add a task"><span class="date-number">${day}</span>${festivalMarkup}${taskMarkup}${more}<span class="date-add-hint" aria-hidden="true">＋</span></div>`;
    }
    const total=Math.ceil((offset+count)/7)*7;
    for(let i=offset+count;i<total;i++) cells+=`<div class="year-date empty-date" aria-hidden="true"></div>`;
    const festivalCount=Object.keys(festivals).filter(k=>k.startsWith(`${year}-${String(month+1).padStart(2,'0')}-`)).length;
    return `<section class="year-month-card ${month===today.getMonth()&&year===today.getFullYear()?'current-month':''}"><header class="year-month-head"><div><span class="month-spark">✦</span><h3>${name}</h3></div><span class="month-mini-count">${festivalCount?`✺ ${festivalCount} festival${festivalCount===1?'':'s'}`:'Monthly view'}</span></header><div class="mini-weekdays">${weekdays.map((w,i)=>`<span class="${i===0?'weekday-sunday':''}">${w}</span>`).join('')}</div><div class="year-month-grid">${cells}</div></section>`;
  }).join('');
  const taskCount=tasks.filter(t=>t.date&&t.date.startsWith(String(year))&&!t.done).length;
  const festivalCount=Object.keys(festivals).filter(k=>k.startsWith(String(year))).length;
  c.innerHTML=heading('Calendar',`Your whole year, one colourful scroll. ${year===2026?'Major Indian festivals included for 2026.':'Your tasks and dates for '+year+'.'}`,false)+
    `<div class="year-calendar-toolbar"><div class="year-calendar-title"><span class="year-calendar-icon">✺</span><div><strong>${year}</strong><small>${taskCount} open scheduled task${taskCount===1?'':'s'} · ${festivalCount} festival dates${year===2026?'':' · festival dates shown for 2026 only'}</small></div></div><div class="year-calendar-actions"><button class="secondary" onclick="setCalendarYear(-1)" aria-label="Previous year">←</button><button class="secondary" onclick="setCalendarYear(0)">This year</button><button class="secondary" onclick="setCalendarYear(1)" aria-label="Next year">→</button></div></div>`+
    `<div class="calendar-legend"><span><i class="legend-dot sunday-dot"></i> Sunday</span><span><i class="legend-dot today-dot"></i> Today</span><span><i class="legend-dot festival-dot"></i> Festival / holiday</span><span><i class="legend-dot task-dot"></i> Scheduled task</span></div>`+
    `<div class="year-calendar-grid">${monthCards}</div>`+
    `<div class="festival-note">🪔 <b>Festival calendar note:</b> Major dates are provided as a helpful 2026 guide. Islamic and some regional/lunar festival dates can vary by location and local announcements.</div>`;
}
function openNewForDate(dateKey){
  openNew();
  const dateInput=document.getElementById('taskDate');
  const bucketInput=document.getElementById('taskBucket');
  if(dateInput)dateInput.value=dateKey;
  if(bucketInput)bucketInput.value='scheduled';
  syncTaskBucket();
  const title=document.getElementById('modalTitle');
  if(title)title.textContent='Add task · '+new Date(dateKey+'T12:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
  const saveBtn=document.getElementById('saveBtn');
  if(saveBtn)saveBtn.textContent='Create task';
}
function setCalendarYear(delta){
  const now=new Date();
  if(!window.flowCalendarYear)window.flowCalendarYear=now.getFullYear();
  window.flowCalendarYear=delta===0?now.getFullYear():window.flowCalendarYear+delta;
  renderCalendar(document.getElementById('content'));
  window.scrollTo({top:0,behavior:'smooth'});
}
function renderFocus(c){let active=tasks.find(t=>!t.done&&t.bucket==='focus');c.innerHTML=heading('Focus','One task. One timer. No noise.',false)+`<div class="grid"><div class="panel focus-card"><div class="eyebrow">CURRENT FOCUS</div><h2>${active?esc(active.title):'Choose a task to focus on'}</h2><div class="timer" id="timer">${timeText(timer)}</div><div class="focus-duration"><label>Quick session</label><div class="focus-presets">${[15,25,45,60,90,120].map(m=>`<button type="button" class="focus-preset ${Math.round(timerDuration/60)===m?'selected':''}" onclick="setFocusPreset(${m})" ${timerRunning?'disabled':''}>${m===60?'1 hour':m===120?'2 hours':m+' min'}</button>`).join('')}</div><label for="focusMinutes" class="focus-custom-label">Or choose your own time</label><div class="focus-duration-controls"><input id="focusMinutes" type="number" min="1" max="240" step="5" value="${Math.round(timerDuration/60)}" ${timerRunning?'disabled':''} aria-label="Custom focus session length in minutes"><span>minutes</span><button class="secondary" onclick="applyFocusDuration()" ${timerRunning?'disabled':''}>Apply</button></div><small>Pick a preset with one click, or enter any duration from 1 to 240 minutes.</small></div><div><button class="primary" onclick="toggleTimer()">${timerRunning?'Pause':'Start focus'}</button> <button class="secondary" onclick="resetTimer()">Reset</button></div><div class="progress"><div id="timerProgress"></div></div></div><div class="panel"><h3>Focus routine</h3><p>Use a distraction-free session. Set the length that works for you.</p><div class="tasklist">${tasks.filter(t=>!t.done&&t.bucket==='focus').slice(0,5).map(t=>taskHTML(t,true)).join('')||'<div class="empty">Nothing here. Enjoy the breathing room. ✨</div>'}</div></div></div>`;updateTimerUI()}
function timeText(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function updateTimerUI(){let el=document.getElementById('timer');if(el)el.textContent=timeText(timer);let p=document.getElementById('timerProgress');if(p)p.style.width=(100*(1-timer/Math.max(1,timerDuration)))+'%'}
function setFocusPreset(mins){if(timerRunning){toast('Pause the timer before changing duration');return}timerDuration=mins*60;timer=timerDuration;renderFocus(document.getElementById('content'));renderRightRail();toast('Ready for a '+(mins>=60?(mins/60)+' hour'+(mins===60?'':'s'):mins+' minute')+' focus session')}
function applyFocusDuration(){if(timerRunning){toast('Pause the timer before changing duration');return}let input=document.getElementById('focusMinutes');let mins=Number(input&&input.value);if(!Number.isFinite(mins)||mins<1||mins>240||!Number.isInteger(mins)){toast('Choose a whole number from 1 to 240 minutes');return}timerDuration=mins*60;timer=timerDuration;renderFocus(document.getElementById('content'));renderRightRail();toast('Focus duration set to '+mins+' minutes')}
function toggleTimer(){if(timerRunning){clearInterval(timerInterval);timerRunning=false}else{if(timer<=0)timer=timerDuration;timerRunning=true;timerInterval=setInterval(()=>{timer--;if(timer<=0){clearInterval(timerInterval);timerRunning=false;timer=0;uiSound('focusStart');toast('Focus session complete ✨')}updateTimerUI();renderRightRail();let start=document.querySelector('.focus-card .primary');if(start)start.textContent=timerRunning?'Pause':'Start focus';let durationInput=document.getElementById('focusMinutes');if(durationInput)durationInput.disabled=timerRunning},1000)}renderFocus(document.getElementById('content'))}
function resetTimer(){clearInterval(timerInterval);timerRunning=false;timer=timerDuration;renderFocus(document.getElementById('content'));renderRightRail()}
function renderCompleted(c){const items=tasks.filter(t=>t.done).sort((a,b)=>(b.completedAt||'').localeCompare(a.completedAt||''));c.innerHTML=heading('Completed','A quiet record of what you have finished.',false)+listSection('Completed tasks',items,'');}
function renderSearch(c){
  const q=document.getElementById('searchInput').value.trim().toLowerCase();
  const items=tasks.filter(t=>[t.title,t.notes,projectName(t.project),(t.tags||[]).join(' ')].join(' ').toLowerCase().includes(q));
  c.innerHTML=heading('Search',q?`Results for “${esc(q)}”`:'Search across your tasks, projects and notes.',false)+
    `<div class="search-management"><div class="search-management-copy"><span class="search-management-icon">✦</span><div><b>Task library & bulk actions</b><small>${tasks.length} total task${tasks.length===1?'':'s'} · ${tasks.filter(t=>t.done).length} completed · actions affect all tasks, not just search results</small></div></div><div class="search-management-actions"><button class="secondary" title="Mark all tasks incomplete" onclick="resetAllTasks()">↻ Reset all tasks</button><button class="search-delete" aria-label="Delete all tasks" title="Permanently delete every task" onclick="deleteAllTasks()">⌫ Delete all tasks</button></div></div>`+
    listSection(q?'Results':'All tasks',items,'');
}
function deleteAllTasks(){
  if(!tasks.length){toast('There are no tasks to delete.');return;}
  if(!confirm(`Delete ALL ${tasks.length} tasks from Flow? This permanently removes every task, including completed tasks. This cannot be undone.

Choose Cancel to keep your tasks.`))return;
  tasks=[];save();renderSearch(document.getElementById('content'));toast('All tasks deleted.');
}
function resetAllTasks(){
  if(!tasks.length){toast('No tasks to reset.');return;}
  if(!confirm('Reset all tasks to active? This will mark every task as incomplete, while keeping titles, dates, notes and projects.'))return;
  tasks=tasks.map(t=>({...t,done:false,focusDone:false,completedAt:''}));save();renderSearch(document.getElementById('content'));toast('All tasks reset to active.');
}
function initTimePicker(){
  const h=document.getElementById('taskHour'),m=document.getElementById('taskMinute');
  if(!h||!m)return;
  h.innerHTML=Array.from({length:12},(_,i)=>`<option value="${i+1}">${String(i+1).padStart(2,'0')}</option>`).join('');
  m.innerHTML=Array.from({length:12},(_,i)=>{const n=i*5;return `<option value="${String(n).padStart(2,'0')}">${String(n).padStart(2,'0')}</option>`}).join('');
}
function setTimePicker(value){
  initTimePicker();
  const h=document.getElementById('taskHour'),m=document.getElementById('taskMinute'),ap=document.getElementById('taskAmPm'),hidden=document.getElementById('taskTime');
  if(!h||!m||!ap||!hidden)return;
  if(!value){h.value='9';m.value='00';ap.value='AM';hidden.value='';return}
  let [hh,mm]=String(value).split(':').map(Number);if(!Number.isFinite(hh))return;
  ap.value=hh>=12?'PM':'AM';hh=hh%12||12;mm=Math.round((mm||0)/5)*5;if(mm===60){mm=0;hh=hh===12?1:hh+1}h.value=String(hh);m.value=String(mm).padStart(2,'0');hidden.value=`${String(ap.value==='PM'?(hh%12)+12:(hh%12)).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
}
function syncTimePicker(){
  const h=document.getElementById('taskHour'),m=document.getElementById('taskMinute'),ap=document.getElementById('taskAmPm'),hidden=document.getElementById('taskTime');if(!h||!m||!ap||!hidden)return;
  let hh=Number(h.value)||12;if(ap.value==='PM'&&hh<12)hh+=12;if(ap.value==='AM'&&hh===12)hh=0;hidden.value=`${String(hh).padStart(2,'0')}:${String(Number(m.value)||0).padStart(2,'0')}`;
}

function syncTaskBucket(){
  const b=document.getElementById('taskBucket'),d=document.getElementById('taskDate'),tm=document.getElementById('taskTime');
  if(!b||!d||!tm)return;
  if(b.value==='focus'){
    d.value='';tm.value='';d.disabled=true;tm.disabled=true;document.getElementById('timePicker')?.classList.add('disabled');
  }else if(b.value==='whenever'){
    d.value='';tm.value='';d.disabled=true;tm.disabled=true;document.getElementById('timePicker')?.classList.add('disabled');
  }else if(b.value==='next'){
    if(!d.value||d.value<=today())d.value=tomorrow();
    d.disabled=false;tm.disabled=false;document.getElementById('timePicker')?.classList.remove('disabled');
  }else{
    if(!d.value)d.value=today();
    d.disabled=false;tm.disabled=false;document.getElementById('timePicker')?.classList.remove('disabled');
  }
}
function openNew(){
  editId=null;document.getElementById('modalTitle').textContent='Add task';document.getElementById('saveBtn').textContent='Create task';
  fillProjects();['taskTitle','taskNotes'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('taskDate').value=today();setTimePicker('');
  document.getElementById('taskBucket').value='scheduled';document.getElementById('taskPriority').value='0';document.getElementById('taskRepeat').value='none';
  syncTaskBucket();document.getElementById('modal').classList.add('show');setTimeout(()=>document.getElementById('taskTitle').focus(),30)
}
function fillProjects(){document.getElementById('taskProject').innerHTML='<option value="">No project</option>'+projects.map(p=>`<option value="${p.id}">${esc(p.emoji||'□')} ${esc(p.name)}</option>`).join('')}
function openTask(id){
  let t=tasks.find(x=>x.id===id);if(!t)return;editId=id;
  document.getElementById('modalTitle').textContent='Edit task';document.getElementById('saveBtn').textContent='Save changes';fillProjects();
  document.getElementById('taskTitle').value=t.title;document.getElementById('taskDate').value=t.date||'';setTimePicker(t.time||'');
  document.getElementById('taskBucket').value=t.bucket||(!t.date?'whenever':(t.date>today()?'next':'scheduled'));
  document.getElementById('taskProject').value=t.project||'';document.getElementById('taskPriority').value=t.priority||0;document.getElementById('taskRepeat').value=t.repeat||'none';document.getElementById('taskNotes').value=t.notes||'';
  syncTaskBucket();document.getElementById('modal').classList.add('show')
}
function closeModal(){document.getElementById('modal').classList.remove('show')}
function parseNatural(text){let out={title:text,date:'',time:''};let m=text.match(/\b(today|tomorrow)\b/i);if(m){out.date=m[1].toLowerCase()==='today'?today():tomorrow();out.title=out.title.replace(m[0],'').trim()}let tm=text.match(/\b(?:at\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);if(tm){let h=+tm[1],min=tm[2]||'00',ap=tm[3].toLowerCase();if(ap==='pm'&&h<12)h+=12;if(ap==='am'&&h===12)h=0;out.time=String(h).padStart(2,'0')+':'+min;out.title=out.title.replace(tm[0],'').trim()}return out}
function saveTask(){
  let raw=document.getElementById('taskTitle').value.trim();if(!raw)return toast('Add a task title first.');
  syncTimePicker();let parsed=parseNatural(raw),bucket=document.getElementById('taskBucket').value;
  let date=document.getElementById('taskDate').value||parsed.date,time=document.getElementById('taskTime').value||parsed.time;
  if(bucket==='focus'||bucket==='whenever'){date='';time=''}
  else if(bucket==='next'&&(!date||date<=today()))date=tomorrow();
  let obj={title:parsed.title||raw,bucket,date,time,project:document.getElementById('taskProject').value,priority:+document.getElementById('taskPriority').value,repeat:document.getElementById('taskRepeat').value||'none',notes:document.getElementById('taskNotes').value,done:false};
  if(editId){const old=tasks.find(t=>t.id===editId);if(!old){closeModal();toast('That task no longer exists.');render();return}Object.assign(old,obj)}
  else{obj.id=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2));tasks.unshift(obj)}
  // Ask only from this user-initiated save action; browsers require permission.
  if(date&&time&&'Notification' in window&&Notification.permission==='default'){
    try{Notification.requestPermission().catch(()=>{});}catch(e){}
  }
  save();closeModal();render();toast(editId?'Task updated':'Task created ✓')
}
let celebrationTimer;
function playCompletionPartySound(){
  try{
    const c=ensureAudio(),now=c.currentTime+.02;
    // Bright, satisfying rising chimes followed by a soft party-popper sparkle.
    const master=c.createGain();master.gain.setValueAtTime(.0001,now);master.gain.linearRampToValueAtTime(.7,now+.035);master.gain.setValueAtTime(.58,now+.22);master.gain.exponentialRampToValueAtTime(.0001,now+2.15);master.connect(c.destination);
    [[523.25,0,.32],[659.25,.10,.38],[783.99,.22,.45],[1046.5,.36,.68],[1318.5,.49,.52],[1567.98,.64,.48],[1046.5,.93,.48],[1318.5,1.12,.62]].forEach(([f,durDelay,dur],i)=>{
      const o=c.createOscillator(),g=c.createGain(),t=now+durDelay;o.type=i>4?'sine':'triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.985,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(i>4?.17:.23,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.02);
    });
    // Short filtered noise burst gives a gentle celebratory pop without being harsh.
    const length=Math.floor(c.sampleRate*.42),buffer=c.createBuffer(1,length,c.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);
    const noise=c.createBufferSource(),filter=c.createBiquadFilter(),ng=c.createGain();noise.buffer=buffer;filter.type='highpass';filter.frequency.value=1800;ng.gain.setValueAtTime(.0001,now+.13);ng.gain.linearRampToValueAtTime(.18,now+.16);ng.gain.exponentialRampToValueAtTime(.0001,now+.55);noise.connect(filter).connect(ng).connect(c.destination);noise.start(now+.13);noise.stop(now+.56);
  }catch(e){try{uiSound('complete')}catch(_){} }
}
function celebrateTaskCompletion(title='Task completed'){
  let overlay=document.getElementById('flow-celebration');
  if(!overlay){overlay=document.createElement('div');overlay.id='flow-celebration';overlay.setAttribute('role','status');overlay.setAttribute('aria-live','polite');overlay.innerHTML='<div class="celebration-card"><span class="celebration-emoji">🎉</span><h2>Congratulations!</h2><p class="celebration-message">You did it! One more win for today.</p></div>';document.body.appendChild(overlay);}
  const msg=overlay.querySelector('.celebration-message');if(msg)msg.textContent=title?`“${title}” — nicely done!`:'You did it! One more win for today.';
  overlay.querySelectorAll('.confetti').forEach(el=>el.remove());
  const colors=['#ff6b8a','#ffc857','#6dd5a7','#8b7cff','#56c7ee','#ff9d5c'];
  for(let i=0;i<38;i++){const bit=document.createElement('i');bit.className='confetti';bit.style.left=(Math.random()*100)+'%';bit.style.background=colors[i%colors.length];bit.style.animationDelay=(Math.random()*.28)+'s';bit.style.transform=`rotate(${Math.random()*180}deg)`;bit.style.width=(6+Math.random()*6)+'px';bit.style.height=(9+Math.random()*9)+'px';overlay.appendChild(bit)}
  overlay.classList.add('show');playCompletionPartySound();clearTimeout(celebrationTimer);celebrationTimer=setTimeout(()=>overlay.classList.remove('show'),2300);
  overlay.onclick=()=>{clearTimeout(celebrationTimer);overlay.classList.remove('show')};
}
function createNextRecurringTask(t){
  if(!t||!t.repeat||t.repeat==='none')return false;
  const base=new Date((t.date||today())+'T12:00:00');
  if(t.repeat==='daily')base.setDate(base.getDate()+1);
  else if(t.repeat==='weekly')base.setDate(base.getDate()+7);
  else if(t.repeat==='monthly'){
    const originalDay=base.getDate();base.setDate(1);base.setMonth(base.getMonth()+1);
    const lastDay=new Date(base.getFullYear(),base.getMonth()+1,0).getDate();base.setDate(Math.min(originalDay,lastDay));
  }else return false;
  const nextDate=base.getFullYear()+'-'+String(base.getMonth()+1).padStart(2,'0')+'-'+String(base.getDate()).padStart(2,'0');
  const next={...t,id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2)),date:nextDate,done:false,completedAt:'',snoozedUntil:0};
  delete next._nextOccurrenceCreated;tasks.unshift(next);return true;
}
function toggleTask(id){
  let t=tasks.find(x=>x.id===id);if(!t)return;
  t.done=!t.done;t.completedAt=t.done?new Date().toISOString():'';
  const madeNext=t.done?createNextRecurringTask(t):false;
  save();
  if(t.done){render();celebrateTaskCompletion(t.title);toast(madeNext?'Completed ✓ · Next repeat scheduled':'Completed ✓ — moved to Completed')}
  else{render();toast('Task reopened')}
}
function toggleFocusTask(id){let t=tasks.find(x=>x.id===id);if(!t)return;t.done=!t.done;t.focusDone=t.done;t.completedAt=t.done?new Date().toISOString():'';const madeNext=t.done?createNextRecurringTask(t):false;save();render();if(t.done)celebrateTaskCompletion(t.title);toast(t.done?(madeNext?'Task complete · Next repeat scheduled':'Task complete ✓'):'Task reopened')}
function smartOrganize(){tasks.filter(t=>!t.done&&!t.date).forEach(t=>{if(/exam|assignment|project|study/i.test(t.title)){t.project=t.project||'school';t.priority=t.priority||1}});save();render();toast('Suggestions applied to your inbox')}
function newProject(){let name=prompt('Project name');if(!name)return;let id=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+Date.now();projects.push({id,name,emoji:'◆'});save();render();toast('Project created')}
function renderProjectDetail(c,id){
  const p=projects.find(x=>x.id===id);if(!p){renderProjects(c);return}
  const items=tasks.filter(t=>t.project===id);
  const focus=items.filter(t=>t.bucket==='focus'),scheduled=items.filter(t=>t.bucket==='scheduled'),whenever=items.filter(t=>t.bucket==='whenever'),next=items.filter(t=>t.bucket==='next');
  c.innerHTML=heading(`${esc(p.emoji||'□')} ${esc(p.name)}`,`All tasks in ${esc(p.name)} — organized by their Flow list.`)+
    listSection('🔥 Focus',focus,focus.length?`${focus.length} task${focus.length===1?'':'s'}`:'No focus tasks')+
    listSection('Scheduled',scheduled,scheduled.length?`${scheduled.length} task${scheduled.length===1?'':'s'}`:'No scheduled tasks')+
    listSection('Whenever',whenever,whenever.length?`${whenever.length} task${whenever.length===1?'':'s'}`:'No whenever tasks')+
    listSection('Next',next,next.length?`${next.length} task${next.length===1?'':'s'}`:'No upcoming tasks')+
    (items.filter(t=>!['focus','scheduled','whenever','next'].includes(t.bucket)).length?listSection('Other',items.filter(t=>!['focus','scheduled','whenever','next'].includes(t.bucket)),''):'');
}
function openProject(id){view='project:'+id;renderNav();render()}
const flowBrand=document.querySelector('.sidebar .brand');if(flowBrand){flowBrand.setAttribute('role','button');flowBrand.setAttribute('tabindex','0');flowBrand.setAttribute('aria-label','Flow home — play relaxing sound');const playBrandSound=()=>{flowBrand.classList.remove('flow-neon-active');void flowBrand.offsetWidth;flowBrand.classList.add('flow-neon-active');clearTimeout(flowBrand._neonTimer);flowBrand._neonTimer=setTimeout(()=>flowBrand.classList.remove('flow-neon-active'),2750);playFlowASMR();};flowBrand.addEventListener('click',playBrandSound);flowBrand.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();playBrandSound();}});}document.getElementById('addBtn').onclick=openNew;document.getElementById('cancelBtn').onclick=closeModal;document.getElementById('saveBtn').onclick=saveTask;document.getElementById('taskBucket').onchange=syncTaskBucket;['taskHour','taskMinute','taskAmPm'].forEach(id=>document.getElementById(id)?.addEventListener('change',syncTimePicker));document.getElementById('modal').onclick=e=>{if(e.target.id==='modal')closeModal()};document.getElementById('quickFocus').onclick=()=>setView('focus');const themeBtn=document.getElementById('themeBtn'),themeMenu=document.getElementById('themeMenu');function applyTheme(name){
  document.body.classList.remove('dark','theme-sage','theme-blue','theme-sand');
  if(name==='dark')document.body.classList.add('dark');
  if(name==='sage')document.body.classList.add('theme-sage');
  if(name==='blue')document.body.classList.add('theme-blue');
  if(name==='sand')document.body.classList.add('theme-sand');
  localStorage.setItem('flow_theme',name);
  document.querySelectorAll('.theme-option').forEach(b=>b.classList.toggle('selected',b.dataset.theme===name));
  const custom=localStorage.getItem('flow_custom_accent');
  if(custom)document.body.style.setProperty('--accent',custom);
}const mobileThemeBtn=document.getElementById('mobileThemeBtn');if(mobileThemeBtn){mobileThemeBtn.addEventListener('click',()=>{const names=['light','dark','sage','blue','sand'];const current=localStorage.getItem('flow_theme')||'light';const next=names[(names.indexOf(current)+1)%names.length];applyTheme(next);mobileThemeBtn.title='Appearance: '+next;mobileThemeBtn.setAttribute('aria-label','Appearance: '+next);});}themeBtn.onclick=()=>themeMenu.classList.toggle('show');document.querySelectorAll('.theme-option').forEach(b=>b.onclick=()=>{applyTheme(b.dataset.theme);themeMenu.classList.remove('show')});
document.getElementById('soundStyleBtn')?.addEventListener('click',e=>{
  e.stopPropagation();
  ['tap','click','switch','open','complete','success','close'].forEach((name,i)=>setTimeout(()=>uiSound(name),i*180));
});
document.addEventListener('click',e=>{if(!e.target.closest('.theme-wrap'))themeMenu.classList.remove('show')});document.getElementById('searchInput').oninput=()=>{if(view!=='search')view='search';renderNav();renderSearch(document.getElementById('content'))};document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openNew()}if(e.key==='Escape'){closeModal();themeMenu.classList.remove('show')}});
const musicTracks={
  1:{name:'Hope to See You Again',src:'assets/audio/hope-to-see-you-again.mp3'},
  2:{name:'Relax Deep',src:''},
  3:{name:'Focus Gentle',src:''},
  4:{name:'Peace Ambient',src:''},
  5:{name:'Sleepy Soft',src:''}
};
let selectedMusic=0;
const musicAudio=()=>document.getElementById('musicAudio');
function openMusic(){document.getElementById('musicModal')?.classList.add('show');updateMusicUI();}
function closeMusic(){document.getElementById('musicModal')?.classList.remove('show');updateMusicUI();}
function formatMusicTime(sec){if(!Number.isFinite(sec))return '0:00';const m=Math.floor(sec/60),s=Math.floor(sec%60);return m+':'+String(s).padStart(2,'0');}
function updateMusicUI(){
  const a=musicAudio();if(!a)return;
  const play=document.getElementById('musicPlay'),seek=document.getElementById('musicSeek');
  if(play)play.textContent=a.paused?'▶':'❚❚';
  if(seek)seek.value=a.duration?Math.round((a.currentTime/a.duration)*1000):0;
  const cur=document.getElementById('musicCurrent'),dur=document.getElementById('musicDuration');
  if(cur)cur.textContent=formatMusicTime(a.currentTime);
  if(dur)dur.textContent=formatMusicTime(a.duration);
  const mute=document.getElementById('musicMute');if(mute)mute.textContent=a.muted||a.volume===0?'🔇':'🔊';
  document.getElementById('musicLoop')?.classList.toggle('on',a.loop);
  const status=document.getElementById('musicStatus');
  if(status&&!selectedMusic)status.textContent='Select a track to start.';
}
function selectMusic(n){
  const track=musicTracks[n],a=musicAudio(),status=document.getElementById('musicStatus');
  if(!track||!a)return;
  if(!track.src){selectedMusic=n;document.querySelectorAll('.music-option').forEach(b=>b.classList.toggle('active',+b.dataset.track===n));if(status)status.textContent='Track '+n+' is reserved for your MP3.';a.pause();a.removeAttribute('src');a.load();updateMusicUI();updateMusicBackgroundUI();return;}
  selectedMusic=n;
  document.querySelectorAll('.music-option').forEach(b=>b.classList.toggle('active',+b.dataset.track===n));
  a.src=track.src;a.load();
  if(status)status.textContent='Track '+n+' · '+track.name;
  setupMediaSession();
  a.play().catch(()=>{});
  updateMusicUI();updateMusicBackgroundUI();
}
function stopMusic(){const a=musicAudio();if(a){a.pause();a.currentTime=0};updateMusicUI();const status=document.getElementById('musicStatus');if(status)status.textContent=selectedMusic?'Track '+selectedMusic+' stopped.':'Select a track to start.';updateMusicBackgroundUI();}
function toggleMusicPlay(){const a=musicAudio();if(!a?.src)return; if(a.paused)a.play().catch(()=>{});else a.pause();updateMusicUI();}
function seekMusic(v){const a=musicAudio();if(a?.duration)a.currentTime=(+v/1000)*a.duration;}
function skipMusic(sec){const a=musicAudio();if(a?.src)a.currentTime=Math.max(0,Math.min(a.duration||0,a.currentTime+sec));updateMusicUI();}
function updateMusicBackgroundUI(){
  const a=musicAudio(),mini=document.getElementById('musicMini');if(!a||!mini)return;
  const has=!!a.src&&selectedMusic>0;mini.classList.toggle('show',has);
  const t=musicTracks[selectedMusic];
  const title=document.getElementById('musicMiniTitle'),state=document.getElementById('musicMiniState'),play=document.getElementById('musicMiniPlay');
  if(title)title.textContent=t?.name||'Music';
  if(state)state.textContent=a.paused?'Paused':'Playing in background';
  if(play)play.textContent=a.paused?'▶':'❚❚';
}
function setupMediaSession(){
  if(!('mediaSession' in navigator))return;
  const t=musicTracks[selectedMusic];
  if(t){try{navigator.mediaSession.metadata=new MediaMetadata({title:t.name,artist:'Flow',album:'Mind-relaxing music'});}catch(e){}}
  const actions={play:()=>musicAudio()?.play().catch(()=>{}),pause:()=>musicAudio()?.pause(),seekbackward:()=>skipMusic(-10),seekforward:()=>skipMusic(10),previoustrack:()=>{},nexttrack:()=>{}};
  Object.entries(actions).forEach(([name,fn])=>{try{navigator.mediaSession.setActionHandler(name,fn)}catch(e){}});
}
function openAppearance(){
  const m=document.getElementById('appearanceMobileModal');if(!m)return;
  const cur=localStorage.getItem('flow_theme')||(localStorage.getItem('flow_dark')==='true'?'dark':'light');
  document.querySelectorAll('[data-mobile-theme]').forEach(b=>b.classList.toggle('selected',b.dataset.mobileTheme===cur));
  const c=localStorage.getItem('flow_custom_accent')||'#7567f2';const input=document.getElementById('customAccentMobile');if(input)input.value=c;
  m.classList.add('show');
}
function closeAppearance(){document.getElementById('appearanceMobileModal')?.classList.remove('show');}
document.getElementById('musicBtn')?.addEventListener('click',openMusic);
document.getElementById('musicModal')?.addEventListener('click',e=>{if(e.target.id==='musicModal')closeMusic();});
document.getElementById('appearanceMobileModal')?.addEventListener('click',e=>{if(e.target.id==='appearanceMobileModal')closeAppearance();});
document.getElementById('musicPlay')?.addEventListener('click',toggleMusicPlay);
document.getElementById('musicBack')?.addEventListener('click',()=>skipMusic(-10));
document.getElementById('musicForward')?.addEventListener('click',()=>skipMusic(10));
document.getElementById('musicSeek')?.addEventListener('input',e=>seekMusic(e.target.value));
document.getElementById('musicVolume')?.addEventListener('input',e=>{const a=musicAudio();if(a)a.volume=+e.target.value;updateMusicUI();});
document.getElementById('musicMute')?.addEventListener('click',()=>{const a=musicAudio();if(a){a.muted=!a.muted;updateMusicUI();}});
document.getElementById('musicLoop')?.addEventListener('click',()=>{const a=musicAudio();if(a){a.loop=!a.loop;updateMusicUI();}});
document.getElementById('musicSpeed')?.addEventListener('change',e=>{const a=musicAudio();if(a)a.playbackRate=+e.target.value;});
musicAudio()?.addEventListener('timeupdate',updateMusicUI);
musicAudio()?.addEventListener('loadedmetadata',updateMusicUI);
musicAudio()?.addEventListener('play',updateMusicUI);
musicAudio()?.addEventListener('pause',updateMusicUI);
musicAudio()?.addEventListener('pause',()=>{updateMusicUI();updateMusicBackgroundUI();});
musicAudio()?.addEventListener('play',()=>{updateMusicUI();updateMusicBackgroundUI();setupMediaSession();});
musicAudio()?.addEventListener('ended',()=>{updateMusicUI();updateMusicBackgroundUI();});
document.getElementById('musicMiniPlay')?.addEventListener('click',toggleMusicPlay);
document.getElementById('musicMiniStop')?.addEventListener('click',stopMusic);
document.getElementById('musicMiniOpen')?.addEventListener('click',openMusic);

document.querySelectorAll('[data-mobile-theme]').forEach(b=>b.addEventListener('click',()=>{applyTheme(b.dataset.mobileTheme);openAppearance();}));
// One-time cleanup for older saved manual accent colors (such as red), now that desktop Appearance is hidden.
// Users can still choose a new manual accent from the mobile Appearance panel afterwards.
if(!localStorage.getItem('flow_default_accent_reset_v1')){
  localStorage.removeItem('flow_custom_accent');
  localStorage.setItem('flow_default_accent_reset_v1','1');
}
document.getElementById('customAccentMobile')?.addEventListener('input',e=>{document.body.style.setProperty('--accent',e.target.value);localStorage.setItem('flow_custom_accent',e.target.value);});
migrateBuckets();
applyTheme(localStorage.getItem('flow_theme')||(localStorage.getItem('flow_dark')==='true'?'dark':'light'));
const customAccent=document.getElementById('customAccent');
if(customAccent){
  customAccent.value=localStorage.getItem('flow_custom_accent')||'#7567f2';
  customAccent.addEventListener('input',e=>{
    document.body.style.setProperty('--accent',e.target.value);
    localStorage.setItem('flow_custom_accent',e.target.value);
  });
}const dueAlerts={};
function dueTimestamp(t){if(!t.date||!t.time)return null;const d=new Date(t.date+'T'+t.time+':00');return Number.isNaN(d.getTime())?null:d.getTime()}
function showSnoozeActions(t,message){
  let box=document.getElementById('flow-reminder-actions');
  if(!box){box=document.createElement('div');box.id='flow-reminder-actions';box.setAttribute('role','alertdialog');box.setAttribute('aria-live','assertive');box.innerHTML='<div class="flow-reminder-copy"></div><div class="flow-reminder-buttons"><button type="button" data-min="5">Snooze 5m</button><button type="button" data-min="10">10m</button><button type="button" data-min="30">30m</button><button type="button" data-dismiss="1" aria-label="Dismiss reminder">Dismiss</button></div>';document.body.appendChild(box);box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.min)snoozeTask(box.dataset.taskId,+b.dataset.min);else if(b.dataset.dismiss)box.classList.remove('show')});}
  box.dataset.taskId=String(t.id);box.querySelector('.flow-reminder-copy').textContent=message;box.classList.add('show');
}
function snoozeTask(id,minutes){const t=tasks.find(x=>String(x.id)===String(id));if(!t)return;t.snoozedUntil=Date.now()+minutes*60000;save();const box=document.getElementById('flow-reminder-actions');if(box)box.classList.remove('show');toast('Reminder snoozed for '+minutes+' minutes');}
function dueNotify(t,kind){
  const snoozeKey=kind==='snooze'?'-'+(t.snoozedUntil||0):'';
  const alertKey=(t.id||t.title)+'-'+kind+'-'+t.date+'-'+t.time+snoozeKey;
  if(dueAlerts[alertKey])return;
  dueAlerts[alertKey]=true;
  if(kind==='snooze')t.snoozedUntil=0;
  try{if(navigator.vibrate)navigator.vibrate(kind==='end'?[180,90,180,90,260]:[100,70,100])}catch(e){}
  try{uiSound('success')}catch(e){}
  const message=kind==='soon'?'Task due in 1 minute: '+t.title:kind==='snooze'?'Snoozed reminder: '+t.title:'Task time reached: '+t.title;
  toast((kind==='soon'?'⏳ ':'⏰ ')+message);
  showSnoozeActions(t,message);
  try{if('Notification' in window && Notification.permission==='granted'){const n=new Notification(kind==='soon'?'Flow · 1 minute left':'Flow reminder',{body:message,tag:alertKey,renotify:false});n.onclick=()=>{try{window.focus()}catch(e){};n.close()}}}catch(e){}
  try{const el=document.querySelector('.task[data-id="'+CSS.escape(String(t.id))+'"]');if(el){el.classList.add('due-soon');setTimeout(()=>el.classList.remove('due-soon'),1800)}}catch(e){}
  if(kind==='snooze'){save();}
}
function checkTaskDueAlerts(){
  const now=Date.now();
  tasks.forEach(t=>{
    if(t.done)return;
    if(t.snoozedUntil){if(now>=t.snoozedUntil){dueNotify(t,'snooze')}return;}
    const due=dueTimestamp(t);if(due===null)return;
    const remaining=due-now;
    if(remaining>0&&remaining<=60000)dueNotify(t,'soon');
    if(remaining<=0&&remaining>-86400000)dueNotify(t,'end');
  });
}
setInterval(checkTaskDueAlerts,5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkTaskDueAlerts()});
window.addEventListener('focus',checkTaskDueAlerts);
setTimeout(checkTaskDueAlerts,500);
renderNav();render();
