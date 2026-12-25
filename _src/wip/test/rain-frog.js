/* 쭉쭉 청개구리: 실제 터치로 진행. [WIP=1] OUT=<폴더> node _src/wip/test/rain-frog.js */
const { open } = require('./store-lib'); const OUT = process.env.OUT || '.';
const HOOK = 'window.__t={get g(){return g},sv:sv,bot:bot,start:start,home:home,X:X,Y:Y,get paused(){return paused},get cam(){return cam},set cam(v){cam=v},lite:function(){return lite}};';
const ok = (v, s) => { console.log(v ? '  ok ' : '  실패 ', s); if (!v) process.exitCode = 1; };
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
// 봇이 누를 곳과 뗄 때를 정하고, 실제 터치로 누른다
async function play(p, limit, o = {}) {
  const cdp = await p.context().newCDPSession(p), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); const end = Date.now() + limit * 1000; let down = 0, n = 0, at = Date.now();
  await E(p, s => { __t.me = { skill: s, seed: Date.now() % 999 }; }, o.skill === undefined ? .9 : o.skill);
  while (Date.now() < end) {
    const dt = (Date.now() - at) / 1000; at = Date.now(); const a = await E(p, dt => { const T = window.__t, g = T.g; if (/win|lose/.test(g.st) || T.paused) return 'end'; const a = T.bot(g, T.me, dt); return Array.isArray(a) ? [document.getElementById("cv").getBoundingClientRect().left + T.X(a[0]), document.getElementById("cv").getBoundingClientRect().top + T.Y(a[1])] : a; }, dt);
    if (a === 'end' || o.until && await E(p, o.until)) break;
    if (a === 'up' && down) { await t('touchEnd'); down = 0; } else if (Array.isArray(a) && !down) { await t('touchStart', a[0], Math.max(70, a[1])); down = 1; }
    if (o.shot && ++n % (o.every || 40) === 0 && n / (o.every || 40) <= (o.max || 5)) await p.screenshot({ path: `${OUT}/${o.shot}-${n / (o.every || 40)}.png` }); await wait(p, 8);
  }
  if (down) await t('touchEnd'); if (!o.until) await wait(p, 2300); return E(p, () => ({ st: __t.g.st, top: Math.round(__t.g.top), star: __t.g.star, zing: __t.g.zing, falls: __t.g.falls, t: Math.round(__t.g.t) }));
}
module.exports = { play, E, wait, HOOK, ok, OUT, open };
const FULL = (n, more) => ({ ttg_frog_save: JSON.stringify(Object.assign({ v: 1, n, coin: 5000, seen: Math.floor((n - 1) / 10) + 1, up: { len: 3, leaf: 1, zing: 2, fun: 2, mag: 2 }, hat: 1, star: Object.fromEntries([...Array(n - 1)].map((_, i) => [i + 1, i % 3 + 1])), st: { m: 4000, zing: 400, eat: 12, fun: 9, best: 12, clean: 8, dew: 50 } }, more || {})) });
const fit = p => E(p, () => { const b = document.getElementById('sbb'), r = b.getBoundingClientRect(), bad = [...b.querySelectorAll('*')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.left < r.left - 4 || q.right > r.right + 4 || q.bottom > r.bottom + 4); }); return r.top >= 0 && r.bottom <= innerHeight && b.scrollHeight <= b.clientHeight + 2 && !bad.length; });
const sink = async p => { await E(p, () => { __t.g.st = 'go'; __t.g.leaf = 0; __t.g.p.a = -1; __t.g.p.inv = 0; __t.g.p.fev = 0; __t.g.p.y = __t.g.water - .1; }); await wait(p, 1900); }; // 물에 빠뜨리기
async function main(vp) {
  const w = vp[0]; console.log(vp.join('x')); const p = await open('rain-frog', { width: w, height: vp[1] }, { hook: HOOK }), tap = a => p.tap(`#sb [data-a="${a}"]`), shot = s => p.screenshot({ path: `${OUT}/f${w}-${s}.png` }), txt = () => p.textContent('#sbb'), coin = () => E(p, () => __t.sv.coin); let r, c;
  await wait(p, 300); await shot('home'); ok(await p.back() === false, '첫 화면에서 뒤로가기는 앱에 맡김'); ok(!await p.isVisible('#ovshare'), '공유 버튼 없음');
  await tap('go'); await tap('go'); await wait(p, 400); r = await play(p, 60); ok(r.st === 'win', '1단계를 실제 터치로 끝냄 ' + JSON.stringify(r)); ok(await fit(p), '도착 창'); await shot('win');
  c = await coin(); await E(p, () => { __sdk.mode = 'no'; }); await tap('dbl'); await wait(p, 500); ok(await coin() === c, '광고를 끝까지 안 보면 그대로'); await wait(p, 2300); await E(p, () => { __sdk.mode = 'ok'; }); await tap('dbl'); await wait(p, 600); ok(await coin() > c, '끝까지 보면 두 배'); c = await coin(); await tap('dbl'); await wait(p, 500); ok(await coin() === c, '두 번은 안 줌');
  await tap('up'); ok(await fit(p), '키우기 창'); ok(await p.back() && (await txt()).includes('다음 단계'), '키우기에서 뒤로가면 결과 창'); await tap('go'); await wait(p, 300); ok(await E(p, () => __t.g.n) === 2, '2단계 시작'); r = await play(p, 60); ok(r.st === 'win', '2단계 끝 ' + JSON.stringify(r)); await tap('go'); await wait(p, 300);
  await play(p, 20, { until: () => __t.g.p.y > 12 }); ok(await p.back() === true && await E(p, () => __t.paused), '노는 중 뒤로가기는 쉬기'); const y = await E(p, () => __t.g.p.y); await wait(p, 500); ok(await E(p, () => __t.g.p.y) === y, '쉬는 동안 멈춤'); await tap('snd'); ok(await E(p, () => localStorage.ttg_mute) === '1', '소리 끄기'); await tap('snd'); await tap('vib'); await tap('vib'); ok(await p.back() && !await E(p, () => __t.paused), '뒤로가기로 계속하기');
  await sink(p); ok((await txt()).includes('첨벙'), '물에 빠지면 끝'); ok(await fit(p), '실패 창'); await shot('lose'); await E(p, () => { __sdk.mode = 'err'; }); await tap('rev'); await wait(p, 400); ok((await txt()).includes('지금은 광고가 없어요'), '광고 오류 안내'); await wait(p, 2300); await E(p, () => { __sdk.mode = 'ok'; }); await tap('rev'); await wait(p, 500); ok(await E(p, () => __t.g.st === 'go' && __t.g.p.y > __t.g.water), '이어서 오르기'); await shot('revive');
  await sink(p); ok(!await p.locator('[data-a="rev"]').count(), '이어하기는 한 판에 한 번');
  await tap('go'); await wait(p, 300); ok(await E(p, () => __t.g.st) === 'wait', '다시 도전하면 처음부터'); r = await play(p, 60); ok(r.st === 'win', '3단계 끝 ' + JSON.stringify(r)); await E(p, () => { __sdk.wait = 1200; }); c = await coin(); const won = await E(p, () => __t.g.won); await tap('dbl'); await p.back(); await wait(p, 1700); ok(await coin() === c + won, '창을 떠난 뒤 늦게 온 보상도 지급'); await tap('go'); await wait(p, 200); await sink(p); c = await coin(); await tap('rev'); await tap('home'); await wait(p, 1700); ok(await coin() === c + 40 && !await E(p, () => __t.g.rev), '떠난 뒤 늦게 온 이어하기는 반디로');
  ok(!p.errs.length, '콘솔 오류 없음 ' + p.errs.slice(0, 3)); await p.b.close();
}
async function extra() {
  for (const [w, h, sat, noads] of process.env.WIDE ? [[768, 1024]] : [[320, 568], [360, 640], [768, 1024], [390, 844, 40], [360, 720, 0, 1]]) {
    console.log(`${w}x${h}${sat ? ' 노치' : ''}${noads ? ' 광고 없음' : ''}`); const d = new Date(Date.now() - 864e5), yd = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); const p = await open('rain-frog', { width: w, height: h }, { hook: HOOK, sat, noads, ls: FULL(38, { dday: yd, dstreak: 3, dtop: 50, dbest: 60 }) }), tap = a => p.tap(`#sb [data-a="${a}"]`), shot = s => p.screenshot({ path: `${OUT}/x${w}x${h}-${s}.png` });
    ok(await fit(p), '첫 화면'); await shot('home'); for (const a of ['up', 'log', 'deco', 'ach', 'day', 'set']) { await tap(a); await wait(p, 260); ok(await fit(p), a + ' 창'); if (w === 320) await shot(a); ok(await p.back(), a + ' 뒤로가기'); }
    if (sat) { await tap('day'); await tap('go'); await wait(p, 300); let r = await play(p, 200, { skill: .5 }); await wait(p, 300); ok(r.st === 'lose' && await E(p, () => __t.sv.dstreak) === 4, '오늘의 소나기 끝, 연속 4일 ' + JSON.stringify(r)); ok(await fit(p), '결과 창'); await shot('daily'); const c = await E(p, () => [__t.sv.coin, __t.sv.dtop]); await tap('go'); await wait(p, 300); await sink(p); ok(await E(p, () => __t.sv.dstreak) === 4 && await E(p, () => __t.sv.coin) === c[0] && await E(p, () => __t.sv.dtop) === c[1], '같은 날 다시 하면 상과 연속 기록 그대로'); await tap('home'); }
    await p.context().setOffline(true); await tap('go'); await wait(p, 400); const r = await play(p, 90, { shot: `x${w}x${h}`, max: 2, every: 90 }); ok(/win|lose/.test(r.st), '인터넷 끊긴 채 한 판 ' + JSON.stringify(r)); ok(await fit(p), '결과 창'); await shot('end'); if (noads) ok(!await p.locator('#sb .ad').count(), '광고 버튼 없음'); await p.context().setOffline(false);
    if (w === 360 && h === 640) { await p.setViewportSize({ width: 740, height: 340 }); await wait(p, 300); ok(await p.isVisible('.turn'), '가로 화면 안내'); await p.setViewportSize({ width: 360, height: 640 }); await wait(p, 300); ok(await fit(p), '다시 세로'); }
    ok(!p.errs.length, '콘솔 오류 없음 ' + p.errs.slice(0, 3)); await p.b.close();
  }
  for (const n of [5, 15, 25, 35]) { const p = await open('rain-frog', { width: 360, height: 720 }, { hook: HOOK, dpr: 2, ls: FULL(n) }), cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.tap('#sb [data-a="go"]'); await wait(p, 600); await E(p, () => { let n = 0; window.__fps = () => n; (function f() { n++; requestAnimationFrame(f); })(); __t.t0 = performance.now(); }); await play(p, 8); console.log(n + '단계 CPU 4배 느리게: 초당', await E(p, () => Math.round(__fps() / (performance.now() - __t.t0) * 1000)), '장, 간단히 그리기', await E(p, () => __t.lite())); await p.b.close(); }
}
if (require.main === module) (async () => { if (process.env.EXTRA) return extra(); if (!process.env.ONE) await main([390, 844]); await main([360, 720]); })();
