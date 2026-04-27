const shops = [
  {
    id: "sunright",
    nameKey: "shops.sunright.name",
    cityKey: "shops.sunright.city",
    locationKey: "shops.sunright.location",
    rating: 4.7,
    distanceMiles: 2.4,
    price: 6.95,
    types: ["milk", "fruit"],
    image: "https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.sunright.description",
    bestForKey: "shops.sunright.bestFor",
    updated: "2026-04-20T17:00:00-07:00",
  },
  {
    id: "half",
    nameKey: "shops.half.name",
    cityKey: "shops.half.city",
    locationKey: "shops.half.location",
    rating: 4.5,
    distanceMiles: 4.1,
    price: 7.5,
    types: ["milk", "cheese"],
    image: "https://images.unsplash.com/photo-1558234469-50fc184d1cc9?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.half.description",
    bestForKey: "shops.half.bestFor",
    updated: "2026-03-29T12:15:00-07:00",
  },
  {
    id: "omomo",
    nameKey: "shops.omomo.name",
    cityKey: "shops.omomo.city",
    locationKey: "shops.omomo.location",
    rating: 4.8,
    distanceMiles: 18.2,
    price: 8.75,
    types: ["milk", "cheese"],
    image: "https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.omomo.description",
    bestForKey: "shops.omomo.bestFor",
    updated: "2026-04-05T10:30:00-07:00",
  },
  {
    id: "yi-fang",
    nameKey: "shops.yiFang.name",
    cityKey: "shops.yiFang.city",
    locationKey: "shops.yiFang.location",
    rating: 4.4,
    distanceMiles: 5.3,
    price: 6.8,
    types: ["fruit"],
    image: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.yiFang.description",
    bestForKey: "shops.yiFang.bestFor",
    updated: "2026-04-16T09:00:00-07:00",
  },
  {
    id: "chicha",
    nameKey: "shops.chicha.name",
    cityKey: "shops.chicha.city",
    locationKey: "shops.chicha.location",
    rating: 4.6,
    distanceMiles: 7.6,
    price: 8.25,
    types: ["milk", "fruit"],
    image: "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.chicha.description",
    bestForKey: "shops.chicha.bestFor",
    updated: "2026-02-12T15:45:00-08:00",
  },
  {
    id: "odd-one-out",
    nameKey: "shops.oddOneOut.name",
    cityKey: "shops.oddOneOut.city",
    locationKey: "shops.oddOneOut.location",
    rating: 4.3,
    distanceMiles: 8.2,
    price: 7.95,
    types: ["cheese", "fruit"],
    image: "https://images.unsplash.com/photo-1595424441854-ef742e8f5359?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.oddOneOut.description",
    bestForKey: "shops.oddOneOut.bestFor",
    updated: "2026-04-22T18:20:00-07:00",
  },
];

const MILES_TO_KILOMETERS = 1.609344;
const DEFAULT_LOCALE = "en-US";
const MESSAGE_FILES = {
  "en-US": "en-US.json",
  "fr-FR": "fr-FR.json",
  "ja-JP": "ja-JP.json",
  "zh-CN": "zh-CN.json",
};

let locale = DEFAULT_LOCALE;
let messages = {};
let formatConfig = {};
let sortMode = "match";
let activeDialogShopId = null;

const els = {
  languageSelect: document.querySelector("#languageSelect"),
  teaType: document.querySelector("#teaType"),
  distance: document.querySelector("#distance"),
  rating: document.querySelector("#rating"),
  ratingValue: document.querySelector("#ratingValue"),
  budget: document.querySelector("#budget"),
  resultCount: document.querySelector("#resultCount"),
  shopGrid: document.querySelector("#shopGrid"),
  sortButton: document.querySelector("#sortButton"),
  dialog: document.querySelector("#detailsDialog"),
  dialogContent: document.querySelector("#dialogContent"),
  closeDialog: document.querySelector("#closeDialog"),
  updatedChip: document.querySelector("#updatedChip"),
};

async function loadLocale(nextLocale) {
  locale = MESSAGE_FILES[nextLocale] ? nextLocale : DEFAULT_LOCALE;
  const baseMessages = await fetchMessages(DEFAULT_LOCALE);
  const localeMessages = locale === DEFAULT_LOCALE ? {} : await fetchMessages(locale);

  messages = { ...baseMessages, ...localeMessages };
  formatConfig = {
    ...baseMessages._format,
    ...localeMessages._format,
  };

  document.documentElement.lang = locale;
  document.documentElement.dir = formatConfig.direction || "ltr";
  document.title = t("app.meta.title");

  applyStaticMessages();
  render();
}

async function fetchMessages(localeCode) {
  const response = await fetch(MESSAGE_FILES[localeCode]);
  if (!response.ok) throw new Error(`Unable to load messages for ${localeCode}`);
  return response.json();
}

function applyStaticMessages() {
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-attr]").forEach((node) => {
    node.dataset.i18nAttr.split(",").forEach((pair) => {
      const [attr, key] = pair.split(":");
      node.setAttribute(attr, t(key));
    });
  });

  document.querySelectorAll('[data-i18n-format="distanceOption"]').forEach((node) => {
    node.textContent = formatDistance(Number(node.dataset.distance));
  });

  document.querySelectorAll('[data-i18n-format="budgetOption"]').forEach((node) => {
    node.textContent = t("filters.budget.underAmount", { amount: formatCurrency(Number(node.dataset.budget)) });
  });
}

