// 바가지 쓴 서생원 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/gourd-mouse-art.js → play/gourd-mouse/store/
// (같은 폴더의 latin 파일도 씀) 실제 게임을 실제 터치로 하다가 장면이 나오면 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, run, wait } = require('./gourd-mouse-lib'), { FULL } = require('./gourd-mouse'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/gourd-mouse/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64');
const LT = fs.readFileSync(process.env.FONT.replace('-korean-', '-latin-')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:H;src:url(data:font/woff2;base64,${LT});unicode-range:U+0020-007E}*{margin:0}body{font-family:H,"Black Han Sans"}`;
const mid = 'g.p.y>25&&g.p.y<125&&g.p.st==="go"';
const SHOTS = [['멈추면 바가지, 시치미 뚝!', 7, '#5a48a8', `g.es.some(e=>e.st==="stare"&&e.t<.8&&Math.hypot(e.x-g.p.x,e.y-g.p.y)>11)&&g.p.covT>.4&&${mid}`, 0], ['고양이 목에 방울 달기!', 20, '#a8552c', `g.bells===2&&g.es[0].st==="shock"&&g.es[0].t<1.15&&g.es[0].y>25`, 0], ['눈길 피해 살금살금!', 24, '#2c5a78', `g.bag.length>=2&&g.p.on&&${mid}&&!g.es.some(e=>e.st==="chase")&&g.es.some(e=>e.sp&&Math.hypot(e.x-g.p.x,e.y-g.p.y)<34)`, 2], ['코앞에 오면, 까꿍!', 37, '#b03a48', `g.boo>0&&g.es.some(e=>e.k===0&&e.st==="shock"&&e.boo>0&&e.t<2.86&&e.t>2.5)&&!g.es.some(e=>e.st==="chase")&&${mid}`, 6], ['꼬마 쥐를 줄줄이 데려와요!', 28, '#3f7a5a', `g.bag.filter(o=>o.k==="kid").length>=3&&g.bag.every(o=>o.t>1.1)&&!(__t.cellOf(g.p.x,g.p.y) in g.gr)&&g.bag.every(o=>!(__t.cellOf(o.x,o.y+4) in g.gr))&&g.p.on&&${mid}`, 0]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < 5; i++) {
    if (only && !only.includes(i + 1)) continue; const [t, n, col, until, sk] = SHOTS[i], p = await open('gourd-mouse', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: FULL(41, { sk, up: { bag: 2, run: 3, fish: 1 } }) }); let r;
    for (let z = 0; z < 14; z++) { await E(p, n => __t.start(n), n); await wait(p, 200); await p.tap('#sb [data-a="res"]'); if (i === 4) await E(p, () => { __t.g.kn = 4; }); r = await run(p, 45000, until, [.4, .7, .7, .5, .75][i], true); if (r === 2) break; await run(p, 1); if (r === -1) await p.back(); }
    await E(p, i => { if (i !== 1) __t.notoast(); }, i); await wait(p, 40); await E(p, () => { __t.hold = true; }); await wait(p, 60); const im = (await p.screenshot()).toString('base64'), errs = p.errs; await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:54px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, r, errs);
  }
  if (!only || only.includes('i')) {
    const p = await open('gourd-mouse', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '바가지쓴서생원'); const T = __t, el = T.el, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'), INK = '#2e1f3d'; o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const floor = (y0, u, A, B) => { for (let b = 0; y0 + b * u < h; b++) for (let a = -1; a * u < w; a++) { c.fillStyle = (a + b) % 2 ? A : B; c.fillRect(a * u, y0 + b * u, u + 1, u + 1); } };
      const beam = (x, y, a, s, R) => { const q = c.createRadialGradient(x, y, 10, x, y, R); q.addColorStop(0, 'rgba(255,228,120,.85)'); q.addColorStop(1, 'rgba(255,228,120,.18)'); c.beginPath(); c.moveTo(x, y); c.arc(x, y, R, a - s, a + s); c.closePath(); c.fillStyle = q; c.fill(); };
      if (icon) {
        c.fillStyle = '#4a3a8c'; c.fillRect(0, 0, w, h); floor(0, 128, '#54439c', '#4a3a8c'); beam(470, 20, 2.35, .5, 760); el(c, 236, 468, 190, 44, 'rgba(20,12,40,.4)'); T.mouse(c, 236, 470, 148, 1.25, 0, { m: 'happy', k: 0, f: 0 }); T.drawG(c, 0, 432, 168, 74, 2.4, 0, 'huh', { c: 0 });
        c.font = '96px H'; c.textAlign = 'center'; c.lineWidth = 26; c.strokeStyle = INK; c.strokeText('?', 316, 92); c.fillStyle = '#fff'; c.fillText('?', 316, 92);
      } else {
        c.fillStyle = '#2b1d45'; c.fillRect(0, 0, w, h); floor(0, 96, '#4d6b62', '#486459'); beam(868, 250, 2.55, .42, 620);
        for (const [x, y, s] of [[700, 118, 1], [790, 96, 1], [960, 470, 1.15], [70, 560, 1]]) { el(c, x, y, 52 * s, 16, 'rgba(20,12,40,.35)'); c.beginPath(); c.moveTo(x - 28 * s, y); c.bezierCurveTo(x - 62 * s, y - 28 * s, x - 54 * s, y - 68 * s, x - 32 * s, y - 78 * s); c.lineTo(x + 32 * s, y - 78 * s); c.bezierCurveTo(x + 54 * s, y - 68 * s, x + 62 * s, y - 28 * s, x + 28 * s, y); c.closePath(); c.fillStyle = '#8a604c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); T.qd(c, [x - 47 * s, y - 46 * s, x, y - 32 * s, x + 47 * s, y - 46 * s], '#5a3b36', 6); el(c, x, y - 78 * s, 42 * s, 17 * s, '#5a3b36', INK, 6); }
        el(c, 560, 526, 150, 34, 'rgba(20,12,40,.4)'); T.mouse(c, 560, 516, 106, 1.5, 0, { cov: 1, peek: 1, px: 1.6, k: 0 }); el(c, 868, 330, 104, 28, 'rgba(20,12,40,.35)'); T.drawG(c, 0, 868, 330, 92, 2.5, 0, 'huh', { c: 0 }); T.mouse(c, 344, 540, 46, .4, 1.2, { k: 1, f: 1, m: 'happy' }); T.mouse(c, 250, 548, 40, .4, 2.4, { k: 2, f: 5, m: 'happy' }); T.food(c, 0, 716, 520, 30); T.food(c, 4, 790, 500, 30);
        const txt = (s, x, y, z, col, st, al) => { c.font = z + 'px H'; c.textAlign = al || 'left'; c.lineWidth = z * .3; c.strokeStyle = INK; c.strokeText(s, x, y); c.lineWidth = z * .17; c.strokeStyle = st; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; txt('바가지 쓴', 44, 126, 92, '#fff', '#5a48a8'); txt('서생원', 40, 274, 138, '#ffe169', '#a8552c'); txt('움직이면 생쥐, 멈추면 바가지!', 46, 344, 32, '#fff6e6', '#2c5a78'); c.font = '110px H'; c.textAlign = 'center'; c.lineWidth = 28; c.strokeStyle = INK; c.strokeText('?', 740, 236); c.fillStyle = '#fff'; c.fillText('?', 740, 236);
      }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
