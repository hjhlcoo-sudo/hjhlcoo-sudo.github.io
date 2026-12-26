/* 착착 종이동무 점검: 종이 동무마다 접는 선이 모두 꼭 필요한지(하나 빼면 통과 못 함), 별등마다 정답으로 풀리는지와 난이도.
   node _src/wip/tune-paper.js            지금 표 점검
   node _src/wip/tune-paper.js --pick     별등 표(ST, SX)를 새로 골라 출력(원본에 직접 붙여 넣을 것) */
const fs = require('fs'), path = require('path'), F = [path.join(__dirname, '../store/250-paper.html'), path.join(__dirname, '250-paper.html')].find(f => fs.existsSync(f)), t = fs.readFileSync(F, 'utf8');
const C = new Function(t.slice(t.indexOf('/*CORE*/'), t.indexOf('/*END*/')) + ';return {FIG,ST,SX,creases,score,grid,starGen,sheet,fold,starAt,starDone,clump,creaseAB}')(), PASS = +t.match(/PASS = ([.\d]+)/)[1];
function rate(g) { // 같은 색 별끼리 아무렇게나 포갤 때 성공할 비율
  const rec = (S, d) => { const A = C.starAt(g.st, S); if (C.starDone(A, g.nc)) return 1; if (!d) return 0; let s = 0, n = 0; for (let c = 0; c < g.nc; c++) { const u = C.clump(A.filter(q => q[2] === c)); for (let i = 0; i < u.length; i++) for (let j = 0; j < i; j++) { s += rec(C.fold(S, C.creaseAB(u[i], u[j]), 0), d - 1); n++; } } return n ? s / n : 0; };
  return rec(C.sheet(g.p), g.K);
}
if (process.argv[2] === '--pick') {
  const T = [[1, 2], [1, 22], [2, 3], [2, 4], [2, 4], [2, 32], [2, 4], [2, 33], [2, 42], [2, 43], [3, 4], [2, 44], [3, 5], [2, 43], [3, 5], [3, 43], [3, 5], [3, 6], [2, 44], [3, 52], [3, 332], [3, 6], [3, 53], [3, 44], [3, 6], [3, 62], [3, 442], [3, 7], [3, 54], [3, 63], [4, 6], [3, 7], [3, 55], [3, 443], [3, 8], [4, 7], [3, 64], [3, 8], [3, 66], [4, 8]], M = [[2, 43], [3, 5], [2, 44], [3, 43], [3, 6], [3, 332], [3, 52], [3, 62], [3, 44], [3, 7], [3, 54], [3, 53]], used = {}; let s = 1000;
  const pick = ([K, n], i, q) => { const N = String(n), o = []; for (let k = 0; o.length < 7 && k < 400; k++) { s += 7; const sh = (i * 3 + k + 1) % 7, g = C.starGen(s, K, N.split('').map(Number), sh); if (g && !used[s]) o.push([rate(g), s, sh]); } o.sort((a, b) => b[0] - a[0]); const z = o[Math.floor(q * (o.length - 1))]; used[z[1]] = 1; return `[${z[1]}, ${K}, '${N}', ${z[2]}]`; };
  console.log('  var ST = [' + T.map((a, i) => pick(a, i, i % 5 / 5 + .15)).join(', ') + '];'); console.log('  var SX = [' + Array.from({ length: 48 }, (_, i) => pick(M[i % 12], i, .5)).join(', ') + '];');
} else {
  let bad = 0; C.FIG.forEach((f, i) => { const cr = C.creases(f.f), go = skip => { let s = C.sheet(f.p); cr.forEach((k, j) => { if (j !== skip) s = C.fold(s, k[0], k[1]); }); return C.grid(s); }, T = go(-1), m = Math.max(...cr.map((_, j) => C.score(go(j), T))); if (m >= PASS) { bad++; console.log('✗', i * 2 + 1, f.n, '하나 빼도 통과', m.toFixed(3)); } });
  for (const [n, L] of [['별등', C.ST], ['끝없는 별등', C.SX]]) { const r = L.map((q, i) => { const g = C.starGen(q[0], q[1], q[2].split('').map(Number), q[3]); let s = C.sheet(g.p); g.f.forEach(k => { s = C.fold(s, k[0], 0); }); if (!C.starDone(C.starAt(g.st, s), g.nc)) { bad++; console.log('✗', n, i, '정답으로 안 풀림'); } return rate(g); }); console.log(n + ' ' + L.length + '개, 아무렇게나 접어 풀릴 비율: ' + r.map(v => Math.round(v * 100)).join(' ')); }
  console.log(bad ? bad + '개 문제' : '모두 통과'); process.exit(bad ? 1 : 0);
}
