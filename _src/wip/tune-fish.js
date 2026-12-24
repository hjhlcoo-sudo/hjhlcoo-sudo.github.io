// 붕어빵 포장마차 난이도 표(PICK) 만들기: node _src/wip/tune-fish.js [--write]
// 단계마다 후보 36개를 "보통 사람처럼 두는 봇"으로 여러 판 돌려 목표 성공률에 가장 가까운 것을 고른다.
const fs = require('fs'), path = require('path');
const write = process.argv.includes('--write');
const file = [path.join(__dirname, '70-fish-bread.html'), path.join(__dirname, '../src/games/70-fish-bread.html')].find(f => fs.existsSync(f));
const src = fs.readFileSync(file, 'utf8'), core = src.split('/*CORE*/')[1].split('/*END*/')[0];
const K = new Function('var CAP=5,ACTIVE=2,NEED=3,DX=[1,0,-1,0],DY=[0,1,0,-1];' + core + ';return {build,levelOf,variant,newState,serve,free,openLids,TUNED,CAP};')();

function bot(L, rnd, care) { // care: 주문 맛을 먼저 고를 확률
  const cells = L.cells.map(q => q && { ...q }), st = K.newState(L.custs); let out = 0;
  while (st.done < st.total) {
    const good = [], soon = [], etc = [], next = st.queue.slice(0, 3).map(q => q.f), room = st.tray.length < K.CAP;
    cells.forEach((q, i) => {
      if (!q || (q.ice || 0) > out || K.free(cells, L.C, L.R, i, q.d) >= 0) return;
      const w = st.act.some(a => a && a.f === q.f);
      if (!w && !room) return;
      if (q.lid) etc.push(i); else if (w) good.push(i); else (next.includes(q.f) ? soon : etc).push(i);
    });
    if (!good.length && !soon.length && !etc.length) return false;
    let a = good.length && (rnd() < care || !(soon.length + etc.length)) ? good : soon.length && (rnd() < .7 || !etc.length) ? soon : etc.length ? etc : soon.length ? soon : good;
    const i = a[rnd() * a.length | 0], f = cells[i].f; cells[i] = null; out++; K.openLids(cells, L.C, L.R, i); K.serve(st, f, null);
  }
  return true;
}
function solves(L) { // 정답 순서대로 두면 반드시 깨지는지
  const cells = L.cells.map(q => q && { ...q }), st = K.newState(L.custs); let out = 0;
  for (const i of L.order) { const q = cells[i]; if (!q || (q.ice || 0) > out || K.free(cells, L.C, L.R, i, q.d) >= 0) return false; cells[i] = null; out++; K.serve(st, q.f, null); if (st.tray.length > K.CAP) return false; }
  return st.done === st.total;
}
let sd = 7; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
const rate = (L, n) => { let w = 0; for (let k = 0; k < n; k++) w += bot(L, rnd, .92); return w / n; };
function target(lv) {
  if (lv < 4) return 1;
  const b = .92 - .47 * Math.min(1, (lv - 4) / 60);
  return lv % 5 === 0 ? b * .5 : lv % 5 === 1 ? Math.min(.95, b + .2) : b;
}
let pick = '';
if (write) {
  for (let lv = 1; lv <= K.TUNED; lv++) {
    let best = 9, bi = 0;
    for (let k = 0; k < 36; k++) { const d = Math.abs(rate(K.build(lv, k, 0), 150) - target(lv)); if (d < best) { best = d; bi = k; } }
    pick += bi.toString(36);
  }
  fs.writeFileSync(file, src.replace(/PICK = '[^']*'/, "PICK = '" + pick + "'")); console.log(pick);
} else {
  let bad = 0; for (let lv = 1; lv <= 600; lv++) if (!solves(K.levelOf(lv))) { bad++; console.log('정답 실패', lv); }
  console.log('1~600단계 정답 풀이 실패:', bad);
  for (let lv = 1; lv <= 125; lv++) console.log(lv, '목표', target(Math.min(lv, 120)).toFixed(2), '봇', rate(K.levelOf(lv), 400).toFixed(2));
}
