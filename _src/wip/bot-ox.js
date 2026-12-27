// 영차 누렁소 봇: 점검(tune-ox.js)과 화면 시험이 같이 쓴다. bot(g, C, sk) → [ix, iy]. sk 0~1
// 내 밭에서 네모나게 나갔다 들어올 길을 여럿 그려 보고 넓이·길이·짐승과의 거리로 고른다. 짐승이 고랑에 다가오면 돌아간다
function bot(g, K, sk) {
  const { GW, GH, C, N } = K, cl = (v, a, b) => Math.max(a, Math.min(b, v)), B = g.bot || (g.bot = { path: null, th: 0 }), own = i => g.o[i] === 1, cell = (x, y) => K.ci(x, y);
  const danger = (x, y) => { let d = 1e9; for (const e of g.en) { if (e.k === 7 || e.k === 3) continue; const q = Math.hypot(e.x - x, e.y - y) - e.r; if (q < d) d = q; } for (const b of g.sh) { const q = Math.hypot(b.x + b.vx * .3 - x, b.y + b.vy * .3 - y); if (q < d) d = q; } return d; };
  const nearest = () => { let b = 1e9, j = -1; for (let i = 0; i < N; i++) if (g.o[i] === 1) { const d = Math.hypot(K.cx(i) - g.x, K.cy(i) - g.y); if (d < b) { b = d; j = i; } } return [K.cx(j), K.cy(j), b]; };
  if (g.diz > 0) { B.path = null; return [0, 0]; }
  if (g.out && g.burn >= 0 && !B.run) { const h = nearest(); B.path = [[h[0], h[1]]]; B.run = 1; } if (g.out && g.tl.length && Math.random() < .25 * (sk + .15)) { let m = danger(g.x, g.y); for (let i = 0; i < g.tl.length; i += 4) m = Math.min(m, danger(K.cx(g.tl[i]), K.cy(g.tl[i])) + 26); if (g.rv && !g.rv.gone && g.rv.tl.length) m = Math.min(m, Math.hypot(g.rv.x - g.x, g.rv.y - g.y)); if (m < 34 + 14 * sk && g.fz <= 0 && g.iron <= 0) { const h = nearest(); B.path = [[h[0], h[1]]]; B.run = 1; } }
  if (!g.out && B.run) { B.path = null; B.run = 0; }
  if (!B.path || !B.path.length) {
    if (g.out) { const h = nearest(); B.path = [[h[0], h[1]]]; }
    else {
      const crow = g.en.find(e => e.k === 3 && e.mode === 2); if (crow && Math.random() < sk && Math.hypot(crow.x - g.x, crow.y - g.y) < 200) return norm(crow.x - g.x, crow.y - g.y);
      if (B.wait > 0) { B.wait -= 1; return [0, 0]; } let best = null, bs = 0; const M = Math.round(8 + 22 * sk), big = (12 + 18 * sk);
      for (let t = 0; t < M; t++) { // 밭 안에서 출발점 하나를 골라 벽까지 나간다
        let j = -1; for (let q = 0; q < 30; q++) { const r = Math.random() * N | 0; if (own(r)) { j = r; break; } } if (j < 0) j = cell(g.x, g.y); let X = j % GW, Y = j / GW | 0; const d = Math.random() * 4 | 0, p = (d + (Math.random() < .5 ? 1 : 3)) % 4, dx = K.DX[d], dy = K.DY[d], px = K.DX[p], py = K.DY[p];
        while (X > 0 && Y > 0 && X < GW - 1 && Y < GH - 1 && own(Y * GW + X)) { X += dx; Y += dy; } if (g.o[Y * GW + X] === 9 || own(Y * GW + X)) continue;
        const a = 4 + Math.random() * big | 0, b = 5 + Math.random() * big * 1.2 | 0, X1 = cl(X + dx * a, 1, GW - 2), Y1 = cl(Y + dy * a, 1, GH - 2), X2 = cl(X1 + px * b, 1, GW - 2), Y2 = cl(Y1 + py * b, 1, GH - 2); let k = 0, X3 = X2, Y3 = Y2, ok = 0; while (k++ < a + 25) { X3 -= dx; Y3 -= dy; if (X3 < 1 || Y3 < 1 || X3 > GW - 2 || Y3 > GH - 2) break; if (own(Y3 * GW + X3)) { ok = 1; break; } } if (!ok) continue;
        let s = 0, bad = 0; for (let y = Math.min(Y, Y1, Y2, Y3); y <= Math.max(Y, Y1, Y2, Y3); y += 2) for (let x = Math.min(X, X1, X2, X3); x <= Math.max(X, X1, X2, X3); x += 2) if (g.o[y * GW + x] !== 1) s += 4;
        const pts = [[X, Y], [X1, Y1], [X2, Y2], [X3, Y3]]; for (let i = 0; i < 3; i++) for (let u = 0; u <= 1; u += .25) { const x = (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u + .5) * C, y = (pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u + .5) * C, q = danger(x, y); if (q < 60) bad += (60 - q) / 60; }
        for (const o of g.it) if (o.x > Math.min(X, X1, X2) * C && o.x < Math.max(X, X1, X2) * C && o.y > Math.min(Y, Y1, Y2) * C && o.y < Math.max(Y, Y1, Y2) * C) s += o.k === 6 ? 700 : 120;
        for (const o of g.it) if (o.k === 6) s += 60 * Math.max(0, 1 - Math.hypot(o.x - X2 * C, o.y - Y2 * C) / 200);
        const walk = Math.hypot(j % GW * C - g.x, (j / GW | 0) * C - g.y) / C, len = Math.abs(X1 - X) + Math.abs(Y1 - Y) + Math.abs(X2 - X1) + Math.abs(Y2 - Y1) + Math.abs(X3 - X2) + Math.abs(Y3 - Y2), v = s / (len + walk + 14) - bad * (1 + 2.5 * sk); if (v > bs) { bs = v; best = [[j % GW, j / GW | 0], ...pts]; }
      }
      if (!best) { B.wait = 4; return [0, 0]; } B.path = best.map(q => [(q[0] + .5) * C, (q[1] + .5) * C]); B.path[3 + 1][0] += 0; B.t = g.t;
    }
  }
  const q = B.path[0]; if (Math.hypot(q[0] - g.x, q[1] - g.y) < 5) { B.path.shift(); return bot2(); } if (B.lx !== undefined && Math.hypot(g.x - B.lx, g.y - B.ly) < .3) { if (++B.st > 12) { B.path = g.out ? [[...nearest()].slice(0, 2)] : null; B.st = 0; const a = Math.random() * 6.3; return [Math.cos(a), Math.sin(a)]; } } else B.st = 0; B.lx = g.x; B.ly = g.y; return norm(q[0] - g.x, q[1] - g.y);
  function norm(x, y) { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; } function bot2() { const q = B.path[0]; return q ? norm(q[0] - g.x, q[1] - g.y) : [g.ix, g.iy]; }
}
if (typeof module !== 'undefined') module.exports = { bot };
