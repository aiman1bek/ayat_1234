/**
 * Storefront Logic (index.html)
 * - Instant 3-language support (AR RTL, EN LTR, DE LTR) persisted in localStorage
 * - Real-time Firestore subscriptions for `products` and `settings/store`
 * - Live search, circular category filtering, sort pill tabs
 * - Persistent slide-out shopping cart & formatted WhatsApp checkout
 */

const {
  FIREBASE_SDK_VERSION = "10.14.1",
  getFirebaseServices = async () => ({ app: null, db: null, auth: null }),
  isFirebaseConfigured = false
} = window.FIREBASE_APP_CONFIG || {};

/* ============================================================================
   Translations Dictionary (AR / EN / DE)
   ============================================================================ */
const TRANSLATIONS = {
  ar: {
    pageTitleSuffix: "هدايا وتنسيقات فاخرة",
    setupNotice: "يرجى إضافة بيانات مشروعك في ملف firebase-config.js لعرض المنتجات وإعدادات المتجر من Firestore.",
    navHome: "الرئيسية",
    navProducts: "المنتجات",
    navFeatures: "المميزات",
    searchPlaceholder: "ابحث عن هدية، باقة ورود، أو لوحة...",
    heroBadge: "صناعة يدوية ناعمة بكل حب",
    heroTitle: "هدايا تليق بأجمل لحظاتك",
    heroSubtitle: "اكتشفي أحدث قطع الراتنج والجبس بالخط العربي، باقات الورود، ولوحات الشكر والتنسيقات الخاصة.",
    heroCta: "تسوّقي الآن",
    productsTitle: "منتجاتنا",
    sortNewest: "الكل",
    sortPriceAsc: "الأقل سعراً",
    sortPriceDesc: "الأفخم",
    featuresTitle: "ما يميزنا",
    feat1Title: "تغليف فاخر",
    feat1Desc: "نعتني بأدق تفاصيل التغليف والشرائط وبطاقات الإهداء لتصل هديتك بأبهى صورة.",
    feat2Title: "تنسيق حسب الطلب",
    feat2Desc: "تخصيص الأسماء بالخط العربي واختيار الألوان والعبارات بما يناسب مناسبتك.",
    feat3Title: "توصيل سريع وآمن",
    feat3Desc: "نجهز طلبك بعناية فائقة ونحرص على وصوله في الموعد المحدد بحماية تامة.",
    feat4Title: "جودة عالية",
    feat4Desc: "خامات راتنج وجبس مختارة بعناية وورود نضرة تبرز أناقة وجمال القطعة.",
    catAll: "الكل",
    catResin: "راتنج وجبس",
    catBouquets: "باقات ورود",
    catPlaques: "لوحات شكر",
    catCustom: "تنسيقات خاصة",
    loadingProducts: "جاري تحميل المنتجات...",
    emptyProducts: "لا توجد منتجات متوفرة في هذا التصنيف حالياً.",
    loadError: "تعذر تحميل المنتجات حالياً. يرجى المحاولة لاحقاً.",
    addToCart: "أضف إلى السلة",
    addedToast: "تمت إضافة المنتج إلى السلة",
    removedToast: "تم حذف المنتج من السلة",
    cartTitle: "سلة المشتريات",
    cartEmpty: "سلة المشتريات فارغة حالياً.",
    checkoutTitle: "بيانات الطلب",
    labelName: "الاسم الكامل (اختياري)",
    placeholderName: "مثال: سارة أحمد",
    labelAddress: "المدينة / العنوان (اختياري)",
    placeholderAddress: "مثال: برلين - شارع ...",
    labelNotes: "ملاحظات (اختياري)",
    placeholderNotes: "الاسم المطلوب كتابته، لون الشريط، موعد التوصيل...",
    cartTotal: "المجموع الكلي",
    completeOrderWhatsapp: "إتمام الطلب عبر واتساب",
    errEmptyCart: "سلة المشتريات فارغة.",
    errMissingName: "يرجى إدخال الاسم الكامل.",
    errMissingAddress: "يرجى إدخال المدينة أو العنوان.",
    errMissingWhatsapp: "لم يتم تعيين رقم واتساب للمتجر بعد في إعدادات لوحة التحكم.",
    footerDeliveryDefault: "يتوفر التوصيل السريع داخل المدينة وشحن آمن لجميع المناطق.",
    footerRights: "جميع الحقوق محفوظة.",
    waGreeting: "مرحباً، أود إتمام طلب جديد من",
    waProductsHeading: "المنتجات المطلوبة:",
    waTotal: "المجموع الكلي:",
    waCustomerInfo: "بيانات العميل:",
    waName: "الاسم:",
    waAddress: "المدينة / العنوان:",
    waNotes: "ملاحظات:"
  },
  en: {
    pageTitleSuffix: "Luxury Gifts & Arrangements",
    setupNotice: "Please add your Firebase credentials in firebase-config.js to load live products and store settings.",
    navHome: "Home",
    navProducts: "Products",
    navFeatures: "Features",
    searchPlaceholder: "Search for a gift, bouquet, or plaque...",
    heroBadge: "Handcrafted With Soft Feminine Elegance",
    heroTitle: "Gifts Made for Your Sweetest Moments",
    heroSubtitle: "Explore handmade Arabic calligraphy resin & gypsum pieces, fresh rose bouquets, thank-you plaques, and bespoke arrangements.",
    heroCta: "Shop Now",
    productsTitle: "Our Products",
    sortNewest: "All",
    sortPriceAsc: "Lowest Price",
    sortPriceDesc: "Luxury First",
    featuresTitle: "Why Choose Us",
    feat1Title: "Luxury Packaging",
    feat1Desc: "Delicate gift boxes, satin ribbons, and personalized cards so every gift arrives ready to impress.",
    feat2Title: "Custom Made to Order",
    feat2Desc: "Personalize names in Arabic calligraphy, blush palettes, and heartfelt notes for any occasion.",
    feat3Title: "Fast & Safe Delivery",
    feat3Desc: "Carefully prepared and securely packed to arrive right on time in pristine condition.",
    feat4Title: "Premium Quality",
    feat4Desc: "Selected resin, fine gypsum, and fresh blooms crafted to preserve beauty and charm.",
    catAll: "All",
    catResin: "Resin & Gypsum",
    catBouquets: "Flower Bouquets",
    catPlaques: "Thank You Plaques",
    catCustom: "Custom Arrangements",
    loadingProducts: "Loading products...",
    emptyProducts: "No products are currently available in this category.",
    loadError: "Unable to load products right now. Please try again later.",
    addToCart: "Add to Cart",
    addedToast: "Added to cart",
    removedToast: "Removed from cart",
    cartTitle: "Shopping Cart",
    cartEmpty: "Your cart is currently empty.",
    checkoutTitle: "Order Details",
    labelName: "Full Name (Optional)",
    placeholderName: "e.g. Sarah Ahmed",
    labelAddress: "City / Address (Optional)",
    placeholderAddress: "e.g. Berlin, Main St 12",
    labelNotes: "Notes (Optional)",
    placeholderNotes: "Name for calligraphy, ribbon color, preferred delivery date...",
    cartTotal: "Total",
    completeOrderWhatsapp: "Complete Order via WhatsApp",
    errEmptyCart: "Your shopping cart is empty.",
    errMissingName: "Please enter your full name.",
    errMissingAddress: "Please enter your city or address.",
    errMissingWhatsapp: "Store WhatsApp number is not configured yet in the admin settings.",
    footerDeliveryDefault: "Fast local delivery and secure shipping available across all regions.",
    footerRights: "All rights reserved.",
    waGreeting: "Hello, I would like to place a new order from",
    waProductsHeading: "Ordered Items:",
    waTotal: "Total Amount:",
    waCustomerInfo: "Customer Details:",
    waName: "Name:",
    waAddress: "City / Address:",
    waNotes: "Notes:"
  },
  de: {
    pageTitleSuffix: "Luxuriöse Geschenke & Arrangements",
    setupNotice: "Bitte tragen Sie Ihre Firebase-Zugangsdaten in firebase-config.js ein, um Produkte und Shop-Einstellungen zu laden.",
    navHome: "Startseite",
    navProducts: "Produkte",
    navFeatures: "Vorteile",
    searchPlaceholder: "Nach Geschenk, Blumenstrauß oder Tafel suchen...",
    heroBadge: "Liebevolle Handarbeit mit Stil",
    heroTitle: "Geschenke für deine schönsten Momente",
    heroSubtitle: "Entdecke handgefertigte Harz- und Gipsstücke mit arabischer Kalligrafie, frische Rosensträuße, Dankestafeln und individuelle Arrangements.",
    heroCta: "Jetzt entdecken",
    productsTitle: "Unsere Produkte",
    sortNewest: "Alle",
    sortPriceAsc: "Günstigste",
    sortPriceDesc: "Exklusiv",
    featuresTitle: "Unsere Stärken",
    feat1Title: "Luxuriöse Verpackung",
    feat1Desc: "Liebevolle Geschenkboxen, Satinbänder und Grußkarten für den perfekten ersten Eindruck.",
    feat2Title: "Individuelle Gestaltung",
    feat2Desc: "Personalisierung mit arabischer Kalligrafie, Wunschfarben und persönlichen Widmungen.",
    feat3Title: "Schnelle & sichere Lieferung",
    feat3Desc: "Sorgfältig verpackt und pünktlich geliefert, damit jedes Stück unversehrt ankommt.",
    feat4Title: "Höchste Qualität",
    feat4Desc: "Ausgewähltes Kunstharz, feiner Gips und frische Blumen für langanhaltende Eleganz.",
    catAll: "Alle",
    catResin: "Harz & Gips",
    catBouquets: "Blumensträuße",
    catPlaques: "Dankestafeln",
    catCustom: "Individuelle Arrangements",
    loadingProducts: "Produkte werden geladen...",
    emptyProducts: "In dieser Kategorie sind derzeit keine Produkte verfügbar.",
    loadError: "Produkte konnten derzeit nicht geladen werden. Bitte versuchen Sie es später erneut.",
    addToCart: "In den Warenkorb",
    addedToast: "Zum Warenkorb hinzugefügt",
    removedToast: "Aus dem Warenkorb entfernt",
    cartTitle: "Warenkorb",
    cartEmpty: "Ihr Warenkorb ist derzeit leer.",
    checkoutTitle: "Bestelldaten",
    labelName: "Vollständiger Name (Optional)",
    placeholderName: "z.B. Sara Ahmed",
    labelAddress: "Stadt / Adresse (Optional)",
    placeholderAddress: "z.B. Berlin, Musterstraße 12",
    labelNotes: "Anmerkungen (Optional)",
    placeholderNotes: "Wunschname, Bandfarbe, gewünschtes Lieferdatum...",
    cartTotal: "Gesamtsumme",
    completeOrderWhatsapp: "Bestellung über WhatsApp abschließen",
    errEmptyCart: "Ihr Warenkorb ist leer.",
    errMissingName: "Bitte geben Sie Ihren vollständigen Namen ein.",
    errMissingAddress: "Bitte geben Sie Ihre Stadt oder Adresse ein.",
    errMissingWhatsapp: "Die WhatsApp-Nummer des Shops ist noch nicht in den Admin-Einstellungen hinterlegt.",
    footerDeliveryDefault: "Schnelle lokale Lieferung und sicherer Versand in alle Regionen.",
    footerRights: "Alle Rechte vorbehalten.",
    waGreeting: "Hallo, ich möchte gerne eine neue Bestellung aufgeben bei",
    waProductsHeading: "Bestellte Artikel:",
    waTotal: "Gesamtbetrag:",
    waCustomerInfo: "Kundendaten:",
    waName: "Name:",
    waAddress: "Stadt / Adresse:",
    waNotes: "Anmerkungen:"
  }
};

