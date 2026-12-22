import {createWorld, portrait, rests, desks} from './art.js';

const $=id=>document.getElementById(id);
const names=['Aziz','Madina','Sardor','Sevara','Jasur','Laylo'];
const world=$('world');
const lounge=$('lounge');
const paint=createWorld(world,lounge);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let online=false,selected=-1,source,previous=-1,audio,demo=false,adding=-1;
const agents=rests.map(([x,y],i)=>{
  const button=document.createElement('button');
  button.className='person';
  button.innerHTML='<canvas width="40" height="44" aria-hidden="true"></canvas><div><strong></strong><span class="state"></span></div>';
  $('team').append(button);
  portrait(button.firstChild,i);
  button.addEventListener('click',()=>showPanel(i));
  const [dx,dy]=desks[i], lower=i>=3;
  const junction=[424,166], door=[424,198], bottom=[424,282];
  const lane=[x,lower?282:166];
  // Each route starts at the same junction. A new task can interrupt any trip.
  const routes={
    sleep:[junction,...(lower?[door,bottom]:[]),lane,[x,y]],
    coffee:[junction,[424,106],[462,106]],
    play:[junction,[580,166],[580,203],[590,203]],
    work:[junction,door,[352,198],...(lower?[[352,297]]:[]),[dx,lower?297:198],[dx,dy]]
  };
  return {x,y,routes,button,visible:false,atDesk:false,walking:false,dir:0,
    route:routes.sleep,pos:routes.sleep.length-1,goal:'sleep',activity:'sleep',elapsed:0,delay:0,session:null};
});

const activities={
  sleep:'Uxlayapti', coffee:'Qahva ichyapti', play:'O‘ynayapti', work:'Ishlayapti',
  pet:'Mushukni silayapti', walking:'Yo‘lda'
};
const breaks=[
  {kind:'coffee',duration:8},
  {kind:'play',duration:11},
  {kind:'pet',duration:5}
];
const breakGap=45;
let turn=0, nextBreak=0, waitForBreak=breakGap;

// Use the open strips in front of the sofas, away from the coffee table.
const naps=[[462,297],[565,297],[546,217],[462,217]];
const cat={x:462,y:297,spot:0,dir:-1,phase:'sleep',elapsed:0,route:[]};
function updateCat(dt){
  if(reduced.matches){
    [cat.x,cat.y]=naps[cat.spot];
    cat.phase='sleep';cat.route=[];cat.elapsed=0;
    return;
  }
  if(!online)return;
  cat.elapsed+=dt;
  if(agents.some(s=>s.goal==='pet' || s.activity==='pet'))return;
  if(cat.phase==='sleep'){
    if(cat.elapsed>=21){
      cat.phase='wake';
      cat.elapsed=0;
    }
    return;
  }
  if(cat.phase==='wake'){
    if(cat.elapsed<1.6)return;
    const [x,y]=naps[(cat.spot+1)%naps.length];
    if(cat.y!==y){
      const aisle=x>500?601:417;
      cat.route.push([aisle,cat.y],[aisle,y]);
    }
    cat.route.push([x,y]);
    cat.phase='walk';
    cat.elapsed=0;
  }
  const [x,y]=cat.route[0];
  const distance=Math.hypot(x-cat.x,y-cat.y);
  if(x!==cat.x)cat.dir=Math.sign(x-cat.x);
  if(distance<=dt*48){
    cat.x=x;cat.y=y;
    cat.route.shift();
    if(!cat.route.length){
      cat.spot=(cat.spot+1)%naps.length;
      cat.phase='sleep';
      cat.dir=-1;
      cat.elapsed=0;
    }
  }else{
    cat.x+=(x-cat.x)*dt*48/distance;
    cat.y+=(y-cat.y)*dt*48/distance;
  }
}

