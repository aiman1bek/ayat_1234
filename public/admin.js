/**
 * Admin Panel Logic (admin.html)
 * - Firebase Authentication (Email/Password login & logout)
 * - Full Real-time Products CRUD in Firestore (`products`)
 * - Instant Image URL preview (supports ImgBB & Google Drive share links)
 * - Store Settings management (`settings/store`) applied live to storefront
 */

const {
  FIREBASE_SDK_VERSION = "10.14.1",
  getFirebaseServices = async () => ({ app: null, db: null, auth: null }),
  isFirebaseConfigured = false
} = window.FIREBASE_APP_CONFIG || {};

// Loaded dynamically only when Firebase is configured
let auth = null;
let db = null;
let fbAuth = null;
let fbStore = null;

/* ============================================================================
   Admin Translations (AR / EN / DE)
   ============================================================================ */
const TRANSLATIONS = {
  ar: {
    pageTitle: "لوحة تحكم المدير | إدارة المتجر",
    setupNotice: "الوضع المحلي مفعّل حالياً لتجربة لوحة التحكم فوراً — عند إضافة بيانات مشروعك في firebase-config.js يتم الربط تلقائياً مع Firebase.",
    adminPanelTitle: "لوحة تحكم المتجر",
    viewStore: "عرض المتجر",
    logout: "تسجيل الخروج",
    checkingAuth: "جاري التحقق من جلسة المدير...",
    loginTitle: "تسجيل دخول المدير",
    loginSubtitle: "أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى إدارة المتجر.",
    emailLabel: "البريد الإلكتروني",
    passwordLabel: "كلمة المرور",
    loginBtn: "دخول",
    loggingIn: "جاري تسجيل الدخول...",
    errInvalidLogin: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    errLoginGeneric: "تعذر تسجيل الدخول. تأكد من إعدادات Firebase واتصالك بالإنترنت.",
    statTotal: "إجمالي المنتجات",
    statVisible: "متوفر للعرض",
    statHidden: "مخفي",
    tabProducts: "إدارة المنتجات",
    tabSettings: "إعدادات المتجر",
    addProductTitle: "إضافة منتج جديد",
    editProductTitle: "تعديل المنتج",
    cancelEdit: "إلغاء التعديل",
    nameArLabel: "اسم المنتج (بالعربية) *",
    nameEnLabel: "اسم المنتج (بالإنجليزية)",
    nameDeLabel: "اسم المنتج (بالألمانية)",
    descArLabel: "وصف قصير (بالعربية)",
    descEnLabel: "وصف قصير (بالإنجليزية)",
    descDeLabel: "وصف قصير (بالألمانية)",
    priceLabel: "السعر *",
    categoryLabel: "التصنيف *",
    catAll: "الكل",
    catResin: "راتنج وجبس",
    catBouquets: "باقات ورود",
    catPlaques: "لوحات شكر",
    catCustom: "تنسيقات خاصة",
    imageUrlLabel: "رابط الصورة المباشر (.jpg / .png) *",
    imageUrlHint: "يدعم الروابط المباشرة من ImgBB أو أي استضافة صور، كما يحوّل روابط مشاركة Google Drive تلقائياً.",
    previewLoading: "جاري معاينة الصورة...",
    previewOk: "تم تحميل معاينة الصورة بنجاح",
    previewOkNote: "الصورة جاهزة للعرض في المتجر.",
    previewError: "تعذر تحميل الصورة من هذا الرابط",
    previewErrorNote: "تأكد من أن الرابط مباشر للصورة وعام (Public).",
    availableLabel: "متوفر وظاهر في المتجر (أزل التحديد لإخفاء المنتج)",
    saveProductBtn: "إضافة المنتج",
    updateProductBtn: "حفظ التعديلات",
    saving: "جاري الحفظ...",
    resetFormBtn: "تفريغ الحقول",
    productsListTitle: "المنتجات الحالية",
    searchPlaceholder: "ابحث باسم المنتج...",
    loadingProducts: "جاري تحميل المنتجات...",
    noProductsYet: "لا توجد منتجات مضافة حتى الآن.",
    statusVisible: "متوفر",
    statusHidden: "مخفي",
    actionEdit: "تعديل",
    actionHide: "إخفاء",
    actionShow: "إظهار",
    actionDelete: "حذف",
    confirmDelete: "هل أنت متأكد من حذف هذا المنتج نهائياً؟",
    toastAdded: "تمت إضافة المنتج بنجاح",
    toastUpdated: "تم تحديث المنتج بنجاح",
    toastDeleted: "تم حذف المنتج بنجاح",
    toastVisibilityChanged: "تم تحديث حالة ظهور المنتج",
    errProductValidation: "يرجى إدخال اسم المنتج بالعربية، السعر بشكل صحيح، ورابط صورة صالح.",
    errSaveFailed: "حدث خطأ أثناء الحفظ. تأكد من صلاحيات Firestore.",
    storeSettingsTitle: "إعدادات المتجر (تُطبق فوراً)",
    storeNameLabel: "اسم المتجر *",
    currencyLabel: "العملة *",
    whatsappLabel: "رقم الواتساب (بدون علامة +) *",
    whatsappHint: "أدخل رمز الدولة متبوعاً بالرقم بدون + أو مسافات (مثال: 491701234567 أو 966501234567).",
    instagramLabel: "رابط حساب إنستقرام (اختياري)",
    deliveryLabel: "مناطق التوصيل (اختياري)",
    saveSettingsBtn: "حفظ الإعدادات",
    toastSettingsSaved: "تم حفظ إعدادات المتجر بنجاح وتطبيقها فوراً",
    errSettingsValidation: "يرجى تعبئة اسم المتجر، العملة، ورقم الواتساب بشكل صحيح."
  },
  en: {
    pageTitle: "Admin Panel | Store Management",
    setupNotice: "Local preview mode is active so you can sign in right away — add your Firebase keys in firebase-config.js to connect live Firestore.",
    adminPanelTitle: "Store Admin Panel",
    viewStore: "View Store",
    logout: "Sign Out",
    checkingAuth: "Checking admin session...",
    loginTitle: "Admin Sign In",
    loginSubtitle: "Enter your email and password to manage your store.",
    emailLabel: "Email Address",
    passwordLabel: "Password",
    loginBtn: "Sign In",
    loggingIn: "Signing in...",
    errInvalidLogin: "Invalid email or password.",
    errLoginGeneric: "Sign in failed. Please check your Firebase configuration and connection.",
    statTotal: "Total Products",
    statVisible: "Available",
    statHidden: "Hidden",
    tabProducts: "Products",
    tabSettings: "Store Settings",
    addProductTitle: "Add New Product",
    editProductTitle: "Edit Product",
    cancelEdit: "Cancel Edit",
    nameArLabel: "Product Name (Arabic) *",
    nameEnLabel: "Product Name (English)",
    nameDeLabel: "Product Name (German)",
    descArLabel: "Short Description (Arabic)",
    descEnLabel: "Short Description (English)",
    descDeLabel: "Short Description (German)",
    priceLabel: "Price *",
    categoryLabel: "Category *",
    catAll: "All",
    catResin: "Resin & Gypsum",
    catBouquets: "Flower Bouquets",
    catPlaques: "Thank You Plaques",
    catCustom: "Custom Arrangements",
    imageUrlLabel: "Direct Image URL (.jpg / .png) *",
    imageUrlHint: "Supports direct image links from ImgBB or similar hosts, and auto-converts Google Drive share links.",
    previewLoading: "Loading preview...",
    previewOk: "Image preview loaded",
    previewOkNote: "Ready to display in the storefront.",
    previewError: "Unable to load image from this URL",
    previewErrorNote: "Make sure it is a direct, publicly accessible image link.",
    availableLabel: "Available & visible in store (uncheck to hide)",
    saveProductBtn: "Add Product",
    updateProductBtn: "Save Changes",
    saving: "Saving...",
    resetFormBtn: "Reset Form",
    productsListTitle: "Current Products",
    searchPlaceholder: "Search by product name...",
    loadingProducts: "Loading products...",
    noProductsYet: "No products added yet.",
    statusVisible: "Visible",
    statusHidden: "Hidden",
    actionEdit: "Edit",
    actionHide: "Hide",
    actionShow: "Show",
    actionDelete: "Delete",
    confirmDelete: "Are you sure you want to permanently delete this product?",
    toastAdded: "Product added successfully",
    toastUpdated: "Product updated successfully",
    toastDeleted: "Product deleted",
    toastVisibilityChanged: "Product visibility updated",
    errProductValidation: "Please provide an Arabic name, a valid price, and a valid image URL.",
    errSaveFailed: "Failed to save changes. Check your Firestore security rules.",
    storeSettingsTitle: "Store Settings (Live)",
    storeNameLabel: "Store Name *",
    currencyLabel: "Currency *",
    whatsappLabel: "WhatsApp Number (without +) *",
    whatsappHint: "Enter country code + phone number with digits only (e.g. 491701234567).",
    instagramLabel: "Instagram URL (Optional)",
    deliveryLabel: "Delivery Areas (Optional)",
    saveSettingsBtn: "Save Settings",
    toastSettingsSaved: "Store settings saved and applied live",
    errSettingsValidation: "Please enter a store name, currency, and valid WhatsApp number."
  },
  de: {
    pageTitle: "Admin-Bereich | Shop-Verwaltung",
    setupNotice: "Lokaler Vorschaumodus ist aktiv — fügen Sie Ihre Firebase-Daten in firebase-config.js hinzu, um Live-Firestore zu verbinden.",
    adminPanelTitle: "Shop-Verwaltung",
    viewStore: "Shop ansehen",
    logout: "Abmelden",
    checkingAuth: "Sitzung wird überprüft...",
    loginTitle: "Admin-Anmeldung",
    loginSubtitle: "Melden Sie sich mit E-Mail und Passwort an, um den Shop zu verwalten.",
    emailLabel: "E-Mail-Adresse",
    passwordLabel: "Passwort",
    loginBtn: "Anmelden",
    loggingIn: "Anmeldung läuft...",
    errInvalidLogin: "E-Mail-Adresse oder Passwort ist ungültig.",
    errLoginGeneric: "Anmeldung fehlgeschlagen. Bitte prüfen Sie Firebase-Konfiguration und Verbindung.",
    statTotal: "Produkte gesamt",
    statVisible: "Sichtbar",
    statHidden: "Ausgeblendet",
    tabProducts: "Produkte",
    tabSettings: "Shop-Einstellungen",
    addProductTitle: "Neues Produkt hinzufügen",
    editProductTitle: "Produkt bearbeiten",
    cancelEdit: "Bearbeitung abbrechen",
    nameArLabel: "Produktname (Arabisch) *",
    nameEnLabel: "Produktname (Englisch)",
    nameDeLabel: "Produktname (Deutsch)",
    descArLabel: "Kurzbeschreibung (Arabisch)",
    descEnLabel: "Kurzbeschreibung (Englisch)",
    descDeLabel: "Kurzbeschreibung (Deutsch)",
    priceLabel: "Preis *",
    categoryLabel: "Kategorie *",
    catAll: "Alle",
    catResin: "Harz & Gips",
    catBouquets: "Blumensträuße",
    catPlaques: "Dankestafeln",
    catCustom: "Individuelle Arrangements",
    imageUrlLabel: "Direkte Bild-URL (.jpg / .png) *",
    imageUrlHint: "Unterstützt Direktlinks von ImgBB usw. und wandelt Google-Drive-Links automatisch um.",
    previewLoading: "Vorschau wird geladen...",
    previewOk: "Bildvorschau erfolgreich geladen",
    previewOkNote: "Bereit für die Anzeige im Shop.",
    previewError: "Bild konnte unter dieser URL nicht geladen werden",
    previewErrorNote: "Stellen Sie sicher, dass es sich um einen öffentlichen Direktlink handelt.",
    availableLabel: "Verfügbar & im Shop sichtbar (abwählen zum Ausblenden)",
    saveProductBtn: "Produkt hinzufügen",
    updateProductBtn: "Änderungen speichern",
    saving: "Speichern...",
    resetFormBtn: "Zurücksetzen",
    productsListTitle: "Aktuelle Produkte",
    searchPlaceholder: "Nach Produktname suchen...",
    loadingProducts: "Produkte werden geladen...",
    noProductsYet: "Noch keine Produkte vorhanden.",
    statusVisible: "Sichtbar",
    statusHidden: "Versteckt",
    actionEdit: "Bearbeiten",
    actionHide: "Ausblenden",
    actionShow: "Einblenden",
    actionDelete: "Löschen",
    confirmDelete: "Möchten Sie dieses Produkt wirklich dauerhaft löschen?",
    toastAdded: "Produkt erfolgreich hinzugefügt",
    toastUpdated: "Produkt erfolgreich aktualisiert",
    toastDeleted: "Produkt gelöscht",
    toastVisibilityChanged: "Sichtbarkeit aktualisiert",
    errProductValidation: "Bitte geben Sie einen arabischen Namen, einen gültigen Preis und eine gültige Bild-URL an.",
    errSaveFailed: "Speichern fehlgeschlagen. Prüfen Sie Ihre Firestore-Sicherheitsregeln.",
    storeSettingsTitle: "Shop-Einstellungen (Sofort aktiv)",
    storeNameLabel: "Shop-Name *",
    currencyLabel: "Währung *",
    whatsappLabel: "WhatsApp-Nummer (ohne +) *",
    whatsappHint: "Ländervorwahl + Nummer ohne + oder Leerzeichen (z.B. 491701234567).",
    instagramLabel: "Instagram-URL (Optional)",
    deliveryLabel: "Liefergebiete (Optional)",
    saveSettingsBtn: "Einstellungen speichern",
    toastSettingsSaved: "Shop-Einstellungen gespeichert und sofort aktiv",
    errSettingsValidation: "Bitte Shop-Name, Währung und gültige WhatsApp-Nummer eingeben."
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
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none">
      <rect width="200" height="200" fill="#F3EDE4"/>
      <rect x="60" y="60" width="80" height="80" rx="14" stroke="#B8925A" stroke-width="3" stroke-dasharray="5 5"/>
      <path d="M80 112l16-20 14 14 10-10 18 16" stroke="#B8925A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  );

/* ============================================================================
   State
   ============================================================================ */
let currentLang = localStorage.getItem("gift_store_lang");
if (!currentLang || !TRANSLATIONS[currentLang]) currentLang = "ar";

let products = [];
let editingId = null;
let storeCurrency = "€";
let unsubscribeProducts = null;
let unsubscribeSettings = null;
let backendMode = "local"; // "netlify" | "firebase" | "local"

/* ============================================================================
   DOM Elements
   ============================================================================ */
const els = {
  langButtons: document.querySelectorAll(".lang-btn"),
  adminUserEmail: document.getElementById("adminUserEmail"),
  logoutBtn: document.getElementById("logoutBtn"),
  authLoading: document.getElementById("authLoading"),
  loginSection: document.getElementById("loginSection"),
  loginForm: document.getElementById("loginForm"),
  loginEmail: document.getElementById("loginEmail"),
  loginPassword: document.getElementById("loginPassword"),
  togglePasswordBtn: document.getElementById("togglePasswordBtn"),
  eyeIconShow: document.getElementById("eyeIconShow"),
  eyeIconHide: document.getElementById("eyeIconHide"),
  loginSubmitBtn: document.getElementById("loginSubmitBtn"),
  loginError: document.getElementById("loginError"),
  dashboardSection: document.getElementById("dashboardSection"),
  statTotal: document.getElementById("statTotal"),
  statVisible: document.getElementById("statVisible"),
  statHidden: document.getElementById("statHidden"),
  adminTabs: document.querySelectorAll(".admin-tab"),
  tabProducts: document.getElementById("tabProducts"),
  tabSettings: document.getElementById("tabSettings"),
  productFormCard: document.getElementById("productFormCard"),
  productFormHeading: document.getElementById("productFormHeading"),
  cancelEditBtn: document.getElementById("cancelEditBtn"),
  productFormError: document.getElementById("productFormError"),
  productForm: document.getElementById("productForm"),
  productId: document.getElementById("productId"),
  nameAr: document.getElementById("nameAr"),
  nameEn: document.getElementById("nameEn"),
  nameDe: document.getElementById("nameDe"),
  descAr: document.getElementById("descAr"),
  descEn: document.getElementById("descEn"),
  descDe: document.getElementById("descDe"),
  productPrice: document.getElementById("productPrice"),
  productCategory: document.getElementById("productCategory"),
  productImageUrl: document.getElementById("productImageUrl"),
  imagePreviewBox: document.getElementById("imagePreviewBox"),
  imagePreviewThumb: document.getElementById("imagePreviewThumb"),
  imagePreviewStatus: document.getElementById("imagePreviewStatus"),
  imagePreviewNote: document.getElementById("imagePreviewNote"),
  productAvailable: document.getElementById("productAvailable"),
  saveProductBtn: document.getElementById("saveProductBtn"),
  resetFormBtn: document.getElementById("resetFormBtn"),
  adminSearchInput: document.getElementById("adminSearchInput"),
  adminFilterCategory: document.getElementById("adminFilterCategory"),
  adminProductsLoading: document.getElementById("adminProductsLoading"),
  adminProductsEmpty: document.getElementById("adminProductsEmpty"),
  adminProductsList: document.getElementById("adminProductsList"),
  settingsForm: document.getElementById("settingsForm"),
  settingsError: document.getElementById("settingsError"),
  settingStoreName: document.getElementById("settingStoreName"),
  settingCurrency: document.getElementById("settingCurrency"),
  settingWhatsapp: document.getElementById("settingWhatsapp"),
  settingInstagram: document.getElementById("settingInstagram"),
  settingDelivery: document.getElementById("settingDelivery"),
  saveSettingsBtn: document.getElementById("saveSettingsBtn"),
  toastContainer: document.getElementById("toastContainer")
};

/* ============================================================================
   Helpers
   ============================================================================ */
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

const STORAGE_KEYS = {
  LOCAL_SESSION: "gift_store_local_admin_session",
  LOCAL_PRODUCTS: "gift_store_local_products",
  LOCAL_SETTINGS: "gift_store_local_settings"
};

/* Local mode admin credentials (used ONLY while Firebase is not yet configured) */
const LOCAL_ADMIN_USER = "admin@ayat.com";
const LOCAL_ADMIN_ALIAS = "admin";
const LOCAL_ADMIN_PASS = "Ayat@2026";

const DEFAULT_SAMPLE_PRODUCTS = [
  {
    id: "sample-resin-tray",
    category: "resin",
    price: 42,
    available: true,
    imageUrl: "products/resin-tray.jpg",
    createdAt: 1735600004000,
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
    createdAt: 1735600003000,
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
    createdAt: 1735600002000,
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
    createdAt: 1735600001000,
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

function getLocalProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOCAL_PRODUCTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  localStorage.setItem(STORAGE_KEYS.LOCAL_PRODUCTS, JSON.stringify(DEFAULT_SAMPLE_PRODUCTS));
  return [...DEFAULT_SAMPLE_PRODUCTS];
}

function saveLocalProducts(list) {
  localStorage.setItem(STORAGE_KEYS.LOCAL_PRODUCTS, JSON.stringify(list));
}

function getLocalSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOCAL_SETTINGS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    storeName: "دار الهدايا",
    currency: "€",
    whatsappNumber: "",
    instagramUrl: "",
    deliveryAreas: ""
  };
}

function saveLocalSettings(data) {
  localStorage.setItem(STORAGE_KEYS.LOCAL_SETTINGS, JSON.stringify(data));
}

function normalizeImageUrl(rawUrl) {
  const url = String(rawUrl ?? "").trim();
  if (!url) return "";
  if (/^(?:\.?\/)?products\/[a-zA-Z0-9._-]+$/i.test(url)) return url;
  if (!/^https?:\/\//i.test(url)) return "";
  const driveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1000`;
  }
  return url;
}

function showToast(message, type = "") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`.trim();
  toast.textContent = message;
  els.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 2800);
}

/* ============================================================================
   Language Switcher
   ============================================================================ */
function applyLanguage(lang) {
  if (!TRANSLATIONS[lang]) return;
  currentLang = lang;
  localStorage.setItem("gift_store_lang", lang);

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = t("pageTitle");

  els.langButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.setAttribute("placeholder", t(key));
  });

  // Preserve Edit vs Add heading/button labels
  els.productFormHeading.textContent = editingId ? t("editProductTitle") : t("addProductTitle");
  els.saveProductBtn.textContent = editingId ? t("updateProductBtn") : t("saveProductBtn");

  renderProductsList();
}

