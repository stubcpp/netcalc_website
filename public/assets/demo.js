(function () {
  "use strict";

  var LANG = (document.documentElement.lang || "").toLowerCase().slice(0, 2);
  var statusEl = document.querySelector("[data-copy-status]");
  var requestEl = document.querySelector("[data-demo-request]");
  var curlEl = document.querySelector("[data-demo-curl]");
  var requestBtn = document.querySelector("[data-copy-request]");
  var curlBtn = document.querySelector("[data-copy-curl]");

  function setStatus(message) {
    if (statusEl) {
      statusEl.textContent = message;
    }
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function copy(text, show) {
    show = show || setStatus;
    if (!text) {
      return;
    }
    var done = function () {
      show({ uk: "Скопійовано", zh: "已复制" }[LANG] || "Copied");
    };
    var failed = function () {
      if (fallbackCopy(text)) {
        done();
      } else {
        show({ uk: "Не вдалося скопіювати", zh: "复制失败" }[LANG] || "Copy failed");
      }
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, failed);
    } else {
      failed();
    }
  }

  // "Copy" next to a block of code
  document.querySelectorAll("[data-copy-next]").forEach(function (btn) {
    var label = btn.textContent;
    btn.addEventListener("click", function () {
      copy(btn.parentNode.querySelector("code").textContent, function (message) {
        btn.textContent = message;
        setTimeout(function () { btn.textContent = label; }, 1500);
      });
    });
  });

  if (requestBtn && requestEl) {
    requestBtn.addEventListener("click", function () {
      copy(requestEl.textContent);
    });
  }

  if (curlBtn && curlEl) {
    curlBtn.addEventListener("click", function () {
      copy(curlEl.textContent);
    });
  }
})();
