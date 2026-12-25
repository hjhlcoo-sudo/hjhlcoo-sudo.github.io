/* 달밤 강강술래 시험 도우미: 봇이 정한 방향대로 실제 터치로 끈다 */
const { open } = require('./store-lib');
const HOOK = 'window.__t={get g(){return g},sv:sv,start:start,spec:spec,bot:bot,step:step,kidP:kidP,enP:enP,moonP:moonP,flame:flame,lead:lead,pal:pal,el:el,rr:rr,pl:pl,poly:poly,star5:star5,lg:lg,get paused(){return paused},set hold(v){paused=v},get help(){return help},notoast:function(){toast=null},get S(){return S}};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
// until: 멈출 조건, skill: 봇 솜씨. 1 창이 뜸, 2 조건, -1 시간
async function run(p, ms, until, skill) {
  const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), t0 = Date.now(), v = p.viewportSize(), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), x = v.width / 2, y = v.height * .6; let last = Date.now(), dn = 0, r = -1;
  while (Date.now() - t0 < ms) {
    const now = Date.now(), dt = Math.min(.2, (now - last) / 1000); last = now; if (until && await E(p, until)) { r = 2; break; }
    const a = await E(p, ([dt, k]) => { const g = __t.g; if (!g || document.getElementById('sb').classList.contains('on')) return { end: 1 }; if (g.end) return {}; const sp = g.sp >= 1; g.b && (g.b.n = 0); return { sp, a: __t.bot(g, k, dt) }; }, [dt, skill || .8]);
    if (a.end) { r = 1; break; } if (a.sp) { if (dn) { await T('touchEnd'); dn = 0; } await T('touchStart', v.width - 47, v.height - 45); await T('touchEnd'); await wait(p, 60); continue; }
    if (a.a === undefined || a.a === null) { await wait(p, 25); continue; } if (!dn) { await T('touchStart', x, y); dn = 1; } await T('touchMove', x + Math.cos(a.a) * 34, y + Math.sin(a.a) * 34); await wait(p, 12);
  }
  if (dn) await T('touchEnd'); return r;
}
module.exports = { open, HOOK, E, wait, run };
// 등불 하나만 남긴 뒤, 실제 터치로 어둠이에게 달려가 부딪혀서 진다
async function lose(p) {
  const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), v = p.viewportSize(), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), x = v.width / 2, y = v.height * .6, t0 = Date.now(); await T('touchStart', x, y);
  while (Date.now() - t0 < 60000) { const a = await E(p, () => { const g = __t.g; if (!g || g.end) return 'end'; g.hp = Math.min(g.hp, 1); g.sp = 0; const e = g.es.filter(e => !e.cage && e.k !== 5 && e.born <= 0).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0]; return e ? Math.atan2(e.y - g.y, e.x - g.x) : 0; }); if (a === 'end') break; await T('touchMove', x + Math.cos(a) * 34, y + Math.sin(a) * 34); await wait(p, 20); }
  await T('touchEnd'); await p.waitForFunction(() => document.getElementById('sb').classList.contains('on'), null, { timeout: 20000 }); await wait(p, 600);
}
module.exports.lose = lose;