/* ============================================================================
   Live Image Preview
   ============================================================================ */
function updateImagePreview() {
  const raw = els.productImageUrl.value.trim();
  const normalized = normalizeImageUrl(raw);

  if (!normalized) {
    els.imagePreviewBox.hidden = true;
    return;
  }

  els.imagePreviewBox.hidden = false;
  els.imagePreviewStatus.textContent = t("previewLoading");
  els.imagePreviewStatus.style.color = "var(--text-secondary)";
  els.imagePreviewNote.textContent = "";

  const tester = new Image();
  tester.onload = () => {
    els.imagePreviewThumb.src = normalized;
    els.imagePreviewStatus.textContent = t("previewOk");
    els.imagePreviewStatus.style.color = "var(--success)";
    els.imagePreviewNote.textContent = t("previewOkNote");
  };
  tester.onerror = () => {
    els.imagePreviewThumb.src = FALLBACK_IMAGE;
    els.imagePreviewStatus.textContent = t("previewError");
    els.imagePreviewStatus.style.color = "var(--danger)";
    els.imagePreviewNote.textContent = t("previewErrorNote");
  };
  tester.src = normalized;
}

/* ============================================================================
   Products CRUD
   ============================================================================ */
function resetProductForm() {
  editingId = null;
  els.productForm.reset();
  els.productId.value = "";
  els.productAvailable.checked = true;
  els.productFormError.hidden = true;
  els.imagePreviewBox.hidden = true;
  els.cancelEditBtn.hidden = true;
  els.productFormHeading.textContent = t("addProductTitle");
  els.saveProductBtn.textContent = t("saveProductBtn");
}

