// 넷까지 난전의 차례 맞추기: 신호가 빠지고 늦는 길에서 여러 기기를 흉내 내고, 중간에 사람이 빠져도 남은 판이 똑같은지. node simnet4.mjs [초]
import{Game,uidSet,uidGet}from'./game.js';import{Net,wire,TT}from'./net.js';import{PF,SL}from'./data.js';
const T=+process.argv[2]||120;let now=1e6,bad=0;Date.now=()=>now;let sd=5;const R=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
// 자리: 1 사람 0 컴퓨터. 빠짐: [초, 자리, 말없이 1 | 나가기 0]
function run(name,map,seats,outs,loss=.15,tm=0){const pl=[0,2,5,7].slice(0,seats.length).map((f,i)=>({f,ai:seats[i]?0:1,lv:1,start:map===4?SL.indexOf(f):i,team:tm?i>>1:i})),V=[],W=[];now=1e6;
seats.forEach((h,i)=>{if(!h)return;uidSet(1);const g=new Game({seed:77+map,map,mp:1,me:i,players:pl}),v={i,g,uid:uidGet(),on:1,wt:0,L:[],mx:0};v.net=new Net('x',i,3,m=>{const s=JSON.stringify(m);v.mx=Math.max(v.mx,s.length);V.forEach(o=>{if(o!==v&&R()>loss)W.push([now+60+R()*180,o,i,s]);});},seats);wire(g,v.net);v.net.cb=j=>v.L.push(j+'@'+v.net.tk);V.push(v);});
let end=0,tk=0;for(;now-1e6<(T+80)*1e3&&!end;){now+=50;tk++;for(const o of outs)if(!o.d&&V[0].g.t>=o[0]){o.d=1;const v=V.find(v=>v.i===o[1]);if(!o[2]){v.net.quit=1;v.net.flush();}v.on=0;}
for(let k=W.length;k--;){const w=W[k];if(w[0]<=now){W.splice(k,1);if(w[1].on)w[1].net.recv(JSON.parse(w[3]),w[2]);}}
for(const v of V){if(!v.on)continue;const N=v.net,g=v.g;N.live().forEach(j=>{if(N.P[j].left)N.drop(j);});uidSet(v.uid);const go=N.go(g);v.uid=uidGet();if(!go){v.wt+=.05;if(v.wt>12){N.late().forEach(j=>N.drop(j));v.wt=0;}continue;}v.wt=0;uidSet(v.uid);g.step(.05);v.uid=uidGet();g.ev.length=0;
if(tk%20===v.i){const p=g.pl[v.i],h=g.b.find(b=>b.o===v.i&&b.k==='hall');if(p.pick)g.perk(v.i,p.pick[0]);if(h&&!p.dead){g.train(h,'worker');for(const k of['camp','house']){const a=R()*6.28;g.build(v.i,k,h.x+Math.cos(a)*12,h.z+Math.sin(a)*12,[]);}for(const b of g.b)if(b.o===v.i&&b.k==='camp'&&b.pr>=1)g.train(b,p.f===7?'rid':'spear');const L=g.u.filter(u=>u.o===v.i&&u.k!=='worker');if(tm&&L.length>5&&R()<.3)g.helpMe(v.i,(R()-.5)*40,(R()-.5)*40);if(L.length>9)g.order(L,(R()-.5)*30,(R()-.5)*30,null);}}}
if(V.some(v=>v.on&&v.net.bad)){console.log('어긋남',name,V[0].g.t);break;}end=V.every(v=>!v.on||v.g.over||v.g.t>=T);}
const A=V.filter(v=>v.on),t=A.map(v=>+v.g.t.toFixed(1)),lo=Math.min(...A.map(v=>v.net.tk)),H=A.map(v=>[...v.net.H].filter(([k])=>k*TT<lo).pop()?.join(':')),ok=A.every(v=>v.L.join()===A[0].L.join())&&new Set(H).size===1&&Math.min(...t)>=(A[0].g.over?1:T)&&outs.length===A[0].L.length&&!A.some(v=>v.net.bad||v.net.kick);if(!ok)bad++;console.log(ok?'통과':'실패',name,'시각',t.join('/'),'부대',A[0].g.u.length,'이어받음',A.map(v=>v.L.join(',')).join(' | '),A[0].g.over?JSON.stringify(A[0].g.over):'','글 최대',Math.max(...V.map(v=>v.mx)),'걸린 초',((now-1e6)/1e3).toFixed(0));}
run('둘',0,[1,1],[]);run('셋',0,[1,1,1],[]);run('넷 진짜 지형',4,[1,1,1,1],[]);run('사람 둘 컴퓨터 둘',4,[1,0,1,0],[]);
run('넷에서 하나 나감',0,[1,1,1,1],[[60,2,0]]);run('넷에서 하나 끊김',1,[1,1,1,1],[[70,3,1]]);run('차례로 셋 빠짐',0,[1,1,1,1],[[30,3,1],[60,1,0],[80,2,1]]);
run('둘씩 한편',0,[1,1,1,1],[],.15,1);run('둘씩 한편, 사람 둘 컴퓨터 둘',1,[1,1,0,0],[],.2,1);run('둘씩 한편에서 하나 끊김',4,[1,1,1,0],[[60,1,1]],.2,1);
for(let i=0;i<8;i++){sd=i*99+3;run('끊김 되풀이 '+i,i%4,[1,1,1,1],[[20+i,1+i%3,1]],.35);}
for(let i=0;i<6;i++){sd=i*77+3;run('둘이 한꺼번에 '+i,i%4,[1,1,1,1],[[25,1,1],[25.3+i*.2,2,i%2]],.3);}
console.log(bad?bad+'개 실패':'모두 통과');process.exit(bad?1:0);
