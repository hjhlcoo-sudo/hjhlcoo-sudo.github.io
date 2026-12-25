// 삽살이 눈썰매 난이도 점검. 사용: SKILL=0.5 node _src/wip/tune-sled.js [판수] [단계까지]   (SPD=1 이면 실력별 평균 속도만)
const fs = require('fs'), path = require('path'); const f = [process.env.SRC, path.join(__dirname, 'sled.html'), path.join(__dirname, '../store/150-sled.html')].find(f => f && fs.existsSync(f));
const src = fs.readFileSync(f, 'utf8').split('/*CORE*/')[1].split('/*END*/')[0];
const K = new Function(src + ';return {build,body,step,bot,stage,rng,DT,race,UP};var race')();
const { build, body, step, bot, stage, rng, DT } = K, N = +process.argv[2] || 12, TO = +process.argv[3] || 40;
if (process.env.SPD) { for (const day of [1, 15, 25, 38]) { console.log('장치', day); for (const sk of [-1, -2, .1, .3, .5, .7, .9, .97]) { let T = 0, P = 0, X = 0, A = 0, F = 0; for (let s = 0; s < N; s++) { const C = build({ seed: s * 31 + 5, len: 16000, day, hard: day / 50 }), b = body(C, 0), S = { sk, r: rng(s + 3), t: 0, fl: sk > .6 ? .1 : 0 }; let t = 0; while (b.x < 16000 && t < 200) { step(C, b, DT, sk === -1 ? false : sk === -2 ? true : bot(C, b, S, DT)); t += DT; if (b.air) A += DT; } T += t; P += b.perf; F += b.flips; X += 16000; } console.log(sk === -1 ? '안 누름' : sk === -2 ? '계속 누름' : '실력 ' + sk, '속도', (X / T).toFixed(0), '찰떡/분', (P / T * 60).toFixed(1), '공중', (A / T * 100).toFixed(0) + '%', '제비', (F / N).toFixed(1)); } } process.exit(); }
const SK = +(process.env.SKILL || .5); let row = '';
for (let n = +process.env.FROM || 1; n <= TO; n++) {
  const S = stage(n), C = build(S.o); let ok = 0, st = 0, tm = 0; const up = Math.min(5, Math.floor(n / 9)), u = process.env.NOUP ? {} : { glide: up, boost: up, dash: Math.min(4, up), turbo: up };
  for (let i = 0; i < N; i++) { const R = K.race(S, C, u, i * 77 + n), P = { sk: SK, r: rng(i * 91 + n), t: 0, fl: SK > .6 ? .08 : .02 }; while (!R.end && R.t < 240) R.tick(bot(C, R.me, P, DT)); if (R.star) ok++; st += R.star; tm += R.t; }
  row += `${n}${{ race: '', snow: '설', boss: '왕' }[S.kind]}:${Math.round(ok / N * 100)}%/${(st / N).toFixed(1)}별/${(tm / N).toFixed(0)}초  `; if (n % 5 === 0) { console.log(row); row = ''; }
}
