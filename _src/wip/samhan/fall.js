// 질서 있는 후퇴: 밀리는 싸움에서 부대를 물리면 잠깐 방패를 들고 빨리 물러나고(덜 다침), 본진에 닿으면 빨리 낫는다. 사람이 부를 때만 쓰므로 컴퓨터끼리의 균형은 그대로다
import{UNIT}from'./data.js';import{dist}from'./game.js';
export const FALL={t:9,cd:40,v:1.22,d:.5,mend:50,h:.03,wait:100,near:36,cv:1.15,ca:1.15,ct:22};
const war=u=>u.hp>0&&u.k!=='worker'&&u.k!=='cart'&&u.k!=='yurt',w=u=>UNIT[u.k].p*(.4+.6*u.hp/u.mx);
// 물러날 곳: 가장 가까운 내 관아 앞. 본진이 없는 원정 싸움은 처음 자리
export function haven(g,o,u){const p=g.pl[o];let x,z,k=10;if(p.nob){[x,z]=g.map.START[p.start];k=11;}else{let b=null,m=1e9;for(const q of g.b)if(q.o===o&&q.k==='hall'&&q.pr>=1&&q.hp>0){const d=dist(q,u);if(d<m){m=d;b=q;}}if(!b)return null;x=b.x;z=b.z;}const n=Math.sqrt(x*x+z*z)||1;return[x-x/n*k,z-z/n*k];}
// 부대를 물린다. 방패막이는 나라마다 40초에 한 번이고, 그 사이에는 그냥 물러난다. 2 방패막이와 함께, 1 그냥, 0 못 함
export function fall(g,L){L=L.filter(u=>u.un&&u.hp>0&&!(u.k==='cart'&&!u.o));if(!L.length)return 0;const p=g.pl[L[0].o],h=haven(g,L[0].o,L[0]);if(!h)return 0;g.order(L,h[0],h[1],null,1);const t=g.t,H=p.hq;if(!p.ai&&!p.nob&&H&&H.hp>0){const F=L.filter(u=>war(u)&&dist(u,H)>FALL.near);if(F.length>4)p.rv={x:F[0].x,z:F[0].z,t,k:p.st.kill};}if(t<(p.fcd||0))return 1;p.fcd=t+FALL.cd;for(const u of L){u.wd=t+FALL.t;u.wm=t+FALL.mend;}return 2;}
export const canFall=(g,o)=>g.t>=(g.pl[o].fcd||0);
// 싸움(battle.js의 b) 둘레에서 크게 밀리는지. 본진 가까이에서는 지켜야 하므로 묻지 않는다
export const mine=(g,o,b)=>g.u.filter(u=>u.o===o&&war(u)&&dist(u,b)<30);
export function losing(g,p,b){const q=p.hq;if(p.nob||!q||q.hp<=0||dist(q,b)<36||!canFall(g,p.i))return 0;let a=0,n=0,e=0;for(const u of g.u)if(war(u)&&dist(u,b)<30)if(u.o===p.i){a+=w(u);n++;}else if(!g.foe(u.o,p.i))a+=w(u);else if(u.o!==g.neu)e+=w(u);return n>=5&&e>a*1.5;}
// 되받아치기: 물러난 뒤 100초 안에 본진까지 쫓아온 적을 다섯 넘게 물리치고 그 둘레가 잠잠해지면 한 번 묻는다. 누르면 본진에 모인 부대가 22초 동안 빠르고 세게, 물러났던 싸움터에서 가장 가까운 적 건물로 나아간다
export const host=(g,o)=>{const q=g.pl[o].hq;return q&&q.hp>0?g.u.filter(u=>u.o===o&&war(u)&&dist(u,q)<FALL.near):[];};
export function ripe(g,p){const r=p.rv,q=p.hq;if(!r||r.ok)return 0;if(!q||q.hp<=0||g.t-r.t>FALL.wait){p.rv=null;return 0;}if(g.t-r.t<8||p.st.kill-r.k<5)return 0;const A=host(g,p.i);if(A.length<6)return 0;let a=0,e=0;for(const u of A)a+=w(u);for(const u of g.u)if(war(u)&&u.o!==g.neu&&g.foe(u.o,p.i)&&dist(u,q)<48)e+=w(u);if(e>a*.4)return 0;r.ok=g.t+20;return 1;}
export const canHit=(g,o)=>{const r=g.pl[o].rv;return!!r&&r.ok>g.t;};
export function counter(g,o){if(!canHit(g,o))return null;const p=g.pl[o],r=p.rv,A=host(g,o);let b=null,m=1e9;for(const q of g.b)if(q.hp>0&&q.o!==g.neu&&g.foe(q.o,o)){const d=dist(q,r);if(d<m){m=d;b=q;}}if(!A.length||!b)return null;p.rv=null;g.order(A,b.x,b.z,null);for(const u of A){u.fv=g.t+FALL.ct;u.wm=0;}return b;}
