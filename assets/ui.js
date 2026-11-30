/* 딱계산 — 공통 UI 도우미 */
(function () {
  'use strict';
  window.won = function (n) { return Math.round(n).toLocaleString('ko-KR') + '원'; };
  window.num = function (el) { return Number(String(el.value).replace(/[^0-9.]/g, '')) || 0; };

  // 금액 입력칸: 입력 중 천 단위 콤마
  document.querySelectorAll('input[data-money]').forEach(function (el) {
    el.setAttribute('inputmode', 'numeric');
    el.addEventListener('input', function () {
      var v = el.value.replace(/[^0-9]/g, '');
      el.value = v ? Number(v).toLocaleString('ko-KR') : '';
      var out = document.getElementById(el.id + '-kr');
      if (out) out.textContent = v ? koreanUnit(Number(v)) : '';
    });
  });

  // 금액을 "3,500만 원" 식으로
  function koreanUnit(n) {
    if (n >= 100000000) {
      var eok = Math.floor(n / 100000000), man = Math.floor((n % 100000000) / 10000);
      return eok + '억' + (man ? ' ' + man.toLocaleString('ko-KR') + '만' : '') + ' 원';
    }
    if (n >= 10000) return Math.floor(n / 10000).toLocaleString('ko-KR') + '만' + (n % 10000 ? ' ' + (n % 10000).toLocaleString('ko-KR') : '') + ' 원';
    return n.toLocaleString('ko-KR') + ' 원';
  }
  window.koreanUnit = koreanUnit;

  // 토글 버튼
  document.querySelectorAll('.seg').forEach(function (seg) {
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      seg.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      seg.dataset.value = b.dataset.value;
      seg.dispatchEvent(new Event('change'));
    });
  });

  window.todayStr = function () {
    var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  };
})();