const CATEGORY_KEY_MAP = {
  resin: "catResin",
  bouquets: "catBouquets",
  plaques: "catPlaques",
  custom: "catCustom"
};

const FALLBACK_IMAGE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">
      <rect width="400" height="400" fill="#FBF1F6"/>
      <rect x="135" y="135" width="130" height="130" rx="22" stroke="#EC74A4" stroke-width="4" stroke-dasharray="7 7"/>
      <path d="M168 214l22-26 20 20 15-15 24 21" stroke="#EC74A4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="180" cy="175" r="8" fill="#EC74A4"/>
    </svg>`
  );

const STORAGE_KEYS = {
  LANG: "gift_store_lang",
  CART: "gift_store_cart",
  LOCAL_PRODUCTS: "gift_store_local_products",
  LOCAL_SETTINGS: "gift_store_local_settings"
};

/* Default sample products shown immediately until Firestore is configured */
const SAMPLE_PRODUCTS = [
  {
    id: "sample-resin-tray",
    category: "resin",
    price: 42,
    available: true,
    imageUrl: "products/resin-tray.jpg",
    name: {
      ar: "صينية راتنج لؤلؤية بالخط العربي",
      en: "Pearl Rose Resin Calligraphy Tray",
      de: "Perlrosa Harz-Tablett mit Kalligrafie"
    },
    description: {
      ar: "صينية راتنج يدوية بتموجات وردية ورقائق ذهب فاخرة قابلة للتخصيص بالاسم.",
      en: "Handmade blush-marble resin tray with delicate gold leaf flakes, customizable with names.",
      de: "Handgefertigtes Harz-Tablett in Rosa-Marmoroptik mit Blattgold, personalisierbar."
    }
  },
  {
    id: "sample-peony-bouquet",
    category: "bouquets",
    price: 55,
    available: true,
    imageUrl: "products/bouquet.jpg",
    name: {
      ar: "باقة بيوني وورد جوري وردي",
      en: "Blush Peony & Pink Rose Bouquet",
      de: "Blush Pfingstrosen & Rosenstrauß"
    },
    description: {
      ar: "باقة ورود طبيعية ناعمة بتغليف كريمي فاخر وشريط ساتان وردي وبطاقة إهداء.",
      en: "Fresh blush peonies and roses wrapped in matte cream paper with a silk rose ribbon.",
      de: "Frische Pfingstrosen und Rosen in cremefarbenem Papier mit rosafarbenem Satinband."
    }
  },
  {
    id: "sample-thankyou-plaque",
    category: "plaques",
    price: 29,
    available: true,
    imageUrl: "products/plaque.jpg",
    name: {
      ar: "لوحة شكر جبسية مقوّسة بالروز قولد",
      en: "Arched Blush Gypsum Thank You Plaque",
      de: "Bogenförmige Gips-Dankestafel Roségold"
    },
    description: {
      ar: "لوحة جبس فنية مع قاعدة أنيقة وورد مجفف وتخصيص العبارة حسب مناسبتك.",
      en: "Minimalist arched gypsum plaque on a stand with dried baby's breath and rose-gold lettering.",
      de: "Elegante Gips-Tafel mit Standfuß, Trockenblumen und personalisierbarer Schrift."
    }
  },
  {
    id: "sample-custom-box",
    category: "custom",
    price: 68,
    available: true,
    imageUrl: "products/custom-box.jpg",
    name: {
      ar: "بوكس الإهداء البناتي الفاخر",
      en: "Luxury Blush Keepsake Gift Box",
      de: "Luxuriöse Blush-Geschenkbox"
    },
    description: {
      ar: "تنسيق خاص يضم وروداً وردية، شمعة جبسية معطرة، وكوستر راتنج بلمسة ذهبية.",
      en: "Curated pastel box with pink roses, ribbed gypsum scented candle, and a pearl resin coaster.",
      de: "Liebevoll zusammengestellte Box mit Rosen, Duftkerze aus Gips und Harz-Untersetzer."
    }
  }
];

/* ============================================================================
   Application State
   ============================================================================ */
let currentLang = getSavedLang();
let activeCategory = "all";
let activeSort = "newest";
let searchQuery = "";
let allProducts = [];
let productsLoaded = false;

let storeSettings = {
  storeName: "دار الهدايا",
  whatsappNumber: "",
  currency: "€",
  instagramUrl: "https://instagram.com",
  deliveryAreas: ""
};

let cart = loadCart();

/* ============================================================================
   DOM References
   ============================================================================ */
const els = {
  langSelect: document.getElementById("langSelect"),
  searchInput: document.getElementById("searchInput"),
  menuToggleBtn: document.getElementById("menuToggleBtn"),
  navOverlay: document.getElementById("navOverlay"),
  navDrawer: document.getElementById("navDrawer"),
  closeNavBtn: document.getElementById("closeNavBtn"),
  catButtons: document.querySelectorAll(".cat-item"),
  sortButtons: document.querySelectorAll(".pill-tab"),
  productsLoading: document.getElementById("productsLoading"),
  productsEmpty: document.getElementById("productsEmpty"),
  productsGrid: document.getElementById("productsGrid"),
  cartTrigger: document.getElementById("cartTrigger"),
  cartCount: document.getElementById("cartCount"),
  cartOverlay: document.getElementById("cartOverlay"),
  cartDrawer: document.getElementById("cartDrawer"),
  closeCartBtn: document.getElementById("closeCartBtn"),
  cartEmpty: document.getElementById("cartEmpty"),
  cartContent: document.getElementById("cartContent"),
  cartItemsList: document.getElementById("cartItemsList"),
  cartFooter: document.getElementById("cartFooter"),
  cartTotalValue: document.getElementById("cartTotalValue"),
  checkoutError: document.getElementById("checkoutError"),
  customerName: document.getElementById("customerName"),
  customerAddress: document.getElementById("customerAddress"),
  customerNotes: document.getElementById("customerNotes"),
  whatsappOrderBtn: document.getElementById("whatsappOrderBtn"),
  footerDeliveryText: document.getElementById("footerDeliveryText"),
  footerInstagram: document.getElementById("footerInstagram"),
  footerWhatsapp: document.getElementById("footerWhatsapp"),
  footerYear: document.getElementById("footerYear"),
  toastContainer: document.getElementById("toastContainer")
};

/* ============================================================================
   Utility Functions
   ============================================================================ */
function getSavedLang() {
  const saved = localStorage.getItem(STORAGE_KEYS.LANG);
  return saved && TRANSLATIONS[saved] ? saved : "ar";
}

function t(key) {
  return TRANSLATIONS[currentLang]?.[key] ?? TRANSLATIONS.ar[key] ?? key;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeImageUrl(rawUrl) {
  const url = String(rawUrl ?? "").trim();
  if (!url) return FALLBACK_IMAGE;

  // Allow safe local relative product paths (e.g. products/bouquet.jpg)
  if (/^(?:\.?\/)?products\/[a-zA-Z0-9._-]+$/i.test(url)) {
    return url;
  }

  if (!/^https?:\/\//i.test(url)) return FALLBACK_IMAGE;

  const driveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1000`;
  }

  return url;
}

