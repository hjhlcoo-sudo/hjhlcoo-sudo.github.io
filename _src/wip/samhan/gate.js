// 무너진 옛 성문: 사람이 하는 일반 판과 멀티에서, 나라들을 잇는 길목에 처음부터 서 있다. 한 나라의 부대만 곁을 지키면 다시 세워져 그 나라 성문이 된다
// 성문은 화살을 쏘고 곁의 부대를 고친다. 무너지면 다시 빈 옛터가 되어 누구나 차지할 수 있다. 컴퓨터끼리의 균형 시험과 원정에는 없다. 멀티에서도 돌아가니 DM.*와 g.R()만 쓸 것. 상태는 g.gt(저장에 들어감)
import{D as DM}from'./dmath.js';import{UNIT,BLD,isH}from'./data.js';import{N,cell,pos,dist}from'./game.js';import{guard}from'./ai.js';import{open}from'./ways.js';
export const GR=8,HOLD=8;
const real=p=>!p.neu&&!p.dead&&!p.scr,war=u=>u.hp>0&&u.k!=='worker'&&u.k!=='yurt';
// 자리: 두 나라를 잇는 가장 짧은 길 가까이, 두 나라에게서 거리가 고른 곳. 여럿이면 서로 떨어뜨리고 되도록 다른 두 나라 사이에
function sites(g){const P=g.pl.filter(real).filter(p=>p.hq),L=[],F=P.map(p=>g.field(p.hq.x,p.hq.z));if(P.length<2||F.some(f=>!f))return L;const C=[];
for(let i=8;i<N-8;i+=2)for(let j=8;j<N-8;j+=2){const D=F.map((f,k)=>[f[j*N+i],k]).filter(d=>d[0]>=0&&d[0]<1e6).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(D.length<2||D[0][0]<24)continue;const[x,z]=g.snap('gate',pos(i),pos(j));if(!g.canB('gate',x,z,-1))continue;
if(P.some(p=>dist(p.hq,{x,z})<32)||g.bea.some(b=>dist(b,{x,z})<13)||g.camps.some(c=>dist(c,{x,z})<11)||g.b.some(b=>dist(b,{x,z})<14)||g.map.NODE.some(n=>dist(n,{x,z})<6)||g.map.EXP.some(e=>DM.hypot(e[0]-x,e[1]-z)<9))continue;
C.push({x,z,s:(D[1][0]-D[0][0])*1.5+(D[0][0]+D[1][0])*.5,k:Math.min(D[0][1],D[1][1])*9+Math.max(D[0][1],D[1][1])});}
for(const n=P.length>2?3:2;L.length<n;){let b=null,m=1e9;for(const c of C){if(c.no||L.some(q=>dist(q,c)<34))continue;const s=c.s+(P.length>2&&L.some(q=>q.k===c.k)?30:0);if(s<m){m=s;b=c;}}if(!b)break;b.no=1;if(open(g,'gate',b.x,b.z,BLD.gate.w))L.push(b);}
return L.map(q=>({x:q.x,z:q.z,k:q.k,b:null,by:-1,pr:0,rd:0,S:null}));}
export const site=(g,x,z)=>!!g.gt&&g.gt.L.some(q=>!q.b&&DM.hypot(q.x-x,q.z-z)<6);
export function gateStep(g){if(g.ms||!g.pl.some(p=>!p.ai&&!p.neu))return;const t=g.t;if(!g.gt){if(g.pl.some(p=>real(p)&&!p.hq)&&t<5)return;g.gt={L:sites(g),h:0};}const G=g.gt;if(!G.h&&t>62){G.h=1;if(t<95&&G.L.length)g.emit('gate','hint',null);}
for(const q of G.L){if(q.b){if(q.b.hp>0)continue;g.emit('gate','down',{x:q.x,z:q.z,o:q.b.o});q.b=null;q.by=-1;q.pr=0;q.rd=t+14;}if(t<q.rd)continue;
let by=-1,mix=0,m=1e9;for(const u of g.u){if(!war(u)||g.pl[u.o].neu)continue;const d=dist(u,q);if(d>GR)continue;if(by>=0&&g.foe(by,u.o))mix=1;if(d<m){m=d;by=u.o;}}
if(!mix){if(by<0)q.pr=Math.max(0,q.pr-.25/HOLD);else{if(q.by<0||g.foe(q.by,by)){q.by=by;q.pr=0;}q.pr+=.25/HOLD;}}
if(q.pr>=1){q.S=null;q.b=g.addB('gate',q.by,q.x,q.z,1,1);g.merit(q.by,3);g.emit('gate','up',{x:q.x,z:q.z,o:q.by});continue;}
// 컴퓨터(쉬움은 안 옴): 큰 싸움이 없을 때 가까운 나라가 부대 몇을 보낸다
const S=q.S;if(S){const A=S.L.filter(u=>u.hp>0);if(A.length<2||t>S.e||g.pl[S.o].brain.mode===2){q.S=null;q.nx=t+70;}else A.forEach((u,i)=>{if(!u.tg&&dist(u,q)>5.5&&(u.or.t!=='go'||DM.hypot(u.or.x-q.x,u.or.z-q.z)>7))u.or={t:'go',x:q.x+(i%3-1)*2.4,z:q.z+2.5+(i/3|0)*2,am:1};});continue;}
if(t<(q.nx||0))continue;q.nx=t+9;let W=null,w=1e9;for(const p of g.pl)if(p.ai&&real(p)&&p.lv&&p.hq&&p.brain.mode!==2&&t>(p.lv===2?110:170)&&!(q.pr>0&&!g.foe(q.by,p.i))&&!G.L.some(k=>k.S&&k.S.o===p.i)){const d=dist(p.hq,q);if(d<w){w=d;W=p;}}if(!W)continue;
const A=g.u.filter(u=>u.o===W.i&&war(u)&&!isH(u.k)&&!u.rd&&!u.tg&&u.or.t!=='hit'&&!['sg','sup'].includes(UNIT[u.k].c)).sort((a,b)=>dist(a,q)-dist(b,q)||a.id-b.id);const n=W.lv===2?6:4;if(A.length<n+3||guard(g,W.i,q.x,q.z,16)>n*1.4)continue;q.S={o:W.i,L:A.slice(0,n),e:t+30+dist(A[0],q)/2.5};}}
