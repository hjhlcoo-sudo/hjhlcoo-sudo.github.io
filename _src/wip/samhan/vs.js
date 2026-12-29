// 친구와 1대1: 방 만들기, 번호로 들어가기, 나라와 전장 고르기, 준비와 시작. 이어 주는 일은 net.js
import{FAC,PF,MAPS}from'./data.js';import{link,PV}from'./net.js';
const $=i=>document.getElementById(i);
export function vs(X){const{el,th,sfx,say}=X;let K=null,code='',host=0,my={f:0,map:4,rd:0},rtt=[],iv=0,went='',busy=0;
const rnd=n=>Math.random()*n|0,peer=()=>{if(!K||!code)return null;return K.peers().filter(p=>!p.me&&p.p.rm===code&&p.p.v===PV&&p.p.host!==host).sort((a,b)=>a.id<b.id?-1:1)[0]||null;};
const put=p=>K&&K.set(p);
async function open(){$('hm0').hidden=true;$('vs').hidden=false;if(K&&K.on()){draw();return;}busy=1;draw();if(!K)K=await link(c=>{if(c){K=null;busy=0;}tick();});busy=0;if(K)put({v:PV});draw();}
function leave(){code='';host=0;my.rd=0;went='';clearInterval(iv);put({rm:null,host:null,f:null,rd:null,map:null,go:null,pg:null,pe:null});}
function enter(c,h){code=c;host=h;my.rd=0;my.f=X.nation();went='';rtt=[];sync();clearInterval(iv);iv=setInterval(()=>{if(host)put({pg:Date.now()%1e7});tick();},900);draw();}
const sync=()=>put({rm:code,host,f:my.f,rd:my.rd,map:my.map});
let sig='',pe=0;function tick(){if(X.net()){const q=peer0();if(q)X.net().recv(q.p.m);return;}if($('vs').hidden)return;const q=peer();if(q){if(!host&&q.p.pg&&q.p.pg!==pe){pe=q.p.pg;put({pe});}if(host&&q.p.pe&&q.p.pe!==pe){pe=q.p.pe;const d=Date.now()%1e7-pe;if(d>=0&&d<5e3){rtt.push(d);if(rtt.length>6)rtt.shift();}}
if(!host&&q.p.f===my.f){my.f=PF.find(f=>f!==q.p.f);my.rd=0;sync();}const g=q.p.go;if(!host&&my.rd&&g&&g.to===me()&&g.id!==went&&ok(g)){went=g.id;begin(g,1,q.id);return;}}draw();}
const me=()=>{const m=K&&K.peers().find(p=>p.me);return m?m.id:'';};
const ok=g=>PF.includes(g.f[0])&&PF.includes(g.f[1])&&g.f[0]!==g.f[1]&&MAPS.some(m=>m.k===g.map)&&Number.isInteger(g.s)&&g.D>=2&&g.D<=6;
let pid='';const peer0=()=>K&&K.peers().find(p=>p.id===pid)||null;
function begin(g,i,id){pid=id;clearInterval(iv);$('vs').hidden=true;X.start(g,i,m=>put({m}));}
function go(){const q=peer();if(!host||!q||!q.p.rd||q.p.f===my.f)return;const r=rtt.length?rtt.slice().sort((a,b)=>a-b)[rtt.length>>1]:200,D=Math.min(5,Math.max(2,Math.ceil((r/2+70)/200)+1)),g={id:rnd(1e9).toString(36),to:q.id,s:rnd(1e6)+1,map:my.map,f:[my.f,q.p.f],D};went=g.id;put({go:g,m:null});begin(g,0,q.id);}
function draw(){const q=peer(),s=[!!K,busy,code,host,my.f,my.map,my.rd,q&&q.p.f,q&&q.p.rd,q&&q.p.map].join();if(s===sig&&$('vb').children.length)return;sig=s;const B=$('vb');B.innerHTML='';
if(busy){el(B,'p','','이어질 준비를 하고 있어요');bk(B);return;}
if(!K){el(B,'p','','지금은 다른 사람과 이어질 수 없어요. 클로드에 로그인한 채로 이 페이지를 열어 주세요.');bk(B);return;}
if(!code){el(B,'p','','두 사람이 같은 페이지를 열고, 한 사람이 방을 만들어 번호를 알려 주세요.');const a=el(B,'button','go','방 만들기');a.id='vm';a.onclick=()=>{sfx('horn',.35,1.2);enter(String(1000+rnd(9000)),1);};const r=el(B,'div','vr'),n=el(r,'input');n.id='vc';n.inputMode='numeric';n.maxLength=4;n.placeholder='방 번호 네 자리';n.setAttribute('aria-label','방 번호');const j=el(r,'button','','들어가기');j.id='vj';j.onclick=()=>{const c=n.value.replace(/\D/g,'');if(c.length!==4){say('방 번호 네 자리를 적어요','bad');n.focus();return;}sfx('tok',.3,1.2);enter(c,0);};n.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')j.click();};bk(B);return;}
const c=el(B,'div','vn');el(c,'span','','방 번호');el(c,'b','',code);
const V=el(B,'div','vv'),card=(f,n,t)=>{const d=el(V,'div','vd');if(f===null){el(d,'em','',n);el(d,'span','',t);return;}d.style.setProperty('--c',FAC[f].c);const m=el(d,'img');m.src=th('sp'+f,f);m.alt='';el(d,'b','',FAC[f].n);el(d,'span','',n+' · '+t);};card(my.f,'나',host?'방장':my.rd?'준비 끝':'고르는 중');el(V,'i','','대');q&&PF.includes(q.p.f)?card(q.p.f,'친구',q.p.rd||q.p.host?'준비 끝':'고르는 중'):card(null,'기다리는 중',host?'번호를 알려 주세요':'방장을 찾고 있어요');
const F=el(B,'div','vf');PF.forEach(f=>{const b=el(F,'button',my.f===f?'on':'',FAC[f].n);b.disabled=!!q&&q.p.f===f||!!my.rd;b.onclick=()=>{my.f=f;sfx('tok',.3,1.2);sync();draw();};});
if(host){const M=el(B,'div','vf');MAPS.forEach(m=>{const b=el(M,'button',my.map===m.k?'on':'',m.n);b.onclick=()=>{my.map=m.k;sfx('tok',.3,1.1);sync();draw();};});}else if(q){const m=MAPS.find(m=>m.k===q.p.map);if(m)el(B,'p','','전장: '+m.n);}
if(host){const a=el(B,'button','go',q?q.p.rd?'시작':'친구가 준비하는 중':'친구를 기다리는 중');a.id='vg';a.disabled=!q||!q.p.rd;a.onclick=go;}else{const a=el(B,'button','go',my.rd?'준비 풀기':'준비');a.id='vg';a.disabled=!q;a.onclick=()=>{my.rd=my.rd?0:1;sfx(my.rd?'horn':'tok',.35,1.2);sync();draw();};}bk(B,1);}
function bk(B,r){const b=el(B,'button','',r?'방 나가기':'뒤로');b.id='vx';b.onclick=()=>{if(code){leave();draw();}else{$('vs').hidden=true;$('hm0').hidden=false;}};}
// 한 판이 끝나면 같은 방으로 돌아온다
function again(){my.rd=0;put({go:null,rd:0});$('vs').hidden=false;$('hm0').hidden=true;enter(code,host);}
return{open,again,leave,tick,here:()=>!!peer0()};}
