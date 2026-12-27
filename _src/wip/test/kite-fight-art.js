// 팽팽 연싸움 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/kite-fight-art.js → play/kite-fight/store/
// 실제 게임을 실제 터치로 하다가 장면이 나오면 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, run, wait } = require('./kite-fight-lib'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/kite-fight/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const near = 'const g=__t.g;if(g.st!=="go"||g.hurt>0||g.y<130||g.x<60||g.x>340)return false;const on=g.en.filter(e=>e.on&&!e.dead&&e.y>110);const cl=g.en.every(e=>e.B||Math.hypot(e.x-g.x,e.y-g.y)>58);';
const SHOTS = [['줄을 엇걸고 쓱싹쓱싹!', 7, '#c8371f', near + 'return cl&&on.length>=2&&g.saw&&g.heat>.1&&g.heat<.6&&g.en.length>3&&g.t>4', {}], ['여러 줄을 한 번에 싹둑!', 15, '#23558f', near + 'return cl&&g.combo>=2&&g.comboT>1.25&&g.en.length>1', { my: 1, tl: 2 }], ['벼락을 부르는 왕연 등장!', 32, '#a8462f', near + 'return g.boss&&g.boss.k===11&&on.length>=1&&g.saw&&g.boss.n<=4&&Math.hypot(g.boss.x-g.x,g.boss.y-g.y)>95&&g.y>170&&g.boss.x>90&&g.boss.x<310', { my: 5, tl: 4 }], ['신바람 나면 불꽃 연줄!', 22, '#3a5a86', near + 'return cl&&g.fever>2.5&&g.fever<4.2&&on.length>=1&&g.en.length>2', { my: 4, tl: 3 }], ['대보름 달밤까지 훨훨', 38, '#3b3a78', near + 'return cl&&on.length>=2&&g.saw&&g.heat<.5&&g.en.length>3&&!(g.x>240&&g.y<230)', { my: 6, tl: 6 }]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, n, col, until, o] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; const p = await open('kite-fight', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: { ttg_kite_save: JSON.stringify(Object.assign({ n: 41, star: {}, tip: 1, up: { hp: 4, pow: 1, cool: 4, spd: 4, fev: 4 } }, o)) } }); let r;
    for (let z = 0; z < 8; z++) { await E(p, n => __t.start(n), n); await wait(p, 500); await p.tap('#sb [data-a="res"]'); r = await run(p, 90000, { keep: 1, sk: .8, until: `(()=>{const r=(()=>{${until}})();if(r)__t.hold=true;return r})()` }); if (r === 2) break; await wait(p, 700); }
    await wait(p, 120); const im = (await p.screenshot()).toString('base64'), errs = p.errs; await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:56px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, r, errs);
  }
  if (!only || only.includes('i')) {
    const p = await open('kite-fight', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '팽팽연싸움줄을엇걸고쓱싹둑'); await document.fonts.load('60px L', '!'); const T = __t, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#4fb4ea'); q.addColorStop(1, '#fdf1d2'); c.fillStyle = q; c.fillRect(0, 0, w, h);
      const at = (x, y, s, a, f) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); f(c); c.restore(); }, cloud = (x, y, s) => at(x, y, s, 0, c => T.pa(c, 'M-50 8Q-62 -6 -32 -8Q-25 -26 -5 -20Q10 -34 25 -16Q55 -18 50 8Z', 'rgba(255,255,255,.85)'));
      const line = (a, b, x, y, mx, my, col, z) => { const d = 'M' + a + ' ' + b + 'Q' + mx + ' ' + my + ' ' + x + ' ' + y; T.pa(c, d, 0, '#2a2744', z * 1.9); T.pa(c, d, 0, col, z); }, star = (x, y, r) => { c.save(); c.translate(x, y); c.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, R = i % 2 ? r * .42 : r; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } c.closePath(); c.fillStyle = '#ffe14f'; c.strokeStyle = '#2a2744'; c.lineWidth = r * .09; c.fill(); c.stroke(); T.el(c, 0, 0, r * .3, r * .3, '#fff'); c.restore(); };
      const tail = (x, y, n, dx, dy, col, z) => { for (const k of [1, 0]) for (let i = 0; i < n; i++) { const f = u => [x + dx * u, y + dy * u + Math.sin(u * 1.1) * z * 1.6], a = f(i), b = f(i + 1); T.pa(c, 'M' + a + 'L' + b, 0, k ? '#2a2744' : col[i % col.length], k ? z * 1.6 : z); } };
      if (icon) {
        cloud(90, 120, 1); cloud(440, 300, .9); T.pa(c, 'M0 430Q256 372 512 440V512H0Z', '#8fc067', '#5c8d46', 5);
        line(196, 400, 356, 150, 300, 300, '#fff', 8); line(470, 420, 120, 190, 280, 320, '#e08a60', 6.5); tail(368, 210, 7, 15, 15, ['#d8432f', '#f3bd3a'], 12); at(116, 160, 2.7, -.3, c => T.ART[1](c, 2)); at(350, 118, 3.5, .2, c => T.MINE[0](c)); star(268, 288, 54); at(196, 400, 2.5, 0, c => { T.fox(c, .9, -.9, 1, 0); T.reel(c, 0, 0); });
      } else {
        cloud(120, 470, 1.2); cloud(560, 80, 1.1); cloud(940, 330, 1); T.pa(c, 'M0 520Q200 430 420 470Q560 430 760 440Q900 400 1024 440V578H0Z', '#b9d9d6'); T.pa(c, 'M0 540Q600 440 1024 510V578H0Z', '#8fc067', '#5c8d46', 5);
        line(700, 470, 868, 130, 830, 330, '#fff', 8); line(972, 462, 590, 190, 790, 380, '#e08a60', 6.5); line(890, 460, 960, 250, 950, 380, '#e08a60', 6); at(972, 470, 2, 0, c => T.weasel(c, 1, -1, 0, 0)); at(890, 468, 2, 0, c => T.weasel(c, 1, -1, 0, 0)); T.pa(c, 'M600 578Q800 528 1024 546V578Z', '#8fc067');
        tail(880, 200, 7, 16, 9, ['#d8432f', '#f3bd3a'], 11); at(590, 186, 2.3, -.3, c => T.ART[1](c, 2)); at(960, 268, 1.7, .2, c => T.ART[0](c, 1)); at(862, 116, 3, .2, c => T.MINE[0](c)); star(800, 345, 52); at(700, 470, 2.2, 0, c => { T.fox(c, .9, -.9, 1, 0); T.reel(c, 0, 0); });
        const tx = (s, x, y, z, col, e) => { c.font = z + 'px H, L'; c.textAlign = 'left'; c.lineWidth = z * .26; c.strokeStyle = e; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; c.save(); c.translate(48, 180); c.rotate(-.05); tx('팽팽', 0, 0, 140, '#ffd84a', '#a8321e'); c.restore(); tx('연싸움', 44, 334, 136, '#fff', '#24386a'); tx('줄을 엇걸고 쓱싹쓱싹, 싹둑!', 48, 408, 38, '#fff', '#24386a');
      }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
