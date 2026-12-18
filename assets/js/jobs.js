/* /jobs/ 채용공고: 분류 알약 세그먼트 · 실시간 검색 · 필터 (ES5) */
(function () {
  var grid = document.getElementById("jobs-grid");
  if (!grid) return;

  var cards = [].slice.call(grid.querySelectorAll(".jcard"));
  var segs = [].slice.call(document.querySelectorAll(".jseg-btn"));
  var empSel = document.getElementById("jemp");
  var regionSel = document.getElementById("jregion");
  var urgentBox = document.getElementById("jurgent");
  var urgentWrap = document.getElementById("jurgent-wrap");
  var input = document.getElementById("jq");
  var countEl = document.getElementById("jobs-count");
  var emptyEl = document.getElementById("jobs-empty");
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

  function setGroup(key) {
    state.group = key;
    for (var j = 0; j < segs.length; j += 1) {
      var on = segs[j].getAttribute("data-tab") === key;
      segs[j].className = on ? "jseg-btn on" : "jseg-btn";
      segs[j].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  for (i = 0; i < segs.length; i += 1) {
    segs[i].addEventListener("click", function () {
      setGroup(this.getAttribute("data-tab"));
      apply();
    });
  }

  if (empSel) {
    empSel.addEventListener("change", function () {
      state.emp = empSel.value;
      apply();
    });
  }

  if (urgentBox) {
    urgentBox.addEventListener("change", function () {
      state.urgent = !!urgentBox.checked;
      if (urgentWrap) urgentWrap.className = state.urgent ? "jcheck on" : "jcheck";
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

  if (reset) {
    reset.addEventListener("click", function () {
      state = { group: "all", emp: "all", region: "전체 지역", urgent: false, q: "" };
      setGroup("all");
      if (empSel) empSel.value = "all";
      if (regionSel) regionSel.value = "전체 지역";
      if (urgentBox) urgentBox.checked = false;
      if (urgentWrap) urgentWrap.className = "jcheck";
      if (input) input.value = "";
      apply();
    });
  }

  apply();
})();
