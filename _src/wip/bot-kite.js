/* 연싸움 점검 봇(tune-kite.js와 시험 도우미가 같이 씀). g.tx, g.ty를 바꾼다. sk 0~1: 높을수록 잘함 */
function botKite(g, dt, sk) {
  const b = g.bt || (g.bt = { t: 0, e: 0, rest: 0, th: 0, w: 0 }); b.t += dt; b.th -= dt; if (g.st !== 'go') return;
  const go = (x, y) => { const m = (500 + 500 * sk) * dt, dx = x - g.tx, dy = y - g.ty, d = Math.hypot(dx, dy); if (d < m) { g.tx = x; g.ty = y; } else { g.tx += dx / d * m; g.ty += dy / d * m; } };
  // 벼락·내리꽂기 피하기
  if (sk > .3) { const z = g.bolt.find(q => q.t > 0 && q.t < .3 + sk * .5 && Math.abs(q.x - g.x) < 46); if (z) return go(z.x + (g.x < z.x && z.x > 90 || z.x > 310 ? -75 : 75), g.y); const B = g.boss; if (B && (B.act === 'aim' && B.aT < .2 + sk * .4 || B.act === 'dive') && Math.hypot(B.dx - g.x, B.dy - g.y) < 90) return go(B.dx + (B.dx > 200 ? -130 : 130), B.dy + 20); }
  if (g.heat > .55 + sk * .33 || g.burn > 0) b.rest = 1; if (b.rest && g.heat < .5 - sk * .25 && g.burn <= 0) b.rest = 0;
  if (b.rest) { // 식히기: 떨어지는 연을 받거나 빈 쪽으로
    const f = g.fall.concat(g.it).filter(o => o.k !== -1 && !o.big).sort((p, q) => Math.hypot(p.x - g.x, p.y - g.y) - Math.hypot(q.x - g.x, q.y - g.y))[0]; if (f && sk > .4) return go(f.x, f.y + 10);
    let bx = 200, m = -1; for (const x of [40, 120, 200, 280, 360]) { const d = Math.min(999, ...g.en.map(e => Math.abs(e.x * .7 + e.A.x * .3 - (x * .7 + 60)))); if (d > m) { m = d; bx = x; } } return go(bx, g.h * .45);
  }
  let e = g.en.find(q => q.id === b.e && !q.dead); if (!e || b.th <= 0 || e.sh && sk > .3) { const L = g.en.filter(q => !q.dead && q.rise <= .3 && !(q.sh && sk > .3)); if (!L.length) return; e = L.sort((p, q) => (Math.hypot(p.x - g.x, p.y - g.y) + p.hp * 60) - (Math.hypot(q.x - g.x, q.y - g.y) + q.hp * 60))[0]; b.e = e.id; b.th = 2.4; }
  const j = (e.B ? .8 : .74), px = e.A.x + (e.x - e.A.x) * j, py = e.A.y + (e.y - e.A.y) * j, dx = px - g.A.x, dy = py - g.A.y, l = Math.hypot(dx, dy) || 1, r = Math.max(l + 50, l * 1.2), x = g.A.x + dx / l * r, y = g.A.y + dy / l * r, w = Math.sin(b.t * (7 + sk * 6)) * (50 + 40 * sk); go(x - dy / l * w, y + dx / l * w);
}
if (typeof module !== 'undefined') module.exports = botKite;
