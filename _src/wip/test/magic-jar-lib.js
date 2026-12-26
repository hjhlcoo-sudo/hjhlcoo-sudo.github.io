/* 꿀꺽 요술항아리 시험 도우미: 봇이 고른 쪽으로 실제 터치를 끈다 */
const { open } = require('./store-lib');
const HOOK = 'window.__t={get g(){return g},sv:sv,start:start,spec:spec,bot:bot,home:home,KD:KD,DR:DR,HT:HT,icon:icon,jarPic:jarPic,jarBack:jarBack,jarFront:jarFront,JH:JH,tile:tile,el:el,txt:txt,putS:putS,X:X,Y:Y,get DPR(){return DPR},get Z(){return Z},get playing(){return playing},set hold(v){paused=v},begin:begin,dailySpec:dailySpec};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
const LOOK = sk => { const t = __t, g = t.g; if (document.getElementById('sb').classList.contains('on')) return { end: 1 }; if (!g || g.st !== 'go') return {}; const a = g.ix, b = g.iy; t.bot(g, sk, .045); const r = { x: g.ix, y: g.iy }; g.ix = a; g.iy = b; return r; };
// 창이 뜨면 1, until이 참이면 2, 시간이 다 되면 -1
async function run(p, ms, o = {}) {
  const cdp = p.cdp || (p.cdp = await p.context().newCDPSession(p)), v = p.viewportSize(), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), t0 = Date.now(), cx = v.width / 2, cy = v.height * .75; let on = false, px = cx, py = cy;
  const up = async () => { if (on) { await t('touchEnd'); on = false; } };
  while (Date.now() - t0 < ms) {
    if (o.until && await E(p, o.until)) { if (!o.keep) await up(); return 2; } const a = await E(p, LOOK, o.sk === undefined ? .7 : o.sk); if (a.end) { on = false; await t('touchEnd').catch(() => {}); return 1; }
    if (a.x === undefined) { await up(); await wait(p, 60); continue; }
    if (!on) { px = cx; py = cy; await t('touchStart', px, py); on = true; } // 손가락은 화면 안에서 놀고, 벗어나면 뗐다 다시 댄다
    px += a.x * 26; py += a.y * 26; if (px < 20 || px > v.width - 20 || py < v.height * .4 || py > v.height - 15) { await up(); continue; } await t('touchMove', px, py); await wait(p, 28);
  } await up(); return -1;
}
module.exports = { open, HOOK, E, wait, run };
