// 빼꼼 병풍마을 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/peek-village-art.js → play/peek-village/store/
// 실제 게임을 실제 터치로 하다가 찍는다. N=1i 처럼 골라서 만들 수 있음(i는 아이콘과 대표 그림)
const { go } = require('./peek-village-lib'), { open } = require('./store-lib'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '../../../play/peek-village/store/'); fs.mkdirSync(OUT, { recursive: true }); const F = fs.readFileSync(process.env.FONT).toString('base64'), FL = fs.readFileSync(process.env.FONT.replace('korean', 'latin')).toString('base64');
const css = `@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}@font-face{font-family:L;src:url(data:font/woff2;base64,${FL})}*{margin:0}body{font-family:H,L,"Black Han Sans"}`;
const some = n => async p => { for (let i = 0; i < n; i++) await p.one(); };
const SHOTS = [
  ['콕 짚으면 빛깔이 번져요', 6, '#c2452f', async p => { await some(4)(p); await p.waitForTimeout(1900); await p.one(); await p.waitForTimeout(620); }],
  ['꼭꼭 숨은 동무를 찾아요', 17, '#4a7a52', async p => { await some(3)(p); await p.waitForTimeout(2000); const S = await p.evaluate(() => [Q.VH, Q.BOT]); await p.ui(367, S[0] - S[1] - 34); await p.waitForTimeout(2300); }],
  ['물들지 않는 건 도깨비!', 14, '#5a3a86', async p => { for (let i = 0; i < 40; i++) { if (await p.evaluate(() => Q.g.all)) break; await p.one(); } const x = await p.evaluate(() => Q.left(Q.g)[0].cx); await p.waitForTimeout(2300); await p.bring(x); await p.waitForTimeout(700); }],
  ['캄캄한 밤장도 환하게', 27, '#3a3470', async p => { await some(6)(p); await p.waitForTimeout(1800); }],
  ['도망치는 도깨비를 콕콕!', 40, '#2f6a9a', async p => { let k = 0; for (let i = 0; i < 60; i++) { if (await p.evaluate(() => Q.g.boss && Q.g.boss.hp < Q.g.boss.hpM - 1)) break; await p.one(); } await p.waitForTimeout(1700); }]];
(async () => {
  const only = process.env.N, b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (let i = 0; i < SHOTS.length; i++) {
    const [t, n, col, f] = SHOTS[i]; if (only && !only.includes(i + 1)) continue; const p = await go({ width: 400, height: 640 }, { dpr: 1.8, save: { n, tip: 2 } }); await p.a('nx'); await p.a('res'); await p.waitForTimeout(300); await f(p); const im = (await p.screenshot()).toString('base64'); if (p.errs.length) console.log(p.errs); await p.b.close();
    const q = await b2.newPage({ viewport: { width: 720, height: 1280 } }); await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff;font-size:58px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: OUT + 'shot' + (i + 1) + '.png' }); await q.close(); console.log(i + 1, '찍음');
  }
  if (!only || only.includes('i')) {
    const HOOK = `;window.DRAW=function(x,w,h,n,z,cx,cy,holes){W=1;Z=z;S=1;DPR=1;SP={};BGC=null;var o=c;c=x;playing=true;g=gen(spec(n));mkList();g.cir=holes.map(function(q){return{x:q[0],y:q[1],r:q[2],R:q[2]}});g.sp.forEach(function(s){if(g.cir.some(function(q){return Math.hypot(s.x-q.x,s.y-18-q.y)<q.r}))s.col=1});g.tg.forEach(function(s){if(g.cir.some(function(q){return Math.hypot(s.cx-q.x,s.cy-q.y)<q.r}))s.col=1});cam=cx;fx=[];bub=[];x.save();x.scale(z,z);x.translate(-cx,-cy);scene(0,w/z);x.restore();playing=false;g=null;c=o;W=0};window.T={AN,IT,D,dok,bird,person,pa,el,INK};`;
    const p = await open('peek-village', { width: 1024, height: 578 }, { hook: HOOK }); await p.addStyleTag({ content: css });
    const art = kind => p.evaluate(async kind => {
      await document.fonts.load('60px H', '빼꼼병풍마을찾을수록빛깔이번지는숨은그림찾기'); const A = T, icon = kind === 'icon', w = icon ? 512 : 1024, h = icon ? 512 : 578, o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round'; const at = (x, y, s, f, sx) => { c.save(); c.translate(x, y); c.scale(s * (sx || 1), s); f(c); c.restore(); };
      if (icon) { DRAW(c, w, h, 14, 1.45, 330, 130, [[640, 420, 230]]); at(268, 520, 11.5, c => A.AN[0](c, 0)); at(268, 646, 5.2, c => { c.fillStyle = '#7d89a3'; }); 
        c.save(); A.pa(c, 'M-20 440Q256 372 532 440V540H-20Z', '#7d89a3', A.INK, 11); for (let i = 0; i < 9; i++) A.pa(c, 'M' + (i * 62 + 8) + ' ' + (424 - Math.sin(i / 8 * Math.PI) * 20) + 'V520', 0, 'rgba(20,20,35,.35)', 8); A.pa(c, 'M-20 440Q256 372 532 440', 0, A.INK, 30); A.pa(c, 'M-20 440Q256 372 532 440', 0, '#5c6680', 15); c.restore(); at(120, 118, 5, c => A.bird(c, 0, .9, 0)); }
      else { DRAW(c, w, h, 14, 1.03, 0, 45, [[690, 330, 330], [960, 420, 300]]); const q = c.createLinearGradient(0, 0, 620, 0); q.addColorStop(0, 'rgba(238,224,196,.72)'); q.addColorStop(.75, 'rgba(238,224,196,.5)'); q.addColorStop(1, 'rgba(238,224,196,0)'); c.fillStyle = q; c.fillRect(0, 0, 620, h); at(880, 548, 6, c => A.AN[0](c, 0)); at(690, 560, 4.2, c => A.dok(c, 1, 2)); at(560, 190, 4.4, c => A.bird(c, 0, .9, 0));
        [[0, 60, 520, 2.3], [2, 150, 526, 2.3], [5, 240, 520, 2.4], [16, 330, 526, 2.3], [15, 420, 520, 2.4]].forEach(z => at(z[1], z[2], z[3], c => A.IT[z[0]](c)));
        const tx = (s, x, y, z, col, e) => { c.font = z + 'px H, L'; c.textAlign = 'left'; c.lineWidth = z * .26; c.strokeStyle = e; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }; c.save(); c.translate(48, 158); c.rotate(-.05); tx('빼꼼', 0, 0, 124, '#ffd84a', '#8f2c1e'); c.restore(); [['병', '#ff9a86'], ['풍', '#9be0a4'], ['마', '#9cd0f7'], ['을', '#f9b4ce']].forEach((z, i) => tx(z[0], 42 + i * 118, 306, 128, z[1], '#2b3a5a')); tx('찾을수록 빛깔이 번지는 숨은그림찾기', 46, 386, 35, '#fff', '#2b3a5a'); }
      return o.toDataURL('image/png').split(',')[1];
    }, kind);
    for (const [k, f] of [['icon', 'icon.png'], ['feature', 'feature.png']]) fs.writeFileSync(OUT + f, Buffer.from(await art(k), 'base64')); await p.b.close(); console.log('icon, feature');
  }
  await b2.close();
})();
