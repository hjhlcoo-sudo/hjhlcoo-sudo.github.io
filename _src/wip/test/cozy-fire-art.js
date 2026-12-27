// 옹기종기 모닥불 등록용 그림: FONT=<black-han-sans korean-400-normal.woff2> node _src/wip/test/cozy-fire-art.js → play/cozy-fire/store/
// 실제 게임을 봇이 실제 터치로 하다가 장면이 나오면 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { go } = require('./cozy-fire-lib'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/cozy-fire/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const base = 'const g=Q.g;if(!g||g.st!=="go"||Q.paused||g.worst>.2)return false;const n=g.b.length,num=Q.fx.filter(f=>f.k==="n").length,h=Q.fx.some(f=>f.k==="h"&&f.t>.2&&f.t<.5);';
// 제목, 밤, 띠 색, 찍을 때, 저장값, 겨누는 모습으로 찍기
const SHOTS = [
  ['같은 동무끼리 꼭 붙여요', 13, '#c8542a', base + 'return n>10&&g.heat>.4&&g.b.some(b=>b.k===6)&&g.b.some(b=>b.k===4)&&g.b.filter(b=>b.k===g.cur).length>0&&g.cur>1', {}, 1],
  ['붙을수록 불이 활활!', 5, '#d0801e', base + 'return h&&g.com>1&&g.heat>.6&&n>5&&g.b.some(b=>b.k>2)', { sk: 0 }],
  ['꽁꽁 언 동무를 녹여 주세요', 22, '#3a78b0', base + 'return h&&n>9&&g.b.filter(b=>b.ice&&b.lit).length>3', { sk: 2 }],
  ['겨울 대장 동장군이 나타났다', 40, '#4a4596', base + 'return n>10&&g.heat>.35&&Q.fx.some(f=>f.k==="e"&&f.t>.15&&f.t<.3)', { sk: 4 }],
  ['반달곰까지 옹기종기', 37, '#7a4a9a', base + 'return n>10&&g.heat>.45&&num<2&&g.b.some(b=>b.k===7)&&g.b.some(b=>b.k>4&&b.k!==7)', { sk: 3 }]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, n, col, until, o, aim] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; let im;
    for (let z = 0; z < 6 && !im; z++) { const p = await go({ width: 400, height: 711 }, { dpr: 1.8, save: { n, up: { log: 5, bel: 5, hat: 5, more: 5 }, ...o } }); await p.a('nx'); await p.a('res'); await p.evaluate(([u, aim]) => { const f = new Function(u); (function w() { let ok = 0; try { ok = f(); } catch (e) {} if (ok) { window.__hit = 1; if (!aim) window.requestAnimationFrame = () => 0; } else setTimeout(w, 0); })(); }, [until, aim]); let fin = 0; const run = p.fight(100, async () => !!fin || await p.evaluate(() => !!window.__hit)).catch(() => {}); await Promise.race([run, p.waitForFunction(() => window.__hit, null, { polling: 60, timeout: 100000 }).catch(() => {})]); fin = 1; if (aim) await run; if (await p.evaluate(() => window.__hit)) { if (aim) { await p.waitForTimeout(500); await p.aimAt(await p.evaluate(() => { const g = Q.g, b = g.b.filter(b => b.k === g.cur && !b.ice).sort((a, b) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y))[0]; return b ? Math.atan2(b.y, b.x) : 1; }), false); await p.waitForTimeout(700); } await p.waitForTimeout(150); if (!aim || await p.evaluate(() => Q.g.st === 'go' && Q.g.worst < .3)) im = (await p.screenshot()).toString('base64'); } if (p.errs.length) console.log(p.errs); await p.b.close(); }
    if (!im) { console.log(i + 1, '못 찍음'); continue; }
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}body{background:${col}}h1{height:120px;color:#fff;font-size:54px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:642px;height:1141px;margin:0 auto;border-radius:26px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, '찍음');
  }
  if (!only || only.includes('i')) {
    const p = await go({ width: 1024, height: 578 }, {}); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '옹기종기모닥불꼭붙어앉으면더따뜻해'); await document.fonts.load('60px L', '!'); const A = Q, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'), th = A.TH[0]; o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const hz = h * (icon ? .36 : .45), X = icon ? 256 : 716, Y = icon ? 330 : 372, R = icon ? 250 : 292; A.scenery(c, 0, w, hz, icon ? 1.9 : 2.1); c.fillStyle = th.sn; c.fillRect(0, hz, w, h); let q = c.createRadialGradient(X, Y, R * .7, X, Y, R * 1.5); q.addColorStop(0, 'rgba(255,190,110,.75)'); q.addColorStop(1, 'rgba(60,60,130,.5)'); c.fillStyle = q; c.fillRect(0, hz, w, h);
      c.save(); c.translate(X, Y); c.scale(1, .72); A.el(c, 0, 0, R + 14, R + 14, '#fff'); q = c.createRadialGradient(0, 0, 20, 0, 0, R); q.addColorStop(0, '#ffe3a0'); q.addColorStop(.45, '#eab26c'); q.addColorStop(1, th.so2); A.el(c, 0, 0, R, R, q); c.restore();
      const an = (k, x, y, r, m) => { A.el(c, x, y + r * .9, r * .85, r * .24, 'rgba(50,20,40,.25)'); c.save(); c.translate(x, y); A.AN2(c, k, r, m); c.restore(); }, fire = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); A.flame(c, 1.3, 1.25, A.SK[0][4]); c.restore(); };
      if (icon) { an(8, 118, 236, 84, 1); an(5, 392, 240, 86, 1); fire(256, 344, 4.1); an(3, 116, 402, 62, 1); an(4, 398, 404, 70, 0); an(0, 256, 440, 46, 0); }
      else { an(9, 560, 262, 88, 1); an(8, 880, 266, 84, 1); an(6, 722, 214, 62, 1); fire(718, 384, 3.7); an(5, 520, 420, 68, 1); an(4, 914, 424, 66, 0); an(3, 624, 496, 48, 1); an(2, 812, 502, 44, 0); an(0, 722, 520, 32, 0);
        const tx = (s, x, y, z, col, e) => { c.font = z + 'px H, L'; c.textAlign = 'left'; c.lineWidth = z * .26; c.strokeStyle = e; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; c.save(); c.translate(48, 190); c.rotate(-.04); tx('옹기종기', 0, 0, 104, '#fff3d0', '#2c2036'); c.restore(); tx('모닥불', 48, 334, 144, '#ffb03a', '#2c2036'); tx('꼭 붙어 앉으면 더 따뜻해!', 50, 414, 37, '#fff', '#5a3a6a'); }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
