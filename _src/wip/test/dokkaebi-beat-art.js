// 얼쑤 도깨비 잔치 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/dokkaebi-beat-art.js → play/dokkaebi-beat/store/
// 실제 게임을 실제 터치로 하다가 장면이 나오면 멈춰서 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, run, wait } = require('./dokkaebi-beat-lib'), { PR } = require('./dokkaebi-beat'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/dokkaebi-beat/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:H;src:url(data:font/woff2;base64,${FL});unicode-range:U+0020-007E}*{margin:0}body{font-family:H,"Black Han Sans"}`;
const HIT = (a, k) => `(()=>{const g=__t.g,a=__t.act,d=__t.now()-a.t;return g&&a.q===3&&d>${a}&&d<${a + .08}&&g.combo>15&&__t.bandN()===4&&(${k || 1})})()`;
const SHOTS = [['장단에 맞춰 톡! 떡메치기', '#d6483c', 'tteok', 0, HIT(.06)], ['꾹 누르다 떼면 뻥이요!', '#7a3f8f', 'bbong', 1, HIT(.12, "a.k==='u'")], ['똑같이 휙휙! 신나는 탈춤', '#24574f', 'tal', 2, HIT(.12)], ['악사 넷과 함께 쌩쌩 줄넘기', '#4b3fa8', 'jul', 3, HIT(.17)], ['대왕님도 들썩! 여덟 가지 놀이', '#c2603a', 'king', 0, HIT(.1, "__t.g.pi>7")]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < 5; i++) {
    if (only && !only.includes(i + 1)) continue; const [t, col, k, w, cond] = SHOTS[i], p = await open('dokkaebi-beat', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: { ttg_beat_save: JSON.stringify({ n: 41, seen: 9, pr: PR }) } });
    await E(p, ([k, w]) => { if (k === 'king') __t.start(10); else __t.begin({ n: 7, w, sp: '', segs: [[k, 64, 1, 1.5]], hard: .5, first: '' }, 21, {}); }, [k, w]); await E(p, s => { window.__hit = 0; (function f() { if (eval(s)) { window.__hit = 1; __t.paused = true; } else requestAnimationFrame(f); })(); }, cond); await run(p, 60000, { until: () => window.__hit });
    const im = (await p.screenshot()).toString('base64'); console.log(i + 1, await E(p, () => window.__hit), p.errs); await p.b.close(); const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:54px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close();
  }
  if (!only || only.includes('i')) {
    const p = await open('dokkaebi-beat', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '얼쑤도깨비잔치!'); const T = __t, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'), INK = '#2c1b40'; o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round';
      const m = c.createLinearGradient(0, 0, 0, h); m.addColorStop(0, '#7a4fd6'); m.addColorStop(1, '#ff9fb4'); c.fillStyle = m; c.fillRect(0, 0, w, h); const cx = icon ? 256 : 690, cy = icon ? 290 : 340; for (let i = 0; i < 16; i++) { const q = i * Math.PI / 8; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(q) * 1200, cy + Math.sin(q) * 1200); c.lineTo(cx + Math.cos(q + .2) * 1200, cy + Math.sin(q + .2) * 1200); c.closePath(); c.fillStyle = 'rgba(255,240,150,.2)'; c.fill(); }
      const K = (x, y, r, k) => { T.el(c, x, y, r, r * 1.05, '#d6483c', INK, r * .07); T.el(c, x, y, r * .8, r * .85, '#fff3dc', INK, r * .055); T.el(c, x, y, r * .4, r * .42, '#ffc53d', INK, r * .05); T.samt(c, x, y, r * .4, r * .42); };
      if (icon) { K(100, 420, 92); T.dok(c, 262, 610, 158, { k: 0, ht: 0, m: 'happy', v: '#5a48b8', L: [-1, -1.6], R: [1.12, -1.55] }); T.bat(c, 440, 362, -1.25, 170, 0); T.star5(c, 74, 92, 36, '#ffd84a', INK, 7, .2); T.star5(c, 356, 62, 22, '#fff', INK, 6, -.2); }
      else {
        c.fillStyle = '#5a3f9a'; c.beginPath(); c.ellipse(690, 600, 460, 90, 0, 0, 7); c.fill(); T.el(c, 690, 560, 372, 46, '#c99a55', INK, 5); T.el(c, 690, 555, 350, 38, '#edc983'); for (let i = 0; i < 9; i++) T.lamp(c, 40 + i * 118, 34 + (i % 2) * 14, 17, 1, ['#ffd84a', '#ff9f6b', '#ffb3cc'][i % 3]);
        const mu = (i, x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); T.cloud(c, 0, 5, 19, '#fff'); T.musBody(c, i, T.mus[i]); if (i === 3) c.scale(-1, 1); T.musArm(c, i, T.mus[i], .25, .9); c.restore(); }; mu(1, 540, 232, 1.75); mu(3, 852, 232, 1.75);
        T.dok(c, 478, 560, 56, { k: 3, ht: 2, m: 'happy', v: '#4aa58a', rot: -.08, L: [-1.15, -2.2], R: [1.1, -1.1] }); T.dok(c, 912, 560, 56, { k: 1, ht: 4, m: 'happy', v: '#e8875a', f: -1, rot: .08, L: [-1.15, -2.2], R: [1.1, -1.1] }); T.dok(c, 690, 572, 92, { k: 0, ht: 0, m: 'happy', v: '#5a48b8', L: [-1.15, -1.1], R: [1.15, -2] }); T.bat(c, 796, 388, -1.05, 122, 0); K(570, 512, 48); T.star5(c, 974, 230, 20, '#ffd84a', INK, 5, -.2);
        const txt = (s, x, y, z, col, st) => { c.font = z + 'px H'; c.textAlign = 'left'; c.lineWidth = z * .3; c.strokeStyle = INK; c.strokeText(s, x, y); c.lineWidth = z * .17; c.strokeStyle = st; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; txt('얼쑤', 44, 212, 146, '#ffe169', '#d6483c'); txt('도깨비', 44, 336, 104, '#fff', '#7a4fd6'); txt('잔치', 44, 452, 104, '#fff', '#7a4fd6'); txt('장단에 맞춰 톡!', 46, 532, 44, '#fff8e4', '#c2354c');
      }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    fs.writeFileSync(OUT + 'icon.png', Buffer.from(await art('icon'), 'base64')); fs.writeFileSync(OUT + 'feature.png', Buffer.from(await art('feature'), 'base64')); console.log('그림', p.errs); await p.b.close();
  }
  await b2.close();
})().catch(e => { console.log('ERR', e); process.exit(1); });
