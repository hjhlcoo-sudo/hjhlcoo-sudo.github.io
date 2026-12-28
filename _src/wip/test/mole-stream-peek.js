/* 졸졸 두더지 판별 화면만 빨리 보기: OUT=<폴더> NS=1,15,0 [W=390 H=844 D=1] node _src/wip/test/mole-stream-peek.js
   단지까지 채우는 길(mole-jars.json)을 페이지 안에서 바로 파고 F(기본: 처음, 단지 직후) 때 찍는다. 0은 첫 화면. 터치 확인은 mole-stream.js로 */
const L = require('./mole-stream-lib'), J = require('./mole-jars.json').lv; (async () => {
  const w = +process.env.W || 390, h = +process.env.H || 844, O = process.env.OUT;
  for (const n of (process.env.NS || '4').split(',').map(Number)) {
    const p = await L.open('mole-stream', { width: w, height: h }, { hook: L.HOOK, dpr: +process.env.D || 1, ls: { ttg_mole_save: JSON.stringify({ n: 81, hint: 9, seed: 40, tip: { dig: 1 }, st: { 1: 3, 2: 3 }, deco: { 1: 1, 4: 1, 9: 1 } }) } });
    if (!n) { await L.wait(p, 400); await p.screenshot({ path: `${O}/m${w}-home.png` }); await p.b.close(); continue; }
    await L.E(p, n => { __t.start(n); __t.toast = 0; }, n); await L.wait(p, 500); await p.screenshot({ path: `${O}/m${w}-${n}-1.png` });
    if (process.env.FAST) { console.log(n, p.errs); await p.b.close(); continue; }
    const s = (J[n] || await L.E(p, () => __t.g.L.s)).slice().sort((a, b) => a[0] - b[0]); for (const a of s) { while (await L.E(p, t => __t.g.t < t && !__t.g.end, a[0])) await L.wait(p, 50); await L.stroke(p, a.slice(1), 90); }
    const t0 = Date.now(); let r; while (Date.now() - t0 < 12000 && !(r = await L.E(p, () => __t.g.jars.some(q => q.full) || __t.g.end))) await L.wait(p, 50); await L.wait(p, 700); await p.screenshot({ path: `${O}/m${w}-${n}-2.png` });
    while (Date.now() - t0 < 22000 && !await L.dlg(p)) await L.wait(p, 100); await L.wait(p, 300); await p.screenshot({ path: `${O}/m${w}-${n}-3.png` }); console.log(n, r, (await L.dlg(p)).slice(0, 60), p.errs); await p.b.close();
  } process.exit();
})().catch(e => { console.error(e); process.exit(1); });
