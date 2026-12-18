const ink = '#201e37', shade = '#18192f', light = '#fff1c1';
let c;
const R = (x,y,w,h,color) => {
  c.fillStyle = color;
  c.fillRect(Math.round(x),Math.round(y),w,h);
};
function box(x,y,w,h,color,border=ink) {
  R(x+2,y,w-4,h,border); R(x,y+2,w,h-4,border);
  R(x+2,y+1,w-4,h-2,color); R(x+1,y+2,w-2,h-4,color);
}
function glow(x,y,d,color) {
  const g=c.createRadialGradient(x,y,0,x,y,d);
  g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
  R(x-d,y-d,2*d,2*d,g);
}
function grad(x,y,w,h,...colors) {
  const g=c.createLinearGradient(x,y,x,y+h);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  R(x,y,w,h,g);
}
function ellipse(x,y,w,h,col) {
  for(let i=-h;i<=h;i++){
    const k=Math.round(w*Math.sqrt(1-(i/h)**2));
    R(x-k,y+i,k*2,1,col);
  }
}
let seed=31;
function rand(max) {
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return Math.floor(seed/4294967296*max);
}
const letters={
  A:'0e11111f111111', C:'0f10101010100f', H:'1111111f111111',
  I:'0e04040404040e', K:'11121418141211', N:'11191915131311',
  O:'0e11111111110e', R:'1e11111e141211', S:'0f10100e01011e',
  W:'1111111515150a', X:'11110a040a1111'
};
function sign(x,y,text,col) {
  const w=text.length*12-2;
  box(x-w/2-7,y-6,w+14,27,'#2a2843');
  R(x-w/2-4,y+18,w+8,1,'#5a4c70');
  c.save();c.shadowColor=col;c.shadowBlur=9;
  [...text].forEach((ch,i)=>{
    if(!letters[ch])return;
    for(let j=0;j<7;j++){
      const v=parseInt(letters[ch].slice(j*2,j*2+2),16);
      for(let k=0;k<5;k++)if(v & (16>>k))R(x-w/2+i*12+k*2,y+j*2,2,2,col);
    }
  });
  c.restore();
}
function windowView(x,y,w,h,sun=false) {
  box(x-5,y-5,w+10,h+11,'#595477');
  R(x-2,y-2,w+4,h+4,shade);
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  grad(x,y,w,h,'#5953ad','#bb78c9','#ff999a','#ffce91');
  for(let i=0;i<25;i++)R(x+rand(w),y+rand(h/2),1,1,light);
  for(let i=0;i<9;i++){
    const a=x+rand(w),b=y+rand(26)+8;
    R(a,b,rand(32)+10,2,'#ffbfd559');R(a+7,b-2,10,2,'#ffbfd559');
  }
  if(sun){
    glow(x+w*.7,y+26,26,'#ffb271cc');
    ellipse(x+w*.7,y+26,10,10,'#ffdfa0');
    R(x+w*.7-11,y+29,22,1,'#ffaf93');R(x+w*.7-11,y+32,22,1,'#ffaf93');
  }
  for(let j=0;j<2;j++){
    for(let a=x;a<x+w;){
      const bw=rand(13)+8,bh=rand(22)+19-j*10;
      const col=j?'#3c3968':'#7f5693';
      const b=y+h-bh;
      R(a,b,bw,bh,col);
      if(rand(2)){
        R(a+3,b-3,bw-6,3,col); R(a+4,b-9,1,6,col); R(a+4,b-9,1,1,'#ffced1');
      }
      for(let v=b+3;v<y+h;v+=4)for(let u=a+2;u<a+bw-2;u+=4)
        if(rand(4)<2) R(u,v,2,2,rand(2)?'#ffbd89':'#c290c1');
      a+=bw+1;
    }
  }
  for(let i=0;i<20;i++)R(x+22-i,y+i*2,7,2,'#ffebef19');
  c.restore();
  const n=w<90?2:3;
  for(let i=1;i<n;i++){R(x+Math.round(w*i/n)-2,y,4,h,ink);R(x+Math.round(w*i/n),y,1,h,'#606287');}
  R(x,y+9,w,2,ink);
  box(x-7,y+h+2,w+14,6,'#b67e79');
  R(x-5,y+h+3,w+10,2,'#ffd1a0');
}
function lamp(x,y){
  R(x-1,0,2,y,ink);R(x-2,y-3,5,4,'#a57861');
  ellipse(x,y+7,5,5,'#ffdf87');
  for(let k=0;k<9;k++)R(x-k-3,y+k,7+k*2,1,k===8?'#f5a455':'#343347');
  R(x-7,y+9,15,2,'#fff2ad');
  glow(x,y+11,30,'#ffad4e77');
}
function plant(x,y,s=1){
  c.save();c.translate(x,y);c.scale(s,s);
  ellipse(0,0,11,3,'#17162f59');
  box(-7,-13,14,14,'#ba6b57');R(-5,-12,7,11,'#f1a476');R(-4,-10,2,7,'#ffd297');
  box(-9,-15,18,5,'#ffbc80');
  for(const [a,b] of [[-10,-27],[10,-31],[-1,-38],[-5,-31],[6,-25],[-11,-21],[1,-22]]){
    for(let k=0;k<8;k++){
      const w=k<2?2:k<6?4:3;
      const xx=Math.round(a*(1-k/9)), yy=b+k*2;
      R(xx-w-1,yy,2*w+2,3,'#204046');
      R(xx-w,yy,w,2,k<5?'#76cb7e':'#45aa77');
      R(xx,yy,w,2,'#318271');
    }
  }
  c.restore();
}
function vine(x,y){
  for(let k=0;k<5;k++){
    const len=rand(7)+2;
    for(let j=0;j<len;j++){
      const a=x+k*6+(j%2?1:-1);
      R(a,y+j*4,2,6,'#275053');R(a-2,y+j*4,5,4,rand(2)?'#3a9970':'#26776a');
      R(a-1,y+j*4,3,2,'#80cb78');
    }
  }
}
function bookStack(n){
  const colors=['#ed8c70','#67b69f','#f2c86e','#8a7abe','#619bd1'];
  return Array.from({length:n},()=>({w:rand(3)+3,h:rand(7)+8,color:colors[rand(colors.length)]}));
}
function books(x,y,stack){
  let a=x;
  for(const {w,h,color} of stack){
    R(a,y-h,w,h,ink);R(a+1,y-h,w-1,h,color);
    R(a+1,y-h+2,w-1,1,'#ffe0ac');a+=w;
  }
}
function shelf(x,y){
  box(x,y,45,53,'#a9604f');
  for(let j=0;j<3;j++){
    R(x+4,y+3+j*16,37,14,'#46303c');
    R(x+2,y+17+j*16,41,2,'#e8a471');
    books(x+5,y+17+j*16,bookStack(7));
  }
}
function mug(x,y,col=light){
  R(x+5,y-5,3,4,ink); R(x+5,y-4,2,2,col);
  box(x-1,y-7,8,8,col);R(x+1,y-6,4,2,'#784238');
}
function cafe(){
  shelf(399,19);
  box(397,75,51,30,'#884852');
  for(let a=400;a<446;a+=16){
    box(a,79,14,23,'#bb6b55');R(a+2,81,10,2,'#db8963');R(a+5,84,4,2,light);
  }
  box(394,71,57,8,'#d38763'); R(396,72,53,3,'#ffbf7d');
  box(406,51,23,21,'#454154');box(405,49,25,8,'#d8af95');
  R(410,58,15,11,ink);R(410,51,8,3,'#4a4653');R(423,52,3,2,'#8affcb');
  mug(415,69);mug(435,71,'#90d8cb');
  plant(433,18,.55);
}
function rug(x,y,w,h,col,edge) {
  box(x,y,w,h,col,'#4c394c');
  for(let j=0;j<2;j++){
    const a=4+j*3;
    R(x+a,y+a,w-2*a,1,edge);R(x+a,y+h-a-1,w-2*a,1,edge);
    R(x+a,y+a,1,h-2*a,edge);R(x+w-a-1,y+a,1,h-2*a,edge);
  }
  for(let i=10;i<w-9;i+=8){
    R(x+i,y-2,3,2,col);R(x+i,y+h,3,2,col);
  }
}
function sofa(x,y){
  R(x-3,y-4,166,11,'#36253766');
  box(x,y-40,160,42,'#843e57');
  for(let j=0;j<3;j++){
    const a=x+7+j*49;
    box(a,y-41,48,27,'#e47476','#743b55');
    R(a+3,y-40,42,3,'#ffad8c');
    R(a+3,y-34,42,13,'#f48a7b');
    R(a+2,y-20,44,4,'#c45569');
    box(a,y-17,48,12,'#f68c75','#9e425b');R(a+2,y-16,44,3,'#ffb78b');
    R(a+1,y-6,46,4,'#bb5366');
  }
  for(const a of [x-2,x+149]){
    box(a,y-26,13,27,'#c55862');R(a+2,y-24,9,13,'#fd9c7f');R(a+3,y+1,7,3,ink);
  }
  for (const a of [x+11,x+133]){
    box(a,y-28,15,15,'#f5bd5e','#a75a59');R(a+3,y-27,9,2,'#ffe69a');
    R(a+5,y-22,5,4,'#ec8d56');
  }
}
function table(){
  ellipse(519,203,46,9,'#34284088');
  box(482,178,74,27,'#8d4e48');
  box(480,172,78,26,'#d3825b');
  R(482,174,74,21,'#f6b374');
  for(let j=0;j<3;j++)R(484,179+6*j,70,1,'#e19a65');
  mug(491,187);mug(540,193,'#96e7db');
  box(501,183,16,9,'#607eaf');R(503,184,12,2,'#abdcdf');
  plant(526,186,.47);
}
function arcade(x,y) {
  box(x,y,31,54,'#51467d');
  box(x-1,y-4,33,11,'#aa5790');R(x+2,y-2,27,6,'#ffa373');
  for(let i=0;i<4;i++)R(x+4+i*6,y,4,2,'#fff0bb');
  box(x+3,y+8,25,19,'#1c223b');
  R(x+5,y+10,21,15,'#343967');
  for(let j=0;j<4;j++)R(x+7+j*5,y+13,3,3,'#fe879f');
  R(x+13,y+22,5,2,'#82fad1');R(x+15,y+20,1,3,'#82fad1');
  box(x-2,y+27,35,9,'#8670bd');
  R(x+7,y+24,2,8,ink);R(x+5,y+23,6,5,'#ff6978');
  R(x+19,y+30,4,3,'#f9a730');R(x+25,y+30,4,3,'#72e6bf');
  box(x+8,y+39,15,12,'#292944');R(x+13,y+41,5,2,'#e36b91');
}

