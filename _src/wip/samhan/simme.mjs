// 사람 자리가 얼마나 버티나: node simme.mjs [판 수] [사람 흉내 0 가만히 / 1 서툰 사람] [난이도] [전장] [1이면 모두와 싸움] [사람 솜씨 0 서툼 1 중간]
import{Game}from'./game.js';import{PF}from'./data.js';const[n=5,md=1,lv=0,map=4,all=0,sk=0]=process.argv.slice(2).map(Number);const R=[];let W=0;
for(let q=0;q<n;q++){const me=PF[q%PF.length],o=PF.filter(x=>x!==me),f=all?[me,...o.slice(0,map===4?4:3)]:[me,o[(q/PF.length|0)%(PF.length-1)]];const g=new Game({seed:q*31+3,map,players:f.map((x,i)=>({f:x,ai:i>0,lv,start:map===4?PF.indexOf(x):all?i:i*2}))});const p=g.pl[0];p.lv=sk;
while(!g.over&&g.t<2400){g.step(.05);g.ev.length=0;if(p.pick&&md)g.perk(0,p.pick[0]);if(md&&!p.dead){p.brain.t=Math.max(p.brain.t,-1);const b=p.brain;b.zz=(b.zz||0)-.05;if(b.zz<0){b.zz=sk?3:5;b.t=0;g.brain(p,.05);}}}
if(g.over&&g.over.win)W++;R.push((g.over?(g.over.win?'승':'패'):'-')+(g.t/60).toFixed(1));}console.log(md?sk?'중간 사람':'서툰 사람':'가만히','난이도',lv,'전장',map,all?'난전':'1대1',W+'/'+n,R.join(' '));
