(function () {
  "use strict";

  var input = document.getElementById("content");
  var copyBtn = document.getElementById("copy-btn");
  var clearBtn = document.getElementById("clear-btn");
  var statusEl = document.getElementById("status");

  var out = {
    withSpace: document.getElementById("with-space"),
    noSpace: document.getElementById("no-space"),
    words: document.getElementById("words"),
    lines: document.getElementById("lines"),
    bytes: document.getElementById("bytes"),
    korean: document.getElementById("korean"),
    readTime: document.getElementById("read-time"),
    progress: document.getElementById("progress")
  };
  var bar = document.getElementById("gauge-bar");

  function fmt(n) { return n.toLocaleString("ko-KR"); }

  function utf8Bytes(str) {
    if (window.TextEncoder) return new TextEncoder().encode(str).length;
    return unescape(encodeURIComponent(str)).length;
  }

  function update() {
    var v = input.value;
    var withSpace = Array.from(v).length;
    var noSpace = Array.from(v.replace(/\s/g, "")).length;
    var words = v.trim() ? v.trim().split(/\s+/).length : 0;
    var lines = v ? v.split(/\r\n|\r|\n/).length : 0;
    var bytes = utf8Bytes(v);
    var korean = (v.match(/[가-힣ㄱ-ㅎㅏ-ㅣ]/g) || []).length;
    var seconds = Math.round(noSpace / 500 * 60);

    out.withSpace.textContent = fmt(withSpace);
    out.noSpace.textContent = fmt(noSpace);
    out.words.textContent = fmt(words);
    out.lines.textContent = fmt(lines);
    out.bytes.textContent = bytes < 1024 ? fmt(bytes) + " B" : (bytes / 1024).toFixed(2) + " KB (" + fmt(bytes) + " B)";
    out.korean.textContent = fmt(korean);
    out.readTime.textContent = seconds < 60 ? seconds + "초" : Math.floor(seconds / 60) + "분 " + (seconds % 60) + "초";

    var pct = Math.min(100, Math.round((withSpace / 1000) * 100));
    out.progress.textContent = withSpace > 1000 ? "초과 (" + fmt(withSpace) + "자)" : pct + "%";
    out.progress.style.color = withSpace > 1000 ? "#c2410c" : "";
    if (bar) {
      bar.style.width = pct + "%";
      bar.style.background = withSpace > 1000
        ? "linear-gradient(90deg,#fb923c,#c2410c)"
        : "linear-gradient(90deg,#60a5fa,#2563eb)";
    }
  }

  if (input) {
    input.addEventListener("input", update);
    update();
  }
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var v = input.value;
      if (!v) return;
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = "복사됨";
        if (statusEl) statusEl.textContent = "텍스트를 클립보드에 복사했습니다.";
        setTimeout(function () { copyBtn.textContent = old; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(v).then(done, function () {
          input.select();
          document.execCommand("copy");
          done();
        });
      } else {
        input.select();
        document.execCommand("copy");
        done();
      }
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      input.value = "";
      input.focus();
      update();
      if (statusEl) statusEl.textContent = "내용을 지웠습니다.";
    });
  }
})();
