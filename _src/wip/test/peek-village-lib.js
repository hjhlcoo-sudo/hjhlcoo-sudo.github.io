// 빼꼼 병풍마을 시험 도우미: 페이지 안의 상태로 숨은 자리를 알아내고, 밀기와 누르기는 실제 터치로 한다
const { open } = require('./store-lib.js');
const HOOK = ';window.Q={get g(){return g},P,sv,left,spec,gen,dkey,maxCam,get cam(){return cam},get Z(){return Z},get S(){return S},get TOP(){return TOP},get BOT(){return BOT},get VH(){return VH},get paused(){return paused},get tools(){return tools},get lens(){return lens},get DPR(){return DPR},get fps(){return pace}};';
exports.go = async (vp, o = {}) => {
  const p = await open('peek-village', vp, { ...o, hook: HOOK, ls: o.save ? { ttg_peek_save: JSON.stringify(o.save), ...(o.ls || {}) } : o.ls }); p.setDefaultTimeout(8000);
  p.shot = n => process.env.OUT ? p.screenshot({ path: process.env.OUT + '/' + n + '.png' }) : 0;
  p.a = async (a, w = 520) => { await p.waitForTimeout(w); await p.locator('#sbb [data-a="' + a + '"]').first().tap(); await p.waitForTimeout(150); };
  p.has = s => p.locator(s).count(); p.txt = () => p.locator('#sbb').innerText();
  p.xy = (x, y) => p.evaluate(([x, y]) => { const r = document.getElementById('cv').getBoundingClientRect(); return [r.left + (x - Q.cam) * Q.Z * Q.S, r.top + (Q.TOP + y * Q.Z) * Q.S]; }, [x, y]);
  p.ui = async (x, y) => { const q = await p.evaluate(([x, y]) => { const r = document.getElementById('cv').getBoundingClientRect(); return [r.left + x * Q.S, r.top + y * Q.S]; }, [x, y]); await p.touchscreen.tap(q[0], q[1]); };
  // 그 자리가 화면 안에 들어올 때까지 손가락으로 민다
  p.bring = async x => { for (let i = 0; i < 24; i++) { const s = await p.evaluate(x => { const m = Q.maxCam(), sx = (x - Q.cam) * Q.Z; return { sx, l: Q.cam <= 1, r: Q.cam >= m - 1 }; }, x); if (s.sx > 45 && s.sx < 325 || s.sx >= 14 && s.sx <= 45 && s.l || s.sx >= 325 && s.sx < 392 && s.r) return true; const w = Math.min(480, vp.width), x0 = (vp.width - w) / 2, y = vp.height * .5, d = Math.max(-.7, Math.min(.7, (s.sx - 190) / 400)); await p.drag(x0 + w * (.5 + d / 2), y, x0 + w * (.5 - d / 2), y); await p.waitForTimeout(160); } return false; };
  p.hit = async (x, y) => { await p.bring(x); await p.waitForTimeout(60); const q = await p.xy(x, y); await p.touchscreen.tap(q[0], q[1]); await p.waitForTimeout(50); };
  // 남은 것 하나를 진짜로 눌러 찾는다. 끝나면 false
  p.one = async () => {
    const t = await p.evaluate(() => { const g = Q.g; if (!g || g.st !== 'go' || Q.paused) return null; if (g.fog) { const f = g.fog.find(f => f.off <= 0 && Q.left(g)[0] && Math.abs(f.x - Q.left(g)[0].cx) < f.w && Math.abs(f.y - Q.left(g)[0].cy) < 40); if (f) return { x: f.x, y: f.y, k: 'fog' }; } if (g.boss) return g.boss.u >= 1 ? { x: g.boss.x, y: g.boss.y - 16, k: 'boss' } : { k: 'wait' }; const t = Q.left(g)[0]; if (t.mo === 'in') { const s = g.sp.find(q => q.inn === t.id); return { x: s.x, y: s.y - Q.P[s.k][1] * .4, k: 'in', id: t.id }; } return { x: t.cx, y: t.cy, k: t.mo, id: t.id }; });
    if (!t) return false; if (t.k === 'wait') { await p.waitForTimeout(150); return true; } await p.hit(t.x, t.y); return t;
  };
  p.solve = async (max = 90, each) => { const t0 = Date.now(); let n = 0, same = 0, was = ''; while (Date.now() - t0 < max * 1000) { const t = await p.one(); if (!t) break; const k = JSON.stringify([t.k, t.id]); same = t.k !== 'boss' && t.k !== 'fog' && k === was ? same + 1 : 0; was = k; if (same > 6) throw Error('못 누름 ' + k); if (each) await each(++n, t); } for (let i = 0; i < 80; i++) { if (await p.has('.sb.on')) return; await p.waitForTimeout(100); } throw Error('끝 화면이 안 나옴'); };
  return p;
};
