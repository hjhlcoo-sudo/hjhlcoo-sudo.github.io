// 와르르 짐꾼 곰 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/porter-bear-art.js → play/porter-bear/store/
// 실제 게임을 실제 터치로 하다가 장면이 나오면 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, run, wait } = require('./porter-bear-lib'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/porter-bear/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const go = 'const g=__t.g;if(g.st!=="go")return false;const c=__t.count(g);';
const SHOTS = [['차곡차곡 쌓고!', 12, '#3f8f5c', 'const g=__t.g;return g.st==="load"&&__t.count(g)>=4&&g.gh&&g.wt>.27&&g.bs.every(b=>b.t>.3)', {}], ['금나비를 받으면 신바람!', 13, '#c98420', go + 'return c>=5&&g.nf>0&&g.x>150&&Math.abs(g.phi)>.1&&g.s.bf.filter(b=>!b.done&&b.x-g.x<46&&b.x-g.x>18).length>1', { vs: 2 }], ['토끼가 던진 덤을 척!', 7, '#c9622e', go + 'return c>=4&&g.bs.some(b=>b.gift&&b.air>.12&&b.air<.45)', {}], ['기우뚱~ 균형 잡아 나르기', 18, '#2f7f86', go + 'return g.s.hz.some(h=>h.k==="r"&&g.x>h.x+20&&g.x<h.x+h.w-30)&&c>=5&&Math.abs(g.phi)>.13', { vs: 1 }], ['잠든 호랑이도 배달해요', 40, '#6c4470', go + 'return c>=3&&g.x>110&&g.bs.some(b=>b.k===23)&&g.s.hz.every(h=>Math.abs(h.x-g.x)>12)', { fu: 1, vs: 5, pl: 2 }]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, n, col, until, o] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; const ls = { ttg_porter_save: JSON.stringify(Object.assign({ n: 41, star: {}, tip: { drop: 9, lean: 1, grip: 1, back: 1, fly: 9, joy: 1 }, up: { wide: 2, mat: 3, leg: 2, arm: 2, grip: 1 } }, o)) }, p = await open('porter-bear', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls }); let r;
    for (let z = 0; z < 8; z++) { await E(p, n => __t.start(n), n); await wait(p, 400); await p.tap('#sb [data-a="res"]'); r = await run(p, 120000, { greed: 1, f: 1, until: `(()=>{const r=(()=>{${until}})();if(r)__t.hold=true;return r})()` }); if (r === 2) break; await wait(p, 700); }
    await wait(p, 80); const im = (await p.screenshot()).toString('base64'), errs = p.errs; await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:54px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, r, errs);
  }
  if (!only || only.includes('i')) {
    const p = await open('porter-bear', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '와르르짐꾼곰'); await document.fonts.load('60px L', '!'); const T = __t, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const E = (x, y, a, b, f) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = f; c.fill(); }, q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, icon ? '#4fb4d8' : '#7fcbe8'); q.addColorStop(1, '#fdf0c4'); c.fillStyle = q; c.fillRect(0, 0, w, h);
      if (!icon) { E(930, 90, 66, 66, 'rgba(255,250,214,.55)'); E(930, 90, 46, 46, '#fff6cc'); [[470, 96, 1], [120, 440, 0], [620, 60, .8]].forEach(k => { if (k[2]) { E(k[0], k[1], 54 * k[2], 16 * k[2], '#fff'); E(k[0] - 16, k[1] - 13, 24 * k[2], 20 * k[2], '#fff'); E(k[0] + 16, k[1] - 16, 28 * k[2], 24 * k[2], '#fff'); } }); }
      E(w * .2, h * 1.12, w * .5, h * .38, '#a3d2a8'); E(w * .85, h * 1.14, w * .5, h * .42, '#86c490'); if (!icon) { T.house(c, 560, 440, 1.7, '#d8a85c', '#f6e8c8'); T.house(c, 960, 430, 1.9, '#b87a48', '#fbeccc'); } E(w * .5, h * 1.42, w * .9, h * .52, '#6db35c');
      const z = icon ? 9.4 : 7.6, x = icon ? 256 : 768, y = icon ? 262 : 320, a = icon ? -.07 : .07; E(x, y + 32.6 * z, 13 * z, 2 * z, 'rgba(50,40,30,.2)'); T.bear(c, x, y, z, { m: icon ? 'happy' : 'wow', a, fu: 0, vs: 0, st: .12, mv: icon ? 0 : 1 }); c.save(); c.translate(x, y); c.rotate(a); T.plate(c, icon ? 41 : 46, z, 0);
      (icon ? [[0, -10, -10.6], [5, 7, -13], [2, -10, -20.2]] : [[0, -12, -10.6], [5, 4, -13, 0], [3, 15, -10.8], [2, -12, -20], [4, 5, -24, .06], [12, 5, -31.6, .1]]).forEach(k => T.good(c, k[0], k[1] * z, k[2] * z, k[3] || 0, z, 0)); c.restore();
      if (!icon) { T.good(c, 10, 948, 200, .5, 7, 0); T.good(c, 1, 560, 196, -.5, 6.4, 0); const tx = (s, x, y, z, col, st) => { c.font = z + 'px H, L'; c.textAlign = 'left'; c.lineWidth = z * .26; c.strokeStyle = '#4a3c30'; c.lineJoin = 'round'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; c.save(); c.translate(40, 170); c.rotate(-.04); tx('와르르', 0, 0, 112, '#fff'); c.restore(); tx('짐꾼 곰', 42, 306, 134, '#ffd460'); tx('쌓고, 기우뚱, 나르고!', 48, 386, 40, '#fff'); }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
