(function () {
  "use strict";

  var fileInput = document.getElementById("file-input");
  var dropzone = document.getElementById("dropzone");
  var preview = document.getElementById("preview");
  var quality = document.getElementById("quality");
  var qualityOut = document.getElementById("quality-out");
  var qualityHint = document.getElementById("quality-hint");
  var convertBtn = document.getElementById("convert-btn");
  var resetBtn = document.getElementById("reset-btn");
  var downloadLink = document.getElementById("download-link");
  var statusEl = document.getElementById("status");
  var formatRadios = document.querySelectorAll('input[name="format"]');

  var out = {
    srcFormat: document.getElementById("src-format"),
    srcSize: document.getElementById("src-size"),
    srcDims: document.getElementById("src-dims"),
    dstFormat: document.getElementById("dst-format"),
    dstSize: document.getElementById("dst-size"),
    delta: document.getElementById("size-delta")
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
    qualityHint.textContent = lossy ? "(JPG·WebP에 적용, 0.9 권장)" : "(PNG는 무손실이라 품질 설정이 적용되지 않습니다)";
  }

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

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

      out.srcFormat.textContent = (file.type || "알 수 없음").replace("image/", "").toUpperCase();
      out.srcSize.textContent = bytes(file.size);
      out.srcDims.textContent = img.naturalWidth + " × " + img.naturalHeight + " px";
      out.dstFormat.textContent = "-";
      out.dstSize.textContent = "-";
      out.delta.textContent = "-";
      downloadLink.style.display = "none";
      convertBtn.disabled = false;
      setStatus("형식을 고르고 ‘변환하기’를 누르세요.");
    };
    img.onerror = function () {
      setStatus("이 브라우저에서 열 수 없는 형식입니다. 다른 파일로 시도해 주세요.");
      convertBtn.disabled = true;
    };
    img.src = state.url;
  }

  function convert() {
    if (!state.img || !state.file) return;
    var type = selectedFormat();
    var q = parseFloat(quality.value);
    var canvas = document.createElement("canvas");
    canvas.width = state.img.naturalWidth;
    canvas.height = state.img.naturalHeight;
    var ctx = canvas.getContext("2d");
    if (type === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(state.img, 0, 0);

    var done = function (blob) {
      if (!blob) { setStatus("변환에 실패했습니다. 다른 형식으로 시도해 주세요."); return; }
      var name = state.file.name.replace(/\.[^.]+$/, "") + "." + extFor(type);
      if (downloadLink.dataset.url) URL.revokeObjectURL(downloadLink.dataset.url);
      var url = URL.createObjectURL(blob);
      downloadLink.href = url;
      downloadLink.download = name;
      downloadLink.dataset.url = url;
      downloadLink.style.display = "inline-flex";
      downloadLink.textContent = "변환 파일 다운로드 (" + name + ")";

      out.dstFormat.textContent = extFor(type).toUpperCase();
      out.dstSize.textContent = bytes(blob.size);
      var diff = blob.size - state.file.size;
      var pct = state.file.size ? Math.round((diff / state.file.size) * 100) : 0;
      var sign = diff > 0 ? "+" : "-";
      out.delta.textContent = state.file.size
        ? sign + bytes(Math.abs(diff)) + " (" + sign + Math.abs(pct) + "%)"
        : bytes(blob.size);
      out.delta.style.color = diff > 0 ? "#c2410c" : "#047857";
      setStatus("변환 완료 — 아래 버튼으로 내려받으세요.");
    };

    if (canvas.toBlob) {
      canvas.toBlob(done, type, q);
    } else {
      setStatus("이 브라우저는 이미지 변환을 지원하지 않습니다.");
    }
  }

  if (fileInput) {
    fileInput.addEventListener("change", function () { loadFile(fileInput.files[0]); });
  }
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
  if (quality) {
    quality.addEventListener("input", function () {
      qualityOut.textContent = Math.round(parseFloat(quality.value) * 100) + "%";
    });
  }
  if (convertBtn) convertBtn.addEventListener("click", convert);
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      state = { file: null, img: null, url: null };
      fileInput.value = "";
      preview.innerHTML = '<div class="placeholder">선택한 이미지가<br>여기에 표시됩니다</div>';
      convertBtn.disabled = true;
      downloadLink.style.display = "none";
      ["srcFormat", "srcSize", "srcDims", "dstFormat", "dstSize", "delta"].forEach(function (k) { out[k].textContent = "-"; });
      out.delta.style.color = "";
      setStatus("이미지를 선택하면 변환 준비가 됩니다.");
    });
  }
  updateQualityState();
})();
