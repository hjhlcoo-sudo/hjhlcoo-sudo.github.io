/* 너구리 목욕탕 난이도 점검. node _src/wip/tune-bath.js [판 수] [마지막 날]
   봇이 1일째부터 번 돈으로 가게를 키우며 진행하고, 날마다 여러 판을 돌려 성공률·시간·수입을 본다. SKILL=0.3(초보) 0.6(보통) 0.9(잘함)
   --fit: 1~40일째 손님 간격 보정(EASE)을 다시 맞춰 원본에 씀. 초보 봇 성공 78% 이상, 아무도 안 놓치는 판이 30~85%가 되게 */
const fs = require('fs'), path = require('path'), f = ['../store/110-raccoon-bath.html', '110-raccoon-bath.html'].map(p => path.join(__dirname, p)).find(p => fs.existsSync(p));
const src = fs.readFileSync(f, 'utf8'), core = src.split('/*CORE*/')[1].split('/*END*/')[0], ups = src.match(/var UP = \{[\s\S]*?\n  \};/)[0];
const { newDay, step, bot, UP, rate, stars, EASE, dayDef } = new Function(core + ups + ';return {newDay,step,bot,UP,rate,stars,EASE,dayDef}')();
const FIT = process.argv.includes('--fit'), N = +process.argv[2] || (FIT ? 60 : 20), LAST = FIT ? 40 : +process.argv[3] || 20, skill = +(process.env.SKILL || (FIT ? .3 : .6));
function run(d, s, up) { const g = newDay(d, s, up), me = { skill }; let n = 0; while (g.st === 'play' && g.t < 400) { const a = bot(g, me, 1 / 30); step(g, 1 / 30, a[0], a[1]); g.ev = []; n++; } if (g.st === 'play') console.log('끝나지 않음', d, s, g.gs, g.p); return g; }
let up = {}, coin = 0;
for (let d = 1; d <= LAST; d++) {
  let R; const go = () => { R = []; for (let i = 0; i < N; i++) R.push(run(d, i * 7919 + d, up)); }; go();
  if (FIT && d > 3) { EASE[d - 1] = 1; go(); for (let k = 0; k < 22; k++) { const w = R.filter(g => g.st === 'win').length / N, c = R.filter(g => g.st === 'win' && !g.bad).length / N; let e = EASE[d - 1]; if (w < .78 || c < .3) e += .04; else if (c > .85 && w > .92 && d > 10 && e <= 1 && e > .72) e -= .03; else break; if (e > 1.5) break; const old = EASE[d - 1]; EASE[d - 1] = +e.toFixed(2); go(); const w2 = R.filter(g => g.st === 'win').length / N, c2 = R.filter(g => g.st === 'win' && !g.bad).length / N; if (e < old && (w2 < .78 || c2 < .3)) { EASE[d - 1] = old; go(); break; } } } const avg = f => R.reduce((a, g) => a + f(g), 0) / N, win = R.filter(g => g.st === 'win');
  console.log(`${d}일  성공 ${Math.round(win.length / N * 100)}%  무실수 ${Math.round(R.filter(g => g.st === 'win' && !g.bad).length / N * 100)}%  ${avg(g => g.t).toFixed(0)}초  수입 ${avg(g => g.earn).toFixed(0)}  만족도 ${avg(rate).toFixed(0)}  별 ${avg(stars).toFixed(1)}  최고 연속 ${avg(g => g.best).toFixed(1)}  ${JSON.stringify(up)}`);
  coin += avg(g => g.earn); if (process.env.NOUP) continue;
  for (;;) { const k = Object.keys(UP).filter(k => UP[k].day <= d + 1 && (up[k] || 0) < UP[k].max).sort((a, b) => UP[a].c(up[a] || 0) - UP[b].c(up[b] || 0))[0]; if (!k || UP[k].c(up[k] || 0) > coin) break; coin -= UP[k].c(up[k] || 0); up[k] = (up[k] || 0) + 1; }
}
if (FIT) { fs.writeFileSync(f, src.replace(/var EASE = \[.*?\];/, 'var EASE = [' + EASE.join(',') + '];')); console.log('EASE', EASE.join(',')); }