export const desks=Array.from({length:6},(_,i)=>[76+114*(i%3),157+108*Math.floor(i/3)]);
export const rests=Array.from({length:6},(_,i)=>[470+49*(i%3),147+117*Math.floor(i/3)]);
function room(){
  seed=123;
  R(0,0,640,318,ink);
  grad(5,5,630,85,'#45395c','#6c547c');
  R(389,4,246,85,'#ab596249');
  for(let y=6;y<88;y+=10){
    R(5,y,630,1,'#2e294326');
    for(let x=8+rand(35);x<630;x+=35)R(x,y,1,10,'#281f392e');
  }
  R(4,79,632,12,'#342b47');R(5,81,628,3,'#96626e');
  c.save(); c.beginPath();c.rect(5,90,630,219);c.clip();
  for(let y=90;y<310;y+=12){
    for(let x=5-rand(61);x<635;x+=61){
      R(x,y,61,12,'#864e54');
      R(x+1,y,60,11,['#ba7761','#b77360','#ae6c5a','#c48065','#c07a62'][rand(5)]);
      R(x+1,y,60,1,'#f0ae794f');
      for(let j=0;j<5;j++)R(x+rand(41),y+2+rand(8),rand(16)+4,1,rand(2)?'#82495940':'#ffbc823b');
      R(x+2,y+5,1,1,'#965356');
    }
  }
  R(0,90,384,220,'#4536613d');
  grad(5,90,630,24,'#31253e80','#31253e00');
  c.restore();
  R(4,309,632,4,'#745165');R(5,309,630,1,'#d19079');
  windowView(26,15,98,53,true);windowView(256,15,98,53);windowView(561,15,59,53);
  sign(190,31,'ISH XONASI','#80ffdf');
  sign(501,31,'COWORK','#ffaac8');
  for(const a of [158,222]){
    R(a,59,2,12,ink);R(a-6,61,14,2,'#e99c90');
    R(a-4,65,10,2,'#c58086');
  }
  box(170,54,40,17,'#39364f');
  for(let j=0;j<11;j++)R(174+j*3,67-(j%4)*2,2,2+(j%4)*2,'#7de2c9');
  vine(11,3);vine(338,3);vine(605,3);
  lamp(54,17);lamp(320,17);lamp(580,17);
  cafe();
  plant(17,113,1.22);plant(365,112,1.12);plant(613,117,1.15);
  for(const [y,h] of [[1,149],[212,100]]){
    R(377,y+3,17,h,'#2a203559');
    box(376,y,13,h,'#584562');
    R(378,y+2,4,h-5,'#93708a');R(385,y+2,2,h-6,'#382e4c');
    for(let k=0;k<h-15;k+=23)R(378,y+10+k,9,2,'#402f4c');
    box(374,y+h-6,17,7,'#976771');box(374,y,17,6,'#ae7878');
  }
  vine(365,2);
  for(const y of [96,204]){
    rug(28,y,324,77,'#455071','#677195');
    for(let x=44;x<342;x+=10)R(x,y+12,2,54,'#748eb314');
  }
  plant(17,204,1.12);
  plant(17,304,1.05);
  rug(432,116,173,166,'#a34d68','#ef946f');
  for(let k=0;k<13;k++)for(let j=0;j<11;j++){
    const x=447+12*k,y=130+j*14;
    R(x-1,y-2,3,5,'#bb5b70');R(x-2,y-1,5,3,'#bb5b70');R(x,y,1,1,'#da796f');
  }
  sofa(439,147);sofa(439,264);
  table();
  arcade(600,153);
  plant(615,289,1.2);
  plant(416,151,.94);
  for(let x of [26,140,254]) {
    R(x+11,298,75,3,'#efab7344');
  }
}
function station(i,on,t,stack){
  const [x,y]=desks[i], a=x-44,b=y-41;
  ellipse(x,y-9,49,12,'#23213b61');
  for(const u of [a+4,a+75]){
    box(u,b+6,10,26,'#393751');
    R(u+2,b+8,3,22,'#77647a');
  }
  box(a,b,88,21,'#a35d48');
  box(a-1,b-2,90,18,'#e19865');
  R(a+1,b,86,12,'#f7b87e');R(a+2,b-1,84,2,'#ffcd91');
  R(a+1,b+13,86,2,'#ffda9d');R(a+2,b+17,84,2,'#c17a57');
  box(x-11,b+2,22,4,'#636080');R(x-4,b-4,8,8,'#464361');
  box(x-24,b-23,48,26,'#2d2f48');R(x-22,b-21,44,20,'#111d32');
  R(x-22,b-21,44,3,'#4d526b');
  for(let j=0;j<3;j++)R(x-20+j*3,b-20,2,1,['#ff8a75','#f9ce6d','#6cdfb1'][j]);
  if(on){
    R(x-21,b-18,42,16,'#123452');
    for(let j=0;j<5;j++){
      const yy=b-16+j*3;
      R(x-19,yy,1,1,'#7481ac');
      R(x-16+(j%3)*2,yy,6+(j%2)*3,1,['#f7a0ce','#ffc56e','#68edd3'][j%3]);
      R(x-3+(j%3)*2,yy,6+(j*7)%11,1,'#79d2f7');
    }
    R(x-12+Math.floor(t*12)%24,b-3,3,1,'#e5fcff');
    glow(x,b-4,37,'#67faff38');
  } else {
    R(x-12,b-12,4,2,'#58628b');R(x-5,b-12,12,2,'#535c84');
    R(x-12,b-8,8,2,'#48567a');R(x-1,b-8,12,2,'#474c6b');
  }
  R(x+17,b,3,1,on?'#68ffc0':'#8d8096');
  box(x-15,b+6,30,7,'#464662');
  for(let j=0;j<9;j++)R(x-13+j*3,b+8,2,2,'#9999b0');
  R(x-6,b+11,12,1,'#d6c6c3');box(x+19,b+7,6,6,'#ded6c9');
  if(i%2===0){plant(x-34,b+8,.48);mug(x+32,b+9,'#fff3bf');}
  else{mug(x-35,b+8,'#91e0d6');books(x+28,b+7,stack);}
  ellipse(x,y+1,15,4,'#24203984');
  box(x-13,y-17,26,14,'#595270');
  R(x-15,y-6,30,3,ink);R(x-11,y-14,22,6,'#837696');
}
function chair(i){
  const [x,y]=desks[i];
  R(x-2,y-3,4,7,ink);R(x-10,y+3,20,2,ink);
  for(const d of [-10,7])R(x+d,y+3,4,4,ink);
  box(x-12,y-19,24,20,'#373952');R(x-10,y-17,20,13,'#565573');
  R(x-9,y-17,18,2,'#86829d');R(x-6,y-12,12,2,'#414662');
  R(x-6,y-8,12,2,'#414662');
}
const palette=[
  ['#67efcf','#258b8e'],['#bf9cff','#7155ba'],['#ffaf66','#c56346'],
  ['#6fcaff','#3d70c1'],['#ff8eb2','#ba4d86'],['#fedf72','#c28c44']
];
const looks=[
  ['#ffcb98','#d58765','#332337','#62404a'],
  ['#ffdbad','#e69878','#502944','#a05069'],
  ['#e99f73','#b36753','#392639','#815044'],
  ['#ffcf9f','#da8a70','#342339','#674069'],
  ['#dc9368','#a75e49','#292136','#514059'],
  ['#ffdbac','#eaa077','#843e35','#d77846']
];

