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

  function render(data) {
    var network = (data && data.network) || {};
    var pricing = (data && data.pricing) || {};
    var tariffs = pricing.tariffs || {};
    var nodesPricing = pricing.nodes || {};
    var tasks = network.tasks || {};

    var values = {
      network_mode: text(data && data.network_mode),
      billing_mode: text(data && data.billing_mode),
      workers_online: text(network.workers_online),
      queued: text(tasks.queued),
      estimated_wait_s: text(network.estimated_wait_s, isUk ? " с" : " s"),
      unit_ops: text(pricing.unit_ops),
      min_task: text(pricing.min_task_micro_usdc),
      transfer: text(pricing.transfer_micro_usdc_per_mib),
      network_fee: text(pricing.network_fee),
      payout_delay: text(nodesPricing.payout_delay_days),
      probation: text(nodesPricing.probation_results)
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