function populateEditForm(product) {
  editingId = product.id;
  els.productId.value = product.id;
  els.nameAr.value = product.name?.ar || "";
  els.nameEn.value = product.name?.en || "";
  els.nameDe.value = product.name?.de || "";
  els.descAr.value = product.description?.ar || "";
  els.descEn.value = product.description?.en || "";
  els.descDe.value = product.description?.de || "";
  els.productPrice.value = product.price ?? "";
  els.productCategory.value = product.category || "resin";
  els.productImageUrl.value = product.imageUrl || "";
  els.productAvailable.checked = product.available !== false;

  els.productFormError.hidden = true;
  els.cancelEditBtn.hidden = false;
  els.productFormHeading.textContent = t("editProductTitle");
  els.saveProductBtn.textContent = t("updateProductBtn");

  updateImagePreview();
  els.productFormCard.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function handleSaveProduct(e) {
  e.preventDefault();
  els.productFormError.hidden = true;

  const nameAr = els.nameAr.value.trim();
  const price = parseFloat(els.productPrice.value);
  const rawImage = els.productImageUrl.value.trim();
  const imageUrl = normalizeImageUrl(rawImage);

  if (!nameAr || Number.isNaN(price) || price < 0 || !imageUrl) {
    els.productFormError.textContent = t("errProductValidation");
    els.productFormError.hidden = false;
    return;
  }

  const basePayload = {
    name: {
      ar: nameAr,
      en: els.nameEn.value.trim() || nameAr,
      de: els.nameDe.value.trim() || els.nameEn.value.trim() || nameAr
    },
    description: {
      ar: els.descAr.value.trim(),
      en: els.descEn.value.trim(),
      de: els.descDe.value.trim()
    },
    price,
    category: els.productCategory.value,
    imageUrl,
    available: els.productAvailable.checked
  };

  els.saveProductBtn.disabled = true;
  els.saveProductBtn.textContent = t("saving");

  try {
    if (backendMode === "netlify") {
      const url = editingId ? `/api/admin/products/${encodeURIComponent(editingId)}` : "/api/admin/products";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(basePayload)
      });
      if (res.status === 401) {
        openLoginUI();
        return;
      }
      if (!res.ok) throw new Error("Netlify DB product save failed");
      showToast(editingId ? t("toastUpdated") : t("toastAdded"), "success");
      resetProductForm();
      await loadNetlifyAdminData();
      return;
    }

    if (backendMode === "local") {
      const now = Date.now();
      if (editingId) {
        products = products.map((p) =>
          p.id === editingId ? { ...p, ...basePayload, updatedAt: now } : p
        );
        showToast(t("toastUpdated"), "success");
      } else {
        const newItem = {
          id: "local-" + now,
          ...basePayload,
          createdAt: now,
          updatedAt: now
        };
        products = [newItem, ...products];
        showToast(t("toastAdded"), "success");
      }
      saveLocalProducts(products);
      renderStats();
      renderProductsList();
      resetProductForm();
      return;
    }

    const payload = {
      ...basePayload,
      updatedAt: fbStore.serverTimestamp()
    };

    if (editingId) {
      await fbStore.updateDoc(fbStore.doc(db, "products", editingId), payload);
      showToast(t("toastUpdated"), "success");
    } else {
      await fbStore.addDoc(fbStore.collection(db, "products"), {
        ...payload,
        createdAt: fbStore.serverTimestamp()
      });
      showToast(t("toastAdded"), "success");
    }
    resetProductForm();
  } catch (error) {
    console.error("Error saving product:", error);
    els.productFormError.textContent = t("errSaveFailed");
    els.productFormError.hidden = false;
  } finally {
    els.saveProductBtn.disabled = false;
    els.saveProductBtn.textContent = editingId ? t("updateProductBtn") : t("saveProductBtn");
  }
}

