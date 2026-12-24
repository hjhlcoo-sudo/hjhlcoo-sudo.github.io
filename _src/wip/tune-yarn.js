// 실 푸는 고양이 난이도 점검: node _src/wip/tune-yarn.js [--find]
// 한 마리씩 차례로 보내는 봇으로 계산. 탐색 봇이 풀면 정답이 있는 단계, 초보 봇 성공률이 난이도
const fs = require('fs'), path = require('path');
const f = [path.join(__dirname, '90-yarn-cats.html'), path.join(__dirname, '../store/90-yarn-cats.html')].find(fs.existsSync);
const core = fs.readFileSync(f, 'utf8').split('/*CORE*/')[1].split('/*END*/')[0];
const K = new Function(core + ';return {PICS,LEVELS,build,lap,expand,rng,Sim};')();
function init(lv) { const m = K.build(lv); return { b: m.b, k: lv[5], q: m.cols.map(a => a.map(o => ({ c: o.c, n: o.n, id: o.id }))), s: [] }; }
const cp = s => ({ b: { g: s.b.g.slice(), C: s.b.C, R: s.b.R, btn: s.b.btn }, k: s.k, q: s.q.map(a => a.slice()), s: s.s.map(o => ({ ...o })) });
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
  // 단계 설계: 5단계마다 어렵고 바로 다음은 쉬운 물결. 새 요소는 하나씩 등장
  const N = 80, NP = K.PICS.length, first = [0, 1, 2, 3, 12, 8, 5, 13, 14, 7, 15, 16, 17, 10, 18, 4, 19, 9, 20, 21, 22, 23, 24, 6, 25, 26, 27, 28, 29, 30, 31, 32, 33, 11, 34, 35, 36];
  const goal = i => i < 3 ? 1 : Math.max(.12, Math.max(.4, .92 - i * .011) - (i % 5 === 4 ? .25 : i % 5 === 0 ? -.12 : i % 5 === 3 ? .1 : 0));
  const spec = i => { // 여러 후보 가운데 목표에 가장 가까운 것
    const pic = i < NP ? first[i] : first[(i * 7 + 3) % NP], tint = i < NP ? 0 : 1 + (i + (i / NP | 0)) % 4;
    const knot = i < 9 ? 0 : i === 9 ? 6 : i % 3 === 0 ? 8 + (i / 10 | 0) : i % 7 === 2 ? 5 : 0, but = i < 24 ? 0 : i === 24 ? 1 : i % 4 === 0 ? 3 : i % 5 === 3 ? 2 : 0, sec = i < 16 ? 0 : i === 16 ? 4 : i % 4 === 1 ? 5 : 0;
    const out = []; for (const cols of i < 2 ? [2] : i < 6 ? [3] : [2, 3, 4]) for (const cap of i < 8 ? [14, 16] : [12, 14, 16]) for (const seats of i < 3 ? [4] : i < 14 ? [3] : [2, 3]) for (const mixn of i < 2 ? [0] : [0, 4, 10, 25]) for (let seed = 1; seed < (i < 14 ? 6 : 5); seed++) out.push([pic, seed, cols, mixn, cap, seats, knot, but, sec, 0, tint]); return out;
  };
  const find = process.argv.includes('--find'), out = []; let bad = 0;
  for (let i = 0; i < (find ? N : K.LEVELS.length); i++) {
    let best = K.LEVELS[i];
    if (find) { best = null; let bd = 9; for (const v of spec(i)) { const n = novice(v, 60), e = Math.abs(n - goal(i)) + Math.abs(v[5] - 3) * .05; if (e < bd - .005 && solve(v, 20)) { bd = e; best = v; } } }
    const cats = K.build(best).cols.flat(), a = solve(best), r = a ? replay(best, a.path) : '없음'; if (find) best[9] = a.moves - cats.length; if (r !== 'win') bad++;
    out.push(best); console.log(i + 1, K.PICS[best[0]].n, JSON.stringify(best), '고양이', cats.length, '초보', novice(best).toFixed(2), '목표', goal(i).toFixed(2), '정답', a && a.moves + '번 방석 ' + a.seats, r);
  }
  console.log('정답 재생 실패', bad); if (find) { fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\/\*LV\*\/.*?\/\*LV\*\//, '/*LV*/' + JSON.stringify(out) + '/*LV*/')); console.log('단계 표를 고쳐 썼음'); }
}
