/* 너구리 목욕탕: 실제 터치로 끌어서 진행. [WIP=1] OUT=<폴더> node _src/wip/test/raccoon-bath.js (ONE=1이면 360 폭만, LATE=1이면 창·오늘의 영업부터, EXTRA=1이면 작은 화면·노치·광고 없음·오프라인만) */
const { open } = require('./store-lib'); const OUT = process.env.OUT || '.';
const HOOK = 'window.__t={get g(){return g},sv:sv,bot:bot,step:step,start:start,today:today,KEY:KEY,home:home,shop:shop,log:log,fanBook:fanBook,deco:deco,daily:daily,begin:begin,get paused(){return paused},get ad(){return !!window.GAME_ADS}};';
const ok = (v, s) => { console.log(v ? '  ok ' : '  실패 ', s); if (!v) process.exitCode = 1; };
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
async function play(p, limit, until) { // 봇이 정한 방향으로 손가락을 끈다
  const cdp = await p.context().newCDPSession(p), v = p.viewportSize(), cx = v.width / 2, cy = v.height * .8, t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const end = Date.now() + limit * 1000; let down = false;
  while (Date.now() < end) {
    const a = await E(p, () => { const T = window.__t, g = T.g; if (!g || g.st !== 'play' || T.paused) return null; T.me = T.me || { skill: .8 }; return T.bot(g, T.me, .05); }); if (!a || until && await E(p, until)) break;
    if (!down) { await t('touchStart', cx, cy); down = true; } await t('touchMove', cx + a[0] * 40, cy + a[1] * 40); await wait(p, 35);
  }
  if (down) await t('touchEnd'); if (!until) await wait(p, 2200); return E(p, () => ({ st: __t.g.st, ok: __t.g.ok, bad: __t.g.bad, earn: __t.g.earn, t: Math.round(__t.g.t) }));
}
// 결과 창 확인용: 손님을 화나게 해서 지기, 마지막까지 빨리 감기
const lose = async p => { for (let i = 0; i < 60 && await E(p, () => __t.g.st) === 'play'; i++) { await E(p, () => __t.g.gs.forEach(o => { if (o.st === 'q' || o.want) o.pat = Math.min(o.pat, .03); })); await wait(p, 700); } await wait(p, 1700); };
const skip = p => E(p, () => { const g = __t.g, m = { skill: .9 }; let n = 0; while (g.st === 'play' && (g.left > 0 || g.gs.filter(o => o.st !== 'out').length > 1) && n++ < 9000) { const a = __t.bot(g, m, 1 / 30); g.bad = 0; g.gs.forEach(o => { o.pat = Math.max(o.pat, .5); }); __t.step(g, 1 / 30, a[0], a[1]); g.ev = []; } return g.st + ' ' + g.left + ' ' + g.gs.length; });
const fit = p => E(p, () => { const b = document.getElementById('rbb'), r = b.getBoundingClientRect(), bad = [...b.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.left < r.left - 4 || q.right > r.right + 4 || q.bottom > r.bottom + 4); }); return r.top >= 0 && r.bottom <= innerHeight && b.scrollHeight <= b.clientHeight + 2 && !bad.length; });
const FULL = (day, more) => ({ ttg_bath_save: JSON.stringify(Object.assign({ day, coin: 9000, up: { shoe: 4, arm: 2, brush: 4, music: 3, otter: 2, chick: 2, magnet: 1, soap: 1, boil: 1 }, star: Object.fromEntries([...Array(day - 1)].map((_, i) => [i + 1, i % 3 + 1])), met: { duck: 1, rabbit: 1, cat: 1, pig: 1, bear: 1, turtle: 1, capy: 1, hog: 1, octo: 1, penguin: 1, tiger: 1 }, cnt: { duck: 35, cat: 7, pig: 200 }, seen: Math.floor((day - 1) / 10) + 1 }, more || {})) });
async function main(vp) {
  console.log(vp.join('x')); const n = vp[0], size = { width: vp[0], height: vp[1] }; let p, c, r; if (!process.env.LATE) { p = await open('raccoon-bath', size, { hook: HOOK }); const tap = a => p.tap(`#rb [data-a="${a}"]`), shot = s => p.screenshot({ path: `${OUT}/rb${n}-${s}.png` }), txt = () => p.textContent('#rbb');
  ok(await p.back() === false, '첫 화면에서 뒤로가기는 앱에 맡김'); ok(!await p.isVisible('#ovshare'), '공유 버튼 없음');
  await tap('day'); ok((await txt()).includes('4일째'), '오늘의 영업은 4일째부터'); await tap('x');
  await tap('go'); await wait(p, 1200); await shot('first'); r = await play(p, 150); ok(r.st === 'win', '1일째를 실제 터치로 끝냄 ' + JSON.stringify(r)); await shot('win');
  ok(await p.isVisible('[data-a="dbl"]'), '두 배 광고 버튼 보임'); c = await E(p, () => __t.sv.coin);
  await E(p, () => { __sdk.mode = 'no'; }); await tap('dbl'); await wait(p, 400); ok(await E(p, () => __t.sv.coin) === c && (await txt()).includes('끝까지'), '광고 취소하면 안 줌');
  await wait(p, 2700); await E(p, () => { __sdk.mode = 'err'; }); await tap('dbl'); await wait(p, 400); ok(await E(p, () => __t.sv.coin) === c && (await txt()).includes('지금은 광고가 없어요'), '광고 오류면 안 줌');
  await wait(p, 2700); await E(p, () => { __sdk.mode = 'ok'; }); await tap('dbl'); await wait(p, 500); ok(await E(p, () => __t.sv.coin) === c + r.earn && await p.isDisabled('[data-a="dbl"]'), '끝까지 보면 두 배, 한 번만');
  await tap('up'); await wait(p, 300); await shot('shop'); c = await E(p, () => __t.sv.coin); await p.tap('[data-v="shoe"]'); ok(await E(p, () => __t.sv.up.shoe === 1) && await E(p, () => __t.sv.coin) === c - 60, '장화를 삼'); await p.tap('[data-a="tab"][data-v="1"]'); ok((await txt()).includes('수달'), '가게 탭'); await tap('x'); ok(!await p.isVisible('[data-a="dbl"]'), '상점에 다녀와도 두 배 버튼은 다시 안 나옴');
  await tap('go'); ok(await E(p, () => __t.g.day) === 2, '다음 날 시작'); await wait(p, 800); await p.tap('#cv', { position: { x: 30, y: 30 } }); ok(await E(p, () => __t.paused), '쉬기'); await shot('pause');
  ok(await p.back() && !await E(p, () => __t.paused), '뒤로가기로 쉬기 닫음'); r = await play(p, 150); ok(r.st === 'win', '2일째(등 밀기) 끝냄 ' + JSON.stringify(r));
  await tap('go'); await wait(p, 500); await lose(p); ok(await E(p, () => __t.g.st) === 'lose', '손님 셋이 화나면 짐'); await shot('lose');
  c = await E(p, () => __t.sv.coin - __t.g.got); await E(p, () => { __sdk.mode = 'no'; }); await tap('rev'); await wait(p, 400); ok(await E(p, () => __t.g.st) === 'lose', '이어하기 광고 취소하면 그대로'); await wait(p, 2700);
  await E(p, () => { __sdk.mode = 'ok'; }); await tap('rev'); await wait(p, 500); ok(await E(p, () => __t.g.st === 'play' && __t.g.bad === 1 && !__t.paused), '끝까지 보면 이어하기'); await wait(p, 600);
  await lose(p); ok(await E(p, () => __t.g.st) === 'lose' && !await p.isVisible('[data-a="rev"]'), '이어하기는 한 번만'); ok(await E(p, c => __t.sv.coin - c === Math.floor(__t.g.earn / 2), c), '이어한 뒤 동전이 겹쳐 들어오지 않음');
  await tap('go'); ok(await E(p, () => __t.g.day === 3 && __t.g.st === 'play'), '다시 하기'); await play(p, 12); r = await E(p, () => { document.querySelector('#rb'); return __t.g.t; });
  await p.reload(); await wait(p, 900); ok((await txt()).includes('3일째 영업 이어하기'), '새로고침 뒤 이어하기 버튼'); await tap('go'); const t2 = await E(p, () => __t.g.t); ok(Math.abs(t2 - r) < 3.5 && t2 > 5, `하던 판 그대로 (${r.toFixed(1)} → ${t2.toFixed(1)}초)`);
  ok(!p.errs.length, '콘솔 오류 없음 ' + p.errs.join('|')); await p.b.close();
  // 지점별 새 규칙: 실제 터치로 1분씩 하고 끝까지
  for (const [d, cond, name] of [[11, null, '솔숲 첫날'], [20, null, '솔숲 회장님 날'], [21, null, '눈꽃 첫날'], [31, () => __t.sv.whirl === 1, '용궁 첫날(소용돌이)']]) {
    p = await open('raccoon-bath', size, { hook: HOOK, ls: FULL(d, { seen: Math.floor((d - 1) / 10) + (d % 10 === 1 ? 0 : 1) }) }); await p.tap('[data-a="go"]'); if (d % 10 === 1) { await wait(p, 300); ok((await p.textContent('#rbb')).includes('개장'), name + ' 소개 창'); await p.screenshot({ path: `${OUT}/rb${n}-open${d}.png` }); await p.tap('[data-a="go"]'); }
    let x = await play(p, d === 20 ? 170 : 45, d === 20 ? null : () => __t.g.t > 40); ok(d === 20 ? x.st !== 'play' : x.t > 30 || x.st !== 'play', name + ' ' + JSON.stringify(x));
    if (cond) { await E(p, () => { const p = __t.g.p; if (!__t.sv.whirl) { p.x = 1.3; p.y = 10.3; } }); if (!await E(p, cond)) { await p.drag(200, 650, 120, 650); const cdp = await p.context().newCDPSession(p); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 600 }] }); for (let i = 0; i < 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 150, y: 600 }] }); await wait(p, 60); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } ok(await E(p, cond), '소용돌이로 이동'); }
    await p.screenshot({ path: `${OUT}/rb${n}-day${d}.png` }); if (d !== 20 && x.st === 'play') { await E(p, () => window.GAME_BACK()); await wait(p, 200); ok(await fit(p), '쉬기 창이 화면 안'); }
    ok(!p.errs.length, '콘솔 오류 없음 ' + p.errs.join('|')); await p.b.close();
  } }
  // 창들, 오늘의 영업, 연속 기록
  p = await open('raccoon-bath', size, { hook: HOOK, ls: FULL(38) }); const T = a => p.tap(`#rb [data-a="${a}"]`);
  for (const a of ['log', 'fan', 'deco', 'up', 'day']) { await T(a); await wait(p, 300); ok(await fit(p), a + ' 창이 화면 안에 들어감'); await p.screenshot({ path: `${OUT}/rb${n}-${a}.png` }); if (a !== 'day') ok(await p.back(), '뒤로가기로 닫음'); }
  await T('go'); await wait(p, 600); ok(await E(p, () => __t.g.daily === __t.today()), '오늘의 영업 시작'); console.log('   빨리 감기', await skip(p)); r = await play(p, 60); if (r.st === 'play') r = await play(p, 60); ok(r.st === 'win', '오늘의 영업 끝 ' + JSON.stringify(r)); await p.screenshot({ path: `${OUT}/rb${n}-dayend.png` });
  ok(await E(p, () => __t.sv.dday === __t.today() && __t.sv.dstreak === 1 && __t.sv.coin === 9300), '연속 1일, 동전 300'); await T('re'); await wait(p, 200); ok((await p.textContent('#rbb')).includes('다시 도전'), '같은 날 재도전은 기록만'); await T('go'); await wait(p, 300); await skip(p); await play(p, 90); ok(await E(p, () => __t.sv.dstreak === 1 && __t.sv.coin === 9300), '재도전은 연속·동전 그대로'); await T('go'); await wait(p, 200);
  await T('deco'); await p.tap('[data-v="crown"]', { force: true }).catch(() => {}); await p.tap('[data-v="lamb"]'); await p.tap('[data-v="berry"]'); ok(await E(p, () => __t.sv.hat === 'lamb' && __t.sv.tub === 'berry' && __t.sv.coin === 7100), '모자와 욕조 바꾸기'); await T('x'); await T('log'); await p.tap('[data-a="pg"]:not([disabled])'); await p.tap('[data-a="d"][data-v="25"]'); ok(await E(p, () => __t.g.day) === 25, '일지에서 지난 날 다시'); await wait(p, 400); c = await E(p, () => __t.sv.coin); await skip(p); r = await play(p, 90); ok(r.st === 'win' && await E(p, () => __t.sv.day === 38) && await E(p, c => __t.sv.coin - c === Math.floor(__t.g.earn / 2), c), '지난 날은 절반, 진행은 그대로'); await p.screenshot({ path: `${OUT}/rb${n}-win25.png` });
  ok(await fit(p), '결과 창이 화면 안'); ok(!p.errs.length, '콘솔 오류 없음 ' + p.errs.join('|')); await p.b.close();
  for (const [ago, want] of [[1, 5], [2, 1]]) { const d = new Date(Date.now() - ago * 864e5), s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; p = await open('raccoon-bath', size, { hook: HOOK, ls: FULL(12, { dday: s, dstreak: 4 }) }); await p.tap('[data-a="day"]'); await p.tap('[data-a="go"]'); await wait(p, 200); await skip(p); await play(p, 90); ok(await E(p, () => __t.sv.dstreak) === want, `${ago}일 전에 했으면 연속 ${want}`); await p.b.close(); }
}
async function extra() {
  for (const [w, h, o] of [[320, 568, {}], [360, 640, {}], [768, 1024, {}], [390, 844, { sat: 40 }], [360, 720, { noads: true }]]) {
    console.log(w + 'x' + h, JSON.stringify(o)); const p = await open('raccoon-bath', { width: w, height: h }, Object.assign({ hook: HOOK, ls: FULL(38) }, o)), nm = `${w}${o.sat ? 'n' : o.noads ? 'x' : ''}`;
    await p.screenshot({ path: `${OUT}/ex${nm}-home.png` }); for (const f of ['log', 'fanBook', 'deco', 'shop', 'daily', 'home']) { await E(p, f => f === 'log' ? __t.log(3) : f === 'daily' ? __t.daily() : __t[f](__t.home), f); await wait(p, 280); ok(await fit(p), f + ' 화면 안'); if (f !== 'home') await p.screenshot({ path: `${OUT}/ex${nm}-${f}.png` }); }
    await p.tap('#rb [data-a="go"]'); await wait(p, 200); const r = await play(p, 14, () => __t.g.t > 11); ok(r.t > 7, '실제 터치로 움직임 ' + JSON.stringify(r)); await p.screenshot({ path: `${OUT}/ex${nm}-play.png` }); await lose(p); ok(await fit(p), '진 화면 안'); ok(await p.isVisible('[data-a="rev"]') === !o.noads, o.noads ? '광고 없으면 버튼 숨김' : '광고 버튼'); await p.screenshot({ path: `${OUT}/ex${nm}-lose.png` });
    if (w === 390) { await p.context().setOffline(true); await p.tap('#rb [data-a="go"]'); await wait(p, 1500); ok(await E(p, () => __t.g.t > .8), '인터넷 끊겨도 계속'); await p.context().setOffline(false); await p.setViewportSize({ width: 844, height: 390 }); await wait(p, 300); ok(await p.isVisible('.turn'), '가로 안내'); await p.setViewportSize({ width: 390, height: 844 }); await wait(p, 300); ok(!await p.isVisible('.turn'), '세로로 돌아옴');
      const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); const f = await E(p, () => new Promise(r => { let n = 0, t = performance.now(); (function k() { n++; if (performance.now() - t < 3000) requestAnimationFrame(k); else r(n / 3); })(); })); console.log('   CPU 4배 느리게 초당', f.toFixed(0), '장'); }
    ok(!p.errs.length, '콘솔 오류 없음 ' + p.errs.join('|')); await p.b.close();
  }
}
(async () => { if (process.env.EXTRA) await extra(); else for (const vp of process.env.ONE ? [[360, 720]] : [[390, 844], [360, 720]]) await main(vp); })().catch(e => { console.log('ERR', e); process.exit(1); });
