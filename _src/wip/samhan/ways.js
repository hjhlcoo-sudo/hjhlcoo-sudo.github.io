// 나라마다 다른 컴퓨터의 싸움: 돌궐은 천막을 적 가까이로 옮기고, 백제는 불수레를 아껴 두었다가 건물에 붙이고, 왜는 바다에 모여 한꺼번에 상륙한다.
// 눈 덮인 산성에서는 눈보라에 맞춰 나선다. 원정(ms)과 쉬움에는 쓰지 않는다. 멀티에서도 돌아가니 DM.*와 g.R()만 쓸 것
import{D as DM}from'./dmath.js';import{UNIT,isH}from'./data.js';import{N,HF,cell,pos,dist}from'./game.js';import{guard}from'./ai.js';
const human=g=>g.pl.some(q=>!q.ai&&!q.neu),fight=u=>UNIT[u.k].c!=='sup'&&UNIT[u.k].c!=='sg';
export function ways(g,p,A,h){if(g.ms||!p.lv)return;if(p.f===7)tent(g,p,h);if(p.f===1)carts(g,p,A);if(p.brain.ld)sail(g,p,A);}

// 알림을 눌렀을 때 안개만 보이지 않게, 당하는 쪽에 그곳을 잠깐 보여 준다
const show=(g,q,o)=>{if(!g.pl[o].ai)g.spy={x:q.x,z:q.z,o,t:g.t+14};};
// 돌궐: 큰 공격을 나선 뒤 남는 훈련장 하나를 걷어 적의 문 앞에 편다. 새 부대가 거기서 바로 나온다
function tent(g,p,h){const B=p.brain,t=g.t,o=p.i;if(B.fw&&B.fw.hp<=0){B.fw=null;B.tn=t+100;}
if(B.ty){const u=B.ty;if(u.hp<=0){const b=u.dd?g.b.find(b=>b.o===o&&b.hp>0&&b.mv&&b.k==='camp'&&dist(b,u)<18):null;B.ty=null;B.tn=t+(b?45:110);if(b&&!B.tb){B.fw=b;const q=B.tv;if(q!==undefined&&!g.pl[q].dead){show(g,b,q);g.emit('tent',{x:b.x,z:b.z,i:o,f:p.f},q);}}return;}
// 가는 길이나 자리에 적이 버티고 있으면 돌아간다
if(!B.tb&&guard(g,o,u.x,u.z,15)>7){B.tb=1;u.or={t:'go',x:h.x*.86,z:h.z*.86};}return;}
const G=B.go,H=human(g);if(B.mode!==2||!G||G.hp<=0||t<(B.tn||0)||t<(H&&p.lv<2?420:270)||dist(G,h)<62)return;if(B.fw&&dist(B.fw,G)<58)return;
const C=g.b.filter(b=>b.o===o&&b.k==='camp'&&b.pr>=1&&!g.whyPack(b));if(C.length<3)return;
const a0=DM.atan2(h.z-G.z,h.x-G.x);let P=null,m=1e9;for(let i=-3;i<=3;i++)for(const r of[35,41,47]){const x=G.x+DM.cos(a0+i*.3)*r,z=G.z+DM.sin(a0+i*.3)*r;if(Math.abs(x)>HF-8||Math.abs(z)>HF-8||!g.canB('camp',...g.snap('camp',x,z),o))continue;const v=guard(g,o,x,z,20);if(v>3)continue;const k=v*4+Math.abs(i)*2+r*.2+dist({x,z},h)*.1;if(k<m){m=k;P=[x,z];}}
if(!P){B.tn=t+20;return;}const b=C.sort((a,c)=>dist(a,G)-dist(c,G)||a.id-c.id)[0];const u=g.pack(b,P[0],P[1]);if(u){B.ty=u;B.tb=0;B.tv=G.o;}}

// 백제: 불수레는 보병 뒤를 따르다가 싸움이 붙으면 망루나 건물이 몰린 곳으로 달려든다
function carts(g,p,A){const B=p.brain,G=B.go;if(B.mode!==2||!G||G.hp<=0)return;const my=a=>!B.lim||a.wv===B.wid,C=A.filter(a=>a.k==='fcart'&&my(a)&&!(a.or.t==='hit'&&a.or.e.hp>0));if(!C.length)return;const F=A.filter(a=>fight(a)&&my(a)&&dist(a,G)<dist(a,p.hq||G)+20);if(F.length<3)return;
const E=g.b.filter(b=>b.hp>0&&g.foe(b.o,p.i)&&!g.pl[b.o].neu),aim=new Map();for(const a of A)if(a.k==='fcart'&&a.or.t==='hit')aim.set(a.or.e,(aim.get(a.or.e)||0)+1);
let x=0,z=0;for(const u of F){x+=u.x/F.length;z+=u.z/F.length;}
for(const c of C){let n=0;for(const u of F)if(u.act&&dist(u,c)<20)n++;let b=null,m=-1e9;if(n>=3)for(const e of E){const d=dist(e,c);if(d>30||(aim.get(e)||0)>1)continue;let k=e.k==='tower'||e.k==='gate'?5:e.k==='hall'?2:0;for(const q of E)if(q!==e&&dist(q,e)<7)k+=2;k-=d*.25;if(k>m){m=k;b=e;}}
if(b){c.tg=b;c.or={t:'hit',e:b};aim.set(b,(aim.get(b)||0)+1);g.emit('cart',c,b.o);}else if(dist(c,{x,z})>7){c.tg=null;c.or={t:'go',x,z};}}}

