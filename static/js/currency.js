// Пересчёт цен во всех разделах сайта. Валюта выбирается по языку интерфейса.
const RATES_URL = "https://www.cbr-xml-daily.ru/daily_json.js";
const RATE_CACHE_KEY = "sravniauto-rates";
const CURRENCY_CODES = ["USD", "EUR"];
const FALLBACK_RATES = { USD: 90, EUR: 100 };
let rates = loadCachedRates() || FALLBACK_RATES;
let activeCurrency = "RUB";

function loadCachedRates() {
  try {
    const cached = JSON.parse(localStorage.getItem(RATE_CACHE_KEY));
    if (cached && CURRENCY_CODES.every((code) => Number.isFinite(cached[code]) && cached[code] > 0)) return cached;
  } catch (error) { /* no saved rates */ }
  return null;
}

function getCurrencyCode() {
  return languages ? languages[currentLanguage].currency : "RUB";
}

function formatMoney(value, currency) {
  return new Intl.NumberFormat(getLocale(), {
    style: "currency", currency, maximumFractionDigits: 0,
  }).format(value);
}

function formatPrice(priceInRub, currency = getCurrencyCode()) {
  if (currency === "RUB") return formatMoney(priceInRub, "RUB");
  return "≈ " + formatMoney(Math.round(priceInRub / rates[currency]), currency);
}

function refreshPrices(root = document) {
  root.querySelectorAll?.(".price[data-price]").forEach((element) => {
    element.textContent = formatPrice(Number(element.dataset.price));
  });
  if (root.matches?.(".price[data-price]")) root.textContent = formatPrice(Number(root.dataset.price));
  root.querySelectorAll?.("[data-rub-price]").forEach((element) => {
    element.textContent = formatPrice(Number(element.dataset.rubPrice));
  });
  if (root.matches?.("[data-rub-price]")) root.textContent = formatPrice(Number(root.dataset.rubPrice));
  const budgetLabel = document.querySelector("#budget-label");
  if (budgetLabel) {
    const labels = {
      ru: "Бюджет до, ₽",
      en: "Budget up to, $",
      fr: "Budget jusqu’à, €",
    };
    budgetLabel.textContent = labels[currentLanguage] || labels.ru;
  }
}

async function loadRates() {
  try {
    const response = await fetch(RATES_URL, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Exchange rates are unavailable");
    const data = await response.json();
    const fresh = {};
    CURRENCY_CODES.forEach((code) => {
      const value = data.Valute[code];
      if (!(value?.Value > 0 && value.Nominal > 0 && Number.isFinite(value.Value / value.Nominal))) throw new Error("Invalid exchange rates");
      fresh[code] = value.Value / value.Nominal;
    });
    rates = fresh;
    try { localStorage.setItem(RATE_CACHE_KEY, JSON.stringify(rates)); } catch (error) { /* storage may be unavailable */ }
  } catch (error) {
    // Use the last saved rates, or approximate fallback rates, without an error banner.
  }
  refreshPrices();
  document.dispatchEvent(new Event("currencychange"));
}

window.sravniaCurrency = { getCurrencyCode, formatPrice, getRates: () => rates };

function syncCurrency() {
  const nextCurrency = getCurrencyCode();
  const budgetInput = document.querySelector("#budget");
  if (budgetInput && budgetInput.value !== "" && activeCurrency !== nextCurrency) {
    const amount = Number(budgetInput.value);
    const amountInRubles = activeCurrency === "RUB" ? amount : amount * rates[activeCurrency];
    const converted = nextCurrency === "RUB" ? amountInRubles : amountInRubles / rates[nextCurrency];
    budgetInput.value = String(Math.ceil(converted * 100) / 100);
  }
  activeCurrency = nextCurrency;
  refreshPrices();
  document.dispatchEvent(new Event("currencychange"));
}
document.addEventListener("languagechange", syncCurrency);
new MutationObserver((mutations) => {
  mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) refreshPrices(node);
  }));
}).observe(document.documentElement, { subtree: true, childList: true });

// При открытии GET-ссылки начальный бюджет задан в рублях.
syncCurrency();
loadRates();