function sleepMark(x,y,t){
  const phase=t%3.8;
  if(phase>2.9)return;
  c.save();
  c.globalAlpha=Math.min(1,phase*4,(2.9-phase)*2);
  for(let i=0;i<2;i++){
    const a=x+i*6,b=y-i*6-Math.floor(phase*2);
    R(a,b,4,1,light);R(a+2,b+1,1,1,light);R(a+1,b+2,1,1,light);R(a,b+3,4,1,light);
  }
  c.restore();
}

function head(i,t,back,asleep,dir){
  const [skin,tan,hair,shine]=looks[i], [col,dark]=palette[i];
  const long=i%2===1;
  c.save();
  if(asleep)c.translate(i%2?-2:2,2);
  if(i===3){
    box(-8,-43,13,10,hair);R(-5,-41,6,2,shine);R(-6,-36,10,2,col);
  }
  if(i===5){
    for(const d of [-1,1]){
      box(d*10-4,-31,8,15,hair);R(d*10-2,-26,3,8,shine);
      R(d*10-3,-29,6,3,col);
    }
  }
  box(-11,-38,22,long?23:18,hair);
  box(-8,-40,16,8,hair);
  R(-7,-38,13,6,hair);
  R(-7,-37,7,2,shine);R(1,-36,4,2,shine);
  if(i===0 || i===2){
    R(-6,-42,4,5,ink);R(-4,-41,4,4,hair);R(6,-41,3,5,ink);R(5,-39,3,5,hair);
  }
  if(i===4){
    box(-11,-38,22,8,dark);
    R(-8,-39,16,3,col);R(-10,-34,20,2,col);
    if(!back)R(-10+dir*3,-32,21,2,ink);
  }
  if(back){
    R(-8,-31,16,9,hair);
    for(let d=-7;d<9;d+=4)R(d,-24,2,3,shine);
    if(i===1){box(-9,-25,18,11,hair);R(-7,-24,3,7,shine);R(4,-23,2,6,shine);}
    if(i===3)R(-5,-31,10,2,col);
    c.restore();
    return;
  }
  c.translate(dir*2,0);
  for(const d of [-1,1])box(d*9-2,-28,5,6,tan);
  box(-9,-34,19,16,tan);
  R(-8,-32,17,10,skin);R(-6,-22,13,2,skin);
  if(i!==4){
    R(-9,-35,18,3,hair);
    if(i===1 || i===3){
      R(-9,-32,8,2,hair);R(-9,-30,5,2,hair);R(5,-32,4,2,hair);
      R(7,-32,3,12,hair);R(-10,-31,3,11,hair);R(6,-32,4,2,col);
    }else{
      R(-9,-32,5,3,hair);R(-4,-32,3,2,hair);R(3,-32,6,2,hair);
      if(i===5)R(-7,-32,14,2,hair);
    }
  }
  const closed=asleep || (t+i*.58)%4.5<.16;
  for(const d of [-1,1]){
    const eye=d<0?-5:4;
    R(eye-1,-28,4,1,hair);
    if(closed){
      R(eye-1,-25,4,1,ink);R(eye+(d<0?-1:2),-26,1,1,ink);
    } else {
      R(eye,-27,2,4,ink);R(eye,-27,1,1,'#fff8e0');
    }
    R(eye+(d<0?-2:1),-23,3,1,'#ee9176');
  }
  if(i===2){
    for(const a of [-7,2]){
      R(a,-28,6,1,ink);R(a,-23,6,1,ink);R(a,-27,1,4,ink);R(a+5,-27,1,4,ink);
    }
    R(-1,-27,3,1,ink);
  }
  R(-1,-22,3,asleep?2:1,'#9f554e');
  if(!asleep)R(2,-23,1,1,'#9f554e');
  c.restore();
}

