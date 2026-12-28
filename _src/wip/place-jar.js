/* 졸졸 두더지 보물단지 자리 찾기: 정답 길에서 살짝 벗어난 곳을 골라, 길을 조금 돌리거나 가지를 내서 꽃 셋·작물·단지가 모두 되는 자리만 남긴다.
   node _src/wip/place-jar.js <lv|dy> [첫] [끝]  → 한 줄에 '번호 x y 필요 | 점검에 쓴 길(JSON)'. 결과는 게임의 JR/JD 표와 test/mole-jars.json 에 넣는다 */
const T=require('./tune-mole.js'),fs=require('fs'),{play,src}=T;eval(src.slice(src.indexOf('/*CORE*/'),src.indexOf('/*END*/')));
const Z=process.argv[2]==='dy'?DY:LV,A=+process.argv[3]||1,B=Math.min(+process.argv[4]||Z.length,Z.length);
const sd=(x,y,a)=>segD(x,y,a[0],a[1],a[2],a[3]);
const str=s=>s.map(a=>'|s '+a.map(v=>Math.round(v*10)/10).join(' ')).join('');
for(let n=A;n<=B;n++){const t=Z[n-1],bare=t.split('|').filter(q=>q.trim()[0]!=='s').join('|'),L=parse(t),R=rng(n*31+5),g0=newGame(L),spare=g0.tot-g0.need,want=Math.max(8,Math.min(16,Math.round(spare*.16)));
 const segs=[];L.s.forEach((a,si)=>{for(let i=1;i+3<a.length;i+=2)segs.push([a[i],a[i+1],a[i+2],a[i+3],si,i])});
 const pts=[...L.f.map(a=>[a[0],a[1],7.5]),...L.n.map(a=>[a[0],a[1],a[2]+7]),...L.h.map(a=>[a[0],a[1],a[2]+7]),...L.b.map(a=>[a[0],a[1],a[2]+8]),...L.j.map(a=>[a[0],a[1],11]),...L.p.flatMap(a=>[[a[0],a[1],10],[a[2],a[3],10]]),...L.g.map(a=>[a[0],a[1]-2,16]),...L.w.concat(L.m).map(a=>[a[0],a[1],a[2]+8]),...L.e.map(a=>[a[0],a[1],12]),...L.d.map(a=>[a[4],a[5],12])],
 rk=[...L.k,...L.a,...L.d.map(a=>[a[0]-a[2]/2,a[1],a[0]+a[2]/2,a[1],a[3]/2]),...L.o.map(a=>[a[0]-a[2]/2,a[1],a[0]+a[2]/2,a[1],a[3]/2])];
 const clr=(a,m)=>{const N=Math.ceil(Math.hypot(a[2]-a[0],a[3]-a[1])/2)+1;for(let i=0;i<=N;i++){const x=a[0]+(a[2]-a[0])*i/N,y=a[1]+(a[3]-a[1])*i/N;if(rk.some(k=>sd(x,y,k)<k[4]+m)||L.n.some(k=>Math.hypot(x-k[0],y-k[1])<k[2]+m+1)||L.h.some(k=>Math.hypot(x-k[0],y-k[1])<k[2]+m)||L.b.some(k=>Math.hypot(x-k[0],y-k[1])<k[2]+m))return 0}return 1};
 const C=[];for(let y=42;y<=128;y+=3)for(let x=9;x<=91;x+=3){if(pts.some(p=>Math.hypot(x-p[0],y+1-p[1])<p[2])||rk.some(k=>sd(x,y+2,k)<k[4]+7)||L.c.some(k=>sd(x,y,k)<k[4]+7))continue;const d=Math.min(...segs.map(s=>Math.min(sd(x,y-2,s),sd(x,y+4,s))));if(d<9.5||d>26)continue;C.push([x,y,d])}
 C.sort((a,b)=>Math.abs(a[2]-14)+R()*7-(Math.abs(b[2]-14)+R()*7));let best=null,tr=0;
 out:for(const [x,y] of C.slice(0,60)){const tt=bare+`|t ${x} ${y} ${want}`,J=[x,y-2.5],ways=[];
  for(const s of segs){const a=[s[0],s[1]],b=[s[2],s[3]];const sl=(p,q)=>(q[1]-p[1])/(Math.abs(q[0]-p[0])+4);
   if(sl(a,J)>.24&&sl(J,b)>.24&&clr([...a,...J],3.4)&&clr([J[0],J[1],...b],3.4)){const w=L.s.map(q=>q.slice());w[s[4]].splice(s[5]+2,0,...J);ways.push(w)}
   for(const u of [.3,.6,.9]){const p=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];if(sl(p,J)>.45&&Math.hypot(p[0]-J[0],p[1]-J[1])<26&&clr([...p,...J],3.4)){const w=L.s.map(q=>q.slice());w.unshift([L.s[s[4]][0],...p,...J]);ways.push(w)}}}
  for(const w of ways.slice(0,5)){if(++tr>70)break out;const q=play(tt+str(w),{sp:70,sec:22});if(!q.win||q.seeds.some(s=>!s.on)||!q.jars[0].full)continue;let k=0;for(let j=1;j<=4;j++){const z=play(tt+str(w),{j,J:1.6,sp:60,sec:20});if(z.win&&z.jars[0].full&&z.seeds.filter(s=>s.on).length>1)k++}
   if(k<3)continue;const base=play(tt+str(L.s),{sec:20});if(!base.win||base.seeds.some(s=>!s.on))continue;best={x,y,w,k,free:base.jars[0].full};if(!best.free&&k>3)break out;}
 }
 console.log(n+'\t'+(best?`${best.x} ${best.y} ${want}`:'-')+'\t'+(best?best.k+(best.free?'F':''):'')+'\t'+tr+'\t'+JSON.stringify(best?best.w:[]));
}
