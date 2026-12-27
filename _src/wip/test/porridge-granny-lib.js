// 팔팔 팥죽할멈 시험 도우미: 페이지 안의 상태를 보고 방향을 정해, 손가락은 실제 터치로 움직인다
const { open } = require('./store-lib.js');
const HOOK = ';window.Q={get g(){return g},KT,FR,pick,choices,sv,start,spawn,boss,stat,dkey,get paused(){return paused},get vh(){return VH},get dpr(){return DPR}};';
const BRAIN = `window.brain=function(){const g=Q.g;let best=-1e9,bx=0,by=0,near=1e9;for(const e of g.en){const d=Math.hypot(e.x-g.x,e.y-g.y)-e.r;if(d<near)near=d}
for(let a=-1;a<8;a++){const dx=a<0?0:Math.cos(a*.785),dy=a<0?0:Math.sin(a*.785),X=g.x+dx*46,Y=g.y+dy*46;let v=a<0?(near>62?1.4:-.8):0;for(const e of g.en){if(!Q.KT[e.k][3]||e.flee)continue;const d=Math.hypot(e.x+e.vx*.25-X,e.y+e.vy*.25-Y)-e.r;if(d<90)v-=(90-d)/90*(d<24?4:1.2)}
for(const b of g.es){if(Math.hypot(b.x+b.vx*.3-X,b.y+b.vy*.3-Y)<34)v-=2.5}for(const t of g.tele){if(t.c&&Math.hypot(t.x-X,t.y-Y)<t.r+14)v-=5;if(t.l){const px=X-t.x,py=Y-t.y;if(Math.abs(-Math.sin(t.a)*px+Math.cos(t.a)*py)<t.w*.6+10)v-=5}}
let bn=null,bd=260;for(const b of g.bean.concat(g.jar,g.it)){const d=Math.hypot(b.x-g.x,b.y-g.y);if(d<bd){bd=d;bn=b}}if(bn&&a>=0){const l=Math.hypot(bn.x-g.x,bn.y-g.y)||1;v+=(dx*(bn.x-g.x)+dy*(bn.y-g.y))/l*1.1}if(v>best){best=v;bx=dx;by=dy}}return[bx,by]}`;
exports.go = async (vp, o = {}) => {
  const p = await open('porridge-granny', vp, { ...o, hook: HOOK + BRAIN, ls: o.save ? { ttg_porridge_save: JSON.stringify({ tip: 2, ...o.save }), ...(o.ls || {}) } : o.ls }); p.setDefaultTimeout(8000);
  const cdp = await p.context().newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); let down = 0; const ox = vp.width / 2, oy = vp.height * .72;
  p.lift = async () => { if (down) { await T('touchEnd'); down = 0; } }; p.shot = n => process.env.OUT ? p.screenshot({ path: process.env.OUT + '/' + n + '.png' }) : 0;
  p.steer = async (x, y) => { if (!x && !y) return p.lift(); if (!down) { await T('touchStart', ox, oy); down = 1; await T('touchMove', ox + x * 12, oy + y * 12); } await T('touchMove', ox + x * 40, oy + y * 40); };
  p.has = s => p.locator(s.replace(/^\.pk/, '.sb.on .pk')).count(); p.a = async (a, w = 520) => { await p.waitForTimeout(w); await p.locator('#sbb [data-a="' + a + '"]').first().tap(); await p.waitForTimeout(120); };
  p.build = (fr, ps) => p.evaluate(([fr, ps]) => { fr.forEach(([k, l, e]) => { let f = Q.g.fr.find(q => q.k === k); if (!f) Q.g.fr.push(f = { k, l, e: 0, t: 0, x: 0, y: 0 }); f.l = l; f.e = e || 0; }); ps.forEach(([k, l]) => Q.g.ps.push({ k, l })); Q.stat(Q.g); }, [fr, ps]);
  // 결과 창이 뜰 때까지 진짜 터치로 논다. each(횟수)로 중간에 끼어들 수 있음
  p.fight = async (max = 200, each) => { const t0 = Date.now(); let i = 0, lv = 0; while (Date.now() - t0 < max * 1000) { if (await p.has('.pk')) { await p.lift(); await p.waitForTimeout(300); if (!lv++) await p.shot((o.name || '') + 'lv'); const ev = await p.has('.pk.ev'); await p.locator(ev ? '.sb.on .pk.ev' : '.sb.on .pk').first().tap({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(60); continue; } if (await p.has('.sb.on')) { if (await p.has('.pk')) continue; await p.lift(); return lv; } const d = await p.evaluate(() => Q.g && Q.g.st === 'go' && !Q.paused ? brain() : [0, 0]).catch(() => [0, 0]); await p.steer(d[0], d[1]); await p.waitForTimeout(70); i++; if (each && await each(i) === true) { await p.lift(); return lv; } } throw Error('시간 초과'); };
  return p;
};
