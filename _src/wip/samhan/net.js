// 멀티대전: 두 기기가 같은 씨앗으로 같은 셈을 하고, 명령만 주고받는다(차례 맞추기). 화면은 없다
// 한 차례는 네 걸음(0.2초). 내 명령은 D 차례 뒤에 두 기기에서 똑같이 실행된다. 상대의 그 차례 명령이 오기 전에는 멈춰 기다린다
import{FAC,UNIT,TECH,BLD,PERK}from'./data.js';import{Game}from'./game.js';
export const TT=4,PV=1;
const fin=v=>typeof v==='number'&&isFinite(v),r2=v=>Math.round(v*100)/100;
// 번호 묶음: 차례대로 세운 뒤 앞 번호와의 차이만 적는다
const enc=L=>{let p=0;return L.map(u=>u.id).sort((a,b)=>a-b).map(v=>{const d=v-p;p=v;return d.toString(36);}).join();},dec=s=>{let p=0;return String(s).split(',').slice(0,400).map(v=>p+=parseInt(v,36)||0);};
// 두 판이 같은지 재는 숫자
export function sum(g){let h=2166136261;const a=v=>{h=Math.imul(h^(v|0),16777619);};for(const u of g.u){a(u.id);a(u.x*1e4);a(u.z*1e4);a(u.hp*1e3);}for(const b of g.b){a(b.id);a(b.hp*1e3);a(b.pr*1e4);}for(const p of g.pl){a(p.g*100);a(p.ir*100);a(p.mp*10);}a(g.rs);return h>>>0;}
// 받은 명령을 실행한다. 남이 보낸 것이라 하나하나 확인하고, 제 것이 아닌 부대는 못 움직인다
export function apply(g,o,c){if(!Array.isArray(c))return;const G=Game.prototype,k=c[0],U=s=>{const S=new Set(dec(s));return g.u.filter(u=>u.o===o&&S.has(u.id));},B=i=>g.b.find(b=>b.id===i&&b.o===o&&b.hp>0),xz=fin(c[2])&&fin(c[3]),nd=i=>Number.isInteger(i)&&g.map.NODE[i]||null,f=g.pl[o].f;
if(k==='o'&&xz){const t=c[4],e=typeof t==='string'?nd(+t.slice(1)):t?g.u.find(u=>u.id===t)||g.b.find(b=>b.id===t):null;if(t&&!e&&typeof t==='number')return;G.order.call(g,U(c[1]),c[2],c[3],e,!!c[5]);}
else if(k==='q'&&xz)G.queue.call(g,U(c[1]),c[2],c[3],c[4]?1:0);else if(k==='p'&&xz)G.patrol.call(g,U(c[1]),c[2],c[3]);else if(k==='s')G.stop.call(g,U(c[1]));else if(k==='h')G.hold.call(g,U(c[1]));
else if(k==='k'){const u=g.u.find(u=>u.id===c[1]&&u.o===o&&u.hp>0);if(u)G.skill.call(g,u);}
else if(k==='w'&&xz){const b=B(c[1]);if(b)G.pack.call(g,b,c[2],c[3]);}else if(k==='u'){const u=U(c[1])[0];if(u&&u.bk)G.unfold.call(g,u);}
else if(k==='g'){if(Object.hasOwn(PERK,c[1]))G.perk.call(g,o,c[1]);}
else if(k==='b'&&xz){if(FAC[f].B.includes(c[1]))G.build.call(g,o,c[1],c[2],c[3],c[4]?U(c[4]).filter(u=>u.k==='worker'):[]);}
else{const b=B(c[1]);if(!b)return;if(k==='t'){if(b.pr>=1&&FAC[f].U.includes(c[2])&&UNIT[c[2]].at===b.k)G.train.call(g,b,c[2]);}else if(k==='e'){if(b.pr>=1&&Object.hasOwn(TECH,c[2])&&TECH[c[2]].at===b.k)G.tech.call(g,b,c[2]);}else if(k==='c'){if(Number.isInteger(c[2]))G.cancel.call(g,b,c[2]);}else if(k==='r'&&xz)G.setRa.call(g,b,c[2],c[3],nd(c[4]));else if(k==='a')G.setAu.call(g,b,c[2]&&FAC[f].U.includes(c[2])&&UNIT[c[2]].at===b.k?c[2]:null);}}
// 화면에서 부른 명령은 바로 하지 않고 보낸다. 셈 안에서 부른 것은 그대로 한다
export function wire(g,net){const G=Game.prototype,W=(n,f)=>{g[n]=function(...a){return g.sim?G[n].apply(g,a):f(...a);};},me=net.me,own=L=>L.filter(u=>u.un&&u.o===me&&u.hp>0),P=c=>{net.pend.push(c);return true;};
W('order',(L,x,z,t,pl)=>{L=own(L);if(L.length)P(['o',enc(L),r2(x),r2(z),!t?0:t.am!==undefined&&t.o===undefined?'n'+g.map.NODE.indexOf(t):t.id||0,pl?1:0]);});
W('queue',(L,x,z,am)=>{L=own(L);if(L.length)P(['q',enc(L),r2(x),r2(z),am?1:0]);});W('patrol',(L,x,z)=>{L=own(L);if(L.length)P(['p',enc(L),r2(x),r2(z)]);});W('stop',L=>{L=own(L);if(L.length)P(['s',enc(L)]);});W('hold',L=>{L=own(L);if(L.length)P(['h',enc(L)]);});
W('skill',u=>!(u.sk>0)&&!!g.near(u.x,u.z,27,q=>q.o!==me)&&P(['k',u.id]));W('train',(b,k)=>!g.whyU(b.o,k,b)&&P(['t',b.id,k]));W('tech',(b,k)=>!g.whyT(b.o,k)&&P(['e',b.id,k]));W('cancel',(b,i)=>P(['c',b.id,i]));
W('build',(o,k,x,z,w)=>g.whyB(o,k)||!g.canB(k,...g.snap(k,x,z),o)?null:P(['b',k,r2(x),r2(z),w&&w.length?enc(w):0]));W('perk',(o,k)=>P(['g',k]));W('pack',(b,x,z)=>g.whyPack(b)?null:P(['w',b.id,r2(x),r2(z)]));W('unfold',u=>u.o===me&&P(['u',enc([u])]));W('setRa',(b,x,z,n)=>P(['r',b.id,r2(x),r2(z),n?g.map.NODE.indexOf(n):-1]));W('setAu',(b,k)=>P(['a',b.id,k||0]));
g.step=dt=>{g.sim=1;try{G.step.call(g,dt);}finally{g.sim=0;}};}
export function unwire(g){for(const n of['order','queue','patrol','stop','hold','skill','train','tech','cancel','build','perk','pack','unfold','setRa','setAu','step'])delete g[n];}
// 차례 맞추기. send(m)으로 내보내고 recv(m)으로 받는다. 빠지거나 겹쳐 와도 되게, 아직 확인받지 못한 차례를 늘 함께 보낸다
export class Net{constructor(id,me,D,send){this.id=id;this.me=me;this.D=D;this.send=send;this.pend=[];this.out=new Map();this.in=new Map();this.got=D-1;this.ack=D-1;this.tk=0;this.stall=0;this.last=0;this.c=0;this.H=new Map();this.bad=0;this.quit=0;this.heard=Date.now();for(let i=0;i<D;i++){this.out.set(i,[]);this.in.set(i,[]);}}
// 한 걸음 나아가도 되면 true
go(g){if(this.tk%TT===0){const T=this.tk/TT;if(!this.in.has(T)){this.beat();return false;}for(let i=0;i<2;i++)for(const c of(i===this.me?this.out:this.in).get(T)||[]){g.sim=1;try{apply(g,i,c);}catch(e){console.warn(e);}finally{g.sim=0;}}
if(T%20===0){this.h=[T,sum(g)];this.H.set(T,this.h[1]);this.H.delete(T-400);this.chk();}
this.in.delete(T);const q=[];let n=0;while(this.pend.length){const l=JSON.stringify(this.pend[0]).length;if(n&&n+l>1500)break;n+=l;q.push(this.pend.shift());}this.out.set(T+this.D,q);this.mine=T;this.flush();}this.tk++;return true;}
flush(){const q=[];let n=0,i=this.ack+1;for(;this.out.has(i);i++){const c=this.out.get(i),l=JSON.stringify(c).length+1;if(q.length&&n+l>3000)break;n+=l;q.push(c);}for(const k of this.out.keys())if(k<=this.ack&&k<(this.mine??0))this.out.delete(k);this.last=Date.now();this.send({g:this.id,a:this.got,f:this.ack+1,q,h:this.h||0,c:this.c++,x:this.quit});}
// 기다리는 동안에도 가끔 다시 보낸다
beat(){if(Date.now()-this.last>250)this.flush();}
recv(m){if(!m||m.g!==this.id)return;if(m.c===this.pc)return;this.pc=m.c;this.heard=Date.now();if(m.x)this.left=1;if(Number.isInteger(m.a)&&m.a>this.ack&&this.out.has(m.a))this.ack=m.a;if(Array.isArray(m.q)&&Number.isInteger(m.f))m.q.slice(0,60).forEach((c,i)=>{if(m.f+i===this.got+1&&Array.isArray(c)){this.got++;this.in.set(this.got,c.slice(0,80));}});if(Array.isArray(m.h))this.ph=m.h;this.chk();}
chk(){const p=this.ph;if(p&&this.H.has(p[0])&&this.H.get(p[0])!==p[1])this.bad=1;}}
// 이어 주는 길 둘: 해보기 페이지의 방(room), 그리고 같은 브라우저의 다른 창(BroadcastChannel). 둘 다 "내 상태"를 내보내고 남의 상태를 받는다
export async function link(cb){let r=null;try{if(window.claude&&claude.use)r=await Promise.race([claude.use('room'),new Promise(y=>setTimeout(()=>y(null),9e3))]);}catch(e){}
if(r){let dead=0;const err=e=>{dead=1;cb(e&&e.code);},off=r.onPeers(()=>cb(),err);return{kind:'room',set:p=>r.presence(p).catch(e=>{if(e&&e.code!=='upstream_error')console.warn(e.code,e.message);}),on:()=>!dead&&r.connected(),peers:()=>r.peers().filter(p=>p.kind==='viewer').map(p=>({id:p.peer,me:p.sameTab,p:p.presence||{}})),off};}
if(typeof BroadcastChannel==='undefined')return null;const id=Math.random().toString(36).slice(2,10),ch=new BroadcastChannel('samhan'),M=new Map(),st={};let my={};const out=()=>ch.postMessage({id,p:my});ch.onmessage=e=>{const d=e.data;if(!d||!d.id)return;if(d.bye)M.delete(d.id);else{if(!M.has(d.id))setTimeout(out,0);M.set(d.id,{p:d.p||{},t:Date.now()});}cb();};const iv=setInterval(()=>{out();let n=0;for(const[k,v]of M)if(Date.now()-v.t>9e3){M.delete(k);n=1;}if(n)cb();},1000);addEventListener('pagehide',()=>ch.postMessage({id,bye:1}));out();
return{kind:'tab',set:async p=>{for(const k in p)p[k]===null?delete my[k]:my[k]=p[k];out();},on:()=>true,peers:()=>[{id,me:true,p:my},...[...M].map(([k,v])=>({id:k,me:false,p:v.p}))],off:()=>{clearInterval(iv);ch.postMessage({id,bye:1});ch.close();}};}
