// 다른 여행자: 보이기, 인사, 말하기, 같이 걷기. walk.js가 부른다.
// 연결은 '지금 상태'만 보낸다(room의 presence). 말과 몸짓도 번호를 붙여 상태에 넣으므로 보기만 허락된 사람도 말할 수 있다.
// 상태: v 판 번호, l 모습, u 기기 번호, z 길 위 자리(0~LOOP), x 좌우, s 빠르기, c [번호,말], a [번호,몸짓,받는 사람], w 같이 걷는 상대
// r 탈것(0 걷기~4 옆자리), jb 마친 배달 수, hv 따는 중인 귤+1
// d 식당 자리(앉았을 때만): h 집 번호, s 마주 앉은 상대, f 음식, b 먹은 입, p 대화 카드 답('01…'), e 나눠 준 입
const cl=(a,b,c)=>Math.max(b,Math.min(c,a)),$=i=>document.getElementById(i),R=Math.random;
const AD=['포근한','느긋한','반가운','따끈한','씩씩한','다정한','고요한','명랑한','든든한','산뜻한'],NN=['감귤','조랑말','돌고래','동백','한라봉','소라','유채꽃','돌담','파도','오름'];
export const nameOf=l=>AD[l.a]+' '+NN[l.n];
const BAD=/(씨\s*[발팔빨]|시\s*발|ㅅ\s*ㅂ|ㅆ\s*ㅂ|병\s*신|ㅂ\s*ㅅ|개\s*새|지\s*랄|ㅈ\s*ㄹ|좆|존\s*나|졸\s*라|닥\s*쳐|꺼\s*져|죽\s*어|미친\s*[놈년]|썅|엿\s*먹|섹\s*스|야\s*동|보\s*지|자\s*지|f+u+c+k|s+h+i+t|b+i+t+c+h)/gi;
export function clean(s){return String(s).slice(0,200).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,40).replace(/(https?:\/\/|www\.)\S+|\S+\.(com|net|kr|co|me|io|gg|link|xyz)\S*/gi,'♡').replace(/[\d０-９][\d０-９\s\-.·]{5,}[\d０-９]/g,'♡').replace(/\S+@\S+/g,'♡').replace(/(카톡|카카오톡?|텔레그램|텔레|인스타|라인)\s*(아이디|id|주소)?\s*[:：]?\s*[a-z0-9_.]{3,}/gi,'♡').replace(BAD,'♡');}
// 옷: 차분한 색 여섯 벌. 겨울은 코트와 목도리, 털모자
const WT=[['#a07d5c','#a9443c','#4d5063'],['#66747f','#c2a15a','#4a4540'],['#7d6a78','#c9b9a6','#454b58'],['#66735f','#b86f4a','#5a4c42'],['#b39d84','#5f7f86','#4d5063'],['#525e6c','#c98f86','#6b5a4c']],ST=[['#4f8088','#5d8e94','#c9b394'],['#c7b08e','#c7b08e','#5a6676'],['#a56f62','#a56f62','#cdbd9f'],['#7d8b68','#7d8b68','#5b5148'],['#d8cbb6','#d8cbb6','#6d7d86'],['#6b7590','#6b7590','#cbbba2']],SK=['#d99f7c','#e3b091','#c78c68','#dba583'],HC=['#2c2428','#3d2d28','#5a4032','#77706c'];
export function outfit(l,winter){const q=(winter?WT:ST)[l.c];return{top:q[0],hood:q[1],bot:q[2],shoe:'#4a3a36',skin:SK[l.k],hc:HC[(l.a+l.n)%4],long:l.h%2,hat:l.h>1?(winter?1:2):0,hatc:['#8f4038','#7f6a40','#5d5668','#8a4f38','#3f6068','#6e4650'][l.c],bag:['#8a765f','#6d7466','#7b5f58'][l.n%3],bag2:['#6f5d4c','#565c50','#624b46'][l.n%3]};}
const rl=()=>({a:R()*10|0,n:R()*10|0,c:R()*6|0,h:R()*4|0,k:R()*4|0});
const okl=l=>{const o={};if(!l||typeof l!=='object')return null;[['a',9],['n',9],['c',5],['h',3],['k',3]].forEach(q=>o[q[0]]=cl(l[q[0]]|0,0,q[1]));return o;};
const LINES=[['바람 소리가 참 좋네요','억새가 물결 같아요'],['귤 향기가 나는 것 같아요','돌담 너머가 다 귤밭이네요'],['마을이 조용해서 좋아요','돌담길은 천천히 걸어야죠'],['동백이 참 곱네요','꽃잎을 밟지 않게 걸어요'],['파도 소리 들으며 쉬어요','바다 색이 참 맑네요'],['숲에 오니 숨이 편해요','나무 냄새가 좋아요']],BACK=['네, 천천히 걸어요','저도 그렇게 생각해요','좋은 여행 되세요','혼저옵서예'];

