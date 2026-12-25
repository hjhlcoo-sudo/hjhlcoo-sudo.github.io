/* 덥석 꼬리낚시 시험 도우미: 봇이 정한 방향대로 실제 터치로 끈다 */
const { open } = require('./store-lib');
const HOOK = 'window.__t={get g(){return g},sv:sv,start:start,spec:spec,bot:bot,step:step,fishP:fishP,bear:bear,boatP:boatP,hatP:hatP,leaf:leaf,el:el,rr:rr,qd:qd,pl:pl,poly:poly,star5:star5,baitP:baitP,otterP:otterP,turtleP:turtleP,lg:lg,WT:WT,get paused(){return paused},set hold(v){paused=v},get help(){return help},quiet:function(){toast=null;fx=[]},get S(){return S}};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
// until: 멈출 조건, skill: 봇 솜씨. 창이 뜨면 끝난다
async function run(p, ms, until, skill) {
  const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), t0 = Date.now(), vp = p.viewportSize(), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); let x = 0, y = 0, down = false, last = Date.now(), res = -1;
  while (Date.now() - t0 < ms) {
    const now = Date.now(), dt = Math.min(.12, (now - last) / 1000); last = now;
    const a = await E(p, ([dt, k]) => { const g = __t.g; if (!g || document.getElementById('sb').classList.contains('on')) return { end: 1 }; const s = [g.tx, g.ty, g.pull], st = g.st; __t.bot(g, k, dt); const r = { st, dx: (g.tx - s[0]) / 1.4 * __t.S, dy: (g.ty - s[1]) / 1.4 * __t.S, dp: (g.pull - s[2]) * __t.S }; g.tx = s[0]; g.ty = s[1]; g.pull = s[2]; return r; }, [dt, skill || .7]);
    if (a.end) { res = 1; break; } if (until && await E(p, until)) { res = 2; break; }
    if (a.st === 'haul' || a.st === 'lost') { if (down) { await T('touchEnd'); down = false; } await wait(p, 40); continue; }
    if (down && (x < 25 || x > vp.width - 25 || y < 70 || y > vp.height - 90)) { await T('touchEnd'); down = false; }
    if (!down) { x = vp.width / 2; y = vp.height / 2; await T('touchStart', x, y); down = true; continue; }
    if (a.st === 'fight') x += Math.max(-60, Math.min(60, a.dp)); else { const q = Math.min(1, 45 / (Math.hypot(a.dx, a.dy) || 1)); x += a.dx * q; y += a.st === 'cast' ? 14 : a.dy * q; }
    x = Math.max(4, Math.min(vp.width - 4, x)); y = Math.max(4, Math.min(vp.height - 4, y)); await T('touchMove', x, y); await wait(p, 16);
  }
  if (down) await T('touchEnd'); return res;
}
module.exports = { open, HOOK, E, wait, run };
