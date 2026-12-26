// 쓱쓱 먹도령 점검. node _src/wip/tune-ink.js [판수] [첫 밤] [끝 밤]  (D=한 획에 걸리는 초, ERR=틀리는 비율, UP=1 키운 상태, DAILY=1)
// node _src/wip/tune-ink.js read : 흔들린 손글씨로 글자 알아보기 점검
const fs = require('fs'), path = require('path'), f = [path.join(__dirname, '270-ink.html'), path.join(__dirname, '../store/270-ink.html')].find(fs.existsSync);
const src = fs.readFileSync(f, 'utf8').split('/*CORE*/')[1].split('/*END*/')[0];
const C = new Function(src + ';return {spec,dailySpec,newRun,update,cast,read,rng,WORDS,KD,LT,live,prog}')();
module.exports = C; if (require.main !== module) return;
const R = Math.random, gs = () => (R() + R() + R() + R() - 2) * 1.2;
if (process.argv[2] === 'read') {
  const G = [[[0, 0, 1, 0]], [[0, 0, 0, 1]], null, [[0, 0, 1, 0, 1, 1], [0, 0, 1, 0, .6, 1]], [[1, 0, 0, 0, 0, 1, 1, 1], [0, 0, 1, 0, 0, 0, 0, 1, 1, 1]], [[0, 0, 0, 1, 1, 1]], [[0, 0, 1, 0, 1, 1, 0, 1, 0, 0], [0, 0, 0, 1, 1, 1, 1, 0, 0, 0]], [[0, 1, .5, 0, 1, 1], [.5, 0, 0, 1, .5, .3, 1, 1]], [[0, 0, 1, 0, 1, .5, 0, .5, 0, 1, 1, 1], [0, 0, 1, 0, 0, 1, 1, 1]]];
  for (const mess of [.5, 1, 1.6]) { const M = [], T = 1500; let ok = 0, okw = 0; for (let l = 0; l < 9; l++) { const row = Array(10).fill(0); for (let z = 0; z < T; z++) {
    let P = []; const w = 60 + R() * 90, h = 60 + R() * 90, rot = gs() * .13 * mess, sk = gs() * .12 * mess;
    if (l === 2) { const a0 = R() * 6.28, dr = R() < .5 ? 1 : -1, ex = 6.28 + gs() * .35 * mess; for (let i = 0; i <= 40; i++) { const a = a0 + dr * ex * i / 40; P.push([Math.cos(a) / 2, Math.sin(a) / 2]); } }
    else { const t = G[l][Math.floor(R() * G[l].length)], k = t.length / 2, v = []; for (let i = 0; i < k; i++) v.push([t[2 * i] + gs() * .07 * mess, t[2 * i + 1] + gs() * .07 * mess]); if (R() < .3) v.reverse(); for (let i = 1; i < k; i++) for (let j = 0; j < 12; j++) P.push([v[i - 1][0] + (v[i][0] - v[i - 1][0]) * j / 12, v[i - 1][1] + (v[i][1] - v[i - 1][1]) * j / 12]); P.push(v[k - 1]); const r = Math.round(R() * 2 * mess); for (let q = 0; q < r; q++) P = P.map((p, i) => i && i < P.length - 1 ? [(P[i - 1][0] + p[0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + p[1] * 2 + P[i + 1][1]) / 4] : p); }
    P = P.map(p => { const x = p[0] * w + p[1] * sk * w, y = p[1] * h; return [x * Math.cos(rot) - y * Math.sin(rot) + gs() * 1.4 * mess, x * Math.sin(rot) + y * Math.cos(rot) + gs() * 1.4 * mess]; });
    const a = C.read(P, []); row[a < 0 ? 9 : a]++; if (a === l) ok++; const want = [l]; while (want.length < 4) want.push(Math.floor(R() * 9)); if (C.read(P, want) === l) okw++; } M.push(row); }
    console.log('흔들림', mess, '맞음', (ok / T / 9 * 100).toFixed(1) + '%', '화면 낱자 참고', (okw / T / 9 * 100).toFixed(1) + '%'); M.forEach((r, i) => console.log(' ', C.LT[i], r.map((v, j) => v ? (C.LT[j] || '?') + (v / T * 100).toFixed(1) : '').filter(Boolean).join(' '))); }
  return;
}
const N = +process.argv[2] || 30, A = +process.argv[3] || 1, B = +process.argv[4] || 40, D = +process.env.D || 1.25, ERR = +(process.env.ERR || .08), UP = process.env.UP, SM = !process.env.DUMB;
function play(s, u) {
  const g = C.newRun(s, u); let next = .8, n = 0; const dt = 1 / 30;
  while (g.st === 'go' && g.t < 900) { const pen = next < D * .45; C.update(g, dt, pen); g.ev.length = 0; next -= dt; if (next > 0) continue; const a = C.live(g).filter(e => !e.rest && e.y > .03); if (!a.length) { next = .25; continue; } next = D * (.8 + R() * .5);
    if (R() < ERR) { if (R() < .5) C.cast(g, g.s.L[Math.floor(R() * g.s.L.length)]); continue; } let b = -1, bl = 0; g.s.L.forEach(l => { let v = 0; a.forEach(e => { if (e.s[0] === l) v += .25 + e.y * e.y * 3 + (e.s.length === 1 ? .2 : 0); }); if (v && SM) g.eq.forEach(w => { const p = C.prog(g, w), W = C.WORDS[w][1]; if (W[p] === l) v += .25 + p * .3; }); if (v > b) { b = v; bl = l; } }); C.cast(g, bl); n++; }
  return g;
}
const eqFor = n => { const k = C.WORDS.map((w, i) => i).filter(i => C.WORDS[i][2] <= n && i !== 2); return k.slice(-3); };
if (process.env.DAILY) { for (let d = 0; d < 6; d++) { const s = C.dailySpec(20261227 + d), v = []; for (let i = 0; i < N; i++) { const g = play(s, {}); v.push([g.score, g.t]); } v.sort((a, b) => a[0] - b[0]); console.log(s.eq.map(k => C.WORDS[k][0]).join(), '중앙', v[N >> 1].map(Math.round).join(' / '), '초, 최고', v[N - 1].map(Math.round).join(' / ')); } return; }
if (process.env.FIND) { const o = {}; for (const n of process.env.FIND.split(',').map(Number)) { let best = [9]; for (let k = 0; k < 12; k++) { const s = C.spec(n); s.seed = n * 7919 + 13 + k * 1009; let w = 0; for (let i = 0; i < 40; i++) w += play(Object.assign({}, s), { eq: eqFor(n), lv: {} }).st === 'win'; const e = Math.abs(w / 40 - .82); if (e < best[0]) best = [e, k, w / 40]; } o[n] = best[1]; console.log(n, best); } console.log(JSON.stringify(o)); return; } // D=1.6 FIND=24,29 : 알맞은 차례 찾기
for (let n = A; n <= B; n++) { const s = C.spec(n); let w = 0, t = 0, st = 0, wd = 0, co = 0; for (let i = 0; i < N; i++) { const lv = {}, eq = eqFor(n); if (UP) eq.forEach(k => lv[k] = Math.min(3, 1 + Math.floor(n / 14))); const g = play(Object.assign({}, s), { eq, lv, wax: UP ? Math.min(2, Math.floor(n / 12)) : 0, luck: 0 }); if (g.st === 'win') { w++; st += g.lost === 0 ? 3 : g.lost === 1 ? 2 : 1; } t += g.t; wd += g.words; co += g.coin; } console.log(String(n).padStart(3), s.boss >= 0 ? '대장' : '    ', 'W' + s.waves, '성공', String(Math.round(w / N * 100)).padStart(3) + '%', '별', (st / Math.max(1, w)).toFixed(1), Math.round(t / N) + '초', '낱말', (wd / N).toFixed(1)); }
