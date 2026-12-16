'use strict';

const one = (q, el=document) => el.querySelector(q);
const all = (q, el=document) => [...el.querySelectorAll(q)];
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const clock = s => Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const media = (task,m) => 'assets/'+(m==='detail'?'tipping':task.id+(m==='gls'?'':'-'+m))+'.mp4';
let zh = false;
const say = (en,cn) => zh?cn:en;
const words = pair => say(...pair);
const header = one('#header');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const langEls=all('[data-zh]').map(el=>[el,el.textContent]);
function menu(open) {
  header.classList.toggle('open',open);
  one('#menu').setAttribute('aria-expanded',open);
  one('#menu').innerHTML=icon(open?'closeIcon':'bars');
}
function currentSection(){
  header.classList.toggle('solid',scrollY>30);
  const sections=all('main>section');
  let current=sections.filter(s=>s.getBoundingClientRect().top<Math.min(165,innerHeight*.3)).pop();
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)current=sections.at(-1);
  for(const a of all('nav a'))a.classList.toggle('active',a.hash==='#'+current?.id);
}
one('#menu').onclick=()=>menu(!header.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes(one('#menu'))&&header.classList.contains('open'))menu(false)});
window.addEventListener('scroll',currentSection,{passive:true});
window.addEventListener('resize',currentSection);

// Each clip uses the same coordinates at any rendered size.
function interpolate(points,t){
  const b=points.findIndex(p=>p[0]>t);
  if(b<1)return points[b===0?0:points.length-1].slice(1);
  const [u,x,y]=points[b-1],[v,r,s]=points[b],f=(t-u)/(v-u);
  return [x+f*(r-x),y+f*(s-y)];
}
one('#channels').innerHTML=Array.from({length:6},(_,i)=>{
  const x=50+84*i;
  return `<path d="M260 53 C260 95 ${x} 78 ${x} 126" fill="none" stroke="#6df6d9" stroke-width="2"/>
    <path d="M${x} 166v42" stroke="#9bb4d6" stroke-width="2"/>
    <circle cx="${x}" cy="211" r="9" fill="#9bb4d6"/>
    <rect x="${x-29}" y="126" width="58" height="40" rx="8" fill="#1c343f" stroke="#57978d"/>
    <text x="${x}" y="151" fill="#f6fbff">z<tspan baseline-shift="sub" font-size="11">${i+1}</tspan></text>`;
}).join('');
one('.steps').innerHTML='<i></i>'.repeat(16);

function marker(){
  return `<svg class="tracking" viewBox="0 0 320 240" aria-hidden="true"><g opacity="0"><path d="M-12-23H-23V-12M12-23H23V-12M-12 23H-23V12M12 23H23V12"/></g></svg>`;
}
function drawMark(el,marks,t){
  if(!marks)return;
  el.setAttribute('opacity',t>=marks[0][0]&&t<=marks.at(-1)[0]?1:0);
  el.setAttribute('transform','translate('+interpolate(marks,t).join(' ')+')');
}

document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const names={gls:'GLS-Flow',flow:'Flow Policy',rtc:'Flow + RTC'};
const rateFor=(t,m)=>m==='gls'?t.rates.at(-1):m==='rtc'?(t.rtcRate??t.rates[1]):t.rates[0];
const methodIndex=(t,m)=>m==='gls'?t.rates.length-1:m==='rtc'?1:0;
const tr=(en,cn)=>`<span data-cn="${cn}" data-en="${en}">${en}</span>`;
const order=['coaster-shift','cup-shift','drawer','transport','insertion','placement'];
const groups=[];

function panel(t,m){
  const path=media(t,m);
  const detail=m==='detail';
  const name=detail?tr('Tipping demonstration','倾倒示意'):names[m];
  const status=detail?tr('By hand · loop','人工演示 · 循环'):m==='gls'?tr('Success','成功'):tr('Failure','失败');
  const stats=detail?tr('An off-center release can tip the cup.','偏心放置时，松手后杯子容易倾倒。'):
    `<span><b>${rateFor(t,m)}%</b> ${tr('success rate','成功率')}</span>${t.times?`<span><b>${t.times[methodIndex(t,m)]} s</b> ${tr('mean time','平均用时')}</span>`:''}`;
  return `<figure class="method ${m}">
    <figcaption><strong>${name}</strong><span class="status">${status}</span></figcaption>
    <div class="frame">
      <video muted playsinline preload="none" poster="${path.replace('.mp4','.jpg')}" data-src="${path}"></video>
      ${t.marks?marker():''}
      <span class="stage"></span>
    </div>
    <div class="figStats">${stats}</div>
  </figure>`;
}

