// 색모래 유리병 난이도 점검: node _src/wip/tune-sand.js [판 수] [look] [day]  (look: 느린 봇, day: 오늘의 병)
// look은 오래 걸리니 SEED=101 처럼 시작 번호를 나눠 동시에 돌릴 것
// 게임 파일의 CORE 부분을 그대로 읽어 봇으로 돌린다. (아무렇게나 놓는 봇 / 같은 색 옆을 고르는 봇)
const fs = require('fs'), path = require('path');
const file = [path.join(__dirname, '80-sand-jar.html'), path.join(__dirname, '../src/games/80-sand-jar.html')].find(f => fs.existsSync(f));
const core = fs.readFileSync(file, 'utf8').split('/*CORE*/')[1].split('/*END*/')[0];
const { Sim, rotate, unpack, B, COLS, ROWS, LINE } = new Function(core + ';return {Sim,rotate,unpack,B,COLS,ROWS,LINE}')();
const N = +process.argv[2] || 12, DAY = process.argv.includes('day');
function rng(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// 색마다 이어진 덩어리의 좌우 폭을 구해 둔다
function label(s) {
  const id = new Int32Array(COLS * ROWS), span = [null];
  for (let k0 = 0; k0 < id.length; k0++) {
    if (!s.g[k0] || id[k0]) continue; const n = span.length, q = [k0], sp = [COLS, -1]; id[k0] = n; span.push(sp);
    while (q.length) { const k = q.pop(), x = k % COLS; sp[0] = Math.min(sp[0], x); sp[1] = Math.max(sp[1], x);
      for (const [dx, d] of [[-1, -1], [1, 1], [0, COLS], [0, -COLS], [1, COLS + 1], [-1, COLS - 1], [1, 1 - COLS], [-1, -1 - COLS]]) { const m = k + d; if (x + dx < 0 || x + dx >= COLS || m < 0 || m >= id.length || id[m] || s.g[m] !== s.g[k0]) continue; id[m] = n; q.push(m); } }
  }
  return { id, span };
}
function choose(s, smart, r) {
  let best = null; const L = smart && label(s);
  for (let i = 0; i < 3; i++) {
    const p = s.tray[i]; if (!p) continue; let m = p.m;
    for (let k = 0; k < 4; k++, m = rotate(m)) for (let x = 0; x <= COLS - m[0].length * B; x += B / 2) {
      if (!s.fits(m, x, 0)) continue;
      const y = s.land(m, x, 0); let v = r();
      if (smart) {
        let lo = x, hi = x + m[0].length * B, own = 0;
        for (let a = 0; a < m.length; a++) for (let b = 0; b < m[0].length; b++) if (m[a][b] === '1') for (let j = 0; j < B; j += 3)
          for (const [X, Y] of [[x + b * B + j, y + a * B + B + 1], [x + b * B - 2, y + a * B + j], [x + b * B + B + 1, y + a * B + j]]) {
            if (X < 0 || X >= COLS || Y >= ROWS) continue; const g = Y * COLS + X; if (s.g[g] === p.c) { const t = L.span[L.id[g]]; own = Math.max(own, t[1] - t[0]); lo = Math.min(lo, t[0]); hi = Math.max(hi, t[1] + 1); } }
        v += y / B * 2 + (hi - lo - own) / B * 1.5 + (hi - lo >= COLS ? 12 : 0);   // 낮은 곳, 덩어리 폭을 넓히는 곳
      }
      if (!best || v > best.v) best = { v, i, m, x };
    }
  }
  return best;
}
// 한 수 앞을 실제로 부어 보고 고르는 봇 (느림, 잘하는 사람 흉내)
function look(s, r) {
  let best = null;
  for (let i = 0; i < 3; i++) {
    const p = s.tray[i]; if (!p) continue; let m = p.m;
    for (let k = 0; k < 4; k++, m = rotate(m)) { if (k > 1 && r() < .5) continue;
      for (let x = 0; x <= COLS - m[0].length * B; x += B) {
        if (!s.fits(m, x, 0)) continue;
        const t = Object.assign(Object.create(Sim.prototype), s); t.rand = rng(1); t.g = s.g.slice(); t.s = s.s.slice(); t.f = s.f.slice(); t.falls = []; t.bag = s.bag.slice(); t.tray = s.tray.map(q => q && { m: q.m, c: q.c }); t.need = s.need.slice(); t.want = s.want.slice();
        t.tray[i].m = m; t.drop(i, x, 0); let n = 0; do t.step(); while (!t.still && ++n < 3000);
        const L = label(t), w = [0, 0, 0, 0, 0, 0, 0, 0]; for (let q = 0; q < t.g.length; q++) if (t.g[q]) { const z = L.span[L.id[q]]; w[t.g[q]] = Math.max(w[t.g[q]], z[1] - z[0]); }
        const v = (t.clears - s.clears) * 25 + (t.jobs - s.jobs) * 30 + w.reduce((a, b) => a + b * b / 900, 0) + t.top() / B * 1.5;
        if (!best || v > best.v) best = { v, i, m, x };
      } }
  }
  return best;
}
function play(seed, smart) {
  const r = rng(seed), s = new Sim(seed * 9973, r, DAY ? 36 : 0, DAY ? 20 : 0); let stuck = 0, peak = 0;
  while (s.drops < (smart === 2 ? 400 : 600)) {
    let n = 0; do { s.step(); if (++n > 4000) { stuck++; break; } } while (!s.still);
    if (DAY && s.done() && !s.danger()) break; if (s.danger()) { if (s.canFlip()) { s.flip(); continue; } break; }
    if (s.drops === 30) { const q = unpack(s.pack()); if (!q || q.pack() !== s.pack()) throw Error('저장이 달라짐'); }
    const b = smart === 2 ? look(s, r) : choose(s, smart, r); if (!b) break; s.tray[b.i].m = b.m; s.drop(b.i, b.x, 0); peak = Math.max(peak, s.chain);
  }
  return { drops: s.drops, clears: s.clears, score: s.score, jobs: s.jobs, stuck };
}
for (const smart of process.argv.includes('look') ? [2] : [0, 1]) {
  const a = []; for (let i = 0; i < N; i++) a.push(play((+process.env.SEED || 100) + i, smart));
  const med = k => a.map(o => o[k]).sort((p, q) => p - q)[N >> 1], rng2 = k => Math.min(...a.map(o => o[k])) + '~' + Math.max(...a.map(o => o[k]));
  console.log(smart === 2 ? '미리 부어 보는 봇(400수까지)' : smart ? '고르는 봇' : '아무렇게나', '놓은 수', med('drops'), rng2('drops'), '| 없앤 횟수', med('clears'), rng2('clears'), '| 주문', med('jobs'), rng2('jobs'), '| 점수', med('score'), rng2('score'), '| 안 멈춤', a.reduce((n, o) => n + o.stuck, 0));
}
