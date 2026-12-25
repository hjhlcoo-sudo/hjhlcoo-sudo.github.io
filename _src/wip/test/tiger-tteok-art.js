// 어흥 떡집 등록용 그림: FONT=<black-han-sans korean woff2> [WIP=1] node _src/wip/test/tiger-tteok-art.js → play/tiger-tteok/store/
// 실제 게임 화면에서 실제 터치로 썰어 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, slice, phase, at } = require('./tiger-tteok.js'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/tiger-tteok/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}*{margin:0}body{font-family:H,"Black Han Sans"}`;
const SHOTS = [ // 글, 날, 주문, 씨앗, 띠 색, 하는 일
  ['쭉 그어서 똑같이 나눠요!', 7, 'j2', 31, '#d9482f', 'hold'], ['칼같이 맞으면 냠냠 꿀꺽', 37, 'q4', 9, '#3f62b8', 'perf'], ['딱딱한 호두는 피해서 쓱싹', 17, 'n2', 5, '#b5562b', 'hold'], ['한 칼에 떡 두 개를 반씩!', 27, 'p2', 8, '#46407c', 'hold'], ['몫이 다르면 호랑이가 어흥!', 6, 't3', 4, '#3f8f5a', 'fail']];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < 5; i++) {
    if (only && !only.includes(i + 1)) continue; const [t, n, id, seed, col, act] = SHOTS[i], p = await open('tiger-tteok', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: { ttg_tteok_save: JSON.stringify({ n: 41, seen: 9, coin: 900, scale: 3, glue: 2, star: { 1: 3 }, dog: Object.fromEntries([...Array(20)].map((_, i) => [i, [99, 1]])) }) } });
    await p.evaluate(([n, id, seed]) => { __t.start(n); const g = __t.g, o = g.o = __t.makeOrder(id, __t.rng(seed), { day: 40, time: 20 }); g.i = 3; g.st = [3, 3, 2]; g.combo = 3; g.ph = 'cut'; g.t = 1; g.left = 15; g.fresh = false; g.tg = o.w.map((w, k) => ({ fur: [0, 1, 2, 4][k % 4], hat: [2, 1, 3, 4][k % 4], mood: 'wait', z: 1 })); }, [n, id, seed]); const G = await at(p);
    if (act === 'hold') { const L = await p.evaluate(() => __t.g.o.sol[0]), c = await p.context().newCDPSession(p), s = (type, k) => c.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x: G.ox + G.CX + L[0] * L[2] * G.U - L[1] * k, y: G.oy + G.CY + L[1] * L[2] * G.U + L[0] * k }] }); if (id === 'j2') await p.touchscreen.tap(50, G.oy + G.H - 38); const d = L[0] > 0 ? 1 : -1; await s('touchStart', -100 * d); await s('touchMove', 90 * d); await p.waitForTimeout(80); }
    else { const k = await p.evaluate(() => __t.g.o.k); for (let j = 0; j < k; j++) { await slice(p, act === 'fail' ? (j ? -.12 : -.3) : 0); await p.waitForTimeout(40); } await phase(p, ['show']); await p.waitForTimeout(act === 'fail' ? 260 : 380); }
    await p.evaluate(() => { __t.g.o.id !== 'q4' && __t.quiet(); }); await p.waitForTimeout(act === 'perf' ? 60 : 40); await p.evaluate(() => { __t.hold = true; }); const im = (await p.screenshot()).toString('base64'), errs = p.errs; await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:52px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, errs);
  }
  if (!only || only.includes('i')) {
    const p = await open('tiger-tteok', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '어흥떡집똑같이'); const T = __t, el = T.el, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'), INK = '#3a1f14'; o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const m = c.createLinearGradient(0, 0, 0, h); m.addColorStop(0, icon ? '#ff7a4d' : '#ff8f5a'); m.addColorStop(1, '#ffd27a'); c.fillStyle = m; c.fillRect(0, 0, w, h); const sx = icon ? 256 : 730, sy = icon ? 200 : 250;
      for (let i = 0; i < 18; i++) { const a = i * .349; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - .085) * 1300, sy + Math.sin(a - .085) * 1300); c.lineTo(sx + Math.cos(a + .085) * 1300, sy + Math.sin(a + .085) * 1300); c.fillStyle = 'rgba(255,245,200,.24)'; c.fill(); }
      const cake = (x, y, u, tt, sh, ang, gap, j) => { const od = { cakes: [{ tt, poly: T.shape(sh), x: 0, y: 0, ang }], full: [3], tops: j || [], nuts: [], ps: [{ c: 0, poly: T.shape(sh) }] }, ps = T.cutAll(od, od.ps, [1, 0, 0]); el(c, x, y + u * .3, u * 1.25, u * .95, 'rgba(90,30,5,.22)'); ps.forEach(q => { const s = T.center(q.poly)[0] * Math.cos(ang) > 0 ? 1 : -1; T.drawPiece(c, q, od.cakes[0], x + s * gap, y, u, u * .2, od); }); };
      const J = [[-.5, -.2], [-.42, .32], [.5, -.24], [.44, .3]];
      if (icon) { T.fur(c, 256, 212, 178, { fur: 0, hat: 0, mood: 'happy', t: .17 }); c.fillStyle = '#c98a56'; c.fillRect(0, 432, 512, 80); c.fillStyle = '#e8b57e'; c.fillRect(0, 432, 512, 10); cake(256, 404, 96, 0, 'round', 0, 17, J); T.knifeP(c, 418, 366, 62, -1.05, 0); }
      else {
        c.fillStyle = '#c98a56'; c.fillRect(0, 430, w, 150); c.fillStyle = '#e8b57e'; c.fillRect(0, 430, w, 12); c.save(); c.beginPath(); c.rect(0, 0, w, 430); c.clip(); T.fur(c, 545, 325, 88, { fur: 1, hat: 2, mood: 'happy', t: .2 }); T.fur(c, 912, 322, 92, { fur: 4, hat: 3, mood: 'happy', t: .2 }); T.fur(c, 735, 250, 142, { fur: 0, hat: 1, mood: 'munch', t: .1 }); c.restore(); cake(735, 462, 100, 6, 'square', 0, 16, J); cake(520, 492, 50, 2, 'half', 0, 8); cake(938, 494, 52, 10, 'flower', 0, 8); T.knifeP(c, 338, 505, 88, .06, 0);
        const txt = (s, x, y, z, col, st) => { c.font = z + 'px H'; c.textAlign = 'left'; c.lineWidth = z * .3; c.strokeStyle = INK; c.strokeText(s, x, y); c.lineWidth = z * .17; c.strokeStyle = st; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; txt('어흥', 56, 196, 158, '#ffe36a', '#d9482f'); txt('떡집', 116, 344, 150, '#fff', '#b5562b'); txt('쭉 그어 똑같이!', 54, 418, 46, '#fff8e4', '#8a4524');
      }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    fs.writeFileSync(OUT + 'icon.png', Buffer.from(await art('icon'), 'base64')); fs.writeFileSync(OUT + 'feature.png', Buffer.from(await art('feature'), 'base64')); console.log('그림', p.errs); await p.b.close();
  }
  await b2.close();
})().catch(e => { console.log('ERR', e); process.exit(1); });