function person(i,x,y,t,activity,dir=0,elapsed=0){
  const [col,dark]=palette[i], [skin,tan]=looks[i];
  const walking=activity==='walking', back=activity==='work', sleep=activity==='sleep';
  const pet=activity==='pet', play=activity==='play', sip=activity==='coffee';
  const step=Math.sin(t*12), breath=Math.sin(t*1.8+i);
  c.save();c.translate(Math.round(x),Math.round(y));
  if(!back)ellipse(0,0,14,3,'#23183555');
  if(pet){
    box(-11,-6,17,7,'#424462');box(-12,-4,7,5,light);
    box(1,-11,10,12,'#505373');box(3,-4,10,5,light);
  }else{
    for(const d of [-1,1]){
      const a=5*d-4+(walking?Math.round(step*3*d):0);
      const b=walking?Math.round(Math.min(0,step*4*d)):0;
      box(a,-11+b,8,11,'#414060');R(a+2,-10+b,3,6,'#626084');
      box(a-1,-4+b,10,5,'#eee2cb');R(a+1,-3+b,5,1,dark);
    }
  }
  const crouch=pet?Math.min(1,elapsed*4):0;
  const bob=walking?Math.round(-2*Math.abs(step)):sleep?Math.round(breath*.65):0;
  c.translate(pet?Math.round(3*crouch):0,bob+Math.round(10*crouch)+(sleep?1:0));
  box(-10,-22,20,15,dark);R(-8,-20,15,10,col);
  R(-7,-12,14,2,dark);R(-4,-20,8,3,tan);
  if(!back){
    R(-2,-17,4,2,light);R(-1,-15,2,2,dark);
    R(-5,-12,10,1,'#ffffff60');
  }else{
    R(-7,-20,14,4,dark);R(-5,-16,10,2,col);
  }
  for(const d of [-1,1]){
    const swing=walking?Math.round(d*step*3):back?Math.floor(t*8+i+(d+1)/2)%2*2:0;
    box(d*10-3,-19-swing,7,10,dark);
    R(d*10-2,-17-swing,5,5,col);
    box(d*10-2,-12-swing,6,6,skin);
  }
  head(i,t,back,sleep,play||pet?1:dir);
  if(sleep){
    box(-12,-13,24,10,dark);R(-10,-12,20,5,col);
    R(-10,-10,20,1,'#fff6c7aa');
    for(const d of [-1,1])box(d*6-3,-15,7,5,skin);
    sleepMark(10,-33,t+i*1.1);
  }
  if(sip){
    const h=Math.round(6*Math.max(0,Math.min(1,Math.sin(elapsed*1.85)*1.7)));
    box(-9,-14-h,10,6,dark);box(-7,-15-h,6,6,skin);
    box(-4,-18-h,10,9,'#fff5ca');R(-2,-17-h,6,2,'#754038');
    R(4,-16-h,4,5,ink);R(5,-15-h,2,3,light);
    R(-3,-14-h,7,1,'#f7b86a');
    R(-1,-21-h,1,2,'#fff7eaab');R(1,-24-h,1,2,'#fff7ea90');
  }
  if(play){
    const press=Math.round(Math.sin(t*13));
    box(8,-19,11,6,dark);box(15,-20+press,6,6,skin);
    box(8,-14,11,5,col);box(16,-16-press,6,5,skin);
  }
  c.restore();
}

