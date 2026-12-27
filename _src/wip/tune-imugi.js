// 구불구불 이무기 난이도 점검: node _src/wip/tune-imugi.js [판수] [첫] [끝]  (SKILL=0~1, UP='{"hp":1}', DAILY=1, --fit 이면 차례 수 TT를 원본에 씀)
const fs = require('fs'), path = require('path'), F = ['../store/300-imugi.html', '300-imugi.html'].map(f => path.join(__dirname, f)).find(f => fs.existsSync(f)), src = fs.readFileSync(F, 'utf8');
const C = new Function(src.split('/*CORE*/')[1].split('/*END*/')[0] + ';return{newRun,spec,dailySpec,bite,settle,inside,walk,step,ok,NB,N4,want,MT,setT:(t,l)=>{TT=t;LG=l}}')();
const { NB, N4 } = C;
/* 봇: 이어 갈 수 있는 길을 조금(cap) 뒤져 보고 가장 값진 길을 고른다. 서툴수록 덜 뒤지고 위험을 잘 못 본다 */
function value(g, p, st, sk) {
  let v = 0; const seen = new Set(p), end = p[p.length - 1], g1 = k => C.want(g, k) >= 0;
  for (const i of p) { const o = g.B[i]; if (o.k === 0) v += g1('c' + o.c) ? 3 : .5; else if (o.k === 5) v += o.b ? 9 : g1('m') ? 8 : 2; else v -= 1; }
  if (st.pw >= 10) v += 6; else if (st.pw >= 6) v += 3;
  for (let i = 0; i < 56; i++) { const o = g.B[i]; if (o && (o.k === 3 || o.k === 4 || o.z) && N4[i].some(j => seen.has(j))) v += g1(o.k === 3 ? 'r' : o.k === 4 ? 'l' : 'z') ? 4 : .5; }
  if (sk > .3) for (const i of C.inside(g, p)) { const o = g.B[i]; v += o.k === 5 ? 9 : o.k === 0 ? (g1('c' + o.c) ? 3 : .7) : 4; }
  const last = g.B[end]; if (last.pool) return v * .8; let r = 0; for (const j of NB[end]) { const o = g.B[j]; if (o && o.k === 5 && o.r && !seen.has(j)) r++; } return v - r * (sk < .3 ? 5 : 11) * (g.hp < 2 ? 2 : 1);
}
function botImugi(g, sk) {
  const cap = sk < .3 ? 14 : sk < .7 ? 120 : 1500; let n = 0, best = null, bv = -1e9;
  const go = (p, st) => { if (n++ > cap) return; if (p.length > 1) { const v = value(g, p, st, sk) + Math.random() * (sk < .3 ? 5 : 1); if (v > bv) { bv = v; best = p.slice(); } } const a = NB[st.at].filter(i => !p.includes(i) && C.ok(g, st, i)); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } for (const i of a) { const s2 = { ...st }; C.step(g, s2, i); p.push(i); go(p, s2); p.pop(); } };
  const st = C.walk(g, []), firsts = NB[g.h].filter(i => C.ok(g, st, i)); for (const i of firsts) { n = 0; const s2 = { ...st }; C.step(g, s2, i); go([i], s2); } return best || firsts.slice(0, 1);
}
module.exports = { C, botImugi };
if (require.main === module) {
  const fit = process.argv.includes('--fit'), a = process.argv.slice(2).filter(x => x[0] !== '-').map(Number), N = a[0] || 40, A = a[1] || 1, Z = a[2] || 40, SK = +(process.env.SKILL || .5), up = JSON.parse(process.env.UP || '{}');
  const play = (s, T, sk) => { const g = C.newRun(s, Math.random() * 1e9 | 0, up); if (T) { g.T = T; g.hp = 99; } let w = 0; while (g.st === 'go' && w++ < 200) { const p = botImugi(g, sk); if (!p.length) throw Error('막힘 ' + s.n); C.bite(g, p); if (g.st === 'go') { C.settle(g); } if (g.B.some((o, i) => !!o !== !!g.m[i]) && g.st === 'go') throw Error('빈칸 ' + s.n); } return g; };
  const Q = (v, q) => v.sort((x, y) => x - y)[Math.min(v.length - 1, v.length * q | 0)];
  if (process.env.DAILY) { for (const sk of [.1, .5, .9]) { const v = []; for (let i = 0; i < N; i++) v.push(play(C.dailySpec(20261227 + i), 0, sk)); console.log(sk, '점수', Q(v.map(g => g.score), .2), Q(v.map(g => g.score), .5), Q(v.map(g => g.score), .9), '차례 남김', v.filter(g => g.hp <= 0).length / N); } process.exit(); }
  if (fit) { const t = [], lg = []; for (let n = 1; n <= 40; n++) { const s = C.spec(n); if (s.moon) { t.push(0); lg.push(0); continue; } const need = [], bb = []; for (let i = 0; i < N; i++) { const s2 = { ...s, rg: 0 }, g = play(s2, 200, .1); need.push(g.turn); bb.push(g.best); } t.push(Math.max(6, Q(need, n < 10 ? .85 : n % 10 === 0 ? .72 : .66) + (n < 5 ? 3 : 1))); lg.push(Math.max(7, Q(bb, .6))); } fs.writeFileSync(F, src.replace(/\/\*FIT\*\/[\s\S]*?\/\*TIF\*\//, '/*FIT*/var TT = ' + JSON.stringify(t).replace(/,/g, ', ') + ', LG = ' + JSON.stringify(lg).replace(/,/g, ', ') + ';/*TIF*/')); console.log(t.join(' ')); C.setT(t, lg); }
  for (let n = A; n <= Z; n++) { const s = C.spec(n); let o = n + ' (' + s.T + ')'; for (const sk of process.env.SKILL ? [SK] : [.1, .5]) { let w = 0, hp = 0, long = 0, left = 0, big = 0; for (let i = 0; i < N; i++) { const g = play(s, 0, sk); if (g.st === 'win') { w++; left += g.T; } if (g.why === 'hp') hp++; big += g.best; if (g.best >= s.long) long++; } o += ' | ' + sk + ': ' + Math.round(w / N * 100) + '% 남음' + (left / Math.max(1, w)).toFixed(1) + ' 다침' + Math.round(hp / N * 100) + ' 최고' + (big / N).toFixed(1) + ' 긴' + Math.round(long / N * 100); } console.log(o); }
}
