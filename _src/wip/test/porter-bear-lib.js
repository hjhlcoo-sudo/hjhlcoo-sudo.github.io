/* 와르르 짐꾼 곰 시험 도우미: plan()이 고른 자리로 실제 터치로 끌어 놓고, 걸을 때는 손가락을 댄 채 옆으로 민다 */
const { open } = require('./store-lib');
const HOOK = 'window.__t={get g(){return g},sv:sv,start:start,spec:spec,newRun:newRun,bot:bot,plan:plan,body:body,step:step,home:home,good:good,bear:bear,plate:plate,scenery:scenery,PAL:PAL,GD:GD,OFS:OFS,house:house,txt:txt,get S(){return S},get GO(){return GO},set hold(v){paused=v},canGo:canGo,aim:aim,topY:topY,TOP:TOP,count:count,settled:settled};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
const LOOK = greed => { const t = __t, g = t.g; if (!g || document.getElementById('sb').classList.contains('on')) return { end: 1 }; if (g.end) return {}; if (g.st === 'go') { const d = g.s.hz.find(h => !h.done && h.x > g.x - 60); return { go: 1, phi: g.phi, aim: (m => m ? m.phi : 0)(t.aim(g)), pw: g.pw, wd: g.wind, gr: g.gr > 0 && g.grip <= 0 && !!d && (d.k === 'l' && d.x - g.x < 16 && d.x - g.x > 8 || d.k === 'w' && d.x - g.x < -12) }; } if (g.gh && (g.wt < .4 || !t.settled(g) && g.wt < 3)) return {}; const n = t.count(g), hi = g.s.lim && t.TOP - t.topY(g) > g.s.lim - 8, stop = n >= g.s.need && (!g.gh || hi || !greed && n >= g.s.mid); if (stop) return t.canGo(g) && t.settled(g) && t.GO ? { out: (r => [t.GO[0] + r.left, t.GO[1] + r.top, t.GO[2]])(document.getElementById('cv').getBoundingClientRect()) } : {}; if (!g.gh) return {}; const p = t.plan(g); return { rot: Math.abs(p.a - g.rot) > .1, x: p.x, hx: g.hx, S: t.S }; };
// 창이 뜨면 1, until이 참이면 2, 시간이 다 되면 -1. o.idle 걸을 때 손을 떼고 있음, o.f 금나비를 노림
async function run(p, ms, o = {}) {
  const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), v = p.viewportSize(), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), t0 = Date.now(); let fx = null, fy = v.height * .8;
  const up = async () => { if (fx !== null) { await t('touchEnd'); fx = null; } }, tap = async (x, y) => { await t('touchStart', x, y); await wait(p, 40); await t('touchEnd'); };
  while (Date.now() - t0 < ms) {
    if (o.until && await E(p, o.until)) { await up(); return 2; } const a = await E(p, LOOK, !!o.greed); if (a.end) { fx = null; return 1; }
    if (a.go && !o.idle) { if (a.gr) { await up(); await wait(p, 20); await tap(v.width * .5, fy); continue; } if (fx === null) { fx = v.width / 2; await t('touchStart', fx, fy); await t('touchMove', fx + 1, fy); } fx = Math.max(20, Math.min(v.width - 20, fx + (-(a.phi - (o.f ? a.aim : 0)) * 7 - a.pw * 1.1 - a.wd * .4) * .05 * v.width * .26)); await t('touchMove', fx, fy); await wait(p, 35); continue; }
    await up(); if (a.out) { await tap(a.out[0] + a.out[2] / 2, a.out[1] + 30); await wait(p, 300); } else if (a.rot) { await tap(v.width * .5, v.height * .5); await wait(p, 120); } else if (a.x !== undefined) { const d = (a.x - a.hx) * a.S / 1.1, x0 = v.width / 2 - d / 2; await t('touchStart', x0, fy); for (let i = 1; i <= 5; i++) await t('touchMove', x0 + (d || .01) * i / 5, fy - i * 3); await wait(p, 30); await t('touchEnd'); await wait(p, 250); } else await wait(p, 50);
  } await up(); return -1;
}
module.exports = { open, HOOK, E, wait, run };
