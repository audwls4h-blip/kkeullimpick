(function () {
  "use strict";

  // 모바일 햄버거 메뉴
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      toggle.setAttribute("aria-label", open ? "메뉴 열기" : "메뉴 닫기");
      nav.classList.toggle("is-open", !open);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A" && window.innerWidth <= 900) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "메뉴 열기");
      }
    });
  }

  // 현재 경로에 맞춰 주 메뉴 표시 (aria-current 보정)
  var here = location.pathname.replace(/index\.html$/, "");
  document.querySelectorAll(".nav a").forEach(function (a) {
    var path = new URL(a.href, location.href).pathname.replace(/index\.html$/, "");
    var isHome = /\/$/.test(path) && !/\/tools\/|\/money\/|\/jobs\/|\/about\/|\/contact\//.test(path);
    var match = isHome ? here === path : path !== "/" && here.indexOf(path) === 0;
    if (match) {
      a.setAttribute("aria-current", "page");
    } else if (a.getAttribute("aria-current") === "page" && !isHome) {
      a.removeAttribute("aria-current");
    }
  });

  // 복사 버튼: data-copy-target 의 값 또는 data-copy 값
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-copy-target");
      var value = btn.getAttribute("data-copy") || (target && document.querySelector(target) ? document.querySelector(target).value || document.querySelector(target).textContent : "");
      if (!value) return;
      var done = function () {
        var old = btn.textContent;
        btn.textContent = "복사됨";
        setTimeout(function () { btn.textContent = old; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, function () { fallback(value, done); });
      } else {
        fallback(value, done);
      }
    });
  });

  function fallback(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { /* noop */ }
    document.body.removeChild(ta);
  }

  // 문의 폼: 메일 클라이언트로 전달 (서버 전송 없음)
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (form.querySelector('[name="name"]') || {}).value || "";
      var from = (form.querySelector('[name="email"]') || {}).value || "";
      var topic = (form.querySelector('[name="topic"]') || {}).value || "일반 문의";
      var message = (form.querySelector('[name="message"]') || {}).value || "";
      var subject = "[끌림픽] " + topic + (name ? " - " + name : "");
      var body = message + "\n\n---\n보내는 사람: " + name + "\n회신 메일: " + from;
      var url = "mailto:audwls4h@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      var status = document.getElementById("contact-status");
      if (status) {
        status.textContent = "메일 앱이 열리면 그대로 보내주세요. 메일 앱이 없다면 audwls4h@gmail.com 으로 보내주시면 됩니다.";
      }
      window.location.href = url;
    });
  }
})();
