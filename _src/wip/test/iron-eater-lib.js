/* 쨍그랑 불가사리 시험 도우미: 봇이 정한 때에 실제 터치로 화면 왼쪽·오른쪽을 누른다 */
const { open } = require('./store-lib');
const HOOK = 'window.__t={get g(){return g},sv:sv,start:start,spec:spec,step:step,bulP:bulP,ic:ic,carpP:carpP,bossP:bossP,flame:flame,FU:FU,CP:CP,el:el,rr:rr,pl:pl,poly:poly,star5:star5,lg:lg,rng:rng,IT:IT,home:home,get paused(){return paused},set hold(v){paused=v},get help(){return help},notoast:function(){toast=null},get S(){return S}};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
// 공이 지느러미에 닿기 직전인 쪽을 알려 준다
const LOOK = () => { const g = __t.g; if (!g || document.getElementById('sb').classList.contains('on')) return { end: 1 }; if (g.end) return {}; if (g.srv) return g.srv.t > .4 ? { s: 0 } : {}; const h = g.bs.find(b => b.hold && b.hold.o.k === 'C'); if (h) return h.hold.t > .6 ? { s: 0 } : {}; for (const b of g.bs.concat(g.dr.filter(d => !d.bat))) { if (b.vy < -10 || b.y < 124) continue; for (let i = 0; i < 2; i++) { const f = g.fl[i], L = .045, x = b.x + b.vx * L, y = b.y + b.vy * L, u = (x - f.x) * f.s; if (u < 3 || u > 23) continue; const gap = f.y + Math.tan(.47) * Math.min(u, 17.5) - y - (b.R || 2.4) - 2.3; if (gap < 2 && gap > -9 && (u > 11 || b.vy > 70)) return { s: i }; } } return {}; };
// until: 멈출 조건. 1 창이 뜸, 2 조건, -1 시간
async function run(p, ms, until, idle) {
  const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), v = p.viewportSize(), t0 = Date.now();
  while (Date.now() - t0 < ms) { if (until && await E(p, until)) return 2; const a = await E(p, LOOK); if (a.end) return 1; if (a.s !== undefined && !(idle && !(await E(p, () => !!__t.g.srv)))) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: v.width * (a.s ? .8 : .2), y: v.height * .8 }] }); await wait(p, 110); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } else await wait(p, 8); }
  return -1;
}
module.exports = { open, HOOK, E, wait, run };
