const {open}=require('./store-lib.js'); const S=(process.env.OUT||'/tmp')+'/';
const HOOK=`window.T={get sim(){return sim},get playing(){return playing},get turn(){return turn},get sv(){return sv},J:()=>J,T:()=>T,W:()=>W,slot,flipBtn,menuBtn,u:()=>u,COLS,LINE,html:()=>shut?'':spb.innerText};\n`;
const ok=(c,m)=>console.log(c?'ok  ':'FAIL',m);
(async()=>{ for(const vp of [{width:390,height:844},{width:360,height:720}]){ const w=vp.width; console.log('==',w);
 const p=await open('sand-jar',vp,{hook:HOOK}); const E=(f,a)=>p.evaluate(f,a);
 await p.screenshot({path:S+w+'-menu.png'});
 ok(await p.back()===false,'첫 화면 뒤로가기=나가기'); await p.btn('new'); await p.waitForTimeout(500);
 const still=async()=>{for(let i=0;i<80;i++){if(await E(()=>T.sim.still&&!T.turn||!T.playing))return;await p.waitForTimeout(100)}};
 const put=async(i,fx)=>{const a=await E(i=>{const s=T.slot(i),J=T.J();return{x:s.x+s.w/2,y:s.y+s.h/2,J,ok:!!T.sim.tray[i]}},i);if(!a.ok)return false;const n=await E(()=>T.sim.drops);await p.drag(a.x,a.y,a.J.x+a.J.w*fx,a.J.y+100);await p.waitForTimeout(60);return await E(()=>T.sim.drops)>n};
 ok(await put(0,.3),'끌어서 붓기'); await still(); await p.screenshot({path:S+w+'-play.png'});
 const r0=await E(()=>T.sim.tray[1].m.join()); const sl=await E(()=>T.slot(1)); await p.touchscreen.tap(sl.x+sl.w/2,sl.y+sl.h/2); await p.waitForTimeout(200); ok(await E(()=>T.sim.tray[1].m.join())!==r0||/^(11,11|)$/.test(r0),'톡 눌러 돌리기 '+r0);
 ok(await p.back()===true,'게임 중 뒤로'); await p.waitForTimeout(250); await p.screenshot({path:S+w+'-pause.png'});
 await p.btn('snd'); ok(await E(()=>localStorage.ttg_mute)==='1'&&/소리 켜기/.test(await E(()=>T.html())),'소리 끄기'); await p.btn('snd');
 await p.btn('ask'); await p.back(); ok(/잠깐 쉬는/.test(await E(()=>T.html())),'물어보기→뒤로→쉬는 중'); await p.back(); ok(/하던 판/.test(await E(()=>T.html())),'쉬는 중→뒤로→첫 화면'); ok(await p.back()===false,'첫 화면'); await p.btn('res'); ok(await E(()=>T.sim.drops)===1,'이어하기로 이어짐');
 // 끝까지 붓기(실제 터치, 가운데만)
 const lose=async()=>{for(let k=0;k<260;k++){await still();if(!await E(()=>T.playing))return k;if(await E(()=>T.sim.danger()&&T.sim.flips>0)){const f=await E(()=>T.flipBtn());await p.touchscreen.tap(f.x+f.w/2,f.y+f.h/2);await p.waitForTimeout(900);continue}for(let i=0;i<3;i++)if(await put(i,[.2,.5,.8][(k*7+i)%3]))break;}return -1};
 let k=await lose(); await p.waitForTimeout(1600); ok(/병이 넘쳤어요/.test(await E(()=>T.html()))&&/광고 보고 이어하기/.test(await E(()=>T.html())),'넘침 → 이어하기 제안 '+k); await p.screenshot({path:S+w+'-offer.png'});
 await E(()=>{__sdk.mode='dismissed'}); await p.btn('save'); await p.waitForTimeout(400); ok(/끝까지 봐야/.test(await E(()=>T.html()))&&!await E(()=>T.playing),'광고 취소 → 지급 없음');
 await E(()=>{__sdk.mode='err'}); await p.btn('save'); await p.waitForTimeout(400); ok(/광고가 없어요. 잠시/.test(await E(()=>T.html()))&&!await E(()=>T.playing),'광고 오류 → 지급 없음'); await p.screenshot({path:S+w+'-offer-err.png'});
 await E(()=>{__sdk.mode='ok'}); const sc=await E(()=>T.sim.score); await p.btn('save'); await p.waitForTimeout(1300); await still(); ok(await E(()=>T.playing&&T.sim.flips===1&&T.sim.cont===1&&!T.sim.danger())&&await E(()=>T.sim.score)>=sc,'광고 끝까지 → 이어짐, 꼭대기 '+await E(()=>T.sim.top())); await p.screenshot({path:S+w+'-revived.png'});
 await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(700); await p.btn('res'); ok(await E(()=>T.sim.cont)===1,'새로고침해도 이어하기 사용 기억');
 await E(()=>{T.sim.jobs=Math.max(T.sim.jobs,3)}); await lose(); await p.waitForTimeout(1600); ok(/광고 보고 풍경/.test(await E(()=>T.html()))&&!/이어하기/.test(await E(()=>T.html())),'두 번째는 결과: '+(await E(()=>T.html())).replace(/\n+/g,' / ')); ok(!/자랑/.test(await E(()=>T.html())),'공유 숨김'); await p.screenshot({path:S+w+'-result.png'});
 const j=await E(()=>T.sv.jobs); await E(()=>{__sdk.mode='dismissed'}); await p.btn('twice'); await p.waitForTimeout(400); ok(await E(()=>T.sv.jobs)===j,'취소 지급 없음'); await E(()=>{__sdk.mode='ok'}); await p.btn('twice'); await p.waitForTimeout(500); ok(await E(()=>T.sv.jobs)===j+await E(()=>T.sim.jobs)&&!await p.$('[data-a=twice]'),'풍경 주문 받음'); await p.screenshot({path:S+w+'-twice.png'});
 await p.btn('next'); await p.waitForTimeout(400); ok(await E(()=>T.playing&&T.sim.drops===0&&T.sim.score===0),'다시 하기');
 // 풍경을 다 모은 뒤 무지개 보상
 await E(()=>{T.sv.jobs=60}); await lose(); await p.waitForTimeout(1600); await p.back(); await p.waitForTimeout(200); ok(!!await p.$('[data-a=lucky]'),'뒤로 → 결과, 무지개 제안'); await p.btn('lucky'); await p.waitForTimeout(400); await p.screenshot({path:S+w+'-lucky.png'}); await p.btn('next'); await p.waitForTimeout(300); ok(await E(()=>T.sim.tray.filter(q=>q.c===7).length)===1&&await E(()=>T.sv.luck)===0,'다음 판 무지개');
 // 광고 기다리는 중에 새 판
 await lose(); await p.waitForTimeout(1600); await E(()=>{__sdk.wait=1500}); await p.btn('save'); await p.btn('quit'); await p.btn('next'); await p.waitForTimeout(1900); ok(await E(()=>T.sv.luck)===1&&await E(()=>T.playing&&T.sim.cont===0),'늦게 온 보상은 다음 판 무지개');
 // 오늘의 병
 await p.back(); await p.btn('swap'); await p.waitForTimeout(400); ok(await E(()=>T.sim.limit)===36,'오늘의 병'); await lose(); await p.waitForTimeout(1600); console.log('  day:',(await E(()=>T.html())).replace(/\n+/g,' / ')); await p.screenshot({path:S+w+'-day.png'});
 console.log('errors',p.errs, 'scroll', await E(()=>document.getElementById('spb').scrollHeight-document.getElementById('spb').clientHeight)); await p.b.close(); }})().catch(e=>{console.log('ERR',e);process.exit(1)});