function updateBreaks(dt){
  if(!online || reduced.matches){
    agents.forEach(s=>{if(!s.session?.busy)s.goal='sleep';});
    return;
  }
  // Use one timer for the whole room so independent breaks never start together.
  for(const b of breaks){
    const current=agents.find(s=>s.goal===b.kind);
    if(current){
      if(current.activity===b.kind && current.elapsed>=b.duration)current.goal='sleep';
      return;
    }
  }
  waitForBreak=Math.max(0,waitForBreak-dt);
  if(waitForBreak>0)return;
  const {kind}=breaks[nextBreak];
  if(kind==='pet' && (cat.phase!=='sleep' || cat.elapsed<3 || cat.elapsed>=16))return;
  for(let offset=0;offset<agents.length;offset++){
    const i=(turn+offset)%agents.length,s=agents[i];
    if(!s.visible || s.goal!=='sleep' || s.activity!=='sleep' || s.elapsed<15 || s.session?.busy)continue;
    if(kind==='pet'){
      const [junction,door]=s.routes.work;
      s.routes.pet=[junction,door,[424,cat.y],[cat.x-27,cat.y]];
    }
    s.goal=kind;
    turn=(i+1)%agents.length;
    nextBreak=(nextBreak+1)%breaks.length;
    waitForBreak=breakGap;
    break;
  }
}

function move(s,dt){
  const target=s.routes[s.goal];
  if(reduced.matches || !s.visible){
    s.route=target;
    s.pos=target.length-1;
    s.delay=0;
  } else if(s.delay>0){
    s.delay-=dt;
    return;
  }
  let direction=1;
  if(s.route!==target){
    let shared=0;
    while(s.route[shared+1] && s.route[shared+1]===target[shared+1])shared++;
    if(s.pos<=shared)s.route=target;
    else direction=-1;
  }
  const to=direction>0?Math.floor(s.pos)+1:Math.ceil(s.pos)-1;
  if(s.route[to]){
    const [a,b]=s.route[to-direction], [u,v]=s.route[to];
    const speed=s.goal==='work'?146:72;
    const step=dt*speed/Math.hypot(u-a,v-b);
    s.dir=Math.sign(u-a);
    s.pos=step>=Math.abs(s.pos-to)?to:s.pos+step*direction;
  }
  const [a,b]=s.route[Math.floor(s.pos)], [u,v]=s.route[Math.ceil(s.pos)];
  const f=s.pos%1;
  s.x=a+f*(u-a);
  s.y=b+f*(v-b);
  s.walking=s.route!==target || s.pos!==target.length-1;
  const activity=s.walking?'walking':s.goal;
  if(activity!==s.activity){
    s.activity=activity;
    s.elapsed=0;
    if(selected>=0 && agents[selected]===s)refresh();
  }
  s.elapsed+=dt;
  s.atDesk=activity==='work';
  if(!s.walking)s.dir=0;
  updateLabel(s);
}

function updateLabel(s){
  const label=!s.visible?'+ Agent qo‘shish':!online?'Ulanmoqda':s.session?.active>1?s.session.active+' ta faol ish':s.session?.busy?'Ishlayapti':s.session?.service?'Vazifa berish':s.session?.waiting?'Kutilmoqda':activities[s.activity];
  if(s.label!==label){
    s.button.querySelector('.state').textContent=label;
    s.label=label;
  }
}

