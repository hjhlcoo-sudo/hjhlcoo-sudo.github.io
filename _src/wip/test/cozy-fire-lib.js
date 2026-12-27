// 옹기종기 모닥불 시험 도우미: 봇이 페이지 안에서 각도를 정하고, 겨누고 떼는 것은 실제 터치로 한다
const { open } = require('./store-lib.js'), fs = require('fs'), path = require('path');
const pick = fs.readFileSync(path.join(__dirname, '../tune-fire.js'), 'utf8').match(/function pick\([\s\S]*?\n s\+=[^\n]*\n/)[0].replace(/C\.KT/g, 'KT').replace(/C\.aim/g, 'aim');
const HOOK = ';window.Q={get g(){return g},get fx(){return fx},sv,spec,KT,TH,BS,AN,AN2:icon,SK,start,begin,body,big,flame,scenery,home,rad,dkey,nut,pa,el,rr,INK,rng,can,get paused(){return paused},get cx(){return CX*S},get cy(){return CY*S},get s(){return S},get vh(){return VH},get dpr(){return DPR},set hr(v){HR=v}};' + pick + 'window.brain=function(sk){return pick(g,Math.random,sk)};';
exports.go = async (vp, o = {}) => {
  const p = await open('cozy-fire', vp, { ...o, hook: HOOK, ls: o.save ? { ttg_fire_save: JSON.stringify(o.save), ...(o.ls || {}) } : o.ls }); p.setDefaultTimeout(8000);
  const cdp = await p.context().newCDPSession(p), T = p.T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  p.shot = n => process.env.OUT ? p.screenshot({ path: process.env.OUT + '/' + n + '.png' }) : 0; p.has = s => p.locator(s).count();
  p.a = async (a, w = 520) => { await p.waitForTimeout(w); await p.locator('#sbb [data-a="' + a + '"]').first().tap(); await p.waitForTimeout(130); };
  p.gt = f => p.evaluate(f);
  // 각도 a로 겨누고 떼기. 다른 쪽에서 시작해 빙 끌어간다
  p.aimAt = async (a, up = true) => { const m = await p.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(); return [r.left + Q.cx, r.top + Q.cy, Q.s]; }), R = 110 * m[2], P = b => [m[0] + Math.cos(b) * R, m[1] + Math.sin(b) * R]; await T('touchStart', ...P(a - .5)); await T('touchMove', ...P(a - .2)); await T('touchMove', ...P(a)); if (up) await T('touchEnd'); };
  p.btn = async k => { const vh = await p.evaluate(() => [Q.vh, Q.s]), x = { next: 40, fan: 188, nut: 267, drum: 346 }[k]; await p.touchscreen.tap(x * vh[1], (vh[0] - 45) * vh[1]); await p.waitForTimeout(80); };
  // 결과 창이 뜰 때까지 진짜 터치로 논다
  p.fight = async (max = 240, each, sk = 1) => { const t0 = Date.now(); let i = 0; while (Date.now() - t0 < max * 1000) { if (await p.has('.sb.on')) return i; const a = await p.evaluate(s => Q.g && !Q.paused && Q.can(Q.g) ? brain(s) : null, sk).catch(e => { if (/can is not/.test(e.message)) throw e; return null; }); if (a !== null) { await p.aimAt(a); i++; if (each && await each(i) === true) return i; } await p.waitForTimeout(60); } throw Error('시간 초과'); };
  return p;
};