function getLocalizedField(fieldObj, fallback = "") {
  if (!fieldObj) return fallback;
  if (typeof fieldObj === "string") return fieldObj;
  return (
    fieldObj[currentLang]?.trim() ||
    fieldObj.ar?.trim() ||
    fieldObj.en?.trim() ||
    fieldObj.de?.trim() ||
    fallback
  );
}

function formatPrice(amount) {
  const num = Number(amount) || 0;
  const formatted = Number.isInteger(num) ? num.toString() : num.toFixed(2);
  return `${formatted} ${storeSettings.currency}`;
}

function cleanPhoneNumber(raw) {
  return String(raw ?? "").replace(/[^\d]/g, "");
}

function showToast(message, type = "") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`.trim();
  toast.textContent = message;
  els.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

/* ============================================================================
   Language & Direction Management
   ============================================================================ */
function applyLanguage(lang) {
  if (!TRANSLATIONS[lang]) return;
  currentLang = lang;
  localStorage.setItem(STORAGE_KEYS.LANG, lang);

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  if (els.langSelect) {
    els.langSelect.value = lang;
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key === "footerDeliveryDefault" && storeSettings.deliveryAreas) {
      return;
    }
    el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.setAttribute("placeholder", t(key));
  });

  updateStoreBranding();
  if (productsLoaded) renderProducts();
  renderCart();
}

/* ============================================================================
   Store Settings & Branding
   ============================================================================ */
function updateStoreBranding() {
  const name = storeSettings.storeName || "دار الهدايا";
  document.querySelectorAll("[data-store-name]").forEach((el) => {
    el.textContent = name;
  });
  document.title = `${name} | ${t("pageTitleSuffix")}`;

  if (storeSettings.deliveryAreas && storeSettings.deliveryAreas.trim()) {
    els.footerDeliveryText.textContent = storeSettings.deliveryAreas.trim();
  } else {
    els.footerDeliveryText.textContent = t("footerDeliveryDefault");
  }

  const igUrl = storeSettings.instagramUrl?.trim();
  els.footerInstagram.href = igUrl && /^https?:\/\//i.test(igUrl) ? igUrl : "https://instagram.com";

  const phone = cleanPhoneNumber(storeSettings.whatsappNumber);
  els.footerWhatsapp.href = phone ? `https://wa.me/${phone}` : "https://wa.me/";
}

