// 휙휙 열두띠 윷놀이 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/zodiac-yut-art.js → play/zodiac-yut/store/
// 실제 게임을 실제 터치로 하다가 장면이 나오면 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, run, wait, touch } = require('./zodiac-yut-lib'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/zodiac-yut/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const mine = '__t.playing&&__t.idle()&&__t.g.turn===0', on = 'const n=__t.g.ps.reduce((s,T)=>s+T.filter(p=>p.at>0&&p.at<99).length,0);';
// [글, 판, 띠 색, 동무, 조건, 꾸밈, 무엇]
const SHOTS = [['꾹 눌렀다 딱! 던져요', 9, '#d9472f', [3, 11, 7], `${on}return ${mine}&&__t.g.st==="throw"&&n>2`, {}, 'fly'], ['잡고 업고 지름길로!', 26, '#3b7ccb', [2, 5, 4], `${on}return ${mine}&&__t.g.st==="move"&&__t.mvs.length>2&&n>3&&__t.mvs.some(m=>{const e=m.a[m.a.length-1];return e<99&&__t.g.ps[1].some(p=>p.at===e)})`, { stick: 5, board: 2 }, 'cap'], ['셋이 겨루는 달나라 잔치', 37, '#5a4aa0', [8, 4, 0], `${on}return ${mine}&&__t.g.st==="move"&&__t.mvs.length>1&&n>4`, { stick: 7, board: 5 }, '']];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const frame = async (i, t, col, im) => { const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:56px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + i + '.png' }); await q.close(); };
  const base = { n: 41, star: {}, seen: {}, coin: 240, lv: { 2: 1, 4: 2, 3: 1 }, eq: [2, 4, 7] }; for (let i = 1; i < 41; i++) base.star[i] = 3; for (let i = 0; i < 12; i++) base.seen['k' + i] = 1;
  const go = o => open('zodiac-yut', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: { ttg_yut_save: JSON.stringify(Object.assign({}, base, o)) } }), im = async p => (await p.screenshot()).toString('base64');
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, n, col, eq, until, o, act] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; const p = await go(Object.assign({ eq }, o)); let r; for (let z = 0; z < 8 && r !== 2; z++) { await E(p, n => __t.start(n), n); await wait(p, 400); await p.tap('#sb [data-a="res"]'); r = await run(p, 90000, { until: `(()=>{${until}})()` }); await wait(p, 500); }
    if (act === 'fly') { await touch(p, 'touchStart', 200, 560); await wait(p, 780); await touch(p, 'touchEnd'); await wait(p, 300); } else if (act === 'cap') { await E(p, () => { const m = __t.mvs.filter(m => { const e = m.a[m.a.length - 1]; return e < 99 && __t.g.ps[1].some(q => q.at === e); })[0]; __t.sel = m.k; }); await wait(p, 200); }
    await frame(i + 1, t, col, await im(p)); console.log(i + 1, r, p.errs); await p.b.close();
  }
  if (!only || only.includes('4')) { const p = await go({ eq: [2, 4, 3] }); await p.tap('[data-a="pals"]'); await wait(p, 300); await p.tap('#sb .gr [data-v="4"]'); await wait(p, 400); await frame(4, '재주 많은 열두 띠 동무', '#c98a10', await im(p)); await p.b.close(); }
  if (!only || only.includes('5')) { const p = await go({ mu: { n: 4, pc: 3, sk: 1, sp: 1 }, board: 3, stick: 6 }); await p.tap('[data-a="multi"]'); await wait(p, 200); await p.tap('.go'); const r = await run(p, 200000, { until: `(()=>{${on}return __t.playing&&__t.idle()&&__t.g.st==="move"&&__t.mvs.length>1&&n>3})()` }); await wait(p, 400); await frame(5, '폰 하나로 넷이 함께!', '#3a9d6b', await im(p)); console.log(5, r, p.errs); await p.b.close(); }
  if (!only || only.includes('i')) {
    const p = await open('zodiac-yut', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '휙휙열두띠윷놀이'); const T = __t, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const cx = icon ? 256 : 690, cy = icon ? 300 : 330, q = c.createRadialGradient(cx, cy, 20, cx, cy, w * .7); q.addColorStop(0, '#ffd76a'); q.addColorStop(1, '#ee6a3c'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalAlpha = .28; c.fillStyle = '#fff3c0'; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 1200, cy + Math.sin(a) * 1200); c.lineTo(cx + Math.cos(a + .2) * 1200, cy + Math.sin(a + .2) * 1200); c.fill(); } c.globalAlpha = 1;
      const B = (a, x, y, s, m) => { c.save(); c.translate(x, y); c.scale(s, s); T.bust(c, a, .3 + a, m || 'happy'); c.restore(); };
      if (icon) { T.stick(c, 92, 170, -.62, Math.PI, 3.1, 0, 0); T.stick(c, 420, 170, .62, 0, 3.1, 1, 0); T.stick(c, 205, 96, -.2, 0, 2.7, 0, 0); T.stick(c, 312, 96, .22, Math.PI, 2.7, 0, 0); B(2, 256, 328, 6.6); }
      else { T.el(c, 700, 590, 420, 90, '#d9a75a', T.INK, 5); T.el(c, 700, 584, 390, 74, '#f3dfae', '#b5402c', 5); T.stick(c, 540, 130, -.7, Math.PI, 1.9, 0, 0); T.stick(c, 662, 74, -.18, 0, 1.9, 1, 0); T.stick(c, 776, 84, .32, 0, 1.9, 0, 0); T.stick(c, 904, 140, .9, Math.PI, 1.9, 0, 0);
        B(7, 628, 306, 2.3); B(10, 776, 306, 2.3); B(9, 468, 408, 2.3); B(0, 944, 408, 2.3); B(3, 566, 436, 2.75); B(4, 842, 430, 2.7); B(2, 704, 440, 3.3);
        const tx = (t, x, y, z, col, r) => { c.save(); c.translate(x, y); c.rotate(r || 0); c.font = z + 'px H, L'; c.textAlign = 'left'; c.lineWidth = z * .26; c.strokeStyle = T.INK; c.strokeText(t, 0, 0); c.fillStyle = col; c.fillText(t, 0, 0); c.restore(); }; tx('휙휙', 40, 158, 124, '#ffd23f', -.06); tx('열두띠', 40, 298, 118, '#fff6dc'); tx('윷놀이', 40, 414, 96, '#ffb09a'); tx('꾹 눌렀다 딱! 던져요', 44, 498, 38, '#fff6dc'); }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
