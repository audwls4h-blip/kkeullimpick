(function () {
  "use strict";

  var textEl = document.getElementById("qr-text");
  var countEl = document.getElementById("qr-count");
  var sizeEl = document.getElementById("qr-size");
  var sizeOut = document.getElementById("qr-size-out");
  var marginEl = document.getElementById("qr-margin");
  var marginOut = document.getElementById("qr-margin-out");
  var makeBtn = document.getElementById("qr-make");
  var dlBtn = document.getElementById("qr-download");
  var preview = document.getElementById("qr-preview");
  var statusEl = document.getElementById("qr-status");
  var ecRadios = document.querySelectorAll('input[name="ec"]');

  var out = {
    len: document.getElementById("qr-len"),
    modules: document.getElementById("qr-modules"),
    size: document.getElementById("qr-out-size"),
    ec: document.getElementById("qr-out-ec")
  };

  var canvas = null;

  function setStatus(t) { if (statusEl) statusEl.textContent = t; }
  function selectedEc() {
    var v = "M";
    ecRadios.forEach(function (r) { if (r.checked) v = r.value; });
    return v;
  }

  function byteLength(str) {
    if (window.TextEncoder) return new TextEncoder().encode(str).length;
    return unescape(encodeURIComponent(str)).length;
  }

  function updateCount() {
    var v = textEl.value;
    countEl.textContent = v.length + "자 · UTF-8 " + byteLength(v) + "바이트";
  }

  function make() {
    var text = textEl.value;
    if (!text) { setStatus("내용을 먼저 입력해 주세요."); return; }
    if (typeof qrcode !== "function") { setStatus("QR 생성 모듈을 불러오지 못했습니다. 페이지를 새로고침해 주세요."); return; }

    var ec = selectedEc();
    var size = parseInt(sizeEl.value, 10);
    var margin = parseInt(marginEl.value, 10);

    var qr;
    try {
      qr = qrcode(0, ec);
      qr.addData(text, "Byte");
      qr.make();
    } catch (err) {
      setStatus("내용이 너무 길어 QR로 만들 수 없습니다. 글자를 줄여 주세요.");
      return;
    }

    var count = qr.getModuleCount();
    var total = count + margin * 2;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas = document.createElement("canvas");
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0f172a";

    var cell = canvas.width / total;
    for (var row = 0; row < count; row++) {
      for (var col = 0; col < count; col++) {
        if (qr.isDark(row, col)) {
          var x = Math.round((col + margin) * cell);
          var y = Math.round((row + margin) * cell);
          var w = Math.round((col + margin + 1) * cell) - x;
          var h = Math.round((row + margin + 1) * cell) - y;
          ctx.fillRect(x, y, w, h);
        }
      }
    }

    canvas.style.width = size + "px";
    canvas.style.height = size + "px";
    canvas.style.maxHeight = "260px";
    canvas.style.height = "auto";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "생성된 QR 코드");
    preview.innerHTML = "";
    preview.appendChild(canvas);

    out.len.textContent = text.length + "자";
    out.modules.textContent = count + " × " + count;
    out.size.textContent = size + "px";
    out.ec.textContent = ec + (ec === "L" ? " (7%)" : ec === "M" ? " (15%)" : ec === "Q" ? " (25%)" : " (30%)");

    dlBtn.disabled = false;
    setStatus("QR 코드가 만들어졌습니다. 인쇄 크기에 맞춰 크기를 조절해 다시 만들 수 있습니다.");
  }

  function download() {
    if (!canvas) return;
    var name = "kkeullimpick-qr-" + parseInt(sizeEl.value, 10) + "px.png";
    if (canvas.toBlob) {
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      }, "image/png");
    } else {
      var a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = name;
      a.click();
    }
  }

  if (textEl) {
    textEl.addEventListener("input", updateCount);
    textEl.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); make(); }
    });
  }
  if (sizeEl) sizeEl.addEventListener("input", function () {
    sizeOut.textContent = sizeEl.value + "px";
    if (canvas) make();
  });
  if (marginEl) marginEl.addEventListener("input", function () {
    marginOut.textContent = marginEl.value + "칸";
    if (canvas) make();
  });
  ecRadios.forEach(function (r) { r.addEventListener("change", function () { if (canvas) make(); }); });
  if (makeBtn) makeBtn.addEventListener("click", make);
  if (dlBtn) dlBtn.addEventListener("click", download);
  updateCount();
  // 첫 화면에서 기본 URL로 한 번 만들어 둔다
  if (textEl && textEl.value) make();
})();
