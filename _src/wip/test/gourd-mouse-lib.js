/* 바가지 쓴 서생원 시험 도우미: 봇이 정한 쪽으로 실제 터치로 끌고, 멈출 때는 손을 뗀다 */
const { open } = require('./store-lib');
const HOOK = 'window.__t={get g(){return g},sv:sv,start:start,spec:spec,bot:bot,step:step,mouse:mouse,gourd:gourd,drawG:drawG,beast:beast,food:food,bellP:bellP,bundle:bundle,el:el,rr:rr,qd:qd,pl:pl,poly:poly,star5:star5,lg:lg,adiff:adiff,cellOf:cellOf,booAt:booAt,get Z(){return Z},get paused(){return paused},set hold(v){paused=v},get help(){return help},notoast:function(){toast=null},get stick(){return stick}};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
// until: 멈출 조건, skill: 봇 솜씨. 1 창이 뜸, 2 조건, -1 시간
async function run(p, ms, until, skill, keep) {
  const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), t0 = Date.now(), vp = p.viewportSize(), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), ox = vp.width / 2, oy = vp.height * .55; let last = Date.now(), dn = false, r = -1;
  while (Date.now() - t0 < ms) {
    const now = Date.now(), dt = Math.min(.2, (now - last) / 1000); last = now;
    const a = await E(p, ([dt, k, u]) => { const g = __t.g; if (!g || document.getElementById('sb').classList.contains('on')) return { end: 1 }; if (u && eval(u)) return { end: 2 }; const s = __t.stick, b = __t.bot(g, k, dt); const q = document.getElementById('cv').getBoundingClientRect(); return { b, s: s && [s.x + q.left, s.y + q.top] }; }, [dt, skill || .7, until || '']);
    if (a.end) { r = a.end; break; }
    if (!a.b) { if (dn) { await T('touchEnd'); dn = false; } await wait(p, 15); continue; }
    if (!dn) { await T('touchStart', ox, oy); dn = true; a.s = [ox, oy]; } const l = a.b.m > .62 ? 56 : 26, s = a.s || [ox, oy]; await T('touchMove', Math.max(5, Math.min(vp.width - 5, s[0] + a.b.x * l)), Math.max(5, Math.min(vp.height - 5, s[1] + a.b.y * l))); await wait(p, 12);
  }
  if (dn && !keep) await T('touchEnd'); return r;
}
module.exports = { open, HOOK, E, wait, run };
