/* 구불구불 이무기 시험 도우미: 봇이 고른 길을 실제 터치로 끌어 잇는다 */
const { open } = require('./store-lib'), { botImugi } = require('../tune-imugi');
const HOOK = ';window.__t={get g(){return g},get ph(){return ph},get path(){return path},get playing(){return playing},get paused(){return paused},set hold(v){paused=v},get S(){return S},get VH(){return VH},get BY(){return BY},get CE(){return CE},get fin(){return fin},get aim(){return aim},get fx(){return fx.length},sv:sv,X:X,Y:Y,spec:spec,start:start,home:home,begin:begin,newRun:newRun,look:look,place:place,walk:walk,inside:inside,settle:settle,MON:MON,ORB:ORB,OC:OC,head:head,body:body,pearl:pearl,lotus:lotus,pa:pa,el:el,rr:rr,lg:lg,SKY:SKY,scene:scene,objAt:objAt,set ctx(v){c=v},get ctx(){return c},set T(v){T=v}};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
const pull = p => E(p, () => { const g = __t.g; return !g ? null : JSON.parse(JSON.stringify({ s: g.s, m: g.m, B: g.B, h: g.h, base: g.base, left: g.left, hp: g.hp, st: g.st, T: g.T, ph: __t.ph, paused: __t.paused })); });
// 길을 손가락으로 끈다. hold 면 떼지 않고 돌아온다(사진용)
async function trace(p, path, o = {}) {
  const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const q = await E(p, a => { const b = document.getElementById('cv').getBoundingClientRect(); return a.map(i => [b.left + __t.X(i) * __t.S, b.top + __t.Y(i) * __t.S]); }, path); await t('touchStart', q[0][0], q[0][1]);
  for (let i = 1; i < q.length; i++) { for (let k = 1; k <= 3; k++) await t('touchMove', q[i - 1][0] + (q[i][0] - q[i - 1][0]) * k / 3, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * k / 3); if (o.slow) await wait(p, 40); } p.up = () => t('touchEnd'); if (!o.hold) await t('touchEnd');
}
const at = async (p, x, y) => { const q = await E(p, a => { const b = document.getElementById('cv').getBoundingClientRect(); return [b.left + a[0] * __t.S, b.top + a[1] * __t.S]; }, [x, y]); await p.touchscreen.tap(q[0], q[1]); };
// 끝날 때까지 논다. 창이 뜨면 1, until 이 참이면 2, 시간이 다 되면 -1
async function run(p, ms, o = {}) {
  const t0 = Date.now(); while (Date.now() - t0 < ms) {
    if (o.until && await E(p, o.until)) return 2; const g = await pull(p); if (!g) return 0; if (g.paused) return 1; if (g.ph !== 'idle') { await wait(p, 60); continue; }
    const b = o.path ? o.path(g) : botImugi(g, o.sk === undefined ? .5 : o.sk); if (!b || !b.length) throw Error('둘 길이 없음'); await trace(p, b, o); if (o.hold) return 3; const n = await E(p, () => __t.ph); if (n === 'idle') { p.miss = (p.miss || 0) + 1; if (p.miss > 5) throw Error('끌어도 안 움직임 ' + JSON.stringify(b)); }
    await wait(p, 120);
  } return -1;
}
module.exports = { open, HOOK, E, wait, run, trace, pull, at, botImugi };
