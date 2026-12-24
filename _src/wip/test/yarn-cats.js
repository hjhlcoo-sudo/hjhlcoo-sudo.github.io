// 실 푸는 고양이: 모의 SDK + 실제 터치. WIP=1 이면 만드는 중인 판. OUT=<그림 폴더>
const {open}=require('./store-lib.js'); const {K,solve}=require('../tune-yarn.js'); const S=(process.env.OUT||'/tmp')+'/';
const HOOK=`window.T={get sim(){return sim},get playing(){return playing},get no(){return no},get daily(){return daily},get sv(){return sv},get conts(){return conts},get turns(){return turns},begin,level,save,queuePos,seatPos,html:()=>yp.innerText,home:()=>yp.classList.contains('home')};\n`;
let fails=0; const ok=(c,m)=>{if(!c)fails++;console.log(c?'ok  ':'FAIL',m)};
(async()=>{ for(const vp of [{width:390,height:844},{width:360,height:720}].slice(process.env.ONE?1:0)){ const w=vp.width; console.log('==',w);
 const p=await open('yarn-cats',vp,{hook:HOOK}); const yb0=p.yb; p.yb=async a=>{await p.waitForTimeout(200);await yb0(a);await p.waitForTimeout(40)}; const E=(f,a)=>p.evaluate(f,a), html=()=>E(()=>T.html().replace(/\n+/g,' / ')), shot=n=>p.screenshot({path:S+w+'-'+n+'.png'}), W=t=>p.waitForTimeout(t), tap=(x,y)=>p.touchscreen.tap(x,y);
 const sendId=async id=>{const q=await E(id=>{for(let i=0;i<T.sim.cols.length;i++)if(T.sim.cols[i][0]&&T.sim.cols[i][0].id===id)return T.queuePos(i,0);const s=T.sim.seats.findIndex(o=>o&&o.id===id);return s<0?null:T.seatPos(s)},id);if(!q)return false;await tap(q[0],q[1]);await W(30);return E(id=>T.sim.run.some(o=>o.id===id),id)};
 const idle=async()=>{for(let i=0;i<120&&await E(()=>T.sim.run.length&&T.playing);i++)await W(60)};
 const solveNow=async cb=>{const l=await E(()=>T.level()),a=solve(l);for(const id of a.path){if(!await sendId(id))throw Error('못 보냄 '+id+' '+l);if(cb)await cb();await idle();}await W(150)};
 const waste=async()=>{ // 일부러 지기: 줄 앞에서 가장 덜 감을 고양이를 보냄
  for(let k=0;k<60&&await E(()=>T.playing&&T.sim.state==='play');k++){const l=await E(()=>({b:{g:T.sim.b.g.slice(),C:T.sim.b.C,R:T.sim.b.R,btn:T.sim.b.btn},q:T.sim.cols.map(q=>q[0]).filter(Boolean).map(o=>({id:o.id,c:o.c,n:o.n})),s:T.sim.seats.filter(Boolean).map(o=>({id:o.id,c:o.c,n:o.n}))}));
   const z=(l.q.length?l.q:l.s).map(o=>({o,left:o.n-K.lap(l.b,o.c,o.n,true)})).sort((a,b)=>b.left-a.left)[0];await sendId(z.o.id);await idle();} await W(1300);return E(()=>T.sim.state==='lose')};
 await shot('home'); ok(await p.back()===false,'첫 화면 뒤로가기=나가기'); await p.yb('play'); await W(600); ok(await E(()=>T.playing&&T.no===0),'시작');
 await shot('l1'); await solveNow(); await W(900); await shot('party'); await W(1500); ok(/하트 완성/.test(await html()),'1단계 완료: '+await html()); ok(!/자랑|공유/.test(await html()),'공유 버튼 없음'); await shot('win');
 const y0=await E(()=>({...T.sv.yarn})); await E(()=>{__sdk.mode='dismissed'}); await p.yb('ad'); await W(500); ok(/끝까지 봐야/.test(await html())&&JSON.stringify(await E(()=>T.sv.yarn))===JSON.stringify(y0),'광고 취소 → 지급 없음');
 await E(()=>{__sdk.mode='ok'}); await p.yb('ad'); await W(600); const y1=await E(()=>T.sv.yarn); ok(y1.r===y0.r*2&&!await p.$('[data-a=ad]'),'광고 끝까지 → 실 한 번 더 '+JSON.stringify(y1));
 await p.yb('next'); await W(700); ok(await E(()=>T.no===1&&T.playing),'2단계');
 // 뒤돌기 (첫 두 마리를 보내고 안내대로 누름)
 let did=false; await solveNow(async()=>{if(did||await E(()=>T.sim.sent)<2)return;await W(1300);const q=await E(()=>{const o=T.sim.run[0];return o&&o.at>2?[o.x,o.y-6]:null});if(q){if(w===390)await shot('turn');await tap(q[0],q[1]);await W(40);did=await E(()=>T.turns>0)}}).catch(e=>console.log('  뒤돌기 뒤 순서가 달라짐(정상)',e.message));
 ok(did,'달리는 고양이 눌러 뒤돌기'); for(let k=0;k<40&&await E(()=>T.sim.state==='play');k++){const id=await E(()=>{const a=[...T.sim.cols.map(q=>q[0]),...T.sim.seats].filter(Boolean);return a.length?a[Math.random()*a.length|0].id:null});if(id!==null)await sendId(id);await idle()} await W(2400); console.log('  2단계 끝:',await html());
 // 쉬기·뒤로가기
 await E(()=>T.begin(3)); await W(500); ok(await p.back()===true&&/쉬는 중/.test(await html()),'게임 중 뒤로 → 쉬기'); await shot('pause'); await p.yb('snd'); ok(await E(()=>localStorage.ttg_mute)==='1'&&/소리 켜기/.test(await html()),'소리 끄기'); await p.yb('snd'); await p.back(); ok(await E(()=>T.playing),'뒤로 → 계속'); await tap(50,25); await W(250); ok(/쉬는 중/.test(await html()),'왼쪽 위 버튼 → 쉬기'); await p.yb('re'); await W(300); ok(await E(()=>T.playing&&T.no===3),'처음부터');
 // 4마리째 거절
 // 지기 → 비상 방석 → 다시 지기 → 광고 → 다시 지기
 await E(()=>T.begin(44)); await W(300); for(let i=0;i<3&&await E(()=>!T.playing);i++){await shot('card'+i);await p.yb('ok');await W(250)} ok(await E(()=>T.playing),'새 요소 안내 닫기');
 ok(await waste(),'방석 부족'); await shot('lose'); console.log('  ',await html()); let sn=await E(()=>T.sim.seats.length); await p.yb('pad'); await W(400); ok(await E(()=>T.playing&&T.sv.pad===1&&T.sim.seats.length)===sn+1,'비상 방석 → 이어하기'); await shot('revived');
 ok(await waste(),'또 방석 부족'); await E(()=>{__sdk.mode='dismissed'}); await p.yb('ad'); await W(400); ok(/끝까지 봐야/.test(await html())&&!await E(()=>T.playing),'광고 취소 → 이어하기 없음'); await E(()=>{__sdk.mode='err'}); await W(100); await p.yb('ad'); await W(400); ok(/광고가 없어요/.test(await html())&&!await E(()=>T.playing),'광고 오류'); await E(()=>{__sdk.mode='ok'}); await p.yb('ad'); await W(600); ok(await E(()=>T.playing&&T.sim.seats.length)===sn+2,'광고 끝까지 → 방석 하나 더');
 const seats=await E(()=>T.seatPos(T.sim.seats.length-1)[0]+34); ok(seats<=w+2,'방석이 화면 안 '+seats); await shot('seats');
 if(await waste()){ok(!/비상 방석 쓰기|광고/.test(await html()),'이어하기는 두 번까지');await p.yb('re');await W(300);ok(await E(()=>T.playing&&T.conts===0&&T.sim.left===T.sim.total),'다시 하기')}
 // 늦게 도착한 광고 보상
 if(await waste()){await E(()=>{__sdk.wait=1200});const pd=await E(()=>T.sv.pad);await p.yb('ad');await p.yb('re');await W(1700);ok(await E(()=>T.sv.pad)===pd+1&&await E(()=>T.playing&&T.sim.seats.length)===sn,'늦게 온 보상은 비상 방석으로');await E(()=>{__sdk.wait=0})}
 // 뜨개방·앨범
 await p.back(); await p.yb('home'); await W(300); await E(()=>{for(const k of 'rkoygbpwnd')T.sv.yarn[k]=700;T.sv.lv=23;for(let i=0;i<23;i++)T.sv.star[i]=1+i*7%3;T.save()});
 await p.yb('knit'); await W(300); await p.yb('do'); await W(250); ok(await E(()=>T.sv.own[0]===1&&T.sv.on.h===1&&T.sv.yarn.r===640),'뜨기: 딸기 비니'); for(const i of [8,13]){await p.yb('pick:'+i);await W(200);await p.yb('do');await W(220)} ok(await E(()=>T.sv.on.n===9&&T.sv.on.c===14),'목도리·방석 뜨기'); await shot('knit'); await p.yb('do'); await W(200); ok(await E(()=>T.sv.on.c)===0,'벗기'); await W(200); await p.yb('do'); await W(200); ok(await p.back()===true&&await E(()=>T.home()),'뒤로 → 첫 화면');
 await p.yb('book'); await W(300); await shot('book'); await p.yb('l'); await W(250); await p.yb('go:4'); await W(500); ok(await E(()=>T.no===4&&T.playing),'앨범에서 다시 풀기'); await shot('dressed'); const yy=await E(()=>T.sv.yarn.n); await solveNow(); await W(2500); ok(await E(()=>T.sv.lv)===23&&await E(()=>T.sv.yarn.n)-yy<60,'다시 푼 그림은 실을 적게'); ok(await E(()=>T.sv.star[4])===3,'별 3개로 갱신'); await p.back(); await W(300); 
 // 새로고침 뒤 기록, 오늘의 그림
 await p.reload(); await W(800); ok(/24단계 시작/.test(await html()),'새로고침해도 기록 유지'); await p.yb('day'); await W(300); await shot('day'); await p.yb('go'); await W(500); for(let i=0;i<3&&await E(()=>!T.playing);i++){await p.yb('ok');await W(250)} ok(await E(()=>T.daily),'오늘의 그림'); const pd=await E(()=>T.sv.pad); await solveNow(); await W(2500); ok(await E(()=>T.sv.run===1&&T.sv.day.length===10)&&await E(()=>T.sv.pad)===Math.min(9,pd+1),'오늘의 그림 완료: '+await html()); await shot('daywin'); await p.yb('home'); await W(300);
 // 여러 단계: 3마리 함께
 await E(()=>T.begin(26)); await W(400); for(let i=0;i<3&&await E(()=>!T.playing);i++){await p.yb('ok');await W(250)} for(let i=0;i<4;i++){const id=await E(()=>T.sim.cols.map(q=>q[0]).filter(Boolean)[0].id);await sendId(id);await W(350)} ok(await E(()=>T.sim.run.length)<=3,'함께 3마리까지'); await shot('three');
 console.log('errors',p.errs); if(p.errs.length)fails++; await p.b.close(); }
 console.log('실패',fails); process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
