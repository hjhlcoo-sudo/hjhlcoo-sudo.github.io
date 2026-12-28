/* 와르르 짐꾼 곰 길별 화면만 빨리 보기: OUT=<폴더> NS=1,9,24,0 [W=390 H=844] node _src/wip/test/porter-bear-peek.js
   봇이 페이지 안에서 빨리 감아 쌓기·걷기·나비·신바람 장면을 찍는다. 0은 첫 화면. 터치 확인은 porter-bear.js로 */
const L = require('./porter-bear-lib'); (async () => {
  const w = +process.env.W || 390, h = +process.env.H || 844, O = process.env.OUT, HK = L.HOOK + ';__t.ff=(u,s)=>{const f=new Function("g","return "+u);for(let i=0;i<s*60;i++){if(f(g))return 1;if(g.end)return 0;bot(g,{d:.15,e:.05,f:1,g:1},1/60);step(g,1/60);cy=g.Y;}return -1};';
  for (const n of (process.env.NS || '1').split(',').map(Number)) {
    const l = Math.min(4, n / 9 | 0), p = await L.open('porter-bear', { width: w, height: h }, { hook: HK, dpr: +process.env.D || 1, ls: { ttg_porter_save: JSON.stringify({ n: 41, star: { 1: 3 }, tip: { drop: 9, lean: 1, fly: 9 }, up: { wide: l, mat: l, leg: l, arm: l }, coin: 10 }) } });
    if (!n) { await L.wait(p, 400); await p.screenshot({ path: `${O}/p${w}-home.png` }); await p.b.close(); continue; }
    const U = (process.env.U || 'g.st==="load"&&g.bs.length>2&&g.gh&&g.wt>.4;;g.x>130;;g.st==="go"&&g.x>150&&g.s.bf.some(b=>!b.done&&b.x-g.x<34&&b.x-g.x>24);;g.joy>2&&g.joy<4').split(';;'), r = []; let i = 0;
    for (const u of U) { for (let z = 0; z < 5; z++) { if (!await L.E(p, () => !!__t.g && !__t.g.end)) { await L.E(p, n => __t.start(n), n); await L.wait(p, 60); await p.tap('#sbb [data-a=res]'); } const k = await L.E(p, u => { __t.hold = true; const k = __t.ff(u, 90); __t.g.ev = []; return k; }, u); r.push(k); if (k === 1) break; } await L.wait(p, 120); await p.screenshot({ path: `${O}/p${w}-${n}-${++i}.png` }); }
    console.log(n, r.join(), p.errs.filter(e => !/ERR_/.test(e))); await p.b.close();
  } process.exit();
})().catch(e => { console.error(e); process.exit(1); });
