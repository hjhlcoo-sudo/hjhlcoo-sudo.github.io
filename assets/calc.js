/* 딱계산 — 계산 로직 (2026년 기준). 페이지와 테스트에서 같이 씀. */
(function (root) {
  'use strict';

  var RATES_2026 = {
    pension: 0.0475,          // 국민연금 근로자 부담 (전체 9.5%)
    pensionMin: 410000,       // 기준소득월액 하한 (2026.7~2027.6)
    pensionMax: 6590000,      // 기준소득월액 상한 (2026.7~2027.6)
    health: 0.03595,          // 건강보험 근로자 부담 (전체 7.19%)
    care: 0.1314,             // 장기요양 = 건강보험료 × 13.14%
    employ: 0.009,            // 고용보험 근로자 부담
    minWage: 10320,           // 2026 최저시급
    minWage2027: 10700        // 2027 최저시급 (고시 확정)
  };

  function floor10(n) { return Math.floor(n / 10 + 1e-9) * 10; }  // 부동소수 오차 보정

  /* 근로소득공제 */
  function earnedIncomeDeduction(gross) {
    var d;
    if (gross <= 5000000) d = gross * 0.7;
    else if (gross <= 15000000) d = 3500000 + (gross - 5000000) * 0.4;
    else if (gross <= 45000000) d = 7500000 + (gross - 15000000) * 0.15;
    else if (gross <= 100000000) d = 12000000 + (gross - 45000000) * 0.05;
    else d = 14750000 + (gross - 100000000) * 0.02;
    return Math.min(d, 20000000);
  }

  /* 종합소득세 기본세율 (누진공제) */
  function basicTax(base) {
    if (base <= 0) return 0;
    var b = [
      [14000000, 0.06, 0], [50000000, 0.15, 1260000], [88000000, 0.24, 5760000],
      [150000000, 0.35, 15440000], [300000000, 0.38, 19940000],
      [500000000, 0.40, 25940000], [1000000000, 0.42, 35940000], [Infinity, 0.45, 65940000]
    ];
    for (var i = 0; i < b.length; i++) if (base <= b[i][0]) return base * b[i][1] - b[i][2];
  }

  /* 근로소득세액공제 (한도 포함) */
  function earnedTaxCredit(calcTax, gross) {
    var c = calcTax <= 1300000 ? calcTax * 0.55 : 715000 + (calcTax - 1300000) * 0.3;
    var limit;
    if (gross <= 33000000) limit = 740000;
    else if (gross <= 70000000) limit = Math.max(740000 - (gross - 33000000) * 0.008, 660000);
    else if (gross <= 120000000) limit = Math.max(660000 - (gross - 70000000) * 0.5, 500000);
    else limit = Math.max(500000 - (gross - 120000000) * 0.5, 200000);
    return Math.min(c, limit);
  }

  /* 연봉 실수령액 (연말정산 기준 추정) */
  function salary(opts) {
    var R = RATES_2026;
    var annual = opts.annual;                      // 연봉(세전, 원)
    var nonTaxMonthly = opts.nonTaxMonthly || 0;   // 월 비과세(식대 등)
    var family = Math.max(1, opts.family || 1);    // 부양가족(본인 포함)
    var children = opts.children || 0;             // 8세 이상 20세 이하 자녀 수

    var monthly = annual / 12;
    var taxableMonthly = Math.max(0, monthly - nonTaxMonthly);
    var gross = taxableMonthly * 12;               // 총급여(과세)

    var pensionBase = Math.min(Math.max(taxableMonthly, R.pensionMin), R.pensionMax);
    var pension = floor10(pensionBase * R.pension);
    var health = floor10(taxableMonthly * R.health);
    var care = floor10(health * R.care);
    var employ = floor10(taxableMonthly * R.employ);

    // 연간 소득세 추정
    var earned = gross - earnedIncomeDeduction(gross);
    var personal = 1500000 * family;
    var pensionDed = pension * 12;
    var insDed = (health + care + employ) * 12;

    function taxWith(useIns) {
      var base = Math.max(0, earned - personal - pensionDed - (useIns ? insDed : 0));
      var t = basicTax(base);
      t -= earnedTaxCredit(t, gross);
      if (!useIns) t -= 130000;                    // 표준세액공제
      // 자녀세액공제: 1명 25만, 2명 55만, 3명 이상 55만 + 초과 1명당 40만 (2025 개정)
      var ch = children <= 0 ? 0 : children === 1 ? 250000 : children === 2 ? 550000 : 550000 + (children - 2) * 400000;
      t -= ch;
      return Math.max(0, t);
    }
    var annualTax = Math.min(taxWith(true), taxWith(false));
    var incomeTax = floor10(annualTax / 12);
    var localTax = floor10(incomeTax * 0.1);

    var deductions = pension + health + care + employ + incomeTax + localTax;
    return {
      monthly: Math.round(monthly),
      pension: pension, health: health, care: care, employ: employ,
      incomeTax: incomeTax, localTax: localTax,
      deductions: deductions,
      net: Math.round(monthly - deductions),
      netAnnual: Math.round(monthly - deductions) * 12
    };
  }

  /* 주휴수당 */
  function weeklyPay(opts) {
    var wage = opts.wage, hours = opts.weeklyHours;
    var eligible = hours >= 15;
    var holidayHours = eligible ? Math.min(hours, 40) / 40 * 8 : 0;
    var holidayPay = Math.round(holidayHours * wage);
    var weekBase = Math.round(hours * wage);
    var weeksPerMonth = 365 / 7 / 12;               // 약 4.345주
    return {
      eligible: eligible,
      holidayHours: Math.round(holidayHours * 100) / 100,
      holidayPay: holidayPay,
      weekBase: weekBase,
      weekTotal: weekBase + holidayPay,
      monthTotal: Math.round((hours + holidayHours) * weeksPerMonth * wage),
      monthHours: Math.round((hours + holidayHours) * weeksPerMonth * 10) / 10
    };
  }

  function daysBetween(a, b) { return Math.round((b - a) / 86400000); }
  function parseDate(s) { var p = s.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }

  /* 퇴직금: 평균임금 × 30 × 재직일수 / 365 */
  function severance(opts) {
    var start = parseDate(opts.start), end = parseDate(opts.end); // end = 퇴사일(마지막 근무 다음날)
    var workDays = daysBetween(start, end);
    var e = new Date(end), threeAgo = Date.UTC(e.getUTCFullYear(), e.getUTCMonth() - 3, e.getUTCDate());
    var periodDays = daysBetween(threeAgo, end);
    var wage3 = opts.monthlyWage * 3;
    var bonus3 = (opts.annualBonus || 0) * 3 / 12;
    var leave3 = (opts.annualLeavePay || 0) * 3 / 12;
    var avgDaily = (wage3 + bonus3 + leave3) / periodDays;
    var pay = avgDaily * 30 * workDays / 365;
    return {
      workDays: workDays,
      eligible: workDays >= 365,
      periodDays: periodDays,
      avgDaily: Math.round(avgDaily),
      pay: workDays >= 365 ? Math.round(pay) : 0,
      payIfEligible: Math.round(pay)
    };
  }

  /* 프리랜서 원천징수 (3.3% 또는 2.2%) */
  function freelancer(opts) {
    var rate = opts.rate === 2.2 ? 0.02 : 0.03;
    var gross;
    if (opts.mode === 'reverse') {
      // 실수령액 → 세전 역산 (절사 때문에 근사 후 보정)
      var net = opts.amount;
      gross = Math.round(net / (1 - rate * 1.1));
      for (var k = 0; k < 20; k++) {
        var r = freelancer({ amount: gross, rate: opts.rate, mode: 'forward' });
        if (r.net === net) break;
        gross += (net - r.net) > 0 ? 1 : -1;
      }
    } else gross = opts.amount;
    var it = floor10(gross * rate);
    var lt = floor10(it * 0.1);
    return { gross: gross, incomeTax: it, localTax: lt, tax: it + lt, net: gross - it - lt };
  }

  /* 만 나이 */
  function age(birth, ref) {
    var b = parseDate(birth), r = parseDate(ref);
    var bd = new Date(b), rd = new Date(r);
    var by = bd.getUTCFullYear(), ry = rd.getUTCFullYear();
    var man = ry - by;
    var hadBirthday = (rd.getUTCMonth() > bd.getUTCMonth()) ||
      (rd.getUTCMonth() === bd.getUTCMonth() && rd.getUTCDate() >= bd.getUTCDate());
    if (!hadBirthday) man -= 1;
    var nextYear = hadBirthday ? ry + 1 : ry;
    var next = Date.UTC(nextYear, bd.getUTCMonth(), bd.getUTCDate());
    var isToday = rd.getUTCMonth() === bd.getUTCMonth() && rd.getUTCDate() === bd.getUTCDate();
    return {
      man: man, yeon: ry - by, korean: ry - by + 1,
      daysToBirthday: isToday ? 0 : daysBetween(r, next),
      daysLived: daysBetween(b, r)
    };
  }

  /* 연차 일수 (근로기준법 제60조, 5인 이상 사업장) */
  function annualLeave(opts) {
    var s = new Date(parseDate(opts.start)), r = new Date(parseDate(opts.ref));
    var months = (r.getUTCFullYear() - s.getUTCFullYear()) * 12 + (r.getUTCMonth() - s.getUTCMonth());
    if (r.getUTCDate() < s.getUTCDate()) months -= 1;   // 만 개월 수
    if (months < 0) months = 0;
    var years = Math.floor(months / 12);
    var firstYear = Math.min(months, 11);               // 1년 미만: 개근한 달마다 1일, 최대 11일
    var thisYear = 0, next = 15;
    if (years >= 1) {
      thisYear = opts.attendance80 === false ? 0 : Math.min(15 + Math.floor((years - 1) / 2), 25);
    }
    next = Math.min(15 + Math.floor(years / 2), 25);   // 다음 입사기념일에 생길 연차
    var unused = Math.max(0, opts.unusedDays || 0);
    var dailyWage = (opts.hourlyWage || 0) * (opts.dailyHours || 8);
    return {
      months: months, years: years,
      firstYearDays: years >= 1 ? 11 : firstYear,
      thisYearDays: thisYear,
      nextYearDays: next,
      leavePay: Math.round(unused * dailyWage),
      dailyWage: Math.round(dailyWage)
    };
  }

  /* 시급 ↔ 월급 ↔ 연봉 (주휴 포함) */
  function wageConvert(opts) {
    var h = opts.weeklyHours, holiday = h >= 15 ? Math.min(h, 40) / 40 * 8 : 0;
    var monthHours = Math.round((h + holiday) * 365 / 7 / 12); // 주 40시간이면 209시간
    var hourly;
    if (opts.from === 'hourly') hourly = opts.amount;
    else if (opts.from === 'monthly') hourly = opts.amount / monthHours;
    else hourly = opts.amount / 12 / monthHours;
    var monthly = hourly * monthHours;
    return {
      monthHours: monthHours, holidayHours: Math.round(holiday * 100) / 100,
      hourly: Math.round(hourly), monthly: Math.round(monthly), annual: Math.round(monthly * 12),
      belowMin: hourly < RATES_2026.minWage - 0.5
    };
  }

  /* 실업급여 (구직급여, 2026.1.1 이후 퇴사자) */
  var UI_DAYS = { under50: [120, 150, 180, 210, 240], over50: [120, 180, 210, 240, 270] };
  function unemployment(opts) {
    var avgDaily = opts.wage3 / opts.days3;               // 퇴사 전 3개월 임금총액 ÷ 그 기간 일수
    var upper = 68100;
    var lower = Math.round(RATES_2026.minWage * 0.8 * Math.min(opts.dailyHours || 8, 8));
    var raw = avgDaily * 0.6;
    var daily = Math.min(Math.max(raw, lower), upper);
    var y = opts.insuredYears, col = y < 1 ? 0 : y < 3 ? 1 : y < 5 ? 2 : y < 10 ? 3 : 4;
    var totalDays = UI_DAYS[opts.over50 ? 'over50' : 'under50'][col];
    daily = Math.floor(daily);
    return {
      avgDaily: Math.round(avgDaily), raw: Math.round(raw), daily: daily,
      cappedBy: raw > upper ? 'upper' : raw < lower ? 'lower' : '',
      lower: lower, upper: upper, totalDays: totalDays,
      monthly: daily * 30, total: daily * totalDays
    };
  }

  /* 대출 이자 — 원리금균등 / 원금균등 / 만기일시 (월 단위, 연이율 %) */
  function loan(opts) {
    var P = opts.principal, n = Math.max(1, Math.round(opts.months)), r = opts.rate / 100 / 12;
    var rows = [], bal = P, totalInt = 0, i, pay, int, prin;
    for (i = 1; i <= n; i++) {
      int = bal * r;
      if (opts.method === 'equal') {            // 원리금균등
        pay = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
        prin = pay - int;
      } else if (opts.method === 'principal') { // 원금균등
        prin = P / n; pay = prin + int;
      } else {                                  // 만기일시
        prin = i === n ? P : 0; pay = prin + int;
      }
      if (i === n) { prin = bal; pay = prin + int; }
      bal -= prin; totalInt += int;
      rows.push({ no: i, pay: Math.round(pay), principal: Math.round(prin), interest: Math.round(int), balance: Math.max(0, Math.round(bal)) });
    }
    return { rows: rows, firstPay: rows[0].pay, lastPay: rows[n - 1].pay,
      totalInterest: Math.round(totalInt), totalPay: Math.round(P + totalInt) };
  }

  /* 부가세 10% — 공급가액 ↔ 합계금액 */
  function vat(opts) {
    var supply, tax;
    if (opts.from === 'supply') { supply = Math.round(opts.amount); tax = Math.floor(supply * 0.1); }
    else { supply = Math.round(opts.amount / 1.1); tax = Math.round(opts.amount) - supply; }
    return { supply: supply, tax: tax, total: supply + tax };
  }

  /* 평 ↔ 제곱미터 (1평 = 400/121 ㎡) */
  var PYEONG = 400 / 121;
  function area(opts) {
    var m2 = opts.from === 'pyeong' ? opts.value * PYEONG : opts.value;
    return { m2: Math.round(m2 * 100) / 100, pyeong: Math.round(m2 / PYEONG * 100) / 100 };
  }

  /* 자동차세 — 비영업용 승용차 (지방세법 제127조, 시행령 제122조·제125조)
     cc당 세액 1000cc 이하 80원 / 1600cc 이하 140원 / 초과 200원, 전기·수소 연 10만 원
     차령 3년차부터 기분마다 5%씩 경감(최대 50%), 지방교육세 30%
     연납 공제 = 연세액 × 5% × (납부기한 다음 날~12월 31일 일수 ÷ 그해 일수) */
  function carTax(opts) {
    var year = opts.taxYear, ev = opts.type === 'ev', cc = Math.max(0, Math.round(opts.cc || 0));
    var perCc = cc <= 1000 ? 80 : cc <= 1600 ? 140 : 200;
    var base = ev ? 100000 : cc * perCc;               // 경감 전 연세액
    var ry = opts.regYear, rm = opts.regMonth;
    var age2 = year - ry + 1;                          // 2기분 차령
    var age1 = rm >= 7 ? age2 - 1 : age2;              // 7~12월 등록이면 1기분은 1년 적게
    function cut(age) { return ev || age < 3 ? 0 : Math.min(age - 2, 10) * 0.05; }
    var r1 = cut(age1), r2 = cut(age2);
    var h1 = floor10(base / 2 * (1 - r1)), h2 = floor10(base / 2 * (1 - r2));
    var e1 = floor10(h1 * 0.3), e2 = floor10(h2 * 0.3);
    var annual = h1 + h2, edu = e1 + e2;
    var lastDay = { 1: 31, 3: 31, 6: 30, 9: 30 }[opts.payMonth];
    var discount = 0, paid = annual + edu, rate = 0, days = 0;
    if (lastDay) {
      var yearDays = Math.round((Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000);
      days = Math.round((Date.UTC(year + 1, 0, 1) - Date.UTC(year, opts.payMonth - 1, lastDay + 1)) / 86400000);
      rate = (opts.rate == null ? 0.05 : opts.rate) * days / yearDays;
      discount = annual * rate;
      var t = floor10(annual - discount);
      paid = t + floor10(t * 0.3);
    }
    return {
      perCc: ev ? 0 : perCc, base: base, age1: age1, age2: age2, cut1: r1, cut2: r2,
      half1: h1 + e1, half2: h2 + e2, carTax: annual, edu: edu, total: annual + edu,
      days: days, discountRate: Math.round(rate * 10000) / 100, discount: Math.round(discount),
      paid: paid, saved: annual + edu - paid, newCar: ry >= year
    };
  }

  /* 근로계약서: 하루 근로시간 (자정 넘김 허용, 휴게 제외) */
  function workHours(start, end, breakMin) {
    var t = function (v) { var p = String(v || '').split(':'); return p.length < 2 ? NaN : (+p[0]) * 60 + (+p[1]); };
    var s = t(start), e = t(end);
    if (isNaN(s) || isNaN(e)) return 0;
    if (e <= s) e += 1440;
    return Math.max(0, (e - s - (breakMin || 0)) / 60);
  }

  /* 근로계약서: 주 근로시간·주휴·최저임금 확인 (근로 시작일 기준 연도 최저시급) */
  function contractCheck(opts) {
    var days = opts.days || [];                    // [{start,end,brk}]
    var weekly = 0;
    var breakShort = false;                        // 4시간에 30분, 8시간에 1시간 이상 휴게
    days.forEach(function (d) {
      var h = workHours(d.start, d.end, d.brk), b = d.brk || 0;
      weekly += h;
      if ((h >= 8 && b < 60) || (h >= 4 && b < 30)) breakShort = true;
    });
    weekly = Math.round(weekly * 100) / 100;
    var minWage = opts.start && opts.start >= '2027-01-01' ? RATES_2026.minWage2027 : RATES_2026.minWage;
    var holiday = weekly >= 15 ? Math.min(weekly, 40) / 40 * 8 : 0;
    var monthHours = Math.round((weekly + holiday) * 365 / 7 / 12);
    var hourly = opts.payType === 'monthly' ? (monthHours ? opts.amount / monthHours : 0) : opts.amount;
    return {
      weeklyHours: weekly, holidayPay: weekly >= 15, monthHours: monthHours, minWage: minWage,
      hourly: Math.round(hourly), minMonthly: Math.round(minWage * monthHours),
      over52: weekly > 52, breakShort: breakShort, belowMin: opts.amount > 0 && hourly < minWage - 0.5
    };
  }


  /* 예금·적금 이자 (단리/월복리, 이자소득세 15.4% 또는 비과세) */
  function savings(opts) {
    var amt = opts.amount || 0, n = Math.max(0, Math.round(opts.months || 0)), r = (opts.rate || 0) / 100, m = r / 12;
    var principal, interest;
    if (opts.kind === 'deposit') {                 // 예금: 처음에 한 번 넣음
      principal = amt;
      interest = opts.compound ? amt * (Math.pow(1 + m, n) - 1) : amt * r * n / 12;
    } else {                                       // 적금: 매달 같은 금액 납입 (월초)
      principal = amt * n;
      if (opts.compound) { interest = 0; for (var k = 1; k <= n; k++) interest += amt * (Math.pow(1 + m, k) - 1); }
      else interest = amt * m * n * (n + 1) / 2;
    }
    interest = Math.floor(interest);
    var taxRate = opts.taxFree ? 0 : 0.154;
    var tax = opts.taxFree ? 0 : floor10(interest * 0.14) + floor10(floor10(interest * 0.14) * 0.1);
    return { principal: principal, interest: interest, tax: tax, taxRate: taxRate,
      net: interest - tax, total: principal + interest - tax,
      effRate: principal ? Math.round((interest - tax) / principal * 10000) / 100 : 0 };
  }

  /* 날짜 계산: 두 날짜 사이 / N일 뒤 (첫날 포함 옵션) */
  function validDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }
  function dateDiff(a, b, includeFirst) {
    if (!validDate(a) || !validDate(b)) return null;
    var days = Math.round((parseDate(b) - parseDate(a)) / 86400000);
    var shown = includeFirst ? days + (days >= 0 ? 1 : -1) : days;
    var abs = Math.abs(days);
    return { days: days, shown: shown, weeks: Math.floor(abs / 7), restDays: abs % 7 };
  }
  function dateAdd(a, n, includeFirst) {
    if (!validDate(a)) return null;
    var off = includeFirst ? (n > 0 ? n - 1 : n < 0 ? n + 1 : 0) : n;
    var r = new Date(parseDate(a) + off * 86400000);
    var z = function (x) { return (x < 10 ? '0' : '') + x; };
    var w = '일월화수목금토'.charAt(r.getUTCDay());
    return { date: r.getUTCFullYear() + '-' + z(r.getUTCMonth() + 1) + '-' + z(r.getUTCDate()), weekday: w };
  }

  /* 퍼센트 계산 */
  function percent(mode, a, b) {
    var r2 = function (x) { return Math.round(x * 10000) / 10000; };
    switch (mode) {
      case 'of': return r2(a * b / 100);                       // a의 b%
      case 'ratio': return b ? r2(a / b * 100) : null;          // a는 b의 몇 %
      case 'change': return a ? r2((b - a) / Math.abs(a) * 100) : null; // a→b 증감률
      case 'up': return r2(a * (1 + b / 100));                  // a에서 b% 증가
      case 'down': return r2(a * (1 - b / 100));                // a에서 b% 감소
    }
    return null;
  }

  /* 연말정산 환급 예상 (2026년 귀속, 2027년 1~2월 정산)
     신용카드: 총급여 25% 초과분, 신용 15% / 체크·현금 30% / 전통시장·대중교통 40%
       기본한도 7천 이하 300만(자녀 1명 350, 2명+ 400), 초과 250만(275, 300) — 조특법 §126의2 (2026.1.1 사용분부터)
       추가한도(전통시장·대중교통) 7천 이하 300만, 초과 200만
     자녀세액공제 1명 25만, 2명 55만, 3명+ 1명당 40만 추가 / 출산 첫째 30·둘째 50·셋째+ 70 / 결혼 50만(2024~2026 혼인신고)
     연금저축+IRP 900만 한도 15%(총급여 5,500만 이하) 또는 12% / 월세 1,000만 한도 17%(5,500만 이하) 또는 15%, 총급여 8천 이하
     표준세액공제 13만은 보험료 소득공제·특별세액공제·월세 공제를 안 받을 때만 — 둘 중 유리한 쪽 */
  function yearEndTax(o) {
    var R = RATES_2026, g = Math.max(0, o.gross || 0), v = function (x) { return Math.max(0, x || 0); };
    var family = Math.max(1, o.family || 1), kidsCard = v(o.kidsCard), kidsCredit = v(o.kidsCredit);
    var m = g / 12;
    var pension = o.pensionPaid != null ? v(o.pensionPaid)
      : floor10(Math.min(Math.max(m, R.pensionMin), R.pensionMax) * R.pension) * 12;
    var h = floor10(m * R.health);
    var ins4 = o.insPaid != null ? v(o.insPaid) : (h + floor10(h * R.care) + floor10(m * R.employ)) * 12;
    var earned = g - earnedIncomeDeduction(g);
    var personal = 1500000 * family;

    // 신용카드 등 소득공제
    var credit = v(o.credit), debit = v(o.debit), market = v(o.market);
    var spend = credit + debit + market, threshold = g * 0.25, rem = threshold;
    var cEx = Math.max(0, credit - rem); rem = Math.max(0, rem - credit);
    var dEx = Math.max(0, debit - rem); rem = Math.max(0, rem - debit);
    var mEx = Math.max(0, market - rem);
    var raw = cEx * 0.15 + dEx * 0.30 + mEx * 0.40;
    var low = g <= 70000000;
    var kidAdd = kidsCard >= 2 ? 2 : kidsCard;
    var baseLimit = (low ? 3000000 : 2500000) + kidAdd * (low ? 500000 : 250000);
    var basic = Math.min(raw, baseLimit);
    var extra = Math.min(raw - basic, mEx * 0.40, low ? 3000000 : 2000000);
    var card = Math.floor(basic + extra);
    // 주택청약종합저축 (총급여 7천 이하 무주택 세대주, 연 300만 한도 40%)
    var house = low ? Math.floor(Math.min(v(o.housing), 3000000) * 0.4) : 0;
    var otherDed = Math.min(card + house, 25000000);   // 소득공제 종합한도

    // 세액공제 (특별 여부와 상관없는 것)
    var n = kidsCredit, childC = n <= 0 ? 0 : n === 1 ? 250000 : n === 2 ? 550000 : 550000 + (n - 2) * 400000;
    var birthC = [0, 300000, 500000, 700000][Math.min(3, v(o.birth))];
    var marryC = o.married ? 500000 : 0;
    var pensionC = Math.floor(Math.min(v(o.pensionSave), 9000000) * (g <= 55000000 ? 0.15 : 0.12));
    // 특별세액공제 + 월세
    var insC = Math.floor(Math.min(v(o.insurance), 1000000) * 0.12);
    var medC = Math.floor(Math.min(Math.max(0, v(o.medical) - g * 0.03), 7000000) * 0.15);
    var eduC = Math.floor(v(o.education) * 0.15);
    var don = v(o.donation), donC = Math.floor(Math.min(don, 10000000) * 0.15 + Math.max(0, don - 10000000) * 0.30);
    var rentC = g <= 80000000 ? Math.floor(Math.min(v(o.rent), 10000000) * (g <= 55000000 ? 0.17 : 0.15)) : 0;
    var special = insC + medC + eduC + donC + rentC;

    function calc(useSpecial) {
      var base = Math.max(0, Math.floor(earned - personal - pension - (useSpecial ? ins4 : 0) - otherDed));
      var t = Math.floor(basicTax(base));
      var ec = Math.floor(earnedTaxCredit(t, g));
      var credits = ec + childC + birthC + marryC + pensionC + (useSpecial ? special : 130000);
      return { base: base, calcTax: t, earnedCredit: ec, credits: credits, tax: Math.max(0, t - credits), useSpecial: useSpecial };
    }
    var a = calc(true), b = calc(false), best = b.tax < a.tax ? b : a;
    var decided = best.tax, local = floor10(decided * 0.1);
    var est = o.withheld == null;
    var withheld = est ? salary({ annual: g, family: family, children: kidsCredit }).incomeTax * 12 : v(o.withheld);
    var withheldLocal = floor10(withheld * 0.1);
    return {
      gross: g, earnedIncome: earned, personal: personal, pension: pension, ins4: ins4,
      spend: spend, threshold: Math.round(threshold), toThreshold: Math.max(0, Math.round(threshold - spend)),
      card: card, cardLimit: baseLimit, housing: house,
      taxBase: best.base, calcTax: best.calcTax, earnedCredit: best.earnedCredit,
      childCredit: childC, birthCredit: birthC, marryCredit: marryC, pensionCredit: pensionC,
      insCredit: insC, medCredit: medC, eduCredit: eduC, donCredit: donC, rentCredit: rentC,
      specialTotal: special, standard: !best.useSpecial,
      decided: decided, local: local, withheld: withheld, withheldLocal: withheldLocal, withheldEstimated: est,
      refund: withheld - decided, refundLocal: withheldLocal - local,
      refundTotal: (withheld - decided) + (withheldLocal - local),
      effRate: g ? Math.round((decided + local) / g * 1000) / 10 : 0
    };
  }

  var api = { RATES_2026: RATES_2026, yearEndTax: yearEndTax, carTax: carTax, salary: salary, weeklyPay: weeklyPay, severance: severance,
    freelancer: freelancer, age: age, earnedIncomeDeduction: earnedIncomeDeduction, basicTax: basicTax,
    annualLeave: annualLeave, wageConvert: wageConvert, unemployment: unemployment, parseDate: parseDate,
    loan: loan, vat: vat, area: area, workHours: workHours, contractCheck: contractCheck,
    savings: savings, dateDiff: dateDiff, dateAdd: dateAdd, percent: percent };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Calc = api;
})(this);
