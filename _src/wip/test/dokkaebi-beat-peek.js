/* 얼쑤 도깨비 잔치 화면만 빨리 보기: OUT=<폴더> NS=1,3,0 [W=390 H=844 D=1] [TM=17] node _src/wip/test/dokkaebi-beat-peek.js
   실제 터치로 TM초 하다가 찍는다. 0은 첫 화면, k1~k8은 놀이 하나씩 */
const { open, HOOK, E, wait, run } = require('./dokkaebi-beat-lib'), { FULL } = require('./dokkaebi-beat'); (async () => {
  const w = +process.env.W || 390, h = +process.env.H || 844, O = process.env.OUT || '.';
  await Promise.all((process.env.NS || '1').split(',').map(async n => { const p = await open('dokkaebi-beat', { width: w, height: h }, { hook: HOOK, dpr: +process.env.D || 1, ls: FULL(41) }); await wait(p, 800); if (n === '0') { await p.tap('#sb [data-a="set"]'); await p.back(); await wait(p, 900); } else { if (n[0] === 'k') await E(p, k => __t.begin({ n: 3, w: (k - 1) >> 1, sp: '', segs: [[__t.ORD[k - 1], 64, 1, 2]], hard: .5, first: '' }, 7, {}), +n[1]); else await E(p, n => __t.start(n), +n); await run(p, (+process.env.TM || 17) * 1000, { sig: .01 }); await wait(p, 30); } await p.screenshot({ path: `${O}/p${w}-${n}.png` }); console.log(n, await E(p, () => __t.g && [__t.g.combo, __t.g.i]), p.errs); await p.b.close(); })); process.exit();
})().catch(e => { console.error(e); process.exit(1); });
