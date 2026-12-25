// 까치 역장 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/magpie-rail-art.js → play/magpie-rail/store/
// 실제 게임을 실제 터치로 하다가 장면이 나오면 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, run, wait } = require('./magpie-rail-lib'), { TIP } = require('./magpie-rail'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/magpie-rail/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}*{margin:0}body{font-family:H,"Black Han Sans"}`;
const SPLIT = () => __t.g.m.J.some(j => j.lock && __t.g.tr.some(t => t.id === j.lock.id + 1 && t.i > 0 && t.col !== j.lock.col)) && __t.g.tr.length > 2, TWO = () => { const g = __t.g; return g.t > 9 && g.combo > 2 && g.tr.filter(t => t.P > .5 && !t.done).length >= 3; };
const SHOTS = [['갈림길을 톡! 제 역으로 척척', 9, '#e0513a', TWO], ['두 색 기차는 달리면서 나눠요', 13, '#2f6ea8', SPLIT], ['굴이 두 개! 양쪽을 살펴요', 17, '#c2632a', TWO], ['긴긴 용 열차가 나타났다!', 40, '#5b4a9c', () => __t.g.tr.filter(t => t.kind === 'dragon' && t.P > .4 && !t.done).length >= 5], ['척척 이으면 신바람!', 24, '#2f7a6c', () => __t.g.fev > 1 && __t.g.fev < 5.5 && __t.g.tr.length > 2]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < 5; i++) {
    if (only && !only.includes(i + 1)) continue; const [t, n, col, until] = SHOTS[i], p = await open('magpie-rail', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: { ttg_rail_save: JSON.stringify({ n: 41, seen: 9, coin: 900, flag: 3, tip: TIP, up: { see: 1 }, star: { 1: 3 }, pas: Object.fromEntries([...Array(12)].map((_, i) => [i, 40])) }) } });
    for (let z = 0; z < 5; z++) { await E(p, n => __t.start(n), n); await run(p, 60000, until); if (await E(p, until)) break; } if (i === 4) await wait(p, 500); await E(p, () => { __t.quiet(); }); await wait(p, 40); await E(p, () => { __t.hold = true; }); const im = (await p.screenshot()).toString('base64'), errs = p.errs; await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:52px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, errs);
  }
  if (!only || only.includes('i')) {
    const p = await open('magpie-rail', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '까치역장갈림길'); const T = __t, el = T.el, rr = T.rr, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'), INK = '#22303f'; o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const m = c.createLinearGradient(0, 0, 0, h * .6); m.addColorStop(0, '#5fc0f2'); m.addColorStop(1, '#d6f2ff'); c.fillStyle = m; c.fillRect(0, 0, w, h);
      const cloud = (x, y, s) => { [[0, 0, 1], [-.9, .2, .7], [.9, .2, .75]].forEach(a => el(c, x + a[0] * s, y + a[1] * s, a[2] * s, a[2] * s * .7, 'rgba(255,255,255,.85)')); };
      // 앞에서 본 기관차
      const loco = (x, y, r, col) => { const f = T.COL[col], d = T.DK[col], l = T.LT[col], lw = r * .075; el(c, x, y + r * 1.32, r * 1.5, r * .22, 'rgba(20,40,30,.3)'); rr(c, x - r * 1.12, y - r * .95, r * 2.24, r * 1.9, r * .4, d, INK, lw); rr(c, x - r * .3, y - r * 1.62, r * .6, r * .8, r * .1, '#4b5868', INK, lw); rr(c, x - r * .44, y - r * 1.8, r * .88, r * .3, r * .12, '#5f6e80', INK, lw); el(c, x, y, r, r, f, INK, lw); el(c, x, y, r * .8, r * .8, null, l, r * .07); [-1, 1].forEach(s => { el(c, x + s * r * .34, y - r * .08, r * .13, r * .18, INK); el(c, x + s * r * .34 - r * .04, y - r * .15, r * .05, r * .06, '#fff'); el(c, x + s * r * .58, y + r * .24, r * .16, r * .1, 'rgba(255,255,255,.45)'); }); c.beginPath(); c.arc(x, y + r * .16, r * .24, .25, 2.9); c.strokeStyle = INK; c.lineWidth = r * .085; c.stroke(); rr(c, x - r * 1.2, y + r * .82, r * 2.4, r * .36, r * .12, '#ffd23f', INK, lw); [-1, 1].forEach(s => { el(c, x + s * r * .92, y + r * 1, r * .17, r * .17, '#fff8d8', INK, lw * .8); }); };
      const rails = (x0, y0, x1, y1, a, b) => { const P = t => [x0 + (x1 - x0) * t * t, y0 + (y1 - y0) * t, a + (b - a) * t]; for (let i = 0; i < 13; i++) { const q = P(Math.pow(i / 12, 1.4)); c.beginPath(); c.moveTo(q[0] - q[2] * 1.45, q[1]); c.lineTo(q[0] + q[2] * 1.45, q[1]); c.strokeStyle = '#8a5f3f'; c.lineWidth = q[2] * .34; c.stroke(); } [-1, 1].forEach(s => { [['#3d4a58', .2], ['#dbe4ec', .09]].forEach(k => { for (let i = 0; i < 40; i++) { const u = P(i / 40), v = P((i + 1) / 40); c.beginPath(); c.moveTo(u[0] + s * u[2], u[1]); c.lineTo(v[0] + s * v[2], v[1]); c.strokeStyle = k[0]; c.lineWidth = u[2] * k[1] + 1; c.stroke(); } }); }); };
      if (icon) {
        cloud(90, 90, 46); cloud(430, 70, 40); el(c, 60, 400, 330, 170, '#8fcf62'); el(c, 470, 410, 300, 160, '#a8dc76'); c.fillStyle = '#9ed56a'; c.fillRect(0, 400, 512, 112); rails(170, 300, 170, 540, 26, 92);
        T.house(c, 80, 338, 150, 1, 0, 0); loco(170, 326, 112, 0); T.magpie(c, 332, 250, 68, 'happy', 0, .17);
      } else {
        cloud(90, 70, 40); cloud(520, 60, 46); cloud(960, 90, 38); el(c, 150, 480, 420, 190, '#8fcf62'); el(c, 820, 470, 480, 200, '#a8dc76'); c.fillStyle = '#9ed56a'; c.fillRect(0, 440, w, 140);
        T.house(c, 482, 392, 116, 1, 0, 0); T.house(c, 806, 350, 104, 5, 0, 0); rails(655, 330, 655, 600, 18, 92);
        T.face(c, 0, 566, 276, 42, 'happy'); T.face(c, 4, 744, 282, 42, 'happy'); loco(655, 398, 104, 0); T.magpie(c, 846, 352, 62, 'happy', 0, .17);
        const txt = (s, x, y, z, col, st) => { c.font = z + 'px H'; c.textAlign = 'left'; c.lineWidth = z * .3; c.strokeStyle = INK; c.strokeText(s, x, y); c.lineWidth = z * .17; c.strokeStyle = st; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; txt('까치', 52, 196, 158, '#fff', '#2f6ea8'); txt('역장', 108, 352, 158, '#ffe36a', '#d8432f'); txt('갈림길을 톡, 제 역으로!', 54, 520, 42, '#fff8e4', '#2f5d8a');
      }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    fs.writeFileSync(OUT + 'icon.png', Buffer.from(await art('icon'), 'base64')); fs.writeFileSync(OUT + 'feature.png', Buffer.from(await art('feature'), 'base64')); console.log('그림', p.errs); await p.b.close();
  }
  await b2.close();
})().catch(e => { console.log('ERR', e); process.exit(1); });
