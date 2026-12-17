(function () {
  "use strict";

  var modeRadios = document.querySelectorAll('input[name="mode"]');
  var basisRadios = document.querySelectorAll('input[name="basis"]');
  var payEl = document.getElementById("pay");
  var payLabel = document.getElementById("pay-label");
  var familyEl = document.getElementById("family");
  var freeEl = document.getElementById("free-pay");
  var empFields = document.getElementById("employee-fields");
  var freeFields = document.getElementById("freelancer-fields");
  var empDetail = document.getElementById("employee-detail");
  var freeDetail = document.getElementById("freelancer-detail");
  var detailTitle = document.getElementById("detail-title");

  var r = {
    gross: document.getElementById("r-gross"),
    nps: document.getElementById("r-nps"),
    health: document.getElementById("r-health"),
    ltc: document.getElementById("r-ltc"),
    emp: document.getElementById("r-emp"),
    tax: document.getElementById("r-tax"),
    local: document.getElementById("r-local"),
    freeTax: document.getElementById("r-free-tax"),
    freeLocal: document.getElementById("r-free-local"),
    deduct: document.getElementById("r-deduct"),
    net: document.getElementById("r-net")
  };
  var s = {
    net: document.getElementById("s-net"),
    bar: document.getElementById("s-bar"),
    rate: document.getElementById("s-rate"),
    year: document.getElementById("s-year"),
    deduct: document.getElementById("s-deduct"),
    annual: document.getElementById("s-annual")
  };

  // 2026년 근로자 부담 요율
  var RATE = { nps: 0.0475, health: 0.03595, ltc: 0.1314, emp: 0.009 };
  var NPS_MIN = 410000, NPS_MAX = 6590000;

  function floor10(n) { return Math.floor(n / 10) * 10; }
  function won(n) { return Math.round(n).toLocaleString("ko-KR") + "원"; }
  function pick(radios, fallback) {
    var v = fallback;
    radios.forEach(function (x) { if (x.checked) v = x.value; });
    return v;
  }

  function earnedIncomeDeduction(gross) {
    var g = gross;
    if (g <= 5000000) return g * 0.7;
    if (g <= 15000000) return 3500000 + (g - 5000000) * 0.4;
    if (g <= 45000000) return 7500000 + (g - 15000000) * 0.15;
    if (g <= 100000000) return 12000000 + (g - 45000000) * 0.05;
    return 14750000 + (g - 100000000) * 0.02;
  }

  function progressiveTax(base) {
    if (base <= 14000000) return base * 0.06;
    if (base <= 50000000) return 840000 + (base - 14000000) * 0.15;
    if (base <= 88000000) return 6240000 + (base - 50000000) * 0.24;
    if (base <= 150000000) return 15360000 + (base - 88000000) * 0.35;
    if (base <= 300000000) return 37060000 + (base - 150000000) * 0.38;
    if (base <= 500000000) return 94060000 + (base - 300000000) * 0.4;
    if (base <= 1000000000) return 174060000 + (base - 500000000) * 0.42;
    return 384060000 + (base - 1000000000) * 0.45;
  }

  function salaryTaxCredit(computed, gross) {
    if (gross <= 33000000) return Math.min(computed * 0.55, 740000);
    if (gross <= 70000000) return Math.min(computed * 0.55, 660000);
    if (gross <= 120000000) return Math.min(computed * 0.30, 500000);
    return Math.min(computed * 0.30, 200000);
  }

  function calcEmployee(monthly, family) {
    var npsBase = Math.min(Math.max(Math.floor(monthly / 1000) * 1000, NPS_MIN), NPS_MAX);
    var nps = floor10(npsBase * RATE.nps);
    var health = floor10(monthly * RATE.health);
    var ltc = floor10(health * RATE.ltc);
    var emp = floor10(monthly * RATE.emp);

    var annual = monthly * 12;
    var earned = Math.max(0, annual - earnedIncomeDeduction(annual));
    var personal = Math.max(1, family) * 1500000;
    var pensionDed = nps * 12;
    var taxable = Math.max(0, earned - personal - pensionDed - 70000);
    var computed = progressiveTax(taxable);
    var credit = salaryTaxCredit(computed, annual);
    var decided = Math.max(0, computed - credit);
    var localAnnual = decided * 0.1;

    var taxM = Math.round(decided / 12);
    var localM = Math.round(localAnnual / 12);
    var deduct = nps + health + ltc + emp + taxM + localM;
    var net = monthly - deduct;

    return {
      monthly: monthly, nps: nps, health: health, ltc: ltc, emp: emp,
      tax: taxM, local: localM, deduct: deduct, net: net,
      annual: annual, annualNet: net * 12
    };
  }

  function render() {
    var mode = pick(modeRadios, "employee");
    var isEmployee = mode === "employee";
    empFields.classList.toggle("hidden", !isEmployee);
    freeFields.classList.toggle("hidden", isEmployee);
    empDetail.classList.toggle("hidden", !isEmployee);
    freeDetail.classList.toggle("hidden", isEmployee);
    detailTitle.textContent = isEmployee ? "공제 내역 (월)" : "원천징수 내역 (월)";

    var res;
    if (isEmployee) {
      var basis = pick(basisRadios, "year");
      payLabel.textContent = basis === "year" ? "연봉 (만원)" : "월급 (만원)";
      var val = Math.max(0, parseInt(payEl.value || "0", 10) || 0) * 10000;
      var monthly = basis === "year" ? Math.round(val / 12) : val;
      var family = parseInt(familyEl.value || "1", 10) || 1;
      res = calcEmployee(monthly, family);
      r.nps.textContent = "-" + won(res.nps);
      r.health.textContent = "-" + won(res.health);
      r.ltc.textContent = "-" + won(res.ltc);
      r.emp.textContent = "-" + won(res.emp);
      r.tax.textContent = "-" + won(res.tax);
      r.local.textContent = "-" + won(res.local);
      s.annual.textContent = won(res.annual);
    } else {
      var freeMonthly = Math.max(0, parseInt(freeEl.value || "0", 10) || 0) * 10000;
      var ft = Math.round(freeMonthly * 0.03);
      var fl = Math.round(freeMonthly * 0.003);
      res = {
        monthly: freeMonthly, deduct: ft + fl, net: freeMonthly - ft - fl,
        annual: freeMonthly * 12, annualNet: (freeMonthly - ft - fl) * 12
      };
      r.freeTax.textContent = "-" + won(ft);
      r.freeLocal.textContent = "-" + won(fl);
      s.annual.textContent = won(res.annual);
    }

    r.gross.textContent = won(res.monthly);
    r.deduct.textContent = "-" + won(res.deduct);
    r.net.textContent = won(res.net);
    s.net.textContent = won(res.net);
    s.year.textContent = won(res.annualNet);
    s.deduct.textContent = won(res.deduct);
    var rate = res.monthly > 0 ? (res.deduct / res.monthly) * 100 : 0;
    s.rate.textContent = rate.toFixed(1) + "%";
    if (s.bar) s.bar.style.width = Math.min(100, Math.round(rate)) + "%";
  }

  document.querySelectorAll("[data-pay]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var basis = pick(basisRadios, "year");
      var amount = parseInt(btn.getAttribute("data-pay"), 10);
      payEl.value = basis === "year" ? amount : Math.round(amount / 12);
      render();
    });
  });

  document.querySelectorAll("input").forEach(function (el) {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  render();
})();
