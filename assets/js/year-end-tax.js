(function () {
  "use strict";

  var donationEl = document.getElementById("donation");
  var grossEl = document.getElementById("gross");

  var d = {
    first: document.getElementById("d-first"),
    overNat: document.getElementById("d-over-nat"),
    overLocal: document.getElementById("d-over-local"),
    credit: document.getElementById("d-credit"),
    net: document.getElementById("d-net"),
    rate: document.getElementById("d-rate"),
    giftLimit: document.getElementById("d-gift-limit"),
    gift: document.getElementById("d-gift")
  };

  var c = {
    pension: document.getElementById("c-out-pension"),
    medical: document.getElementById("c-out-medical"),
    education: document.getElementById("c-out-education"),
    rent: document.getElementById("c-out-rent"),
    donation: document.getElementById("c-out-donation"),
    isa: document.getElementById("c-out-isa"),
    total: document.getElementById("c-out-total")
  };

  var s = {
    total: document.getElementById("s-total"),
    bar: document.getElementById("s-bar"),
    netLabel: document.getElementById("s-net-label"),
    donation: document.getElementById("s-donation"),
    checklist: document.getElementById("s-checklist"),
    gift: document.getElementById("s-gift"),
    net: document.getElementById("s-net")
  };

  var items = [
    { box: "c-pension", amount: "a-pension", key: "pension", out: "pension" },
    { box: "c-medical", amount: "a-medical", key: "medical", out: "medical" },
    { box: "c-education", amount: "a-education", key: "education", out: "education" },
    { box: "c-rent", amount: "a-rent", key: "rent", out: "rent" },
    { box: "c-donation", amount: "a-donation", key: "donation", out: "donation" }
  ];

  function won(n) { return Math.round(n).toLocaleString("ko-KR") + "원"; }
  function num(el) { return Math.max(0, parseInt((el && el.value) || "0", 10) || 0); }

  function calcDonation() {
    var D = num(donationEl);
    var firstBase = Math.min(D, 100000);
    var first = firstBase * 100 / 110;
    var over = Math.max(0, D - 100000);
    var nat = over * 0.4;
    var local = over * 0.04;
    var credit = first + nat + local;
    var net = D - credit;
    var rate = D > 0 ? (net / D) * 100 : 0;
    var giftLimit = D * 0.3;
    var gift = Math.min(giftLimit, 30000);

    d.first.textContent = won(first);
    d.overNat.textContent = won(nat);
    d.overLocal.textContent = won(local);
    d.credit.textContent = won(credit);
    d.net.textContent = won(net);
    d.rate.textContent = D > 0 ? rate.toFixed(1) + "%" : "-";
    d.giftLimit.textContent = won(giftLimit);
    d.gift.textContent = won(gift);

    return { credit: credit, net: net, gift: gift, amount: D, rate: rate };
  }

  function calcChecklist() {
    var gross = num(grossEl) * 10000; // 만원 단위 입력
    var lowIncome = gross > 0 ? gross <= 55000000 : true;
    var res = { pension: 0, medical: 0, education: 0, rent: 0, donation: 0, isa: 0 };

    var pensionBox = document.getElementById("c-pension");
    if (pensionBox && pensionBox.checked) {
      var pay = Math.min(num(document.getElementById("a-pension")), 9000000);
      res.pension = pay * (lowIncome ? 0.15 : 0.12);
    }
    var medicalBox = document.getElementById("c-medical");
    if (medicalBox && medicalBox.checked) {
      var med = num(document.getElementById("a-medical"));
      res.medical = Math.max(0, med - gross * 0.03) * 0.15;
    }
    var eduBox = document.getElementById("c-education");
    if (eduBox && eduBox.checked) {
      res.education = num(document.getElementById("a-education")) * 0.15;
    }
    var rentBox = document.getElementById("c-rent");
    if (rentBox && rentBox.checked) {
      var rent = Math.min(num(document.getElementById("a-rent")), 7500000);
      res.rent = rent * (lowIncome ? 0.17 : 0.15);
    }
    var donBox = document.getElementById("c-donation");
    if (donBox && donBox.checked) {
      res.donation = num(document.getElementById("a-donation")) * 0.15;
    }
    var isaBox = document.getElementById("c-isa");
    if (isaBox && isaBox.checked) {
      res.isa = 2000000 * 0.154;
    }

    c.pension.textContent = won(res.pension);
    c.medical.textContent = won(res.medical);
    c.education.textContent = won(res.education);
    c.rent.textContent = won(res.rent);
    c.donation.textContent = won(res.donation);
    c.isa.textContent = won(res.isa);

    var total = res.pension + res.medical + res.education + res.rent + res.donation + res.isa;
    c.total.textContent = won(total);
    return total;
  }

  function render() {
    var dres = calcDonation();
    var ctotal = calcChecklist();
    var total = dres.credit + ctotal;

    s.total.textContent = won(total);
    s.donation.textContent = won(dres.credit);
    s.checklist.textContent = won(ctotal);
    s.gift.textContent = won(dres.gift);
    s.net.textContent = won(dres.net);
    s.netLabel.textContent = won(dres.net);
    var pct = dres.amount > 0 ? Math.min(100, Math.round((dres.credit / dres.amount) * 100)) : 0;
    if (s.bar) s.bar.style.width = pct + "%";
  }

  document.querySelectorAll("[data-amount]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      donationEl.value = btn.getAttribute("data-amount");
      render();
    });
  });

  document.querySelectorAll("input").forEach(function (el) {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  render();
})();
