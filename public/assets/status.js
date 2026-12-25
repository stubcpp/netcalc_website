(function () {
  "use strict";

  var LANG = (document.documentElement.lang || "").toLowerCase().slice(0, 2);

  // The text in the language of the page.
  function t(en, uk, zh) {
    return LANG === "uk" ? uk : LANG === "zh" ? zh : en;
  }

  var UNAVAILABLE = t("Status unavailable", "Стан недоступний", "状态不可用");
  var EMPTY = "—";
  var noData = t("No data", "Немає даних", "暂无数据");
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

  // Words for the modes and devices the API names in short codes; an unknown code is shown as it is.
  var WORDS = {
    testnet: t("test", "тестова", "测试网络"),
    mainnet: t("live", "робоча", "正式网络"),
    free: t("not charged yet", "поки не нараховується", "暂不收费"),
    solana: t("in USDC", "у USDC", "以 USDC 支付"),
    cuda: t("NVIDIA graphics card", "відеокарта NVIDIA", "NVIDIA 显卡"),
    opencl: t("graphics card", "відеокарта", "显卡"),
    gpu: t("graphics card", "відеокарта", "显卡"),
    cpu: t("processor", "процесор", "处理器")
  };

  function word(value) {
    var key = String(value);
    return Object.prototype.hasOwnProperty.call(WORDS, key) ? WORDS[key] : text(value);
  }

  // An OpenCL class is "ocl-gpu/<vendor>/<libraries>/<revision>". The value comes from the network: only a short
  // plain name is shown for a vendor we do not know, anything else falls back to the general word.
  var VENDORS = { nvidia: "NVIDIA", intel: "Intel", amd: "AMD" };

  function openclLabel(computeClass) {
    var parts = typeof computeClass === "string" ? computeClass.toLowerCase().split("/") : [];
    var vendor = parts[0] === "ocl-gpu" ? parts[1] || "" : "";
    if (vendor === "other" || !/^[a-z0-9][a-z0-9_-]{0,19}$/.test(vendor)) {
      return WORDS.opencl;
    }
    var name = Object.prototype.hasOwnProperty.call(VENDORS, vendor) ? VENDORS[vendor] : vendor;
    return t(name + " graphics card", "відеокарта " + name, name + " 显卡");
  }

  function days(value) {
    var number = asNumber(value);
    if (number === null) {
      return EMPTY;
    }
    return number + t(" days", " днів", " 天");
  }

  function probation(value) {
    var number = asNumber(value);
    if (number === null) {
      return EMPTY;
    }
    if (LANG === "uk") {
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
    return number + t(number === 1 ? " result" : " results", "", " 个结果");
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
    var ownerSharePercent = networkFeePercent === EMPTY ? EMPTY : percent(1 - Number(pricing.network_fee));
    var ownerShareSentence = ownerSharePercent === EMPTY ? EMPTY : t(
      ownerSharePercent + " of the task price goes to the computer's owner, the rest to the network",
      ownerSharePercent + " ціни задачі лишається власнику комп'ютера, решта — мережі",
      "任务价格的 " + ownerSharePercent + " 归电脑所有者，其余归网络");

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
        denseExample = t(
          "Example: a task of " + ops + " ordinary operations costs " + denseRealTime + " micro-USDC in real time. The minimum price of a task is " + String(minTaskValue) + " micro-USDC.",
          "Приклад: задача на " + ops + " звичайних операцій коштує " + denseRealTime + " мікро-USDC, якщо відповідь потрібна терміново. Мінімальна ціна задачі — " + String(minTaskValue) + " мікро-USDC.",
          "例如：一个包含 " + ops + " 次普通运算的任务，实时价格为 " + denseRealTime + " 微 USDC。单个任务的最低价格为 " + String(minTaskValue) + " 微 USDC。");
      }
    }

    var values = {
      network_mode: word(data && data.network_mode),
      billing_mode: word(data && data.billing_mode),
      workers_online: text(network.workers_online),
      queued: text(tasks.queued),
      estimated_wait_s: text(network.estimated_wait_s, t(" s", " с", " 秒")),
      unit_ops: formatOps(pricing.unit_ops),
      min_task: text(pricing.min_task_micro_usdc),
      transfer: text(pricing.transfer_micro_usdc_per_mib),
      network_fee: networkFeePercent,
      owner_share_sentence: ownerShareSentence,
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
          var known = [item.backend, item.device_type].filter(function (code) {
            return Object.prototype.hasOwnProperty.call(WORDS, String(code).toLowerCase());
          });
          var label = String(item.backend).toLowerCase() === "opencl" ? openclLabel(item.compute_class)
            : known.length ? word(String(known[0]).toLowerCase()) : text(item.backend);
          if (parts.indexOf(label) < 0) {
            parts.push(label);
          }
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
