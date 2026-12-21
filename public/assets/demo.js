(function () {
  "use strict";

  var isUk = (document.documentElement.lang || "").toLowerCase().indexOf("uk") === 0;
  var statusEl = document.querySelector("[data-copy-status]");
  var requestEl = document.querySelector("[data-demo-request]");
  var curlEl = document.querySelector("[data-demo-curl]");
  var requestBtn = document.querySelector("[data-copy-request]");
  var curlBtn = document.querySelector("[data-copy-curl]");

  if (!requestBtn && !curlBtn) {
    return;
  }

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

  function copy(text) {
    if (!text) {
      return;
    }
    var done = function () {
      setStatus(isUk ? "Скопійовано" : "Copied");
    };
    var failed = function () {
      if (fallbackCopy(text)) {
        done();
      } else {
        setStatus(isUk ? "Не вдалося скопіювати" : "Copy failed");
      }
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, failed);
    } else {
      failed();
    }
  }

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
