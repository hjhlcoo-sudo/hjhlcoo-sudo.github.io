// 멀티대전(넷까지): 모든 기기가 같은 씨앗으로 같은 셈을 하고, 명령만 주고받는다(차례 맞추기). 화면은 없다
// 한 차례는 네 걸음(0.2초). 내 명령은 D 차례 뒤에 모든 기기에서 똑같이 실행된다. 남의 그 차례 명령이 오기 전에는 멈춰 기다린다
import{FAC,UNIT,TECH,BLD,PERK}from'./data.js';import{Game}from'./game.js';import{haven,canFall,canHit}from'./fall.js';
export const TT=4,PV=12;
const fin=v=>typeof v==='number'&&isFinite(v),r2=v=>Math.round(v*100)/100;
// 번호 묶음: 차례대로 세운 뒤 앞 번호와의 차이만 적는다
const enc=L=>{let p=0;return L.map(u=>u.id).sort((a,b)=>a-b).map(v=>{const d=v-p;p=v;return d.toString(36);}).join();},dec=s=>{let p=0;return String(s).split(',').slice(0,400).map(v=>p+=parseInt(v,36)||0);};
// 두 판이 같은지 재는 숫자
export function sum(g){let h=2166136261;const a=v=>{h=Math.imul(h^(v|0),16777619);};for(const u of g.u){a(u.id);a(u.x*1e4);a(u.z*1e4);a(u.hp*1e3);}for(const b of g.b){a(b.id);a(b.hp*1e3);a(b.pr*1e4);}for(const p of g.pl){a(p.g*100);a(p.ir*100);a(p.mp*10);}a(g.rs);if(g.ti&&g.ti.on){a(g.ti.x*1e4);a(g.ti.z*1e4);}return h>>>0;}
// 받은 명령을 실행한다. 남이 보낸 것이라 하나하나 확인하고, 제 것이 아닌 부대는 못 움직인다
export function apply(g,o,c){if(!Array.isArray(c))return;if(g.rp)g.rp.C.push(JSON.stringify([g.sc|0,'@',o,c]));const G=Game.prototype,k=c[0],U=s=>{const S=new Set(dec(s));return g.u.filter(u=>u.o===o&&S.has(u.id));},B=i=>g.b.find(b=>b.id===i&&b.o===o&&b.hp>0),xz=fin(c[2])&&fin(c[3]),nd=i=>Number.isInteger(i)&&g.map.NODE[i]||null,f=g.pl[o].f;
if(k==='o'&&xz){const t=c[4],e=typeof t==='string'?nd(+t.slice(1)):t?g.u.find(u=>u.id===t)||g.b.find(b=>b.id===t):null;if(t&&!e&&typeof t==='number')return;G.order.call(g,U(c[1]),c[2],c[3],e,!!c[5]);}
else if(k==='q'&&xz)G.queue.call(g,U(c[1]),c[2],c[3],c[4]?1:0);else if(k==='p'&&xz)G.patrol.call(g,U(c[1]),c[2],c[3]);else if(k==='s')G.stop.call(g,U(c[1]));else if(k==='h')G.hold.call(g,U(c[1]));else if(k==='f')G.fall.call(g,U(c[1]));else if(k==='fc')G.counter.call(g,o);
else if(k==='k'){const u=g.u.find(u=>u.id===c[1]&&u.o===o&&u.hp>0);if(u)G.skill.call(g,u);}
else if(k==='w'&&xz){const b=B(c[1]);if(b)G.pack.call(g,b,c[2],c[3]);}else if(k==='u'){const u=U(c[1])[0];if(u&&u.bk)G.unfold.call(g,u);}
else if(k==='m')G.trade.call(g,o,c[1]);else if(k==='z'&&xz)G.helpMe.call(g,o,c[2],c[3]);else if(k==='g'){if(Object.hasOwn(PERK,c[1]))G.perk.call(g,o,c[1]);}
else if(k==='b'&&xz){if(FAC[f].B.includes(c[1]))G.build.call(g,o,c[1],c[2],c[3],c[4]?U(c[4]).filter(u=>u.k==='worker'):[]);}
else{const b=B(c[1]);if(!b)return;if(k==='t'){if(b.pr>=1&&FAC[f].U.includes(c[2])&&UNIT[c[2]].at===b.k)G.train.call(g,b,c[2]);}else if(k==='e'){if(b.pr>=1&&Object.hasOwn(TECH,c[2])&&TECH[c[2]].at===b.k)G.tech.call(g,b,c[2]);}else if(k==='c'){if(Number.isInteger(c[2]))G.cancel.call(g,b,c[2]);}else if(k==='r'&&xz)G.setRa.call(g,b,c[2],c[3],nd(c[4]));else if(k==='a')G.setAu.call(g,b,c[2]&&FAC[f].U.includes(c[2])&&UNIT[c[2]].at===b.k?c[2]:null);}}
// 화면에서 부른 명령은 바로 하지 않고 보낸다. 셈 안에서 부른 것은 그대로 한다
export function wire(g,net){const G=Game.prototype,W=(n,f)=>{g[n]=function(...a){return g.sim?G[n].apply(g,a):f(...a);};},me=net.me,own=L=>L.filter(u=>u.un&&u.o===me&&u.hp>0),P=c=>{net.pend.push(c);return true;};
W('order',(L,x,z,t,pl)=>{L=own(L);if(L.length)P(['o',enc(L),r2(x),r2(z),!t?0:t.am!==undefined&&t.o===undefined?'n'+g.map.NODE.indexOf(t):t.id||0,pl?1:0]);});
W('queue',(L,x,z,am)=>{L=own(L);if(L.length)P(['q',enc(L),r2(x),r2(z),am?1:0]);});W('patrol',(L,x,z)=>{L=own(L);if(L.length)P(['p',enc(L),r2(x),r2(z)]);});W('stop',L=>{L=own(L);if(L.length)P(['s',enc(L)]);});W('hold',L=>{L=own(L);if(L.length)P(['h',enc(L)]);});W('fall',L=>{L=own(L);if(!L.length||!haven(g,me,L[0]))return 0;P(['f',enc(L)]);return canFall(g,me)?2:1;});W('counter',()=>canHit(g,me)?(P(['fc']),{}):null);
W('skill',u=>!(u.sk>0)&&!!g.near(u.x,u.z,27,q=>g.foe(q.o,me))&&P(['k',u.id]));W('train',(b,k)=>!g.whyU(b.o,k,b)&&P(['t',b.id,k]));W('tech',(b,k)=>!g.whyT(b.o,k)&&P(['e',b.id,k]));W('cancel',(b,i)=>P(['c',b.id,i]));
W('build',(o,k,x,z,w)=>g.whyB(o,k)||!g.canB(k,...g.snap(k,x,z),o)?null:P(['b',k,r2(x),r2(z),w&&w.length?enc(w):0]));W('helpMe',(o,x,z)=>P(['z',0,r2(x),r2(z)]));W('perk',(o,k)=>P(['g',k]));W('trade',(o,k)=>P(['m',k]));W('pack',(b,x,z)=>g.whyPack(b)?null:P(['w',b.id,r2(x),r2(z)]));W('unfold',u=>u.o===me&&P(['u',enc([u])]));W('setRa',(b,x,z,n)=>P(['r',b.id,r2(x),r2(z),n?g.map.NODE.indexOf(n):-1]));W('setAu',(b,k)=>P(['a',b.id,k||0]));
g.step=dt=>{g.sim=1;try{G.step.call(g,dt);}finally{g.sim=0;}};}
export function unwire(g){for(const n of['order','queue','patrol','stop','hold','fall','counter','skill','train','tech','cancel','build','perk','trade','helpMe','pack','unfold','setRa','setAu','step'])delete g[n];}
// 차례 맞추기. send(m)으로 내보내고 recv(m,자리)로 받는다. 빠지거나 겹쳐 와도 되게, 아직 모두가 확인하지 않은 차례를 늘 함께 보낸다
// seats: 자리마다 사람이면 1, 컴퓨터면 0. 넷까지.
// 누가 빠지면(off): 남은 사람들이 저마다 "그 사람 명령을 어디까지 받았나(a)"를 견줘 가장 멀리 받은 차례(ct)까지만 똑같이 실행하고, 그다음 차례에 컴퓨터가 이어받는다. 덜 받은 사람에게는 받은 사람이 대신 보내 준다(rl)
export class Net{constructor(id,me,D,send,seats=[1,1]){this.id=id;this.me=me;this.D=D;this.send=send;this.n=seats.length;this.pend=[];this.out=new Map();this.tk=0;this.last=0;this.c=0;this.H=new Map();this.bad=0;this.quit=0;this.kick=0;this.P=[];this.cb=null;const now=Date.now();
seats.forEach((h,j)=>{if(!h||j===me)return;const I=new Map();for(let i=0;i<D;i++)I.set(i,[]);this.P[j]={in:I,got:D-1,ack:D-1,heard:now,pc:-1,a:[],d:0,off:0,ct:-1,done:0,left:0};});for(let i=0;i<D;i++)this.out.set(i,[]);}
// 아직 함께 있는 사람들의 자리
live(){const L=[];this.P.forEach((p,j)=>{if(p&&!p.off)L.push(j);});return L;}
// 밀린 차례 수
get lag(){let m=1e9;for(const j of this.live())m=Math.min(m,this.P[j].got);return m===1e9?0:m-(this.tk/TT|0);}
// 소식이 끊겨서 판을 막고 있는 사람: 명령이 안 왔거나, 빠진 사람을 어디까지 받았는지 아직 답하지 않았다
late(){const T=this.tk/TT|0,q=this.P.findIndex(p=>p&&p.off&&p.ct<0);return this.live().filter(j=>{const p=this.P[j];return Date.now()-p.heard>4e3&&(p.got<T||q>=0&&!(p.d>>q&1));});}
// j를 빼고 이어 간다
drop(j){const p=this.P[j];if(!p||p.off)return;p.off=1;this.cut();this.flush();}
cut(){this.P.forEach((p,j)=>{if(!p.off||p.ct>=0)return;const L=this.live();if(L.every(k=>this.P[k].d>>j&1))p.ct=Math.max(p.got,...L.map(k=>this.ga(k,j)));});}
ga(k,j){const v=this.P[k].a[j];return Number.isInteger(v)?v:-1;}
// 한 걸음 나아가도 되면 true
go(g){if(this.tk%TT===0){const T=this.tk/TT,past=p=>p.off&&p.ct>=0&&T>p.ct;for(const p of this.P)if(p&&!p.done&&!past(p)&&!p.in.has(T)){this.beat();return false;}
for(let i=0;i<this.n;i++){const p=this.P[i];let L=null;if(i===this.me)L=this.out.get(T);else if(p&&!p.done){if(past(p)){p.done=1;g.sim=1;try{takeover(g,i);}finally{g.sim=0;}this.cb&&this.cb(i);}else L=p.in.get(T);}
for(const c of L||[]){g.sim=1;try{apply(g,i,c);}catch(e){console.warn(e);}finally{g.sim=0;}}if(p)p.in.delete(T-40);}
if(T%20===0){this.h=[T,sum(g)];this.H.set(T,this.h[1]);this.H.delete(T-400);for(const j of this.live())this.chk(this.P[j]);}
const q=[];let n=0;while(this.pend.length){const l=JSON.stringify(this.pend[0]).length;if(n&&n+l>1500)break;n+=l;q.push(this.pend.shift());}this.out.set(T+this.D,q);this.mine=T;this.flush();}this.tk++;return true;}
flush(){const L=this.live(),ak=L.length?Math.min(...L.map(j=>this.P[j].ack)):(this.mine??0)+this.D,q=[];let n=0,i=ak+1;for(;this.out.has(i);i++){const c=this.out.get(i),l=JSON.stringify(c).length+1;if(q.length&&n+l>2600)break;n+=l;q.push(c);}for(const k of this.out.keys())if(k<=ak&&k<(this.mine??0))this.out.delete(k);
const a=[],ct={},rl={};let d=0;for(let j=0;j<this.n;j++){const p=this.P[j];a[j]=p?p.got:-1;if(!p||!p.off)continue;d|=1<<j;if(p.ct>=0)ct[j]=p.ct;const lo=Math.min(p.got,...L.filter(k=>this.P[k].d>>j&1).map(k=>this.ga(k,j)));if(lo<p.got){const r=[];let k=lo+1,w=0;for(;k<=p.got&&p.in.has(k);k++){const l=JSON.stringify(p.in.get(k)).length+1;if(r.length&&w+l>900)break;w+=l;r.push(p.in.get(k));}rl[j]=[lo+1,r];}}
this.last=Date.now();const m={g:this.id,a,f:ak+1,q,h:this.h||0,c:this.c++,x:this.quit};if(d){m.d=d;m.ct=ct;m.rl=rl;}this.send(m);}
// 기다리는 동안에도 가끔 다시 보낸다
beat(){if(Date.now()-this.last>250)this.flush();}
recv(m,j){const p=this.P[j];if(!m||m.g!==this.id||!p||p.off||m.c===p.pc)return;p.pc=m.c;p.heard=Date.now();if(m.x)p.left=1;const take=(q,f,L)=>{if(Array.isArray(L)&&Number.isInteger(f))L.slice(0,60).forEach((c,i)=>{if(f+i===q.got+1&&Array.isArray(c)){q.got++;q.in.set(q.got,c.slice(0,80));}});};
if(Array.isArray(m.a)){p.a=m.a;const k=m.a[this.me];if(Number.isInteger(k)&&k>p.ack&&this.out.has(k))p.ack=k;}take(p,m.f,m.q);if(Array.isArray(m.h))p.h=m.h;this.chk(p);
if(Number.isInteger(m.d)){p.d=m.d;if(m.d>>this.me&1){this.kick=1;return;}this.P.forEach((q,k)=>{if(k===j||!(m.d>>k&1))return;if(!q.off)this.drop(k);const c=m.ct&&m.ct[k],r=m.rl&&m.rl[k];if(q.ct<0&&Number.isInteger(c)&&c>=q.got)q.ct=c;if(Array.isArray(r))take(q,r[0],r[1]);});}this.cut();}
chk(p){const h=p.h;if(h&&this.H.has(h[0])&&this.H.get(h[0])!==h[1])this.bad=1;}}
// 빠진 사람의 나라를 컴퓨터가 잇는다. 모든 기기에서 같은 차례에 부른다
export function takeover(g,i){if(g.rp)g.rp.C.push(JSON.stringify([g.sc|0,'T',i]));const p=g.pl[i];p.ai=1;p.lv=1;p.brain={t:.5,wave:0,at:0,mode:0};if(p.pick)Game.prototype.perk.call(g,i,p.pick[0]);}
// 이어 주는 길 둘: 해보기 페이지의 방(room), 그리고 같은 브라우저의 다른 창(BroadcastChannel). 둘 다 "내 상태"를 내보내고 남의 상태를 받는다
export async function link(cb){let r=null;try{if(window.claude&&claude.use)r=await Promise.race([claude.use('room'),new Promise(y=>setTimeout(()=>y(null),9e3))]);}catch(e){}
if(r){let dead=0;const err=e=>{dead=1;cb(e&&e.code);},off=r.onPeers(()=>cb(),err);return{kind:'room',set:p=>r.presence(p).catch(e=>{if(e&&e.code!=='upstream_error')console.warn(e.code,e.message);}),on:()=>!dead&&r.connected(),peers:()=>r.peers().filter(p=>p.kind==='viewer').map(p=>({id:p.peer,me:p.sameTab,p:p.presence||{}})),off};}
if(typeof BroadcastChannel==='undefined')return null;const id=Math.random().toString(36).slice(2,10),ch=new BroadcastChannel('samhan'),M=new Map(),st={};let my={};const out=()=>ch.postMessage({id,p:my});ch.onmessage=e=>{const d=e.data;if(!d||!d.id)return;if(d.bye)M.delete(d.id);else{if(!M.has(d.id))setTimeout(out,0);M.set(d.id,{p:d.p||{},t:Date.now()});}cb();};const iv=setInterval(()=>{out();let n=0;for(const[k,v]of M)if(Date.now()-v.t>9e3){M.delete(k);n=1;}if(n)cb();},1000);addEventListener('pagehide',()=>ch.postMessage({id,bye:1}));out();
return{kind:'tab',set:async p=>{for(const k in p)p[k]===null?delete my[k]:my[k]=p[k];out();},on:()=>true,peers:()=>[{id,me:true,p:my},...[...M].map(([k,v])=>({id:k,me:false,p:v.p}))],off:()=>{clearInterval(iv);ch.postMessage({id,bye:1});ch.close();}};}
