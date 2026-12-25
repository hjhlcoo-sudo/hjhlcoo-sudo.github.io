/* 삽살이 눈썰매 시험 도우미: 봇이 정한 때에 실제 터치로 누르고 뗀다 */
const { open } = require('./store-lib'); const OUT = process.env.OUT || '.';
const HOOK = 'window.__t={get R(){return R},get S(){return S},get got(){return got},get hold(){return hold},get cd(){return cd},get rew(){return rew},get paused(){return paused},get playing(){return playing},get cam(){return cam},get qual(){return qual},sv:sv,start:start,home:home,bot:bot,flip:flip,rng:rng,ht:ht,X:X,Y:Y,snaps:function(){return snaps.length},set paused(v){paused=v},dogP:dogP,palP:palP,snowman:snowman,chest:chest,deco:deco,el:el,WD:WD,set toast(v){toast=v},set pops(v){pops=v}};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
async function play(p, limit, o = {}) {
  const cdp = await p.context().newCDPSession(p), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); const end = Date.now() + limit * 1000; let down = 0, n = 0;
  await E(p, sk => { __t.me = { sk, r: __t.rng(Date.now() % 999), t: 0, at: performance.now() }; }, o.skill === undefined ? .97 : o.skill); const vp = p.viewportSize(), px = vp.width * .6, py = vp.height * .7;
  while (Date.now() < end) {
    const a = await E(p, () => { const T = __t; if (T.paused || !T.R || T.R.end) return 'end'; const q = performance.now(), dt = (q - T.me.at) / 1000; T.me.at = q; return T.cd > .45 && T.cd < 90 ? false : T.cd > 90 ? true : T.bot(T.R.C, T.R.me, T.me, dt) || false; });
    if (a === 'end' || o.until && await E(p, o.until)) break;
    if (a && !down) { await t('touchStart', px, py); down = 1; } else if (!a && down) { await t('touchEnd'); down = 0; }
    if (o.flip && !down && await E(p, () => __t.R.me.air && __t.R.me.at > .1 && __t.R.me.fl <= 0 && __t.R.C && (__t.ht(__t.R.C, __t.R.me.x) - __t.R.me.y) > (__t.R.me.vy < 0 ? 90 : 200))) { await t('touchStart', px, py); await t('touchMove', px, py - 25); await t('touchMove', px, py - 60); await t('touchEnd'); }
    if (o.shot && ++n % (o.every || 60) === 0 && n / (o.every || 60) <= (o.max || 5)) await p.screenshot({ path: `${OUT}/${o.shot}-${n / (o.every || 60)}.png` }); await wait(p, 6);
  }
  if (down) await t('touchEnd'); if (!o.until && !o.noend) await wait(p, 2400); return E(p, () => ({ star: __t.R.star, rank: __t.R.rank, t: Math.round(__t.R.t), perf: __t.R.me.perf, flips: __t.R.me.flips, x: Math.round(__t.R.me.x), got: __t.got }));
}
const FULL = (n, more) => ({ ttg_sled_save: JSON.stringify(Object.assign({ v: 1, n, coin: 5000, seen: Math.floor((n - 1) / 10) + 1, tut: 1, tip: { ramp: 1, man: 1, kite: 1, wind: 1 }, up: { glide: 3, boost: 3, dash: 2, turbo: 2, mag: 2 }, sled: 2, scarf: 4, own: [0, 2], star: Object.fromEntries([...Array(n - 1)].map((_, i) => [i + 1, i % 3 + 1])), ach: { perf: 150, flip: 12, smash: 40, kite: 5, turbo: 30, first: 16, combo: 9, kmh: 140 } }, more || {})) });
module.exports = { open, play, E, wait, HOOK, FULL, OUT };
