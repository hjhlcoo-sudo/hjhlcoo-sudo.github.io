/* 너구리 목욕탕 난이도 점검. node _src/wip/tune-bath.js [판 수] [마지막 날]
   봇이 1일째부터 번 돈으로 가게를 키우며 진행하고, 날마다 여러 판을 돌려 성공률·시간·수입을 본다. SKILL=0.3(초보) 0.6(보통) 0.9(잘함) */
const fs = require('fs'), path = require('path'), f = ['../store/110-raccoon-bath.html', '110-raccoon-bath.html'].map(p => path.join(__dirname, p)).find(p => fs.existsSync(p));
const src = fs.readFileSync(f, 'utf8'), core = src.split('/*CORE*/')[1].split('/*END*/')[0], ups = src.match(/var UP = \{[\s\S]*?\n  \};/)[0];
const { newDay, step, bot, UP, rate, stars } = new Function(core + ups + ';return {newDay,step,bot,UP,rate,stars}')();
const N = +process.argv[2] || 20, LAST = +process.argv[3] || 20, skill = +(process.env.SKILL || .6);
function run(d, s, up) { const g = newDay(d, s, up), me = { skill }; let n = 0; while (g.st === 'play' && g.t < 400) { const a = bot(g, me, 1 / 30); step(g, 1 / 30, a[0], a[1]); g.ev = []; n++; } if (g.st === 'play') console.log('끝나지 않음', d, s, g.gs, g.p); return g; }
let up = {}, coin = 0;
for (let d = 1; d <= LAST; d++) {
  const R = []; for (let i = 0; i < N; i++) R.push(run(d, i * 7919 + d, up)); const avg = f => R.reduce((a, g) => a + f(g), 0) / N, win = R.filter(g => g.st === 'win');
  console.log(`${d}일  성공 ${Math.round(win.length / N * 100)}%  무실수 ${Math.round(R.filter(g => g.st === 'win' && !g.bad).length / N * 100)}%  ${avg(g => g.t).toFixed(0)}초  수입 ${avg(g => g.earn).toFixed(0)}  만족도 ${avg(rate).toFixed(0)}  별 ${avg(stars).toFixed(1)}  최고 연속 ${avg(g => g.best).toFixed(1)}  ${JSON.stringify(up)}`);
  coin += avg(g => g.earn); if (process.env.NOUP) continue;
  for (;;) { const k = Object.keys(UP).filter(k => UP[k].day <= d + 1 && (up[k] || 0) < UP[k].max).sort((a, b) => UP[a].c(up[a] || 0) - UP[b].c(up[b] || 0))[0]; if (!k || UP[k].c(up[k] || 0) > coin) break; coin -= UP[k].c(up[k] || 0); up[k] = (up[k] || 0) + 1; }
}