function drawCat(p,t,pet){
  const walking=p.phase==='walk', awake=walking || p.phase==='wake' || pet;
  c.save();c.translate(Math.round(p.x),Math.round(p.y));
  if(p.dir>0)c.scale(-1,1);
  ellipse(0,0,16,3,'#54253966');
  if(walking){
    for(const d of [-1,1]){
      const ax=d*7+Math.round(Math.sin(t*13)*3*d);
      box(ax,-7,5,8,'#fff0c7');
    }
    c.translate(0,-3+Math.round(Math.sin(t*24)));
  }
  const h=awake?Math.round(Math.sin(t*6)*2):0;
  R(8,-6,8,4,'#c66a45');
  if(awake){
    R(13,-11+h,4,9-h,'#ffab55');R(15,-14+h,5,4,light);
  }else{
    R(12,-6,4,5,'#ffad51');R(3,-3,12,3,'#ffb55b');R(0,-3,5,3,light);
  }
  const rise=awake?1:Math.round(Math.sin(t*2)*.6);
  box(-9,-10-rise,22,10+rise,'#ea8b45');
  R(-6,-9-rise,16,4,'#ffc16d');
  for(const a of [-4,1,6])R(a,-9-rise,2,4,'#cb6343');
  if(!walking)R(-9,-3,9,3,light);
  c.translate(0,awake?-3:0);
  box(-15,-11,15,11,'#ffb459');
  for(const a of [-14,-5]){
    R(a,-14,4,4,ink);R(a+1,-13,2,3,'#ff9573');
    R(a+1,-7,3,awake && !pet?3:1,ink);
    if(pet)R(a+2,-8,1,1,ink);
  }
  R(-11,-4,7,3,light);R(-9,-5,3,2,'#9b5047');
  if(!awake)sleepMark(-18,-15,t);
  c.restore();
  if(pet){
    const stroke=Math.round(Math.sin(t*5)*3);
    const x=Math.round(p.x),y=Math.round(p.y);
    box(x-19,y-17,10,8,palette[pet.i][1]);
    box(x-15,y-18,10+stroke,5,looks[pet.i][0]);
    R(x-8+stroke,y-16,4,3,looks[pet.i][0]);
    const a=y-24-Math.floor(t*8)%8;
    R(x-4,a,2,2,'#ff7998');R(x-1,a,2,2,'#ff7998');
    R(x-3,a+2,3,1,'#ff7998');R(x-2,a+3,1,1,'#ff7998');
  }
}

