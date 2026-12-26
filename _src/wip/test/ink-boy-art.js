// 쓱쓱 먹도령 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/ink-boy-art.js → play/ink-boy/store/
// 실제 게임을 실제 터치로 하다가 장면이 나오면 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, run, wait, draw } = require('./ink-boy-lib'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/ink-boy/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const many = 'const g=__t.g;if(g.st!=="go")return false;const v=__t.live(g).filter(e=>!e.rest&&e.y>.02&&e.y<.8);', kinds = 'new Set(v.map(e=>e.k)).size';
// [글, 밤, 띠 색, 조건, 저장값, 무엇: 획을 긋는 중(pen) 또는 낱말 완성 순간(번호)]
const SHOTS = [['낱자를 한 획으로 쓱!', 8, '#c23a2b', many + 'return v.length>2&&v.some(e=>e.s[0]===3||e.s[0]===4||e.s[0]===5)', { eq: [0, 1, 4] }, 'pen'], ['낱말이 되면 요술 펑!', 18, '#3f7f5f', many + 'return v.length>3&&' + kinds + '>2', { eq: [0, 5, 6], hat: 2, ink: 1 }, 0], ['열 밤마다 대장 등장', 30, '#4f6f96', many + 'return g.boss&&g.boss.y>.16&&!g.boss.rest&&v.length>2', { eq: [3, 7, 5], hat: 1, ink: 2 }, 'pen'], ['기린이 모두 쓸어 가요', 36, '#9a5a3c', many + 'return v.length>4', { eq: [11, 9, 4], hat: 4, ink: 5 }, 11]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const frame = async (i, t, col, im) => { const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:56px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + i + '.png' }); await q.close(); };
  const base = { n: 41, star: {}, seen: {}, coin: 180, lv: { 0: 2, 5: 2, 9: 3, 11: 2 } }; for (let i = 1; i < 41; i++) base.star[i] = 3; for (let i = 0; i < 12; i++) { base.seen['k' + i] = 1; base.seen['l' + i] = 9; }
  const go = o => open('ink-boy', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: { ttg_ink_save: JSON.stringify(Object.assign({}, base, o)) } });
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, n, col, until, o, act] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; const p = await go(o); let r;
    for (let z = 0; z < 6; z++) { await E(p, n => __t.start(n), n); await wait(p, 500); await p.tap('#sb [data-a="res"]'); r = await run(p, 120000, { gap: 700, until: `(()=>{${until}})()` }); if (r === 2) break; await wait(p, 700); }
    if (act === 'pen') { const l = await E(p, () => { const v = __t.live(__t.g).filter(e => e.s[0] > 2 && !e.rest); return (v[0] || __t.live(__t.g)[0]).s[0]; }), P = await E(p, l => __t.GP[l], l); await draw(p, P, 200, 370, 120, { hold: P.length - 1 }); await wait(p, 40); }
    else { const l = await E(p, w => { const g = __t.g, W = __t.WORDS[w][1], l = W[W.length - 1]; g.pg[w] = W.length - 1; const e = __t.live(g)[0]; e.s = [l].concat(e.s.slice(1)); return l; }, act), P = await E(p, l => __t.GP[l], l); await draw(p, P, 200, 370, 110); await wait(p, act === 11 ? 420 : 150); } // 마지막 한 획만 남긴 상태에서 실제로 긋는다
    const im = (await p.screenshot()).toString('base64'); await frame(i + 1, t, col, im); console.log(i + 1, r, p.errs); await p.b.close();
  }
  if (!only || only.includes('5')) { const p = await go({ eq: [0, 5, 9] }); await p.tap('[data-a="word"]'); await wait(p, 500); await p.tap('[data-v="9"]'); await wait(p, 300); await frame(5, '낱말 열두 개를 모아요', '#6b4a8c', (await p.screenshot()).toString('base64')); await p.b.close(); }
  if (!only || only.includes('i')) {
    const p = await open('ink-boy', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '쓱쓱먹도령'); const T = __t, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#6f86c4'); q.addColorStop(.75, '#d9def0'); q.addColorStop(1, '#fbf3df'); c.fillStyle = q; c.fillRect(0, 0, w, h);
      const mx = icon ? 256 : 700, my = icon ? 206 : 250, R = icon ? 206 : 220; c.globalAlpha = .35; T.el(c, mx, my, R * 1.16, R * 1.16, '#fff6cf'); c.globalAlpha = 1; T.el(c, mx, my, R, R, '#fbeeb8');
      const hill = (y, a, col) => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, y - Math.abs(Math.sin(x * .006 + a)) * 70 - Math.sin(x * .013 + a) * 16); c.lineTo(w, h); c.fillStyle = col; c.fill(); }; if (!icon) { hill(420, 1, 'rgba(112,130,180,.55)'); hill(500, 2.6, 'rgba(90,106,154,.6)'); }
      const M = (k, x, y, s, l) => { c.save(); c.translate(x, y); c.scale(s, s); T.mob(c, k, 1.2 + k, { lx: x < mx ? 1 : -1 }); if (l !== undefined) { T.rr(c, -21, -68, 42, 42, 9, '#fffaf0', '#35344a', 2.6); T.glyph(c, l, 0, -47, 24, T.LC[l], 6); } c.restore(); };
      const bx = icon ? 222 : 700, by = icon ? 456 : 500, s = icon ? 4.25 : 3.7; c.save(); c.translate(bx, by); c.scale(s, s); T.boy(c, .4, { m: 'happy', ink: 0, hat: 0, bx: 40, by: -50 }); T.desk(c, icon ? 260 : 180); c.restore();
      if (icon) { c.lineCap = 'round'; T.glyph(c, 3, 92, 92, 112, '#fff', 42); T.glyph(c, 3, 92, 92, 112, '#c23a2b', 26); }
      else { T.candle(c, 355, 497, 1, 1, 2.6); T.candle(c, 990, 497, 1, 2, 2.6); M(1, 508, 330, 1.75, 7); M(0, 930, 210, 1.8, 2); M(6, 592, 116, 1.3); M(3, 420, 156, 1.2);
        const tx = (t, x, y, z, col) => { c.font = z + 'px H, L'; c.textAlign = 'left'; c.lineJoin = 'round'; c.lineWidth = z * .24; c.strokeStyle = '#fffaf0'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); }; c.save(); c.translate(44, 176); c.rotate(-.05); T.pa(c, 'M-4 34Q150 8 300 26', 0, '#c23a2b', 20); tx('쓱쓱', 10, 0, 112, '#2b2a3b'); c.restore(); tx('먹도령', 44, 330, 134, '#2b2a3b'); tx('글자를 그려', 50, 410, 40, '#c23a2b'); tx('먹귀신을 쫓아요', 50, 462, 40, '#2b2a3b'); }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