export function people(g){
const{T,sc,cam,person,gait,pth,hg,LOOP,ZL,PLC,winter,el}=g,TAU=Math.PI*2,wrap=d=>((d+LOOP/2)%LOOP+LOOP)%LOOP-LOOP/2;
let me={l:null,u:''};try{const q=JSON.parse(localStorage.getItem('jeju_me')||'{}');me.l=okl(q.l);me.u=String(q.u||'').replace(/[^a-z0-9]/g,'').slice(0,24);}catch(e){}if(!me.l)me.l=rl();if(!me.u)me.u=(R()*1e9|0).toString(36)+(R()*1e9|0).toString(36);const save=()=>{try{localStorage.setItem('jeju_me',JSON.stringify(me));}catch(e){}};save();
let hush={};try{hush=JSON.parse(localStorage.getItem('jeju_hush')||'{}')||{};}catch(e){}
let PE=[],AI=[],FO=null,z=0,x=0,v=0,t=0,cn=0,ct='',an=0,at=['',''],hi=0,last=0,sent='',up0=performance.now();const NET={me:'p'+(R()*1e9|0).toString(36),on:false,put(){}};
// 화면 위 이름표와 말풍선
const lay=$('pp');function tag(o){const e=document.createElement('div');e.className='nm';e.textContent=(o.me?'':nameOf(o.l))+(o.ai?' · 컴퓨터':'');lay.append(e);o.tg=e;}
function talk(o,s){if(o.bb)o.bb.remove();const e=o.bb=document.createElement('div');e.className='bb'+(o.me?' me':'');e.textContent=s;lay.append(e);o.bt=4.5+s.length*.09;}
let mt=0;function say(s){const e=$('ms');e.textContent=s;e.classList.add('on');clearTimeout(mt);mt=setTimeout(()=>e.classList.remove('on'),3200);}
function drop(o){g.gone(o);if(o.G)g.free(o.G);if(o.tg)o.tg.remove();if(o.bb)o.bb.remove();o.G=o.tg=o.bb=null;}
const SELF={me:1,l:me.l};
// 받은 상태는 남이 보낸 것이라 하나하나 범위를 확인한다
function read(p){if(!p||p.v!==3)return null;const l=okl(p.l);if(!l)return null;const c=Array.isArray(p.c)?p.c:[],a=Array.isArray(p.a)?p.a:[];return{l,u:String(p.u||'').replace(/[^a-z0-9]/g,'').slice(0,24),z:-cl(Math.abs(+p.z||0),0,LOOP),x:cl(+p.x||0,-.6,.6),s:cl(+p.s||0,-3,16),cn:c[0]|0,ct:clean(c[1]||''),an:a[0]|0,ak:String(a[1]||''),to:String(a[2]||''),w:String(p.w||''),d:seatIn(p.d),q:p.q&&typeof p.q==='object'?{h:cl(p.q.h|0,0,99),n:cl(p.q.n|0,0,1e6),k:String(p.q.k||'').replace(/[^0-5]/g,'').slice(-6)}:null,k:p.k&&typeof p.k==='object'?{h:cl(p.k.h|0,0,99),r:cl(p.k.r|0,0,9999),g:(Array.isArray(p.k.g)?p.k.g:[]).slice(0,60).map(x=>cl(x|0,-150,150))}:null,r:cl(p.r|0,0,4),jb:cl(p.jb|0,0,1e6),hv:cl(p.hv|0,0,999)};}
function seatIn(d){if(!d||typeof d!=='object')return null;return{h:cl(d.h|0,0,999),s:String(d.s||''),f:cl(d.f|0,-1,3),b:cl(d.b|0,0,99),p:String(d.p||'').replace(/[^01]/g,'').slice(0,12),e:cl(d.e|0,0,99)};}
function sync(L){const ids={};L.slice(0,40).forEach(([id,raw])=>{const p=read(raw);if(!p)return;ids[id]=1;let o=PE.find(q=>q.id===id),nw=!o;if(nw){o={id,z:p.z,x:p.x,v:0,ph:R()*6,hi:0,cn:p.cn,an:p.an,w:p.w};PE.push(o);if(performance.now()-up0>4000)say(nameOf(p.l)+' 님이 제주에 왔어요');}
if(o.l&&JSON.stringify(o.l)!==JSON.stringify(p.l))drop(o);o.l=p.l;o.u=p.u;o.r=p.r;o.q=p.q;o.k=p.k;o.jb=p.jb;o.hv=p.hv;{const w=o.d;o.d=p.d;if(!MY&&p.d&&!p.d.s&&(!w||w.h!==p.d.h||w.s)&&!hush[p.u])SEAT.call(o);}if(o.raw!==raw){o.raw=raw;o.tz=p.z;o.tx=p.x;o.s=p.s;o.at=performance.now();}
const tab=!!(MY&&o.d&&MY.s===o.id&&o.d.s===NET.me),home=!!(MQ&&o.q&&MQ.h===o.q.h),near=tab||home||!MY&&!o.d&&!MQ&&!o.q&&Math.abs(wrap(o.tz-z))<45,q=!hush[o.u];if(p.cn!==o.cn){o.cn=p.cn;if(p.ct&&near&&q&&performance.now()-(o.lt||0)>600){o.lt=performance.now();if(tab)SEAT.heard(p.ct);else if(home)STAY.heard(o,p.ct);else talk(o,p.ct);g.one('pop_0',.3);}}
if(p.an!==o.an){o.an=p.an;if(q&&p.ak==='hi'){o.hi=2.4;if(p.to===NET.me){o.tn=3;say(nameOf(o.l)+' 님이 인사했어요');g.one('hello',.4);}}}
if(p.w!==o.w){const was=o.w;o.w=p.w;if(p.w===NET.me&&q){say(nameOf(o.l)+' 님이 옆에서 같이 걸어요');g.one('friend',.35);if(FO===o&&NET.me>o.id)walk(null,1);}else if(was===NET.me)say(nameOf(o.l)+' 님이 다른 길로 갔어요');}});
PE=PE.filter(o=>{if(ids[o.id])return true;drop(o);if(FO===o)walk(null,1);if(SEL===o)shut();say(nameOf(o.l)+' 님이 여행을 떠났어요');return false;});}
const mine=()=>({v:3,l:me.l,u:me.u,z:Math.round((((-z)%LOOP+LOOP)%LOOP)*100)/100,x:Math.round(x*100)/100,s:document.hidden?0:Math.round(v*10)/10,c:[cn,ct],a:[an,at[0],at[1]],w:FO&&!FO.ai?FO.id:'',...g.extra(),...(MY?{d:MY}:{}),...(MQ?{q:MQ}:{}),...(MT?{k:MT}:{})});
// 게스트하우스 거실(guest.js가 쓴다)
let MQ=null;const STAY={heard(){},set(q){MQ=q;push(1);},list:h=>PE.filter(o=>o.q&&o.q.h===h&&!hush[o.u]).sort((a,b)=>a.id<b.id?-1:1)};
// 소원 돌탑(tower.js가 쓴다)
let MT=null;const TOWER={id:()=>NET.me,set(q){MT=q;push(1);},list:h=>PE.filter(o=>o.k&&o.k.h===h&&!hush[o.u]).sort((a,b)=>a.id<b.id?-1:1)};
let MY=null;const SEAT={heard(){},call(){},
set(d){MY=d;push(1);},id:()=>NET.me,
// 빈자리에 앉은 사람과 마주 앉는다. 서로가 서로를 골라야 짝이 되고, 번호가 작은 사람부터 고른다
find(){if(!MY)return null;let o=MY.s&&PE.find(q=>q.id===MY.s);if(o&&(!o.d||o.d.h!==MY.h||hush[o.u]||o.d.s&&o.d.s!==NET.me))o=null;if(!o){o=PE.filter(q=>q.d&&q.d.h===MY.h&&!hush[q.u]&&(!q.d.s||q.d.s===NET.me)).sort((a,b)=>(b.d.s===NET.me)-(a.d.s===NET.me)||(a.id<b.id?-1:1))[0]||null;const s=o?o.id:'';if(s!==MY.s){MY.s=s;push(1);}}return o&&o.d.s===NET.me?o:null;},
say(s){s=clean(s);if(!s||performance.now()-ctm<700)return'';ctm=performance.now();cn++;ct=s;push(1);return s;},hide(o){hush[o.u]=1;try{localStorage.setItem('jeju_hush',JSON.stringify(hush));}catch(e){}}};
function push(now){const m=mine(),s=JSON.stringify(m);if(s===sent&&!now)return;sent=s;NET.put(m);}
function linkRoom(r){NET.on=true;NET.put=m=>{r.presence(m).catch(()=>{});};r.onPeers(c=>{const q=c.peers.find(p=>p.sameTab);if(q)NET.me=q.peer;sync(c.peers.filter(p=>!p.sameTab&&p.kind==='viewer').map(p=>[p.peer,p.presence]));});push(1);}
function linkTabs(){if(!window.BroadcastChannel)return;const b=new BroadcastChannel('jeju_walk'),L={},fl=()=>sync(Object.keys(L).map(k=>[k,L[k].p]));b.onmessage=e=>{const d=e.data;if(!d||d.f===NET.me)return;if(d.x)delete L[d.f];else{const nw=!L[d.f];L[d.f]={p:d.d,at:Date.now()};if(nw)push(1);}fl();};NET.put=m=>b.postMessage({f:NET.me,d:m});setInterval(()=>{push(1);let c=0;for(const k in L)if(Date.now()-L[k].at>8000){delete L[k];c=1;}if(c)fl();},1200);addEventListener('pagehide',()=>b.postMessage({f:NET.me,x:1}));push(1);}
if(window.claude&&claude.use)claude.use('room').then(r=>r?linkRoom(r):linkTabs(),linkTabs);else linkTabs();
document.addEventListener('visibilitychange',()=>push(1));
// 같이 걷기: 사람이면 내가 옆을 따라가고, 컴퓨터면 내 걸음에 맞춰 온다
function walk(o,quiet){if(FO&&FO.ai&&FO!==o)FO.with=0;FO=o;if(o){if(o.ai){o.with=1;o.dir=1;talk(o,'좋아요, 같이 가요');}if(!quiet)say(nameOf(o.l)+' 님과 같이 걸어요');g.one('friend',.35);}else if(!quiet)say('혼자 천천히 걸어요');$('wk').hidden=!o;if(o)$('wk').querySelector('span').textContent=nameOf(o.l)+(o.ai?'(컴퓨터)':'')+' 님과 걷는 중';push();}
function wave(o){if(g.ev)g.ev('hi');hi=2.4;an++;talk(SELF,'손을 흔들었어요');at=['hi',o&&!o.ai?o.id:''];g.one('hello',.35);const w=o?[o]:AI.filter(q=>Math.abs(wrap(q.z-z))<14);w.forEach(q=>{if(q.ai){q.tn=3.2;setTimeout(()=>{q.hi=2.2;talk(q,['안녕하세요','반가워요','좋은 날이에요'][R()*3|0]);},500);}});push();}
let ctm=0;function speak(s){s=clean(s);if(!s||performance.now()-ctm<700)return;ctm=performance.now();cn++;ct=s;talk(SELF,s);g.one('pop_0',.3);push();setTimeout(()=>{if(performance.now()-ctm>11000){ct='';push();}},12000);if(!PE.some(o=>Math.abs(wrap(o.z-z))<45)){const q=AI.filter(o=>Math.abs(wrap(o.z-z))<12)[0];if(q){q.tn=3;setTimeout(()=>AI.includes(q)&&talk(q,BACK[R()*BACK.length|0]),1500);}}}
// 누른 사람 카드
let SEL=null;const cd=$('pc');function shut(){SEL=null;cd.hidden=true;}
function open(o){shut();SEL=o;cd.hidden=false;const h=cd.querySelector('b'),p=cd.querySelector('p'),B=cd.querySelector('div');h.textContent=nameOf(o.l);B.innerHTML='';const bt=(s,f)=>{const b=document.createElement('button');b.textContent=s;b.onclick=f;B.append(b);};
if(o.me){p.textContent='내 모습이에요';const ch=k=>()=>{const m={c:6,h:4,k:4}[k];if(k==='a'){me.l.a=R()*10|0;me.l.n=R()*10|0;}else me.l[k]=(me.l[k]+1)%m;save();g.setMe(me.l);h.textContent=nameOf(me.l);push();};bt('옷 바꾸기',ch('c'));bt('머리 바꾸기',ch('h'));bt('이름 바꾸기',ch('a'));}
else{p.textContent=o.ai?'컴퓨터가 움직이는 여행자예요':o.w===NET.me?'지금 나와 같이 걷고 있어요':'제주를 걷는 여행자예요';bt('인사하기',()=>{wave(o);shut();});if(FO===o)bt('그만 같이 걷기',()=>{walk(null);shut();});else if(o.w!==NET.me)bt(o.r===3?'옆자리에 타기':'같이 걷기',()=>{walk(o);shut();});if(!o.ai)bt(hush[o.u]?'말 다시 보기':'이 사람 말 숨기기',()=>{if(hush[o.u])delete hush[o.u];else{hush[o.u]=1;if(o.bb){o.bb.remove();o.bb=null;}}try{localStorage.setItem('jeju_hush',JSON.stringify(hush));}catch(e){}say(hush[o.u]?'이 사람의 말과 인사가 보이지 않아요':'이 사람의 말이 다시 보여요');shut();});}bt('닫기',shut);}
$('hi').onclick=()=>wave(null);$('wk').onclick=()=>walk(null);const box=$('ct'),inp=$('ci');$('sy').onclick=()=>{shut();box.hidden=false;inp.focus();};const cx=()=>{box.hidden=true;inp.blur();};$('cx').onclick=cx;$('cf').onsubmit=e=>{e.preventDefault();speak(inp.value);inp.value='';cx();};
['안녕하세요','같이 걸어요','경치 좋네요','사진 찍고 갈게요','좋은 여행 되세요'].forEach(s=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.onclick=()=>{speak(s);cx();};$('cq').append(b);});
if(window.visualViewport){const f=()=>{box.style.bottom=Math.max(0,innerHeight-visualViewport.height-visualViewport.offsetTop)+'px';};visualViewport.addEventListener('resize',f);visualViewport.addEventListener('scroll',f);}
// 짧게 누르면 사람 고르기, 끌면 걷기
let dn=null;el.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY,t:performance.now()};shut();if(!box.hidden)cx();});addEventListener('pointerup',e=>{const d=dn;dn=null;if(!d||performance.now()-d.t>380||Math.hypot(e.clientX-d.x,e.clientY-d.y)>10)return;let b=null,m=1e9;[...PE,...AI,SELF].forEach(o=>{if(!o.sc)return;const[a,c,h]=o.sc,q=Math.hypot(e.clientX-a,(e.clientY-c)*.55);if(q<Math.max(30,h*.3)&&q<m){m=q;b=o;}});if(b)open(b);});
// 컴퓨터 여행자: 가까이에 사람이 없을 때 둘까지. 이름표에 컴퓨터라고 적는다
function bots(dt){const n=PE.filter(o=>Math.abs(wrap(o.z-z))<60).length;while(AI.length<2){const k=AI.length,o={ai:1,l:rl(),z:z-(first?9+k*15:48+R()*8),x:(k?-1:1)*(.3+R()*.2),dir:k?-1:1,sp:.8+R()*.35,ph:R()*6,hi:0,v:0,rest:0,nx:8+R()*14};AI.push(o);}first=0;
AI=AI.filter(o=>{const d=wrap(o.z-z);if(o===FO)return true;if(n>1&&Math.abs(d)>14||d>14||d<-62){if(SEL===o)shut();drop(o);return false;}return true;});if(n>1)AI.length=Math.min(AI.length,2);
AI.forEach(o=>{let w;o.nx-=dt;if(o.with){const d=wrap(o.z-z);w=cl(v+d*1.4,-1,16);if(Math.abs(w)<.12)w=0;o.tx=x>0?x-.74:x+.74;if(Math.abs(d)>50){o.z=z+3;}}else{o.rest-=dt;if(o.nx<0){o.nx=16+R()*22;o.rest=3+R()*4;if(R()<.6&&Math.abs(wrap(o.z-z))<16){const i=Math.floor((((-z/ZL+.5)%PLC.length)+PLC.length)%PLC.length);const Q=LINES[PLC[i][4]];talk(o,Q[R()*Q.length|0]);}}w=o.rest>0||o.tn>0||SEL===o?0:o.sp*o.dir;const d=wrap(o.z-z);if(Math.abs(d)<2.2&&Math.abs(o.x-x)<.55)o.tx=x>0?-.55:.55;}
o.v+=(w-o.v)*(1-Math.exp(-4*dt));o.z-=o.v*dt;if(o.tx!==undefined)o.x+=(o.tx-o.x)*(1-Math.exp(-2*dt));});}
let first=1;const V=new T.Vector3();
function put(o,wx,wy,wz,H0,W0){V.set(wx,wy+1.78,wz).project(cam);const a=(V.x+1)/2*W0,b=(1-V.y)/2*H0,in1=V.z<1&&a>-60&&a<W0+60;V.set(wx,wy+.85,wz).project(cam);const c=(1-V.y)/2*H0;return in1?[a,b,c]:null;}
return{near:()=>PE.filter(o=>o.sc&&!hush[o.u]&&Math.abs(wrap(o.z-z))<16),me:()=>me.l,push:()=>push(1),say,stay:STAY,tower:TOWER,
// 동행: 내가 따라가거나 나를 따라오는, 가까이 있는 진짜 여행자
mate:()=>PE.find(o=>((FO===o)||o.w===NET.me)&&!hush[o.u]&&Math.abs(wrap(o.tz-z))<30)||null,riding:()=>!!(FO&&!FO.ai&&FO.r===3&&Math.abs(wrap(FO.z-z))<6),rider:()=>PE.some(o=>o.w===NET.me&&o.r===4&&Math.abs(wrap(o.z-z))<8),seat:SEAT,rest(){if(FO)walk(null,1);shut();if(!box.hidden)cx();v=0;push(1);},peers:()=>PE,nameOf,
steer(cz,cx,busy){if(!FO||FO.ai)return null;if(busy){walk(null);return null;}const d=wrap(FO.z-cz);if(Math.abs(d)>70){say(nameOf(FO.l)+' 님이 버스를 타고 멀리 갔어요');walk(null,1);return null;}const car=FO.r===3;if(car&&Math.abs(d)<30)return{v:FO.v||0,x:FO.x,lock:d-(FO.v||0)*g.dt()};let q=cl((FO.v||0)-d*(car?4:1.3),-1.2,car?20:Math.max(4.6,g.vmax()));if(Math.abs(q)<.1)q=0;return{v:q,x:car?FO.x:cl(FO.x>0?FO.x-.74:FO.x+.74,-.6,.6)};},
frame(dt,s){z=s.z;x=s.x;v=s.v;t+=dt;const n=performance.now(),W0=innerWidth,H0=innerHeight;if(n-last>120){last=n;push();}bots(dt);hi=Math.max(0,hi-dt);
PE.forEach(o=>{const age=(n-o.at)/1000;if(age<1.2)o.tz-=o.s*dt;const d=wrap(o.tz-o.z);if(Math.abs(d)>12)o.z=o.tz;else o.z+=d*(1-Math.exp(-6*dt));o.v+=((age<1.2?o.s:0)-o.v)*(1-Math.exp(-6*dt));o.x+=(o.tx-o.x)*(1-Math.exp(-5*dt));});
const A=[...PE,...AI].map(o=>[o,wrap(o.z-z)]).filter(q=>q[1]>-62&&q[1]<6).sort((a,b)=>Math.abs(a[1])-Math.abs(b[1])).slice(0,10),on=new Set(A.map(q=>q[0]));[...PE,...AI].forEach(o=>{if(!on.has(o)){g.rideFor(o,0);g.backFor(o,0);if(o.G)o.G.visible=false;if(o.tg)o.tg.style.opacity=0;if(o.bb)o.bb.style.opacity=0;o.sc=null;}});
// 이름표가 겹치면 가까운 사람 것만 보인다
const used=[],bbs=[],clear=c=>{if(!c)return 0;if(used.some(u=>Math.abs(u[0]-c[0])<118&&Math.abs(u[1]-c[1])<23))return 0;used.push(c);return 1;};A.forEach(([o,d])=>{const wz=z+d;if(!o.tg)tag(o);const wx=pth(wz)+o.x,wy=hg(wz)-(s.bz-wz)**2*.0011,cd=s.bz-wz;g.rideFor(o,cd>1.5?(o.r===3&&(FO===o&&g.riding()||PE.some(q=>q.w===o.id&&q.r===4))?5:o.r):0,o.l.h%2,wx,wy,wz);o.ph+=Math.abs(o.v)*dt*4.1;o.tn=Math.max(0,(o.tn||0)-dt);o.hi=Math.max(0,(o.hi||0)-dt);
let a=-Math.atan2(pth(wz-.6)-pth(wz+.6),1.2)+(o.ai&&(o.v<-.15||o.dir<0&&!o.with)?Math.PI:0);if((o.tn>0||SEL===o)&&Math.abs(o.v)<.5)a=Math.atan2(-(pth(z)+x-wx),-(z-wz));if(o.an0===undefined)o.an0=a;let e=((a-o.an0+Math.PI)%TAU+TAU)%TAU-Math.PI;o.an0+=e*(1-Math.exp(-5*dt));// 등을 보이면 그림, 얼굴이 보이면 입체. 입체는 처음 필요할 때 만든다
const bs=Math.min(1.35,Math.abs(o.v)/2.3*1.25),sz=.95+(o.l.a%5)*.02,ab=Math.abs(((o.an0+Math.PI)%TAU+TAU)%TAU-Math.PI),bk=g.backFor(o,cd>1.5&&!o.r&&ab<(o.bv?1.15:.95),o.l,wx,wy,wz,o.ph,bs,sz);o.bv=bk;const show=cd>1.5&&!o.r&&!bk;if(show&&!o.G){o.G=person(outfit(o.l,winter));o.G.scale.setScalar(sz);}if(o.G)o.G.visible=show;if(show){o.G.position.set(wx,wy,wz);o.G.rotation.y=o.an0;gait(o.G,o.ph,bs,t+o.l.a,o.hi);}
const c=cd>1.5?put(o,wx,wy,wz,H0,W0):null;o.sc=c&&[c[0],c[2],(c[2]-c[1])*2];const far=cl((20-cd)/5,0,1)*(clear(c)?1:0);o.tg.style.opacity=c?far*.95:0;if(c)o.tg.style.transform=`translate(-50%,-100%) translate(${c[0].toFixed(1)}px,${c[1].toFixed(1)}px)`;bub(o,c,dt,26);});
SELF.l=me.l;const c=s.mm>.5?put(SELF,pth(z)+x,s.y,z,H0,W0):[W0/2,H0*.7,0];SELF.sc=s.mm>.5&&c?[c[0],c[2],(c[2]-c[1])*2]:null;bub(SELF,c,dt,4);function bub(o,c,dt,up){if(!o.bb)return;o.bt-=dt;if(o.bt<0){o.bb.remove();o.bb=null;return;}o.bb.style.opacity=c?Math.min(1,o.bt*2):0;if(c){const w=o.bb.offsetWidth/2+8,h=o.bb.offsetHeight+6,a=cl(c[0],w,W0-w);let b=c[1]-up;for(let i=0;i<6;i++){const u=bbs.find(u=>Math.abs(u[0]-a)<u[2]+w-12&&Math.abs(u[1]-b)<h);if(!u)break;b=u[1]-h;}b=Math.max(h+4,b);bbs.push([a,b,w]);o.bb.style.transform=`translate(-50%,-100%) translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`;}}
return hi;},dbg:()=>({me:NET.me,pe:PE.map(o=>({id:o.id,n:nameOf(o.l),d:+wrap(o.z-z).toFixed(2),x:+o.x.toFixed(2),v:+o.v.toFixed(2),w:o.w,sc:o.sc,bb:o.bb&&o.bb.textContent})),ai:AI.map(o=>({n:nameOf(o.l),d:+wrap(o.z-z).toFixed(2),x:+o.x.toFixed(2),v:+o.v.toFixed(2),sc:o.sc,w:!!o.with})),fo:FO&&nameOf(FO.l),me2:SELF.sc})};}