function game(t){
  R(605,163,21,15,'#213065');
  const ship=607+Math.round(7+7*Math.sin(t*3));
  for(let j=0;j<4;j++)R(606+j*5,164+Math.floor(t*3+j*2)%8,3,3,'#ff88ab');
  R(ship,176,5,2,'#91ffda');R(ship+2,175,1,1,light);
  R(ship+2,174-Math.floor(t*18)%11,1,2,light);
  R(619,183,4,3,Math.floor(t*6)%2?light:'#ed813b');
}

export function portrait(canvas,i){
  c=canvas.getContext('2d');person(i,20,43,1,'portrait');
}
export function createWorld(canvas,lounge){
  const bg=document.createElement('canvas');
  bg.width=640;bg.height=318;
  c=bg.getContext('2d');room();
  const deskBooks=desks.map((_,i)=>i%2 ? bookStack(3) : null);
  const scene=document.createElement('canvas');
  scene.width=1280;scene.height=636;
  const ctx=scene.getContext('2d');
  const left=canvas.getContext('2d'),right=lounge.getContext('2d');
  const narrow=matchMedia('(max-width: 620px)');
  ctx.scale(2,2);ctx.imageSmoothingEnabled=false;
  return (agents,t,cat={x:462,y:297,dir:-1,phase:'sleep'})=>{
    c=ctx;c.drawImage(bg,0,0);
    if(agents.some(s=>s.activity==='play'))game(t);
    for(let j=0;j<3;j++){
      const a=(Math.floor(t*6)+j*5)%15;
      R(417+Math.round(Math.sin(a)),61-a,2,2,'#ffedda9a');
    }
    for(let i=0;i<6;i++){
      station(i,agents[i].atDesk,t,deskBooks[i]);
      if(agents[i].atDesk)person(i,...desks[i],t,'work');
      chair(i);
      if(agents[i].atDesk){
        const [x,y]=desks[i]; R(x-4,y-12,8,2,palette[i][0]);
      }
    }
    const people=agents.map((s,i)=>({s,i})).filter(({s})=>s.visible && !s.atDesk);
    people.sort((a,b)=>a.s.y-b.s.y);
    for(const {s,i} of people)person(i,s.x,s.y,t,s.activity,s.dir,s.elapsed);
    drawCat(cat,t,people.find(({s})=>s.activity==='pet'));
    const width=narrow.matches?780:1280;
    if(canvas.width!==width) {
      canvas.width=width;
      canvas.setAttribute('aria-label',narrow.matches?'Oltita ish stoli':'Chapda oltita ish stoli, o‘ngda dam olish xonasi');
    }
    left.drawImage(scene,0,0);
    if(narrow.matches) right.drawImage(scene,-750,0);
  };
}
