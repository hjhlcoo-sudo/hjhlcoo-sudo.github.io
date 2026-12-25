/* 덥석 꼬리낚시 난이도 점검: [SKILL=.4] [UPS=1] node _src/wip/tune-chain.js [판 수] [첫 단계] [끝 단계] */
const fs = require('fs'), path = require('path'), F = ['store/170-chain.html', 'wip/170-chain.html'].map(f => path.join(__dirname, '..', f)).find(f => fs.existsSync(f));
let src = fs.readFileSync(F, 'utf8'); const code = src.split('/*CORE*/')[1].split('/*END*/')[0];
const A = new Function(code + ';return{spec,newGame,step,bot,special,dailySpec}')();
const upOf = n => process.env.UPS === '0' ? {} : { reel: Math.min(4, n / 9 | 0), line: Math.min(4, n / 9 | 0), bait: Math.min(3, n / 11 | 0), more: n > 24 ? 1 : 0 };
function run(s, n, k, seed) { const g = A.newGame(s, seed, s.daily ? {} : upOf(n), 150); let t = 0; while (!g.over && t < 400) { A.bot(g, k, 1 / 40); A.step(g, 1 / 40); t += 1 / 40; } g.sec = t; return g; }
exports.run = run; exports.A = A;
if (require.main === module) {
  const a = process.argv.slice(2).filter(v => v[0] !== '-'), N = +a[0] || 20, K = +process.env.SKILL || .4;
  if (process.env.DAILY) { const R = []; for (let d = 0; d < 20; d++) R.push(run(A.dailySpec(20261200 + d), 0, K, 20261200 + d)); console.log(R.map(g => g.money + '/' + g.best + '/' + (g.sec | 0) + 's').join(' ')); return; }
  for (let n = +a[1] || 1; n <= (+a[2] || 40); n++) {
    const s = A.spec(n), R = []; for (let i = 0; i < N; i++) R.push(run(s, n, K, n * 100 + i)); const w = R.filter(g => g.over === 2), av = f => R.reduce((q, g) => q + f(g), 0) / N, why = {}; R.forEach(g => why[g.why] = (why[g.why] || 0) + 1);
    console.log(String(n).padStart(2), s.sp.padEnd(5), s.need.slice(1).join(''), '떡밥', s.bait, '성공', Math.round(w.length / N * 100) + '%', '시간', av(g => g.sec).toFixed(0), '남은', (w.reduce((q, g) => q + g.bait, 0) / (w.length || 1)).toFixed(1), '돈', av(g => g.money).toFixed(0), '최고', av(g => g.best).toFixed(1), JSON.stringify(why));
  }
}