function buildGroup(t){
  const group=document.createElement('article');
  group.className='trial '+t.kind;
  group.id=t.id;
  const methods=Object.keys(t.clips);
  const caption=t.shifts?tr('Dynamic','动态移位'):tr('Static','静态任务');
  group.innerHTML=`
    <div class="trialHeading">
      <div class="titleLine"><h2>${words(t.title)}</h2><span class="category">${caption}</span></div>
      <p class="taskIntro"></p>
      <p class="gain"><strong>+${rateFor(t,'gls')-rateFor(t,'flow')} ${tr('percentage points','个百分点')}</strong>GLS-Flow ${tr('vs.','对比')} Flow Policy</p>
    </div>
    <div class="panels" style="--n:${methods.length}">
      ${methods.map(m=>panel(t,m)).join('')}
    </div>
    <div class="timeline">
      <button class="pause">${icon('play')}</button>
      <input type="range" min="0" max="1000" value="0" disabled>
      <output>0:00</output>
      <select><option value="1">1×</option><option value="2" selected>2×</option><option value="3">3×</option></select>
    </div>
    ${t.rtcRate?`<div class="fixedRates">${tr('Fixed coaster success','固定杯垫成功率')}${['gls','flow','rtc'].map(m=>`<span>${names[m]} <b>${rateFor(t,m)}%</b></span>`).join('')}</div>`:''}`;
  one(t.shifts?'#dynamicTasks':'#staticTasks').append(group);
  return createPlayer(t,group,methods);
}

// Each row shares a time axis. Shift trials begin two seconds before the first
// visible displacement. Static trials use the beginning of their respective edits.
function createPlayer(task,root,methods){
  const play=one('.pause',root),range=one('input',root),out=one('output',root),speed=one('select',root);
  const clips=all('figure',root).map((fig,i)=>{
    const m=methods[i],v=one('video',fig);
    v.muted=true;
    v.loop=m==='detail';
    return {v,m,mark:one('g',fig),label:one('.stage',fig),offset:task.shifts?task.shifts[m]-2:0,cues:task.clips[m]};
  });
  let ready=false,loading=false,visible=false,playing=false,manualPause=reduced.matches;
  let leader,duration=0,raf=0,runId=0;

  function translate(){
    one('h2',root).textContent=words(task.title);
    one('.taskIntro',root).textContent=words(task.description);
    range.setAttribute('aria-label',words(task.title)+say(' · playback position',' · 播放进度'));
    speed.setAttribute('aria-label',words(task.title)+say(' · playback speed',' · 播放速度'));
    for(const {v,m} of clips){
      v.setAttribute('aria-label',words(task.title)+' · '+(names[m]||say('Hand demonstration','人工演示')));
    }
    buttonState();
    if(ready)paint();
  }
  function buttonState(){
    play.innerHTML=icon(playing?'pause':'play');
    play.setAttribute('aria-label',(playing?say('Pause ','暂停'):say('Play ','播放'))+words(task.title));
  }
  function elapsed(){
    return Math.max(0,leader.v.currentTime-leader.offset);
  }
  function paint(){
    const t=elapsed();
    range.value=Math.round(t/duration*1000);
    range.style.setProperty('--pct',range.value/10+'%');
    const text=clock(t)+' / '+clock(duration);
    if(out.textContent!==text){out.textContent=text;range.setAttribute('aria-valuetext',text)}
    for(const c of clips){
      const time=c.v.currentTime;
      const cue=c.cues.findLast(step=>step[0]<=time+.001)||c.cues[0];
      const stage=say(cue[1],cue[2]);
      if(c.label.textContent!==stage)c.label.textContent=stage;
      if(c.mark)drawMark(c.mark,task.marks[c.m],time);
    }
  }
  function launch(v){
    const stamp=runId;
    v.play().catch(e=>{
      if(stamp!==runId||!playing||e.name==='AbortError')return;
      manualPause=true;
      sync();
    });
  }
  function seek(t){
    for(const {v,offset} of clips){
      const target=v.loop?t%v.duration:Math.min(t+offset,v.duration);
      v.currentTime=target;
      if(playing&&v.paused&&target<v.duration)launch(v);
    }
    paint();
  }
  function tick(){
    if(!playing)return;
    const t=elapsed();
    if(leader.v.ended||t>=duration-.015){
      seek(0);
    }else{
      for(const c of clips){
        if(c===leader||c.v.loop||c.v.seeking)continue;
        const target=Math.min(c.v.duration,t+c.offset);
        if(Math.abs(c.v.currentTime-target)>.14)c.v.currentTime=target;
        if(c.v.paused&&target<c.v.duration-.04)launch(c.v);
      }
      paint();
    }
    raf=requestAnimationFrame(tick);
  }
  function sync(){
    const shouldPlay=ready&&visible&&!document.hidden&&!manualPause;
    if(shouldPlay===playing)return;
    playing=shouldPlay;runId++;
    cancelAnimationFrame(raf);
    buttonState();
    if(!playing){clips.forEach(({v})=>v.pause());return}
    if(elapsed()>=duration-.02)seek(0);
    for(const {v} of clips){
      v.playbackRate=Number(speed.value);
      if(v.currentTime<v.duration)launch(v);
    }
    tick();
  }
  async function load(){
    if(loading)return;
    loading=true;
    try{
      await Promise.all(clips.map(({v})=>new Promise((resolve,reject)=>{
        v.onloadedmetadata=resolve;
        v.onerror=reject;
        v.preload='auto';
        v.src=v.dataset.src;
      })));
      for(const c of clips)c.span=c.v.duration-c.offset;
      leader=clips.reduce((a,b)=>a.span>b.span?a:b);
      duration=leader.span;
      ready=true;range.disabled=false;
      seek(0);sync();
    }catch{
      loading=false;
      out.textContent=say('Retry playback','重试播放');
    }
  }
  range.oninput=()=>seek(duration*Number(range.value)/1000);
  speed.onchange=()=>clips.forEach(({v})=>v.playbackRate=Number(speed.value));
  play.onclick=()=>{
    manualPause=playing;
    visible=true;load();sync();
  };
  return {root,load,translate,sync,visible(on){visible=on;sync()}};
}

