/* 게임 소리·글꼴 묶음 (만드는 법: _src/media/README.md). 글꼴 주아: Copyright 2018 The Jua Project Authors, SIL Open Font License 1.1 (scripts.sil.org/OFL). 효과음: CC0 1.0. 소리를 못 쓰는 기기에서는 false를 돌려줘 게임이 예전 방식으로 낸다 */
(function () {
  'use strict'; /*DATA*/
  var G = window.G, a = null, B = {}, last = {}, loops = {}, hush = false, muted = G.store.get('ttg_mute') === '1', mg = null, cur = null, want = null, mb = {};
  function raw(s) { var t = atob(s), n = t.length, u = new Uint8Array(n); while (n--) u[n] = t.charCodeAt(n); return u.buffer; }
  if (FONT && window.FontFace) { try { var f = new FontFace('GameFont', raw(FONT), { weight: '100 900' }); f.load().then(function () { document.fonts.add(f); document.documentElement.classList.add('gf'); }, function () {}); } catch (e) {} }
  function dec(b, ok) { try { var p = a.decodeAudioData(b, ok, function () {}); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  function init() {
    if (a) { if (a.state === 'suspended' && !hush) a.resume(); return; }
    try { a = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    Object.keys(SND).forEach(function (k) { B[k] = []; SND[k].forEach(function (s) { dec(raw(s), function (b) { B[k].push(b); }); }); }); SND = {}; if (want) G.music(want);
  }
  ['touchstart', 'pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, init, { passive: true, capture: true }); });
  var quiet = function () { return muted || hush; };
  // 한 번 내기: 크기 v, 빠르기 r(높낮이), 여러 개면 번갈아. gap초 안에 또 부르면 건너뜀(소리는 난 것으로 침)
  G.snd = function (n, v, r, gap, when) {
    if (!a || !B[n] || !B[n].length) return false; if (quiet() || a.state !== 'running') return true; var t = a.currentTime; if (gap && t - (last[n] || -9) < gap) return true; last[n] = t;
    var s = a.createBufferSource(), g = a.createGain(); s.buffer = B[n][Math.random() * B[n].length | 0]; s.playbackRate.value = r || 1; g.gain.value = (v === undefined ? 1 : v) * (VOL[n] || .5); s.connect(g); g.connect(a.destination); s.start(t + (when || 0)); return true;
  };
  // 이어지는 소리(물 흐름 등): 매 프레임 크기를 알려 준다. 0이면 조용
  G.flow = function (n, v, r) {
    if (!a || !B[n] || !B[n].length) return false; var l = loops[n]; if (!l) { if (v <= .001) return true; l = loops[n] = { s: a.createBufferSource(), g: a.createGain() }; l.s.buffer = B[n][0]; l.s.loop = true; l.g.gain.value = 0; l.s.connect(l.g); l.g.connect(a.destination); l.s.start(); }
    l.g.gain.setTargetAtTime(quiet() ? 0 : v * (VOL[n] || .5), a.currentTime, .12); if (r) l.s.playbackRate.setTargetAtTime(r, a.currentTime, .2); return true;
  };
  function mvol() { if (mg) mg.gain.setTargetAtTime(quiet() || !want ? 0 : MUS[want] || .3, a.currentTime, .15); }
  // 배경 음악: 이름을 주면 그 곡으로 바꾸고, null이면 멈춤. 파일을 못 읽으면 false
  G.music = function (n) {
    want = n; if (!a) return !!MUS[n]; if (!n) { mvol(); return true; } if (cur === n) { mvol(); return true; } if (mb[n] === 0) return false;
    if (!mb[n]) { mb[n] = 1; mus(n).then(function (b) { a.decodeAudioData(b, function (d) { mb[n] = d; if (want === n) G.music(n); }, function () { mb[n] = 0; }); }).catch(function () { mb[n] = 0; setTimeout(function () { mb[n] = undefined; }, 20000); }); return true; }
    if (mb[n] === 1) return true; if (mg) { var og = mg, os = mg.src; og.gain.setTargetAtTime(0, a.currentTime, .25); setTimeout(function () { try { os.stop(); } catch (e) {} og.disconnect(); }, 1500); }
    mg = a.createGain(); mg.gain.value = 0; var s = mg.src = a.createBufferSource(); s.buffer = mb[n]; s.loop = true; s.connect(mg); mg.connect(a.destination); s.start(); cur = n; mvol(); return true;
  };
  // 음악 파일은 켜자마자 차례로 받아 둔다(그 뒤 인터넷이 끊겨도 나오게)
  var pre = {}; function get(n) { return pre[n] || (pre[n] = window.MUSD && MUSD[n] ? Promise.resolve(raw(MUSD[n])) : fetch(n + '.ogg').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(function () { delete pre[n]; return null; })); }
  function mus(n) { return get(n).then(function (b) { if (!b) throw 0; return b.slice(0); }); }
  Object.keys(MUS).reduce(function (p, n) { return p.then(function () { return get(n); }); }, Promise.resolve());
  // 겹쳐 도는 음악: 같은 길이의 여러 겹을 한꺼번에 돌리고 겹마다 크기(0~1)를 준다. 매 프레임 불러도 됨
  var sg = null, sL = 0;
  G.stems = function (ns, vs) {
    if (!a) return; if (!sg) { sg = {}; ns.forEach(function (n) { mus(n).then(function (b) { a.decodeAudioData(b, function (d) { mb[n] = d; if (++sL === ns.length) { var t = a.currentTime + .08; ns.forEach(function (k) { var s = a.createBufferSource(), g = a.createGain(); s.buffer = mb[k]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(a.destination); s.start(t); sg[k] = g; }); } }, function () {}); }).catch(function () {}); }); }
    ns.forEach(function (n, i) { if (sg[n]) sg[n].gain.setTargetAtTime(quiet() ? 0 : vs[i] * (MUS[n] || .3), a.currentTime, .9); });
  };
  var gm = document.getElementById('gmute'); if (gm) gm.addEventListener('click', function () { setTimeout(function () { muted = G.store.get('ttg_mute') === '1'; if (a) mvol(); }, 0); });
  var oh = G.hush; G.hush = function (on) { hush = !!on; if (a) { if (hush) a.suspend(); else a.resume(); } oh(on); };
  document.addEventListener('visibilitychange', function () { if (!a) return; if (document.hidden) a.suspend(); else if (!hush) a.resume(); });
  // 공용 소리 이름이 묶음에 있으면 그것으로
  var os = G.sfx; G.sfx = function (n, k) { if (!G.snd(n)) os(n, k); };
  G.media = function () { return { a: a, B: B, cur: cur, mb: mb, last: last, want: want }; };
})();
