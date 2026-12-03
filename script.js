(function () {
  "use strict";

  var API_URL = "https://open.er-api.com/v6/latest/USD";
  var CACHE_KEY = "fx-rates-v1";
  var CACHE_MS = 60 * 60 * 1000;
  var POPULAR = ["EUR", "GBP", "JPY", "INR", "AUD", "CAD", "CHF", "CNY", "SGD", "AED"];

  // Approximate rates used only when the live service cannot be reached.
  var FALLBACK = {
    USD: 1, EUR: 0.92, GBP: 0.79, JPY: 150, INR: 83, AUD: 1.52, CAD: 1.36, CHF: 0.88,
    CNY: 7.2, SGD: 1.34, AED: 3.67, MXN: 17, BRL: 5, ZAR: 18.5, KRW: 1330, NZD: 1.65,
    SEK: 10.5, NOK: 10.6, TRY: 30, SAR: 3.75
  };

  var els = {
    amount: document.getElementById("amount"),
    from: document.getElementById("from"),
    to: document.getElementById("to"),
    swap: document.getElementById("swap"),
    error: document.getElementById("error"),
    resultFrom: document.getElementById("resultFrom"),
    resultValue: document.getElementById("resultValue"),
    rateLine: document.getElementById("rateLine"),
    status: document.getElementById("status"),
    boardBase: document.getElementById("boardBase"),
    boardList: document.getElementById("boardList")
  };

  var rates = FALLBACK;
  var names = null;

  try {
    names = new Intl.DisplayNames(["en"], { type: "currency" });
  } catch (e) { names = null; }

  function currencyName(code) {
    if (!names) return code;
    try { return names.of(code) || code; } catch (e) { return code; }
  }

  function formatMoney(value, code) {
    var digits = Math.abs(value) >= 1 ? 2 : 4;
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency", currency: code,
        minimumFractionDigits: digits > 2 ? 4 : undefined,
        maximumFractionDigits: digits
      }).format(value);
    } catch (e) {
      return value.toLocaleString(undefined, { maximumFractionDigits: digits }) + " " + code;
    }
  }

  function formatRate(value) {
    var d = value >= 100 ? 2 : value >= 1 ? 4 : 6;
    return value.toLocaleString(undefined, { maximumFractionDigits: d });
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeCache(data) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
  }

  function setStatus(text, offline) {
    els.status.textContent = text;
    els.status.classList.toggle("is-offline", !!offline);
  }

  function loadRates() {
    var cached = readCache();
    if (cached && Date.now() - cached.savedAt < CACHE_MS) {
      return Promise.resolve({ rates: cached.rates, label: "Rates updated " + cached.updated, offline: false });
    }
    return fetch(API_URL)
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data.result !== "success" || !data.rates) throw new Error("Bad response");
        var updated = new Date(data.time_last_update_utc).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
        writeCache({ savedAt: Date.now(), updated: updated, rates: data.rates });
        return { rates: data.rates, label: "Rates updated " + updated, offline: false };
      })
      .catch(function () {
        if (cached) return { rates: cached.rates, label: "Offline. Showing rates from " + cached.updated, offline: true };
        return { rates: FALLBACK, label: "Offline. Showing approximate sample rates", offline: true };
      });
  }

  function fillSelect(select, selected) {
    var codes = Object.keys(rates).sort();
    select.innerHTML = "";
    codes.forEach(function (code) {
      var opt = document.createElement("option");
      opt.value = code;
      opt.textContent = code + " – " + currencyName(code);
      select.appendChild(opt);
    });
    select.value = rates[selected] ? selected : codes[0];
  }

  function parseAmount() {
    var text = els.amount.value.replace(/,/g, "").trim();
    if (text === "") return null;
    var n = Number(text);
    return isFinite(n) && n >= 0 ? n : NaN;
  }

  function convert(amount, from, to) {
    return amount / rates[from] * rates[to];
  }

  function renderBoard() {
    var from = els.from.value;
    var to = els.to.value;
    els.boardBase.textContent = from;
    els.boardList.innerHTML = "";
    POPULAR.filter(function (c) { return c !== from && rates[c]; }).slice(0, 8).forEach(function (code) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-pressed", code === to ? "true" : "false");
      btn.innerHTML = '<span><span class="code"></span><span class="name"></span></span><span class="rate"></span>';
      btn.querySelector(".code").textContent = code;
      btn.querySelector(".name").textContent = currencyName(code);
      btn.querySelector(".rate").textContent = formatRate(convert(1, from, code));
      btn.addEventListener("click", function () {
        els.to.value = code;
        update(true);
      });
      li.appendChild(btn);
      els.boardList.appendChild(li);
    });
  }

  function update(animate) {
    var amount = parseAmount();
    var from = els.from.value;
    var to = els.to.value;

    if (Number.isNaN(amount)) {
      els.error.hidden = false;
      els.amount.setAttribute("aria-invalid", "true");
      els.resultFrom.textContent = "";
      els.resultValue.textContent = "–";
      els.rateLine.textContent = "";
      return;
    }
    els.error.hidden = true;
    els.amount.removeAttribute("aria-invalid");

    if (amount === null) amount = 0;
    var result = convert(amount, from, to);
    els.resultFrom.textContent = formatMoney(amount, from) + " equals";
    els.resultValue.textContent = formatMoney(result, to);
    els.rateLine.textContent = "1 " + from + " = " + formatRate(convert(1, from, to)) + " " + to;

    if (animate) {
      els.resultValue.classList.remove("tick");
      void els.resultValue.offsetWidth;
      els.resultValue.classList.add("tick");
    }
    renderBoard();
  }

  els.amount.addEventListener("input", function () { update(true); });
  els.from.addEventListener("change", function () { update(true); });
  els.to.addEventListener("change", function () { update(true); });
  els.swap.addEventListener("click", function () {
    var f = els.from.value;
    els.from.value = els.to.value;
    els.to.value = f;
    els.swap.classList.toggle("spin");
    update(true);
  });

  // Draw the converter at once with sample rates, then switch to live rates.
  fillSelect(els.from, "USD");
  fillSelect(els.to, "EUR");
  update(false);

  loadRates().then(function (result) {
    var from = els.from.value;
    var to = els.to.value;
    rates = result.rates;
    fillSelect(els.from, from);
    fillSelect(els.to, to);
    setStatus(result.label, result.offline);
    update(false);
  });
})();
