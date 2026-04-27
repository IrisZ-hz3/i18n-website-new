const shops = [
  {
    id: "sunright",
    name: "Sunright Tea Studio",
    city: "Arcadia",
    address: "400 S Baldwin Ave, Arcadia, CA 91007",
    rating: 4.7,
    distance: 2.4,
    price: 6.95,
    types: ["milk", "fruit"],
    vibe: "polished",
    image: "https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.sunright.description",
    bestForKey: "shops.sunright.bestFor",
    updated: "2026-04-20T17:00:00-07:00",
  },
  {
    id: "half",
    name: "Half & Half Tea Express",
    city: "San Gabriel",
    address: "120 N San Gabriel Blvd, San Gabriel, CA 91775",
    rating: 4.5,
    distance: 4.1,
    price: 7.5,
    types: ["milk", "cheese"],
    vibe: "classic",
    image: "https://images.unsplash.com/photo-1558234469-50fc184d1cc9?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.half.description",
    bestForKey: "shops.half.bestFor",
    updated: "2026-03-29T12:15:00-07:00",
  },
  {
    id: "omomo",
    name: "OMOMO Tea Shoppe",
    city: "Chino Hills",
    address: "3277 Grand Ave, Chino Hills, CA 91709",
    rating: 4.8,
    distance: 18.2,
    price: 8.75,
    types: ["milk", "cheese"],
    vibe: "destination",
    image: "https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.omomo.description",
    bestForKey: "shops.omomo.bestFor",
    updated: "2026-04-05T10:30:00-07:00",
  },
  {
    id: "yi-fang",
    name: "Yi Fang Taiwan Fruit Tea",
    city: "Alhambra",
    address: "33 E Main St, Alhambra, CA 91801",
    rating: 4.4,
    distance: 5.3,
    price: 6.8,
    types: ["fruit"],
    vibe: "bright",
    image: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.yiFang.description",
    bestForKey: "shops.yiFang.bestFor",
    updated: "2026-04-16T09:00:00-07:00",
  },
  {
    id: "chicha",
    name: "CHICHA San Chen",
    city: "Pasadena",
    address: "70 W Green St, Pasadena, CA 91105",
    rating: 4.6,
    distance: 7.6,
    price: 8.25,
    types: ["milk", "fruit"],
    vibe: "tea-forward",
    image: "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.chicha.description",
    bestForKey: "shops.chicha.bestFor",
    updated: "2026-02-12T15:45:00-08:00",
  },
  {
    id: "odd-one-out",
    name: "Odd One Out Tea",
    city: "Pasadena",
    address: "46 E Colorado Blvd, Pasadena, CA 91105",
    rating: 4.3,
    distance: 8.2,
    price: 7.95,
    types: ["cheese", "fruit"],
    vibe: "playful",
    image: "https://images.unsplash.com/photo-1595424441854-ef742e8f5359?auto=format&fit=crop&w=700&q=80",
    descKey: "shops.oddOneOut.description",
    bestForKey: "shops.oddOneOut.bestFor",
    updated: "2026-04-22T18:20:00-07:00",
  },
];

let locale = "en";
let messages = {};
let sortMode = "match";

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
  locale = nextLocale;
  const baseResponse = await fetch("en_US.json");
  const baseMessages = await baseResponse.json();

  if (nextLocale === "en_US") {
    messages = baseMessages;
  } else {
    const localeResponse = await fetch(`locales/${nextLocale}.json`);
    const localeMessages = await localeResponse.json();
    messages = { ...baseMessages, ...localeMessages };
  }

  document.documentElement.lang = nextLocale;
  document.title = t("app.meta.title");
  // Intentional bug: direction is never updated for RTL languages.

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    if (messages[key]) node.textContent = messages[key];
  });

  document.querySelectorAll("[data-i18n-attr]").forEach((node) => {
    node.dataset.i18nAttr.split(",").forEach((pair) => {
      const [attr, key] = pair.split(":");
      if (messages[key]) node.setAttribute(attr, messages[key]);
    });
  });

  render();
}

function t(key, values = {}) {
  const template = messages[key] || key;
  return template.replace(/\{(\w+)\}/g, (_, token) => values[token] ?? `{${token}}`);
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
    return teaMatch && shop.distance <= filters.maxDistance && shop.rating >= filters.minRating && shop.price <= filters.budget;
  });

  return list.sort((a, b) => {
    if (sortMode === "rating") return b.rating - a.rating;
    if (sortMode === "distance") return a.distance - b.distance;
    return score(b) - score(a);
  });
}

function score(shop) {
  const filters = getFilters();
  const distanceScore = Math.max(0, filters.maxDistance - shop.distance);
  const priceScore = Math.max(0, filters.budget - shop.price);
  return shop.rating * 5 + distanceScore + priceScore;
}

function render() {
  els.ratingValue.textContent = `${Number(els.rating.value).toFixed(1)}+`;
  const matches = getMatches();
  els.resultCount.textContent = t("results.count", { count: matches.length });
  els.sortButton.textContent = t("sort.button", { sortLabel: t(`sort.mode.${sortMode}`) });
  els.updatedChip.textContent = t("hero.updatedChip", { date: "April 26, 2026" });

  els.shopGrid.innerHTML = matches.map((shop) => createCard(shop)).join("");
  document.querySelectorAll("[data-shop-id]").forEach((button) => {
    button.addEventListener("click", () => openDetails(button.dataset.shopId));
  });
}

function createCard(shop) {
  // Locale-sensitive: this is intentionally hard-coded to en-US for QA.
  const updated = new Date(shop.updated).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const distance = t("units.distanceMiles", { distance: shop.distance });
  const price = `$${shop.price.toFixed(2)}`;

  return `
    <article class="shop-card">
      <img src="${shop.image}" alt="${t("shop.imageAlt", { shopName: shop.name })}">
      <div class="shop-body">
        <div class="shop-meta">
          <span>★ ${shop.rating.toFixed(1)}</span>
          <span>•</span>
          <span>${distance}</span>
          <span class="status">${t("shop.status.openNow")}</span>
        </div>
        <h3 title="${shop.name}">${shop.name}</h3>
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

function openDetails(shopId) {
  const shop = shops.find((item) => item.id === shopId);
  if (!shop) return;

  els.dialogContent.innerHTML = `
    <h2>${shop.name}</h2>
    <p class="dialog-facts">
      ${t("dialog.shopFacts", {
        bestFor: t(shop.bestForKey),
        price: `$${shop.price.toFixed(2)} USD`,
        address: shop.address,
        rating: shop.rating.toFixed(1),
      })}
    </p>
    <button class="primary-link" type="button">${t("dialog.addToPlanButton")}</button>
  `;
  els.dialog.showModal();
}

["change", "input"].forEach((eventName) => {
  [els.teaType, els.distance, els.rating, els.budget].forEach((control) => {
    control.addEventListener(eventName, render);
  });
});

els.languageSelect.addEventListener("change", (event) => loadLocale(event.target.value));
els.closeDialog.addEventListener("click", () => els.dialog.close());
els.sortButton.addEventListener("click", () => {
  sortMode = sortMode === "match" ? "rating" : sortMode === "rating" ? "distance" : "match";
  render();
});

loadLocale("en_US");
