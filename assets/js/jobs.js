/* /jobs/ 끌림픽 채용관: 카테고리 탭 · 실시간 검색 · 필터 (ES5) */
(function () {
  var grid = document.getElementById("jobs-grid");
  if (!grid) return;

  var cards = [].slice.call(grid.querySelectorAll(".jcard"));
  var tabs = [].slice.call(document.querySelectorAll(".jtab"));
  var empChips = [].slice.call(document.querySelectorAll(".jchip[data-emp]"));
  var urgentBtn = document.querySelector(".jurgent");
  var regionSel = document.getElementById("jregion");
  var input = document.getElementById("jq");
  var countEl = document.getElementById("jobs-count");
  var emptyEl = document.getElementById("jobs-empty");
  var toggle = document.getElementById("jfilter-toggle");
  var filters = document.getElementById("jfilters");
  var reset = document.getElementById("jreset");

  var total = cards.length;
  var urgentTotal = 0;
  var state = { group: "all", emp: "all", region: "전체 지역", urgent: false, q: "" };
  var i;

  for (i = 0; i < cards.length; i += 1) {
    if (cards[i].getAttribute("data-urgent") === "1") urgentTotal += 1;
  }

  function attr(card, name) {
    return card.getAttribute(name) || "";
  }

  function matches(card) {
    if (state.group !== "all" && attr(card, "data-group") !== state.group) return false;
    if (state.emp !== "all" && attr(card, "data-emp") !== state.emp) return false;
    if (state.urgent && attr(card, "data-urgent") !== "1") return false;
    if (state.region !== "전체 지역") {
      var regions = attr(card, "data-region").split("|");
      if (regions.indexOf(state.region) < 0) return false;
    }
    if (state.q) {
      var hay = attr(card, "data-search");
      if (hay.indexOf(state.q) < 0) return false;
    }
    return true;
  }

  function isFiltered() {
    return state.group !== "all" || state.emp !== "all" || state.urgent ||
      state.region !== "전체 지역" || state.q !== "";
  }

  function apply() {
    var shown = 0;
    for (var k = 0; k < cards.length; k += 1) {
      var ok = matches(cards[k]);
      cards[k].style.display = ok ? "" : "none";
      if (ok) shown += 1;
    }
    if (emptyEl) emptyEl.hidden = shown !== 0;
    if (countEl) {
      if (isFiltered()) {
        countEl.innerHTML = "조건에 맞는 공고 <b>" + shown + "</b>건 / 전체 <b>" + total + "</b>건";
      } else {
        countEl.innerHTML = "접수 중 공고 <b>" + total + "</b>건 · 마감 임박 <b>" + urgentTotal + "</b>곳";
      }
    }
  }

  for (i = 0; i < tabs.length; i += 1) {
    tabs[i].addEventListener("click", function () {
      for (var j = 0; j < tabs.length; j += 1) {
        tabs[j].className = "jtab";
        tabs[j].setAttribute("aria-selected", "false");
      }
      this.className = "jtab on";
      this.setAttribute("aria-selected", "true");
      state.group = this.getAttribute("data-tab");
      apply();
    });
  }

  for (i = 0; i < empChips.length; i += 1) {
    empChips[i].addEventListener("click", function () {
      for (var j = 0; j < empChips.length; j += 1) {
        empChips[j].className = "jchip";
        empChips[j].setAttribute("aria-pressed", "false");
      }
      this.className = "jchip on";
      this.setAttribute("aria-pressed", "true");
      state.emp = this.getAttribute("data-emp");
      apply();
    });
  }

  if (urgentBtn) {
    urgentBtn.addEventListener("click", function () {
      state.urgent = !state.urgent;
      urgentBtn.className = state.urgent ? "jchip jurgent on" : "jchip jurgent";
      urgentBtn.setAttribute("aria-pressed", state.urgent ? "true" : "false");
      apply();
    });
  }

  if (regionSel) {
    regionSel.addEventListener("change", function () {
      state.region = regionSel.value;
      apply();
    });
  }

  if (input) {
    input.addEventListener("input", function () {
      state.q = input.value.replace(/^\s+|\s+$/g, "").toLowerCase();
      apply();
    });
    input.addEventListener("search", function () {
      state.q = input.value.replace(/^\s+|\s+$/g, "").toLowerCase();
      apply();
    });
  }

  if (toggle && filters) {
    toggle.addEventListener("click", function () {
      var open = filters.className.indexOf("is-open") >= 0;
      filters.className = open ? "jfilters" : "jfilters is-open";
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
    });
  }

  if (reset) {
    reset.addEventListener("click", function () {
      state = { group: state.group, emp: "all", region: "전체 지역", urgent: false, q: "" };
      for (var j = 0; j < empChips.length; j += 1) {
        empChips[j].className = j === 0 ? "jchip on" : "jchip";
        empChips[j].setAttribute("aria-pressed", j === 0 ? "true" : "false");
      }
      if (urgentBtn) {
        urgentBtn.className = "jchip jurgent";
        urgentBtn.setAttribute("aria-pressed", "false");
      }
      if (regionSel) regionSel.value = "전체 지역";
      if (input) input.value = "";
      apply();
    });
  }

  apply();
})();
