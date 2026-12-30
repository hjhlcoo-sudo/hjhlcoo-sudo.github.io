// 떠돌이 상인: 사람이 하는 일반 판과 멀티에서, 나라들 사이의 빈 땅에 잠깐 자리를 편다. 곁에 부대를 둔 나라만 물건 셋 가운데 하나를 살 수 있고, 먼저 팔린 것은 없다
// 컴퓨터끼리의 균형 시험과 원정에는 나오지 않는다. 멀티에서도 돌아가니 DM.*와 g.R()만 쓸 것. 상태는 g.tr(저장에 들어감)
import{D as DM}from'./dmath.js';import{UNIT,isH}from'./data.js';import{N,cell,pos,dist}from'./game.js';import{guard}from'./ai.js';
export const WARE={
men:{n:'떠돌이 무사들',d:'네 부대가 바로 우리 편이 돼요',g:200,i:0,p:4},
med:{n:'신비한 약초',d:'온 나라의 다친 부대가 크게 나아요',g:120,i:0},
eye:{n:'적진 지도',d:'1분 반 동안 적의 관아 둘레를 훤히 봐요',g:0,i:50},
rice:{n:'곡식 가마니',d:'쇠를 주고 곡식 300을 받아요',g:0,i:140},
iron:{n:'쇠 꾸러미',d:'곡식을 주고 쇠 220을 받아요',g:200,i:0},
tale:{n:'영웅담 두루마리',d:'공적 6을 얻어 군령이 빨라져요',g:150,i:0}};
export const REACH=10;
const real=p=>!p.neu&&!p.dead&&!p.scr,war=u=>u.hp>0&&u.k!=='worker'&&u.k!=='yurt',by=(g,o,r)=>g.u.some(u=>u.o===o&&war(u)&&dist(u,r)<REACH);
// 살 수 없는 까닭. 살 수 있으면 ''
export function whyDeal(g,o,k){const r=g.tr,p=g.pl[o],w=WARE[k];if(!r||!r.on)return'상인이 떠났어요';if(!w||!r.L.includes(k))return'이미 팔렸어요';if(r.got.includes(o))return'이번에는 하나만 살 수 있어요';if(!by(g,o,r))return'부대가 상인 곁에 있어야 해요';if(p.g<w.g)return'곡식이 모자라요';if(p.ir<w.i)return'쇠가 모자라요';if(w.p&&p.pop+w.p>Math.min(g.maxp(p),p.cap))return'살 곳이 모자라요. 민가를 지어요';return'';}
export function deal(g,o,k){if(typeof k!=='string'||!Object.hasOwn(WARE,k)||whyDeal(g,o,k))return false;const r=g.tr,p=g.pl[o],w=WARE[k];p.g-=w.g;p.ir-=w.i;r.got.push(o);r.L=r.L.filter(q=>q!==k);
if(k==='men')['spear','spear','shield','bow'].forEach((q,i)=>{const u=g.addU(q,o,r.x+(i%2?1.6:-1.6),r.z+2.6+(i>>1)*1.8);u.or={t:'idle'};});
if(k==='med')for(const u of g.u)if(u.o===o&&u.hp>0)u.hp=Math.min(u.mx,u.hp+u.mx*.6);
if(k==='eye')p.eye=g.t+90;if(k==='rice')p.g+=300;if(k==='iron')p.ir+=220;if(k==='tale')g.merit(o,6);
g.emit('trader','sold',{o,k,x:r.x,z:r.z});
// 다 팔렸거나 모두 샀으면 짐을 싼다
if(!r.L.length||g.pl.every(q=>!real(q)||r.got.includes(q.i)))r.e=Math.min(r.e,g.t+4);return true;}
// 자리: 살아 있는 나라들에게서 걷는 거리가 고른 빈 땅. 넷이 난전이면 가까운 두 나라에게 고른 곳
export function place(g,r){const H=g.pl.filter(real).map(p=>p.hq).filter(h=>h&&h.hp>0);if(H.length<2)return null;const F=H.map(h=>g.field(h.x,h.z)).filter(Boolean);if(F.length<2)return null;let B=null,m=1e9;const T=g.map.T,ok=(i,j)=>{for(let u=-2;u<3;u++)for(let v=-2;v<3;v++){const c=(j+v)*N+i+u;if(T[c]||g.blk[c])return false;}return true;};
for(let i=6;i<N-6;i+=3)for(let j=6;j<N-6;j+=3){const c=j*N+i;if(T[c]||g.blk[c]||!ok(i,j))continue;const D=F.map(f=>f[c]).filter(v=>v>=0&&v<1e6).sort((a,b)=>a-b);if(D.length<2)continue;const x=pos(i),z=pos(j);if(D[0]<22||r.n&&DM.hypot(x-r.x,z-r.z)<20)continue;const s=(D[1]-D[0])*1.6+D[0]*.5+g.R()*16;if(s>=m||H.some(h=>dist(h,{x,z})<30)||g.b.some(b=>b.hp>0&&dist(b,{x,z})<17)||g.camps.some(c=>c.L.length&&DM.hypot(c.x-x,c.z-z)<15)||g.bea.some(b=>dist(b,{x,z})<10))continue;m=s;B=[x,z,D[0]*1.5];}return B;}
export function traderStep(g){if(g.ms||!g.pl.some(p=>!p.ai&&!p.neu))return;const t=g.t,r=g.tr||(g.tr={n:0,nx:196+(Math.abs(g.map.seed)%6)*6,on:0,x:0,z:0,s:0,e:0,L:[],got:[],S:[]});
if(!r.on){if(t<r.nx)return;const s=place(g,r);if(!s){r.nx=t+15;return;}const K=Object.keys(WARE);r.L=[];while(r.L.length<3)r.L.push(K.splice(g.R()*K.length|0,1)[0]);r.on=1;r.n++;r.x=s[0];r.z=s[1];r.s=t;r.e=t+62+s[2]/3.6;r.got=[];r.S=[];g.emit('trader','come',{x:r.x,z:r.z});return;}
if(t>r.e){r.on=0;for(const p of g.pl)back(g,r,p.i);r.S=[];r.nx=t+110+g.R()*50;g.emit('trader','gone',{x:r.x,z:r.z,n:r.got.length});return;}
// 컴퓨터(쉬움은 안 옴): 살 것을 정해 값을 떼어 두고 부대 몇을 보낸다. 가다가 다 쓰러지거나 팔려 버리면 값을 돌려받는다
for(const p of g.pl){if(!p.ai||!real(p)||!p.lv||r.got.includes(p.i))continue;const S=r.S[p.i];
if(S){const A=S.L.filter(u=>u.hp>0);if(!A.length||!r.L.includes(S.k)){back(g,r,p.i);r.S[p.i]=null;continue;}if(t-r.s>8&&by(g,p.i,r)){back(g,r,p.i);r.S[p.i]=null;deal(g,p.i,S.k);continue;}A.forEach((u,i)=>{if(!u.tg&&dist(u,r)>6&&(u.or.t!=='go'||DM.hypot(u.or.x-r.x,u.or.z-r.z)>7))u.or={t:'go',x:r.x+(i%3-1)*2.4,z:r.z+2.5+(i/3|0)*2.4,am:1};});continue;}
if(S===null||t-r.s<(p.lv===2?4:11))continue;const W=r.L.filter(k=>k!=='eye'&&p.g>=WARE[k].g&&p.ir>=WARE[k].i);if(!W.length)continue;
const A=g.u.filter(u=>u.o===p.i&&war(u)&&!isH(u.k)&&!u.rd&&!u.tg&&u.or.t!=='hit'&&!['sg','sup'].includes(UNIT[u.k].c)).sort((a,b)=>dist(a,r)-dist(b,r)||a.id-b.id).slice(0,p.lv===2?6:4);
if(A.length<3||dist(A[0],r)/3.6>r.e-t||guard(g,p.i,r.x,r.z,16)>A.length*1.5)continue;const k=W[g.R()*W.length|0];r.S[p.i]={k,L:A,g:WARE[k].g,i:WARE[k].i};p.g-=WARE[k].g;p.ir-=WARE[k].i;}}
function back(g,r,o){const S=r.S[o];if(S){g.pl[o].g+=S.g;g.pl[o].ir+=S.i;}}
