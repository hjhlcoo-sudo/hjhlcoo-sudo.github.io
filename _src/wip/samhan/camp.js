// 천하 통일 원정: 나라마다 여덟 싸움. 판마다 이기는 법이 다르다. 셈만 있고 화면은 없다
import{FAC,UNIT,BLD,PF,isH}from'./data.js';import{cell,pos,N,HF,dist}from'./game.js';
// 목표 갈래: den 소굴 치기, bea 봉수대 지키기, hold 버티기, flood 물길, tow 망루, raid 기지 없이 기습, boss 적장, conv 군량 호위, cut 군량 빼앗기, kill 모두 물리치기
export const KIND={
den:{n:'소탕',g:o=>`산적 소굴 ${o.n}곳을 쳐요`,h:'첫 부대로 바로 떠나도 돼요. 보물로 군대를 불려요'},
bea:{n:'점령',g:o=>`봉수대 ${o.n}곳을 모두 합쳐 ${o.s}초 지켜요`,h:'빼앗기면 시간이 멈출 뿐, 모은 시간은 그대로예요'},
hold:{n:'수성',g:o=>`${o.s/60}분 동안 본진을 지켜요`,h:'망루와 방패병, 의원이 큰 힘이 돼요'},
flood:{n:'유인',g:o=>`적 ${o.n}부대를 물리쳐요. 물에 휩쓸린 적은 셋으로 세요`,h:'물이 불어날 때까지 여울 앞에서 적을 붙잡아요'},
tow:{n:'축성',g:o=>`망루 ${o.n}채를 세우고 ${o.s/60}분까지 지켜요`,h:'쇠를 캐는 백성을 늘려요. 무너진 망루는 세지 않아요'},
raid:{n:'기습',g:o=>`적의 건물 ${o.n}채를 무너뜨려요`,h:'본진이 없어요. 셋을 무너뜨릴 때마다 지원군이 와요'},
boss:{n:'결전',g:o=>`적장이 이끄는 물결 ${o.n}번을 꺾어요`,h:'장수를 먼저 쓰러뜨리면 돼요'},
conv:{n:'호위',g:o=>`군량 수레 ${o.of}대 가운데 ${o.n}대를 데려다줘요`,h:'부대가 곁에 있고 적이 없어야 수레가 나아가요'},
cut:{n:'습격',g:o=>`지나가는 군량 수레 ${o.n}대를 빼앗아요`,h:'수레 자리는 작은 지도에 보여요. 기병이 빨라요'},
kill:{n:'통일',g:o=>'맞서는 나라를 모두 무너뜨려요',h:'다른 나라끼리도 서로 싸워요'}};
const S=(n,y,d,m,e,k,o,par)=>({n,y,d,m,e,ob:{k,...o},par});
export const ROAD={
0:[S('국내성의 아침','','압록강 가의 산길에 도적이 들끓어요. 길을 열고 첫 군대를 모아요.',0,[],'den',{n:4},5),
S('요동 봉수대','','먼 벌판의 불빛을 먼저 쥐는 쪽이 싸움을 이끌어요.',0,[3],'bea',{n:3,s:70},7),
S('살수의 물길','612년','을지문덕이 큰 군대를 물리친 강이에요. 여기서는 당 군대가 상대를 맡아요.',1,[3],'flood',{n:70},8),
S('천리장성','631년부터','서쪽 국경에 긴 성을 쌓던 때예요. 쌓는 동안에도 적은 와요.',2,[3],'tow',{n:10,s:300},7),
S('숲길 기습','','본진을 떠나 적의 군영을 등 뒤에서 쳐요.',3,[3],'raid',{n:12},6),
S('안시성','645년','석 달 가까이 버텨 큰 군대를 돌려보낸 성이에요.',2,[3],'hold',{s:420},7),
S('사수의 겨울','662년','얼어붙은 강가에서 적장들을 맞아요.',1,[3],'boss',{n:4},7),
S('삼한의 주인','','진짜 지도 위에서 마지막 싸움을 벌여요.',4,[1,3],'kill',{},14)],
1:[S('한강 나루','','나루를 오가는 배를 노리는 도적부터 몰아내요.',0,[],'den',{n:4},5),
S('벽골 들녘','','드넓은 논을 지키려면 봉수대가 필요해요.',0,[2],'bea',{n:3,s:70},7),
S('대야성 가는 길','642년','신라의 큰 성을 빼앗은 싸움이에요. 불수레를 이끌고 가요.',3,[2],'raid',{n:12,add:['fcart','fcart','fcart','fcart']},6),
S('고갯길 습격','','산길을 지나는 신라의 군량을 끊어요.',0,[2],'cut',{n:10,of:18},8),
S('사비 나루','660년','바다를 건너온 큰 군대를 강가에서 막아요.',1,[3],'hold',{s:420},7),
S('황산벌','660년','계백의 군대가 네 번 싸워 네 번 이겼다고 전하는 벌판이에요.',0,[2],'boss',{n:4},7),
S('임존성 군량길','660년','다시 일어선 사람들이 모인 산성으로 군량을 날라요.',2,[3],'conv',{n:3,of:5},6),
S('바다를 잇는 나라','','진짜 지도 위에서 마지막 싸움을 벌여요.',4,[2,3],'kill',{},14)],
2:[S('서라벌의 새벽','','젊은 낭도들이 도적을 쫓아 첫 공을 세워요.',0,[],'den',{n:4},5),
S('삼년산성','470년','세 해에 걸쳐 쌓았다고 이름 붙은 산성이에요.',2,[0],'tow',{n:10,s:300},7),
S('단풍숲 봉수대','','숲길 끝의 불빛을 백제보다 먼저 차지해요.',3,[1],'bea',{n:3,s:70},7),
S('대야성의 장수들','648년','김유신이 백제 장수 여덟을 사로잡았다고 전하는 곳이에요.',0,[1],'boss',{n:4},7),
S('평양 군량길','662년','한겨울 적진을 뚫고 군량을 나른 길이에요.',2,[0],'conv',{n:3,of:5},6),
S('매소성','675년','당의 큰 군대가 머물던 성을 쳐요. 말도 많이 얻었다고 해요.',0,[3],'raid',{n:12},6),
S('기벌포','676년','강어귀로 들어오는 당 군대를 끝까지 막아요.',1,[3],'hold',{s:420},7),
S('삼한을 하나로','','진짜 지도 위에서 마지막 싸움을 벌여요.',4,[1,0],'kill',{},14)],
3:[S('장안길의 도적','','비단을 나르는 길부터 열어요.',0,[],'den',{n:4},5),
S('요동길 봉수대','','먼 길을 가려면 불빛을 이어야 해요.',0,[0],'bea',{n:3,s:70},7),
S('끝없는 군량길','','먼 싸움은 군량이 먼저예요. 수레를 지켜요.',0,[0],'conv',{n:3,of:5},6),
S('숲속 군영','','경기병을 앞세워 숲속 군영을 덮쳐요.',3,[0],'raid',{n:12,add:['tcav','tcav','tcav']},6),
S('안시성 앞 토산','645년','성을 내려다보려고 흙산을 쌓던 싸움이에요. 망루로 바꾸어 만들었어요.',2,[0],'tow',{n:10,s:300},7),
S('고구려의 수레','','고구려 산성으로 들어가는 군량을 끊어요.',0,[0],'cut',{n:10,of:18},8),
S('백강 어귀','663년','왜에서 온 장수들과 강어귀에서 맞서요.',1,[5],'boss',{n:4},7),
S('동쪽 끝까지','','진짜 지도 위에서 마지막 싸움을 벌여요.',4,[0,2],'kill',{},14)],
5:[S('아스카의 산길','','도읍으로 오는 길목의 도적을 몰아내요.',0,[],'den',{n:4},5),
S('쓰시마 봉수대','664년','바다 건너를 살피려고 섬마다 봉수를 두던 때예요.',0,[2],'bea',{n:3,s:70},7),
S('숲길 상륙','','배에서 내려 숲 너머 군영을 쳐요.',3,[2],'raid',{n:12},6),
S('미즈키 둑','664년','물을 채운 긴 둑으로 적을 막으려던 곳이에요.',1,[3],'tow',{n:10,s:300},7),
S('나루의 군량','','나루에 내린 군량을 산성까지 날라요.',2,[2],'conv',{n:3,of:5},6),
S('백강 어귀','663년','당의 배가 밀려오는 강어귀에서 버텨요.',1,[3],'hold',{s:420},7),
S('네 갈래 깃발','','당의 장수들이 차례로 몰려와요.',0,[3],'boss',{n:4},7),
S('바다 건너 천하','','진짜 지도 위에서 마지막 싸움을 벌여요.',4,[2,1],'kill',{},14)],
6:[S('구지봉 아래','','쇠를 나르는 길목의 도적부터 몰아내요.',0,[],'den',{n:4},5),
S('쇠 나루의 불빛','','쇠를 실은 배가 오가는 물가에 봉수대를 이어요.',0,[2],'bea',{n:3,s:70},7),
S('바닷가 여덟 나라','209년','바닷가의 여덟 나라가 함께 쳐들어왔다고 전해요. 여기서는 왜 군대가 상대를 맡아요.',1,[5],'hold',{s:420},7),
S('덩이쇠 실은 수레','','산길을 넘어 덩이쇠를 날라요.',2,[2],'conv',{n:3,of:5},6),
S('황산강의 매복','115년','강을 건너던 신라 군대를 숲에 숨어 기다렸다고 전하는 곳이에요.',1,[2],'flood',{n:70},8),
S('산마다 쌓은 성','514년','대가야가 성을 쌓고 봉수를 두었다고 전하는 때예요.',2,[1],'tow',{n:10,s:300},7),
S('관산성','554년','백제와 손잡고 신라에 맞선 큰 싸움이에요.',0,[2],'boss',{n:4},7),
S('쇠의 나라','','진짜 지도 위에서 마지막 싸움을 벌여요.',4,[2,1],'kill',{},14)],
7:[S('쇠를 다루던 사람들','','돌궐 사람들은 쇠를 잘 다루었다고 전해요. 산길의 도적부터 몰아내요.',0,[],'den',{n:4},5),
S('초원의 샘','','물과 풀이 있는 곳을 먼저 쥐어야 말을 먹여요.',0,[3],'bea',{n:3,s:70},7),
S('신성 앞 벌판','551년','고구려의 신성을 에워쌌던 해예요. 성에서 나온 장수들을 맞아요.',0,[0],'boss',{n:4},7),
S('말을 달려 단숨에','552년','초원의 옛 주인을 꺾고 나라를 세운 해예요. 여기서는 당 군대가 상대를 맡아요.',3,[3],'raid',{n:12},6),
S('비단길의 수레','','먼 길을 가는 군량 수레를 덮쳐요.',0,[3],'cut',{n:10,of:18},8),
S('위수의 다리','626년','도읍 가까운 강가까지 말을 몰고 갔던 해예요.',1,[3],'flood',{n:70},8),
S('다시 모인 깃발','682년','흩어졌던 사람들이 다시 나라를 세우던 때예요. 아직 작은 본영을 지켜요.',2,[3],'hold',{s:420},7),
S('초원의 끝까지','','진짜 지도 위에서 마지막 싸움을 벌여요.',4,[0,3],'kill',{},14)]};
// 상: 한 판 이길 때마다 셋 가운데 하나. 원정 내내 이어진다
export const BOON={
gold:{n:'든든한 곳간',d:'싸움마다 곡식 250과 쇠 150을 더 갖고 시작해요',i:'house',mx:3},
men:{n:'따르는 백성',d:'싸움마다 백성 셋이 더 있어요',i:'worker',mx:2},
vet:{n:'고참 부대',d:'싸움마다 정예 세 부대가 처음부터 함께해요',i:'sp',mx:3},
hero:{n:'장수의 무예',d:'함께 가는 장수가 한 등급 높게 시작해요',i:'h0',mx:3},
hero2:{n:'새 장수',d:'장수가 한 명 더 함께 가요',i:'h1',mx:2},
cap:{n:'도성의 기틀',d:'처음부터 도성이라 정예를 바로 길러요',i:'hall',mx:1},
...Object.fromEntries([['spear','창술 단련','창병과 낭도의 체력과 공격이 25% 올라요','camp'],['bow','불화살','활과 쇠뇌의 공격이 22% 올라요','bow'],['cav','준마','말 탄 부대가 15% 빠르고 세져요','stable'],['heal','종군 의원','쉬는 부대가 조금씩 회복해요','medic'],['quick','속성 훈련','모든 부대가 20% 빨리 나와요','camp'],['wall','굳센 성벽','건물이 받는 피해가 30% 줄어요','tower'],['farm','풍년','곡식을 20% 더 거둬요','house']].map(([k,n,d,i])=>['p_'+k,{n,d,i,mx:2}]))};
export function offer(b,st,R=Math.random){const c={};b.forEach(k=>c[k]=(c[k]||0)+1);const L=Object.keys(BOON).filter(k=>(c[k]||0)<BOON[k].mx&&(k!=='cap'||st>=3)),O=[];while(O.length<3&&L.length)O.push(L.splice(R()*L.length|0,1)[0]);return O;}
// 한 판을 여는 값
export function stageOpt(f,i,lv,b,seed){const s=ROAD[f][i],w=s.m===4,F=[f,...s.e],one=['bea','raid','boss','flood','hold','tow','cut','conv'].includes(s.ob.k);return{seed,map:s.m,players:F.map((q,j)=>({f:q,ai:j>0,lv,start:w?PF.indexOf(q):j?(one?2:j):0})),ms:{f,i,lv,b:[...b]}};}
const hy=Math.hypot,DF=[.6,1.2,1.9],DN=[.5,.7,1.05];
function wipe(g,o,all){g.b.forEach(b=>{if(b.o===o){b.hp=0;g.raze(b);}});g.b=g.b.filter(b=>b.hp>0);g.u=g.u.filter(u=>u.o!==o);g.pl[o].pop=0;}
// 열린 칸 가운데 가장 가까운 자리(목적지까지 길이 있는 곳)
function open(g,x,z,F){const i=cell(x),j=cell(z);for(let r=0;r<16;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const I=i+a,J=j+b;if(I<3||J<3||I>=N-3||J>=N-3)continue;const c=J*N+I;if(!g.blk[c]&&g.map.T[c]===0&&(!F||F[c]<1e8))return[pos(I),pos(J)];}return[x,z];}
function squad(g,o,L,x,z,F,f){return L.map((k,i)=>{const p=open(g,x+(i%5-2)*2.8,z+((i/5|0)-1)*2.8,F),u=g.addU(k,o,...p);if(f)f(u);return u;});}
// 물결 하나를 꾸린다. 뒤로 갈수록 센 부대가 섞인다
function troopList(f,pw,k){const B=k=>UNIT[k].at,U=FAC[f].U,cv=U.find(q=>B(q)==='stable'),sg=U.find(q=>B(q)==='works'),el=U.filter(q=>/^(sp|el)\d/.test(q)),a=FAC[f].S[0],L=[];if(k>=4&&pw>14){L.push(sg);pw-=3;}if(k>=2&&pw>8){L.push('medic');pw--;}for(let i=0;pw>0;i++){const r=i%6,q=r<2?a:r===2?'bow':r===3?(k>=1?cv:a):r===4?(k>=3?el[i%el.length]:'shield'):(k>=2?'bow':a);L.push(q);pw-=UNIT[q].p;}return L;}
const goal=(g,u)=>{let b=null,m=1e9;for(const q of g.b)if(q.o===0){const d=dist(q,u);if(d<m){m=d;b=q;}}if(!b)for(const q of g.u)if(q.o===0){const d=dist(q,u);if(d<m){m=d;b=q;}}return b;};
const march=(g,u)=>{const b=goal(g,u);if(b)u.or={t:'go',x:b.x+(Math.random()-.5)*7,z:b.z+(Math.random()-.5)*7,am:1};};
export function wave(g,s,k,pw,boss){const o=1,M=g.ms,E=g.u.filter(u=>u.o===o).length;if(E>95)return[];const st=g.map.START[s],n=hy(...st),x=st[0]*.94,z=st[1]*.94,L=troopList(g.pl[o].f,pw*M.df,k);if(boss)L.unshift(boss);const F=g.field(...g.map.START[0]);const U=squad(g,o,L,x,z,F);U.forEach(u=>march(g,u));g.emit('march',g.pl[o],{o:0});return U;}
const lead=f=>FAC[f].U.filter(isH);
export function msInit(g){const o=g.o.ms,s=ROAD[o.f][o.i],ob=s.ob,k=ob.k,p=g.pl[0],b=o.b||[],c=q=>b.filter(x=>x===q).length,M=g.ms={k,n:0,N:ob.n||0,tt:0,w:0,at:1e9,df:(k==='raid'||k==='conv'?DN:DF)[o.lv]*(1+o.i*.04),fl:0,mk:[],got:0,lost:0,j:0};const nob=k==='raid'||k==='conv',scr=['hold','flood','tow','boss','cut','raid','conv'].includes(k),st=g.map.START[0],h={x:st[0],z:st[1]},n=hy(h.x,h.z)||1,fx=h.x-h.x/n*11,fz=h.z-h.z/n*11;
if(nob){wipe(g,0);p.nob=1;p.cap=200;p.g=p.ir=0;}
if(scr){if(k==='raid')g.u=g.u.filter(u=>u.o!==1);else wipe(g,1);g.pl[1].scr=1;g.pl[1].pop=0;}
// 가져온 상
p.g+=nob?0:250*c('gold');p.ir+=nob?0:150*c('gold');for(const q of b)if(q.startsWith('p_'))p.pk[q.slice(2)]=(p.pk[q.slice(2)]||0)+1;if(c('cap'))p.up.cap=1;if(!nob)for(let i=0;i<3*c('men');i++){const w=g.addU('worker',0,h.x+Math.cos(i*1.7)*6.5,h.z+Math.sin(i*1.7)*6.5);g.auto(w,i%3===2?1:0);}
const H=lead(o.f).slice(0,(nob?2:o.i>0?1:0)+c('hero2')),el=FAC[o.f].U.filter(q=>/^(sp|el)\d/.test(q));let L=[...H];for(let i=0;i<3*c('vet');i++)L.push(el[i%2]);
if(nob){const a=FAC[o.f].S[0],cv=FAC[o.f].U.find(q=>UNIT[q].at==='stable');L.push(a,a,a,a,'shield','shield','bow','bow','bow','bow',cv,cv,el[0],el[0],el[1],'medic','medic',...(ob.add||[]));if(k==='raid')L.push('drum',FAC[o.f].U.find(q=>UNIT[q].at==='works'));if(o.lv===0)L.push(a,a,el[0],'bow','medic');}
const lv=(o.i/3|0)+c('hero');squad(g,0,L,fx,fz,null,u=>{if(isH(u.k))for(let i=0;i<Math.min(4,lv);i++){u.lv=(u.lv||0)+1;u.mx*=1.16;u.hp=u.mx;u.am=1+.16*u.lv;}});
if(k==='den'){M.at=95;M.n0=0;}if(k==='bea')M.N=ob.s;if(k==='hold'){M.N=ob.s;M.at=60;}if(k==='flood')M.at=70;if(k==='tow')M.at=75;if(k==='boss')M.at=85;if(k==='cut'){M.at=50;M.left=ob.of;}
if(k==='raid')base(g,ob);if(k==='conv')carts(g,ob,fx,fz);g.vis();}
// 기습: 다 지어 놓은 적의 군영과 지키는 부대
function base(g,ob){const h=g.b.find(b=>b.o===1&&b.k==='hall'),M=g.ms,f=g.pl[1].f,B=FAC[f].B.filter(k=>k!=='hall'&&k!=='port');let L=['camp','house','tower','stable','house','smith','camp','house','tower','works','clinic','house','stable','house','tower','house','camp'];L=L.filter(k=>B.includes(k));g.pl[1].cap=300;let q=0;for(let i=cell(h.x-30);i<=cell(h.x+30);i++)for(let j=cell(h.z-30);j<=cell(h.z+30);j++){const c=j*N+i;if(g.map.T[c]===3&&hy(pos(i)-h.x,pos(j)-h.z)<30)g.map.T[c]=g.blk[c]=0;}g.ver++;for(const k of L)for(let t=0;t<200;t++){const a=q*2.4+Math.random()*1.2,r=9+q*1.35+Math.random()*4+t*.07,x=h.x+Math.cos(a)*r,z=h.z+Math.sin(a)*r;const[X,Z]=g.snap(k,x,z);if(g.canB(k,X,Z,1)){g.addB(k,1,X,Z,1);q++;break;}}
M.tot=g.b.filter(b=>b.o===1).length;const F=g.field(...g.map.START[0]);g.b.filter(b=>b.o===1).forEach((b,i)=>{if(i%2)return;squad(g,1,troopList(f,4.4*M.df+(b.k==='hall'?6:2),i>5?3:1),b.x-b.x/(hy(b.x,b.z)||1)*6,b.z-b.z/(hy(b.x,b.z)||1)*6,F,u=>u.gd=1);});}
// 호위: 수레는 부대가 곁에 있을 때만 굴러간다
function carts(g,ob,x,z){const M=g.ms,D=g.map.START[2],d=hy(...D);M.D=open(g,D[0]-D[0]/d*4,D[1]-D[1]/d*4);const F=g.field(...M.D);squad(g,0,Array(ob.of).fill('cart'),x+2,z+7,F,u=>u.nc=1);M.amb=0;M.F0=F[cell(z)*N+cell(x)];}
function sweep(g){for(const u of g.u){if(u.o!==1||u.gd||u.k==='cart'||u.hp<=0)continue;if(isH(u.k)&&u.sk<=0&&g.near(u.x,u.z,12,q=>q.o===0))g.skill(u);const q=hy(u.x-(u.lx??1e3),u.z-(u.lz??1e3))<.4&&!u.act;u.lx=u.x;u.lz=u.z;if(q&&u.tg){u.tg=null;u.or={t:'idle'};}if(u.or.t==='idle'&&!u.tg&&!u.esc)march(g,u);}}
const win=g=>{g.over={win:1};},lose=(g,why)=>{g.ms.why=why;g.over={win:0};};
export function msStep(g,dt){const M=g.ms,o=g.o.ms,ob=ROAD[o.f][o.i].ob,k=M.k,t=g.t;M.tt-=dt;if(M.tt>0||g.over)return;M.tt=.5;if((M.j=(M.j+1)%4)===0&&g.pl[1].scr)sweep(g);const foes=g.pl.filter(p=>p.i&&!p.neu);
if(k==='kill'){if(foes.every(p=>p.dead))win(g);const T=foes.filter(p=>!p.dead);M.N=foes.length;M.n=foes.length-T.length;return;}
if(k==='den'){M.n=Math.min(M.N,g.camps.reduce((a,c)=>a+(c.n>1||!c.L.length?1:0),0));M.mk=g.camps.filter(c=>c.n<2&&c.L.length).map(c=>[c.x,c.z]).sort((a,b)=>hy(a[0]-g.b[0]?.x,a[1]-g.b[0]?.z)-hy(b[0]-g.b[0]?.x,b[1]-g.b[0]?.z)).slice(0,M.N-M.n);if(t>M.at){M.at=t+70;const c=g.camps.filter(c=>c.L.length)[0];if(c){M.w++;squad(g,g.neu,Array(1+M.w+o.lv).fill('ban'),c.x,c.z,g.field(...g.map.START[0])).forEach(u=>march(g,u));g.emit('march',g.pl[g.neu],{o:0});}}if(M.n>=M.N)win(g);return;}
if(k==='bea'){const n=g.bea.filter(b=>b.o===0).length;M.h=n;if(n>=ob.n)M.n+=.5;M.mk=g.bea.filter(b=>b.o!==0).map(b=>[b.x,b.z]);if(M.n>=M.N||foes[0].dead)win(g);return;}
if(k==='hold'){M.n=t;if(t>M.at){const w=M.w++;M.at=t+Math.max(24,38-w);wave(g,[2,1,2,3][w%4],w,7+w*3.6);}if(t>=M.N)win(g);return;}
if(k==='flood'){M.n=Math.min(M.N,g.pl[1].st.lost+M.fl*2);if(t>M.at){const w=M.w++;M.at=t+(w%2?52:48);wave(g,2,w,8+w*3.8);if(w>1)wave(g,1+w%2*2,w,3+w*1.6);}if(M.n>=M.N)win(g);return;}
if(k==='tow'){M.n=g.b.filter(b=>b.o===0&&b.k==='tower'&&b.pr>=1).length;if(t>M.at){const w=M.w++;M.at=t+40;wave(g,[2,3,1][w%3],w,7+w*4);}if(M.n>=M.N&&t>=ob.s)win(g);return;}
if(k==='boss'){if(M.id&&!g.u.some(u=>u.id===M.id)){M.id=0;M.n++;M.at=Math.min(M.at,t+42);g.emit('goal',0,'적장을 물리쳤어요');}if(M.n>=M.N){win(g);return;}if(t>M.at){const w=M.w++;M.at=1e9;const H=lead(g.pl[1].f),L=wave(g,[2,1,3,2][w%4],w+1,11+w*9,H[w%H.length]),u=L.find(u=>isH(u.k));if(u){u.mx*=1.25+w*.25;u.hp=u.mx;u.bs=1;M.id=u.id;}else M.at=t+15;}const u=g.u.find(u=>u.id===M.id);M.mk=u?[[u.x,u.z]]:[];return;}
if(k==='raid'){M.N=Math.min(ob.n,M.tot);M.n=Math.min(M.N,M.tot-g.b.filter(b=>b.o===1).length);const B=g.b.filter(b=>b.o===1),A=g.u.find(u=>u.o===0);M.mk=A?B.sort((a,b)=>dist(a,A)-dist(b,A)).slice(0,3).map(b=>[b.x,b.z]):[];for(const b of B)if(t-b.hit<1)for(const u of g.u)if(u.gd&&u.or.t==='idle'&&!u.tg&&dist(u,b)<34)u.or={t:'go',x:b.x,z:b.z,am:1};
while(M.got<(M.n/3|0)&&M.n<M.N){M.got++;const a=FAC[o.f].S[0],e=FAC[o.f].U.filter(q=>/^(sp|el)\d/.test(q)),c=g.u.filter(u=>u.o===0&&u.k!=='cart').sort((p,q)=>dist(q,B[0]||q)-dist(p,B[0]||p))[0];if(c)squad(g,0,[a,a,a,'bow','bow','medic',e[0],e[1]],c.x,c.z,g.field(...g.map.START[0]));g.emit('goal',0,'지원군이 왔어요');}if(M.n>=M.N)win(g);return;}
if(k==='conv'){const C=g.u.filter(u=>u.k==='cart'&&u.o===0),D=M.D;for(const u of C){if(hy(u.x-D[0],u.z-D[1])<9){u.hp=0;u.dd=1;M.n++;g.pl[0].pop--;g.emit('goal',0,'수레가 닿았어요 '+M.n+'/'+M.N);continue;}const ok=g.near(u.x,u.z,17,q=>q.o===0&&q.k!=='cart')&&!g.near(u.x,u.z,11,q=>q.o!==0);if(ok&&u.or.t!=='go')u.or={t:'go',x:D[0],z:D[1]};if(!ok&&u.or.t==='go')u.or={t:'idle'};u.hx=undefined;}
if(M.n>=M.N){win(g);return;}const L=C.filter(u=>u.hp>0);if(L.length+M.n<M.N){lose(g,'군량 수레를 너무 많이 잃었어요');return;}const F=g.field(...D),c=L.sort((a,b)=>F[cell(a.z)*N+cell(a.x)]-F[cell(b.z)*N+cell(b.x)])[0];M.mk=[[c.x,c.z],D];const q=1-F[cell(c.z)*N+cell(c.x)]/M.F0;if(q>.12+M.amb*.15&&M.amb<6){const w=M.amb++;let P=null;for(let i=0;i<40&&!P;i++){const a=Math.random()*6.28,r=25+Math.random()*7,X=c.x+Math.cos(a)*r,Z=c.z+Math.sin(a)*r,s=cell(Z)*N+cell(X);if(Math.abs(X)<HF-6&&Math.abs(Z)<HF-6&&!g.blk[s]&&F[s]<1e8&&F[s]<F[cell(c.z)*N+cell(c.x)]+6)P=[X,Z];}P=P||open(g,c.x-20,c.z,F);squad(g,1,troopList(g.pl[1].f,(10+w*4)*M.df,w),P[0],P[1],F).forEach(u=>u.or={t:'go',x:c.x,z:c.z,am:1});g.emit('goal',1,'숨어 있던 적이 나타났어요');if(w===3)squad(g,0,[FAC[o.f].S[0],FAC[o.f].S[0],'bow','medic','shield'],...open(g,c.x-3,c.z+3,F),F);}return;}
if(k==='cut'){const C=g.u.filter(u=>u.k==='cart'&&u.o===1&&u.hp>0),A=g.map.START[1],B=g.map.START[3];if(t>M.at&&M.left>0){const w=M.w++;M.at=t+44;const back=w%2,S=back?B:A,D=back?A:B,F=g.field(...g.map.START[0]);const L=squad(g,1,['cart','cart'],S[0]*.93,S[1]*.93,F,u=>{u.D=[D[0],D[1]];u.or={t:'go',x:D[0],z:D[1]};});M.left-=2;squad(g,1,troopList(g.pl[1].f,(6+w*3)*M.df,w),S[0]*.9,S[1]*.9,F,u=>u.esc=L[0].id);g.emit('goal',1,'군량 수레가 떠났어요');if(w%2)wave(g,2,w,2+w*2.2);}
for(const u of C){if(hy(u.x-u.D[0],u.z-u.D[1])<11){u.hp=0;M.lost++;}else if(u.or.t!=='go')u.or={t:'go',x:u.D[0],z:u.D[1]};}for(const u of g.u)if(u.esc&&!u.tg){const c=C.find(c=>c.id===u.esc)||C.find(c=>dist(c,u)<30);if(c){u.esc=c.id;u.or={t:'go',x:c.x+(u.id%5-2)*1.6,z:c.z+(u.id%3-1)*2.4,am:1};}else u.esc=0;}
M.mk=C.map(u=>[u.x,u.z]);M.n=Math.min(M.N,(M.w*2)-M.lost-C.length);if(M.n>=M.N){win(g);return;}if(M.left<=0&&C.length+M.n<M.N)lose(g,'군량 수레가 거의 다 지나갔어요');}}
const ms=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+':'+String(s%60).padStart(2,'0');};
// 위쪽에 늘 보이는 목표 한 줄
export function msText(g){const M=g.ms,k=M.k,n=`${M.n}/${M.N}`;return{den:`산적 소굴 치기 ${n}`,bea:`봉수대 ${M.h||0}/3 · 지킨 시간 ${M.n|0}/${M.N}초`,hold:`본진 지키기 ${ms(M.N-g.t)}`,flood:`물리친 적 ${n}`+(g.flood?' · 물이 불어났어요':''),tow:`망루 ${n}`+(g.t<300?' · '+ms(300-g.t)+' 더 지키기':M.n<M.N?' · 어서 세워요':''),raid:`적의 건물 ${n}`,boss:`적장 ${n}`+(M.id?' · 적장이 왔어요':M.at<1e8?' · 다음 '+ms(M.at-g.t):''),conv:`닿은 수레 ${n}`,cut:`빼앗은 수레 ${n}`,kill:`무너뜨린 나라 ${n}`}[k];}