// 왜: 뭍으로 줄지어 가지 않고 바다의 한곳에 배를 모았다가 허술한 바닷가로 한꺼번에 내린다. 바다로 가면 true
export function fleet(g,p,G,b,h){const B=p.brain;B.ld=null;if(g.ms||!p.lv||p.f!==5||g.map.type!==4||G.length<8)return;const T=g.map.T,D=dist(b,h);let P=null,m=1e9;if(D<45)return;const sea=(i,j)=>i>3&&j>3&&i<N-4&&j<N-4&&T[j*N+i]===5;
const I=cell(b.x),J=cell(b.z);for(let a=-20;a<=20;a+=3)for(let c=-20;c<=20;c+=3){const i=I+a,j=J+c;if(!sea(i,j)||!sea(i-3,j)||!sea(i+3,j)||!sea(i,j-3)||!sea(i,j+3))continue;const q={x:pos(i),z:pos(j)},d=dist(q,b);if(d<17||d>31||dist(q,h)+d>D*1.6+20)continue;
// 내린 뒤 산이 가로막으면 안 된다
let w=0;for(let s=1;s<12;s++)if(T[cell(q.z+(b.z-q.z)*s/12)*N+cell(q.x+(b.x-q.x)*s/12)]===1)w++;if(w>2)continue;const k=guard(g,p.i,q.x,q.z,18)*3+guard(g,p.i,(q.x+b.x)/2,(q.z+b.z)/2,12)*2+w*5+(dist(q,h)+d)*.25+d*.3;if(k<m){m=k;P=q;}}
if(!P)return;const L=G.filter(u=>u.g2!==B.wid);L.forEach((u,i)=>{const r=1.9*Math.sqrt(i),a=i*2.4;u.ld=B.wid;u.tg=null;u.or={t:'go',x:P.x+DM.cos(a)*r,z:P.z+DM.sin(a)*r};});B.ld={x:P.x,z:P.z,e:g.t+30+D/3,r:8+1.9*Math.sqrt(L.length)};}
function sail(g,p,A){const B=p.brain,q=B.ld,b=B.go,L=A.filter(u=>u.ld===B.wid);if(B.mode!==2||!b||!L.length){B.ld=null;return;}let n=0,hurt=0;for(const u of L){if(dist(u,q)<q.r)n++;if(g.t-(u.lh??-9)<1.5)hurt++;}
if(n<L.length*.75&&hurt<L.length*.2&&g.t<q.e&&b.hp>0)return;B.ld=null;L.forEach(u=>{u.ld=0;u.tg=null;u.or={t:'go',x:b.x+(g.R()-.5)*8,z:b.z+(g.R()-.5)*8,am:1};});if(n>5){show(g,q,b.o);g.emit('dock',{x:q.x,z:q.z,i:p.i,f:p.f},b.o);}}

// 눈보라(120초마다 88초부터 32초): 곧 불어오면 조금 모자라도 나서고, 조금 일찍 모였으면 기다린다. 필요한 병력에 곱하는 값
export const snow=(g,p)=>{if(g.ms||!p.lv||g.map.type!==2)return 1;const c=g.t%120;return c>68&&c<100?.82:c>50&&c<=68?1.25:1;};

// 컴퓨터가 제 건물로 길을 막아 군대를 가두지 않게: 이 자리에 지으면 닿지 못하게 되는 땅이 생기거나, 처음부터 닿지 못하는 자리면 false
function reach(g,X){const S=new Uint8Array(N*N),K=g.blk,Q=[],[bx,bz]=g.map.BEAC[0],i0=cell(bx),j0=cell(bz);let s=-1;for(let r=0;r<6&&s<0;r++)for(let a=-r;a<=r&&s<0;a++)for(let b=-r;b<=r;b++){const c=(j0+b)*N+i0+a;if(!K[c]&&!X.has(c)){s=c;break;}}if(s<0)return null;S[s]=1;Q.push(s);while(Q.length){const c=Q.pop(),x=c%N;for(const n of[x?c-1:-1,x<N-1?c+1:-1,c-N,c+N])if(n>=0&&n<N*N&&!S[n]&&!K[n]&&!X.has(n)){S[n]=1;Q.push(n);}}return S;}
export function open(g,k,x,z,w){const n=w,i0=Math.round((x+HF)/1.5-n/2),j0=Math.round((z+HF)/1.5-n/2),X=new Set();for(let i=i0;i<i0+n;i++)for(let j=j0;j<j0+n;j++)X.add(j*N+i);const A=reach(g,new Set()),B=reach(g,X);if(!A||!B)return true;let near=0,lost=0;for(const c of X)for(const q of[c-1,c+1,c-N,c+N])if(B[q])near++;if(near<2)return false;for(let c=0;c<A.length;c++)if(A[c]&&!B[c]&&!X.has(c)&&++lost>1)return false;return true;}
