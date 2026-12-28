/* 얼쑤 도깨비 잔치 시험 도우미: 악보를 보고 실제 터치로 누른다. sig = 흔들림(초), miss = 놓치는 비율 */
const { open } = require('./store-lib');
const HOOK = 'window.__t={get g(){return g},sv:sv,start:start,begin:begin,spec:spec,build:build,now:now,SC:SC,ORD:ORD,MU:MU,dok:dok,bat:bat,feast:feast,bandN:bandN,musBody:musBody,musArm:musArm,mus:mus,samt:samt,el:el,rr:rr,pl:pl,star5:star5,gourd:gourd,cloud:cloud,lamp:lamp,paintBg:paintBg,SKY:SKY,ps:ACT.pr,seek:seek,get paused(){return paused},set paused(v){paused=v},get playing(){return playing},get ac(){return ac},get AO(){return AO},get act(){return act},set fx(v){fx=v},get bus(){return bus},get BF(){return BF},audio:audio,quiet:function(){pop=note=null},geo:function(){return{W:W,H:H,GY:GY,Z:Z}},setGeo:function(w,h,gy){W=w;H=h;GY=gy}};';
const E = (p, f, a) => p.evaluate(f, a), wait = (p, n) => p.waitForTimeout(n);
// 시각에 맞춰 누르는 일은 페이지 안에서 CDP보다 정확해야 하므로, 다음 할 일을 미리 받아 그 시각까지 기다렸다 보낸다
async function run(p, ms, o = {}) {
  const cdp = p.__c || (p.__c = await p.context().newCDPSession(p)), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), t0 = Date.now(), done = new Set(); let n = 0, holding = false; const cx = p.viewportSize().width * .6, cy = p.viewportSize().height * .8;
  while (Date.now() - t0 < ms) {
    const s = await E(p, id => { const q = document.getElementById('sb').classList.contains('on'), g = __t.g; if (q || !g || !__t.playing) return { end: 1 }; const t = __t.now(), L = g.ch.N.filter(e => e.r === -1 && !id.includes(e.id) && e.t > t - .05).slice(0, 1).map(e => ({ id: e.id, k: e.k, d: e.t - t, u: e.k === 'u' })); return { n: L[0], until: 0, seed: g.seed, prac: g.s.prac }; }, [...done].map(k => k)); if (s.end) break; if (run.seed !== s.seed) { run.seed = s.seed; done.clear(); continue; } if (o.until && await E(p, o.until)) break; if (!s.n) { await wait(p, 60); continue; }
    if (s.n.d > .25) { await wait(p, Math.min(200, s.n.d * 1000 - 200)); continue; } done.add(s.n.id); const j = (Math.random() + Math.random() + Math.random() - 1.5) * 1.4 * (o.sig || 0), w = s.n.d + j - .006; if (s.n.k === 'x' || (Math.random() < (o.miss || 0) && s.n.k !== 'u')) continue; if (w > 0) await new Promise(r => setTimeout(r, w * 1000));
    if (s.n.k === 'u') { if (holding) { await T('touchEnd'); holding = false; } } else if (s.n.k === 'h') { await T('touchStart', cx, cy); holding = true; } else if (s.n.k === 't') { await T('touchStart', cx, cy); await T('touchEnd'); } else { const d = s.n.k === 'l' ? -1 : 1; await T('touchStart', cx, cy); await T('touchMove', cx + d * 14, cy); await T('touchMove', cx + d * 40, cy); await T('touchEnd'); } n++;
  }
  if (holding) await T('touchEnd').catch(() => {}); return n;
}
module.exports = { open, HOOK, E, wait, run };
