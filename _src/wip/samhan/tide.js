// 달맞이 갯벌(전장 5): 88초 동안 물이 빠져 갯벌을 걸어 건너고, 52초 동안 물이 들어 배로 건넌다. 물 위에서는 빠르지만 약하다(왜는 예외)
// 물이 빠질 때마다 갯벌에 조개 더미와 난파선이 드러난다. 먼저 닿는 쪽이 가진다. 멀티에서도 돌아가니 DM.*와 g.R()만 쓸 것. 상태는 g.td(저장에 들어감)
import{D as DM}from'./dmath.js';import{UNIT,isH}from'./data.js';import{HF,cell,N,dist}from'./game.js';import{guard}from'./ai.js';
export const DAY=140,LOW=88;
// 물이 빠져 있는지와 바뀔 때까지 남은 초
export const tide=t=>{const c=t%DAY;return c<LOW?{lo:1,s:LOW-c}:{lo:0,s:DAY-c};};
// 드러나는 자리(96칸 기준). 네 번 돌린 모양이라 누구에게나 공평하다
const CLAM=[[-6,23],[6,47]],WRECK=[6,25];
const at=(x,z,k)=>{const q=(HF*2/1.5)/96;for(;k--;)[x,z]=[-z,x];return[x*q,z*q];};
export function tideSky(g){const c=g.t%DAY,f=c>=LOW?1:0,w=c>=LOW-12&&c<LOW?1:0;if(w&&!g.warn)g.emit('tide','warn');if(f&&!g.flood)g.emit('tide','in');if(!f&&g.flood)g.emit('tide','out');g.warn=w;g.flood=f;}
const free=u=>u.hp>0&&u.k!=='worker'&&u.k!=='yurt'&&!isH(u.k)&&!u.rd&&!u.tg&&u.or.t!=='hit'&&!['sg','sup'].includes(UNIT[u.k].c);
export function tideStep(g){if(g.map.type!==5||g.ms)return;const t=g.t,d=g.td||(g.td={n:-1,L:[],S:[]});
if(g.flood){if(d.L.length){d.L=[];d.S=[];}return;}
const n=Math.floor(t/DAY);if(d.n!==n&&t%DAY>(n?3:26)){d.n=n;d.S=[];d.L=[];for(let k=0;k<4;k++)for(const p of CLAM){const[x,z]=at(p[0],p[1],k);d.L.push({x,z,k:0,by:-1,pr:0});}const[x,z]=at(WRECK[0],WRECK[1],g.R()*4|0);d.L.push({x,z,k:1,by:-1,pr:0});g.emit('tide','show',{x,z,n});}
if(!d.L.length)return;
for(const q of d.L){let by=-1,mix=0,m=1e9;for(const u of g.u){if(u.hp<=0||g.pl[u.o].neu||q.k&&u.k==='worker')continue;const r=dist(u,q);if(r>(q.k?6:2.4))continue;if(by>=0&&g.foe(by,u.o))mix=1;if(r<m){m=r;by=u.o;}}
if(!q.k){if(by>=0){g.pl[by].g+=50;q.no=1;g.emit('tide','clam',{x:q.x,z:q.z,o:by});}continue;}
if(mix)continue;if(by<0){q.pr=Math.max(0,q.pr-.06);continue;}if(q.by<0||g.foe(q.by,by)){q.by=by;q.pr=0;}q.pr+=.25/5;if(q.pr>=1){const p=g.pl[q.by];p.g+=140;p.ir+=110;g.merit(q.by,3);q.no=1;g.emit('tide','wreck',{x:q.x,z:q.z,o:q.by});}}
d.L=d.L.filter(q=>!q.no);
// 컴퓨터(쉬움은 안 옴): 쉬는 부대 몇을 보내 줍는다. 물이 들어오기 전에 돌아간다
const c=t%DAY,H=g.pl.some(q=>!q.ai&&!q.neu);for(const p of g.pl){if(!p.ai||p.neu||p.dead||p.scr||!p.lv||!p.hq)continue;let S=d.S[p.i];
const ez=p.lv<2&&H;// 보통은 사람을 상대로 한 번 걸러 둘만 느지막이 보낸다
if(!S){if(c<(ez?34:n?8:32)||c>60||p.brain.mode===2||ez&&n%2===0)continue;const A=g.u.filter(u=>u.o===p.i&&free(u)).sort((a,b)=>UNIT[b.k].v-UNIT[a.k].v||a.id-b.id);if(A.length<3)continue;d.S[p.i]=S={L:A.slice(0,Math.min(ez?2:p.lv===2?6:4,A.length>>1||1)),e:0};}
if(S.e)continue;const A=S.L.filter(u=>u.hp>0);if(!A.length||c>LOW-14||p.brain.mode===2){S.e=1;A.forEach(u=>{if(!u.tg&&p.brain.mode!==2)u.or={t:'go',x:p.hq.x*.8,z:p.hq.z*.8};});continue;}
for(const u of A){if(u.tg)continue;if(u.or.t==='go'&&d.L.some(q=>DM.hypot(u.or.x-q.x,u.or.z-q.z)<1))continue;let b=null,m=1e9;for(const q of d.L){if(A.some(a=>a!==u&&a.or.t==='go'&&DM.hypot(a.or.x-q.x,a.or.z-q.z)<1)&&!q.k)continue;const s=dist(u,q)-(q.k?14:0)+guard(g,p.i,q.x,q.z,12)*5;if(dist(u,q)<70&&s<m){m=s;b=q;}}
if(b)u.or={t:'go',x:b.x,z:b.z,am:1};else if(u.or.t==='idle'&&DM.hypot(u.x-p.hq.x,u.z-p.hq.z)>26)u.or={t:'go',x:p.hq.x*.8,z:p.hq.z*.8};}}}
// 큰 공격은 물이 빠져 있을 때 건너도록 맞춘다. 보통은 사람 앞에서 물때를 못 맞춰, 배로 건너는 것을 바닷가에서 막을 틈을 준다. 필요한 병력에 곱하는 값
export const ebb=(g,p)=>{if(g.map.type!==5||g.ms||!p.lv||p.lv<2&&g.pl.some(q=>!q.ai&&!q.neu))return 1;const c=g.t%DAY;return c>62&&c<118?1.3:c>=126||c<34?.85:1;};
