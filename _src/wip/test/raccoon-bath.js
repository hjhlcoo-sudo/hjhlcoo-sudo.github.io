/* 너구리 목욕탕: 실제 터치로 끌어서 진행. WIP=1 OUT=<폴더> node _src/wip/test/raccoon-bath.js (ONE=1이면 360 폭만) */
const { open } = require('./store-lib'); const OUT = process.env.OUT || '.';
const HOOK = 'window.__t={get g(){return g},sv:sv,bot:bot,get paused(){return paused}};';
const ok = (v, s) => { console.log(v ? '  ok ' : '  실패 ', s); if (!v) process.exitCode = 1; };
async function play(p, limit) { // 봇이 정한 방향으로 손가락을 끈다
  const cdp = await p.context().newCDPSession(p), v = p.viewportSize(), cx = v.width / 2, cy = v.height * .8, t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const end = Date.now() + limit * 1000; let down = false;
  while (Date.now() < end) {
    const a = await p.evaluate(() => { const T = window.__t, g = T.g; if (!g || g.st !== 'play') return null; T.me = T.me || { skill: .8 }; return T.bot(g, T.me, .05); }); if (!a) break;
    if (!down) { await t('touchStart', cx, cy); down = true; } await t('touchMove', cx + a[0] * 40, cy + a[1] * 40); await p.waitForTimeout(35);
  }
  if (down) await t('touchEnd'); await p.waitForTimeout(2200); return p.evaluate(() => ({ st: __t.g.st, ok: __t.g.ok, bad: __t.g.bad, earn: __t.g.earn, t: __t.g.t }));
}
(async () => {
  for (const vp of process.env.ONE ? [[360, 720]] : [[390, 844], [360, 720]]) {
    console.log(vp.join('x')); const n = vp[0], p = await open('raccoon-bath', { width: vp[0], height: vp[1] }, { hook: HOOK }), tap = a => p.tap(`#rb [data-a="${a}"]`), shot = s => p.screenshot({ path: `${OUT}/rb${n}-${s}.png` });
    ok(await p.evaluate(() => window.GAME_BACK()) === false, '첫 화면에서 뒤로가기는 앱에 맡김');
    await tap('go'); let r = await play(p, 150); ok(r.st === 'win', '1일째를 실제 터치로 끝냄 ' + JSON.stringify(r)); await shot('win');
    await tap('up'); await shot('shop'); const c0 = await p.evaluate(() => __t.sv.coin); await p.tap('[data-v="shoe"]'); ok(await p.evaluate(() => __t.sv.up.shoe === 1) && await p.evaluate(() => __t.sv.coin) < c0, '장화를 삼'); await tap('x');
    await tap('go'); ok(await p.evaluate(() => __t.g.day) === 2, '다음 날 시작'); await p.waitForTimeout(800); await p.tap('#cv', { position: { x: 30, y: 30 } }); ok(await p.evaluate(() => __t.paused), '쉬기'); await shot('pause');
    ok(await p.evaluate(() => window.GAME_BACK()) && !await p.evaluate(() => __t.paused), '뒤로가기로 쉬기 닫음'); r = await play(p, 150); ok(r.st === 'win', '2일째(등 밀기) 끝냄 ' + JSON.stringify(r));
    await tap('go'); await p.waitForTimeout(500); await p.evaluate(() => { __t.g.gs.forEach(o => o.pat = .01); }); // 3일째는 가만히 두고 실패까지
    for (let i = 0; i < 90 && await p.evaluate(() => __t.g.st) === 'play'; i++) { await p.waitForTimeout(1000); await p.evaluate(() => __t.g.gs.forEach(o => { if (o.st === 'q') o.pat = Math.min(o.pat, .05); })); }
    await p.waitForTimeout(1800); ok(await p.evaluate(() => __t.g.st) === 'lose', '가만히 있으면 짐'); await shot('lose'); await tap('go'); ok(await p.evaluate(() => __t.g.day === 3 && __t.g.st === 'play'), '다시 하기');
    await p.reload(); await p.waitForTimeout(700); ok((await p.textContent('#rb')).includes('3일째'), '새로고침 뒤에도 진행 유지'); await shot('home');
    ok(!p.errs.length, '콘솔 오류 없음 ' + p.errs.join('|')); await p.b.close();
  }
})();
