// 다시 보기가 정말 같은 판인지: 사람 흉내로 여러 명령을 내리며 판을 하고, 적어 둔 것만으로 다시 돌려 숫자를 견준다. 되감기와 이어 하기(저장)도 본다. node simreplay.mjs [초] [전장]
import{Game,uidSet,uidGet,dist}from'./game.js';import{sum}from'./net.js';import{Rec,log,tick,seen,marks,Play}from'./replay.js';import{stageOpt}from'./camp.js';import{UNIT}from'./data.js';import{whyDeal}from'./trader.js';
const T=+process.argv[2]||300,Z=s=>()=>(s=s*16807%2147483647)/2147483647;let bad=0;
function go(nm,o){const R=Z(991+(o.seed|0));uidSet(5+(R()*900|0));const u0=uidGet();let g=new Rec(o);g.rp=log(o,u0,0);let n=0,sv=null;
while(!g.over&&g.t<T){if(n%30===0){const p=g.pl[0],U=g.u.filter(u=>u.o===0),A=U.filter(u=>u.k!=='worker'),W=U.filter(u=>u.k==='worker'),B=g.b.filter(b=>b.o===0),x=(R()-.5)*90,z=(R()-.5)*90,h=B.find(b=>b.k==='hall');
if(p.pick)g.perk(0,p.pick[R()*3|0]);for(const b of B)for(const k of['worker','spear','rid','bow','sp0','sp7','cav'])if(UNIT[k].at===b.k&&b.q.length<2&&R()<.4)g.train(b,k);
if(h&&R()<.3)g.build(0,['house','camp','tower','stable','smith'][R()*5|0],h.x+(R()-.5)*30,h.z+(R()-.5)*30,R()<.5?W.slice(0,2):null);const e=g.b.find(b=>g.foe(b.o,0)),q=R();
if(A.length){if(q<.2)g.order(A,x,z,null);else if(q<.3)g.order(A,x,z,null,1);else if(q<.4&&e)g.order(A,e.x,e.z,e);else if(q<.5){g.order(A,x,z,null);g.queue(A,z,x,1);}else if(q<.55)g.patrol(A,x,z);else if(q<.57)g.hold(A);else if(q<.6)g.fall(A);else if(q<.65)g.stop(A);g.counter(0);for(const u of A)if(u.k[0]==='h'&&!u.sk)g.skill(u);if(g.tr&&g.tr.on)g.order(A.slice(0,4),g.tr.x,g.tr.z,null);}
const wi=W.filter(u=>u.or.t==='idle');if(wi.length){const m=g.map.NODE.filter(n=>n.am>0).sort((a,b)=>dist(a,wi[0])-dist(b,wi[0]))[R()*3|0];g.order(wi,m.x,m.z,m);}if(h&&R()<.1)g.setRa(h,x,z,R()<.5?g.map.NODE[3]:null);if(R()<.1&&B[1]&&B[1].k==='camp')g.setAu(B[1],'spear');for(const b of B)if(b.q.length>1&&R()<.1)g.cancel(b,1);if(R()<.05)g.bonus(0,50);if(p.f===7&&R()<.05&&B[2]&&!g.whyPack(B[2]))g.pack(B[2],x,z);if(g.tr&&g.tr.on){const k=g.tr.L.find(k=>!whyDeal(g,0,k));if(k)g.trade(0,k);}}
g.step(.05);tick(g);for(const e of g.ev)seen(g,e);g.ev=[];n++;
// 저장했다가 이어 하기, 그리고 앞으로 돌아가 구원병 받기
const cut=()=>{const G={};for(const k in g)if(!['FF','hash','ev'].includes(k))G[k]=g[k];return structuredClone({G,uid:uidGet()});},re=(s,hp)=>{s=structuredClone(s);g=Object.assign(Object.create(Rec.prototype),s.G,{FF:new Map(),hash:new Map(),ev:[]});uidSet(s.uid);g.again();if(hp)g.helpers(0);};
if(n===1500)re(cut());if(n===2400)sv=cut();if(n===3300)re(sv,1);}
const f=sum(g),end=g.t,t0=Date.now(),P=new Play(JSON.parse(JSON.stringify(g.rp)));let k=0;while(P.step())P.g.ev.length=0;const ok=sum(P.g)===f&&!P.bad,ms=Date.now()-t0;let bk='';for(const w of[.7,.31,.9]){const s=P.r.n*w|0;const q=new Play(P.r);while((q.g.sc|0)<s)q.step();P.back(s);while((P.g.sc|0)<s)P.step();const a=sum(q.g)===sum(P.g);P.back(P.r.n*.5|0);while(P.step());bk+=a&&sum(P.g)===f?'o':'x';}
if(!ok||bk.includes('x'))bad++;console.log(ok?'같음':'다름',nm,end.toFixed(0)+'초',g.u.length+'부대','명령',g.rp.C.length,(JSON.stringify(g.rp).length/1024|0)+'KB','다시 셈',ms+'ms','되감기',bk,'자리',P.F.length,(P.size()/1e6|0)+'MB','싸움',marks(g.rp).join(),P.bad?'어긋난 때 '+P.g.t:'');}
const M=process.argv[3]===undefined?[0,1,2,3,4,5]:[+process.argv[3]];for(const m of M)go('전장'+m,{seed:41+m,map:m,players:(m%2?[0,1,2,3]:[0,1]).map(i=>({f:[0,7,2,3,5,1][(m+i)%6],ai:i>0,lv:1+m%2,start:m===4?[0,1,2,3,4,5,6][i]:m%2?i:i*2}))});
if(M.length>1){go('한편',{seed:77,map:0,players:[0,1,2,3].map(i=>({f:[7,1,2,3][i],ai:i>0,lv:1,team:i>>1,start:i}))});for(const i of[0,3,5])go('원정'+i,stageOpt(0,i,1,[],77+i));}
process.exit(bad?1:0);
