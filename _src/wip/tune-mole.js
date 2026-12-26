/* 졸졸 두더지 점검 봇: 판마다 정답 길(s)을 그대로 파서 이기는지 본다.
   node _src/wip/tune-mole.js [첫 판] [끝 판]   J=3 을 붙이면 길을 3칸까지 흔들어 여섯 번 더 해 본다(3=꽃씨 셋, t 시간 넘김, d 물 모자람, a 개미집)
   FLIP=1 좌우로 뒤집은 판, SET=dy 오늘의 물길 */
const fs=require('fs'),P=__dirname,F=['/store/240-mole.html','/wip/240-mole.html'].map(f=>P+'/..'+f).find(f=>fs.existsSync(f)),H=fs.readFileSync(F,'utf8');eval(H.slice(H.indexOf('/*CORE*/'),H.indexOf('/*END*/')));
const src=H;
function play(l,o={}){const L=parse(l),g=newGame(L);if(o.j){const R=rng(o.j*77);L.s=L.s.map(a=>a.map((v,i)=>i&&i>2?v+(R()-.5)*2*(o.J||3):v))}const st=L.s.map(a=>({t:a[0],p:a.slice(1),i:0,u:0}));const T0=Date.now();
 for(let f=0;f<60*(o.sec||25);f++){const s=st.find(s=>s.i<s.p.length/2-1);if(s&&g.t>=s.t&&g.t>=(g.nx0||0)){let m=(o.sp||70)/60;while(m>1e-6&&s.i<s.p.length/2-1){const x1=s.p[s.i*2],y1=s.p[s.i*2+1],x2=s.p[s.i*2+2],y2=s.p[s.i*2+3],l=Math.hypot(x2-x1,y2-y1),a=s.u,b=Math.min(l,s.u+m);dig(g,x1+(x2-x1)*a/l,y1+(y2-y1)*a/l,x1+(x2-x1)*b/l,y1+(y2-y1)*b/l);m-=b-a;s.u=b;if(b>=l){s.i++;s.u=0;if(s.i>=s.p.length/2-1)g.nx0=g.t+.35}}}step(g,1/60);g.ev=[];if(g.end&&g.endT>.2&&!o.free)break}
 g.ms=Date.now()-T0;return g}
module.exports={play,LV,parse,flip,src};
if(require.main===module){const A=+process.argv[2]||1,B=+process.argv[3]||LV.length;const Z=process.env.SET==='dy'?DY:LV;for(let i=A;i<=Math.min(B,Z.length);i++){const g=play(process.env.FLIP?flip(Z[i-1]):Z[i-1]);console.log(String(i).padStart(2),g.win?'승':'패 '+(g.why||'시간'),'씨',g.seeds.map(s=>s.on).join(''),'물',g.tot,'필요',g.need,'남음',left(g),'작물',g.goals.map(q=>q.got+'/'+q.need).join(' '),'개미',g.ants.map(a=>a.c).join(),'돌',g.hot.map(a=>a.n).join(),g.t.toFixed(1)+'s',g.ms+'ms',g.win||!g.n?(process.env.J?'흔들 '+[1,2,3,4,5,6].map(j=>{const q=play(Z[i-1],{j,J:+process.env.J,sp:50,sec:18});return q.win?q.seeds.filter(s=>s.on).length:(q.why||'t')[0]}).join(''):''):'있는곳 '+[0,1,2].map(k=>{const i=k*Math.floor(g.n/3);return Math.round(g.x[i])+','+Math.round(g.y[i])}).join(' '))}}
