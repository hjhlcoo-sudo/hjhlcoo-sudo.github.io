// 빼꼼 병풍마을 점검: 판마다 그림이 제대로 짜이는지(다 숨겼는지, 다 누를 수 있는지)와 향이 넉넉한지 본다.
// node _src/wip/tune-peek.js [판 수=120]   node _src/wip/tune-peek.js --day (오늘의 병풍 400일)
const fs = require('fs'), path = require('path'), f = ['store', 'wip'].map(d => path.join(__dirname, '..', d, '320-peek.html')).find(fs.existsSync);
const t = fs.readFileSync(f, 'utf8'), C = new Function('"use strict";' + t.slice(t.indexOf('/*CORE*/'), t.indexOf('/*END*/')) + ';return{spec,dailySpec,gen,step,tap,left,P,mask}')();
const day = process.argv.includes('--day'), N = +process.argv[2] || (day ? 400 : 120); let bad = 0;
// 사람 흉내: 찾을 것마다 (보이는 만큼 쉬워지는) 찾는 시간이 걸린다. lv 0 서툰 사람, 1 보통
function human(s, R, lv) { const g = C.gen(s); g.fog = null; let i = 0; const MEAN = lv ? 6.5 : 10.5; while (g.st === 'go' && i++ < 60) { const L = C.left(g); let w; if (g.boss) { w = (lv ? 2.2 : 3.6) * (.6 + R() * .9); } else { const n = L.length; w = MEAN * (.25 + 1.5 * R() * R() + .5 * R()) * (1 + .5 / n) * (g.all ? .55 : 1); } for (let k = 0; k < w / .1 && g.st === 'go'; k++) C.step(g, .1); if (g.st !== 'go') break; if (g.boss) { if (g.boss.u < 1) continue; C.tap(g, g.boss.x, g.boss.y - 16); continue; } const t = C.left(g)[Math.floor(R() * C.left(g).filter(q => q.mo !== 'dis' || g.all).length)] || C.left(g)[0]; if (R() < (lv ? .12 : .25)) { g.left -= 3; g.miss++; } if (t.mo === 'in') { const o = g.sp.find(q => q.inn === t.id); for (const [a, b] of [[0, .4], [0, .2], [0, .7], [-.3, .4], [.3, .4]]) if (!t.got) C.tap(g, o.x + a * C.P[o.k][0], o.y - C.P[o.k][1] * b); } else C.tap(g, t.cx, t.cy); if (!t.got) return { stuck: t.mo }; } return { win: g.st === 'win', left: g.left / g.T, m: C.mask(g) }; }
for (let n = 1; n <= N; n++) {
  const s = day ? C.dailySpec(20261200 + n) : C.spec(n), g = C.gen(s), want = s.sc + s.it + s.fr + s.inn + s.man + s.dis, r = []; if (g.tg.length < want || g.cards.length > 8) { console.log(n, '덜 숨김', g.tg.length + '/' + want, '칸', g.cards.length); bad++; }
  for (const lv of [0, 1]) { let w = 0, l = 0, st = 0; for (let i = 0; i < (N > 120 ? 2 : 40); i++) { const h = human(s, Math.random, lv); if (h.stuck) { console.log(n, '못 누름', h.stuck); bad++; break; } if (h.win) { w++; l += h.left; } if (h.m === 7) st++; } r.push(Math.round(w / (N > 120 ? .02 : .4)) + '% 남은 향 ' + Math.round(l / (w || 1) * 100) + '% 별셋 ' + Math.round(st / (N > 120 ? .02 : .4)) + '%'); }
  if (!day) console.log(n, 'N' + s.N, '찾기' + g.tg.length, 'T' + s.T, '| 서툰', r[0], '| 보통', r[1]);
}
console.log(bad ? bad + '곳 문제' : '모두 괜찮음'); process.exit(bad ? 1 : 0);