async function handleToggleVisibility(product) {
  try {
    if (backendMode === "netlify") {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ available: product.available === false })
      });
      if (res.status === 401) {
        openLoginUI();
        return;
      }
      if (!res.ok) throw new Error("Toggle failed");
      showToast(t("toastVisibilityChanged"), "success");
      await loadNetlifyAdminData();
      return;
    }

    if (backendMode === "local") {
      products = products.map((p) =>
        p.id === product.id ? { ...p, available: p.available === false } : p
      );
      saveLocalProducts(products);
      renderStats();
      renderProductsList();
      showToast(t("toastVisibilityChanged"), "success");
      return;
    }

    await fbStore.updateDoc(fbStore.doc(db, "products", product.id), {
      available: product.available === false,
      updatedAt: fbStore.serverTimestamp()
    });
    showToast(t("toastVisibilityChanged"), "success");
  } catch (error) {
    console.error("Toggle visibility error:", error);
    showToast(t("errSaveFailed"), "error");
  }
}

async function handleDeleteProduct(productId) {
  if (!window.confirm(t("confirmDelete"))) return;
  try {
    if (backendMode === "netlify") {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
        method: "DELETE",
        credentials: "same-origin"
      });
      if (res.status === 401) {
        openLoginUI();
        return;
      }
      if (!res.ok) throw new Error("Delete failed");
      if (editingId === productId) resetProductForm();
      showToast(t("toastDeleted"));
      await loadNetlifyAdminData();
      return;
    }

    if (backendMode === "local") {
      products = products.filter((p) => p.id !== productId);
      saveLocalProducts(products);
      if (editingId === productId) resetProductForm();
      renderStats();
      renderProductsList();
      showToast(t("toastDeleted"));
      return;
    }

    await fbStore.deleteDoc(fbStore.doc(db, "products", productId));
    if (editingId === productId) resetProductForm();
    showToast(t("toastDeleted"));
  } catch (error) {
    console.error("Delete product error:", error);
    showToast(t("errSaveFailed"), "error");
  }
}

