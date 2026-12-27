// 팔팔 팥죽할멈 점검 봇: node _src/wip/tune-porridge.js [판마다 몇 번=30] [--fit] [--day] [--only=n]
// 솜씨 둘(서툰 .35, 보통 .8). 봇은 0.12~0.35초마다 여덟 방향을 살펴 덜 위험한 쪽으로 걷고, 한가하면 멈춰서 팥죽을 끓인다
const fs = require('fs'), path = require('path'), F = ['../store/310-porridge.html', 'porridge.html'].map(f => path.join(__dirname, f)).find(f => fs.existsSync(f)); let T = fs.readFileSync(F, 'utf8');
const load = () => new Function(T.split('/*CORE*/')[1].split('/*END*/')[0] + ';return{HD,FR,OPEN,KT,spec,dailySpec,newRun,step,choices,pick,mask,stat,pl};')(); let C = load();
function choose(g, sk) { const o = C.choices(g); if (Math.random() > sk) return o[Math.random() * 3 | 0]; const v = q => q.t === 'e' ? 99 : q.t === 'f' ? (g.fr.some(f => f.k === q.k) ? 6 + q.l : g.fr.length < 4 ? 8 : 4) : q.t === 'p' ? (g.fr.some(f => C.FR[f.k][5] === q.k) && q.l === 1 ? 7 : [5, 5, 3, 4, 4, 2, 2][q.k]) : 1; return o.sort((a, b) => v(b) - v(a))[0]; }
function play(s, sk, o, lim = 400) {
  const g = C.newRun(s, o, 720), dt = 1 / 30; let th = 0, n = 0; while (g.pend > 0) { g.pend--; C.pick(g, choose(g, sk)); }
  while (g.st === 'go' && g.t < lim) {
    th -= dt; if (th <= 0) {
      th = .12 + (1 - sk) * .3; let best = -1e9, bx = 0, by = 0, near = 1e9; for (const e of g.en) { const d = Math.hypot(e.x - g.x, e.y - g.y) - e.r; if (d < near) near = d; }
      const T = g.tele.filter(t => t.c || t.l); for (let a = -1; a < 8; a++) {
        const dx = a < 0 ? 0 : Math.cos(a * .785), dy = a < 0 ? 0 : Math.sin(a * .785), X = g.x + dx * 46, Y = g.y + dy * 46; let v = a < 0 ? (near > 62 ? 1.4 : -.8) : 0;
        for (const e of g.en) { if (!C.KT[e.k][3] || e.flee) continue; const d = Math.hypot(e.x + e.vx * .25 - X, e.y + e.vy * .25 - Y) - e.r; if (d < 90) v -= (90 - d) / 90 * (d < 24 ? 4 : 1.2); }
        for (const b of g.es) { const d = Math.hypot(b.x + b.vx * .3 - X, b.y + b.vy * .3 - Y); if (d < 34) v -= 2.5; } for (const t of T) { if (t.c && Math.hypot(t.x - X, t.y - Y) < t.r + 14) v -= 5; if (t.l) { const px = X - t.x, py = Y - t.y, q = Math.abs(-Math.sin(t.a) * px + Math.cos(t.a) * py); if (q < t.w * .6 + 10) v -= 5; } }
        let bn = null, bd = 260; for (const b of g.bean) { const d = Math.hypot(b.x - g.x, b.y - g.y); if (d < bd) { bd = d; bn = b; } } for (const b of g.jar.concat(g.it)) { const d = Math.hypot(b.x - g.x, b.y - g.y) - 60; if (d < bd) { bd = d; bn = b; } } if (bn && a >= 0) { const l = Math.hypot(bn.x - g.x, bn.y - g.y) || 1; v += (dx * (bn.x - g.x) + dy * (bn.y - g.y)) / l * 1.1; }
        v += (Math.random() - .5) * (1 - sk) * 7; if (v > best) { best = v; bx = dx; by = dy; }
      } g.ix = bx; g.iy = by;
    }
    C.step(g, dt); g.ev = []; n = Math.max(n, g.en.length); while (g.pend > 0) { g.pend--; C.pick(g, choose(g, sk)); }
  } g.max = n; return g;
}
const upAt = n => { const p = Math.min(5, n / 6) | 0; return { hp: p, pow: p, spd: Math.max(0, p - 1), mag: Math.max(0, p - 2), pot: Math.max(0, p - 1) }; }, opn = n => C.OPEN.map((v, i) => [v, i]).filter(q => q[0] < n).map(q => q[1]);
function rate(n, sk, N) { const s = C.spec(n), a = { w: 0, lv: 0, t: 0, m: 0, st: 0, kill: 0, bt: 0, evo: 0, boil: 0, jar: 0, mk: 0, by: {} }; for (let i = 0; i < N; i++) { const op = opn(n), g = play(s, sk, { up: upAt(n), first: op[i % op.length], open: op }); if (g.st === 'win') { a.w++; const m = C.mask(g); a.mk += (m >> 2) & 1; a.st += 1 + (m >> 1 & 1) + (m >> 2 & 1); a.bt += g.bossT; } a.lv += g.lv; a.t += g.t; a.m = Math.max(a.m, g.max); a.kill += g.kill; a.evo += g.evos; a.boil += g.boils; a.jar += g.jars; for (const k in g.by) a.by[k] = (a.by[k] || 0) + g.by[k]; } a.w /= N; for (const k of ['lv', 't', 'kill', 'evo', 'boil', 'jar']) a[k] = +(a[k] / N).toFixed(1); return a; }
const N = +process.argv[2] || 30, only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
if (process.argv.includes('--fit')) { // 서툰 봇의 이기는 비율이 목표에 가깝게 짐승 기운을 맞춘다
  const want = n => n < 4 ? .97 : n % 5 === 0 ? .5 : .82 - n * .008; const [fa, fb] = ((process.argv.find(a => a.startsWith('--range=')) || '--range=1-25').slice(8)).split('-').map(Number); for (let n = fa; n <= fb; n++) { let lo = .4, hi = 2.4; for (let k = 0; k < 6; k++) { const m = (lo + hi) / 2; C.HD[n - 1] = m; rate(n, .35, N).w >= want(n) ? lo = m : hi = m; } C.HD[n - 1] = +Math.min(n < 4 ? 1 : 9, (lo + hi) / 2).toFixed(2); console.log(n, C.HD[n - 1]); }
  T = fs.readFileSync(F, 'utf8'); const hd = JSON.parse(T.match(/var HD = (\[[^\]]*\])/)[1]); for (let n = fa; n <= fb; n++) hd[n - 1] = C.HD[n - 1]; C.HD.splice(0, 25, ...hd); T = T.replace(/var HD = \[[^\]]*\]/, 'var HD = [' + C.HD.join(', ') + ']'); fs.writeFileSync(F, T);
}
if (process.argv.includes('--day')) { for (let i = 0; i < 6; i++) { const s = C.dailySpec(20261227 + i), a = [.35, .8].map(sk => { let t = [], k = 0; for (let j = 0; j < 10; j++) { const g = play(s, sk, { up: {}, first: s.first, open: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] }, 600); t.push(g.t | 0); k = Math.max(k, g.max); } return t.sort((x, y) => x - y)[5] + '초(' + t[9] + ', 최대 ' + k + '마리)'; }); console.log('오늘', s.r, C.FR[s.first][0], a.join(' / ')); } process.exit(); }
for (let n = 1; n <= 30; n++) { if (only && +only !== n) continue; const a = rate(n, .35, N), b = rate(n, .8, N), s = C.spec(n); console.log(String(n).padStart(2), C.KT[s.boss][0], s.D + '초', 'k' + s.k.toFixed(2), '서툰', (a.w * 100 | 0) + '%', '보통', (b.w * 100 | 0) + '%', '레벨', a.lv, b.lv, '쫓음', a.kill, b.kill, '끓임', a.boil, b.boil, '독', b.jar, '신통', b.evo, '대장', (b.bt / Math.max(1, b.w * N)).toFixed(0) + '초', s.goal.join(''), 'goal%', (b.mk / N * 100 | 0), '최대', b.m); if (only) console.log(b.by); }
