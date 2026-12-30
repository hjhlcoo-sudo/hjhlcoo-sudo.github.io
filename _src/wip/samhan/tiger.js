// 산에서 내려온 호랑이: 사람이 하는 일반 판과 멀티에서, 나라들 사이에 내려와 앉아 있다. 한 나라의 부대만 곁을 지키면 친해져 한동안 그 나라를 따라다닌다
// 아무도 다치게 하지 않고, 크게 울어 가까운 적을 주춤하게 할 뿐이다. 컴퓨터끼리의 균형 시험과 원정에는 나오지 않는다. 멀티에서도 돌아가니 DM.*와 g.R()만 쓸 것. 상태는 g.ti(저장에 들어감)
import{D as DM}from'./dmath.js';import{UNIT,isH}from'./data.js';import{N,cell,dist}from'./game.js';import{guard}from'./ai.js';import{place}from'./trader.js';
export const NEAR=8,WITH=80,ROAR=9.5;const CALM=9;
const real=p=>!p.neu&&!p.dead&&!p.scr,war=u=>u.hp>0&&u.k!=='worker'&&u.k!=='yurt',main=u=>war(u)&&UNIT[u.k].c!=='sup'&&UNIT[u.k].c!=='sg';
const pick=(g,r,f)=>{let b=null,m=1e9;for(const u of g.u)if(u.o===r.o&&f(u)){const d=dist(u,r);if(d<m){m=d;b=u;}}return b;};
export function tigerStep(g){if(g.ms||!g.pl.some(p=>!p.ai&&!p.neu))return;const t=g.t,r=g.ti||(g.ti={n:0,nx:Math.max(290+(Math.abs(g.map.seed)%5)*8,t+20),on:0,k:'cav',o:0,x:0,z:0,h:0,vx:0,vz:0,mv:0,e:0,by:-1,pr:0,u:null,rt:0,S:[],ls:0});
if(!r.on){if(t<r.nx)return;const T=g.tr;// 상인이 와 있을 때는 기다린다(한 번에 하나씩)
if(T&&T.on){r.nx=t+6;return;}const s=place(g,{n:T&&T.n||r.n?1:0,x:T&&T.n?T.x:r.x,z:T&&T.n?T.z:r.z});if(!s){r.nx=t+15;return;}r.on=1;r.n++;r.x=s[0];r.z=s[1];r.h=2.7;r.vx=r.vz=r.mv=0;r.e=t+70+s[2]/3.6;r.by=-1;r.pr=0;r.u=null;r.S=[];g.emit('tiger','come',{x:r.x,z:r.z});return;}
const bye=()=>{g.emit('tiger','bye',{x:r.x,z:r.z,o:r.on===2?r.o:-1});r.on=0;r.u=null;r.S=[];r.nx=t+140+g.R()*50;};
if(r.on===1){// 곁에 선 편. 서로 적인 두 나라가 함께 있으면 더 친해지지 않는다
let by=-1,mix=0,m=1e9;for(const u of g.u){if(!war(u)||g.pl[u.o].neu)continue;const d=dist(u,r);if(d>NEAR)continue;if(by>=0&&g.foe(by,u.o))mix=1;if(d<m){m=d;by=u.o;}}
if(!mix){if(by<0)r.pr=Math.max(0,r.pr-.25/CALM);else{if(r.by<0||g.foe(r.by,by)){r.by=by;r.pr=0;}r.pr+=.25/CALM;}}
if(r.pr>=1){r.on=2;r.o=r.by;r.e=t+WITH;r.rt=t+1;r.S=[];r.u=pick(g,r,main)||pick(g,r,war);g.merit(r.o,2);g.emit('tiger','friend',{x:r.x,z:r.z,o:r.o});return;}
if(t>r.e&&by<0){bye();return;}
// 컴퓨터(쉬움은 안 옴): 한 번만 부대 몇을 보낸다
for(const p of g.pl){if(!p.ai||!real(p)||!p.lv)continue;const S=r.S[p.i];if(S){const A=S.filter(u=>u.hp>0);if(!A.length){r.S[p.i]=null;continue;}A.forEach((u,i)=>{if(!u.tg&&dist(u,r)>5.5&&(u.or.t!=='go'||DM.hypot(u.or.x-r.x,u.or.z-r.z)>6))u.or={t:'go',x:r.x+(i%3-1)*2.4,z:r.z+2.5+(i/3|0)*2,am:1};});continue;}
if(S===null||t-(r.e-70)<(p.lv===2?-20:-8)||r.pr>.5&&g.foe(r.by,p.i))continue;const A=g.u.filter(u=>u.o===p.i&&main(u)&&!isH(u.k)&&!u.rd&&!u.tg&&u.or.t!=='hit').sort((a,b)=>dist(a,r)-dist(b,r)||a.id-b.id).slice(0,p.lv===2?6:4);if(A.length<3||dist(A[0],r)/3.6>r.e-t||guard(g,p.i,r.x,r.z,16)>A.length*1.5)continue;r.S[p.i]=A;}
return;}
if(t>r.e||g.pl[r.o].dead){bye();return;}
// 싸우는 우리 부대가 가까이 있으면 그 앞으로, 아니면 처음 친해진 부대를 따른다
const f=pick(g,r,u=>main(u)&&u.tg&&dist(u,r)<40);if(f)r.u=f;else if(!r.u||r.u.hp<=0||r.u.o!==r.o)r.u=pick(g,r,main)||pick(g,r,war);
if(t>=r.rt){const E=g.u.filter(u=>war(u)&&g.foe(u.o,r.o)&&dist(u,r)<ROAR);if(E.length>1){r.rt=t+7;const s={x:r.x,z:r.z};for(const e of E){if(!isH(e.k)&&UNIT[e.k].c!=='sg')e.zz=Math.max(e.zz||0,1.7);g.push(s,e,9);}g.emit('tiger','roar',{x:r.x,z:r.z,o:r.o,n:E.length});}}}
// 걷기는 걸음마다
export function tigerMove(g,dt){const r=g.ti;if(!r||!r.on)return;const u=r.u;if(r.on===2&&u&&u.hp>0){const q=u.tg&&u.tg.hp>0?u.tg:u;if(g.steer(r,q.x,q.z,dt,q===u?3.4:4.5))r.vx=r.vz=0;}else r.vx=r.vz=r.mv=0;
if(r.vx||r.vz){const b=(x,z)=>g.blk[cell(z)*N+cell(x)]&&!g.blk[cell(r.z)*N+cell(r.x)],x=r.x+r.vx*dt,z=r.z+r.vz*dt;if(!b(x,z)){r.x=x;r.z=z;}else if(!b(x,r.z))r.x=x;else if(!b(r.x,z))r.z=z;r.h=DM.atan2(r.vx,-r.vz);}}
