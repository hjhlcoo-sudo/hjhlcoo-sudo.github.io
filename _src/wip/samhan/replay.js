// 다시 보기: 판을 통째로 적지 않고 씨앗과 내린 명령만 적어 두었다가, 같은 셈을 다시 돌려 보여 준다
// 앞쪽(Rec, log, tick, seen, marks, play)은 화면이 없어 node로도 시험한다(simreplay.mjs). 뒤쪽 replay()는 보는 화면
import{Game,uidGet,uidSet,dist}from'./game.js';import{FAC,UNIT,MAPS}from'./data.js';import{apply,takeover,sum}from'./net.js';
// 셈이 바뀌면 옛 기록은 다른 판이 되어 버린다. 묶을 때 셈 파일들로 만든 번호를 넣는다(build.py)
export const VER=typeof SIMV==='undefined'?'0':SIMV;
const id=v=>v&&typeof v==='object'?Array.isArray(v)?v.map(u=>u.id):v.am!==undefined&&v.o===undefined?{n:v.id}:{e:v.id}:v===undefined?null:v;
// 사람이 내리는 명령을 적는 판. 셈 안에서 저절로 부르는 것과, 명령이 다시 부르는 명령은 적지 않는다
export class Rec extends Game{
constructor(o){super(o);}
step(dt){this.rq=1;try{super.step(dt);}finally{this.rq=0;}}
// 할 일을 마친 상, 되돌아갔을 때의 구원병, 이어 하기(길 셈을 비움)도 셈을 바꾸므로 명령처럼 적는다
bonus(o,a){this.pl[o].g+=a;}
helpers(o){const h=this.b.find(b=>b.o===o&&b.k==='hall')||this.b.find(b=>b.o===o);if(h){const n=Math.sqrt(h.x*h.x+h.z*h.z)||1;['spear','spear','spear','spear','bow','bow','bow'].forEach((k,i)=>this.addU(k,o,h.x-h.x/n*9+(i%3)*2.5,h.z-h.z/n*9+(i/3|0)*2.5));}this.pl[o].g+=300;this.pl[o].ir+=150;}
again(){this.FF=new Map();this.hash=new Map();}}
const CMD=['order','queue','patrol','stop','hold','fall','counter','skill','train','tech','cancel','build','perk','trade','helpMe','pack','unfold','setRa','setAu','bonus','helpers','again'];
for(const n of CMD){const f=Rec.prototype[n];Object.defineProperty(Rec.prototype,n,{writable:true,configurable:true,value:function(...a){if(this.rq)return f.apply(this,a);if(this.rp)this.rp.C.push(JSON.stringify([this.sc|0,n,...a.map(id)]));this.rq=1;try{return f.apply(this,a);}finally{this.rq=0;}}});}// (저장할 때 for-in에 안 걸리게 감춰 둔다)
// 새 기록. o는 판을 여는 값 그대로, u0은 판을 만들기 바로 전의 번호표
export const log=(o,u0,me)=>({v:VER,o:structuredClone(o),u0,me,C:[],H:[],S:[],K:[]});
// 한 걸음 나아간 뒤: 30초마다 셈을 견줄 숫자, 10초마다 나라들의 병력
export const might=g=>g.pl.filter(p=>!p.neu).map(p=>{let n=0;for(const u of g.u)if(u.o===p.i&&u.k!=='worker'&&u.k!=='yurt')n+=UNIT[u.k].p;return n;});
export function tick(g){const r=g.rp;if(!r)return;if(g.sc%600===0)r.H.push(sum(g));if(g.sc%200===0)r.S.push(might(g));r.n=g.sc;}
// 쓰러진 자리를 4초 묶음으로 모은다(가까운 것끼리 한 덩어리). 다시 볼 때 화면이 미리 그리로 간다
export function seen(g,[k,a]){const r=g.rp;if(!r||k!=='die'||a.k==='worker'&&g.pl[a.o].dead)return;const i=g.t/4|0;while(r.K.length<=i)r.K.push(0);const L=r.K[i]||(r.K[i]=[]),w=a.un?1:4,q=L.find(q=>Math.abs(q[1]-a.x)+Math.abs(q[2]-a.z)<26);if(q){q[1]+=(a.x-q[1])*w/(q[0]+w);q[2]+=(a.z-q[2])*w/(q[0]+w);q[0]+=w;}else if(L.length<6)L.push([w,a.x,a.z]);}
const top=L=>L?L.reduce((a,q)=>q[0]>a[0]?q:a,[0,0,0]):[0,0,0];
// 큰 싸움이 시작하는 때(초). 많이 쓰러진 곳부터 여덟까지 고르고 25초 안의 것은 하나로 친다
export function marks(r){const W=r.K.map((L,i)=>[i,top(L)[0]+top(r.K[i+1])[0]+top(r.K[i+2])[0]]).filter(q=>q[1]>5).sort((a,b)=>b[1]-a[1]),M=[];for(const q of W){if(M.length>7)break;if(M.every(m=>Math.abs(m[0]-q[0])>6))M.push(q);}return M.sort((a,b)=>a[0]-b[0]).map(q=>q[0]*4);}
// 적어 둔 명령으로 판을 다시 돌린다. 달라지면 bad
export class Play{constructor(r){this.r=r;this.C=r.C.map(s=>JSON.parse(s));this.F=[];this.first();}
first(){uidSet(this.r.u0);this.g=new Game(structuredClone(this.r.o));this.i=0;this.bad=0;this.uid=uidGet();}
get end(){return this.bad||!!this.g.over||(this.g.sc|0)>=this.r.n;}
at(v){const g=this.g;if(Array.isArray(v))return v.map(i=>this.M.get(i)).filter(Boolean);if(v&&v.n!==undefined)return g.map.NODE.find(n=>n.id===v.n);if(v&&v.e!==undefined)return this.M.get(v.e)||g.b.find(b=>b.id===v.e);return v===null?undefined:v;}
step(){if(this.end)return false;const g=this.g,s=g.sc|0;uidSet(this.uid);let c;while((c=this.C[this.i])&&c[0]<=s){this.i++;const n=c[1];if(n==='@')apply(g,c[2],c[3]);else if(n==='T')takeover(g,c[2]);else if(CMD.includes(n)){this.M=new Map(g.u.map(u=>[u.id,u]));Rec.prototype[n].apply(this.g,c.slice(2).map(v=>this.at(v)));}}
for(const u of g.u){u.px=u.x;u.pz=u.z;}g.step(.05);this.uid=uidGet();if(g.sc%600===0&&this.r.H[g.sc/600-1]!==sum(g))this.bad=1;if(g.sc%1200===0&&!this.F.some(f=>f.s===g.sc))this.key();return true;}
// 되감기용 자리: 1분마다 판을 통째로 떠 둔다. 길 셈은 크지만 안 바뀐 것은 앞의 것과 나눠 쓴다. 넘치면 하나 걸러 버린다
key(){const g=this.g,G={},P=this.F[this.F.length-1];for(const k in g)if(k!=='FF'&&k!=='ev')G[k]=g[k];const W=new Map();for(const[k,q]of g.FF){const o=P&&P.W.get(k);W.set(k,o&&o.v===q.v&&o.R===q.R?o:{F:q.F.slice(),v:q.v,R:q.R});}this.F.push({s:g.sc,G:structuredClone(G),W,i:this.i,uid:this.uid});while(this.F.length>2&&this.size()>5e7){let j=1,m=1e9;for(let q=1;q<this.F.length-1;q++){const w=this.F[q+1].s-this.F[q-1].s;if(w<m){m=w;j=q;}}this.F.splice(j,1);}}
size(){const S=new Set();let n=0;for(const f of this.F){n+=6e5;for(const q of f.W.values())if(!S.has(q)){S.add(q);n+=q.F.byteLength;}}return n;}
// 그 걸음 앞에서 가장 가까운 자리로
back(s){const f=this.F.filter(f=>f.s<=s).pop();if(!f){this.first();return;}this.g=Object.assign(Object.create(Game.prototype),structuredClone(f.G),{ev:[],FF:new Map([...f.W].map(([k,q])=>[k,{F:q.F.slice(),v:q.v,R:q.R}]))});this.i=f.i;this.uid=f.uid;this.bad=0;uidSet(this.uid);}}
// 보는 화면. o: {V 그림, el, th 작은 그림, sfx, say, music, DB 저장 칸, back(어디서 왔는지) 닫은 뒤}
const cl=(v,a,b)=>v<a?a:v>b?b:v,ms=t=>(t/60|0)+':'+String(t%60|0).padStart(2,'0'),SP=[1,2,4,8];
export function replay(o){const{V,el,th,sfx}=o,$=i=>document.getElementById(i);let P=null,gv=null,from=null,sp=2,run=1,auto=1,acc=0,to=-1,M=[],K={},ut=0,st={},hold=0,at=null,said=0,lastMs=0,lim={};
const ui=$('rv'),cv=$('g'),bar=$('rvb'),bc=bar.getContext('2d'),T=()=>P.g.t,end=()=>P.r.n*.05;
// 안개 없이 모두 보이게: 판은 그대로 두고 그림에게만 다 보이는 것처럼 건넨다(안개를 지우면 셈이 달라진다)
const see=()=>{const g=P.g;gv=Object.create(g);Object.defineProperty(gv,'fog',{value:new Uint8Array(g.fog.length).fill(2)});gv.seen=()=>true;if(V.sc)V.clean();const c={...V.c};V.start(gv,P.r.me);V.ff.fill(1);V.look(c.x,c.z,1);V.c.d=V.sm.d=c.d;};
function open(r,f){try{P=new Play(r);}catch(e){console.warn(e);P=null;return false;}from=f;run=1;auto=1;acc=0;to=-1;said=0;at=null;sp=2;M=marks(r);const h=P.g.b.find(b=>b.o===r.me)||P.g.b[0]||{x:0,z:0};V.c.d=78;V.c.x=h.x;V.c.z=h.z;see();ui.hidden=false;document.body.className='rv';head();btns();draw();o.music('war');sfx('page',.4);return true;}
function close(){if(!P)return;P=null;gv=null;ui.hidden=true;PT.clear();const f=from;from=null;o.back(f);}
// 위쪽: 나라마다 부대와 백성 수
function head(){const p=$('rvn');p.innerHTML='';P.g.pl.forEach(q=>{if(q.neu)return;const d=el(p,'div',q.i===P.r.me?'me':'');d.dataset.i=q.i;d.style.setProperty('--c',FAC[q.f].c);const m=el(d,'img');m.src=th('sp'+q.f,q.f)||th('spear',q.f);m.alt='';el(d,'b','',FAC[q.f].n);el(d,'span');});}
function nums(){const g=P.g,A={},W={};for(const u of g.u){if(u.k==='worker')W[u.o]=(W[u.o]||0)+1;else A[u.o]=(A[u.o]||0)+1;}for(const d of $('rvn').children){const i=+d.dataset.i,q=g.pl[i];d.classList.toggle('no',!!q.dead);d.lastElementChild.textContent=q.dead?'멸망':'부대 '+(A[i]||0)+' 백성 '+(W[i]||0);}$('rvt').textContent=ms(T())+' / '+ms(end());}
function btns(){const L=[['rvp',run?'멈춤':P.end?'처음부터':'재생'],['rvs',SP[sp]+'배속'],['rvj','다음 싸움'],['rva',auto?'따라 보기 켬':'따라 보기 끔']];for(const[i,t]of L)if($(i).textContent!==t)$(i).textContent=t;$('rva').classList.toggle('on',!!auto);$('rvj').disabled=!M.some(m=>m-6>T()+1);}
// 시간 줄: 나라마다 병력의 오르내림, 큰 싸움 자리, 지금 자리
function draw(){const w=bar.clientWidth*2|0,h=bar.clientHeight*2|0;if(!w)return;if(bar.width!==w||bar.height!==h){bar.width=w;bar.height=h;}const S=P.r.S,E=end()||1,X=t=>8+(w-16)*cl(t/E,0,1),mx=Math.max(8,...S.flat());bc.clearRect(0,0,w,h);bc.fillStyle='#ffe2a01c';bc.fillRect(8,0,X(T())-8,h);
for(const m of M){const x=X(m+4);bc.fillStyle='#ff8a5a40';bc.fillRect(x-7,0,14,h);bc.fillStyle='#ff9a68';bc.beginPath();bc.moveTo(x-7,0);bc.lineTo(x+7,0);bc.lineTo(x,11);bc.fill();}
P.g.pl.forEach((q,i)=>{if(q.neu)return;bc.beginPath();bc.moveTo(X(0),h-6);S.forEach((s,k)=>bc.lineTo(X((k+1)*10),h-6-(h-26)*(s[i]||0)/mx));bc.lineJoin='round';bc.strokeStyle='#0009';bc.lineWidth=i===P.r.me?9:6;bc.stroke();bc.strokeStyle=FAC[q.f].c;bc.lineWidth=i===P.r.me?5:3;bc.stroke();});
bc.fillStyle='#fff';bc.fillRect(X(T())-2,0,4,h);if(to>=0){bc.fillStyle='#ffd98a';bc.fillRect(X(to*.05)-2,0,4,h);}}
// 원하는 때로 간다. 앞은 빨리 셈하고, 뒤는 떠 둔 자리에서 다시 셈한다
function seek(t){const s=cl(Math.round(t*20),0,P.r.n);if(s<(P.g.sc|0))P.back(s);to=s;acc=0;$('rvw').hidden=false;}
function jump(){const m=M.find(m=>m-6>T()+1);if(m===undefined)return;auto=1;at=null;run=1;seek(m-6);btns();}
// 따라 보기: 앞으로 8초 안에 가장 크게 붙을 자리를 미리 안다. 조용하면 내 군대나 본진
function follow(dt){const i=T()/4|0;hold-=dt;let b=null;for(let k=i;k<i+3;k++){const q=top(P.r.K[k]);if(q[0]>1&&(!b||q[0]>b[0]*1.5))b=q;}if(hold<=0||!at){const g=P.g;if(b){if(!at||Math.abs(at.x-b[1])+Math.abs(at.z-b[2])>7){at={x:b[1],z:b[2]};hold=2.2;}}else{const A=g.u.filter(u=>u.o===P.r.me&&u.k!=='worker'&&u.k!=='yurt');let c=null,m=0;for(const u of A.slice(0,60)){let n=0;for(const q of A)if(dist(u,q)<16)n++;if(n>m){m=n;c=u;}}c=m>3?c:g.b.find(b=>b.o===P.r.me)||c||g.b[0];if(c&&(!at||Math.abs(at.x-c.x)+Math.abs(at.z-c.z)>9))at={x:c.x,z:c.z};hold=3;}}
if(at){const far=Math.abs(at.x-V.c.x)+Math.abs(at.z+3-V.c.z)>95,k=far?1:1-Math.exp(-2.4*dt);V.look(V.c.x+(at.x-V.c.x)*k,V.c.z+(at.z+3-V.c.z)*k,far);}}
const near=a=>Math.abs(a.x-V.sm.x)<30&&Math.abs(a.z-V.sm.z)<30,ok=(k,m)=>{const t=performance.now();if(t-(lim[k]||0)<m)return false;lim[k]=t;return true;};
function events(){const g=P.g,E=g.ev;g.ev=[];for(const e of E){V.event(e);const[k,a,b]=e;if(k==='hit'&&near(a)&&ok('h',110))sfx(a.k==='worker'?'tok':'clash',.1+Math.random()*.08,.85+Math.random()*.4);if(k==='shoot'&&near(a)&&ok('a',130))sfx('arrow',.17,.9+Math.random()*.3);if(k==='die'&&!a.un&&near(a))sfx('crash',.5);if(k==='charge'&&near(a)&&ok('c',600))sfx('drum',.35,.8);if(k==='skill'&&near(a)){sfx('horn',.35);o.say(FAC[g.pl[a.o].f].n+' '+UNIT[a.k].n+': '+UNIT[a.k].s);}if(k==='fall')o.say(FAC[a.f].n+' 멸망');if(k==='beacon'&&a.o>=0&&near(a))o.say(FAC[g.pl[a.o].f].n+' 차지: '+a.n);}}
function loop(dt){if(!P)return false;const k=30*dt*(V.c.d/50);if(K.ArrowUp||K.ArrowDown||K.ArrowLeft||K.ArrowRight){auto=0;V.look(V.c.x+((K.ArrowRight|0)-(K.ArrowLeft|0))*k,V.c.z+((K.ArrowDown|0)-(K.ArrowUp|0))*k);}
if(to>=0){const t0=performance.now();while((P.g.sc|0)<to&&!P.end&&performance.now()-t0<45){P.step();P.g.ev.length=0;}if((P.g.sc|0)>=to||P.end){to=-1;$('rvw').hidden=true;see();at=null;hold=0;ut=0;}else $('rvw').textContent='넘기는 중 '+ms(T());}
else if(run){acc=Math.min(acc+dt*SP[sp],.6);const t0=performance.now();while(acc>=.05&&performance.now()-t0<30){acc-=.05;if(!P.step())break;events();}acc=Math.min(acc,.05);if(P.end){run=0;ut=0;btns();if(!said){said=1;if(P.bad)o.say('여기부터는 다르게 흘러가서 더 볼 수 없어요','bad');else o.say('다시 보기가 끝났어요');}}}
if(auto&&run&&to<0)follow(dt*Math.sqrt(SP[sp]));V.frame(dt,run?Math.min(1,acc/.05):1);if((ut-=dt)<0){ut=.15;nums();btns();draw();}return true;}
// 손가락과 마우스: 끌면 둘러보고, 두 손가락이나 바퀴로 당긴다
const PT=new Map();let pd=0;cv.addEventListener('pointerdown',e=>{if(!P)return;e.stopImmediatePropagation();cv.setPointerCapture(e.pointerId);PT.set(e.pointerId,{x:e.clientX,y:e.clientY});const[a,b]=[...PT.values()];if(b)pd=Math.hypot(a.x-b.x,a.y-b.y);},true);
cv.addEventListener('pointermove',e=>{const p=PT.get(e.pointerId);if(!P||!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y,n=PT.size;p.x=e.clientX;p.y=e.clientY;if(n>1){const[a,b]=[...PT.values()],d=Math.hypot(a.x-b.x,a.y-b.y);V.c.d=cl(V.c.d*pd/Math.max(20,d),26,P.g.map.type===4?190:130);pd=d;}if(auto&&Math.abs(dx)+Math.abs(dy)>1&&n<2){auto=0;btns();}const k=V.sm.d*2*Math.tan(V.cam.fov*Math.PI/360)/innerHeight/n;V.look(V.c.x-dx*k,V.c.z-dy*k*1.28);});['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,e=>PT.delete(e.pointerId)));
let bd=0;const bt=e=>{const r=bar.getBoundingClientRect();return cl((e.clientX-r.left-4)/(r.width-8),0,1)*end();};bar.addEventListener('pointerdown',e=>{if(!P)return;bd=1;bar.setPointerCapture(e.pointerId);to=-1;run=0;tipT(bt(e));});bar.addEventListener('pointermove',e=>{if(bd)tipT(bt(e));});bar.addEventListener('pointercancel',()=>{bd=0;$('rvw').hidden=true;});bar.addEventListener('pointerup',e=>{if(!bd||!P)return;bd=0;run=1;said=0;seek(bt(e));btns();});
const tipT=t=>{const w=$('rvw');w.hidden=false;w.textContent=ms(t)+'로 가기';};
const play=()=>{if(P.end){said=0;run=1;seek(0);}else{run=run?0:1;acc=0;}btns();sfx('tok',.3,1.2);};
$('rvp').onclick=play;$('rvs').onclick=()=>{sp=(sp+1)%4;btns();sfx('tok',.3,1.2);};$('rvj').onclick=()=>{sfx('tok',.3,1.2);jump();};$('rva').onclick=()=>{auto=auto?0:1;at=null;btns();sfx('tok',.3,1.2);};$('rvx').onclick=close;
addEventListener('keydown',e=>{if(!P)return;e.stopImmediatePropagation();const c=e.code;K[c]=1;if(/^(Space|Arrow|Tab)/.test(c)&&!e.target.closest?.('button')||c==='Space')e.preventDefault();if(e.repeat)return;if(c==='Escape')close();else if(c==='Space')play();else if(c==='KeyN')jump();else if(/^Digit[1-4]$/.test(c)){sp=c[5]-1;btns();}},true);addEventListener('keyup',e=>{K[e.code]=0;});
// 최근 다섯 판만 이 기기에 남긴다. 셈이 바뀐 옛 기록은 지운다
const can=r=>!!r&&r.v===VER&&r.n>200;let have=new Set();const list=()=>o.DB(s=>s.getAllKeys()).then(L=>{have=new Set(L.filter(k=>/^rp\d/.test(k)).map(k=>+k.slice(2)));}).catch(()=>{});
const keep=(r,at,L)=>{if(!can(r))return;const q=structuredClone(r);have.add(at);const ks=[...have].sort((a,b)=>b-a),K5=new Set(ks.filter(a=>L.includes(a)).slice(0,5));return o.DB(s=>{ks.forEach(a=>{if(!K5.has(a))s.delete('rp'+a);});return s.put(q,'rp'+at);}).then(()=>{have=K5;}).catch(e=>{have.delete(at);console.warn(e);});};
const load=at=>o.DB(s=>s.get('rp'+at)).then(r=>{if(can(r))return r;have.delete(at);o.DB(s=>s.delete('rp'+at)).catch(()=>{});return null;}).catch(()=>null);
return{open,close,loop,keep,load,list,can,has:at=>have.has(at),get on(){return!!P;},get p(){return P;},st:()=>P&&{t:T(),end:end(),bad:P.bad,run,auto,sp:SP[sp],to,M,keys:P.F.length,at}};}
