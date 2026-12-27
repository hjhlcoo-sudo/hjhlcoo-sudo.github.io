/* 팽팽 연싸움 시험 도우미: 봇이 정한 자리로 실제 터치를 끌어 연을 움직인다 */
const { open } = require('./store-lib'), fs = require('fs'), path = require('path');
const HOOK = fs.readFileSync(path.join(__dirname, '../bot-kite.js'), 'utf8').replace(/if \(typeof module[\s\S]*$/, '') + ';window.__t={get g(){return g},sv:sv,start:start,spec:spec,home:home,begin:begin,ACT:ACT,botKite:botKite,ART:ART,MINE:MINE,boar:boar,fox:fox,reel:reel,weasel:weasel,SKY:SKY,pa:pa,el:el,rr:rr,get S(){return S},get VH(){return VH},get playing(){return playing},set hold(v){paused=v}};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
const LOOK = sk => { const t = __t, g = t.g; if (document.getElementById('sb').classList.contains('on')) return { end: 1 }; if (!g || g.st !== 'go') return {}; const a = g.tx, b = g.ty, n = performance.now(), dt = Math.min(.12, (n - (window.__bt || n)) / 1000) || .03; window.__bt = n; t.botKite(g, dt, sk); const r = { x: (g.tx - a) * t.S / 1.35, y: (g.ty - b) * t.S / 1.35 }; g.tx = a; g.ty = b; return r; };
// 창이 뜨면 1, until이 참이면 2, 시간이 다 되면 -1
async function run(p, ms, o = {}) {
  const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), v = p.viewportSize(), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), t0 = Date.now(), cx = v.width / 2, cy = v.height * .7; let on = false, px = cx, py = cy;
  const up = async () => { if (on) { await t('touchEnd'); on = false; } };
  while (Date.now() - t0 < ms) {
    if (o.until && await E(p, o.until)) { if (!o.keep) await up(); return 2; } const a = await E(p, LOOK, o.sk === undefined ? .7 : o.sk); if (a.end) { on = false; await t('touchEnd').catch(() => {}); return 1; }
    if (a.x === undefined) { await up(); await wait(p, 60); continue; }
    if (!on) { px = cx; py = cy; await t('touchStart', px, py); on = true; }
    px += a.x; py += a.y; if (px < 12 || px > v.width - 12 || py < v.height * .3 || py > v.height - 12) { px = Math.max(12, Math.min(v.width - 12, px)); py = Math.max(v.height * .3, Math.min(v.height - 12, py)); await t('touchMove', px, py); await up(); continue; } await t('touchMove', px, py); await wait(p, 16);
  } await up(); return -1;
}
module.exports = { open, HOOK, E, wait, run };
