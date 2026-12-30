// 컴퓨터 나라의 꾀: 날랜 습격대로 백성 노리기, 두 갈래로 치기, 약한 곳 고르기, 불어난 물 피하기. 원정(ms)에는 쓰지 않는다(물결을 따로 맞춰 두었다)
import{D as DM}from'./dmath.js';import{UNIT,LV,isH}from'./data.js';import{N,HF,cell,pos,dist}from'./game.js';
const war=u=>u.hp>0&&u.k!=='worker'&&UNIT[u.k].c!=='sup',pw=u=>UNIT[u.k].p*(u.hp/u.mx)*(isH(u.k)?2:1);
// 나라 o의 적이 (x,z) 둘레 r 안에 얼마나 센가. 망루와 화살 쏘는 관아도 셈한다
export function guard(g,o,x,z,r){let s=0;for(const u of g.u)if(war(u)&&g.foe(u.o,o)&&DM.hypot(u.x-x,u.z-z)<r)s+=pw(u);for(const b of g.b)if(b.hp>0&&b.pr>=1&&g.foe(b.o,o)&&(b.k==='tower'||b.k==='gate'||b.k==='hall'&&g.pl[b.o].f===0)&&DM.hypot(b.x-x,b.z-z)<r)s+=b.k==='hall'?3:5;return s;}
const human=g=>g.pl.some(q=>!q.ai&&!q.neu);
// 습격대: 빠른 부대 몇이 큰 싸움을 피해 돌아가 백성을 괴롭히고 빠진다. 쉬움은 하지 않고, 보통은 셋을 잠깐만 보낸다
export function raid(g,p,A,h){const B=p.brain,o=p.i,t=g.t,H=human(g);let R=g.u.filter(u=>u.rd&&u.o===o&&u.hp>0);
const back=()=>{R.forEach(u=>{u.rd=0;u.tg=null;u.or={t:'go',x:h.x*.8,z:h.z*.8};});B.rd=null;B.rt=t+(H?[999,95,65][p.lv]:70)*({7:H?.75:1.1,2:.9}[p.f]||1);};
if(B.rd){const q=B.rd;if(!R.length){g.emit('raidend',p,[q.o,q.sn?1:0]);if(q.sn&&!g.pl[q.o].ai)g.merit(q.o,3);B.rd=null;B.rt=t+(p.lv===2?80:120);return;}
let x=0,z=0,s=0;for(const u of R){x+=u.x/R.length;z+=u.z/R.length;s+=pw(u);}const d=DM.hypot(x-q.x,z-q.z);if(!q.sn&&d<34){q.sn=1;g.emit('raid',{x:q.x,z:q.z,i:o,f:p.f},q.o);}
if(t>q.e||g.pl[q.o].dead||s<q.s*.62||d<30&&guard(g,o,x,z,15)>s*(H?1.4:1.1)){back();return;}
if(q.v){if(DM.hypot(x-q.v[0],z-q.v[1])<9||d<32)q.v=null;else{R.forEach(u=>{if(u.or.t!=='go'||DM.hypot(u.or.x-q.v[0],u.or.z-q.v[1])>4){u.tg=null;u.or={t:'go',x:q.v[0],z:q.v[1]};}});return;}}
if(d<17&&!q.in){q.in=1;q.e=Math.min(q.e,t+(H?[0,16,26][p.lv]:24));}
R.forEach(u=>{if(u.or.t==='hit'&&u.tg&&u.tg.hp>0&&u.tg.k==='worker')return;const w=g.near(u.x,u.z,q.in?16:11,e=>e.k==='worker'&&g.foe(e.o,o));if(w){u.or={t:'hit',e:w};u.tg=w;}else if(q.in&&u.or.t!=='go'||u.or.t==='idle'||u.or.t==='go'&&DM.hypot(u.or.x-q.x,u.or.z-q.z)>5){u.tg=null;u.or=DM.hypot(u.x-q.x,u.z-q.z)<3?{t:'go',x:q.x,z:q.z,am:1}:{t:'go',x:q.x,z:q.z};}});if(q.in&&!g.near(q.x,q.z,20,e=>e.k==='worker'&&g.foe(e.o,o)))q.e=Math.min(q.e,t+3);return;}
if(R.length)R.forEach(u=>u.rd=0);if(!p.lv||B.def&&t-B.def[2]<6||t<(H?[0,330,215][p.lv]:225)*({7:H?.8:1.1,2:.9}[p.f]||1)||t<(B.rt||0))return;B.rt=t+12;
const F=A.filter(u=>UNIT[u.k].v>=5.2&&UNIT[u.k].c!=='sg'&&UNIT[u.k].c!=='sup'&&!isH(u.k)&&u.hp>u.mx*.7&&!u.tg&&dist(u,h)<65).sort((a,b)=>UNIT[b.k].v-UNIT[a.k].v||a.id-b.id);if(F.length<3||A.length<9)return;const n=Math.min(F.length,H&&p.lv===1?3:H&&p.f===7?6:4,Math.max(3,A.length*.12|0));
// 백성이 몰려 있으면서 지키는 부대가 적은 곳
const C=[];for(const w of g.u)if(w.k==='worker'&&w.hp>0&&g.foe(w.o,o)&&!g.pl[w.o].neu&&w.or.t==='gather'){let c=C.find(c=>DM.hypot(c.x-w.x,c.z-w.z)<13);if(!c)C.push(c={x:w.x,z:w.z,o:w.o,n:0});c.n++;}
let b=null,m=1e9,s=0;const T=F.slice(0,n);for(const u of T)s+=pw(u);for(const c of C){if(c.n<2)continue;const v=guard(g,o,c.x,c.z,20),k=v*4+dist(c,h)*.35-Math.min(c.n,8)*2;if(v<s*1.3&&k<m){m=k;b=c;}}if(!b)return;
// 곧장 가면 큰 부대와 마주치므로 옆으로 크게 돌아간다
const L=dist(b,h)||1,ax=(b.x-h.x)/L,az=(b.z-h.z)/L;let via=null,vm=1e9;for(const w of[-1,1])for(const f of[.3,.45]){const x=(b.x+h.x)/2-az*L*f*w,z=(b.z+h.z)/2+ax*L*f*w,c=cell(z)*N+cell(x);if(Math.abs(x)>HF-6||Math.abs(z)>HF-6||g.blk[c])continue;const v=guard(g,o,x,z,20)*4+(g.map.T[c]?12:0)+g.R()*6;if(v<vm){vm=v;via=[x,z];}}
B.rd={x:b.x,z:b.z,o:b.o,s,v:via,e:t+50+L/3.5};T.forEach(u=>{u.rd=1;u.tg=null;u.or=via?{t:'go',x:via[0],z:via[1]}:{t:'go',x:b.x,z:b.z};});}
// 칠 곳: 가까우면서 지키는 부대가 적은 건물
export const weak=(g,p,b)=>g.ms||!p.lv?0:guard(g,p.i,b.x,b.z,16)*(p.lv===2||g.pl[b.o].ai?.7:.35);
// 큰 부대는 네 부대에 하나꼴로 갈라 다른 건물도 함께 친다
export function split(g,p,G,b,h){const B=p.brain;B.g2=null;if(g.ms||!p.lv||p.lv<2&&!g.pl[b.o].ai||B.wave<1||G.length<14)return;let n=null,m=1e9;for(const q of g.b)if(q.o===b.o&&q.hp>0&&q.k!=='house'&&dist(q,b)>26){const v=guard(g,p.i,q.x,q.z,16)*2+dist(q,h)*.3;if(v<m){m=v;n=q;}}if(!n)return;B.g2=n;const F=G.filter(u=>!isH(u.k)&&UNIT[u.k].c!=='sg'&&UNIT[u.k].c!=='sup').sort((a,c)=>UNIT[c.k].v-UNIT[a.k].v||a.id-c.id).slice(0,G.length>>2);F.forEach(u=>{u.g2=B.wid;u.or={t:'go',x:n.x+(g.R()-.5)*6,z:n.z+(g.R()-.5)*6,am:1};});}
// 물이 불어난다는 북소리가 나면 여울에서 나온다. 쉬움은 모르고, 보통은 둘에 하나만 알아챈다
export function dodge(g,p,U){if(g.map.type!==1||g.ms||!p.lv)return;const c=g.t%100;if(c<77||c>94)return;const wet=(x,z)=>g.map.T[cell(z)*N+cell(x)]===4;for(const u of U){if(u.k==='worker'||p.lv===1&&u.id%2)continue;if(!wet(u.x,u.z)){if(u.or.t==='go'&&u.mv){const n=DM.hypot(u.vx,u.vz);if(n>.5&&wet(u.x+u.vx/n*5,u.z+u.vz/n*5)){u.or={t:'idle'};u.tg=null;u.hx=u.x;u.hz=u.z;}}continue;}if(u.dg>g.t)continue;let b=null,m=1e9;const i=cell(u.x),j=cell(u.z);for(let a=-9;a<=9;a++)for(let q=-9;q<=9;q++){const I=i+a,J=j+q,d=a*a+q*q;if(I<1||J<1||I>=N-1||J>=N-1||d>=m||g.map.T[J*N+I]||g.blk[J*N+I])continue;m=d;b=[pos(I),pos(J)];}if(b){u.dg=g.t+9;u.tg=null;u.or={t:'go',x:b[0],z:b[1]};}}}
