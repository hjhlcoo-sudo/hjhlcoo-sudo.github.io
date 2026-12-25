/* 어흥 떡집 점검 봇: node _src/wip/tune-tteok.js [날 수] [되풀이]
   정답 칼질이 있는지 전부 확인하고, 손이 흔들리는 사람 흉내로 통과율을 잰다. SKILL=눈대중 오차(0.03 잘함, 0.06 보통, 0.1 서툼) */
const fs = require('fs'), path = require('path'), dirs = ['../store', '.'].map(d => path.join(__dirname, d)); let f; dirs.forEach(d => fs.readdirSync(d).forEach(x => { if (/tteok.*\.html$/.test(x)) f = f || path.join(d, x); }));
f = process.env.SRC || f; const src = fs.readFileSync(f, 'utf8'), core = src.slice(src.indexOf('/*CORE*/'), src.indexOf('/*END*/'));
const C = new Function(core + ';return {KD:KD,TT:TT,dayOrder:dayOrder,dailyOrder:dailyOrder,cutAll:cutAll,judge:judge,blocked:blocked,ordersOf:ordersOf,special:special,area:area}')();
const DAYS = +process.argv[2] || 40, REP = +process.argv[3] || 40, SK = +process.env.SKILL || .06; const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.random() * 6.283);
// 선의 양 끝(거리 1)이 따로 흔들린다. 여러 번 자를수록 조금 더 조심한다
const shake = L => { const a = gauss() * SK, b = gauss() * SK, th = Math.atan2(L[1], L[0]) + Math.atan((a - b) / 2); return [Math.cos(th), Math.sin(th), L[2] + (a + b) / 2]; };
const play = od => { let ps = od.ps; for (const L of od.sol) { let M, z = 0; do M = shake(L); while (C.blocked(od, M) && z++ < 20); ps = C.cutAll(od, ps, M); } return C.judge(od, ps); };
const K = {}; let bad = 0, n = 0; const t0 = Date.now();
const run = (od, tag) => { n++; const s = C.judge(od, od.sol.reduce((P, L) => C.cutAll(od, P, L), od.ps)); if (!s.perf || od.sol.some(L => C.blocked(od, L))) { bad++; console.log('정답 없음', tag, od.id, s.err, s.star); } const k = K[od.id] = K[od.id] || { n: 0, p: 0, s: 0, g: 0 }; let pass = 0; for (let i = 0; i < REP; i++) { const q = play(od); k.n++; if (q.star) { k.p++; pass++; } k.s += q.star; if (q.perf) k.g++; } return pass / REP; };
for (let d = 1; d <= DAYS; d++) { const m = [], ids = []; for (let i = 0; i < C.ordersOf(d); i++) { const od = C.dayOrder(d, i, {}); m.push(run(od, d + '-' + i)); ids.push(od.id); } let win = 0; for (let z = 0; z < 4000; z++) { let h = 3; for (const p of m) if (Math.random() > p) h--; if (h > 0) win++; } console.log(String(d).padStart(3) + '일', (C.special(d) || '').padEnd(6), '성공', (win / 40).toFixed(0).padStart(3) + '%', ids.map((x, i) => x + ':' + Math.round(m[i] * 100)).join(' ')); }
if (process.env.DAILY) for (let s = 0; s < 6; s++) { let h = 3, i = 0; while (h > 0 && i < 200) { const od = C.dailyOrder(20261225 + s, i++); run(od, 'day' + i); if (!play(od).star) h--; } console.log('오늘의 떡', i + '번째에 끝'); }
console.log('종류별 통과율·평균 별·칼같이:'); for (const k in K) console.log(' ', k.padEnd(5), Math.round(K[k].p / K[k].n * 100) + '%', (K[k].s / K[k].n).toFixed(2), Math.round(K[k].g / K[k].n * 100) + '%'); console.log(n + '개 주문, 정답 없음', bad, ((Date.now() - t0) / 1000).toFixed(1) + '초');
