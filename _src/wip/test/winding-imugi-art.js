// 구불구불 이무기 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/winding-imugi-art.js → play/winding-imugi/store/
// 실제 게임을 실제 터치로 하다가 장면이 나오면 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, wait, run, trace, pull, botImugi } = require('./winding-imugi-lib'), { C } = require('../tune-imugi'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/winding-imugi/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const info = (g, b) => ({ pw: C.walk(g, b).pw, ins: C.inside(g, b), mon: b.filter(i => g.B[i].k === 5).length, gem: b.filter(i => g.B[i].k === 1 || g.B[i].k === 2).length, big: b.some(i => g.B[i].k === 2) });
// 다섯째는 다음 한 수에 이기도록 남은 목표를 코드로 줄이고, 이겨서 하늘로 오르는 순간을 찍는다
// 글, 판, 띠 색, 저장값, 장면 고르기(g, 길, 정보), 떼고 나서 기다릴 때(ms, 0이면 잇는 중)
const SHOTS = [['같은 것끼리 쭉 이어 냠냠!', 4, '#0f7f86', {}, (g, b, q) => q.pw >= 9 && q.pw < 15 && q.ins.length === 0 && q.mon >= 1, 0], ['힘을 모아 요괴를 덥석!', 18, '#2c7a4b', { sk: 1 }, (g, b, q) => q.mon >= 2 && q.pw >= 9 && q.pw < 17, 620], ['빙 두르면 똬리로 꿀꺽!', 24, '#3c5cb0', { sk: 3 }, (g, b, q) => q.ins.length >= 4 && q.ins.length < 12, 0], ['열 번째마다 커다란 두목!', 10, '#a8372c', { sk: 2, n: 22 }, (g, b, q) => g.B.filter(o => o && o.b).length >= 4 && b.some(i => g.B[i].b), 0], ['천 년 수행 끝에 용이 되자', 36, '#8a3f86', { n: 41, sk: 0 }, (g, b, q) => q.pw >= 11 && q.mon >= 2 && !q.ins.length && b[b.length - 1] >= 35 && g.B[b[b.length - 1]].k === 0 && g.B[b[b.length - 2]].k === 0, -1]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, n, col, o, want, after] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; const p = await open('winding-imugi', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: { ttg_imugi_save: JSON.stringify(Object.assign({ n: n + 1, tip: { go: 1, pearl: 1, rage: 1 }, up: {}, bgm: 0 }, o)) } }); let hit = 0;
    for (let z = 0; z < 25 && !hit; z++) { await E(p, n => __t.start(n), n); await wait(p, 600); await p.tap('#sb [data-a="res"]'); for (let k = 0; k < 9 && !hit; k++) { let g = await pull(p); for (let w = 0; w < 80 && g.ph !== 'idle' && !g.paused; w++) { await wait(p, 60); g = await pull(p); } if (g.paused) break; let b = null; for (let y = 0; y < 14 && !hit; y++) { b = botImugi(g, .5); const q = info(g, b); if (k > 0 && want(g, b, q) && !b.slice(1).some((v, j) => Math.abs(v % 7 - b[j] % 7) > 1)) hit = 1; } await trace(p, b, { hold: hit }); await wait(p, 60); } }
    if (after < 0) { await E(p, () => { __t.g.left = [2]; }); await p.up(); await p.waitForFunction(() => { if (__t.ph === 'end' && __t.fin.t > .98) return __t.hold = true; }, null, { polling: 'raf' }); } else if (after) { await p.up(); await wait(p, after); await E(p, () => { __t.hold = true; }); } await wait(p, 120); const im = (await p.screenshot()).toString('base64'), errs = p.errs; await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:56px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, hit, errs);
  }
  if (!only || only.includes('i')) {
    const p = await open('winding-imugi', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '구불이무기한붓에어먹고천년뒤용이되기'); const t = __t, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round'; t.T = .4;
      const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#17a08f'); q.addColorStop(.55, '#0c5a76'); q.addColorStop(1, '#0a2450'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(200,255,240,.09)'; c.beginPath(); const a = i * w / 6; c.moveTo(a, 0); c.lineTo(a + 50, 0); c.lineTo(a - 90, h); c.lineTo(a - 200, h); c.fill(); }
      const R = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })(); for (let i = 0; i < 26; i++) { c.strokeStyle = 'rgba(210,255,250,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(R() * w, R() * h, 3 + R() * 9, 0, 7); c.stroke(); }
      const at = (x, y, s, a, f) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); f(c); c.restore(); }, orb = (k, x, y, s, a) => at(x, y, s, a, c => t.ORB[k](c, t.OC[k])), curve = (f, n) => { const P = []; for (let i = 0; i <= n; i++) P.push(...f(i / n)); return P; };
      if (icon) {
        const P = curve(u => [256 + Math.cos(u * 6.6 + 2.2) * (212 - 50 * u), 330 + Math.sin(u * 6.6 + 2.2) * (122 - 30 * u) - 90 * u * u], 70); orb(0, 76, 92, 2, -.2); orb(1, 440, 84, 2, .2); t.body(c, P, 47, 0, 5); at(256, 236, 6.1, 0, c => t.head(c, 0, 5, 3, 0, 0)); at(256, 440, 2.5, .1, c => t.pearl(c, 1)); orb(3, 82, 446, 1.7, -.2); orb(4, 434, 446, 1.7, .2);
      } else {
        const P = curve(u => [1040 - 560 * u + 340 * Math.pow(u, 5), 500 - 300 * u + Math.sin(u * 12.2 + .4) * 112 * (1 - u * .35)], 110), n = P.length; [[0, 560, 480, 1.9, .2], [1, 965, 90, 1.9, -.1], [3, 610, 84, 1.7, .2], [4, 975, 330, 1.8, 0], [2, 700, 505, 1.7, .3]].forEach(a => orb(...a)); t.body(c, P, 40, 0, 5); at(P[n - 2], P[n - 1], 4.6, 0, c => t.head(c, 0, 5, 0, -.6, .2)); at(968, 214, 2.2, 0, c => t.pearl(c, 1)); at(566, 372, 2, -.1, c => t.MON[0](c, 2)); at(880, 520, 1.9, .1, c => t.MON[1](c, 2));
        const tx = (s, x, y, z, col, e) => { c.font = z + 'px H, L'; c.textAlign = 'left'; c.lineWidth = z * .24; c.strokeStyle = e; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; at(48, 170, 1, -.05, () => tx('구불구불', 0, 0, 92, '#fff', '#0a4a50')); tx('이무기', 42, 312, 158, '#ffd35c', '#8a2614'); tx('한붓에 이어 먹고, 용이 되기', 48, 386, 36, '#fff', '#0a3a50');
      }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})().catch(e => { console.log(e); process.exit(1); });
