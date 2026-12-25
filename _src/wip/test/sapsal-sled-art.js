// 삽살이 눈썰매 등록용 그림: FONT=<black-han-sans korean woff2> [WIP=1] node _src/wip/test/sapsal-sled-art.js → play/sapsal-sled/store/
// 실제 터치로 달리다가 알맞은 순간에 멈추고 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, play, HOOK, FULL } = require('./sapsal-sled-lib.js'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/sapsal-sled/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}*{margin:0}body{font-family:H,"Black Han Sans"}`;
const near = () => { const T = __t, m = T.R.me; return !m.air && m.x > 1500 && T.R.rv.filter(q => { const d = q.b.x - m.x; return d > 30 && d < 330; }).length > 1; };
const SHOTS = [ // 글, 코스, 띠 색, 찍을 순간, 실력
  ['내리막에서 꾹! 떼면 훨훨~', 8, '#e8622c', () => { const T = __t, m = T.R.me; return m.air && m.x > 2500 && !m.fl && T.ht(T.R.C, m.x) - m.y > 130 && !(m.turbo > 0); }, .97],
  ['동물 친구들과 썰매 대회!', 22, '#3f55b8', near, .3],
  ['신바람 나면 무지개 질주!', 12, '#c4487a', () => { const T = __t, m = T.R.me; return m.turbo > 0 && m.turbo < 3 && m.x < T.R.C.len - 900 && (m.air || m.v > 700); }, .97],
  ['쫓아오는 눈사태를 따돌려요', 35, '#1f7f7a', () => { const T = __t, m = T.R.me; return m.x > 2600 && !m.air && !(m.stun > 0); }, .97],
  ['연을 잡고 하늘을 둥실!', 14, '#3f8f5a', () => { const m = __t.R.me; return m.kite > .2 && m.kite < 1.1; }, .97]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < 5; i++) {
    if (only && !only.includes(i + 1)) continue; const [t, n, col, until, skill] = SHOTS[i], p = await open('sapsal-sled', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: FULL(41, { sled: [0, 1, 2, 3, 0][i], scarf: [0, 2, 4, 0, 3][i], seen: 9 }) }); let got = false;
    for (let k = 0; k < 14 && !got; k++) { await p.evaluate(n => { __t.start(n); }, n); await play(p, 45, { until, noend: 1, skill }); got = await p.evaluate(until); }
    if (i === 3) { await p.evaluate(() => { __t.R.av = __t.R.me.x - 105; __t.R.near = 0; }); await p.waitForTimeout(60); }
    await p.evaluate(() => { __t.paused = true; }); await p.waitForTimeout(120); const im = (await p.screenshot()).toString('base64'), errs = p.errs; await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:52px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, got, errs);
  }
  if (!only || only.includes('i')) {
    const p = await open('sapsal-sled', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '삽살이눈썰매'); const T = __t, el = T.el, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'), INK = '#27335c'; o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const m = c.createLinearGradient(0, 0, 0, h); m.addColorStop(0, icon ? '#3f8fe8' : '#5bb4f0'); m.addColorStop(1, '#d8f1ff'); c.fillStyle = m; c.fillRect(0, 0, w, h); const sx = icon ? 256 : 690, sy = icon ? 240 : 270;
      for (let i = 0; i < 18; i++) { const a = i * .349; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - .085) * 1300, sy + Math.sin(a - .085) * 1300); c.lineTo(sx + Math.cos(a + .085) * 1300, sy + Math.sin(a + .085) * 1300); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); }
      const hill = (P, f) => { c.beginPath(); c.moveTo(-20, h + 20); c.lineTo(-20, P[0]); c.bezierCurveTo(w * .3, P[1], w * .6, P[2], w + 20, P[3]); c.lineTo(w + 20, h + 20); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = INK; c.lineWidth = icon ? 9 : 8; c.stroke(); };
      if (icon) { hill([330, 380, 500, 470], '#fff'); c.save(); c.translate(6, 10); [[60, 330, 34], [26, 372, 40], [96, 384, 26], [130, 408, 18]].forEach(a => el(c, a[0], a[1], a[2], a[2] * .9, '#fff', INK, 7)); c.restore(); T.dogP(c, 232, 432, 118, { ang: .2, t: 1.3, wd: .75, joy: 1, scarf: 0, sled: 0 }); }
      else {
        c.drawImage(T.deco(1, 0), 880, 190, 230, 230); c.drawImage(T.deco(0, 0), 400, 180, 200, 200); hill([330, 330, 470, 540], '#fff');
        T.palP(c, 'boar', 478, 398, 44, { ang: .16, t: 1, wd: .6 }); T.palP(c, 'duck', 925, 516, 44, { ang: .26, t: 1.2, wd: .6 }); [[600, 470, 22], [570, 494, 28], [628, 500, 18]].forEach(a => el(c, a[0], a[1], a[2], a[2] * .9, '#fff', INK, 5)); T.dogP(c, 745, 372, 88, { ang: -.12, t: 1.3, wd: .85, joy: 1, air: 1, scarf: 0, sled: 0 }); [[450, 90], [900, 110], [860, 60]].forEach(a => T.chest(c, a[0], a[1], 19));
        const txt = (s, x, y, z, col, st) => { c.font = z + 'px H'; c.textAlign = 'left'; c.lineWidth = z * .3; c.strokeStyle = INK; c.strokeText(s, x, y); c.lineWidth = z * .17; c.strokeStyle = st; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; txt('삽살이', 44, 168, 132, '#fff', '#3f6fc4'); txt('눈썰매', 44, 316, 140, '#ffe36a', '#e8622c'); txt('꾹 누르고, 떼면 훨훨!', 46, 524, 54, '#fff8e4', '#3f6fc4');
      }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    fs.writeFileSync(OUT + 'icon.png', Buffer.from(await art('icon'), 'base64')); fs.writeFileSync(OUT + 'feature.png', Buffer.from(await art('feature'), 'base64')); console.log('그림', p.errs); await p.b.close();
  }
  await b2.close();
})().catch(e => { console.log('ERR', e); process.exit(1); });
