// 친구와 겨루기(넷까지): 방 만들기, 번호로 들어가기, 나라와 전장 고르기, 준비와 시작. 이어 주는 일은 net.js
// 방장이 들어온 차례(mb)를 내보내고, 시작할 때 자리(go.to: 사람 번호, 컴퓨터는 0)를 정한다
import{FAC,PF,MAPS,LV}from'./data.js';import{link,PV}from'./net.js';
const $=i=>document.getElementById(i);
export function vs(X){const{el,th,sfx,say}=X;let K=null,code='',host=0,my={f:0,map:4,rd:0,ai:-1,tm:-1},mb=[],rtt=new Map(),iv=0,went='',busy=0;
const rnd=n=>Math.random()*n|0,room=()=>K&&code?K.peers().filter(p=>!p.me&&p.p.rm===code&&p.p.v===PV).sort((a,b)=>a.id<b.id?-1:1):[];
const me=()=>{const m=K&&K.peers().find(p=>p.me);return m?m.id:'';};
// 자리에 앉은 사람들(방장 먼저). 나는 {me:1}
const self=()=>({id:me(),me:1,p:{f:my.f,rd:my.rd,host}});
function seats(){const R=room();if(host)return[self(),...mb.map(i=>R.find(p=>p.id===i)).filter(Boolean)];const h=R.find(p=>p.p.host);if(!h)return[];const m=me(),L=Array.isArray(h.p.mb)?h.p.mb.slice(0,3):[];return[h,...L.map(i=>i===m?self():R.find(p=>p.id===i)).filter(Boolean)];}
const put=p=>K&&K.set(p);
async function open(){$('hm0').hidden=true;$('vs').hidden=false;if(K&&K.on()){draw();return;}busy=1;draw();if(!K)K=await link(c=>{if(c){K=null;busy=0;}tick();});busy=0;if(K)put({v:PV});draw();}
function leave(){code='';host=0;my.rd=0;went='';mb=[];clearInterval(iv);put({rm:null,host:null,f:null,rd:null,map:null,ai:null,tm:null,mb:null,go:null,pg:null,pe:null});}
function enter(c,h){code=c;host=h;my.rd=0;my.f=X.nation();went='';mb=[];rtt.clear();sync();clearInterval(iv);iv=setInterval(()=>{if(host)put({pg:Date.now()%1e7});tick();},900);draw();}
const sync=()=>put({rm:code,host,f:my.f,rd:my.rd,map:my.map,ai:my.ai,tm:my.tm,mb});
// 둘씩 한편: tm은 방장의 짝이 되는 자리(0~2, 나머지 둘이 상대편). -1이면 따로
const side=(t,j)=>t<0?-1:j===0||j===1+t?0:1;
let sig='',pe=0;function tick(){if(X.net()){for(const[j,i]of pid.entries())if(i){const q=K&&K.peers().find(p=>p.id===i);if(q&&!q.me)X.net()&&X.net().recv(q.p.m,j);}return;}if($('vs').hidden||!code)return;
if(host){const R=room().filter(p=>!p.p.host),n=mb.filter(i=>R.some(p=>p.id===i));for(const p of R)if(n.length<3&&!n.includes(p.id))n.push(p.id);if(n.join()!==mb.join()){mb=n;sync();}
for(const p of R){const v=p.p.pe;let r=rtt.get(p.id);if(!r)rtt.set(p.id,r={v:0,L:[]});if(v&&v!==r.v){r.v=v;const d=Date.now()%1e7-v;if(d>=0&&d<5e3){r.L.push(d);if(r.L.length>6)r.L.shift();}}}}
else{const S=seats(),h=S[0];if(h){if(h.p.pg&&h.p.pg!==pe){pe=h.p.pg;put({pe});}const k=S.findIndex(p=>p.me),B=(k<0?S:S.slice(0,k)).map(p=>p.p.f);if(B.includes(my.f)){my.f=PF.find(f=>!B.includes(f));my.rd=0;sync();}
const g=h.p.go;if(my.rd&&g&&g.id!==went&&ok(g)&&g.to.indexOf(me())>0){went=g.id;begin(g,g.to.indexOf(me()),h.id);return;}}}draw();}
const uniq=L=>new Set(L).size===L.length;
const ok=g=>Array.isArray(g.f)&&Array.isArray(g.to)&&Array.isArray(g.st)&&g.f.length>1&&g.f.length<5&&g.to.length===g.f.length&&g.st.length===g.f.length&&g.f.every(f=>PF.includes(f))&&uniq(g.f)&&g.st.every(s=>s===0||s===1||s===2||s===3)&&uniq(g.st)&&uniq(g.to.filter(Boolean))&&[0,1,2].includes(g.lv)&&MAPS.some(m=>m.k===g.map)&&Number.isInteger(g.s)&&g.D>=2&&g.D<=6&&(!g.tm||Array.isArray(g.tm)&&g.f.length===4&&g.tm.length===4&&g.tm.every(t=>t===0||t===1)&&g.tm[0]+g.tm[1]+g.tm[2]+g.tm[3]===2);
let pid=[];
function begin(g,i,h){pid=g.to.slice();if(h)pid[0]=h;clearInterval(iv);$('vs').hidden=true;X.start(g,i,m=>put({m}));}
const ready=S=>S.length>1&&(my.tm<0||my.ai>=0||S.length===4)&&S.slice(1).every(p=>p.p.rd)&&uniq(S.map(p=>p.p.f));
function go(){const S=seats();if(!host||!ready(S))return;const med=L=>L.length?L.slice().sort((a,b)=>a-b)[L.length>>1]:200,r=Math.max(...S.slice(1).map(p=>med((rtt.get(p.id)||{L:[]}).L))),D=Math.min(5,Math.max(2,Math.ceil((r/2+70)/200)+1)),f=S.map(p=>p.p.f),to=S.map(p=>p.id);
if(my.ai>=0){const F=PF.filter(x=>!f.includes(x)).sort(()=>Math.random()-.5);while(f.length<4){f.push(F.pop());to.push(0);}}
if(my.tm>=0&&f.length<4)return;const tm=my.tm<0?null:f.map((_,j)=>side(my.tm,j)),q0=rnd(4),nt=[0,2],st=tm?tm.map(t=>(q0+nt[t]++)%4):f.length===2?[0,2]:[0,1,2,3].sort(()=>Math.random()-.5).slice(0,f.length),g={id:rnd(1e9).toString(36),to,s:rnd(1e6)+1,map:my.map,f,st,lv:Math.max(0,my.ai),D,tm};went=g.id;put({go:g,m:null});begin(g,0);}
function draw(){const S=seats(),s=[!!K,busy,code,host,my.f,my.map,my.rd,my.ai,my.tm,S.map(p=>p.id+p.p.f+p.p.rd),!host&&S[0]&&[S[0].p.map,S[0].p.ai,S[0].p.tm]].join();if(s===sig&&$('vb').children.length)return;sig=s;const B=$('vb');B.innerHTML='';
if(busy){el(B,'p','','이어질 준비를 하고 있어요');bk(B);return;}
if(!K){el(B,'p','','지금은 다른 사람과 이어질 수 없어요. 클로드에 로그인한 채로 이 페이지를 열어 주세요.');bk(B);return;}
if(!code){el(B,'p','','넷까지 함께 겨뤄요. 모두 같은 페이지를 열고, 한 사람이 방을 만들어 번호를 알려 주세요.');const a=el(B,'button','go','방 만들기');a.id='vm';a.onclick=()=>{sfx('horn',.35,1.2);enter(String(1000+rnd(9000)),1);};const r=el(B,'div','vr'),n=el(r,'input');n.id='vc';n.inputMode='numeric';n.maxLength=4;n.placeholder='방 번호 네 자리';n.setAttribute('aria-label','방 번호');const j=el(r,'button','','들어가기');j.id='vj';j.onclick=()=>{const c=n.value.replace(/\D/g,'');if(c.length!==4){say('방 번호 네 자리를 적어요','bad');n.focus();return;}sfx('tok',.3,1.2);enter(c,0);};n.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')j.click();};bk(B);return;}
const c=el(B,'div','vn');el(c,'span','','방 번호');el(c,'b','',code);
const h=S[0],ai=host?my.ai:h&&LV[h.p.ai]?h.p.ai:-1,V=el(B,'div','vv'),tm=host?my.tm:h&&[0,1,2].includes(h.p.tm)?h.p.tm:-1,inn=S.some(p=>p.me),full=!host&&h&&!inn&&S.length>3;
for(let i=0;i<4;i++){const p=S[i],d=el(V,'div','vd');if(p&&PF.includes(p.p.f)){d.style.setProperty('--c',FAC[p.p.f].c);if(p.me)d.classList.add('me');const m=el(d,'img');m.src=th('sp'+p.p.f,p.p.f);m.alt='';const t=el(d,'div');el(t,'b','',FAC[p.p.f].n);el(t,'span','',(p.me?'나 · ':'')+(p.p.host?'방장':p.p.rd?'준비 끝':'고르는 중'));}else if(i===S.length&&S.length<2)el(d,'em','',host?'친구를 기다려요':h?'들어가는 중':'방장을 찾고 있어요');else el(d,'em','',ai>=0?'컴퓨터 · '+LV[ai].n:'빈자리');if(tm>=0){const t=side(tm,i);d.classList.add('t'+t);el(d,'u','',t?'청군':'홍군');}}
const T=S.filter(p=>!p.me).map(p=>p.p.f),F=el(B,'div','vf');PF.forEach(f=>{const b=el(F,'button',my.f===f?'on':'',FAC[f].n);b.disabled=T.includes(f)||!!my.rd;b.onclick=()=>{my.f=f;sfx('tok',.3,1.2);sync();draw();};});
if(host){const M=el(B,'div','vf');MAPS.forEach(m=>{const b=el(M,'button',my.map===m.k?'on':'',m.n);b.onclick=()=>{my.map=m.k;sfx('tok',.3,1.1);sync();draw();};});const Q=el(B,'div','vf va');el(Q,'span','','편');[['따로',my.tm<0,()=>my.tm=-1],['둘씩 한편',my.tm>=0,()=>{if(my.tm<0)my.tm=0;if(my.ai<0&&S.length<4)my.ai=1;}],['짝 바꾸기',0,()=>my.tm=(my.tm+1)%3]].forEach(([n,on,fn],i)=>{const b=el(Q,'button',on?'on':'',n);if(i===2)b.disabled=my.tm<0;b.onclick=()=>{fn();sfx('tok',.3,1.1);sync();draw();};});const A=el(B,'div','vf va');el(A,'span','','빈자리');['비움',...LV.map(l=>l.n)].forEach((n,i)=>{const b=el(A,'button',my.ai===i-1?'on':'',n);if(i)b.setAttribute('aria-label','컴퓨터 '+n);if(!i&&my.tm>=0&&S.length<4)b.disabled=true;b.onclick=()=>{my.ai=i-1;sfx('tok',.3,1.1);sync();draw();};});}
else if(h){const m=MAPS.find(m=>m.k===h.p.map);el(B,'p','',full?'방이 가득 찼어요. 자리가 나면 저절로 들어가요.':m?'전장: '+m.n+(tm>=0?' · 둘씩 한편':''):'');}
if(host){const a=el(B,'button','go',S.length<2?'친구를 기다리는 중':ready(S)?S.length+'명으로 시작':'친구가 준비하는 중');a.id='vg';a.disabled=!ready(S);a.onclick=go;}else{const a=el(B,'button','go',my.rd?'준비 풀기':'준비');a.id='vg';a.disabled=!inn;a.onclick=()=>{my.rd=my.rd?0:1;sfx(my.rd?'horn':'tok',.35,1.2);sync();draw();};}bk(B,1);}
function bk(B,r){const b=el(B,'button','',r?'방 나가기':'뒤로');b.id='vx';b.onclick=()=>{if(code){leave();draw();}else{$('vs').hidden=true;$('hm0').hidden=false;}};}
// 한 판이 끝나면 같은 방으로 돌아온다
function again(){my.rd=0;put({go:null,rd:0});$('vs').hidden=false;$('hm0').hidden=true;enter(code,host);}
return{open,again,leave,tick};}
