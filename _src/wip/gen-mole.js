/* 졸졸 두더지 판 만들기: 정답 길을 먼저 그리고 방해물을 두른 뒤, 점검 봇이 정답 길로 여러 번(흔들어서, 좌우로 뒤집어서) 꽃씨 셋을 모은 판만 남긴다.
   node _src/wip/gen-mole.js <종류> <씨앗> <개수>  종류는 KIND 참고. 한 줄에 판 하나를 찍는다 */
const T = require('./tune-mole'), { play, parse, flip } = T, SRC = T.src; eval(SRC.match(/function rng[^\n]*\n/)[0] + SRC.match(/function segD[^\n]*\n/)[0]);
const KIND = { plain: [], hot: ['h'], pipe: ['p'], coal: ['o'], hotpipe: ['h', 'p'], coalhot: ['o', 'h'], coalpipe: ['o', 'p'], twin: 'twin', gate: 'gate', spring: 'spring' };
const DIG = 3.7, r1 = v => Math.round(v), dseg = (a, p) => { let m = 99; for (let i = 0; i <= 12; i++) { const x = a[0] + (a[2] - a[0]) * i / 12, y = a[1] + (a[3] - a[1]) * i / 12; m = Math.min(m, segD(x, y, p[0], p[1], p[2], p[3])); } for (const [x, y] of [[p[0], p[1]], [p[2], p[3]]]) m = Math.min(m, segD(x, y, a[0], a[1], a[2], a[3])); return m; };
function make(kind, R) {
  const rr = (a, b) => a + R() * (b - a), K = KIND[kind], out = [], strokes = [], solid = []; // solid: [x1,y1,x2,y2,r] 비켜야 할 것
  const seeds = [], goals = [];
  function route(x, y, gx, lo, hi, ys, stops, t) { // ys: 꽃씨 높이들, stops: {i: 종류} i번째 꽃씨 다음에 놓는 장치
    let cur = [t, r1(x), r1(y)], px = x, py = y;
    for (let i = 0; i <= ys.length; i++) {
      const last = i === ys.length, ty = last ? 114 : ys[i]; let tx = last ? gx : 0;
      if (!last) { let z = 0; do { tx = rr(lo, hi); z++; } while (z < 40 && (Math.abs(tx - px) < (hi - lo) * .28 || Math.abs(tx - px) > (ty - py) * 2.4)); if (z >= 40) return 0; } else if (Math.abs(tx - px) > (ty - py) * 2.3) return 0;
      const st = stops[i];
      if (st && i) { const mx = r1(px + (tx - px) * .5), my = r1((py + ty) / 2);
        if (st === 'h') { cur.push(mx, my - 9); strokes.push(cur); out.push(`h ${mx} ${my} 7 ${r1(rr(20, 34))}`); solid.push([mx, my, mx, my, 9]); cur = [.5, mx, my + 7]; }
        if (st === 'o') { cur.push(mx, my - 7); strokes.push(cur); const w = r1(rr(18, 24)); out.push(`o ${mx} ${my} ${w} 10`); solid.push([mx - w / 2 + 5, my, mx + w / 2 - 5, my, 7]); cur = [.5, mx, my + 6]; }
        if (st === 'p') { const X = r1(mx < 50 ? rr(66, 86) : rr(14, 34)), Y = r1(rr(my - 34, my - 4)); if (Y < 40) return 0; cur.push(mx, my - 3); strokes.push(cur); out.push(`p ${mx} ${my} ${X} ${Y} 90`); solid.push([mx, my, mx, my, 4], [X, Y, X, Y, 4]); cur = [1, X, Y + 3]; px = X; py = Y; if (!last) { let z = 0; do { tx = rr(lo, hi); z++; } while (z < 40 && Math.abs(tx - px) > (ty - py) * 2.2); if (z >= 40) return 0; } else if (Math.abs(tx - px) > (ty - py) * 2.2) return 0; }
        else { px = mx; py = my + 6; } }
      cur.push(r1(tx), r1(ty)); if (!last) seeds.push([r1(tx), r1(ty)]); px = tx; py = ty;
    }
    strokes.push(cur); return 1;
  }
  const hs = [rr(46, 54), rr(70, 80), rr(95, 103)]; let ok = 1;
  if (K === 'twin') { const a = r1(rr(20, 30)), b = r1(rr(70, 80)), two = R() < .5, ga = r1(rr(16, 34)), gb = r1(rr(66, 84)); out.push(`w ${a} 28 12`, `w ${b} 28 12`); solid.push([a, 28, a, 28, 13], [b, 28, b, 28, 13]); goals.push([ga, 124], [gb, 124]); ok = route(a, 38, ga, 10, 44, two ? [hs[0], hs[2]] : [hs[1]], R() < .5 ? { 1: 'h' } : {}, 0) && route(b, 38, gb, 56, 90, two ? [hs[1]] : [hs[0], hs[2]], R() < .5 ? { 1: 'h' } : {}, 0); }
  else if (K === 'gate') { const X = r1(rr(68, 80)), a = r1(rr(20, 34)), px = r1(rr(16, 38)), py = r1(rr(80, 96)), G = r1(rr(44, 64)), sx = r1(Math.max(12, Math.min(44, px + (R() < .5 ? -1 : 1) * rr(8, 18)))), sy = r1(rr(50, 62)); out.push(`w ${a} 28 12`, `w ${X} 28 13`, `c ${X} 44 ${X} 66 5`, `d ${X} 54 13 4 ${px} ${py} ${r1(rr(25, 42))}`, `k ${X - 10} 46 ${X - 10} 66 4`, `k ${X + 10} 46 ${X + 10} 66 4`); solid.push([a, 28, a, 28, 13], [X, 28, X, 28, 14], [X, 44, X, 66, 14], [px, py - 3, px, py, 8]); goals.push([G, 124]); seeds.push([sx, sy]); strokes.push([0, a, 38, sx, sy, px, py - 5]); ok = route(X, 67, G, 48, 90, [rr(76, 84), rr(98, 104)], {}, 2.5); }
  else { const sp = K === 'spring', x = r1(rr(20, 80)), G = r1(rr(22, 78)), Q = sp ? [] : K, st = {}; Q.forEach((q, i) => { st[Q.length > 1 ? i + 1 : R() < .5 ? 1 : 2] = q; }); if (Q[0] === 'o' && Q.length === 1) { delete st[2]; st[1] = 'o'; } out.push(sp ? `e ${x} 26 ${r1(rr(170, 220))} 36` : `${Q.includes('o') ? 'm' : 'w'} ${x} 28 14`); solid.push([x, 28, x, 28, sp ? 5 : 15]); goals.push([G, 124]); ok = route(x, sp ? 26 : 39, G, 12, 88, hs, st, 0); }
  if (!ok) return null; const segs = []; strokes.forEach((s, k) => { for (let i = 1; i < s.length - 2; i += 2) segs.push([s[i], s[i + 1], s[i + 2], s[i + 3], k]); });
  for (const a of segs) { for (const b of segs) if (a[4] < b[4] && dseg(a, b) < 12 && !(K !== 'twin' && b[4] === a[4] + 1 && dseg(a, b) < 12 && Math.abs(a[3] - b[1]) < 18 && a[2] === b[0])) return null; }
  // 장치가 다른 길에 너무 가까우면 버림
  for (const s of solid.slice(K === 'gate' ? 4 : 1)) if (s[1] > 45) for (const a of segs) { const d = dseg(a, s) - s[4]; if (d < 3 && !strokes.some(q => Math.hypot(q[q.length - 2] - s[0], q[q.length - 1] - s[1]) < 12 || Math.hypot(q[1] - s[0], q[2] - s[1]) < 12)) return null; }
  goals.forEach(g => solid.push([g[0], 118, g[0], 126, 10])); seeds.forEach(s => solid.push([s[0], s[1], s[0], s[1], 4]));
  const S0 = segs[0], G0 = goals[0]; function put(ch, n, f) { for (let k = 0; k < n; k++) { let best = null, bs = -99; for (let z = 0; z < 60; z++) { const a = f(); if (a[0] < 3 || a[0] > 97 || a[2] < 3 || a[2] > 97 || a[1] > 128 || a[3] > 128 || Math.min(a[1], a[3]) - a[4] < 24) continue; let d = 99; for (const s of segs) d = Math.min(d, dseg(a, s) - a[4] - DIG); if (d < 2.2) continue; let e = 99; for (const s of solid) e = Math.min(e, dseg(a, s) - a[4] - s[4]); if (e < 2) continue; const block = dseg(a, [S0[0], S0[1], G0[0], G0[1]]) < a[4] ? 5 : 0, w = -Math.abs(d - 4) * .5 + block + R() * 4; if (w > bs) { bs = w; best = a; } } if (best) { solid.push(best); out.push(ch === 'n' ? `n ${best[0]} ${best[1]} ${best[4]}` : `${ch} ${best.join(' ')}`); } } }
  put('n', 1 + (R() < .4), () => { const x = r1(rr(10, 90)), y = r1(rr(52, 112)); return [x, y, x, y, r1(rr(7, 9))]; });
  put('k', 2 + (R() < .5), () => { const x = r1(rr(6, 94)), y = r1(rr(40, 104)), a = rr(-1.6, 1.6), l = rr(8, 26); return [x, y, r1(x + Math.cos(a) * l), r1(y + Math.sin(a) * l), r1(rr(4, 5.4))]; });
  put('a', 1 + (R() < .6), () => { const x = r1(rr(8, 92)), y = r1(rr(56, 112)), a = rr(-.6, .6), l = rr(4, 18); return [x, y, r1(x + Math.cos(a) * l), r1(y + Math.sin(a) * l), r1(rr(4, 5.4))]; });
  return { out, goals, seeds, strokes };
}
const str = (m, need) => [...m.out, ...m.goals.map((g, i) => `g ${g[0]} ${g[1]} ${need[i]}`), ...m.seeds.map(s => 'f ' + s.join(' ')), ...m.strokes.map(s => 's ' + s.join(' '))].join('|'), three = g => g.win && g.seeds.every(s => s.on);
const [, , kind, seed, cnt] = process.argv, R = rng(+seed * 7919 + kind.length * 31 + kind.charCodeAt(0)); let got = 0, tries = 0;
while (got < +cnt && tries++ < 6000) {
  const m = make(kind, R); if (!m) continue; const free = play(str(m, m.goals.map(() => 9999)), { free: 1, sec: 16 }), max = free.goals.map(q => q.got); if (max.some(v => v < 45)) continue;
  const need = max.map(v => Math.floor(v * rngv(R, .72, .84) / 5) * 5), t = str(m, need); if (!three(play(t)) || !three(play(flip(t)))) continue;
  let a = 0, b = 0; for (let j = 1; j <= 6; j++) { a += three(play(t, { j, J: 2.5, sp: 50, sec: 20 })); if (j - a > 1) break; } if (a < 5) continue; for (let j = 1; j <= 5; j++) b += three(play(flip(t), { j, J: 2.5, sp: 50, sec: 20 })); if (b < 4) continue;
  got++; console.log(t);
}
function rngv(R, a, b) { return a + R() * (b - a); }
console.error(kind, seed, got, '/', tries);
