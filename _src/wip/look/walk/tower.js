/* 소원 돌탑: 방사탑 앞에서 돌을 번갈아 올린다. 흔들리는 돌을 눌러서 내려놓고, 열 개를 쌓으면 소원 탑이 된다.
   같이 있는 사람 모두 같은 탑을 본다. 상태는 people.js의 k {h 탑, r 몇 번째 탑, g 지금까지 놓은 기록}
   기록은 놓은 자리(-150~150)를 차례로 적은 것이고, 더 긴 기록이 이긴다. 차례는 번호순으로 돌고 8초가 지나면 아무나 놓는다 */
(()=>{const $=i=>document.getElementById(i),J=window.JEJU,cv=$('tc'),c=cv.getContext('2d'),R=Math.random,GOAL=10,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let on=0,spot=null,cur=null,W=1,H=1,S=1,T=0,last=0,r=0,g=[],L=[],fall=[],drop=null,seen={},turnAt=0,cam=0,wob=0,done=0,WH=[],pt=0,PS=[],sw=0;
const rnd=k=>{let h=(cur.id*7919+r*104729+k*1299709+17)>>>0;h=Math.imul(h^h>>>15,2246822519)>>>0;h=Math.imul(h^h>>>13,3266489917)>>>0;return((h^h>>>16)>>>0)/4294967296;};
// 돌 하나하나의 크기와 모양은 탑 번호로 정해져 모두에게 같다. i는 몇 번째로 집은 돌인지
const stone=i=>({w:172-Math.min(9,build(g.slice(0,i)).length)*9+rnd(i*3)*22,h:44+rnd(i*3+1)*16,k:i});
// 기록을 처음부터 따라가며 탑을 다시 쌓는다. 아래 돌 가운데에서 너무 벗어나면 굴러떨어진다
function build(G){const A=[];G.forEach((x,i)=>{const n=A.length,w=172-Math.min(9,n)*9+rnd(i*3)*22,h=44+rnd(i*3+1)*16,b=A[n-1],m=b?b.x:0,hw=b?b.w/2:120;if(Math.abs(x-m)<hw*.72)A.push({x,w,h,k:i,off:(x-m)/hw});});return A;}
const top=()=>L.reduce((a,s)=>a+s.h-5,0);
function fit(){const q=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*q;cv.height=H*q;c.setTransform(q,0,0,q,0,0);S=Math.min(W/390,H/700);}addEventListener('resize',()=>on&&fit());
setInterval(()=>{spot=!on&&!J.dining()&&J.nearTower();const s=!!spot&&$('in').hidden&&$('gi').hidden;$('tw').hidden=!s;if(on)look();},300);
const ids=()=>[J.tower.id(),...WH.map(o=>o.id)].sort(),mine=()=>{const I=ids();return!drop&&!done&&(I.length<2||I[g.length%I.length]===J.tower.id()||performance.now()-turnAt>8000);};
function tell(){if(on)J.tower.set({h:cur.id,r,g});}
function hint(s){$('th').textContent=s;}
function look(){WH=J.tower.list(cur.id).slice(0,5);WH.forEach(o=>{if(!seen[o.id]){seen[o.id]=1;J.say(J.nameOf(o.l)+' 님과 같이 쌓아요');J.meet(o,'tower');}});Object.keys(seen).forEach(i=>{if(!WH.some(o=>o.id===i))delete seen[i];});
// 더 나아간 기록을 따른다. 길이가 같은데 다르면 번호가 작은 사람 것
if(!drop)WH.forEach(o=>{const k=o.k;if(k.r>r&&!done||k.r===r&&k.g.length>g.length||k.r===r&&k.g.length===g.length&&o.id<J.tower.id()&&k.g.join()!==g.join()){const nw=k.r===r&&k.g.length===g.length+1&&g.every((x,i)=>x===k.g[i]);if(nw)put(k.g[g.length]);else{r=k.r;g=k.g.slice();L=build(g);turnAt=performance.now();if(L.length>=GOAL)finish();else tell();}}});
$('tn').textContent=cur.name+(WH.length?' · '+(WH.length+1)+'명':'');say();}
function say(){if(done)return;const I=ids(),o=WH.find(o=>o.id===I[g.length%I.length]);hint(L.length+' / '+GOAL+'\n'+(mine()?(L.length?'가운데에 올 때 눌러요':'화면을 누르면 돌을 놓아요'):drop?'':(o?J.nameOf(o.l)+' 님 차례예요':'')));}
const swing=()=>{const n=L.length;return Math.sin(sw*(1.25+n*.09))*(92+n*5)+(n?L[n-1].x:0);};
function put(x){const s=stone(g.length);drop={...s,x,y:top()+cam+300,v:0,me:0};}
function land(){const x=drop.x,n=L.length,b=L[n-1];g=[...g,x];const A=build(g);if(A.length>n){const o=Math.abs(A[n].off);wob=Math.min(1,wob*.4+.12+o*.9);J.one('foot_'+(R()*3|0),.7,.55);J.one('pick_0',.35,.6);if(drop.me)J.ev('tower');for(let i=0;i<9;i++)PS.push({x:x+(R()-.5)*drop.w,y:top(),vx:(R()-.5)*90,vy:30+R()*60,t:0});if(o<.12){PS.push({x,y:top()+drop.h+20,s:'딱 맞았어요',t:0});}L=A;}else{const d=x>(b?b.x:0)?1:-1;fall.push({...drop,y:top(),vx:d*150,vy:90,a:0,va:d*3.4});J.one('foot_0',.6,.7);wob=Math.min(1,wob+.25);PS.push({x,y:top()+40,s:'괜찮아요, 다시',t:0});}
drop=null;turnAt=performance.now();if(L.length>=GOAL)finish();else if(g.length>=60){r++;g=[];L=[];}tell();say();}
function finish(){if(done)return;done=1;const m=WH.length;WH.forEach(o=>J.meet(o,'tower2'));hint('소원 탑을 다 쌓았어요\n마음속으로 소원을 빌어 보세요');J.one('friend',.5);tell();const at=r;setTimeout(()=>J.earn(m?45:20,m?'같이 소원 탑을 쌓아서':'소원 탑을 쌓아서'),900);setTimeout(()=>{done=0;if(!on)return;if(r===at){r++;g=[];L=[];}turnAt=performance.now();tell();say();},7500);}
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(!on||!mine()||g.length>=60)return;put(Math.round(cl(swing(),-150,150)));drop.me=1;say();});
function go(s){if(!s)return;cur=s;on=1;r=0;g=[];L=[];fall=[];PS=[];drop=null;done=0;seen={};cam=wob=0;turnAt=performance.now();J.busy(1);fit();$('tv').hidden=false;$('tw').hidden=true;requestAnimationFrame(()=>$('tv').classList.add('on'));tell();look();last=0;requestAnimationFrame(frame);}
$('tw').onclick=()=>go(spot);$('tx').onclick=()=>{on=0;J.tower.set(null);J.busy(0);$('tv').classList.remove('on');setTimeout(()=>{if(!on)$('tv').hidden=true;},500);};
// 현무암 한 덩이: 둥근 모서리에 붓 자국 같은 얼룩, 위쪽은 밝고 아래는 어둡다
function rock(s,x,y,a,al){c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=al;const w=s.w/2,h=s.h/2,q=i=>rnd(s.k*31+i+500),P=[];for(let i=0;i<14;i++){const t=i/14*6.2832,e=.9+q(i)*.16,C=Math.cos(t),N=Math.sin(t);P.push([Math.sign(C)*Math.pow(Math.abs(C),.62)*w*e,Math.sign(N)*Math.pow(Math.abs(N),.7)*h*(.94+q(i+20)*.12)]);}
c.beginPath();P.forEach((p,i)=>{const n=P[(i+1)%14],m=[(p[0]+n[0])/2,(p[1]+n[1])/2];i?c.quadraticCurveTo(p[0],p[1],m[0],m[1]):c.moveTo(m[0],m[1]);if(!i)P.f=[p,m];});c.quadraticCurveTo(P.f[0][0],P.f[0][1],P.f[1][0],P.f[1][1]);c.closePath();const G=c.createLinearGradient(-w*.3,-h,w*.2,h),b=q(40)*14;[[0,150+b,136+b,132+b],[.35,112+b,101+b,104+b],[1,62+b,54+b,64+b]].forEach(k=>G.addColorStop(k[0],`rgb(${k[1]|0},${k[2]|0},${k[3]|0})`));c.fillStyle=G;c.fill();c.clip();
for(let i=0;i<26;i++){const u=(q(i+60)-.5)*2*w,v=(q(i+90)-.5)*2*h,z=5+q(i+120)*17;c.fillStyle=q(i+150)<.5?`rgba(214,184,160,${.08+q(i+170)*.13})`:`rgba(38,30,44,${.08+q(i+170)*.15})`;c.beginPath();c.ellipse(u,v,z,z*.38,q(i+190)*.8-.4,0,7);c.fill();}for(let i=0;i<13;i++){c.fillStyle='rgba(34,26,36,.5)';c.beginPath();c.ellipse((q(i+220)-.5)*1.8*w,(q(i+240)-.5)*1.6*h,1.2+q(i+260)*2.2,.9+q(i+280)*1.3,0,0,7);c.fill();}
if(J.snow()){c.fillStyle='rgba(240,243,250,.9)';c.beginPath();c.moveTo(-w,-h*1.3);for(let i=0;i<=10;i++)c.lineTo(-w+i/10*2*w,-h*(.62+.22*q(i+300)));c.lineTo(w,-h*1.3);c.fill();}c.restore();}
function frame(t){if(!on)return;requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||.016);last=t;T+=dt;sw+=dt;const K=S,tm=J.time();
// 배경: 지금 시각의 하늘 그림. 탑이 높아지면 천천히 올라간다
cam+=(Math.max(0,top()-190)-cam)*(1-Math.exp(-2.4*dt));const gy=H*.8+cam*K,Y=y=>gy-y*K,X=x=>W/2+x*K;c.fillStyle='#b9c4d8';c.fillRect(0,0,W,H);['morning','day','sky','night'].forEach((n,i)=>{if(tm[i]<.02)return;const m=PICN(n,30);if(!m)return;const h=H*1.3,w=h*1.5,hz=h*.65;c.globalAlpha=i&&tm.slice(0,i).some(q=>q>.02)?tm[i]:1;c.drawImage(m,W/2-w*.5,H*.66-hz+cam*K*.25,w,h);c.globalAlpha=1;});
const nt=tm[3],pa=PICN('path',30);{const y=gy-22*K;c.save();c.beginPath();c.moveTo(0,H+200);c.lineTo(0,y+10);c.quadraticCurveTo(W/2,y-26*K,W,y+12);c.lineTo(W,H+200);c.closePath();c.clip();c.fillStyle='#b99a84';c.fillRect(0,y-40,W,H-y+260);if(pa)for(let i=0;i<3;i++)for(let k=0;k<2;k++)c.drawImage(pa,i*300*K-60,y-30*K+k*300*K,301*K,301*K);const G=c.createLinearGradient(0,y-20,0,H);if(J.snow()){G.addColorStop(0,'rgba(240,243,250,.85)');G.addColorStop(1,'rgba(240,243,250,.2)');}else{G.addColorStop(0,'rgba(150,160,96,.55)');G.addColorStop(1,'rgba(150,160,96,.1)');}c.fillStyle=G;c.fillRect(0,y-60,W,H);if(nt>.02){c.fillStyle=`rgba(20,26,66,${.62*nt})`;c.fillRect(0,y-60,W,H+60);}c.restore();}
c.fillStyle='rgba(30,18,34,.28)';c.beginPath();c.ellipse(X(6),Y(-2),120*K,15*K,0,0,7);c.fill();
wob*=Math.exp(-.75*dt);c.save();c.translate(X(0),Y(0));c.scale(K,K);
// 받침: 넓은 돌 셋
[[-74,96,46],[70,104,48],[0,128,52]].forEach((q,i)=>rock({w:q[1],h:q[2],k:900+i},q[0],-q[2]/2+24,0,1));
let y=20,b0=0;L.forEach((s,i)=>{const e=Math.sin(T*3.1+i*.35)*wob*(i+1)*1.5,a=Math.sin(T*3.1+i*.35)*wob*.022*(i+1)*.5+(s.off||0)*.05;rock(s,s.x+e,-(y+s.h/2),a,1);y+=s.h-5;b0=e;});
if(drop){drop.v+=1500*dt;drop.y-=drop.v*dt;const b=top()+20;if(drop.y<=b){rock(drop,drop.x+b0,-(b+drop.h/2),0,1);land();}else rock(drop,drop.x,-(drop.y+drop.h/2),0,1);}
else if(!done){const s=stone(g.length),x=swing(),yy=Math.max(top()+70,Math.min(top()+185,(gy-172)/K-s.h))+Math.sin(T*2)*4,m=mine();rock(s,x,-(yy+s.h/2),Math.sin(T*1.7)*.03,m?1:.5);if(m){c.strokeStyle='rgba(255,250,240,.75)';c.lineWidth=2.5;c.setLineDash([3,9]);c.lineCap='round';c.beginPath();c.moveTo(x,-(yy-8));c.lineTo(x,-(top()+30));c.stroke();c.setLineDash([]);}}
fall.forEach(f=>{f.vy-=900*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=f.va*dt;f.t=(f.t||0)+dt;if(f.y<0&&f.vy<0){f.y=0;f.vy*=-.3;f.vx*=.7;f.va*=.6;}rock(f,f.x,-(f.y+20+f.h/2),f.a,cl(2-f.t,0,1));});fall=fall.filter(f=>f.t<2);
c.textAlign='center';c.font='600 21px system-ui,sans-serif';PS.forEach(p=>{p.t+=dt;const a=cl(1.3-p.t,0,1);c.globalAlpha=a;if(p.s){c.lineWidth=4;c.strokeStyle='rgba(60,40,50,.75)';c.lineJoin='round';c.strokeText(p.s,p.x,-(p.y+50+p.t*34));c.fillStyle='#fffaf0';c.fillText(p.s,p.x,-(p.y+50+p.t*34));}else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=160*dt;c.fillStyle=J.snow()?'#f4f6fb':'#cdb59c';c.globalAlpha=a*.6;c.beginPath();c.arc(p.x,-(p.y+20),3+p.t*7,0,7);c.fill();}c.globalAlpha=1;});PS=PS.filter(p=>p.t<1.3);
// 다 쌓으면 탑 둘레로 불빛이 떠오른다
if(done){pt+=dt;c.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const u=(T*.16+i*.0797)%1,q=(i*.618)%1;c.fillStyle=`rgba(255,${190+q*40|0},120,${.75*Math.sin(u*3.14)})`;c.beginPath();c.arc((q-.5)*330+Math.sin(T+i)*14,-(u*640),2+q*3.4,0,7);c.fill();}c.globalCompositeOperation='source-over';}else pt=0;c.restore();if(nt>.02){c.fillStyle=`rgba(16,20,56,${.2*nt})`;c.fillRect(0,0,W,H);}}
window.__tw={go,on:()=>on,st:()=>({n:L.length,g,r,done,who:WH.length,mine:mine(),sw:swing(),top:L.length?L[L.length-1].x:0,drop:!!drop}),rush(x){if(mine()){put(Math.round(x));drop.me=1;}}};})();