let last=0;
function frame(ms){
  if(ms-last>=33){
    const dt=Math.min(.08,(ms-last)/1000);
    last=ms;
    updateBreaks(dt);
    updateCat(dt);
    agents.forEach(s=>move(s,dt));
    paint(agents,reduced.matches?1:ms/1000,cat);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function chime(up){
  if(!audio || $('sound').ariaPressed!=='true')return;
  const start=audio.currentTime;
  (up?[523,784]:[784,659]).forEach((freq,i)=>{
    const osc=audio.createOscillator(),gain=audio.createGain(),t=start+i*.095;
    osc.frequency.value=freq;
    gain.gain.setValueAtTime(.045,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.2);
    osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.21);
  });
}
function display(state){
  if(state)demo=!!state.demo;
  $('settings').hidden=demo;
  $('add').hidden=demo || !state || state.seats.every(Boolean);
  $('unlink').hidden=demo;
  online=!!state?.connected;
  $('live').textContent=state?.demo?'Demo rejimi':online?'Ofis ulangan':state?'Jurnal topilmadi':'Qayta ulanmoqda';
  $('live').classList.toggle('ok',online);
  const n=state?.seats.filter(s=>s?.busy).length||0;
  if(online && previous>=0 && previous!==n)chime(n>previous);
  previous=online?n:-1;
  $('count').textContent=online?n+' / 6 ishlayapti':'';
  if(state)$('auto').value=state.threshold;
  let stagger=0;
  agents.forEach((s,i)=>{
    const data=state?.seats[i];
    if(state){
      s.session=data;
      s.visible=demo || !!data;
      if(!s.visible){
        s.goal='sleep';
        s.route=s.routes.sleep;
        s.pos=s.route.length-1;
        s.elapsed=0;
        s.atDesk=s.walking=false;
        [s.x,s.y]=rests[i];
      }
      if(Boolean(data?.busy)!==(s.goal==='work')){
        s.delay=stagger;
        stagger+=.12;
        s.goal=data?.busy?'work':'sleep';
      }
    }
    s.button.classList.toggle('busy',!!data?.busy);
    s.button.classList.toggle('empty',!s.visible);
    s.button.querySelector('strong').textContent=s.visible?s.session?.name||names[i]:(i+1)+'-stol';
    updateLabel(s);
  });
  refresh();
}
function refresh(){
  $('clock').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  if(selected<0)return;
  const s=agents[selected].session;
  $('agent-name').textContent=(s?.name||names[selected])+' · '+(selected+1)+'-stol';
  $('desc').textContent=!online?'Faol manba topilmadi.':s?.waiting?'Sessiya faollashishi kutilmoqda.':s?
    s.kind+' · '+(s.busy?'Ishlayapti':activities[agents[selected].activity]):
    'Bu o‘rin bo‘sh. Yangi vazifa boshlanganda agent ish stoliga boradi.';
  if(s?.model && s.active!==undefined){
    $('desc').textContent=s.model+' · '+(!online?'Manba topilmadi':s.active?s.active+' ta faol chat':'Faol chat yo‘q');
  }
  if(s?.service){
    $('desc').textContent=s.service+' · '+s.model;
    taskStatus(s);
  }else $('unlink').disabled=false;
  const seconds=s?Math.max(0,Math.floor(((s.busy?Date.now():s.end)-s.start)/1000)):0;
  $('elapsed').textContent=s?.start && online && !s.waiting?(s.active>1?'Eng uzoq faol vazifa':s.busy?'Ish vaqti':'Oxirgi ish davomiyligi')+' · '+Math.floor(seconds/60)+' daq '+seconds%60+' soniya':'';
}
function showPanel(i){
  adding=i>=0 && !demo && !agents[i].session ? i : -1;
  selected=adding<0 ? i : -1;
  $('options').hidden=i>=0;$('details').hidden=selected<0;
  $('connect').hidden=adding<0;
  if(adding>=0){
    $('connect-title').textContent='Agent qo‘shish · '+(i+1)+'-stol';
    $('nickname').value=names[i];
    $('custom').value='';
    $('token').value='';
    setMode(true);
  }
  if(selected>=0)openTask(agents[selected].session);
  refresh();$('panel').showModal();
  if(adding>=0)$('nickname').select();
}
$('add').onclick=()=>{
  const next=agents.findIndex(s=>!s.session);
  if(next>=0)showPanel(next);
};
const tasks=new Map();
const headers={'X-Office':'1','Content-Type':'application/json'};
let direct=true,services={},sequence=0;
async function api(route,data,signal){
  const response=await fetch(route,{headers,signal,method:data?'POST':'GET',body:data?JSON.stringify(data):undefined});
  if(response.status===204)return;
  const value=await response.json().catch(()=>null);
  if(!response.ok)throw Error(value?.error || 'Tanlov saqlanmadi. Model boshqa stolga ulangan bo‘lishi mumkin.');
  return value;
}
function connection(){
  return {service:$('service').value,base:$('base').value.trim()};
}
function validBase(){
  try {
    const url=new URL($('base').value.trim());
    return !url.username && !url.password && !url.search && !url.hash &&
      (url.protocol==='https:' || (url.protocol==='http:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname)));
  } catch {return false;}
}
function selectedModel(){
  return $('model').value==='*'?$('custom').value.trim():$('model').value;
}
function validate(){
  const manual=$('model').value==='*';
  $('custom').hidden=$('custom').disabled=!manual;
  $('custom').required=manual;
  $('link').disabled=!$('nickname').value.trim() || !/^[a-zA-Z0-9_][a-zA-Z0-9._:/+@[\]-]{0,159}$/.test(selectedModel()) ||
    (direct && !validBase());
}
function choices(items){
  const list=$('model');
  list.replaceChildren(...items.map(s=>new Option(s.label,s.model)));
  list.add(new Option('Model nomini qo‘lda kiritish','*'));
  list.value=items[0]?.model || '*';
  validate();
}
async function loadModels(){
  const id=++sequence;
  $('reload').disabled=true;
  $('hint').textContent='Modellar qidirilmoqda…';
  try{
    const result=direct?await api('/catalog',{...connection(),token:$('token').value.trim()}):await api('/models');
    if(id!==sequence)return;
    const list=direct?result.models.map(model=>({model,label:model})):
      result.map(s=>({model:s.model,label:s.model+(s.active?' · '+s.active+' ta faol vazifa':'')}));
    choices(list);
    $('hint').textContent=direct?'Ro‘yxatdan matn bilan ishlaydigan modelni tanlang.':
      'Bir xil modeldagi barcha vazifalar, shu jumladan yangi suhbatlar ham kuzatiladi. CLI model nomini yuborishi kerak.';
  }catch(e){
    if(id===sequence)$('hint').textContent=e.message+' Model nomini qo‘lda ham kiritishingiz mumkin.';
  }finally{if(id===sequence)$('reload').disabled=false;}
}
function changeService(){
  sequence++;
  $('token').value='';
  $('custom').value='';
  const base=services[$('service').value]||'';
  $('base').value=base;
  $('base').readOnly=!!base;
  $('reload').disabled=false;
  $('hint').textContent=base?'Model nomini yozing yoki «Modellarni olish»ni bosing. Kalit diskka saqlanmaydi.':
    'OpenAI formatini qo‘llaydigan ishonchli server manzilini kiriting. Kalit va vazifa shu manzilga yuboriladi.';
  choices([]);
}
async function setMode(useApi){
  const id=++sequence;
  direct=useApi;
  $('direct').ariaPressed=String(direct);
  $('monitor').ariaPressed=String(!direct);
  $('api-fields').hidden=!direct;
  $('base').disabled=$('service').disabled=$('token').disabled=!direct;
  $('reload').textContent=direct?'Modellarni olish':'Yangilash';
  $('custom').value='';
  choices([]);
  if(!direct)return loadModels();
  try{
    if(!$('service').length){
      services=await api('/services');
      if(id!==sequence)return;
      for(const service of Object.keys(services))$('service').add(new Option(service,service));
    }
    changeService();
  }catch(e){$('hint').textContent=e.message;}
}
$('direct').onclick=()=>setMode(true);
$('monitor').onclick=()=>setMode(false);
$('service').onchange=changeService;
$('base').oninput=()=>{
  sequence++;
  $('reload').disabled=false;
  $('token').value='';
  choices([]);
};
$('nickname').oninput=$('custom').oninput=$('model').onchange=validate;
$('reload').onclick=loadModels;
$('connect').onsubmit=async e=>{
  e.preventDefault();
  const i=adding;
  if(i<0 || $('link').disabled)return;
  const payload={name:$('nickname').value.trim(),model:selectedModel(),...(direct?connection():{})};
  const token=direct?$('token').value.trim():'';
  $('link').disabled=true;
  try{
    const {key}=await api('/seat/'+i,payload);
    if(payload.service)tasks.set(key,{token});
    $('panel').close();
  }catch(error){$('hint').textContent=error.message;validate();}
};
$('unlink').onclick=async()=>{
  const s=agents[selected]?.session;
  if(!s)return;
  try{
    await api('/seat/'+selected,{key:s.key,remove:true});
    tasks.delete(s.key);
    $('panel').close();
  }catch(error){alert(error.message);}
};
function openTask(s){
  $('task').hidden=!s?.service;
  $('task-key').value=$('prompt').value=$('answer').textContent='';
  if(!s?.service)return;
  const state=tasks.get(s.key)||{};
  tasks.set(s.key,state);
  $('destination').textContent=s.base;
  $('task-key').value=state.token||'';
  $('prompt').value=state.prompt||'';
  taskStatus(s);
}
function taskStatus(s){
  const state=tasks.get(s.key);
  if(!state || agents[selected]?.session?.key!==s.key)return;
  $('send').disabled=!!state.abort || !!s.busy;
  $('unlink').disabled=$('send').disabled;
  $('cancel').hidden=!state.abort;
  $('prompt').readOnly=!!state.abort;
  $('task-key').readOnly=!!state.abort;
  const text=state.abort?'Javob kutilmoqda…':state.text||'';
  if($('answer').textContent!==text)$('answer').textContent=text;
}
$('cancel').onclick=()=>tasks.get(agents[selected]?.session?.key)?.abort?.abort();
$('task').onsubmit=async e=>{
  e.preventDefault();
  const i=selected,s=agents[i]?.session;
  if(!s?.service || $('send').disabled || !$('prompt').value.trim())return;
  const state=tasks.get(s.key);
  state.token=$('task-key').value.trim();
  state.prompt=$('prompt').value.trim();
  state.abort=new AbortController();
  taskStatus(s);
  try {
    const result=await api('/run/'+i,{key:s.key,token:state.token,prompt:state.prompt},state.abort.signal);
    state.text=result.text;
  } catch(error){state.text=error.name==='AbortError'?'Kutish to‘xtatildi.':error.message;}
  finally {
    state.abort=null;
    taskStatus(agents[i].session||s);
    if(agents[selected]?.session?.key===s.key)$('answer').scrollIntoView({block:'nearest'});
  }
};
$('settings').onclick=()=>showPanel(-1);
$('panel').onclick=e=>{
  if(e.target!==$('panel'))return;
  const {left,right,top,bottom}=$('panel').getBoundingClientRect();
  if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)$('panel').close();
};
$('panel').onclose=()=>{
  selected=adding=-1;
  sequence++;
  $('token').value=$('task-key').value=$('prompt').value='';
};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.onfullscreenchange=()=>{
  $('full').ariaLabel=$('full').title=document.fullscreenElement?'Ekranni kichraytirish':'To‘liq ekran';
};
$('sound').onclick=()=>{
  audio??=new AudioContext();audio.resume();
  const enabled=$('sound').ariaPressed!=='true';
  $('sound').ariaPressed=String(enabled);
  $('sound').ariaLabel=$('sound').title=enabled?'Ovozni o‘chirish':'Ovozni yoqish';
  chime(true);
};
$('auto').onchange=async()=>{
  try {
    const res=await fetch('/threshold/'+$('auto').value,{method:'POST',headers:{'X-Office':'1'}});
    if(!res.ok)throw Error();
  } catch {alert('Sozlamani saqlab bo‘lmadi.');}
};
function hit(e){
  const el=e.currentTarget,r=el.getBoundingClientRect();
  const x=(e.clientX-r.left)*el.width/2/r.width+(el===lounge?375:0),y=(e.clientY-r.top)*318/r.height;
  return agents.findIndex((s,i)=>s.visible && Math.abs(x-s.x)<18 && y>s.y-44 && y<s.y+4 ||
    Math.abs(x-desks[i][0])<43 && y>desks[i][1]-65 && y<desks[i][1]+6);
}
world.onclick=lounge.onclick=e=>{const i=hit(e);if(i>=0)showPanel(i);};
world.onmousemove=lounge.onmousemove=e=>{e.currentTarget.style.cursor=hit(e)>=0?'pointer':'default';};
display(null);
setInterval(refresh,1000);
source=new EventSource('/events');
source.onmessage=e=>display(JSON.parse(e.data));
source.onerror=()=>display(null);
