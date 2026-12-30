// 전적과 공훈: 나라마다 이기고 진 수, 난이도마다 가장 빠른 승리, 이어 이긴 수, 최근 열 판, 공훈 열여덟. 내 기기에만 남는다(samhan_book)
// 셈에는 끼지 않는다. 한 판 동안 센 것은 g.dc(저장에 들어감). 원정은 이긴 수에 넣지 않고, 판 중에 얻는 공훈만 넣는다
import{PF,MAPS,LV,FAC}from'./data.js';
let B={};try{B=JSON.parse(localStorage.getItem('samhan_book')||'{}')||{};}catch(e){}
for(const k of['f','m','d'])if(!B[k]||typeof B[k]!=='object')B[k]={};if(!Array.isArray(B.L))B.L=[];B.s=B.s|0;B.b=B.b|0;
let old=null;const put=()=>{try{localStorage.setItem('samhan_book',JSON.stringify(B));}catch(e){}};
export const book=()=>B,ms=t=>(t/60|0)+'분 '+String(t%60|0).padStart(2,'0')+'초';
const QUICK=360,FEW=10,nF=()=>PF.filter(i=>B.f[i]?.w).length,nM=()=>MAPS.filter(m=>B.m[m.k]).length,fast=()=>Math.min(...PF.flatMap(i=>(B.f[i]?.t||[]).filter(t=>t>0)),1e9);
// [열쇠, 이름, 하는 법, 지금까지]
export const DEED=[
['win','첫 깃발','한 판 이기기'],
['camp','산길 지킴이','한 판에 산적 소굴 셋 비우기'],
['gate','다시 세운 문','옛 성문을 우리 것으로 만들기'],
['trade','첫 거래','떠돌이 상인에게 물건 사기'],
['tiger','산의 벗','호랑이와 친해지기'],
['raid','백성 지킴이','백성을 노리는 습격대를 모두 물리치기'],
['quick','번개 출정','6분 안에 이기기',()=>fast()<1e9?'가장 빠른 승리 '+ms(fast()):''],
['hero','이름난 장수','장수를 5등급까지 키우기'],
['mess','난전의 승자','난전에서 마지막까지 남기'],
['ally','어깨동무','동맹과 함께 이기기'],
['few','아껴 싸우기','부대를 열 아래로 잃고 이기기'],
['wreck','갯벌의 보물','달맞이 갯벌에서 난파선 건지기'],
['back','다시 일어서다','2분 앞으로 돌아가서 이기기'],
['s3','거침없이','세 판 이어 이기기',()=>B.s?'지금 '+B.s+'판째':''],
['hard','높은 산','어려움에서 이기기'],
['pal','친구와 한 판','친구와 끝까지 겨루기'],
['maps','온 땅을 밟다','모든 전장에서 이기기',()=>nM()+'/'+MAPS.length],
['all','모두의 깃발','모든 나라로 이기기',()=>nF()+'/'+PF.length]];
export const nD=()=>DEED.filter(q=>B.d[q[0]]).length;
const got=k=>{if(B.d[k])return null;B.d[k]=Date.now();return DEED.find(q=>q[0]===k);};
// 판 중에 일어난 일. 새 공훈이면 돌려준다
export function note(g,me,[k,a,b]){let d='';if(k==='loot'&&b[0]===me&&b[3]===1){const c=g.dc||(g.dc={camp:0});if(++c.camp>=3)d='camp';}else if(k==='gate'&&a==='up'&&b.o===me)d='gate';else if(k==='trader'&&a==='sold'&&b.o===me)d='trade';else if(k==='tiger'&&a==='friend'&&b.o===me)d='tiger';else if(k==='raidend'&&b[0]===me&&b[1])d='raid';else if(k==='level'&&a.o===me&&a.lv>=4)d='hero';else if(k==='tide'&&a==='wreck'&&b.o===me)d='wreck';
const q=d&&got(d);if(q)put();return q||null;}
// 한 판이 끝났을 때. 비기거나 상대가 떠난 판은 세지 않는다. 돌려주는 값: {best 새 기록, was 옛 기록, nd 새 공훈들, s 이어 이긴 수}
export function done(g,me,lv){old=null;if(g.ms||g.over.why||g.over.w===-1)return{nd:[]};old=structuredClone(B);const w=g.over.win?1:0,p=g.pl[me],mp=!!g.o.mp,f=B.f[p.f]||(B.f[p.f]={w:0,l:0,t:[]}),R={nd:[],s:0},add=k=>{const q=got(k);if(q)R.nd.push(q);};if(mp)add('pal');
if(w){add('win');f.w++;B.s++;B.b=Math.max(B.b,B.s);B.m[g.map.type]=1;const n=g.pl.filter(q=>!q.neu).length;
if(!mp&&!g.hp0){const t=f.t[lv]||0;if(!t||g.t<t){f.t[lv]=Math.max(1,Math.round(g.t));R.best=g.t;R.was=t;}if(g.t<=QUICK)add('quick');if(p.st.lost<FEW)add('few');}
if(g.hp0)add('back');if(n>2)add(g.tm?'ally':'mess');if(!mp&&lv===2)add('hard');if(B.s>=3)add('s3');if(nM()===MAPS.length)add('maps');if(nF()===PF.length)add('all');}else{f.l++;B.s=0;}
R.s=B.s;B.L.unshift({f:p.f,w,t:Math.round(g.t),m:g.map.type,lv:mp?-1:lv,at:Date.now()});B.L.length=Math.min(10,B.L.length);put();return R;}
// 진 판을 2분 앞으로 돌려 다시 하면, 졌다고 적은 것을 지운다
export function undo(){if(!old)return;const d=B.d;B=old;B.d={...B.d,...d};old=null;put();}
// 다음에 해 볼 만한 것. 전장이나 방식이 맞아야 하는 것은 뒤로 미룬다
export const next=()=>DEED.find(q=>!B.d[q[0]]);
const el=(p,t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;p.append(e);return e;};
export function after(p,R){const D=el(p,'div','nb');if(R.best)el(D,'b','',R.was?'새 기록! '+ms(R.was)+' → '+ms(R.best):'첫 기록 '+ms(R.best));if(R.s>1)el(D,'b','',R.s+'판 이어 이겼어요');for(const q of R.nd.slice(0,3))el(D,'b','d','새 공훈: '+q[1]);if(R.nd.length>3)el(D,'b','d','그 밖의 새 공훈 '+(R.nd.length-3)+'개');const n=next();if(n)el(D,'span','','다음 공훈 · '+n[2]);if(!D.children.length)D.remove();}
export function page(C,o,k){C.innerHTML='';const W=PF.reduce((s,i)=>s+(B.f[i]?.w||0),0),L=PF.reduce((s,i)=>s+(B.f[i]?.l||0),0);
if(k==='r'){const S=el(C,'div','rs');[[W,'승리'],[L,'패배'],[B.b,'최고 연승']].forEach(q=>{const d=el(S,'div');el(d,'b','',q[0]);el(d,'span','',q[1]);});
for(const i of PF){const f=B.f[i]||{w:0,l:0,t:[]},r=el(C,'div','rf'+(f.w?'':' no')),m=el(r,'img');m.src=o.th('sp'+i,i);m.alt='';el(r,'b','',FAC[i].n);el(r,'span','',f.w+f.l?f.w+'승 '+f.l+'패':'아직 안 해 봤어요');const T=LV.map((q,j)=>f.t[j]?[q.n,f.t[j]]:0).filter(Boolean);if(T.length){const t=T[T.length-1];el(r,'u','',t[0]+' '+ms(t[1]));}}
el(C,'p','','나라마다 가장 빨리 이긴 시간이에요');}
if(k==='d')for(const q of DEED){const r=el(C,'div','rd'+(B.d[q[0]]?' on':''));el(r,'i','',B.d[q[0]]?'공':'');const d=el(r,'div');el(d,'b','',q[1]);el(d,'span','',q[2]);const s=!B.d[q[0]]&&q[3]&&q[3]();if(s)el(d,'u','',s);}
if(k==='l'){if(!B.L.length)el(C,'p','','아직 끝까지 겨룬 판이 없어요. 원정은 여기에 적지 않아요');for(const q of B.L){const r=el(C,'div','rf'+(q.w?'':' no')),m=el(r,'img');m.src=o.th('sp'+q.f,q.f);m.alt='';el(r,'b','',q.w?'승리':'패배');el(r,'span','',FAC[q.f].n+' · '+(MAPS.find(m=>m.k===q.m)?.n||''));el(r,'u','',(q.lv<0?'친구':LV[q.lv].n)+' '+ms(q.t));const f=o.rp&&o.rp(q);if(f){const b=el(r,'button','','다시 보기');b.onclick=f;}}}}
