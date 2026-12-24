/* 꼬마 해녀 숨비: 숨 막대의 '돌아갈 숨' 표시가 믿을 만한지 점검. 표시만큼만 숨을 남기고 위로 헤엄쳐서 살아 나오는 비율 */
const s = require('fs').readFileSync(require('path').join(__dirname, '../store/120-sumbi.html'), 'utf8'), core = s.split('/*CORE*/')[1].split('/*END*/')[0];
const A = new Function(core + ';return {newDay,step,bot,back}')();
for (const m of [1, 1.15]) {
  let ok = 0, n = 0; const bad = []; for (let i = 0; i < 160; i++) {
    const day = 11 + i % 30, g = A.newDay(day, i * 911 + 7, { lung: 9, fin: i % 5, net: 4 }), me = { skill: 1 }; g.jel = []; g.mor = []; g.shk = []; g.dol = []; g.vent = []; const T = 8 + i % 17; let k = 0;
    while (g.t < T || g.st !== 'dive' || g.p.y < 5) { if (k++ > 3e3 || /win|lose/.test(g.st)) break; const a = A.bot(g, me, 1 / 30); A.step(g, 1 / 30, a[0], a[1]); g.ev = []; } if (g.st !== 'dive') continue;
    n++; const y = g.p.y; g.air = A.back(g) * m; g.max = 99; me.up = 1; let r = ''; while (!r) { const a = A.bot(g, me, 1 / 30); A.step(g, 1 / 30, a[0], a[1]); if (g.st === 'faint') r = 'f'; else if (g.st !== 'dive') r = 'ok'; g.ev = []; } if (r === 'ok') ok++; else bad.push(`${day}일 ${i} ${y.toFixed(0)}m→${g.p.x.toFixed(1)},${g.p.y.toFixed(1)}`);
  } console.log(`표시의 ${m}배: ${ok}/${n}`, bad.join(' / '));
}
