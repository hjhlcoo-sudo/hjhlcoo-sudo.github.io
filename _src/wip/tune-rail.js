/* 까치 역장 점검 봇: node _src/wip/tune-rail.js [되풀이] [처음] [끝]
   SKILL=한 번 누르는 데 걸리는 시간(초. .5 잘함, .65 보통, .8 서툼), NOUP=1 가게 없이, DAILY=1 오늘의 철길, --fit 은 속도 보정(EASE)을 다시 맞춰 원본에 쓴다 */
const fs = require('fs'), path = require('path'); let f = process.env.SRC; ['../store', '.'].forEach(d => fs.readdirSync(path.join(__dirname, d)).forEach(x => { if (/rail.*\.html$/.test(x)) f = f || path.join(__dirname, d, x); }));
const src = fs.readFileSync(f, 'utf8'), core = src.slice(src.indexOf('/*CORE*/'), src.indexOf('/*END*/'));
const C = new Function(core + ';return {spec,dailySpec,newGame,step,tap,ahead,way,known,shoo,seedOf,EASE,special}')(); module.exports = C;
const REP = +process.argv[2] || 20, A = +process.argv[3] || 1, B = +process.argv[4] || 40, SK = +process.env.SKILL || .7;
const upOf = n => process.env.NOUP ? {} : { slow: Math.min(5, n / 7 | 0), fev: Math.min(4, n / 9 | 0), heart: n > 30 ? 2 : n > 15 ? 1 : 0 };
let U = 1;
function play(s, seed, sk, up) {
  const g = C.newGame(s, seed, up, s.daily ? 0 : U), dt = 1 / 30; let cd = 0, aim = null, n = 0; const salt = U++; let z = salt * 7919 % 2147483647; const rnd = () => (z = z * 48271 % 2147483647) / 2147483647;
  while (!g.over && n++ < 30 * 600) {
    cd -= dt;
    if (cd <= 0) {
      if (aim) { if (aim.cow) C.shoo(g); else { const t = C.ahead(g, aim.j); if (t === aim.t) { const j = aim.j, w = C.way(g.m, j.e, t.col), fut = j.lock ? j.st ^ j.auto ^ j.q : j.st; if (fut !== w || rnd() < .02) C.tap(g, j); } } aim = null; cd = sk * (.15 + rnd() * .2); }
      else { let b = null; for (const j of g.m.J) { const t = C.ahead(g, j); if (!t || !C.known(g, t) || t.P < 0) continue; const w = C.way(g.m, j.e, t.col); if (w < 0) continue; const fut = j.lock ? j.st ^ j.auto ^ j.q : j.st; if (fut === w) continue; const e = g.m.E[j.e], d = e.D + e.len - t.P + rnd() * .8; if (!b || d < b.d) b = { j, t, d }; } if (g.cow && (!b || b.d > 2)) b = { cow: 1 }; if (b) { aim = b; cd = sk * (.6 + rnd() * .8) * (rnd() < .06 ? 2.2 : 1); } }
    }
    C.step(g, dt);
  }
  return { win: g.over === 2, bad: g.bad, ok: g.ok, t: g.t, coin: g.coin, best: g.best, score: g.score, stuck: !g.over };
}
const rate = (n, k, rep, ease, mp) => { const s = C.spec(n); if (ease) s.v *= ease; let w = 0, st = 0, t = 0, c = 0, stuck = 0; for (let i = 0; i < rep; i++) { const r = play(s, C.seedOf(n, mp), k, upOf(n)); if (r.win) { w++; st += r.bad === 0 ? 3 : r.bad === 1 ? 2 : 1; } t += r.t; c += r.coin; stuck += r.stuck; } return { p: w / rep, st: st / Math.max(1, w), t: t / rep, c: c / rep, stuck }; };
if (require.main === module) {
  if (process.argv.includes('--fit')) { // 서툰 봇(.8) 성공률을 목표에 맞춘다
    const out = [], Z = C.EASE.slice(); for (let n = 1; n <= 40; n++) {
      const sp = C.special(n), want = n < 5 ? .97 : (.95 - n * .0055) - (sp === 'dragon' ? .08 : 0) - (sp === 'rush' ? .06 : 0), cur = (Z[n - 1] || [1])[0], base = 1 / cur; if (sp === 'picnic' || n < 3) { out.push([1, 0]); continue; }
      let mp = 0, bp = -1; for (let k = 0; k < 5; k++) { const p = rate(n, .8, 30, base, k).p; if (p > bp + .1) { bp = p; mp = k; } }
      let lo = .66, hi = n < 10 ? 1 : 1.17; for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2, r = rate(n, .8, 80, m * base, mp); if (r.p > want) lo = m; else hi = m; } out.push([+((lo + hi) / 2).toFixed(2), mp]); }
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\/\*EASE\*\/.*?\/\*EASE\*\//, '/*EASE*/' + JSON.stringify(out) + '/*EASE*/')); console.log(JSON.stringify(out));
  } else if (process.env.DAILY) for (let d = 0; d < 12; d++) { const r = []; for (let i = 0; i < REP; i++) r.push(play(C.dailySpec(20261225 + d), 20261225 + d, SK, {})); r.sort((a, b) => a.ok - b.ok); const m = r[REP >> 1]; console.log(d, JSON.stringify(C.dailySpec(20261225 + d).plan), '손님', m.ok, '점수', m.score, m.t.toFixed(0) + '초'); }
  else for (let n = A; n <= B; n++) { const s = C.spec(n), r = rate(n, SK, REP); console.log(String(n).padStart(3), (s.sp || '-').padEnd(7), JSON.stringify(s.plan).padEnd(6), 'v' + s.v.toFixed(2), 'gap' + s.gap.toFixed(1), (r.p * 100).toFixed(0).padStart(4) + '%', '별' + r.st.toFixed(1), r.t.toFixed(0) + '초', '동전' + r.c.toFixed(0), r.stuck ? '멈춤 ' + r.stuck : ''); }
}
