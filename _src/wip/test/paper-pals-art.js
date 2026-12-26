// 착착 종이동무 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/paper-pals-art.js → play/paper-pals/store/
// 실제 게임을 실제 터치로 접다가 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, wait, touch, next } = require('./paper-pals-lib'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = process.env.OUT ? process.env.OUT + '/' : path.join(__dirname, '../../../play/paper-pals/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const st = {}; for (let i = 1; i <= 79; i++) st[i] = 3; const SV = { n: 80, st, sc: 64, hint: 3, pat: 4, pats: { 0: 1, 4: 1 }, sky: 2, skies: { 0: 1, 2: 1 }, ach: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i, 1])), dday: '2000-01-01' };
// [글, 띠 색, 문제, 먼저 접을 수, 마지막 끌기를 어디서 멈출까(0~1), 끝낸 뒤 몇 초]
const SHOTS = [['모서리를 끌어 착착!', '#d9563f', 9, 1, 1], ['짠! 종이가 살아나요', '#2f7fae', 17, 9, 0, 1.32], ['별과 별을 포개요', '#3a3a86', 46, 1, 1], ['반짝! 별등이 떠올라요', '#6a4c9c', 60, 9, 0, 1.75], ['종이 동무 40명과 함께', '#3f8f5c', 0]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, col, n, k, u, end] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; const p = await open('paper-pals', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: { ttg_paper_save: JSON.stringify(n ? SV : Object.assign({}, SV, { n: 29, dday: '', st: Object.fromEntries(Array.from({ length: 28 }, (_, i) => [i + 1, 3])), sc: 9, snow: [[[-300, -800, -40, -720, -300, -620], [300, -600, 40, -520, 300, -420], [-300, -1040, 0, -930, 300, -1040]], [[-300, -700, -30, -600, -300, -500], [300, -900, 30, -790, 300, -680]]] })) } });
    if (n) {
      await E(p, n => { __t.start(n); __t.toast(0); }, n); await wait(p, 250); const N = await E(p, () => __t.g.K); for (let z = 0; z < Math.min(k, N); z++) { await touch(p, ...await next(p)); await wait(p, 700 * (end ? .35 : 1)); if (await E(p, () => __t.g.end)) break; }
      if (end) { while (await E(p, () => __t.g.et) < end + (await E(p, () => __t.g.star ? .5 + __t.g.un.length * .24 - .9 : 0))) await wait(p, 10); await E(p, () => { __t.g.shown = 1; }); } else { const q = await next(p); await touch(p, q[0], q[1], q[0] + (q[2] - q[0]) * u, q[1] + (q[3] - q[1]) * u, { keep: 1, n: 12 }); }
    } else await wait(p, 900);
    const im = (await p.screenshot()).toString('base64'), errs = p.errs; await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:54px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, errs);
  }
  if (!only || only.includes('i')) {
    const p = await open('paper-pals', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '착착종이동무접으면살아나는친구'); await document.fonts.load('60px L', '!'); const T = __t, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); T.setX(c);
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, icon ? '#ffd86b' : '#bfe4fb'); g.addColorStop(1, icon ? '#ff9d5c' : '#fff3df'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const hill = (f, y, a, s) => { c.save(); c.shadowColor = 'rgba(50,40,80,.35)'; c.shadowBlur = 16; c.shadowOffsetY = -4; c.beginPath(); c.moveTo(-9, h + 9); for (let x = -9; x <= w + 9; x += 8) c.lineTo(x, y + Math.sin(x * a + s) * 22); c.lineTo(w + 9, h + 9); c.fillStyle = f; c.fill(); c.restore(); };
      const pal = (i, x, y, z, r) => { c.save(); c.translate(x, y); c.rotate(r || 0); c.scale(z, z); c.translate(-50, -60); c.shadowColor = 'rgba(60,35,60,.28)'; c.shadowBlur = 10; c.shadowOffsetY = 6; T.pal(i); c.restore(); };
      if (icon) { c.save(); c.translate(256, 250); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-60, -460); c.lineTo(60, -460); c.fill(); } c.restore(); hill('#79c27c', 440, .012, 1); pal(4, 256, 268, 5.7, -.04); T.starS(66, 74, 0, 36, 1, 0); T.starS(452, 96, 1, 26, 1, 0); }
      else { hill('#cfe8b8', 330, .008, 0); hill('#a9d58f', 410, .01, 2); hill('#7fbf78', 480, .009, 4); pal(8, 640, 210, 2.5, -.06); pal(4, 905, 200, 2.3, .06); pal(11, 580, 420, 2.1, -.05); pal(22, 760, 372, 2.3, 0); pal(27, 930, 420, 2, .03); T.starS(500, 70, 0, 24, 1, 0); T.starS(780, 52, 1, 19, 1, 0);
        const tile = (s, x, y, r, f, t) => { c.save(); c.translate(x, y); c.rotate(t); c.shadowColor = 'rgba(50,40,90,.35)'; c.shadowBlur = 12; c.shadowOffsetY = 8; c.fillStyle = f; c.beginPath(); c.roundRect(-r / 2, -r / 2, r, r, 10); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(r / 2 - r * .22, -r / 2); c.lineTo(r / 2, -r / 2 + r * .22); c.lineTo(r / 2 - r * .22, -r / 2 + r * .22); c.fill(); c.font = r * .8 + 'px H'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(s, 0, r * .04); c.restore(); };
        tile('착', 120, 128, 128, '#ef6a50', -.07); tile('착', 262, 122, 128, '#ffb23e', .06);['종', '이', '동', '무'].forEach((s, i) => tile(s, 92 + i * 116, 268, 108, ['#58b0a4', '#5b8fd9', '#a07ad0', '#ee7fa6'][i], [-.05, .04, -.03, .06][i])); c.font = '42px H, L'; c.textAlign = 'left'; c.lineJoin = 'round'; c.lineWidth = 11; c.strokeStyle = '#3b3552'; c.strokeText('접으면 살아나는 종이 친구!', 34, 396); c.fillStyle = '#fff'; c.fillText('접으면 살아나는 종이 친구!', 34, 396); }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
