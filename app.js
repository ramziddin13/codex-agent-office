import {createWorld, portrait, rests, desks} from './art.js';

const $=id=>document.getElementById(id);
const names=rests.map((_,i)=>'Agent '+(i+1));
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
  const [dx,dy]=desks[i],lower=i>=3;
  const path=[[x,y],[x,lower?296:170],[412,lower?296:170],[412,198],[362,198]];
  if(lower)path.push([362,297]);
  path.push([dx,lower?297:198],[dx,dy]);
  return {x,y,path,button,atDesk:false,walking:false,dir:0,pos:0,target:0,session:null};
});

function move(s,dt){
  if(s.delay>0 && !reduced.matches){s.delay-=dt;return;}
  const direction=Math.sign(s.target-s.pos);
  const to=direction>0?Math.floor(s.pos)+1:Math.ceil(s.pos)-1;
  s.walking=direction!==0;
  s.dir=0;
  if(direction){
    const [x,y]=s.path[to], [fromX,fromY]=s.path[to-direction];
    const dist=Math.hypot(x-fromX,y-fromY);
    const amount=dt*146/dist;
    s.dir=Math.sign(x-fromX);
    if(reduced.matches)s.pos=s.target;
    else if(amount>=Math.abs(s.pos-to))s.pos=to;
    else s.pos+=direction*amount;
    const [a,b]=s.path[Math.floor(s.pos)], [u,v]=s.path[Math.ceil(s.pos)];
    const f=s.pos%1;
    s.x=a+f*(u-a);s.y=b+f*(v-b);
    s.walking=s.pos!==s.target;
    if(!s.walking) s.dir=0;
  }
  s.atDesk=s.pos===s.path.length-1;
}

let last=0;
function frame(ms){
  if(ms-last>=33){
    const dt=Math.min(.08,(ms-last)/1000);
    last=ms;
    agents.forEach(s=>move(s,dt));
    paint(agents,reduced.matches?1:ms/1000);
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
  $('live').textContent=state?.demo?'Demo rejimi':online?'Codex ulangan':state?'Jurnal topilmadi':'Qayta ulanmoqda';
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
      if(!s.visible) {
        s.pos=0;s.target=0;s.atDesk=false;s.walking=false;
        [s.x,s.y]=rests[i];
      }
      const next=data?.busy?s.path.length-1:0;
      if(s.target!==next){
        s.delay=stagger;
        stagger+=.12;
        s.target=next;
      }
    }
    s.button.classList.toggle('busy',!!data?.busy);
    s.button.classList.toggle('empty',!s.visible);
    s.button.querySelector('strong').textContent=s.visible?s.session?.name||names[i]:(i+1)+'-stol';
    s.button.querySelector('.state').textContent=!s.visible?'+ Agent qo‘shish':
      !online?'Ulanmoqda':data?.busy?'Ishlayapti':data?.waiting?'Kutilmoqda':data?'Dam olyapti':'Tayyor';
  });
  refresh();
}
function refresh(){
  $('clock').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  if(selected<0)return;
  const s=agents[selected].session;
  $('agent-name').textContent=(s?.name||names[selected])+' · '+(selected+1)+'-stol';
  $('desc').textContent=!online?'Codex bilan aloqa yo‘q.':s?.waiting?'Sessiya faollashishi kutilmoqda.':s?
    s.kind+' · '+(s.busy?'Ishlayapti':'Dam olyapti'):
    'Bu o‘rin bo‘sh. Codex’da yangi vazifa boshlanganda robot ish stoliga boradi.';
  const seconds=s?Math.max(0,Math.floor(((s.busy?Date.now():s.end)-s.start)/1000)):0;
  $('elapsed').textContent=s && online && !s.waiting?(s.busy?'Ish vaqti':'Oxirgi ish davomiyligi')+' · '+Math.floor(seconds/60)+' daq '+seconds%60+' soniya':'';
}
function showPanel(i){
  adding=i>=0 && !demo && !agents[i].session ? i : -1;
  selected=adding<0 ? i : -1;
  $('options').hidden=i>=0;$('details').hidden=selected<0;
  $('connect').hidden=adding<0;
  if(adding>=0){
    $('connect-title').textContent='Agent qo‘shish · '+(i+1)+'-stol';
    $('nickname').value=names[i];
    loadSessions();
  }
  refresh();$('panel').showModal();
  if(adding>=0)$('nickname').select();
}
$('add').onclick=()=>{
  const next=agents.findIndex(s=>!s.session);
  if(next>=0)showPanel(next);
};
async function loadSessions(){
  const list=$('session');
  $('link').disabled=true;
  $('reload').disabled=true;
  list.replaceChildren();
  $('hint').textContent='Sessiyalar qidirilmoqda…';
  try {
    const response=await fetch('/available',{headers:{'X-Office':'1'}});
    if(!response.ok)throw Error();
    const choices=await response.json();
    for(const s of choices){
      const time=new Date(s.start).toLocaleTimeString('en-GB');
      const label=s.kind+' · '+time+' · '+(s.busy?'Faol':'Tugagan')+' · '+s.key.slice(0,4);
      list.add(new Option(label,s.key));
    }
    $('link').disabled=!choices.length;
    $('hint').textContent=choices.length?
      'Sessiyani oxirgi vazifa boshlangan vaqtga qarab tanlang. Faqat tanlangan sessiya shu stolga ulanadi.':
      'Bo‘sh sessiya topilmadi. Codex’da yangi suhbat ochib, vazifa bering. Keyin «Yangilash»ni bosing.';
  } catch {
    $('hint').textContent='Sessiyalarni olish imkoni bo‘lmadi. Qayta urinib ko‘ring.';
  } finally {$('reload').disabled=false;}
}
$('reload').onclick=loadSessions;
async function changeSeat(i,payload){
  try {
    const response=await fetch('/seat/'+i,{method:'POST',headers:{'X-Office':'1','Content-Type':'application/json'},body:JSON.stringify(payload)});
    if(!response.ok)throw Error();
    $('panel').close();
  } catch {alert('Tanlov saqlanmadi. Oynani yangilab, qayta urinib ko‘ring.');}
}
$('connect').onsubmit=e=>{
  e.preventDefault();
  const name=$('nickname').value.trim();
  if(name && adding>=0 && $('session').value)changeSeat(adding,{name,key:$('session').value});
};
$('unlink').onclick=()=>{
  const s=agents[selected]?.session;
  if(s)changeSeat(selected,{key:s.key,remove:true});
};
$('settings').onclick=()=>showPanel(-1);
$('panel').onclick=e=>{
  const {left,right,top,bottom}=$('panel').getBoundingClientRect();
  if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)$('panel').close();
};
$('panel').onclose=()=>{selected=-1;};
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
