// 영차 누렁소 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/plow-ox-art.js → play/plow-ox/store/
// 실제 게임을 봇이 실제 터치로 하다가(목숨만 넉넉히) 장면이 나오면 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { go } = require('./plow-ox-lib'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/plow-ox/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const base = 'const g=Q.g;if(!g||g.st!=="go"||Q.paused||g.diz>0||g.inv>0||g.burn>=0)return false;g.life=g.lifeM=3;const got=Q.fx.some(f=>f.k==="g"&&f.t>.15&&f.t<.4),calm=Q.fx.filter(f=>f.k==="n").length;';
const SHOTS = [
  ['빙 두르면 모두 내 밭!', 3, '#4a8a30', base + 'return g.pct>.24&&g.pct<.5&&g.tl.length>48&&calm===0', {}],
  ['들짐승을 둘러싸면 우리에 쏙', 9, '#c8602a', base + 'return got&&g.pct>.25&&g.pct<.52', {}],
  ['이웃집 검정소와 밭 겨루기', 20, '#5a4a9a', base + 'return g.pct>.16&&g.rp>.09&&g.tl.length>18&&g.rv.tl.length>4', { sk: 1 }],
  ['두목을 좁은 구석으로 몰아요', 16, '#2f7a5a', base + 'const b=g.boss;return b&&g.pct>.27&&g.tl.length>22&&(g.sh.length>2||b.mode===1)&&Math.hypot(b.x-g.x,b.y-g.y)>70', { sk: 4 }],
  ['달밤 메밀밭까지 다섯 고을', 34, '#3d3478', base + 'return g.pct>.3&&g.tl.length>40&&calm===0', { sk: 7 }]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, n, col, until, o] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; let im;
    for (let z = 0; z < 5 && !im; z++) { const p = await go({ width: 400, height: 640 }, { dpr: 1.8, save: { n, up: { spd: 3 }, ...o } }); await p.a('nx'); await p.a('res'); await p.evaluate(u => { const f = new Function(u); (function w() { let ok = 0; try { ok = f(); } catch (e) {} if (ok) { window.__hit = 1; window.requestAnimationFrame = () => 0; } else setTimeout(w, 0); })(); }, until); await p.fight(120, async () => await p.evaluate(() => !!window.__hit), .9).catch(() => {}); if (await p.evaluate(() => window.__hit)) { await p.waitForTimeout(150); im = (await p.screenshot()).toString('base64'); } if (p.errs.length) console.log(p.errs); await p.b.close(); }
    if (!im) { console.log(i + 1, '못 찍음'); continue; }
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:54px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, '찍음');
  }
  if (!only || only.includes('i')) {
    const p = await go({ width: 1024, height: 578 }, {}); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '영차누렁소빙두르면모두내밭'); await document.fonts.load('60px L', '!'); const A = Q, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'), th = A.TH[0]; o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const at = (x, y, s, f, sx) => { c.save(); c.translate(x, y); c.scale(s * (sx || 1), s); f(c); c.restore(); }, q = c.createLinearGradient(0, 0, 0, h * .5); q.addColorStop(0, '#6fc8f0'); q.addColorStop(1, '#e8f8d8'); c.fillStyle = q; c.fillRect(0, 0, w, h);
      const hz = h * (icon ? .4 : .5); A.pa(c, `M0 ${hz - 20}Q${w * .2} ${hz - 110} ${w * .42} ${hz - 24}Q${w * .65} ${hz - 130} ${w} ${hz - 30}V${hz + 20}H0Z`, th.hill[0]); c.fillStyle = th.so; c.fillRect(0, hz, w, h); for (let i = 0; i < 8; i++) A.pa(c, `M0 ${hz + 16 + i * i * 4 + i * 14}H${w}`, 0, th.so2, 4);
      const L = icon ? [[-20, 215], [230, 205], [300, 350], [200, 540], [-20, 540]] : [[-20, 300], [420, 292], [560, 420], [470, 600], [-20, 600]], P = `M${L[0]}Q${L[1][0] * .6} ${L[1][1] - 14} ${L[1]}Q${L[2][0] + 20} ${L[2][1] - 60} ${L[2]}Q${L[2][0]} ${L[2][1] + 90} ${L[3]}L${L[4]}Z`; c.save(); c.translate(0, 14); A.pa(c, P, th.bk2, A.INK, 8); c.restore(); A.pa(c, P, th.la); c.save(); c.clip(new Path2D(P)); const s = icon ? 3.1 : 2.8; for (let j = 0; j < 12; j++) for (let i = 0; i < 26; i++) { const x = 10 + i * s * 13 + j % 2 * 18, y = L[0][1] + 44 + j * s * 12; if (x < L[1][0] + (y - L[1][1]) * .5 + 10) at(x, y, s, k => A.CR[0](k, (i * 5 + j) % 3)); } A.pa(c, P, 0, th.bk, 26); c.restore(); A.pa(c, P, 0, A.INK, 6);
      if (icon) { at(226, 470, 6.9, k => A.ox(k, { w: 0, t: 1, m: 3, k: 0, kid: 0, plow: 0 })); }
      else { const T = 'M556 440Q700 330 880 350Q990 380 940 470Q900 520 800 520'; A.pa(c, T, 0, '#4a2d1a', 42); A.pa(c, T, 0, '#8a5a34', 27); c.setLineDash([4, 26]); A.pa(c, T, 0, '#ffe14f', 9); c.setLineDash([]); at(888, 462, 2.5, k => A.ART[0](k, 0, 0), -1); at(960, 300, 2.5, k => A.ART[6](k, 0, 0), -1); at(720, 540, 5, k => A.ox(k, { w: .6, t: 1.03, m: 3, k: 0, kid: 1, plow: 0 }), -1);
        const tx = (s, x, y, z, col, e) => { c.font = z + 'px H, L'; c.textAlign = 'left'; c.lineWidth = z * .26; c.strokeStyle = e; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; c.save(); c.translate(44, 128); c.rotate(-.05); tx('영차', 0, 0, 108, '#ffe14f', '#b8501a'); c.restore(); tx('누렁소', 250, 150, 146, '#fff', '#3f7a28'); tx('빙 두르면 모두 내 밭!', 48, 240, 46, '#fff', '#5a3a1c'); }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
