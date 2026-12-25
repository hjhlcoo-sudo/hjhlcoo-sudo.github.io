/* 얼쑤 도깨비 잔치 점검: SIG=.06 MISS=.05 node _src/wip/tune-beat.js [판수] [첫] [끝]. DAILY=1이면 오늘의 장단 점수 */
const fs = require('fs'), f = [__dirname + '/200-beat.html', __dirname + '/../store/200-beat.html'].find(fs.existsSync), src = fs.readFileSync(f, 'utf8').split('/*CORE*/')[1].split('/*END*/')[0];
const C = new Function(src + ';return {SC,ORD,spec,build,newGame,input,tick,result,dailySpec,pracSpec};')();
const K = +process.argv[2] || 20, A = +process.argv[3] || 1, B = +process.argv[4] || 41, SIG = +(process.env.SIG || .055), MISS = +(process.env.MISS || .05), gs = () => Math.sqrt(-2 * Math.log(Math.random())) * Math.cos(6.283 * Math.random());
function play(s, seed) {
  const g = C.newGame(s, seed, {}), ev = []; g.ch.N.forEach(e => { if (e.k === 'x') { if (Math.random() < MISS * 2) ev.push([e.t, 'd']); return; } if (e.k === 'u') { ev.push([e.t + gs() * SIG, 'u']); return; } if (Math.random() < MISS) return; ev.push([e.t + gs() * SIG, e.k === 't' || e.k === 'h' ? 'd' : Math.random() < MISS ? (e.k === 'l' ? 'r' : 'l') : e.k]); });
  ev.sort((a, b) => a[0] - b[0]); let i = 0, t = 0; while (!g.over && !g.done) { t += .02; while (i < ev.length && ev[i][0] <= t) { C.input(g, ev[i][0], ev[i][1]); i++; } C.tick(g, t); g.ev = []; } return { g, r: C.result(g), t };
}
// 악보 점검: 누르기 사이가 너무 붙거나 시각이 거꾸로면 알림
for (let n = 1; n <= 120; n++) for (let k = 0; k < 6; k++) { const c = C.build(C.spec(n), n * 31 + k); let p = -1; c.N.forEach(e => { if (!(e.t > p + .12)) console.log('붙음', n, e.s, e.k, (e.t - p).toFixed(3)); p = e.t; }); if (c.C.some((e, i) => i && e.t < c.C[i - 1].t - 1e-6)) console.log('신호 순서', n); }
if (process.env.DAILY) { const a = []; for (let i = 0; i < K; i++) { const q = play(C.dailySpec(20261226 + i), 20261226 + i); a.push(q.r.pts + '점/' + Math.round(q.t) + '초'); } console.log(a.join(' ')); }
else for (let n = A; n <= B; n++) { let w = 0, st = 0, len = 0, no = 0; for (let i = 0; i < K; i++) { const q = play(C.spec(n), n * 100 + i); if (!q.g.over) { w++; st += q.r.star; } len = q.g.ch.end; no = q.g.ch.N.length; } console.log(String(n).padStart(3), C.spec(n).segs.map(s => s[0]).join(',').slice(0, 44).padEnd(46), Math.round(len) + '초', no + '개', '성공 ' + Math.round(w / K * 100) + '%', '별 ' + (st / Math.max(1, w)).toFixed(1)); }
