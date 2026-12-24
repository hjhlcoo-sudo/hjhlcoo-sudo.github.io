// 실 푸는 고양이 난이도 점검: node _src/wip/tune-yarn.js [--find]
// 한 마리씩 차례로 보내는 봇으로 계산. 탐색 봇이 풀면 정답이 있는 단계, 초보 봇 성공률이 난이도
const fs = require('fs'), path = require('path');
const f = [path.join(__dirname, '90-yarn-cats.html'), path.join(__dirname, '../src/games/90-yarn-cats.html')].find(fs.existsSync);
const core = fs.readFileSync(f, 'utf8').split('/*CORE*/')[1].split('/*END*/')[0];
const K = new Function(core + ';return {PICS,LEVELS,build,lap,expand,rng,Sim};')();
function init(lv) { const m = K.build(lv); return { b: m.b, k: lv[5], q: m.cols.map(a => a.map(o => ({ c: o.c, n: o.n, id: o.id }))), s: [] }; }
const cp = s => ({ b: { g: s.b.g.slice(), C: s.b.C, R: s.b.R }, k: s.k, q: s.q.map(a => a.slice()), s: s.s.map(o => ({ ...o })) });
function acts(s) { const a = []; s.q.forEach((q, i) => q[0] && a.push(['q', i, q[0]])); s.s.forEach((o, i) => a.push(['s', i, o])); return a; }
function play(s, a) { let o = { ...a[2] }; if (a[0] === 'q') s.q[a[1]].shift(); else s.s.splice(a[1], 1); const n = K.lap(s.b, o.c, o.n); o.n -= n; if (o.n) { if (s.s.length >= s.k) return -1; s.s.push(o); } return n; }
const done = s => !s.s.length && s.q.every(q => !q.length);
function solve(lv, width = 40) { // 빔 탐색. 쓴 방석의 최댓값이 가장 작은 답
  let beam = [{ s: init(lv), m: 0, p: [] }];
  for (let d = 0; d < 200 && beam.length; d++) {
    const nx = new Map();
    for (const e of beam) for (const a of acts(e.s)) {
      const s = cp(e.s), n = play(s, a); if (n < 0 || (a[0] === 's' && !n)) continue;
      const m = Math.max(e.m, s.s.length); if (done(s)) return { moves: d + 1, seats: m, path: e.p.concat([[a[2].id]]).flat() };
      const key = s.b.g.map(x => x || '.').join('') + s.q.map(q => q.length); const v = s.s.length * 10 + s.b.g.filter(Boolean).length * .15 + m * 3;
      if (!nx.has(key) || nx.get(key).v > v) nx.set(key, { s, m, v, p: e.p.concat(a[2].id) });
    }
    beam = [...nx.values()].sort((x, y) => x.v - y.v).slice(0, width);
  }
  return null;
}
function novice(lv, N = 200, eps = .35) { // 대충 보이는 색을 고르고, 가끔 아무거나
  let w = 0; const r = K.rng(5);
  for (let t = 0; t < N; t++) {
    const s = init(lv); let ok = false;
    for (let d = 0; d < 300; d++) {
      const A = acts(s); if (!A.length) { ok = true; break; }
      let g = A.map(a => ({ a, n: K.lap(s.b, a[2].c, a[2].n, true) })); const u = g.filter(x => x.n || x.a[0] === 'q'); if (!u.length) break;
      u.forEach(x => x.v = x.n / x.a[2].n + r() * .5); u.sort((x, y) => y.v - x.v);
      if (play(s, (r() < eps ? u[r() * u.length | 0] : u[0]).a) < 0) break;
    }
    if (ok) w++;
  }
  return w / N;
}
function replay(lv, p) { // 찾은 정답을 실제 게임 규칙(Sim)으로 그대로 재생
  const s = new K.Sim(lv); for (const id of p) { const o = [...s.cols.map(q => q[0]), ...s.seats].find(x => x && x.id === id); if (!o || !s.go(o)) return 'bad'; while (s.run.length && s.state === 'play') s.step(.37); }
  return s.state;
}
module.exports = { K, solve, novice };
if (require.main === module) {
  K.PICS.forEach(p => { const w = p.a[0].length; if (p.a.some(r => r.length !== w)) console.log('폭이 다름', p.n, p.a.map(r => r.length).join()); });
  const T = [1, .97, .9, .85, .8, .72, .65, .6, .55, .5, .45, .4], out = [];
  K.LEVELS.forEach((lv, i) => {
    let best = lv;
    if (process.argv.includes('--find')) { let bd = 9; for (let mixn = 0; mixn < 13; mixn += i < 2 ? 13 : 2) for (let seed = 1; seed < 8; seed++) { const v = [lv[0], seed, lv[2], mixn, lv[4], lv[5]], n = novice(v, 60), e = Math.abs(n - T[Math.min(i, T.length - 1)]); if (e < bd && solve(v, 20)) { bd = e; best = v; } } }
    out.push(best); const cats = K.build(best).cols.flat();
    console.log(i + 1, K.PICS[best[0]].n, JSON.stringify(best), '고양이', cats.length, cats.map(o => o.c + o.n).join(' '), '초보', novice(best), '정답', (a => a ? a.moves + '번 방석 ' + a.seats + ' ' + replay(best, a.path) : '없음')(solve(best)));
  });
  console.log(JSON.stringify(out));
}
