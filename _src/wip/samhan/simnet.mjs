// 멀티 셈이 어느 쪽에서 봐도 똑같은지: 같은 씨앗, 같은 명령으로 두 판을 따로 돌려 견준다. node simnet.mjs [초]
import{Game,uidSet,uidGet}from'./game.js';import{sum}from'./net.js';import{whyDeal}from'./trader.js';
const T=+process.argv[2]||300,mk=(me,map)=>new Game({seed:77+map,map,mp:1,me,players:[{f:0,ai:0,lv:1,start:0},{f:5,ai:0,lv:1,start:2}]});let bad=0;
let TN=0,a0=null;for(let map=0;map<5;map++){uidSet(1);const a=mk(0,map);a0=a;let ua=uidGet();uidSet(1);const b=mk(1,map);let ub=uidGet();let q=0;const bot=(g,i)=>{const p=g.pl[i];p.brain.t=0;g.brain(p,.05);if(p.pick)g.perk(i,p.pick[0]);if(g.tr&&g.tr.on){const k=g.tr.L.find(k=>!whyDeal(g,i,k));if(k){if(g===a0)TN++;g.trade(i,k);}else if(!g.tr.got.includes(i)){const L=g.u.filter(u=>u.o===i&&u.k!=='worker').slice(0,4);g.order(L,g.tr.x,g.tr.z,null);}}};
for(;a.t<T&&!a.over;q++){uidSet(ua);if(q%20===0){bot(a,0);bot(a,1);}a.step(.05);ua=uidGet();uidSet(ub);if(q%20===0){bot(b,0);bot(b,1);}b.step(.05);ub=uidGet();a.ev.length=b.ev.length=0;if(q%100===0&&sum(a)!==sum(b)){bad++;console.log('어긋남',map,a.t);break;}}console.log(map,a.t.toFixed(0)+'초',a.u.length+'부대',sum(a)===sum(b)?'같음':'다름',a.over,b.over);}
console.log('상인과 거래',TN);process.exit(bad?1:0);
