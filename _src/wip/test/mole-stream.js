/* 졸졸 두더지 자동 시험. WIP=1 OUT=<폴더> W=390|360 node _src/wip/test/mole-stream.js  (LS=1,2,3 이면 그 판만) */
const { open, HOOK, E, wait, stroke, solve, dlg, press } = require('./mole-stream-lib'); const OUT = process.env.OUT || '.';
let bad = 0; const ok = (v, s) => { console.log(v ? '  통과' : '✗ 실패', s); if (!v) bad++; };
(async () => {
  const W = +(process.env.W || 390), H = W === 360 ? 720 : 844, p = await open('mole-stream', { width: W, height: H }, { hook: HOOK }), shot = n => p.screenshot({ path: `${OUT}/mole-${W}-${n}.png` });
  if (!process.env.LS) {
    ok((await dlg(p)).includes('1번째 물길'), '첫 화면'); await shot('home'); ok(await p.back() === false, '첫 화면 뒤로가기는 앱이 처리');
    await press(p, 'nx'); await wait(p, 900); await shot('guide'); let d = await solve(p); ok(/꽃씨까지/.test(d), '1번 이기기: ' + d); await shot('win');
    await press(p, 'nx'); ok(await E(p, () => __t.g && !document.getElementById('sb').classList.contains('on')), '다음 물길');
    await p.tap('#cv', { position: { x: 30, y: 30 } }); await wait(p, 200); ok((await dlg(p)).includes('이어서'), '쉬기'); await shot('pause'); const t1 = await E(p, () => __t.g.t); await wait(p, 300); ok(t1 === await E(p, () => __t.g.t), '쉬는 동안 멈춤');
    await press(p, 'set'); await press(p, 's'); ok((await dlg(p)).includes('소리 꺼짐'), '소리 끄기'); await press(p, 's'); await p.back(); ok((await dlg(p)).includes('이어서'), '설정에서 뒤로'); await p.back(); ok(!(await dlg(p)), '쉬기에서 뒤로 = 이어서');
    d = await solve(p); ok(/꽃씨까지/.test(d), '2번 이기기'); await press(p, 'hm'); await p.reload(); await wait(p, 700); ok((await dlg(p)).includes('3번째 물길'), '새로고침해도 진행 남음'); await press(p, 'li'); await shot('list'); await p.back();
    // 길잡이
    await press(p, 'nx'); for (let i = 0; i < 3; i++) { await p.tap('#cv', { position: { x: W - 82, y: 30 } }); await wait(p, 250); if (!i) { await wait(p, 500); await shot('hint'); } await stroke(p, [70 + i * 9, 130, 74 + i * 9, 132]); await wait(p, 900); } await p.tap('#cv', { position: { x: W - 82, y: 30 } }); await wait(p, 300); ok((await dlg(p)).includes('길잡이를 다'), '길잡이 다 쓰면 광고 창'); await E(p, () => { __sdk.mode = 'cancel'; }); await press(p, 'ad'); await wait(p, 500); ok(await E(p, () => __t.sv.hint) === 0, '광고 취소면 안 줌'); await wait(p, 2300); await E(p, () => { __sdk.mode = 'ok'; }); await press(p, 'ad'); await wait(p, 700); ok(await E(p, () => __t.sv.hint) === 2 && !(await dlg(p)), '광고 끝까지 보면 길잡이 2');
    // 개미집에 물 → 지기 → 이어하기
    await E(p, () => __t.start(7)); await wait(p, 300); await stroke(p, [50, 38, 50, 66]); let t0 = Date.now(); while (!(d = await dlg(p)) && Date.now() - t0 < 9000) await wait(p, 100); ok(d.includes('개미집이'), '개미집이 잠기면 짐'); await shot('lose'); await E(p, () => { __sdk.mode = 'err'; }); await press(p, 'ad'); await wait(p, 400); ok((await dlg(p)).includes('지금은 광고가'), '광고 오류 안내'); await wait(p, 2300); await E(p, () => { __sdk.mode = 'ok'; }); await press(p, 'ad'); await wait(p, 700); ok(!(await dlg(p)) && await E(p, () => !__t.g.end), '이어하기'); await shot('refill'); await stroke(p, [50, 44, 50, 68]); t0 = Date.now(); while (!(d = await dlg(p)) && Date.now() - t0 < 15000) await wait(p, 100); ok(d && !d.includes('광고 보고'), '이어하기는 한 판 한 번'); await press(p, 're'); ok(await E(p, () => __t.g.t < 1.5), '다시');
    // 모래로 다 흘려보내기
    await E(p, () => __t.start(1)); await wait(p, 200); await stroke(p, [30, 40, 26, 80, 26, 142], 90); t0 = Date.now(); while (!(d = await dlg(p)) && Date.now() - t0 < 15000) await wait(p, 100); ok(d.includes('물이 모자라요'), '물이 모자라면 짐'); await shot('dry'); await p.back(); ok((await dlg(p)).includes('물길 목록'), '진 창에서 뒤로');
    // 크기가 바뀌어도 판 굴이 남음
    await E(p, () => __t.start(3)); await stroke(p, [54, 38, 30, 46]); await p.setViewportSize({ width: W, height: H - 90 }); await wait(p, 400); await shot('resize'); await p.setViewportSize({ width: W, height: H }); await wait(p, 300);
  }
  for (const l of process.env.LS ? process.env.LS.split(',') : [4, 10, 14, 16, 20, 24, 27, 30, 35, 38, 40]) { let d = ''; for (let k = 0; k < 3 && !/물길이에요|깨웠|촉촉|배달/.test(d); k++) { await E(p, l => { __t.start(l); }, +l); await wait(p, 200); d = await solve(p, 15000); if (!d) console.log('   다시', l); } ok(/물길이에요|깨웠|촉촉|배달/.test(d), l + '번: ' + d.slice(0, 40)); }
  ok(!p.errs.length, '콘솔 오류 없음 ' + p.errs.join(' / ')); console.log(bad ? '실패 ' + bad : '모두 통과'); await p.b.close();
})();
