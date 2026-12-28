// 일하기와 탈것. 돈은 '귤'이다(게임 안에서만 쓰고, 진짜 돈으로 바꿀 수 없다). walk.js가 부른다.
// 일: 배달(앞쪽 장소까지 상자 나르기), 귤 따기(귤밭에서 40초). 동행이 있으면 둘 다 더 받는다.
// 탈것: 1 자전거 2 스쿠터 3 자동차(한 명을 옆자리에 태움), 4는 남의 차 옆자리. 그림 rides.webp 3x2칸
const $=i=>document.getElementById(i),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),R=Math.random;
export const RIDE=[{n:'걷기',v:4.4,c:0},{n:'자전거',v:6.5,c:120,t:'바람을 가르며 달려요'},{n:'스쿠터',v:10,c:400,t:'해안 도로가 금방이에요'},{n:'자동차',v:14,c:1200,t:'옆자리에 한 명을 태워요'},{n:'옆자리',v:4.4,c:0}];
export function play(g){const ev=(k,n)=>g.ev&&g.ev(k,n);const{PLC,ZL,LOOP,one,say}=g,TX=window.TEX||{},pm=(a,b)=>((a%b)+b)%b;
let S={c:0,own:[0],job:null,done:0,pick:0};try{const q=JSON.parse(localStorage.getItem('jeju_play')||'{}');S.c=cl(q.c|0,0,1e7);S.own=[0,1,2,3].filter(i=>!i||(q.own||[]).includes(i));S.done=q.done|0;S.pick=q.pick|0;if(q.job&&PLC[q.job.to]&&q.job.d>0)S.job={to:q.job.to|0,d:cl(q.job.d|0,1,4),pay:cl(q.job.pay|0,0,400)};}catch(e){}
const save=()=>{try{localStorage.setItem('jeju_play',JSON.stringify(S));}catch(e){}};let ride=0,zn=0,z=0,offers=[],offerAt=-1,dn=S.done,hv=null,tab=0;
const show=()=>{$('mo').textContent='귤 '+S.c+'개';$('jb').hidden=!S.job;};
function earn(n,s){S.c+=n;save();show();say(s+' 귤 '+n+'개를 받았어요');one('friend',.4);const e=$('mo');e.classList.remove('up');void e.offsetWidth;e.classList.add('up');}
const left=()=>pm(S.job.to*ZL-ZL/2+z,LOOP);// z는 음수로 나아간다
function mkOffers(){if(offerAt===zn&&offers.length)return;offerAt=zn;offers=[1,2,4].map(d=>({to:(zn+d)%PLC.length,d,pay:28*d+(R()*8|0)}));}
function take(o){S.job={to:o.to,d:o.d,pay:o.pay};save();show();close();say(PLC[o.to][0]+'까지 상자를 가져다주세요');one('pick_0',.4);}
function setRide(i){if(!S.own.includes(i))return;ride=i;close();say(i?RIDE[i].n+'에 탔어요':'천천히 걸어요');one(i?'hello':'pop_0',.3);g.push();}
function buy(i){const q=RIDE[i];if(S.c<q.c||S.own.includes(i))return;S.c-=q.c;S.own.push(i);save();show();one('friend',.45);setRide(i);}
const pn=$('wo'),close=()=>{pn.hidden=true;};function open(t){tab=t;pn.hidden=false;const L=$('wl');L.innerHTML='';[...document.querySelectorAll('#wt button')].forEach((b,i)=>b.className=i===t?'on':'');$('wc').textContent='가진 귤 '+S.c+'개';const row=(a,b,s,f,off)=>{const d=document.createElement('div'),p=document.createElement('p'),h=document.createElement('b'),m=document.createElement('span'),k=document.createElement('button');h.textContent=a;m.textContent=b;p.append(h,m);k.textContent=s;k.disabled=!!off;k.onclick=f;d.append(p,k);L.append(d);};
if(!t){if(S.job)row(PLC[S.job.to][0]+'까지 배달 중','도착하면 귤 '+S.job.pay+'개','그만두기',()=>{S.job=null;save();show();open(0);});else{mkOffers();offers.forEach(o=>row(PLC[o.to][0]+'까지 배달',o.d*ZL+'m · 귤 '+o.pay+'개','맡기',()=>take(o)));}const fm=PLC[zn][4]===1;row('귤 따기',fm?'40초 동안 딴 만큼 받아요':PLC.find(p=>p[4]===1)[0]+'에서 할 수 있어요','시작',harvest,!fm);const s=document.createElement('p');s.className='nt';s.textContent='동행과 같이 하면 귤을 절반 더 받아요.';L.append(s);}
else RIDE.slice(0,4).forEach((q,i)=>{if(i&&!TX.rides)return;const own=S.own.includes(i);row(q.n,i?q.t:'걸으면서 구경해요',ride===i?'타는 중':own?(i?'타기':'내리기'):'귤 '+q.c+'개',()=>own?setRide(i):buy(i),ride===i||!own&&S.c<q.c);});}
$('mo').onclick=()=>open(0);$('wx').onclick=close;document.querySelectorAll('#wt button').forEach((b,i)=>b.onclick=()=>open(i));
// 귤 따기: 나무에 열리는 귤을 누른다. 동행도 따는 중이면 둘이 딴 수를 함께 보여 준다
const cv=$('hc'),c=cv.getContext('2d');let im=null,gd=null;function harvest(){close();g.busy(1);im=im||Object.assign(new Image(),{src:TX.wmandarin||''});gd=gd||Object.assign(new Image(),{src:TX.goods||''});hv={t:40,n:0,F:[],P:[],nx:0,last:0,mate:0};$('hv').hidden=false;const q=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*q;cv.height=innerHeight*q;c.setTransform(q,0,0,q,0,0);g.push();requestAnimationFrame(tick);}
function endH(){const h=hv;if(!h)return;const m=h.mate>0;hv=null;$('hv').hidden=true;g.busy(0);S.pick+=h.n;if(h.n)ev('pick',h.n);const w=Math.round(h.n*(m?1.5:1));g.push();if(w)earn(w,m?'둘이 같이 따서':'귤을 따서');else save();}
$('hx').onclick=endH;cv.addEventListener('pointerdown',e=>{if(!hv)return;let b=null,m=46;hv.F.forEach(f=>{const d=Math.hypot(f.x-e.clientX,f.y-e.clientY);if(!f.k&&d<m){m=d;b=f;}});if(b){b.k=1;b.vy=-120;b.vx=(innerWidth/2-b.x)*1.1;hv.n+=b.g?3:1;hv.b=1;one('pick_0',b.g?.5:.35,b.g?1.3:.9+R()*.2);hv.P.push({x:b.x,y:b.y,t:0,s:b.g?'+3':'+1'});if(hv.n%5===0)g.push();}});
function fruit(x,y,r,gold){const q=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);q.addColorStop(0,gold?'#fff3b0':'#ffc069');q.addColorStop(.6,gold?'#f2c040':'#ee8a2c');q.addColorStop(1,gold?'#b98420':'#b85c1c');c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#4f7040';c.beginPath();c.ellipse(x+r*.3,y-r*.95,r*.5,r*.2,-.5,0,7);c.fill();}
function tick(n){if(!hv)return;requestAnimationFrame(tick);const h=hv,W=innerWidth,H=innerHeight,dt=Math.min(.05,(n-h.last)/1000||.016);h.last=n;h.t-=dt;if(h.t<=0){endH();return;}const G=c.createLinearGradient(0,0,0,H);[[0,'#bcd4ea'],[.6,'#f3e4d6'],[.72,'#c9b88e'],[1,'#a98f62']].forEach(s=>G.addColorStop(...s));c.fillStyle=G;c.fillRect(0,0,W,H);const s=Math.max(W*1.5,H*.62),tw=s*.75,tx=W/2-tw/2,ty=H*.8-s*.93;if(im.complete&&im.naturalWidth)c.drawImage(im,im.naturalWidth/2,0,im.naturalWidth/2,im.naturalHeight,tx,ty,tw,s);
h.nx-=dt;if(h.nx<0&&h.F.filter(f=>!f.k).length<7){h.nx=.28+R()*.3;const a=R()*6.28,q=Math.sqrt(R());h.F.push({x:cl(W/2+Math.cos(a)*q*tw*.4,34,W-34),y:cl(ty+s*.45+Math.sin(a)*q*s*.2,150,H*.72),r:0,l:2.6+R()*1.4,g:R()<.1,vy:0,vx:0});}
h.F.forEach(f=>{if(f.k){f.vy+=900*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;}else{f.l-=dt;f.r+=((f.l<.3?0:21)-f.r)*(1-Math.exp(-9*dt));}if(f.r>1)fruit(f.x,f.y,f.r,f.g);});h.F=h.F.filter(f=>f.k?f.y<H*.86:f.l>0);
c.textAlign='center';h.P.forEach(p=>{p.t+=dt;c.globalAlpha=cl(1-p.t*1.4,0,1);c.fillStyle='#fffaf2';c.strokeStyle='#5a3426';c.lineWidth=4;c.font='600 22px system-ui';c.strokeText(p.s,p.x,p.y-26-p.t*50);c.fillText(p.s,p.x,p.y-26-p.t*50);c.globalAlpha=1;});h.P=h.P.filter(p=>p.t<.8);
if(gd&&gd.complete&&gd.naturalWidth){const w=gd.naturalWidth/2,q=Math.min(190,H*.21)*(1+(h.b=(h.b||0)*.88)*.08);c.drawImage(gd,0,0,w,w,W/2-q/2,H*.985-q,q,q);}
const m=g.mate();h.mate=m&&m.hv?m.hv:h.mate;$('ht').textContent=Math.ceil(h.t)+'초 · 귤 '+h.n+'개'+(h.mate?' · 동행 '+h.mate+'개':'');}
let md=null;show();
return{ride:()=>g.riding()?4:ride,own:()=>S.own,earn,vmax:()=>RIDE[ride].v,hv:()=>hv?hv.n+1:0,jobs:()=>dn,open,bus(){if(!S.job)return true;say('배달 상자는 버스에 실을 수 없어요');return false;},off(){ride=0;},
frame(nz,k){z=nz;zn=k;if(S.job){const d=left();$('jb').textContent='상자 배달 · '+PLC[S.job.to][0]+'까지 '+(d<LOOP-ZL*2?Math.ceil(d):0)+'m';if(zn===S.job.to){const j=S.job,m=g.mate(),n=Math.round(j.pay*(m?1.5:1));S.job=null;S.done++;dn=S.done;earn(n,m?'같이 배달해서':'배달을 마치고');ev('deliver');g.push();}}
// 동행이 배달을 마치면 나도 조금 받는다
const m=g.mate();if(m){if(md&&md.id===m.id&&m.jb>md.n&&m.jb-md.n<3)earn(14,'동행의 배달을 도와서');md={id:m.id,n:m.jb};}else md=null;},dbg:()=>({c:S.c,job:S.job,ride,own:S.own,hv:hv&&{n:hv.n,F:hv.F.filter(f=>!f.k&&f.r>12).map(f=>[f.x,f.y])}}),cheat(n){S.c=n;save();show();}};}
