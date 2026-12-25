/* 핑그르 도토리 시험 도우미: 봇이 정한 방향대로 실제 터치로 끌고 뗀다 */
const { open } = require('./store-lib');
const HOOK = 'window.__t={get g(){return g},sv:sv,start:start,spec:spec,bot:bot,step:step,topP:topP,chip:chip,LT:LT,LK:LK,TL:TL,el:el,rr:rr,qd:qd,pl:pl,poly:poly,star5:star5,lg:lg,get paused(){return paused},set hold(v){paused=v},get help(){return help},notoast:function(){toast=null},get S(){return S},get aim(){return aim}};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
// until: 멈출 조건, skill: 봇 솜씨. 창이 뜨면 끝난다 (1 창, 2 조건, -1 시간)
async function run(p, ms, until, skill) {
  const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), t0 = Date.now(), vp = p.viewportSize(), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); let last = Date.now();
  while (Date.now() - t0 < ms) {
    const now = Date.now(), dt = Math.min(.2, (now - last) / 1000); last = now;
    if (until && await E(p, until)) return 2;
    const a = await E(p, ([dt, k]) => { const g = __t.g; if (!g || document.getElementById('sb').classList.contains('on')) return { end: 1 }; return __t.bot(g, k, dt); }, [dt, skill || .7]);
    if (!a) { await wait(p, 25); continue; } if (a.end) return 1; const x = vp.width / 2, y = vp.height / 2;
    if (a.sp) { await T('touchStart', x, y); await T('touchEnd'); await wait(p, 60); continue; }
    const l = 14 + a.p * 86, ex = x + Math.cos(a.a) * l, ey = y + Math.sin(a.a) * l * .88; await T('touchStart', x, y); await T('touchMove', (x + ex) / 2, (y + ey) / 2); await T('touchMove', ex, ey); await wait(p, 30); await T('touchEnd'); await wait(p, 30);
  }
  return -1;
}
module.exports = { open, HOOK, E, wait, run };
