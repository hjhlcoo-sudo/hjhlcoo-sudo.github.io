// 팔팔 팥죽할멈 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/porridge-granny-art.js → play/porridge-granny/store/
// 실제 게임을 실제 터치로 하다가 장면이 나오면 찍는다(동무와 살림은 미리 넣어 둠). N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { go } = require('./porridge-granny-lib'), { open } = require('./store-lib'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/porridge-granny/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const vis = 'const g=Q.g;if(!g||g.st!=="go"||Q.paused)return false;const vis=g.en.filter(e=>!e.dead&&Math.abs(e.x-g.x)<170&&Math.abs(e.y-g.y)<250);';
const SHOTS = [
  ['멈추면 보글보글, 넘치면 펑!', 4, '#a82c38', [[[0, 4], [2, 3], [5, 3]], [[0, 2], [3, 1]]], 26, vis + 'window.__b=window.__b||0;if(g.boils>window.__b){window.__b=g.boils;window.__bt=g.t}return vis.length>9&&!g.it.some(o=>o.k==="chest")&&window.__bt&&g.t-window.__bt>.1&&g.t-window.__bt<.22', {}],
  ['동무들이 저절로 막아 줘요', 12, '#3a6490', [[[2, 5, 1], [0, 5, 1], [8, 4], [3, 3], [7, 3]], [[0, 3], [3, 3], [1, 2]]], 34, vis + 'return vis.length>13&&g.sh.length>6&&g.tele.length===0&&g.boss===null', { cl: 1 }],
  ['두꺼비 대왕이 폴짝! 얼른 비켜요', 10, '#2f7a4a', [[[0, 5], [4, 4], [9, 4], [7, 4], [1, 3]], [[0, 3], [3, 2], [1, 2]]], 81, vis + 'const b=g.boss;return b&&b.k===12&&Math.abs(b.x-g.x)<130&&Math.abs(b.y-g.y)<170&&Math.hypot(b.x-g.x,b.y-g.y)>75&&(g.es.length>3||g.tele.some(t=>t.c&&t.t<.7))&&vis.length>4&&b.hp<b.hpM*.95', { cl: 3 }],
  ['호랑이가 어흥! 우두머리 대결', 25, '#b0501e', [[[0, 5, 1], [9, 5, 1], [2, 4], [1, 4], [8, 3]], [[0, 4], [1, 3], [3, 2]]], 114, vis + 'const b=g.boss;return b&&b.k===15&&Math.abs(b.x-g.x)<120&&Math.abs(b.y-g.y)<190&&Math.hypot(b.x-g.x,b.y-g.y)>80&&g.tele.length>0&&g.tele[0].t<g.tele[0].T*.55&&b.hp<b.hpM*.9', { cl: 6 }],
  ['신통한 동무로 우르르 싹쓸이', 18, '#4a3a86', [[[6, 5, 1], [9, 5, 1], [7, 5, 1], [2, 5, 1], [3, 5, 1]], [[0, 3], [3, 4], [5, 2]]], 50, vis + 'return vis.length>14&&g.sh.length>5&&g.patch.length>5&&!g.boss&&g.by.x!==1', { cl: 7 }]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, n, col, B, at, until, o] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; let im, r = 0;
    for (let z = 0; z < 4 && !r; z++) { const p = await go({ width: 400, height: 640 }, { dpr: 1.8, save: { n, star: {}, ...o } }); await p.a('nx'); await p.a('res'); await p.waitForTimeout(200); while (await p.has('.pk')) { await p.evaluate(() => { Q.g.pend = 1; }); await p.locator('.pk').first().tap().catch(() => {}); await p.waitForTimeout(350); }
      await p.evaluate(at => { const g = Q.g; g.fr = []; g.ps = []; g.t = at; g.lv = 9; g.need = 40; g.hpM0 += 200; g.kill = at * 4; }, at); await p.build(...B);
      { await p.evaluate(u => { const f = new Function(u), t0 = performance.now(); (function w() { let ok = 0; try { ok = f(); } catch (e) {} if (ok && performance.now() - t0 > 5000) { window.__hit = 1; const raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; } else setTimeout(w, 0); })(); }, 'Q;' + until); await p.fight(70, async () => await p.evaluate(() => window.__hit)).catch(() => {}); if (await p.evaluate(() => window.__hit)) { r = 1; await p.waitForTimeout(150); im = (await p.screenshot()).toString('base64'); } } if (p.errs.length) console.log(p.errs); await p.b.close(); }
    if (!im) { console.log(i + 1, '못 찍음'); continue; }
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:54px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, '찍음');
  }
  if (!only || only.includes('i')) {
    const p = await open('porridge-granny', { width: 1024, height: 578 }, { hook: ';window.T={pa,el,rr,ART,FA,granny,pot,INK};' }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '팔팥죽할멈추면보글동무들과막아내는한솥'); await document.fonts.load('60px L', '!'); const A = T, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const at = (x, y, s, f, sx) => { c.save(); c.translate(x, y); c.scale(s * (sx || 1), s); f(c); c.restore(); }, q = c.createRadialGradient(w * (icon ? .5 : .68), h * .6, 30, w * (icon ? .5 : .68), h * .6, w * .75); q.addColorStop(0, '#ffb870'); q.addColorStop(.5, '#c4506a'); q.addColorStop(1, '#4a2a5e'); c.fillStyle = q; c.fillRect(0, 0, w, h);
      const steam = (x, y, s) => { [[0, 0, 26], [18, -34, 20], [-10, -62, 15], [12, -88, 10]].forEach(z => { c.globalAlpha = .5; A.el(c, x + z[0] * s, y + z[1] * s, z[2] * s, z[2] * s, '#fff'); }); c.globalAlpha = 1; };
      if (icon) { A.pa(c, 'M0 372Q256 316 512 372V512H0Z', '#d9bd6a', A.INK, 7); at(396, 392, 3, c => A.ART[15](c, 1, 0), -1); at(66, 396, 3, c => A.ART[2](c, 1, 0)); steam(290, 300, 1.2); at(196, 440, 5.9, c => A.granny(c, { w: 0, t: 1.1, still: 1, m: 3, cl: 0, pot: 1 })); at(96, 456, 3.1, c => A.FA[0](c, 3, 0)); at(436, 456, 3, c => A.FA[2](c, 3, 0)); }
      else { A.pa(c, 'M0 470Q300 400 620 430Q840 400 1024 440V578H0Z', '#d9bd6a', A.INK, 6); at(930, 452, 3, c => A.ART[15](c, 1, 0), -1); at(560, 452, 2.1, c => A.ART[2](c, 1, 0)); at(330, 516, 2.5, c => A.ART[1](c, 1, 1)); at(180, 530, 2.6, c => A.ART[0](c, 1, 1)); at(66, 500, 2.4, c => A.ART[7](c, 1, 1)); steam(778, 330, 1.2); at(700, 500, 5.2, c => A.granny(c, { w: 0, t: 1.1, still: 1, m: 3, cl: 0, pot: 1 })); [[0, 640], [3, 500], [9, 420], [2, 876], [8, 950]].forEach(z => at(z[1], 540 - (z[0] % 2) * 10, 2.1, c => A.FA[z[0]](c, 3, 0)));
        const tx = (s, x, y, z, col, e) => { c.font = z + 'px H, L'; c.textAlign = 'left'; c.lineWidth = z * .26; c.strokeStyle = e; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; c.save(); c.translate(48, 158); c.rotate(-.05); tx('팔팔', 0, 0, 124, '#ffd84a', '#a8321e'); c.restore(); tx('팥죽할멈', 42, 304, 128, '#fff', '#6b1f2c'); tx('동무들과 막아 내는 한 솥!', 46, 378, 40, '#fff', '#6b1f2c'); }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
