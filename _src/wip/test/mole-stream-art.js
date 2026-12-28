// 졸졸 두더지 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/mole-stream-art.js → play/mole-stream/store/
// 실제 게임을 실제 터치로 하다가 장면이 나오면 멈춰 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, wait, stroke } = require('./mole-stream-lib'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = process.env.OUT ? process.env.OUT + '/' : path.join(__dirname, '../../../play/mole-stream/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const on = n => `g.seeds.filter(s=>s.on).length>=${n}`;
const SHOTS = [['땅을 슥슥, 물이 졸졸!', 1, '#3f8f5c', `${on(3)}&&g.goals[0].got>8`, {}], ['남는 물로 보물단지 펑!', 28, '#2f7fae', `${on(1)}&&g.jars[0].full&&(window.__jt=window.__jt||g.t,g.t-window.__jt>.55)`, { hat: 2, tre: { 6: 1 } }], ['달군 돌은 물로 파삭!', 15, '#c9622e', `${on(1)}&&g.hot[0].n>3&&g.hot[0].n<26`, { hat: 1, fur: 3 }], ['대롱 타고 저쪽으로 휙!', +process.env.PIPE || 43, '#3a4f96', `${on(+process.env.PON || 2)}&&g.t>2&&g.pipes[0].q.length>6&&g.goals[0].got>5`, { hat: 7 }], ['꽃씨로 꾸미는 우리 언덕', 0, '#b8567a', '', { hat: 4, n: 38, seed: 64, dstreak: 0, st: Object.fromEntries(Array.from({ length: 37 }, (_, i) => [i + 1, 3])), deco: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1 } }]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, n, col, until, o] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; const p = await open('mole-stream', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: { ttg_mole_save: JSON.stringify(Object.assign({ n: 60, tip: { dig: 1 } }, o)) } }); let r = !n;
    for (let z = 0; n && z < 5 && !r; z++) {
      await E(p, ([n, u]) => { __t.start(n); __t.toast = 0; const f = new Function('g', 'return ' + u); window.__hit = 0; window.__jt = 0; clearInterval(window.__iv); window.__iv = setInterval(() => { if (!window.__hit && __t.g && f(__t.g)) { window.__hit = 1; __t.hold = true; clearInterval(window.__iv); } }, 16); }, [n, until]); await wait(p, 200);
      for (const a of (i === 1 ? require('./mole-jars.json').lv[n].slice().sort((a, b) => a[0] - b[0]) : await E(p, () => __t.g.L.s))) { while (await E(p, t => __t.g.t < t && !window.__hit, a[0])) await wait(p, 50); if (await E(p, () => window.__hit)) break; await stroke(p, a.slice(1), 90); }
      const t0 = Date.now(); while (Date.now() - t0 < 9000 && !(r = await E(p, () => window.__hit))) await wait(p, 50);
    }
    await E(p, () => { __t.toast = 0; }); await wait(p, n ? 60 : 900); const im = (await p.screenshot()).toString('base64'), errs = p.errs; await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:54px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, r, errs);
  }
  if (!only || only.includes('i')) {
    const p = await open('mole-stream', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '졸졸두더지땅파서물길내기'); await document.fonts.load('60px L', '!'); const T = __t, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const E = (x, y, a, b, f) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = f; c.fill(); }, G = (a, b, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
      const line = (P, col, lw) => { c.beginPath(); c.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 6) c.bezierCurveTo(P[i], P[i + 1], P[i + 2], P[i + 3], P[i + 4], P[i + 5]); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
      const top = icon ? 118 : 150; c.fillStyle = G('#7fcdf0', '#dff4ee', 0, top); c.fillRect(0, 0, w, h); if (!icon) { E(930, 70, 40, 40, '#fff8cc'); [[560, 60], [300, 40]].forEach(k => { E(k[0], k[1], 50, 15, '#fff'); E(k[0] - 14, k[1] - 12, 24, 18, '#fff'); E(k[0] + 16, k[1] - 14, 26, 20, '#fff'); }); } E(w * .2, top + 40, w * .4, 90, '#a9d9a2'); E(w * .8, top + 40, w * .4, 80, '#7fc184');
      c.fillStyle = G('#c58a56', '#7d4b2e', top, h); c.fillRect(0, top, w, h); for (let i = 0; i < (icon ? 26 : 60); i++) { const a = Math.sin(i * 91.7) * 9999 % 1, b = Math.sin(i * 37.3) * 7777 % 1; E(Math.abs(a) * w, top + 40 + Math.abs(b) * (h - top), 7, 5, i % 2 ? '#dba97a' : '#8a5631'); }
      const P = icon ? [70, 90, 60, 200, 60, 250, 90, 330, 130, 430, 300, 470, 540, 440] : [560, 130, 560, 230, 610, 250, 700, 270, 820, 300, 960, 330, 880, 440, 850, 480, 740, 500, 470, 540], tw = icon ? 104 : 92; line(P, '#e0ae76', tw + 12); line(P, '#4a2c1e', tw); c.save(); c.translate(0, tw * .17); line(P, '#3fa4ea', tw * .56); c.translate(0, -tw * .17); line(P, '#6cc8fb', tw * .3); c.restore(); c.save(); c.translate(0, -tw * .02); c.globalAlpha = .9; line(P, '#d8f6ff', tw * .1); c.restore();
      c.fillStyle = '#6cb848'; c.beginPath(); c.moveTo(0, top - 14); c.lineTo(w, top - 14); for (let x = w; x >= 0; x -= 14) c.lineTo(x, top + 14 + Math.sin(x * .12) * 8); c.fill();
      if (icon) { E(300, 300, 190, 176, '#e0ae76'); E(300, 300, 180, 166, '#4a2c1e'); T.mole(c, 296, 300, 21, { t: 1, m: 'yay', hat: 0, fur: 0 }); T.flower(c, 96, 440, 44, 0, 1); T.flower(c, 446, 452, 40, 1, 1); T.drop(c, 458, 72, 32, '#5ac3fa'); T.drop(c, 398, 44, 19, '#8fdcff'); }
      else { E(828, 250, 108, 100, '#e0ae76'); E(828, 250, 100, 92, '#4a2c1e'); T.mole(c, 826, 258, 12.6, { t: 1, m: 'yay', hat: 0, fur: 0, fl: 1 }); T.crop(c, 1, 652, 136, 6, 1, 'joy', 1); T.crop(c, 3, 744, 138, 6, 1, 'joy', 2); T.crop(c, 4, 960, 138, 5.4, 1, 'joy', 3); T.flower(c, 640, 372, 30, 0, 1); T.flower(c, 960, 480, 32, 1, 1); T.flower(c, 600, 480, 24, 2, 1); T.drop(c, 700, 190, 17, '#8fdcff'); T.drop(c, 952, 214, 20, '#5ac3fa');
        const tx = (s, x, y, z, col, st) => { c.font = z + 'px H, L'; c.textAlign = 'left'; c.lineWidth = z * .22; c.strokeStyle = st; c.lineJoin = 'round'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; tx('졸졸', 44, 268, 128, '#d8f4ff', '#235a8c'); tx('두더지', 44, 412, 150, '#ffd24c', '#4a2c1e'); tx('땅 파서 물길 내기!', 50, 494, 46, '#fff', '#4a2c1e'); }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
