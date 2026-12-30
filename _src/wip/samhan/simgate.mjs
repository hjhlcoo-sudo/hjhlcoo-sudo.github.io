// 옛 성문이 제대로 서고 무너지는지: 사람 흉내 하나와 컴퓨터. node simgate.mjs [판] [전장] [난이도] [1이면 난전]
import{Game}from'./game.js';import{PF,SL,FAC}from'./data.js';const[n=4,map=0,lv=1,all=0]=process.argv.slice(2).map(Number);
for(let q=0;q<n;q++){const f=all?[0,1,2,3]:[q%3,5+q%3],g=new Game({seed:q*53+11,map,players:f.map((x,i)=>({f:x,ai:i?1:0,lv,start:map===4?SL.indexOf(x):all?i:i*2}))}),L=[],p=g.pl[0];p.lv=1;
while(!g.over&&g.t<1500){g.step(.05);if(p.pick)g.perk(0,p.pick[0]);p.brain.zz=(p.brain.zz||0)-.05;if(p.brain.zz<0){p.brain.zz=2;p.brain.t=0;g.brain(p,.05);}
// 사람 흉내: 한가하면 가까운 빈 성문에 넷을 보낸다
if(g.gt&&(g.sc%200)===0&&g.t>70&&p.brain.mode!==2){const r=g.gt.L.find(r=>!r.b),A=g.u.filter(u=>u.o===0&&u.k!=='worker'&&!u.tg).slice(0,4);if(r&&A.length>3)g.order(A,r.x,r.z+3,null);}
for(const[k,a,b]of g.ev)if(k==='gate'&&b)L.push((g.t/60).toFixed(1)+(a==='up'?'세움':'무너짐')+b.o);g.ev.length=0;}
const H=g.gt.L.map(r=>g.pl.map(p=>p.hq?Math.round(Math.hypot(p.hq.x-r.x,p.hq.z-r.z)):'-').join('/'));console.log('전장',map,(g.t/60).toFixed(1)+'분 이긴 쪽',g.over&&g.over.w,'성문',g.gt.L.length,'관아까지',H.join(' '),L.join(' '));}
