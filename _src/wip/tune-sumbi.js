/* 꼬마 해녀 숨비 난이도 점검. node _src/wip/tune-sumbi.js [판 수] [마지막 날]
   봇이 1일째부터 번 돈으로 도구를 사며 진행하고, 날마다 여러 바다를 돌려 성공률·잠수 횟수·수입을 본다. SKILL=0.3(초보) 0.6(보통) 0.9(잘함) */
const fs = require('fs'), path = require('path'), f = ['../store/120-sumbi.html', '120-sumbi.html', 'core-sumbi.tmp.js'].map(p => path.join(__dirname, p)).find(p => fs.existsSync(p));
const src = fs.readFileSync(f, 'utf8'), core = src.split('/*CORE*/')[1].split('/*END*/')[0], ups = src.match(/var UP = \{[\s\S]*?\n  \};/)[0];
const A = new Function(core + ups + ';return {newDay,step,bot,UP,ITEM,left,whistle}')(), { UP } = A;
const N = +process.argv[2] || 12, LAST = +process.argv[3] || 40, skill = +(process.env.SKILL || .6);
function run(d, s, up) { const g = A.newDay(d, s, up), me = { skill }; g.n0 = Object.assign({}, g.need); let n = 0; while (!/win|lose/.test(g.st) && g.t < 600) { const a = A.bot(g, me, 1 / 30); A.step(g, 1 / 30, a[0], a[1]); g.ev.forEach(e => { if (e.k === 'faint') g.fnt = (g.fnt || 0) + 1; }); g.ev = []; n++; } if (g.t >= 600) console.log('끝나지 않음', d, s, g.st, g.p); return g; }
let up = {}, coin = 0; const t0 = Date.now();
for (let d = 1; d <= LAST; d++) {
  const L = []; for (let i = 0; i < N; i++) L.push(run(d, i * 7919 + d * 31 + 5, up)); const avg = h => L.reduce((s, g) => s + h(g), 0) / N, w = L.filter(g => g.st === 'win');
  const inc = avg(g => g.earn + (g.st === 'win' ? g.pay : 0));
  console.log(`${d}일 ${L[0].D}m 성공 ${Math.round(w.length / N * 100)}% 별 ${(w.reduce((s, g) => s + g.star, 0) / (w.length || 1)).toFixed(1)} ${avg(g => g.t).toFixed(0)}초 최고깊이 ${avg(g => g.deep).toFixed(0)} 기절 ${avg(g => g.fnt || 0).toFixed(2)} 맞음 ${avg(g => g.hits).toFixed(1)} 물건 ${avg(g => g.items.length).toFixed(0)} 수입 ${inc.toFixed(0)} 주문 ${JSON.stringify(L[0].n0)} ${JSON.stringify(up)}`);
  coin += inc; for (;;) { const k = Object.keys(UP).filter(k => UP[k].day <= d + 1 && (up[k] || 0) < UP[k].max).sort((a, b) => UP[a].c(up[a] || 0) - UP[b].c(up[b] || 0))[0]; if (!k || UP[k].c(up[k] || 0) > coin) break; coin -= UP[k].c(up[k] || 0); up[k] = (up[k] || 0) + 1; }
}
console.log((Date.now() - t0) / 1000 + '초');
