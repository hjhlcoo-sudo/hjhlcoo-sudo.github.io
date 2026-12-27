// 영차 누렁소 시험 도우미: 봇(_src/wip/bot-ox.js)이 페이지 안에서 갈 곳을 정하고, 손가락은 실제 터치로 끈다
const { open } = require('./store-lib.js'), fs = require('fs'), path = require('path');
const HOOK = ';window.Q={get g(){return g},K:{C,GW,GH,N,DX,DY,ci,cx,cy},KT,sv,spec,add,item,disc,count,cropSet,hit,closeUp,fresh,start,dkey,ART,IT,ox,SK,TH,CR,pa,el,rr,land,INK,scene,get fx(){return fx},get paused(){return paused},get dpr(){return DPR},get vh(){return VH},get oy(){return OY},set hr(v){HR=v}};' + fs.readFileSync(path.join(__dirname, '../bot-ox.js'), 'utf8').replace(/if \(typeof module[^\n]*\n?/, '') + ';window.brain=function(sk){return bot(Q.g,Q.K,sk)};';
exports.go = async (vp, o = {}) => {
  const p = await open('plow-ox', vp, { ...o, hook: HOOK, ls: o.save ? { ttg_ox_save: JSON.stringify(o.save), ...(o.ls || {}) } : o.ls }); p.setDefaultTimeout(8000);
  const cdp = await p.context().newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); let down = 0; const X = vp.width / 2, Y = vp.height * .8;
  p.lift = async () => { if (down) { await T('touchEnd'); down = 0; } }; p.shot = n => process.env.OUT ? p.screenshot({ path: process.env.OUT + '/' + n + '.png' }) : 0;
  p.steer = async (x, y) => { if (!x && !y) return p.lift(); if (!down) { await T('touchStart', X, Y); down = 1; } await T('touchMove', X + x * 38, Y + y * 38); p.px = 0; };
  p.has = s => p.locator(s).count(); p.a = async (a, w = 520) => { await p.waitForTimeout(w); await p.locator('#sbb [data-a="' + a + '"]').first().tap(); await p.waitForTimeout(130); };
  // 결과 창이 뜰 때까지 진짜 터치로 논다. each(횟수)가 true면 멈춤
  p.fight = async (max = 200, each, sk = .75) => { const t0 = Date.now(); let i = 0; while (Date.now() - t0 < max * 1000) { if (await p.has('.sb.on')) { await p.lift(); return i; } const d = await p.evaluate(s => Q.g && Q.g.st === 'go' && !Q.paused ? brain(s) : [0, 0], sk); await p.lift2(d[0], d[1]); await p.waitForTimeout(25); i++; if (each && await each(i) === true) { await p.lift(); return i; } } throw Error('시간 초과'); };
  // 누른 채 끌면 기준점이 따라오므로 방향이 바뀔 때는 기준점에서 충분히 멀리 끈다
  let cx = X, cy = Y; p.lift2 = async (x, y) => { if (!x && !y) return p.lift(); if (!down) { cx = X; cy = Y; await T('touchStart', cx, cy); down = 1; } let nx = cx + x * 60, ny = cy + y * 60; if (nx < 20 || ny < 90 || nx > vp.width - 20 || ny > vp.height - 20) { await T('touchEnd'); cx = X; cy = Y; await T('touchStart', cx, cy); nx = cx + x * 60; ny = cy + y * 60; } await T('touchMove', nx, ny); const s = vp.width / 400; cx = nx - x * 40 * s; cy = ny - y * 40 * s; };
  return p;
};
