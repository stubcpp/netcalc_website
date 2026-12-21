(function () {
  "use strict";

  var isUk = (document.documentElement.lang || "").toLowerCase().indexOf("uk") === 0;
  var UNAVAILABLE = isUk ? "Стан недоступний" : "Status unavailable";
  var EMPTY = "—";
  var noData = isUk ? "Немає даних" : "No data";
  var liveNodes = document.querySelectorAll("[data-live], [data-tariff]");

  if (!liveNodes.length) {
    return;
  }

  function setText(node, value) {
    node.textContent = value;
  }

  function showUnavailable() {
    for (var i = 0; i < liveNodes.length; i += 1) {
      setText(liveNodes[i], UNAVAILABLE);
    }
    document.documentElement.setAttribute("data-status", "unavailable");
  }

  function text(value, suffix) {
    if (value === undefined || value === null || value === "") {
      return EMPTY;
    }
    return String(value) + (suffix || "");
  }

  function asNumber(value) {
    if (value === undefined || value === null || value === "") {
      return null;
    }
    var number = Number(value);
    return isFinite(number) ? number : null;
  }

  function percent(value) {
    var number = asNumber(value);
    if (number === null) {
      return EMPTY;
    }
    var rounded = Math.round(number * 100 * 100) / 100;
    return rounded + " %";
  }

  function days(value) {
    var number = asNumber(value);
    if (number === null) {
      return EMPTY;
    }
    return number + (isUk ? " днів" : " days");
  }

  function probation(value) {
    var number = asNumber(value);
    if (number === null) {
      return EMPTY;
    }
    if (isUk) {
      var mod10 = Math.abs(number) % 10;
      var mod100 = Math.abs(number) % 100;
      var word = "результатів";
      if (mod10 === 1 && mod100 !== 11) {
        word = "результат";
      } else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
        word = "результати";
      }
      return number + " " + word;
    }
    return number + (number === 1 ? " result" : " results");
  }

  function formatOps(value) {
    var number = asNumber(value);
    if (number === null) {
      return EMPTY;
    }
    if (number >= 10) {
      var exponent = Math.round(Math.log(number) / Math.LN10);
      if (Math.pow(10, exponent) === number) {
        var superscripts = {
          "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
          "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹"
        };
        var digits = String(exponent).split("").map(function (digit) {
          return superscripts[digit];
        }).join("");
        return "10" + digits;
      }
    }
    return String(number);
  }

  function render(data) {
    var network = (data && data.network) || {};
    var pricing = (data && data.pricing) || {};
    var tariffs = pricing.tariffs || {};
    var nodesPricing = pricing.nodes || {};
    var tasks = network.tasks || {};

    var networkFeePercent = percent(pricing.network_fee);
    var networkFeeSentence = networkFeePercent === EMPTY ? EMPTY : (isUk
      ? networkFeePercent + " ціни задачі лишається мережі, решта — ноді"
      : networkFeePercent + " of the task price stays with the network, the rest goes to the node");

    var denseRealTime = tariffs.DENSE && tariffs.DENSE.real_time !== undefined && tariffs.DENSE.real_time !== null
      ? String(tariffs.DENSE.real_time)
      : null;
    var minTaskValue = pricing.min_task_micro_usdc;
    var unitOpsValue = pricing.unit_ops;
    var denseExample = EMPTY;
    if (denseRealTime !== null && denseRealTime !== "" &&
        minTaskValue !== undefined && minTaskValue !== null && minTaskValue !== "" &&
        unitOpsValue !== undefined && unitOpsValue !== null && unitOpsValue !== "") {
      var ops = formatOps(unitOpsValue);
      if (ops !== EMPTY) {
        denseExample = isUk
          ? "Приклад: задача на " + ops + " щільних операцій коштує " + denseRealTime + " мікро-USDC (DENSE, real-time), але не менше мінімальної ціни задачі (" + String(minTaskValue) + " мікро-USDC)."
          : "Example: a task of " + ops + " dense operations costs " + denseRealTime + " micro-USDC (DENSE, real-time), but never less than the minimum task fee (" + String(minTaskValue) + " micro-USDC).";
      }
    }

    var values = {
      network_mode: text(data && data.network_mode),
      billing_mode: text(data && data.billing_mode),
      workers_online: text(network.workers_online),
      queued: text(tasks.queued),
      estimated_wait_s: text(network.estimated_wait_s, isUk ? " с" : " s"),
      unit_ops: text(pricing.unit_ops),
      min_task: text(pricing.min_task_micro_usdc),
      transfer: text(pricing.transfer_micro_usdc_per_mib),
      network_fee: networkFeePercent,
      network_fee_sentence: networkFeeSentence,
      payout_delay: days(nodesPricing.payout_delay_days),
      probation: probation(nodesPricing.probation_results),
      dense_example: denseExample
    };

    for (var i = 0; i < liveNodes.length; i += 1) {
      var node = liveNodes[i];

      if (node.hasAttribute("data-tariff")) {
        var tariffClass = node.getAttribute("data-tariff");
        var metric = node.getAttribute("data-metric");
        var row = tariffs[tariffClass];
        var value = row && row[metric] !== undefined && row[metric] !== null ? String(row[metric]) : EMPTY;
        setText(node, value);
        continue;
      }

      var key = node.getAttribute("data-live");

      if (key === "compute_classes") {
        var classes = Array.isArray(network.compute_classes) ? network.compute_classes : [];
        var parts = [];
        for (var j = 0; j < classes.length; j += 1) {
          var item = classes[j];
          if (!item) {
            continue;
          }
          var backend = item.backend !== undefined && item.backend !== null ? String(item.backend) : "?";
          var device = item.device_type !== undefined && item.device_type !== null ? String(item.device_type) : "?";
          parts.push(backend + " / " + device);
        }
        setText(node, parts.length ? parts.join(", ") : noData);
        continue;
      }

      if (Object.prototype.hasOwnProperty.call(values, key)) {
        setText(node, values[key]);
      }
    }

    document.documentElement.setAttribute("data-status", "ok");
  }

  var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  var timer = controller ? window.setTimeout(function () { controller.abort(); }, 10000) : null;

  fetch("https://devnet.netcalc.org/v1/status", {
    method: "GET",
    headers: { "Accept": "application/json" },
    cache: "no-store",
    signal: controller ? controller.signal : undefined
  })
    .then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      return response.json();
    })
    .then(function (data) {
      if (timer) {
        window.clearTimeout(timer);
      }
      render(data);
    })
    .catch(function () {
      if (timer) {
        window.clearTimeout(timer);
      }
      showUnavailable();
    });
})();
