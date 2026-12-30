// 사람이 하는 판에서 한 번의 싸움이 언제 시작하고 끝났는지 본다. 크게 이기면 만세와 공적, 무너지면 한마디. 컴퓨터끼리의 균형 시험에는 나오지 않는다
import{UNIT}from'./data.js';import{dist}from'./game.js';import{losing,ripe}from'./fall.js';
const war=u=>u.hp>0&&u.k!=='worker'&&u.k!=='cart'&&u.k!=='yurt';
export function fightStep(g){for(const p of g.pl)if(!p.ai)one(g,p);}
function one(g,p){if(p.dead||g.over)return;if(p.rv&&ripe(g,p))g.emit('ripe',{x:p.hq.x,z:p.hq.z,o:p.i});const t=g.t,F=g.u.filter(u=>u.o===p.i&&war(u)&&(u.act&&u.tg&&UNIT[u.k].c!=='sup'||t-(u.lh??-9)<1.5));let b=p.bf;
if(!b){if(F.length<4||t<(p.bfw||0))return;let c=null,m=3;for(const u of F){let n=0;for(const q of F)if(dist(u,q)<22)n++;if(n>m){m=n;c=u;}}if(c)p.bf={x:c.x,z:c.z,k:p.st.kill,l:p.st.lost,t,e:t,foe:0};return;}
const L=F.filter(u=>dist(u,b)<30),E=g.u.filter(u=>war(u)&&g.foe(u.o,p.i)&&dist(u,b)<28);if(E.some(u=>u.o!==g.neu))b.foe=1;
if(b.foe&&!b.ask&&t-b.t>1.5&&losing(g,p,b)){b.ask=1;g.emit('losing',{x:b.x,z:b.z,o:p.i});}
if(L.length){let x=0,z=0;for(const u of L){x+=u.x;z+=u.z;}b.x+=(x/L.length-b.x)*.3;b.z+=(z/L.length-b.z)*.3;b.e=t;return;}
if(t-b.e<2)return;p.bf=null;if(!b.foe)return;const k=p.st.kill-b.k,l=p.st.lost-b.l,A=g.u.filter(u=>u.o===p.i&&war(u)&&dist(u,b)<30);
if(E.length*4<=A.length&&A.length>=3&&k>=5&&k>=l*.5){const m=Math.min(8,2+(k>>2));A.forEach(u=>u.joy=t+3.2);p.bfw=t+12;g.merit(p.i,m);g.emit('win',{x:b.x,z:b.z,o:p.i},[k,l,m]);}
else if(E.length>=3&&A.length<3&&l>=6){p.bfw=t+30;g.emit('rout',{x:b.x,z:b.z,o:p.i},[k,l]);}}
