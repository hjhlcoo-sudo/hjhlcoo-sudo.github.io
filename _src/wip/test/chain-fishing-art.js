// 덥석 꼬리낚시 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/chain-fishing-art.js → play/chain-fishing/store/
// 실제 게임을 실제 터치로 하다가 장면이 나오면 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { open, HOOK, E, run, wait } = require('./chain-fishing-lib'), { FULL } = require('./chain-fishing'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/chain-fishing/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}*{margin:0}body{font-family:H,"Black Han Sans"}`;
const inside = 'g.ch.every(f=>f.x>8&&f.x<92&&f.y<g.D-14)';
const SHOTS = [['작은 물고기로 더 큰 놈을 덥석!', 19, '#17828c', `(()=>{const g=__t.g;return g.st==='play'&&g.ch.length===3&&${inside}&&g.fish.some(f=>f.t===4&&f.m==='go')})()`], ['힘껏 버텨 저수지 대감 낚기!', 10, '#5b4a9c', `(()=>{const g=__t.g;return g.fight&&g.ch.length===6&&g.fight.f>.12&&g.fight.ok&&g.ch[5].x>12&&g.ch[5].x<88})()`], ['달밤 늪, 반짝이는 눈빛을 조심', 26, '#26356e', `(()=>{const g=__t.g;return g.st==='play'&&g.ch.length>=3&&${inside}&&g.haz.some(z=>z.on===2)})()`], ['얼음 구멍으로 쏙 건져요', 39, '#2a7fb8', `(()=>{const g=__t.g;return g.st==='play'&&g.ch.length>=5&&g.hook.y<26&&${inside}})()`], ['길게 이을수록 동전이 듬뿍!', 15, '#d9622c', `(()=>{const g=__t.g;return g.st==='haul'&&g.ch.length>=4&&g.stT<1.12})()`]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < 5; i++) {
    if (only && !only.includes(i + 1)) continue; const [t, n, col, until] = SHOTS[i], p = await open('chain-fishing', { width: 400, height: 640 }, { hook: HOOK, dpr: 1.8, ls: FULL(41) }); let r;
    for (let z = 0; z < 6; z++) { await E(p, n => __t.start(n), n); await wait(p, 600); await p.tap('#sb [data-a="res"]'); r = await run(p, 70000, until, .9); if (r === 2) break; } if (i !== 4) await E(p, () => { __t.quiet(); }); await wait(p, 40); await E(p, () => { __t.hold = true; }); const im = (await p.screenshot()).toString('base64'), errs = p.errs; await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:50px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, r, errs);
  }
  if (!only || only.includes('i')) {
    const p = await open('chain-fishing', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '덥석꼬리낚시'); const T = __t, el = T.el, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'), INK = '#1c2b3a'; o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round'; const Y = icon ? 214 : 196;
      c.fillStyle = T.lg(c, 0, 0, 0, Y, ['#7fd0f5', '#e4f7ee']); c.fillRect(0, 0, w, Y); const cloud = (x, y, s) => { [[0, 0, 1], [-.9, .2, .7], [.9, .2, .75]].forEach(a => el(c, x + a[0] * s, y + a[1] * s, a[2] * s, a[2] * s * .7, 'rgba(255,255,255,.85)')); };
      const water = () => { c.fillStyle = T.lg(c, 0, Y, 0, h, ['#7fdccb', '#2f9db0', '#17587a']); c.fillRect(0, Y, w, h - Y); for (let i = 0; i < w / 150; i++) { c.beginPath(); c.moveTo(i * 170 + 30, Y); c.lineTo(i * 170 + 80, Y); c.lineTo(i * 170 - 20, h); c.lineTo(i * 170 - 120, h); c.closePath(); c.fillStyle = T.lg(c, 0, Y, 0, h, ['rgba(255,255,255,.22)', 'rgba(255,255,255,0)']); c.fill(); } }, bub = (x, y, r) => el(c, x, y, r, r, 'rgba(255,255,255,.2)', 'rgba(255,255,255,.7)', Math.max(2, r * .2)), fish = (W, t, x, y, L, a, m) => { c.save(); c.translate(x, y); c.rotate(a); if (Math.cos(a) < 0) c.scale(1, -1); T.fishP(c, W, t, L, m, 1.2); c.restore(); };
      if (icon) {
        cloud(74, 64, 34); cloud(440, 84, 30); el(c, 60, Y, 170, 56, '#9fd38a'); el(c, 440, Y, 190, 48, '#6fb866'); water(); c.save(); c.beginPath(); c.rect(0, 0, w, Y + 20); c.clip(); T.bear(c, 214, 122, 64, 'happy', 0, .5); c.restore(); T.boatP(c, 0, 214, 226, 142, 0);
        T.pl(c, [268, 178, 404, 60], INK, 13); T.pl(c, [268, 178, 404, 60], '#d9b05c', 6); T.pl(c, [404, 60, 424, 300], '#fff', 5);
        fish(0, 1, 420, 334, 116, -1.35, 0); fish(0, 3, 218, 402, 400, -.13, 1); bub(464, 300, 11); bub(486, 262, 7); bub(40, 300, 12); bub(70, 270, 7);
      } else {
        cloud(120, 60, 36); cloud(560, 56, 34); cloud(960, 70, 30); el(c, 200, Y, 330, 50, '#9fd38a'); el(c, 820, Y, 380, 58, '#6fb866'); water(); c.save(); c.beginPath(); c.rect(0, 0, w, Y + 20); c.clip(); T.bear(c, 660, 104, 56, 'happy', 0, .5); c.restore(); T.boatP(c, 0, 660, 200, 132, 0);
        T.pl(c, [708, 152, 850, 46], INK, 12); T.pl(c, [708, 152, 850, 46], '#d9b05c', 5.5); T.pl(c, [850, 46, 936, 236], '#fff', 4);
        fish(0, 5, 238, 492, 360, .02, 1); fish(0, 4, 508, 462, 270, -.16, 1); fish(0, 3, 706, 396, 200, -.42, 1); fish(0, 2, 838, 322, 138, -.62, 1); fish(0, 1, 910, 262, 82, -.8, 0); [[980, 300, 11], [1000, 260, 7], [560, 330, 9], [420, 380, 10], [60, 420, 12], [90, 390, 7]].forEach(b => bub(...b));
        const txt = (s, x, y, z, col, st) => { c.font = z + 'px H'; c.textAlign = 'left'; c.lineWidth = z * .3; c.strokeStyle = INK; c.strokeText(s, x, y); c.lineWidth = z * .17; c.strokeStyle = st; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; txt('덥석', 44, 150, 128, '#ffe36a', '#d9622c'); txt('꼬리낚시', 44, 284, 118, '#fff', '#17828c'); txt('물고기로 물고기를 낚아요!', 48, 358, 38, '#fff8e4', '#17586a');
      }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    fs.writeFileSync(OUT + 'icon.png', Buffer.from(await art('icon'), 'base64')); fs.writeFileSync(OUT + 'feature.png', Buffer.from(await art('feature'), 'base64')); console.log('그림', p.errs); await p.b.close();
  }
  await b2.close();
})().catch(e => { console.log('ERR', e); process.exit(1); });