function renderStats() {
  const total = products.length;
  const visible = products.filter((p) => p.available !== false).length;
  const hiddenCount = total - visible;

  els.statTotal.textContent = String(total);
  els.statVisible.textContent = String(visible);
  els.statHidden.textContent = String(hiddenCount);
}

function renderProductsList() {
  const query = els.adminSearchInput.value.trim().toLowerCase();
  const catFilter = els.adminFilterCategory.value;

  const filtered = products.filter((p) => {
    if (catFilter !== "all" && p.category !== catFilter) return false;
    if (!query) return true;
    const hay = `${p.name?.ar || ""} ${p.name?.en || ""} ${p.name?.de || ""}`.toLowerCase();
    return hay.includes(query);
  });

  if (filtered.length === 0) {
    els.adminProductsList.hidden = true;
    els.adminProductsEmpty.hidden = false;
    return;
  }

  els.adminProductsEmpty.hidden = true;
  els.adminProductsList.hidden = false;

  els.adminProductsList.innerHTML = filtered
    .map((p) => {
      const isVisible = p.available !== false;
      const thumb = escapeHtml(normalizeImageUrl(p.imageUrl) || FALLBACK_IMAGE);
      const primaryTitle = escapeHtml(p.name?.[currentLang] || p.name?.ar || p.name?.en || "—");
      const secondaryTitles = [p.name?.ar, p.name?.en, p.name?.de]
        .filter((v, idx, arr) => v && arr.indexOf(v) === idx)
        .join(" • ");
      const catLabel = escapeHtml(t(CATEGORY_KEY_MAP[p.category] || "catCustom"));
      const price = `${Number(p.price) || 0} ${escapeHtml(storeCurrency)}`;
      const statusClass = isVisible ? "visible" : "hidden-item";
      const statusText = isVisible ? t("statusVisible") : t("statusHidden");
      const toggleLabel = isVisible ? t("actionHide") : t("actionShow");

      return `
        <div class="admin-product-row" data-id="${escapeHtml(p.id)}">
          <img class="admin-product-thumb" src="${thumb}" alt="${primaryTitle}" />
          <div class="admin-product-meta">
            <div class="admin-product-titles">${primaryTitle}</div>
            <div class="admin-product-sub">
              <span>${escapeHtml(secondaryTitles)}</span>
              <span>•</span>
              <strong>${price}</strong>
              <span>•</span>
              <span>${catLabel}</span>
              <span class="status-pill ${statusClass}">${escapeHtml(statusText)}</span>
            </div>
          </div>
          <div class="admin-product-actions">
            <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${escapeHtml(p.id)}">
              ${escapeHtml(t("actionEdit"))}
            </button>
            <button type="button" class="btn btn-outline btn-sm" data-action="toggle" data-id="${escapeHtml(p.id)}">
              ${escapeHtml(toggleLabel)}
            </button>
            <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHtml(p.id)}">
              ${escapeHtml(t("actionDelete"))}
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  els.adminProductsList.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (img.src !== FALLBACK_IMAGE) img.src = FALLBACK_IMAGE;
    });
  });
}

/* ============================================================================
   Store Settings (`settings/store`)
   ============================================================================ */
async function handleSaveSettings(e) {
  e.preventDefault();
  els.settingsError.hidden = true;

  const storeName = els.settingStoreName.value.trim();
  const currency = els.settingCurrency.value.trim();
  const whatsappNumber = els.settingWhatsapp.value.replace(/[^\d]/g, "");
  const instagramUrl = els.settingInstagram.value.trim();
  const deliveryAreas = els.settingDelivery.value.trim();

  if (!storeName || !currency || !whatsappNumber) {
    els.settingsError.textContent = t("errSettingsValidation");
    els.settingsError.hidden = false;
    return;
  }

  els.saveSettingsBtn.disabled = true;
  els.saveSettingsBtn.textContent = t("saving");

  try {
    if (backendMode === "netlify") {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          storeName,
          currency,
          whatsappNumber,
          instagramUrl,
          deliveryAreas
        })
      });
      if (res.status === 401) {
        openLoginUI();
        return;
      }
      if (!res.ok) throw new Error("Save settings failed");
      storeCurrency = currency;
      els.settingWhatsapp.value = whatsappNumber;
      renderProductsList();
      showToast(t("toastSettingsSaved"), "success");
      return;
    }

    if (backendMode === "local") {
      storeCurrency = currency;
      saveLocalSettings({
        storeName,
        currency,
        whatsappNumber,
        instagramUrl,
        deliveryAreas
      });
      els.settingWhatsapp.value = whatsappNumber;
      renderProductsList();
      showToast(t("toastSettingsSaved"), "success");
      return;
    }

    await fbStore.setDoc(
      fbStore.doc(db, "settings", "store"),
      {
        storeName,
        currency,
        whatsappNumber,
        instagramUrl,
        deliveryAreas,
        updatedAt: fbStore.serverTimestamp()
      },
      { merge: true }
    );
    els.settingWhatsapp.value = whatsappNumber;
    showToast(t("toastSettingsSaved"), "success");
  } catch (error) {
    console.error("Save settings error:", error);
    els.settingsError.textContent = t("errSaveFailed");
    els.settingsError.hidden = false;
  } finally {
    els.saveSettingsBtn.disabled = false;
    els.saveSettingsBtn.textContent = t("saveSettingsBtn");
  }
}

/* ============================================================================
   Firestore Realtime Listeners (Started only after Admin Auth succeeds)
   ============================================================================ */
function startAdminListeners() {
  stopAdminListeners();

  els.adminProductsLoading.hidden = false;
  els.adminProductsEmpty.hidden = true;
  els.adminProductsList.hidden = true;

  unsubscribeProducts = fbStore.onSnapshot(
    fbStore.collection(db, "products"),
    (snapshot) => {
      products = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : Number(a.createdAt) || 0;
          const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : Number(b.createdAt) || 0;
          return timeB - timeA;
        });

      els.adminProductsLoading.hidden = true;
      renderStats();
      renderProductsList();
    },
    (error) => {
      console.error("Admin products listener error:", error);
      els.adminProductsLoading.hidden = true;
      els.adminProductsEmpty.hidden = false;
    }
  );

  unsubscribeSettings = fbStore.onSnapshot(
    fbStore.doc(db, "settings", "store"),
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        storeCurrency = data.currency || "€";
        els.settingStoreName.value = data.storeName || "";
        els.settingCurrency.value = data.currency || "";
        els.settingWhatsapp.value = data.whatsappNumber || "";
        els.settingInstagram.value = data.instagramUrl || "";
        els.settingDelivery.value = data.deliveryAreas || "";
        renderProductsList();
      }
    },
    (error) => {
      console.error("Admin settings listener error:", error);
    }
  );
}

function stopAdminListeners() {
  if (unsubscribeProducts) {
    unsubscribeProducts();
    unsubscribeProducts = null;
  }
  if (unsubscribeSettings) {
    unsubscribeSettings();
    unsubscribeSettings = null;
  }
}

/* ============================================================================
   Authentication Handlers
   ============================================================================ */
function openDashboardUI(userEmail) {
  els.authLoading.hidden = true;
  els.loginSection.hidden = true;
  els.dashboardSection.hidden = false;
  els.logoutBtn.hidden = false;
  els.adminUserEmail.textContent = userEmail || "";
  els.adminUserEmail.hidden = false;
}

function openLoginUI() {
  els.authLoading.hidden = true;
  els.dashboardSection.hidden = true;
  els.logoutBtn.hidden = true;
  els.adminUserEmail.hidden = true;
  els.loginSection.hidden = false;
}

function startLocalAdminData() {
  products = getLocalProducts();
  els.adminProductsLoading.hidden = true;
  const settings = getLocalSettings();
  storeCurrency = settings.currency || "€";
  els.settingStoreName.value = settings.storeName || "";
  els.settingCurrency.value = settings.currency || "";
  els.settingWhatsapp.value = settings.whatsappNumber || "";
  els.settingInstagram.value = settings.instagramUrl || "";
  els.settingDelivery.value = settings.deliveryAreas || "";
  renderStats();
  renderProductsList();
}

async function loadNetlifyAdminData() {
  els.adminProductsLoading.hidden = false;
  els.adminProductsEmpty.hidden = true;
  els.adminProductsList.hidden = true;

  try {
    const [prodRes, setRes] = await Promise.all([
      fetch("/api/admin/products", { credentials: "same-origin", cache: "no-store" }),
      fetch("/api/admin/settings", { credentials: "same-origin", cache: "no-store" })
    ]);

    if (prodRes.status === 401 || setRes.status === 401) {
      openLoginUI();
      return;
    }

    if (prodRes.ok) {
      const prodData = await prodRes.json();
      products = Array.isArray(prodData.products) ? prodData.products : [];
    }

    if (setRes.ok) {
      const setData = await setRes.json();
      const s = setData.settings || {};
      storeCurrency = s.currency || "€";
      els.settingStoreName.value = s.storeName || "";
      els.settingCurrency.value = s.currency || "";
      els.settingWhatsapp.value = s.whatsappNumber || "";
      els.settingInstagram.value = s.instagramUrl || "";
      els.settingDelivery.value = s.deliveryAreas || "";
    }

    els.adminProductsLoading.hidden = true;
    renderStats();
    renderProductsList();
  } catch (error) {
    console.error("Failed to load Netlify admin data:", error);
    els.adminProductsLoading.hidden = true;
    els.adminProductsEmpty.hidden = false;
  }
}

async function handleLogin(e) {
  e.preventDefault();
  els.loginError.hidden = true;

  const email = els.loginEmail.value.trim();
  const password = els.loginPassword.value;

  if (!email || !password) {
    els.loginError.textContent = t("errInvalidLogin");
    els.loginError.hidden = false;
    return;
  }

  // Netlify Database backend mode
  if (backendMode === "netlify") {
    els.loginSubmitBtn.disabled = true;
    els.loginSubmitBtn.textContent = t("loggingIn");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.authenticated) {
        els.loginError.textContent = t("errInvalidLogin");
        els.loginError.hidden = false;
        return;
      }
      els.loginForm.reset();
      openDashboardUI(data.email || email);
      await loadNetlifyAdminData();
    } catch (error) {
      console.error("Netlify auth error:", error);
      els.loginError.textContent = t("errLoginGeneric");
      els.loginError.hidden = false;
    } finally {
      els.loginSubmitBtn.disabled = false;
      els.loginSubmitBtn.textContent = t("loginBtn");
    }
    return;
  }

  // Local mode login (active automatically while Firebase keys are not yet configured)
  if (backendMode === "local") {
    const normalizedEmail = email.toLowerCase();
    const isMatch =
      (normalizedEmail === LOCAL_ADMIN_USER || normalizedEmail === LOCAL_ADMIN_ALIAS) &&
      password === LOCAL_ADMIN_PASS;

    if (!isMatch) {
      els.loginError.textContent = t("errInvalidLogin");
      els.loginError.hidden = false;
      return;
    }

    sessionStorage.setItem(STORAGE_KEYS.LOCAL_SESSION, LOCAL_ADMIN_USER);
    els.loginForm.reset();
    openDashboardUI(LOCAL_ADMIN_USER);
    startLocalAdminData();
    return;
  }

  if (!auth || !fbAuth) {
    els.loginError.textContent = t("errLoginGeneric");
    els.loginError.hidden = false;
    return;
  }

  els.loginSubmitBtn.disabled = true;
  els.loginSubmitBtn.textContent = t("loggingIn");

  try {
    await fbAuth.signInWithEmailAndPassword(auth, email, password);
    els.loginForm.reset();
  } catch (error) {
    console.error("Login error:", error);
    const invalidCodes = [
      "auth/invalid-credential",
      "auth/user-not-found",
      "auth/wrong-password",
      "auth/invalid-email"
    ];
    els.loginError.textContent = invalidCodes.includes(error.code)
      ? t("errInvalidLogin")
      : t("errLoginGeneric");
    els.loginError.hidden = false;
  } finally {
    els.loginSubmitBtn.disabled = false;
    els.loginSubmitBtn.textContent = t("loginBtn");
  }
}

async function handleLogout() {
  try {
    if (backendMode === "netlify") {
      await fetch("/api/auth", { method: "DELETE", credentials: "same-origin" });
      openLoginUI();
      return;
    }

    if (backendMode === "local") {
      sessionStorage.removeItem(STORAGE_KEYS.LOCAL_SESSION);
      openLoginUI();
      return;
    }

    stopAdminListeners();
    if (auth && fbAuth) {
      await fbAuth.signOut(auth);
    }
  } catch (error) {
    console.error("Sign out error:", error);
  }
}

/* ============================================================================
   Init & Event Bindings
   ============================================================================ */
function initEvents() {
  // Language switcher
  els.langButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  // Auth
  els.loginForm.addEventListener("submit", handleLogin);
  els.logoutBtn.addEventListener("click", handleLogout);

  // Show / Hide Password Eye Toggle
  if (els.togglePasswordBtn) {
    els.togglePasswordBtn.addEventListener("click", () => {
      const isHidden = els.loginPassword.type === "password";
      els.loginPassword.type = isHidden ? "text" : "password";
      els.eyeIconShow.hidden = isHidden;
      els.eyeIconHide.hidden = !isHidden;
      els.togglePasswordBtn.setAttribute("aria-pressed", String(isHidden));
    });
  }

  // Dashboard tabs
  els.adminTabs.forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      const target = tabBtn.dataset.tab;
      els.adminTabs.forEach((b) => b.classList.toggle("active", b === tabBtn));
      els.tabProducts.hidden = target !== "products";
      els.tabSettings.hidden = target !== "settings";
    });
  });

  // Product form
  els.productForm.addEventListener("submit", handleSaveProduct);
  els.cancelEditBtn.addEventListener("click", resetProductForm);
  els.resetFormBtn.addEventListener("click", resetProductForm);
  els.productImageUrl.addEventListener("input", updateImagePreview);

  // Search & filter
  els.adminSearchInput.addEventListener("input", renderProductsList);
  els.adminFilterCategory.addEventListener("change", renderProductsList);

  // Product row actions (Event Delegation)
  els.adminProductsList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    const product = products.find((p) => p.id === id);
    if (!product) return;

    if (action === "edit") populateEditForm(product);
    else if (action === "toggle") handleToggleVisibility(product);
    else if (action === "delete") handleDeleteProduct(id);
  });

  // Store settings form
  els.settingsForm.addEventListener("submit", handleSaveSettings);
}

async function init() {
  initEvents();
  applyLanguage(currentLang);

  // 1. Auto-detect Netlify Database backend (`/api/auth`) over HTTP/HTTPS
  if (window.location.protocol !== "file:") {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const authRes = await fetch("/api/auth", {
        credentials: "same-origin",
        cache: "no-store",
        signal: controller.signal
      });
      clearTimeout(timer);
      const ct = authRes.headers.get("content-type") || "";
      if (authRes.ok && ct.includes("application/json")) {
        const data = await authRes.json();
        if (data.configured !== false) {
          backendMode = "netlify";
          if (data.authenticated) {
            openDashboardUI(data.email || "");
            await loadNetlifyAdminData();
          } else {
            openLoginUI();
          }
          return;
        }
      }
    } catch {
      clearTimeout(timer);
      // Fall through to Firebase / local mode
    }
  }

  // 2. Local mode when Firebase keys are not yet configured (works on Desktop file:// and static hosts too!)
  if (!isFirebaseConfigured || window.location.protocol === "file:") {
    backendMode = "local";
    const savedLocalAdmin = sessionStorage.getItem(STORAGE_KEYS.LOCAL_SESSION);
    if (savedLocalAdmin) {
      openDashboardUI(savedLocalAdmin);
      startLocalAdminData();
    } else {
      openLoginUI();
    }
    return;
  }

  // 3. Real Firebase mode
  backendMode = "firebase";

  // Show auth loader only while checking live Firebase session
  els.loginSection.hidden = true;
  els.authLoading.hidden = false;

  // Safety timeout so auth spinner never hangs forever
  let authResolved = false;
  const authTimeout = setTimeout(() => {
    if (!authResolved) {
      els.authLoading.hidden = true;
      els.loginSection.hidden = false;
      els.loginError.textContent = t("errLoginGeneric");
      els.loginError.hidden = false;
    }
  }, 8000);

  try {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
    const [services, authMod, storeMod] = await Promise.all([
      getFirebaseServices(),
      import(`${base}/firebase-auth.js`),
      import(`${base}/firebase-firestore.js`)
    ]);

    auth = services.auth;
    db = services.db;
    fbAuth = authMod;
    fbStore = storeMod;

    if (!auth) {
      clearTimeout(authTimeout);
      els.authLoading.hidden = true;
      els.loginSection.hidden = false;
      return;
    }

    fbAuth.onAuthStateChanged(auth, (user) => {
      authResolved = true;
      clearTimeout(authTimeout);
      els.authLoading.hidden = true;

      if (user) {
        els.loginSection.hidden = true;
        els.dashboardSection.hidden = false;
        els.logoutBtn.hidden = false;
        els.adminUserEmail.textContent = user.email || "";
        els.adminUserEmail.hidden = false;
        startAdminListeners();
      } else {
        stopAdminListeners();
        els.dashboardSection.hidden = true;
        els.logoutBtn.hidden = true;
        els.adminUserEmail.hidden = true;
        els.loginSection.hidden = false;
      }
    });
  } catch (error) {
    clearTimeout(authTimeout);
    console.error("Failed to initialize Firebase in admin:", error);
    els.authLoading.hidden = true;
    els.loginSection.hidden = false;
    els.loginError.textContent = t("errLoginGeneric");
    els.loginError.hidden = false;
  }
}

init();
