/* 졸졸 두더지 시험 도우미: 판에 적힌 정답 길을 실제 터치로 판다 */
const { open } = require('./store-lib');
const HOOK = 'window.__t={get g(){return g},sv:sv,start:start,step:step,dig:dig,punch:punch,home:home,LV:LV,mole:mole,decoP:decoP,lose:function(){g.end=1;g.shown=1;g.why="dry";g.lack=g.need;over()},WD:WD,start2:function(n){start(n,1)},crop:crop,flower:flower,drop:drop,txt:txt,world:world,layers:layers,get V(){return [S,OX,OY]},set hold(v){paused=v},set toast(v){toastT=v}};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
async function stroke(p, pts, sp = 70) { // pts: 판 좌표 [x,y,...]
  const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), [S, ox, oy, l, t] = await E(p, () => { const r = document.getElementById('cv').getBoundingClientRect(); return [...__t.V, r.left, r.top]; }), P = (x, y) => [{ x: l + ox + x * S, y: t + oy + y * S }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: P(pts[0], pts[1]) });
  for (let i = 2; i < pts.length; i += 2) { const d = Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]), n = Math.max(1, Math.round(d / 4)); for (let k = 1; k <= n; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: P(pts[i - 2] + (pts[i] - pts[i - 2]) * k / n, pts[i - 1] + (pts[i + 1] - pts[i - 1]) * k / n) }); await wait(p, d / n / sp * 1000); } }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
const dlg = p => E(p, () => { const s = document.getElementById('sb'); return s.classList.contains('on') ? document.getElementById('sbb').innerText.replace(/\s+/g, ' ') : ''; });
async function solve(p, ms = 25000) { // 정답 길대로 파고 창이 뜰 때까지
  const s = (await E(p, () => __t.g.L.s)).slice().sort((a, b) => a[0] - b[0]); for (const a of s) { while (await E(p, t => __t.g.t < t && !__t.g.end, a[0])) await wait(p, 60); if (await E(p, () => !!__t.g.end)) break; await stroke(p, a.slice(1), 90); }
  const t0 = Date.now(); while (Date.now() - t0 < ms) { const d = await dlg(p); if (d) return d; await wait(p, 100); } return '';
}
const press = async (p, a) => { await p.tap(`#sbb [data-a="${a}"]`); await wait(p, 250); };
module.exports = { open, HOOK, E, wait, stroke, solve, dlg, press };
