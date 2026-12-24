/* 딱계산 미니게임 공통 도우미: 기록 저장, 효과음, 시작·종료 화면, 공유 */
(function () {
  'use strict';
  var G = window.G = {};
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  G.store = store;

  // 최고 기록 (higher=true 이면 클수록 좋음, false 면 작을수록 좋음)
  G.best = function (key) { var v = store.get('ttg_best_' + key); return v === null ? null : Number(v); };
  G.saveBest = function (key, v, higher) {
    var b = G.best(key);
    var better = b === null || (higher === false ? v < b : v > b);
    if (better) store.set('ttg_best_' + key, String(v));
    return better;
  };

  // 효과음 (Web Audio, 파일 없음)
  var ctx = null, muted = store.get('ttg_mute') === '1';
  var muteBtn = document.getElementById('gmute');
  function paintMute() { if (muteBtn) muteBtn.textContent = muted ? '🔇' : '🔊'; }
  paintMute();
  // 광고·백그라운드·무음 모드 동안 잠시 조용히 (이용자의 소리 설정은 그대로)
  var hush = false; G.hush = function (on) { hush = !!on; if (ctx) { if (hush) ctx.suspend(); else ctx.resume(); } };
  if (muteBtn) muteBtn.addEventListener('click', function () {
    muted = !muted; store.set('ttg_mute', muted ? '1' : '0'); paintMute();
  });
  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended' && !hush) ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slide) {
    if (muted || hush) return; var a = ac(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(vol || 0.15, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  // 게임별 전용 소리를 만들 때 쓰는 재료 (when = 몇 초 뒤에 낼지)
  G.tone = function (freq, dur, type, vol, slide, when) {
    if (when) setTimeout(function () { tone(freq, dur, type, vol, slide); }, when * 1000); else tone(freq, dur, type, vol, slide);
  };
  var nbuf = null;
  G.noise = function (dur, vol, filter, freq, slide) { // 바스락·지글 같은 잡음 계열
    if (muted || hush) return; var a = ac(); if (!a) return;
    if (!nbuf) { nbuf = a.createBuffer(1, a.sampleRate, a.sampleRate); var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
    s.buffer = nbuf; s.loop = true; f.type = filter || 'bandpass'; f.frequency.setValueAtTime(freq || 1500, t);
    if (slide) f.frequency.exponentialRampToValueAtTime(Math.max(40, (freq || 1500) * slide), t + dur);
    g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.02);
  };
  G.sfx = function (name, n) {
    switch (name) {
      case 'tap': tone(660, 0.07, 'triangle', 0.12); break;
      case 'pop': tone(440 + (n || 0) * 40, 0.12, 'sine', 0.16, 1.6); break;
      case 'good': tone(880, 0.09, 'square', 0.06); setTimeout(function () { tone(1320, 0.12, 'square', 0.05); }, 70); break;
      case 'hit': tone(180, 0.25, 'sawtooth', 0.14, 0.4); break;
      case 'over': tone(392, 0.16, 'triangle', 0.14); setTimeout(function () { tone(311, 0.16, 'triangle', 0.14); }, 150); setTimeout(function () { tone(233, 0.35, 'triangle', 0.14); }, 300); break;
      case 'win': [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { tone(f, 0.18, 'triangle', 0.13); }, i * 90); }); break;
      case 'eat': tone(520, 0.08, 'square', 0.07, 1.5); break;
      case 'tick': tone(1000, 0.03, 'square', 0.04); break;
    }
  };
  G.vibrate = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };

  // 시작·결과 화면
  var ov = document.getElementById('ov'), ovt = document.getElementById('ovt'), ovs = document.getElementById('ovs');
  var ovbtn = document.getElementById('ovbtn'), ovshare = document.getElementById('ovshare');
  var onBtn = null, shareText = '';
  G.show = function (o) {
    ovt.textContent = o.title || '';
    ovs.innerHTML = o.sub || '';
    ovbtn.textContent = o.btn || '시작';
    onBtn = o.onStart || null;
    shareText = o.share || '';
    ovshare.hidden = !shareText;
    ov.classList.add('on');
  };
  G.hide = function () { ov.classList.remove('on'); };
  G.isOpen = function () { return ov.classList.contains('on'); };
  ovbtn.addEventListener('click', function (e) { e.stopPropagation(); ac(); G.hide(); if (onBtn) onBtn(); });
  ovshare.addEventListener('click', function (e) {
    e.stopPropagation();
    var url = location.href.split('#')[0];
    if (navigator.share) { navigator.share({ title: document.title, text: shareText, url: url }).catch(function () {}); return; }
    var txt = shareText + ' ' + url;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { ovshare.textContent = '링크 복사됨!'; }, function () {});
  });
  ['touchstart', 'pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, ac, { once: true, passive: true }); });

  // 화면 가운데 짧은 글자 효과
  G.toast = function (text, ms) {
    var st = document.getElementById('stage'); var t = st.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; st.appendChild(t); }
    t.textContent = text; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, ms || 700);
  };

  // 캔버스를 무대 크기 × 화면 배율로 맞춤
  G.fitCanvas = function (cv) {
    var st = document.getElementById('stage'), r = st.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: r.width, h: r.height, c: c };
  };

  // 게임 중 페이지 스크롤 방지 (무대 안에서만)
  var stage = document.getElementById('stage');
  if (stage) stage.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
})();
