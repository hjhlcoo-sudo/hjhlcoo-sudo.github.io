// 꿀꺽 요술항아리 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/magic-jar-art.js → play/magic-jar/store/
// 실제 게임을 실제 터치로 하다가 장면이 나오면 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, run, wait } = require('./magic-jar-lib'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/magic-jar/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const near = 'const g=__t.g;if(g.st!=="go")return false;const vis=g.its.filter(o=>!o.dead&&!o.f&&Math.abs(__t.X(o.x)-200)<190&&__t.Y(o.y)>130&&__t.Y(o.y)<620),fl=g.its.filter(o=>!o.dead&&o.f>.1&&o.f<.6&&!o.by);';
const SHOTS = [['알밤부터 꿀꺽꿀꺽!', 3, '#c9552b', near + 'return vis.length>18&&fl.length===2&&g.cn>1&&g.el>3&&Math.abs(__t.X(g.x)-200)<100', {}], ['먹을수록 쑥쑥 커져요', 5, '#5f8f3c', near + 'return g.z>=4&&vis.length>13&&fl.length>1', { up: { size: 4, spd: 4, suck: 3 } }], ['집도 한입에 꿀꺽!', 5, '#a8623a', near + 'return g.its.some(o=>!o.dead&&o.k===36&&o.f>.12&&o.f<.4)&&g.cn%3!==0&&vis.length>12', { up: { size: 4, spd: 4 }, bd: 1 }], ['심술단지를 혼내 줘요', 10, '#5c4a66', near + 'return g.rv&&g.el>5&&g.z>=1&&Math.hypot(g.rv.x-g.x,g.rv.y-g.y)<g.R*4.2&&Math.abs(__t.X(g.rv.x)-200)<130&&__t.Y(g.rv.y)>230&&__t.Y(g.rv.y)<560&&vis.length>8', { sk: 2, bd: 2 }], ['별사탕 쏟아지는 달나라까지', 38, '#48558f', near + 'return g.z>=2&&vis.length>14&&fl.length>0&&Math.abs(__t.X(g.x)-200)<110&&g.its.some(o=>o.star&&!o.dead&&Math.abs(__t.X(o.x)-200)<170&&__t.Y(o.y)>180&&__t.Y(o.y)<560)&&g.blk.some(b=>Math.abs(__t.X(b.x)-200)<150&&__t.Y(b.y)>200&&__t.Y(b.y)<560)', { sk: 7, bd: 4 }]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, n, col, until, o] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; const p = await open('magic-jar', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: { ttg_jar_save: JSON.stringify(Object.assign({ n: 41, star: {}, tip: { mv: 2, mg: 1 } }, o)) } }); let r;
    for (let z = 0; z < 6; z++) { await E(p, n => __t.start(n), n); await wait(p, 500); await p.tap('#sb [data-a="res"]'); r = await run(p, 120000, { keep: 1, sk: .75, until: `(()=>{const r=(()=>{${until}})();if(r)__t.hold=true;return r})()` }); if (r === 2) break; await wait(p, 700); }
    await wait(p, 120); const im = (await p.screenshot()).toString('base64'), errs = p.errs; await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:56px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, r, errs);
  }
  if (!only || only.includes('i')) {
    const p = await open('magic-jar', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '꿀꺽요술항아리'); await document.fonts.load('60px L', '!'); const T = __t, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const q = c.createRadialGradient(w * (icon ? .5 : .72), h * .5, 20, w * (icon ? .5 : .72), h * .5, w * .7); q.addColorStop(0, '#e6ee9c'); q.addColorStop(1, '#9cc65c'); c.fillStyle = q; c.fillRect(0, 0, w, h);
      const jx = icon ? 256 : 736, jy = icon ? 338 : 384, R = icon ? 178 : 158, N = 16; c.save(); c.translate(jx, jy - R * .6); c.fillStyle = 'rgba(255,255,230,.35)'; for (let i = 0; i < N; i++) { c.rotate(6.2832 / N); c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -80); c.lineTo(900, 80); c.fill(); } c.restore();
      const D = (k, x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(s, s); c.translate(0, T.HT[k] / 2); T.DR[k](c); c.restore(); }, tuft = (x, y) => { c.strokeStyle = '#7aa844'; c.lineWidth = 5; [-10, 0, 10].forEach(d => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + d * .4, y - 12, x + d, y - 18); c.stroke(); }); };
      (icon ? [[50, 470], [460, 486]] : [[60, 540], [330, 556], [520, 530], [980, 540], [470, 120], [960, 90]]).forEach(a => tuft(a[0], a[1]));
      c.save(); c.translate(jx, jy); T.jarBack(c, R, { sk: 0, bd: 0, gl: 1 }); c.restore();
      c.save(); c.beginPath(); c.rect(0, -999, w, jy - R * .6 + 999); c.ellipse(jx, jy - R * .6, R * .9, R * .6, 0, 0, 3.1416); c.clip(); D(36, jx + (icon ? 6 : 4), jy - R * (icon ? .74 : .76), R / (icon ? 30 : 29), .12); c.restore();
      c.save(); c.translate(jx, jy); T.jarFront(c, R, { sk: 0, bd: icon ? 0 : 1, lx: 0, ly: -1.4 }); c.restore();
      (icon ? [[0, 78, 120, 13, -.35], [1, 440, 112, 13, .3]] : [[0, 520, 236, 10, -.4], [1, 588, 96, 10, .3], [9, 936, 160, 7.6, .3], [11, 968, 330, 8, .15], [16, 548, 448, 6.4, -.1], [4, 900, 60, 8.5, .3], [24, 954, 486, 5.4, .05]]).forEach(k => D(...k));
      if (!icon) { const tx = (s, x, y, z, col) => { c.font = z + 'px H, L'; c.textAlign = 'left'; c.lineWidth = z * .26; c.strokeStyle = '#6b2c12'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; c.save(); c.translate(46, 190); c.rotate(-.05); tx('꿀꺽', 0, 0, 132, '#ffe07a'); c.restore(); tx('요술항아리', 42, 326, 104, '#fff'); tx('먹을수록 커지는 한 손 게임', 48, 402, 38, '#fff'); }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