function t(key, values = {}) {
  const template = messages[key] || key;
  return template.replace(/\{(\w+)\}/g, (_, token) => values[token] ?? `{${token}}`);
}

function formatNumber(value, options = {}) {
  return new Intl.NumberFormat(locale, options).format(value);
}

function formatCurrency(value) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: formatConfig.currency,
    currencyDisplay: "symbol",
  }).format(value);
}

function formatDate(value, options = { dateStyle: "medium" }) {
  return new Intl.DateTimeFormat(locale, options).format(new Date(value));
}

function formatDistance(miles) {
  const unit = formatConfig.distanceUnit || "mile";
  const value = unit === "kilometer" ? miles * MILES_TO_KILOMETERS : miles;
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: value >= 10 ? 0 : 1,
    style: "unit",
    unit,
    unitDisplay: "short",
  }).format(value);
}

function formatRating(value) {
  return formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function getFilters() {
  return {
    teaType: els.teaType.value,
    maxDistance: Number(els.distance.value),
    minRating: Number(els.rating.value),
    budget: Number(els.budget.value),
  };
}

function getMatches() {
  const filters = getFilters();
  const list = shops.filter((shop) => {
    const teaMatch = filters.teaType === "any" || shop.types.includes(filters.teaType);
    return teaMatch && shop.distanceMiles <= filters.maxDistance && shop.rating >= filters.minRating && shop.price <= filters.budget;
  });

  return list.sort((a, b) => {
    if (sortMode === "rating") return b.rating - a.rating;
    if (sortMode === "distance") return a.distanceMiles - b.distanceMiles;
    return score(b) - score(a);
  });
}

function score(shop) {
  const filters = getFilters();
  const distanceScore = Math.max(0, filters.maxDistance - shop.distanceMiles);
  const priceScore = Math.max(0, filters.budget - shop.price);
  return shop.rating * 5 + distanceScore + priceScore;
}

function render() {
  const rating = Number(els.rating.value);
  const matches = getMatches();
  els.ratingValue.textContent = t("filters.rating.minimumValue", { rating: formatRating(rating) });
  els.resultCount.textContent = t(matches.length === 1 ? "results.count.one" : "results.count.other", { count: formatNumber(matches.length) });
  els.sortButton.textContent = t("sort.button", { sortLabel: t(`sort.mode.${sortMode}`) });
  els.updatedChip.textContent = t("hero.updatedChip", { date: formatDate("2026-04-26T12:00:00-07:00") });

  els.shopGrid.innerHTML = matches.map((shop) => createCard(shop)).join("");
  document.querySelectorAll("[data-shop-id]").forEach((button) => {
    button.addEventListener("click", () => openDetails(button.dataset.shopId));
  });

  if (els.dialog.open && activeDialogShopId) openDetails(activeDialogShopId, false);
}

function createCard(shop) {
  const updated = formatDate(shop.updated);
  const distance = formatDistance(shop.distanceMiles);
  const price = formatCurrency(shop.price);
  const rating = formatRating(shop.rating);
  const shopName = t(shop.nameKey);

  return `
    <article class="shop-card">
      <img src="${shop.image}" alt="${t("shop.imageAlt", { shopName })}">
      <div class="shop-body">
        <div class="shop-meta">
          <span>${t("shop.ratingCompact", { rating })}</span>
          <span aria-hidden="true">•</span>
          <span>${t("shop.distanceAway", { distance })}</span>
          <span class="status">${t("shop.status.openNow")}</span>
        </div>
        <h3 title="${shopName}">${shopName}</h3>
        <p class="shop-desc">${t(shop.descKey)}</p>
        <div class="card-footer">
          <span class="price">${t("shop.priceAverage", { price })}</span>
          <button class="details-button" type="button" data-shop-id="${shop.id}">${t("shop.detailsButton")}</button>
        </div>
        <small>${t("shop.lastUpdated", { date: updated })}</small>
      </div>
    </article>
  `;
}

function openDetails(shopId, showDialog = true) {
  const shop = shops.find((item) => item.id === shopId);
  if (!shop) return;
  activeDialogShopId = shopId;
  const shopName = t(shop.nameKey);

  els.dialogContent.innerHTML = `
    <h2>${shopName}</h2>
    <p class="dialog-facts">
      ${t("dialog.shopFacts", {
        bestFor: t(shop.bestForKey),
        price: formatCurrency(shop.price),
        location: t(shop.locationKey),
        rating: formatRating(shop.rating),
      })}
    </p>
    <button class="primary-link" type="button">${t("dialog.addToPlanButton")}</button>
  `;

  if (showDialog) els.dialog.showModal();
}

["change", "input"].forEach((eventName) => {
  [els.teaType, els.distance, els.rating, els.budget].forEach((control) => {
    control.addEventListener(eventName, render);
  });
});

els.languageSelect.addEventListener("change", (event) => loadLocale(event.target.value));
els.closeDialog.addEventListener("click", () => {
  activeDialogShopId = null;
  els.dialog.close();
});
els.sortButton.addEventListener("click", () => {
  sortMode = sortMode === "match" ? "rating" : sortMode === "rating" ? "distance" : "match";
  render();
});

loadLocale(DEFAULT_LOCALE);
