(function () {
  "use strict";

  var fileInput = document.getElementById("file-input");
  var dropzone = document.getElementById("dropzone");
  var preview = document.getElementById("preview");
  var maxW = document.getElementById("max-width");
  var maxH = document.getElementById("max-height");
  var quality = document.getElementById("quality");
  var qualityOut = document.getElementById("quality-out");
  var qualityHint = document.getElementById("quality-hint");
  var compressBtn = document.getElementById("compress-btn");
  var resetBtn = document.getElementById("reset-btn");
  var downloadLink = document.getElementById("download-link");
  var statusEl = document.getElementById("status");
  var formatRadios = document.querySelectorAll('input[name="format"]');

  var out = {
    srcSize: document.getElementById("src-size"),
    srcDims: document.getElementById("src-dims"),
    dstDims: document.getElementById("dst-dims"),
    dstSize: document.getElementById("dst-size"),
    ratio: document.getElementById("ratio")
  };

  var state = { file: null, img: null, url: null };

  function bytes(n) {
    if (!isFinite(n)) return "-";
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
    return (n / 1024 / 1024).toFixed(2) + " MB";
  }
  function extFor(type) {
    return type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
  }
  function selectedFormat() {
    var v = "image/jpeg";
    formatRadios.forEach(function (r) { if (r.checked) v = r.value; });
    return v;
  }
  function updateQualityState() {
    var lossy = selectedFormat() !== "image/png";
    quality.disabled = !lossy;
    qualityHint.textContent = lossy ? "(JPG·WebP에 적용 · 낮출수록 용량 감소)" : "(PNG는 무손실이라 품질 설정이 적용되지 않습니다)";
  }
  function setStatus(t) { if (statusEl) statusEl.textContent = t; }

  function loadFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type) && !/\.(png|jpe?g|webp|gif|bmp)$/i.test(file.name)) {
      setStatus("이미지 파일을 선택해 주세요.");
      return;
    }
    if (state.url) URL.revokeObjectURL(state.url);
    state.file = file;
    state.url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      state.img = img;
      preview.innerHTML = "";
      var el = document.createElement("img");
      el.src = state.url;
      el.alt = "선택한 이미지 미리보기";
      preview.appendChild(el);
      out.srcSize.textContent = bytes(file.size);
      out.srcDims.textContent = img.naturalWidth + " × " + img.naturalHeight + " px";
      out.dstDims.textContent = "-";
      out.dstSize.textContent = "-";
      out.ratio.textContent = "-";
      out.ratio.style.color = "";
      downloadLink.style.display = "none";
      compressBtn.disabled = false;
      setStatus("크기와 품질을 정하고 ‘압축하기’를 누르세요.");
    };
    img.onerror = function () {
      setStatus("이 브라우저에서 열 수 없는 형식입니다. 다른 파일로 시도해 주세요.");
      compressBtn.disabled = true;
    };
    img.src = state.url;
  }

  function compress() {
    if (!state.img || !state.file) return;
    var mw = parseInt(maxW.value, 10) || 0;
    var mh = parseInt(maxH.value, 10) || 0;
    var w = state.img.naturalWidth;
    var h = state.img.naturalHeight;
    var scale = 1;
    if (mw > 0 && w > mw) scale = Math.min(scale, mw / w);
    if (mh > 0 && h > mh) scale = Math.min(scale, mh / h);
    var tw = Math.max(1, Math.round(w * scale));
    var th = Math.max(1, Math.round(h * scale));

    var type = selectedFormat();
    var q = parseFloat(quality.value);
    var canvas = document.createElement("canvas");
    canvas.width = tw;
    canvas.height = th;
    var ctx = canvas.getContext("2d");
    if (type === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, tw, th);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(state.img, 0, 0, tw, th);

    canvas.toBlob(function (blob) {
      if (!blob) { setStatus("압축에 실패했습니다. 다른 형식으로 시도해 주세요."); return; }
      var name = state.file.name.replace(/\.[^.]+$/, "") + "-compressed." + extFor(type);
      if (downloadLink.dataset.url) URL.revokeObjectURL(downloadLink.dataset.url);
      var url = URL.createObjectURL(blob);
      downloadLink.href = url;
      downloadLink.download = name;
      downloadLink.dataset.url = url;
      downloadLink.style.display = "inline-flex";
      downloadLink.textContent = "압축 파일 다운로드 (" + name + ")";

      out.dstDims.textContent = tw + " × " + th + " px";
      out.dstSize.textContent = bytes(blob.size);
      var saved = state.file.size - blob.size;
      var pct = state.file.size ? Math.round((saved / state.file.size) * 100) : 0;
      out.ratio.textContent = pct >= 0 ? pct + "% 감소" : Math.abs(pct) + "% 증가";
      out.ratio.style.color = pct >= 0 ? "#047857" : "#c2410c";
      setStatus("압축 완료 — 결과 용량을 확인하고 내려받으세요.");
    }, type, q);
  }

  if (fileInput) fileInput.addEventListener("change", function () { loadFile(fileInput.files[0]); });
  if (dropzone) {
    ["dragenter", "dragover"].forEach(function (ev) {
      dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.add("is-drag"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.remove("is-drag"); });
    });
    dropzone.addEventListener("drop", function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
    });
  }
  formatRadios.forEach(function (r) { r.addEventListener("change", updateQualityState); });
  if (quality) quality.addEventListener("input", function () {
    qualityOut.textContent = Math.round(parseFloat(quality.value) * 100) + "%";
  });
  if (compressBtn) compressBtn.addEventListener("click", compress);
  if (resetBtn) resetBtn.addEventListener("click", function () {
    state = { file: null, img: null, url: null };
    fileInput.value = "";
    preview.innerHTML = '<div class="placeholder">선택한 이미지가<br>여기에 표시됩니다</div>';
    compressBtn.disabled = true;
    downloadLink.style.display = "none";
    ["srcSize", "srcDims", "dstDims", "dstSize", "ratio"].forEach(function (k) { out[k].textContent = "-"; });
    setStatus("이미지를 선택하면 압축 준비가 됩니다.");
  });
  updateQualityState();
})();
