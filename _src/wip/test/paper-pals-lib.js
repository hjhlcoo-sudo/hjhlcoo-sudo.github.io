/* 착착 종이동무 시험 도우미: 정답 접는 선을 실제 터치로 접는다 */
const { open } = require('./store-lib');
const HOOK = 'window.__t={get g(){return g},sv:sv,start:start,home:home,win:win,over:over,SX2:SX2,SY2:SY2,nextSol:nextSol,pathOf:pathOf,levelOf:levelOf,FIG:FIG,pal:pal,spr:spr,lantern:lantern,starS:starS,flakeOf:flakeOf,setX:function(x){X=x},get snow(){return snow},hold:function(v){paused=v},get HB(){return HB},toast:function(v){toastT=v},startDay:startDay,shop:shop,title:title,paper:paper,flap:flap,star:star,snowOpen:snowOpen,snowGeo:snowGeo,backdrop:backdrop,mid:mid,LC:LC};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
async function touch(p, x0, y0, x1, y1, o = {}) { const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), n = o.n || 8, t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await t('touchStart', x0, y0); for (let i = 1; i <= n; i++) { await t('touchMove', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); await wait(p, o.ms || 12); } if (!o.keep) await t('touchEnd'); }
const dlg = p => E(p, () => { const s = document.getElementById('sb'); return s.classList.contains('on') ? document.getElementById('sbb').innerText.replace(/\s+/g, ' ') : ''; });
const next = (p, j = 0) => E(p, j => { const s = __t.nextSol(), q = s.k && __t.pathOf(s.k); if (!q) return null; const r = document.getElementById('cv').getBoundingClientRect(), J = () => (Math.random() - .5) * 2 * j; return [r.left + __t.SX2(q[0][0]) + J(), r.top + __t.SY2(q[0][1]) + J(), r.left + __t.SX2(q[1][0]) + J(), r.top + __t.SY2(q[1][1]) + J()]; }, j);
async function solve(p, j = 5) { // 손이 j 화소까지 어긋나게 접는다. 창이 뜰 때까지
  for (let k = 0; k < 14; k++) { while (await E(p, () => !!(__t.g && (__t.g.ani || (__t.g.flash && __t.g.flash.t < .6 && !__t.g.end))))) await wait(p, 30); if (await E(p, () => !__t.g || __t.g.end)) break; const q = await next(p, j); if (!q) break; await touch(p, ...q); await wait(p, 60); }
  const t0 = Date.now(); while (Date.now() - t0 < 6000) { const d = await dlg(p); if (d) return d; if (await E(p, () => __t.g && __t.g.day && !__t.g.end)) return ''; await wait(p, 80); } return '';
}
const press = async (p, a) => { await p.tap(`#sbb [data-a="${a}"]`); await wait(p, 250); };
const tapB = async (p, i) => { const b = await E(p, i => { const r = document.getElementById('cv').getBoundingClientRect(), b = __t.HB[i]; return [r.left + b[0] + b[2] / 2, r.top + b[1] + b[3] / 2]; }, i); await p.touchscreen.tap(...b); await wait(p, 120); }; // 0 쉬기, 1 처음부터, 2 펴기, 3 길잡이
module.exports = { open, HOOK, E, wait, touch, solve, next, dlg, press, tapB };