/* ============================================================================
   Products Filtering, Sorting & Rendering
   ============================================================================ */
function setCategory(cat) {
  activeCategory = cat;
  els.catButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === cat);
  });
  if (productsLoaded) renderProducts();
}

function renderProducts() {
  els.productsLoading.hidden = true;

  const q = searchQuery.trim().toLowerCase();

  let list = allProducts.filter((p) => {
    if (p.available === false) return false;
    if (activeCategory !== "all" && p.category !== activeCategory) return false;
    if (q) {
      const hay = [
        p.name?.ar, p.name?.en, p.name?.de,
        p.description?.ar, p.description?.en, p.description?.de
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (activeSort === "price-asc") {
    list = [...list].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  } else if (activeSort === "price-desc") {
    list = [...list].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  }

  if (list.length === 0) {
    els.productsGrid.hidden = true;
    els.productsEmpty.hidden = false;
    return;
  }

  els.productsEmpty.hidden = true;
  els.productsGrid.hidden = false;

  els.productsGrid.innerHTML = list
    .map((product) => {
      const title = escapeHtml(getLocalizedField(product.name));
      const desc = escapeHtml(getLocalizedField(product.description));
      const catLabel = escapeHtml(t(CATEGORY_KEY_MAP[product.category] || "catCustom"));
      const imgUrl = escapeHtml(normalizeImageUrl(product.imageUrl));
      const priceNum = Number(product.price) || 0;
      const formattedNum = Number.isInteger(priceNum) ? priceNum.toString() : priceNum.toFixed(2);
      const currency = escapeHtml(storeSettings.currency);
      const addLabel = escapeHtml(t("addToCart"));

      return `
        <article class="product-card" data-product-id="${escapeHtml(product.id)}">
          <div class="product-media">
            <img src="${imgUrl}" alt="${title}" loading="lazy" />
          </div>
          <div class="product-body">
            <h3 class="product-title"><span class="inline-badge">${catLabel}</span>${title}</h3>
            ${desc ? `<p class="product-desc">${desc}</p>` : ""}
            <div class="product-bottom">
              <div class="product-price">
                <span>${formattedNum}</span>
                <span class="currency">${currency}</span>
              </div>
              <button
                type="button"
                class="plus-btn"
                data-add-cart="${escapeHtml(product.id)}"
                aria-label="${addLabel}"
                title="${addLabel}"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  els.productsGrid.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (img.src !== FALLBACK_IMAGE) img.src = FALLBACK_IMAGE;
    });
  });
}

/* ============================================================================
   Cart Management (localStorage + Live Sync)
   ============================================================================ */
function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CART);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
}

function syncCartWithProducts() {
  if (!allProducts.length || !cart.length) return;
  const productMap = new Map(allProducts.map((p) => [p.id, p]));
  let updated = false;

  cart = cart
    .filter((item) => {
      const live = productMap.get(item.id);
      return !live || live.available !== false;
    })
    .map((item) => {
      const live = productMap.get(item.id);
      if (!live) return item;
      updated = true;
      return {
        ...item,
        name: live.name,
        price: Number(live.price) || 0,
        imageUrl: live.imageUrl || item.imageUrl
      };
    });

  if (updated) saveCart();
  renderCart();
}

function addToCart(productId) {
  const product = allProducts.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      imageUrl: product.imageUrl || "",
      qty: 1
    });
  }

  saveCart();
  renderCart();
  bumpCartBadge();
  showToast(t("addedToast"), "success");
}

function updateCartQty(productId, delta) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== productId);
    showToast(t("removedToast"));
  }

  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((i) => i.id !== productId);
  saveCart();
  renderCart();
  showToast(t("removedToast"));
}

function bumpCartBadge() {
  els.cartCount.classList.remove("bump");
  void els.cartCount.offsetWidth;
  els.cartCount.classList.add("bump");
  setTimeout(() => els.cartCount.classList.remove("bump"), 220);
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + (Number(item.price) || 0) * item.qty, 0);
}

function renderCart() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  els.cartCount.textContent = String(totalCount);

  if (cart.length === 0) {
    els.cartEmpty.hidden = false;
    els.cartContent.hidden = true;
    els.cartFooter.hidden = true;
    return;
  }

  els.cartEmpty.hidden = true;
  els.cartContent.hidden = false;
  els.cartFooter.hidden = false;

  els.cartItemsList.innerHTML = cart
    .map((item) => {
      const title = escapeHtml(getLocalizedField(item.name));
      const imgUrl = escapeHtml(normalizeImageUrl(item.imageUrl));
      const subtotal = formatPrice((Number(item.price) || 0) * item.qty);

      return `
        <div class="cart-item" data-cart-id="${escapeHtml(item.id)}">
          <img class="cart-item-img" src="${imgUrl}" alt="${title}" />
          <div class="cart-item-info">
            <div class="cart-item-top">
              <div class="cart-item-title">${title}</div>
              <button type="button" class="cart-item-remove" data-cart-action="remove" data-id="${escapeHtml(item.id)}" aria-label="Remove">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6M14 11v6" />
                </svg>
              </button>
            </div>
            <div class="cart-item-bottom">
              <div class="qty-control">
                <button type="button" class="qty-btn" data-cart-action="dec" data-id="${escapeHtml(item.id)}" aria-label="Decrease">−</button>
                <span class="qty-value">${item.qty}</span>
                <button type="button" class="qty-btn" data-cart-action="inc" data-id="${escapeHtml(item.id)}" aria-label="Increase">+</button>
              </div>
              <span class="cart-item-subtotal">${escapeHtml(subtotal)}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  els.cartItemsList.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (img.src !== FALLBACK_IMAGE) img.src = FALLBACK_IMAGE;
    });
  });

  els.cartTotalValue.textContent = formatPrice(getCartTotal());
}

/* ============================================================================
   Drawers Open / Close
   ============================================================================ */
function openCart() {
  closeNav();
  els.cartOverlay.classList.add("open");
  els.cartDrawer.classList.add("open");
  els.cartOverlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  els.cartOverlay.classList.remove("open");
  els.cartDrawer.classList.remove("open");
  els.cartOverlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function openNav() {
  closeCart();
  els.navOverlay.classList.add("open");
  els.navDrawer.classList.add("open");
  els.navOverlay.setAttribute("aria-hidden", "false");
  els.menuToggleBtn.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
}

function closeNav() {
  els.navOverlay.classList.remove("open");
  els.navDrawer.classList.remove("open");
  els.navOverlay.setAttribute("aria-hidden", "true");
  els.menuToggleBtn.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}

/* ============================================================================
   WhatsApp Order Checkout
   ============================================================================ */
function handleWhatsAppOrder() {
  els.checkoutError.hidden = true;

  if (cart.length === 0) {
    showCheckoutError(t("errEmptyCart"));
    return;
  }

  const name = els.customerName.value.trim();
  const address = els.customerAddress.value.trim();
  const notes = els.customerNotes.value.trim();

  const phone = cleanPhoneNumber(storeSettings.whatsappNumber);
  if (!phone) {
    showCheckoutError(t("errMissingWhatsapp"));
    return;
  }

  const storeName = storeSettings.storeName || "دار الهدايا";
  const lines = [
    `${t("waGreeting")} *${storeName}* ✨`,
    "",
    `*${t("waProductsHeading")}*`
  ];

  cart.forEach((item, index) => {
    const itemName = getLocalizedField(item.name);
    const subtotal = formatPrice((Number(item.price) || 0) * item.qty);
    lines.push(`${index + 1}. ${itemName} × ${item.qty} — ${subtotal}`);
  });

  lines.push("");
  lines.push(`*${t("waTotal")}* ${formatPrice(getCartTotal())}`);

  if (name || address || notes) {
    lines.push("");
    lines.push(`*${t("waCustomerInfo")}*`);
    if (name) {
      lines.push(`• ${t("waName")} ${name}`);
    }
    if (address) {
      lines.push(`• ${t("waAddress")} ${address}`);
    }
    if (notes) {
      lines.push(`• ${t("waNotes")} ${notes}`);
    }
  }

  const encodedMessage = encodeURIComponent(lines.join("\n"));
  const waUrl = `https://wa.me/${phone}?text=${encodedMessage}`;

  window.open(waUrl, "_blank", "noopener,noreferrer");
}

function showCheckoutError(msg) {
  els.checkoutError.textContent = msg;
  els.checkoutError.hidden = false;
}

/* ============================================================================
   Firebase Real-Time Subscriptions
   ============================================================================ */
function loadLocalDemoState() {
  // Load custom settings saved from Admin Panel (local mode)
  try {
    const rawSettings = localStorage.getItem(STORAGE_KEYS.LOCAL_SETTINGS);
    if (rawSettings) {
      const data = JSON.parse(rawSettings);
      storeSettings = {
        storeName: data.storeName || storeSettings.storeName,
        whatsappNumber: data.whatsappNumber || "",
        currency: data.currency || "€",
        instagramUrl: data.instagramUrl || "",
        deliveryAreas: data.deliveryAreas || ""
      };
      updateStoreBranding();
    }
  } catch {
    // ignore malformed localStorage
  }

  // Load products saved from Admin Panel (local mode), or fall back to SAMPLE_PRODUCTS
  try {
    const rawProducts = localStorage.getItem(STORAGE_KEYS.LOCAL_PRODUCTS);
    if (rawProducts) {
      const parsed = JSON.parse(rawProducts);
      if (Array.isArray(parsed)) {
        allProducts = parsed;
      } else {
        allProducts = SAMPLE_PRODUCTS;
      }
    } else {
      allProducts = SAMPLE_PRODUCTS;
    }
  } catch {
    allProducts = SAMPLE_PRODUCTS;
  }

  productsLoaded = true;
  renderProducts();
  syncCartWithProducts();
}

async function tryLoadNetlifyDatabase(maxAttempts = 3) {
  if (window.location.protocol === "file:") return false;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const res = await fetch(`/api/store?_t=${Date.now()}`, {
        cache: "no-store",
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) {
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 800 * attempt));
          continue;
        }
        return false;
      }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) return false;

      const data = await res.json();
      if (!Array.isArray(data.products)) return false;

      if (data.settings) {
        storeSettings = {
          storeName: data.settings.storeName || storeSettings.storeName,
          whatsappNumber: data.settings.whatsappNumber || "",
          currency: data.settings.currency || "€",
          instagramUrl: data.settings.instagramUrl || "",
          deliveryAreas: data.settings.deliveryAreas || ""
        };
        updateStoreBranding();
      }

      allProducts = data.products;
      productsLoaded = true;
      renderProducts();
      syncCartWithProducts();
      return true;
    } catch {
      clearTimeout(timer);
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 800 * attempt));
      }
    }
  }
  return false;
}

