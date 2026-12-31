// 고구려·신라·당 컴퓨터의 싸움: 고구려는 궁기병이 달아나는 척 매복으로 끌어들이고, 신라는 낭도가 양옆으로 돌아 한꺼번에 에워싸고, 당은 투석기를 세워 두고 성을 먼저 두드린다.
// ways.js처럼 보통·어려움의 일반 판에만, 그리고 사람을 칠 때만(컴퓨터끼리는 멈춰 있는 사이 밀려서 손해였다: 고구려 48→33%, 신라 45→30%). 멀티에서도 돌아가니 DM.*와 g.R()만 쓸 것. 상태는 p.brain.st(저장에 들어감), 부대에는 u.ws(공격 번호)
import{D as DM}from'./dmath.js';import{UNIT,isH}from'./data.js';import{N,HF,cell,dist}from'./game.js';import{guard}from'./ai.js';
const show=(g,q,o)=>{if(!g.pl[o].ai)g.spy={x:q.x,z:q.z,o,t:g.t+14};},bad=(g,x,z)=>Math.abs(x)>HF-7||Math.abs(z)>HF-7||g.blk[cell(z)*N+cell(x)]||g.map.T[cell(z)*N+cell(x)]>3,mob=u=>UNIT[u.k].c!=='sg'&&UNIT[u.k].c!=='sup',go=(u,x,z,am)=>{u.tg=null;u.or=am?{t:'go',x,z,am:1}:{t:'go',x,z};};
const near=(L,x,z,r)=>{let n=0;for(const u of L)if(DM.hypot(u.x-x,u.z-z)<r)n++;return n;};
// 당은 사람과 싸울 때 투석기를 일찍 하나 갖춘다
export const early=(g,p)=>p.f===3&&p.lv>0&&!g.ms&&g.pl.some(q=>!q.ai&&!q.neu);
// 양옆으로 돌아갈 날랜 부대(신라), 끌어들일 궁기병(고구려), 투석기(당)
const wing=u=>(u.k==='nang'||UNIT[u.k].v>7)&&!isH(u.k),key=(p,u)=>p.f===0?u.k==='harc':p.f===2?wing(u):p.f===3&&u.k==='treb';
// 한 무리만 보낼 때 꾀에 쓸 부대가 빠지지 않게 앞에 세운다(무리의 크기는 그대로)
export function first(g,p,L){if(g.ms||!p.lv||![0,2].includes(p.f))return L;const a=[],b=[];let n=0;for(const u of L)key(p,u)&&n++<(p.f===0?p.lv>1?5:3:10)?a.push(u):b.push(u);return a.concat(b);}
// 큰 공격이 나설 때: 적의 문 앞에서 떨어진 모일 곳을 정하고 모두 거기로 보낸다
export function stage(g,p,G,b,h){const B=p.brain,o=p.i;B.st=null;if(g.ms||!p.lv||g.pl[b.o].ai||![0,2,3].includes(p.f))return;const D=dist(b,h),L=G.filter(u=>u.g2!==B.wid);if(D<58||L.length<8)return;const K=L.filter(u=>key(p,u));if(K.length<(p.f===0?2:p.f===2?6:1))return;
const R=p.f===3?25:p.f===2?37:39,a0=DM.atan2(h.z-b.z,h.x-b.x);let P=null,m=1e9;for(let i=-4;i<=4;i++){for(const d of[0,5,-5,10]){const a=a0+i*.22,x=b.x+DM.cos(a)*(R+d),z=b.z+DM.sin(a)*(R+d);if(bad(g,x,z)||bad(g,x+3,z)||bad(g,x-3,z)||bad(g,x,z+3)||bad(g,x,z-3))continue;const v=guard(g,o,x,z,17)*2+Math.abs(i)*2.5+Math.abs(d)*.6;if(v<m){m=v;P=[x,z];}}}
if(!P||p.f!==3&&m>Math.max(18,L.length*.5))return;const s=B.st={w:B.wid,ph:0,x:P[0],z:P[1],b,e:g.t+D/3+14,n:0,q:0};
// 투석기는 느리니 더 먼 곳에서 다 모인 뒤 함께 나아간다
if(p.f===3){const k=46/R,x=b.x+(s.x-b.x)*k,z=b.z+(s.z-b.z)*k;s.e=g.t+D*1.15/UNIT.treb.v+14;if(!bad(g,x,z)){s.F=P;s.x=x;s.z=z;}}L.forEach((u,i)=>{const r=1.7*Math.sqrt(i),a=i*2.4;u.ws=s.w;go(u,s.x+DM.cos(a)*r,s.z+DM.sin(a)*r,1);});}
// 모두 함께 쳐들어간다
function charge(g,p,L){const B=p.brain,b=B.go;B.st=null;for(const u of L){u.ws=0;if(!u.tg)go(u,b.x+(g.R()-.5)*7,b.z+(g.R()-.5)*7,1);}}
export function ways2(g,p,A){const B=p.brain,s=B.st;if(!s)return;const L=A.filter(u=>u.ws===s.w),b=s.b,t=g.t,o=p.i;if(B.mode!==2||B.wid!==s.w){B.st=null;L.forEach(u=>u.ws=0);return;}if(!L.length){B.st=null;return;}// 당은 겨누던 건물이 무너지면 그 자리에서 다음 건물을 두드린다
if(b.hp<=0||B.go!==b){if(p.f===3&&s.ph&&t<s.e&&(B.go===b||B.go&&B.go.hp>0&&dist(B.go,s)<46)){s.b=B.go;return;}charge(g,p,L);return;}
if(s.ph===0){const M=L.filter(mob),r=9+1.7*Math.sqrt(L.length);let hurt=0;for(const u of M)if(t-(u.lh??-9)<1.5)hurt++;
// 가는 길에 크게 맞붙으면 꾀를 버리고 싸운다
if(hurt>M.length*.35&&p.f!==3){charge(g,p,L);return;}const Y=p.f===3?L.filter(u=>u.k==='treb'):[];if((near(M,s.x,s.z,r)<M.length*.7||near(Y,s.x,s.z,r+5)<Y.length*.7)&&t<s.e)return;
if(p.f===0){const H=L.filter(u=>u.k==='harc'&&u.hp>u.mx*.45).slice(0,6);if(H.length<2){charge(g,p,L);return;}s.L=H.map(u=>u.id);s.ph=1;s.e=t+16;s.n++;s.q=0;H.forEach(u=>go(u,b.x,b.z,1));return;}
if(p.f===2){const X=L.filter(wing).sort((a,c)=>a.id-c.id),n=X.length>>1,a0=DM.atan2(s.z-b.z,s.x-b.x),W=[1,-1].map(k=>{for(const a of[1.75,1.45,1.15])for(const r of[25,30]){const x=b.x+DM.cos(a0+a*k)*r,z=b.z+DM.sin(a0+a*k)*r;if(!bad(g,x,z)&&guard(g,o,x,z,11)<Math.max(9,n*.6))return[x,z];}return null;});if(n<3||!W[0]&&!W[1]){charge(g,p,L);return;}
s.W=W.map((w,i)=>w?{x:w[0],z:w[1],L:(i?X.slice(n):X.slice(0,n)).map(u=>u.id)}:null);s.ph=1;s.e=t+15;s.W.forEach(w=>w&&w.L.forEach((d,i)=>{const u=X.find(u=>u.id===d);go(u,w.x+DM.cos(i*2.4)*1.4*Math.sqrt(i),w.z+DM.sin(i*2.4)*1.4*Math.sqrt(i));}));{const w=s.W.find(w=>w),q=X.filter(u=>w.L.includes(u.id)).sort((a,c)=>dist(a,w)-dist(c,w)||a.id-c.id)[0];show(g,q,b.o);g.emit('wing',{x:q.x,z:q.z,i:o,f:p.f},b.o);}return;}
// 당: 투석기는 건물을 겨누고 나머지는 그 앞을 지킨다
const T=L.filter(u=>u.k==='treb');if(!T.length){charge(g,p,L);return;}s.ph=1;s.e=t+45;if(s.F){[s.x,s.z]=s.F;s.F=null;}M.forEach(u=>{if(!u.tg)go(u,s.x+(g.R()-.5)*9,s.z+(g.R()-.5)*9,1);});T.forEach(u=>{u.tg=b;u.or={t:'hit',e:b};});{const q=T.slice().sort((a,c)=>dist(a,b)-dist(c,b)||a.id-c.id)[0];show(g,q,b.o);g.emit('siege',{x:q.x,z:q.z,i:o,f:p.f},b.o);}return;}
if(p.f===0){const H=L.filter(u=>s.L.includes(u.id)),M=L.filter(u=>!s.L.includes(u.id));if(!H.length){charge(g,p,L);return;}
// 쫓아온 적이 매복 앞까지 오면 덮친다
const E=g.u.filter(u=>u.hp>0&&u.k!=='worker'&&g.foe(u.o,o)&&!g.pl[u.o].neu&&DM.hypot(u.x-s.x,u.z-s.z)<17).length;if(E>=3){show(g,s,b.o);g.emit('ambush',{x:s.x,z:s.z,i:o,f:p.f},b.o);charge(g,p,M.length?L:H);return;}
if(s.ph===1){let c=0;for(const u of H)if(u.act||t-(u.lh??-9)<1)c++;if(c&&!s.q)s.q=t+5;if(s.q&&t>s.q||t>s.e){s.ph=2;s.e=t+11;H.forEach(u=>go(u,s.x+(s.x-b.x)*.08,s.z+(s.z-b.z)*.08));if(s.n===1){g.emit('lure',H[0],b.o);}}return;}
if(near(H,s.x,s.z,11)>=H.length*.6||t>s.e){if(s.n<2){s.ph=0;s.e=t+3;}else charge(g,p,L);}return;}
if(p.f===2){let n=0,k=0,f=0;for(const w of s.W)if(w){const X=L.filter(u=>w.L.includes(u.id));n+=X.length;k+=near(X,w.x,w.z,8);for(const u of X)if(t-(u.lh??-9)<1)f++;}if(k>=n*.7||f>n*.4||t>s.e)charge(g,p,L);return;}
const T=L.filter(u=>u.k==='treb');T.forEach(u=>{if(u.or.t!=='hit'){u.tg=b;u.or={t:'hit',e:b};}});if(!s.q){const q=T.find(u=>u.act);if(q){s.q=1;s.e=t+38;}}if(!T.length||t>s.e)charge(g,p,L);
else for(const u of L)if(mob(u)&&u.or.t==='idle'&&!u.tg&&DM.hypot(u.x-s.x,u.z-s.z)>9)go(u,s.x+(g.R()-.5)*8,s.z+(g.R()-.5)*8,1);}
