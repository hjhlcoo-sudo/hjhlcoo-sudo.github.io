// 옹기종기 모닥불 난이도 점검. node tune-fire.js [판마다 횟수] [--fit] [--range=1-40] [--day]
// 서툰 봇(대충 겨눔)과 보통 봇으로 실제 규칙을 돌린다. --fit 은 보낼 동무 수(TT)를 원본에 적는다.
const fs=require('fs'),path=require('path'),F=[path.join(__dirname,'340-fire.html'),path.join(__dirname,'../store/340-fire.html')].find(f=>fs.existsSync(f));
const src=fs.readFileSync(F,'utf8'),core=src.split('/*CORE*/')[1].split('/*END*/')[0];
const C=new Function(core+';return {CL,spec,dailySpec,newRun,send,step,aim,goal,rad,TT,KT,mask,tool,swap,can,rng}')();
const arg=k=>{const a=process.argv.find(x=>x.startsWith('--'+k));return a?(a.split('=')[1]||'1'):null},N=+process.argv[2]||12;
exports.C=C;
function pick(g,R,skill){let best=-1e9,ba=0;const k=g.cur,r=k===20?14:C.KT[k][1],n=skill?36:14,o=R()*6.28;for(let i=0;i<n;i++){const a=o+i/n*6.283,[d,h]=C.aim(g,a,r);let s=-d*.5;if(h){if(!h.ice&&(h.k===k||k===20&&h.k<10))s+=130+h.k*(k===20?14:0);else if(h.k===k+1)s+=26;else if(h.k<10&&h.k<k)s-=14;else if(h.k===21)s-=4}
 if(skill)for(const b of g.b){if(b.k===k&&!b.ice){const q=Math.hypot(b.x-Math.cos(a)*d,b.y-Math.sin(a)*d)-b.r-r;if(q<20)s+=(20-q)*2}}
 s+=(R()-.5)*(skill?10:75);if(s>best){best=s;ba=a}}return ba+(R()-.5)*(skill?.05:.22)}
exports.pick=pick;
function play(s,seed,skill,up){s=Object.assign({},s,{seed:s.seed+seed*7717});const R=C.rng(seed*97+3),g=C.newRun(s,{up:up||{}});let think=.5,t=0;while(g.st==='go'&&t<1500){C.step(g,1/60);t+=1/60;g.ev.length=0;if(C.can(g)&&(think-=1/60)<=0){C.send(g,pick(g,R,skill));think=g.worst>1?.05:skill?.55:.4}if(g.worst>2.5&&skill&&g.tools.fan)C.tool(g,'fan')}return g}
exports.play=play;
if(require.main===module){
 if(arg('day')){for(const sk of[0,1]){const L=[];for(let i=0;i<N;i++){const g=play(C.dailySpec(20270101+i),0,sk);L.push([g.sent,g.score,Math.max(...Object.keys(g.made).map(Number)),Math.round(g.t)])}L.sort((a,b)=>a[0]-b[0]);console.log(sk?'보통':'서툰',L.map(x=>x.join('/')).join('  '))}process.exit()}
 const [a,b]=(arg('range')||'1-40').split('-').map(Number);
 const report=n=>{const s=C.spec(n),o=[0,1].map(sk=>{let w=0,cold=0,t=0,st=[0,0,0];for(let i=0;i<N;i++){const g=play(s,i+50,sk);w+=g.st==='win';cold+=g.why==='cold';t+=g.t;if(g.st==='win'){const m=C.mask(g);st[0]+=m>>1&1;st[1]+=m>>2&1;st[2]+=m===7}}return `${String(Math.round(w/N*100)).padStart(3)}% (얼음 ${cold}, ${Math.round(t/N)}초, 별 ${st})`});return `${String(n).padStart(2)} ${s.kind.padEnd(6)} N ${s.N} 식음 ${Math.round(s.cool*1000)} | 서툰 ${o[0]} | 보통 ${o[1]}`};
 if(arg('one')){ // 한 판 맞추기: 보통 봇이 목표만큼 이기는 식는 빠르기를 찾고, 그때 쓴 동무 수로 N을 정한다
  const n=+arg('one'),m=n-1,i=m%8,r=m>>3,want=n<4?1:n<9?.95:Math.max(.62,[.92,.86,.9,.8,.76,.84,.76,.7][i]-r*.025);
  let lo=20,hi=n<4?36:n<9?48:62,need=[];for(let q=0;q<6;q++){const c=(lo+hi)/2;C.CL[m]=c;const s=Object.assign({},C.spec(n),C.spec(n).kind==='night'?{}:{N:240}),L=[];for(let k=0;k<N;k++){const g=play(s,k,1);if(g.st==='win')L.push(g.sent)}if(L.length/N>=want){lo=c;need=L}else{hi=c;if(!need.length)need=L}}
  C.CL[m]=Math.round(lo);if(C.spec(n).kind!=='night'){need.sort((x,y)=>x-y);C.TT[m]=Math.ceil((need[Math.min(need.length-1,Math.floor(N*(want-.02)))]||60)*1.08)+(n<9?5:1)}
  console.log(JSON.stringify([n,C.TT[m],C.CL[m],report(n)]))}
 else if(arg('fit')){const {execFile}=require('child_process'),q=[];for(let n=a;n<=b;n++)q.push(n);const T=C.TT.slice(),L=C.CL.slice(),out=[];let live=0;const next=()=>{if(!q.length){if(!live){out.sort((x,y)=>x[0]-y[0]).forEach(o=>console.log(o[3]));const z=fs.readFileSync(F,'utf8').replace(/var TT = \[[^\]]*\]/,'var TT = ['+T.join(', ')+']').replace(/var CL = \[[^\]]*\]/,'var CL = ['+L.join(', ')+']');fs.writeFileSync(F,z)}return}const n=q.shift();live++;execFile(process.execPath,[__filename,String(N),'--one='+n],(e,o)=>{if(e)throw e;const v=JSON.parse(o);T[n-1]=v[1];L[n-1]=v[2];out.push(v);live--;next()})};for(let i=0;i<require('os').cpus().length;i++)next()}
 else for(let n=a;n<=b;n++)console.log(report(n));
}
