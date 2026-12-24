/* 꼬마 해녀 숨비: 실제 터치로 끌어서 진행. [WIP=1] OUT=<폴더> node _src/wip/test/sumbi.js (ONE=1이면 360 폭만, EXTRA=1이면 작은 화면·노치·광고 없음·오프라인·오늘의 바다만, 거기에 LATE=1이면 노치부터) */
const { open } = require('./store-lib'); const OUT = process.env.OUT || '.';
const HOOK = 'window.__t={get g(){return g},sv:sv,bot:bot,step:step,start:start,home:home,shop:shop,begin:begin,left:left,get paused(){return paused},get ad(){return !!window.GAME_ADS}};';
const ok = (v, s) => { console.log(v ? '  ok ' : '  실패 ', s); if (!v) process.exitCode = 1; };
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
async function play(p, limit, o = {}) { // 봇이 정한 방향으로 손가락을 끈다
  const cdp = await p.context().newCDPSession(p), v = p.viewportSize(), cx = v.width / 2, cy = v.height * .7, t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const end = Date.now() + limit * 1000; let down = false, n = 0; await E(p, () => { __t.me = null; });
  while (Date.now() < end) {
    const a = await E(p, () => { const T = window.__t, g = T.g; if (/win|lose/.test(g.st) || T.paused) return null; T.me = T.me || { skill: .8 }; return T.bot(g, T.me, .05); }); if (!a || o.until && await E(p, o.until)) break;
    if (!down) { await t('touchStart', cx, cy); down = true; } await t('touchMove', cx + a[0] * 40, cy + a[1] * 40); await wait(p, 30); if (o.shot && ++n % 60 === 0 && n / 60 <= (o.max || 6)) await p.screenshot({ path: `${OUT}/${o.shot}-${n / 60}.png` });
  }
  if (down) await t('touchEnd'); if (!o.until) await wait(p, 2600); return E(p, () => ({ st: __t.g.st, dive: __t.g.dive, star: __t.g.star, earn: __t.g.earn, t: Math.round(__t.g.t), hits: __t.g.hits }));
}
module.exports = { play, E, wait, HOOK, ok, OUT };
async function main(vp) {
  console.log(vp.join('x')); const n = vp[0], p = await open('sumbi', { width: vp[0], height: vp[1] }, { hook: HOOK }), tap = a => p.tap(`#sb [data-a="${a}"]`), shot = s => p.screenshot({ path: `${OUT}/sm${n}-${s}.png` }), txt = () => p.textContent('#sbb'); let r, c;
  await wait(p, 600); await shot('home'); ok(await p.back() === false, '첫 화면에서 뒤로가기는 앱에 맡김'); ok(!await p.isVisible('#ovshare'), '공유 버튼 없음');
  await tap('go'); await wait(p, 300); await shot('intro'); await tap('go'); await wait(p, 900); await shot('top'); r = await play(p, 90, { shot: 'sm' + n + '-d1' }); ok(r.st === 'win', '1일째를 실제 터치로 끝냄 ' + JSON.stringify(r)); await shot('win');
  ok(await p.isVisible('[data-a="dbl"]'), '두 배 광고 버튼 보임'); c = await E(p, () => __t.sv.coin); await E(p, () => { __sdk.mode = 'no'; }); await tap('dbl'); await wait(p, 500); ok(await E(p, () => __t.sv.coin) === c, '광고를 끝까지 안 보면 그대로'); await wait(p, 2600); await E(p, () => { __sdk.mode = 'ok'; }); await tap('dbl'); await wait(p, 600); ok(await E(p, () => __t.sv.coin) > c, '끝까지 보면 두 배');
  await tap('up'); await wait(p, 200); await shot('shop'); ok(await p.back() === true, '도구 창에서 뒤로가기'); await tap('go'); await wait(p, 500); ok(await E(p, () => __t.g.day) === 2, '2일째 시작');
  // 숨이 다할 때까지 버티기 → 거북이 → 세 번 다 쓰면 끝
  await play(p, 20, { until: () => __t.g.st === 'dive' && __t.g.p.y > 3 }); await E(p, () => { __t.g.air = 2; }); await wait(p, 1000); await shot('low'); await wait(p, 2300); await shot('faint'); await wait(p, 1600); ok(await E(p, () => __t.g.st === 'top' && __t.g.dive === 2), '숨이 다하면 거북이가 데려다주고 물질 1번 씀');
  await wait(p, 700); await shot('ring'); let w; for (let i = 0; i < 80; i++) { w = await E(p, () => __t.g.wh); if (w > 1.02 && w < 1.2) break; await wait(p, 12); } await p.touchscreen.tap(n / 2, vp[1] * .8); await wait(p, 200); await shot('whistle'); ok(await E(p, () => __t.g.bonus) > 0, '숨비소리 성공');
  ok(await p.back() === true && await E(p, () => __t.paused), '노는 중 뒤로가기는 쉬기'); await shot('pause'); await tap('home'); await wait(p, 200); ok((await txt()).includes('이어하기'), '이어하기 보임'); await tap('go'); ok(await E(p, () => __t.g.dive) === 2, '이어한 물질 번호 유지');
  for (let i = 0; i < 2; i++) { await play(p, 20, { until: () => __t.g.st === 'dive' && __t.g.p.y > 2.5 }); await E(p, () => { __t.g.air = .3; }); await wait(p, 3400); } await wait(p, 1500); ok(await E(p, () => __t.g.st) === 'lose', '세 번 다 쓰면 끝'); await shot('lose'); await E(p, () => { __sdk.mode = 'err'; }); await tap('rev'); await wait(p, 400); ok((await txt()).includes('지금은 광고가 없어요'), '광고 오류 안내'); await wait(p, 2600); await E(p, () => { __sdk.mode = 'ok'; }); await tap('rev'); await wait(p, 700); ok(await E(p, () => __t.g.st === 'top' && __t.g.dives === 4), '광고 보고 한 번 더 잠수');
  r = await play(p, 90); console.log('   ', JSON.stringify(r));
  if (r.st === 'win') { const got = await E(p, () => [__t.sv.coin, __t.g.got]); await E(p, () => { __sdk.wait = 1500; }); await tap('dbl'); await p.back(); await wait(p, 2000); ok(await E(p, () => __t.sv.coin) === got[0] + got[1], '창을 떠난 뒤 늦게 온 보상도 지급'); }
  ok(!p.errs.length, '콘솔 오류 없음 ' + p.errs.slice(0, 3)); await p.b.close();
}
const fit = p => E(p, () => { const b = document.getElementById('sbb'), r = b.getBoundingClientRect(), bad = [...b.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.left < r.left - 4 || q.right > r.right + 4 || q.bottom > r.bottom + 4); }); return r.top >= 0 && r.bottom <= innerHeight && b.scrollHeight <= b.clientHeight + 2 && !bad.length; });
const FULL = (day, more) => ({ ttg_sumbi_save: JSON.stringify(Object.assign({ day, coin: 5000, up: { lung: 6, fin: 4, net: 5, pick: 3, lamp: 2, suit: 2 }, star: Object.fromEntries([...Array(day - 1)].map((_, i) => [i + 1, i % 3 + 1])), book: { sora: 60, miyeok: 11, bok: 20, box: 3, gae: 101 }, seen: Math.floor((day - 1) / 10) + 1, deep: 44 }, more || {})) });
async function extra() {
  for (const [w, h, sat, noads] of process.env.LATE ? [[390, 844, 40], [360, 720, 0, 1]] : [[320, 568], [360, 640], [768, 1024], [390, 844, 40], [360, 720, 0, 1]]) {
    console.log(`${w}x${h}${sat ? ' 노치' : ''}${noads ? ' 광고 없음' : ''}`); const p = await open('sumbi', { width: w, height: h }, { hook: HOOK, sat, noads, ls: FULL(28) }), tap = a => p.tap(`#sb [data-a="${a}"]`), shot = s => p.screenshot({ path: `${OUT}/sx${w}x${h}-${s}.png` });
    ok(await fit(p), '첫 화면'); for (const a of ['log', 'book', 'deco', 'up', 'day']) { await tap(a); await wait(p, 260); ok(await fit(p), a + ' 창'); if (w === 320) await shot(a); ok(await p.back(), a + ' 뒤로가기'); }
    if (w === 390) { // 오늘의 바다: 마지막 물질만 터치로, 어제까지 연속 3일이던 것으로
      await E(p, () => { const d = new Date(); d.setDate(d.getDate() - 1); __t.sv.dday = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); __t.sv.dstreak = 3; }); await tap('day'); await tap('go'); await wait(p, 400); await E(p, () => { __t.g.dive = 3; });
      const r = await play(p, 90); ok(r.st === 'win' && await E(p, () => __t.sv.dstreak) === 4, '오늘의 바다 끝, 연속 4일째 ' + JSON.stringify(r)); await shot('daily'); const c = await E(p, () => __t.sv.coin); await tap('re'); await tap('go'); await wait(p, 300); await E(p, () => { __t.g.dive = 3; }); await play(p, 20, { until: () => __t.g.st === 'dive' && __t.g.p.y > 2.5 }); await E(p, () => { __t.g.air = .3; }); await wait(p, 5500); ok(await E(p, () => __t.g.st) === 'win' && await E(p, () => __t.sv.dstreak) === 4 && await E(p, () => __t.sv.coin) === c, '같은 날 다시 하면 보상 없음'); await tap('x');
    }
    if (w === 320 || noads) { await tap('go'); await wait(p, 400); await p.context().setOffline(true); const r = await play(p, 150); console.log('   ', JSON.stringify(r)); ok(/win|lose/.test(r.st), '인터넷 끊긴 채 하루 끝'); ok(await fit(p), '결과 창'); await shot('end'); if (noads) ok(!await p.locator('#sb .ad').count(), '광고 버튼 없음'); await p.context().setOffline(false); }
    if (w === 360 && h === 640) { await p.setViewportSize({ width: 740, height: 340 }); await wait(p, 300); ok(await p.isVisible('.turn'), '가로 화면 안내'); await p.setViewportSize({ width: 360, height: 640 }); await wait(p, 300); ok(await fit(p), '다시 세로'); }
    await shot('last'); ok(!p.errs.length, '콘솔 오류 없음 ' + p.errs.slice(0, 3)); await p.b.close();
  }
  const p = await open('sumbi', { width: 360, height: 720 }, { hook: HOOK, ls: FULL(38) }), cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.tap('#sb [data-a="go"]'); await wait(p, 600); await E(p, () => { let n = 0; window.__fps = () => n; (function f() { n++; requestAnimationFrame(f); })(); __t.t0 = performance.now(); }); await play(p, 15); console.log('CPU 4배 느리게: 초당', await E(p, () => Math.round(__fps() / (performance.now() - __t.t0) * 1000)), '장'); await p.b.close();
}
if (require.main === module) (async () => { if (process.env.EXTRA) return extra(); if (!process.env.ONE) await main([390, 844]); await main([360, 720]); })();