async function initFirebaseSubscriptions() {
  // 0. Always render local/sample products IMMEDIATELY so storefront is never blank or stuck
  loadLocalDemoState();

  // 1. Prefer live Netlify Database (Postgres) backend when hosted on Netlify
  const netlifyConnected = await tryLoadNetlifyDatabase();
  if (netlifyConnected) {
    window.addEventListener("focus", () => {
      tryLoadNetlifyDatabase(1);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        tryLoadNetlifyDatabase(1);
      }
    });
    setInterval(() => {
      if (document.visibilityState === "visible") {
        tryLoadNetlifyDatabase(1);
      }
    }, 20000);
    return;
  }

  // 2. Keep local demo mode synchronized across tabs when Firebase is not configured
  if (!isFirebaseConfigured || window.location.protocol === "file:") {
    window.addEventListener("storage", (e) => {
      if (
        e.key === STORAGE_KEYS.LOCAL_PRODUCTS ||
        e.key === STORAGE_KEYS.LOCAL_SETTINGS
      ) {
        loadLocalDemoState();
      }
    });
    return;
  }

  // Safety timeout so loading never hangs forever if network/Firestore stalls
  const loadTimeout = setTimeout(() => {
    if (!productsLoaded) {
      allProducts = SAMPLE_PRODUCTS;
      productsLoaded = true;
      renderProducts();
      syncCartWithProducts();
    }
  }, 8000);

  try {
    const [{ db }, firestore] = await Promise.all([
      getFirebaseServices(),
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-firestore.js`)
    ]);

    if (!db) {
      clearTimeout(loadTimeout);
      allProducts = SAMPLE_PRODUCTS;
      productsLoaded = true;
      renderProducts();
      syncCartWithProducts();
      return;
    }

    const { collection, doc, onSnapshot } = firestore;

    // Real-time store settings (`settings/store`)
    onSnapshot(
      doc(db, "settings", "store"),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          storeSettings = {
            storeName: data.storeName || storeSettings.storeName,
            whatsappNumber: data.whatsappNumber || "",
            currency: data.currency || "€",
            instagramUrl: data.instagramUrl || "",
            deliveryAreas: data.deliveryAreas || ""
          };
          updateStoreBranding();
          if (productsLoaded) renderProducts();
          renderCart();
        }
      },
      (error) => {
        console.error("Failed to listen to settings/store:", error);
      }
    );

    // Real-time products (`products`)
    onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        clearTimeout(loadTimeout);
        allProducts = snapshot.docs
          .map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data()
          }))
          .sort((a, b) => {
            const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : Number(a.createdAt) || 0;
            const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : Number(b.createdAt) || 0;
            return timeB - timeA;
          });

        productsLoaded = true;
        renderProducts();
        syncCartWithProducts();
      },
      (error) => {
        clearTimeout(loadTimeout);
        console.error("Failed to listen to products:", error);
        els.productsLoading.hidden = true;
        els.productsEmpty.hidden = false;
        els.productsEmpty.querySelector("p").textContent = t("loadError");
      }
    );
  } catch (error) {
    clearTimeout(loadTimeout);
    console.error("Firebase init error:", error);
    allProducts = SAMPLE_PRODUCTS;
    productsLoaded = true;
    renderProducts();
    syncCartWithProducts();
  }
}

/* ============================================================================
   Event Listeners & Initialization
   ============================================================================ */
function initEvents() {
  // Language Dropdown
  els.langSelect.addEventListener("change", (e) => applyLanguage(e.target.value));

  // Live Search
  els.searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    if (productsLoaded) renderProducts();
  });

  // Side Nav Drawer
  els.menuToggleBtn.addEventListener("click", openNav);
  els.closeNavBtn.addEventListener("click", closeNav);
  els.navOverlay.addEventListener("click", closeNav);

  els.navDrawer.querySelectorAll("[data-nav-close]").forEach((el) => {
    el.addEventListener("click", closeNav);
  });

  els.navDrawer.querySelectorAll("[data-nav-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setCategory(btn.dataset.navCategory);
      closeNav();
      document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Circular Category Buttons
  els.catButtons.forEach((btn) => {
    btn.addEventListener("click", () => setCategory(btn.dataset.category));
  });

  // Sort Pill Tabs
  els.sortButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSort = btn.dataset.sort;
      els.sortButtons.forEach((b) => b.classList.toggle("active", b === btn));
      if (productsLoaded) renderProducts();
    });
  });

  // Add to Cart (Event Delegation)
  els.productsGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add-cart]");
    if (!btn) return;
    addToCart(btn.dataset.addCart);
  });

  // Cart Drawer
  els.cartTrigger.addEventListener("click", openCart);
  els.closeCartBtn.addEventListener("click", closeCart);
  els.cartOverlay.addEventListener("click", closeCart);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (els.cartDrawer.classList.contains("open")) closeCart();
      if (els.navDrawer.classList.contains("open")) closeNav();
    }
  });

  // Cart Item Actions
  els.cartItemsList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cart-action]");
    if (!btn) return;
    const { cartAction, id } = btn.dataset;
    if (cartAction === "inc") updateCartQty(id, 1);
    else if (cartAction === "dec") updateCartQty(id, -1);
    else if (cartAction === "remove") removeFromCart(id);
  });

  // WhatsApp Order
  els.whatsappOrderBtn.addEventListener("click", handleWhatsAppOrder);

  [els.customerName, els.customerAddress].forEach((input) => {
    input.addEventListener("input", () => {
      els.checkoutError.hidden = true;
    });
  });
}

function init() {
  els.footerYear.textContent = String(new Date().getFullYear());
  initEvents();
  applyLanguage(currentLang);
  renderCart();
  initFirebaseSubscriptions();
}

init();
