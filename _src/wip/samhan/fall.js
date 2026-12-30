// 질서 있는 후퇴: 밀리는 싸움에서 부대를 물리면 잠깐 방패를 들고 빨리 물러나고(덜 다침), 본진에 닿으면 빨리 낫는다. 사람이 부를 때만 쓰므로 컴퓨터끼리의 균형은 그대로다
import{UNIT}from'./data.js';import{dist}from'./game.js';
export const FALL={t:9,cd:40,v:1.22,d:.5,mend:50,h:.03};
const war=u=>u.hp>0&&u.k!=='worker'&&u.k!=='cart'&&u.k!=='yurt',w=u=>UNIT[u.k].p*(.4+.6*u.hp/u.mx);
// 물러날 곳: 가장 가까운 내 관아 앞. 본진이 없는 원정 싸움은 처음 자리
export function haven(g,o,u){const p=g.pl[o];let x,z,k=10;if(p.nob){[x,z]=g.map.START[p.start];k=11;}else{let b=null,m=1e9;for(const q of g.b)if(q.o===o&&q.k==='hall'&&q.pr>=1&&q.hp>0){const d=dist(q,u);if(d<m){m=d;b=q;}}if(!b)return null;x=b.x;z=b.z;}const n=Math.sqrt(x*x+z*z)||1;return[x-x/n*k,z-z/n*k];}
// 부대를 물린다. 방패막이는 나라마다 40초에 한 번이고, 그 사이에는 그냥 물러난다. 2 방패막이와 함께, 1 그냥, 0 못 함
export function fall(g,L){L=L.filter(u=>u.un&&u.hp>0&&!(u.k==='cart'&&!u.o));if(!L.length)return 0;const p=g.pl[L[0].o],h=haven(g,L[0].o,L[0]);if(!h)return 0;g.order(L,h[0],h[1],null,1);const t=g.t;if(t<(p.fcd||0))return 1;p.fcd=t+FALL.cd;for(const u of L){u.wd=t+FALL.t;u.wm=t+FALL.mend;}return 2;}
export const canFall=(g,o)=>g.t>=(g.pl[o].fcd||0);
// 싸움(battle.js의 b) 둘레에서 크게 밀리는지. 본진 가까이에서는 지켜야 하므로 묻지 않는다
export const mine=(g,o,b)=>g.u.filter(u=>u.o===o&&war(u)&&dist(u,b)<30);
export function losing(g,p,b){const q=p.hq;if(p.nob||!q||q.hp<=0||dist(q,b)<36||!canFall(g,p.i))return 0;let a=0,n=0,e=0;for(const u of g.u)if(war(u)&&dist(u,b)<30)if(u.o===p.i){a+=w(u);n++;}else if(!g.foe(u.o,p.i))a+=w(u);else if(u.o!==g.neu)e+=w(u);return n>=5&&e>a*1.5;}