for(const id of order)groups.push(buildGroup(tasks.find(t=>t.id===id)));
const players=new Map(groups.map(g=>[one('.panels',g.root),g]));
const preload=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
    players.get(e.target).load();
    preload.unobserve(e.target);
  }
},{rootMargin:'300px 0px'});
const inView=new IntersectionObserver(entries=>{
  for(const e of entries)players.get(e.target).visible(e.isIntersecting&&e.intersectionRatio>=.22);
},{rootMargin:'-64px 0px 0px',threshold:[0,.22]});
for(const panelEl of players.keys()){preload.observe(panelEl);inView.observe(panelEl)}
document.addEventListener('visibilitychange',()=>groups.forEach(g=>g.sync()));

function results(){
  const statics=tasks.filter(t=>!t.times);
  const dynamic=tasks.filter(t=>t.times);
  const sim=[
    {title:['LIBERO-Long','LIBERO-Long'],rates:[76.9,87.5]},
    {title:['LIBERO-Spatial','LIBERO-Spatial'],rates:[52.2,88.1]},
    {title:['RoboTwin 2.0','RoboTwin 2.0'],rates:[10.2,27.5]}
  ];
  const sets=[
    [say('Static tasks','静态任务'),say('Mean success rose from 44% to 66%. Narrow-slot insertion saw the largest gain at 26 percentage points.','平均成功率从 44% 提高到 66%，其中窄槽插入的提升最大，达到 26 个百分点。'),statics,['gls','flow']],
    [say('Dynamic shifts','动态移位'),say('GLS-Flow surpassed Flow Policy by 25 percentage points after a cup shift and 27 after a coaster shift.','抓取物和杯垫移位时，GLS-Flow 的成功率分别比 Flow Policy 高 25 和 27 个百分点。'),dynamic,['gls','flow','rtc']],
    [say('Simulation','仿真实验'),say('Across 70 tasks, GLS-Flow outperformed Flow Policy on 65 and tied on five.','在 70 个仿真任务中，GLS-Flow 的成功率在 65 项中高于 Flow Policy，其余 5 项持平。'),sim,['gls','flow']]
  ];
  one('#resultsData').innerHTML=sets.map(([title,description,rows,methods])=>`
   <div class="resultSet">
    <div><h3>${title}</h3><p>${description}</p></div>
    <table aria-label="${title}"><thead><tr>
     <th scope="col">${say('Success rate','成功率')}</th>
     ${methods.map(m=>`<th scope="col">${names[m]}</th>`).join('')}
    </tr></thead>
    <tbody>${rows.map(t=>`<tr>
     <th scope="row">${words(t.title)}</th>
     ${methods.map(m=>`<td><strong>${rateFor(t,m)}%</strong>${t.times?`<small>${t.times[methodIndex(t,m)]} s</small>`:''}
     <i style="--p:${rateFor(t,m)}%"></i></td>`).join('')}
    </tr>`).join('')}</tbody></table>
   </div>`).join('');
}
function language(){
  document.documentElement.lang=zh?'zh-CN':'en';
  one('#lang span').textContent=zh?'English':'中文';
  one('#lang').lang=zh?'en':'zh-CN';
  for(const [el,txt] of langEls)el.textContent=zh?el.dataset.zh:txt;
  for(const el of all('[data-cn]'))el.textContent=zh?el.dataset.cn:el.dataset.en;
  one('#menu').setAttribute('aria-label',say('Menu','菜单'));
  one('#experiments').setAttribute('aria-label',say('Real-robot comparisons','真机实验对比'));
  groups.forEach(g=>g.translate());
  results();currentSection();
}
one('#lang').onclick=()=>{zh=!zh;language()};
language();

