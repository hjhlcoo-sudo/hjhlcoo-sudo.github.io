// 규칙을 안 바꾸는 고침이 정말 셈을 안 바꿨는지: 같은 씨앗의 판을 돌려 숫자를 찍는다. 고치기 전과 뒤의 출력이 같아야 한다. node simsame.mjs [초]
Math.random=(s=>()=>(s=s*16807%2147483647)/2147483647)(42);
import{Game,uidSet}from'./game.js';import{sum}from'./net.js';import{PF}from'./data.js';import{stageOpt}from'./camp.js';
const T=+process.argv[2]||300,go=(n,o)=>{uidSet(1);const g=new Game(o),L=[];while(!g.over&&g.t<T){g.step(.05);g.ev.length=0;if(g.sc%2000===0)L.push(sum(g));}console.log(n,g.t.toFixed(1),sum(g),L.join());};
for(let m=0;m<5;m++){go('둘 '+m,{seed:31+m,map:m,players:[0,1].map(i=>({f:PF[(m*2+i)%PF.length],ai:1,lv:1+i*(m%2),start:m===4?(m*2+i)%7:i*2}))});go('넷 '+m,{seed:91+m,map:m,players:[0,1,2,3].map(i=>({f:PF[(m+i*2)%PF.length],ai:i?1:0,lv:m%3,start:m===4?(m+i*2)%7:i}))});}
if(stageOpt)for(const i of[0,2,5])go('원정 '+i,stageOpt(0,i,1,[],77+i));
