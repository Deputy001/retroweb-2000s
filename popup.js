const DEFAULT_SETTINGS = {
  enabled: true,
  era: "web20",
  colorMode: "auto",
  lang: "auto",
  autoResolution: true,
  bgTexture: true,
  compactDensity: true,
  classicLinks: true,
  beveledControls: true,
  retroScrollbars: true,
  crtOverlay: false,
  statusBar: true,
  disabledSites: []
};

const I18N = {
  tr: {
    enableGlobal: "RetroWeb'i tüm sitelerde etkinleştir",
    colorModeTitle: "Renk Modu",
    modeLight: "Aydınlık",
    modeDark: "Karanlık",
    modeAuto: "Otomatik",
    eraTitle: "Dönem Teması (2000–2010)",
    eraClassicTitle: "2000–2004 Klasik",
    eraClassicDesc: "(3D kenarlıklar, Win2K / Winamp)",
    eraWeb20Title: "2005–2008 Web 2.0",
    eraWeb20Desc: "(Parlak gradyanlar, phpBB / Portal)",
    eraAeroTitle: "2007–2010 Frutiger Aero",
    eraAeroDesc: "(Vista cam efekti, parlak UI)",
    optionsTitle: "Retro Özellikler",
    optAutoRes: "Ekran çözünürlüğüne göre otomatik UI ölçekleme",
    optTexture: "2000'ler arka plan dokusu (çizgili / piksel / cam)",
    optDensity: "Kompakt 2000'ler bilgi yoğunluğu",
    optLinks: "Klasik altı çizili bağlantılar (#0000EE / Cyan)",
    optControls: "3D kabartmalı / parlak butonlar ve kutular",
    optScroll: "Klasik kalın kaydırma çubukları",
    optStatus: "Alt durum çubuğu (Çözünürlük, Sayaç, ▲ Yukarı)",
    optCrt: "Hafif CRT monitör tarama çizgileri",
    screen: "Ekran",
    tierCompact: "Kompakt",
    tierStandard: "Standart",
    tierWide: "Geniş Ekran",
    sysPage: "Sistem sayfası",
    unavail: "Kullanılamaz",
    enableSite: "Bu sitede aç",
    disableSite: "Bu sitede kapat",
    resetBtn: "Sıfırla"
  },
  en: {
    enableGlobal: "Enable RetroWeb on all sites",
    colorModeTitle: "Color Mode",
    modeLight: "Light",
    modeDark: "Dark",
    modeAuto: "Auto",
    eraTitle: "Era Theme (2000–2010)",
    eraClassicTitle: "2000–2004 Classic",
    eraClassicDesc: "(3D bevels, Win2K / Winamp)",
    eraWeb20Title: "2005–2008 Web 2.0",
    eraWeb20Desc: "(Glossy gradients, phpBB / Portal)",
    eraAeroTitle: "2007–2010 Frutiger Aero",
    eraAeroDesc: "(Vista glass, glossy UI)",
    optionsTitle: "Retro Features",
    optAutoRes: "Auto-scale UI to screen resolution",
    optTexture: "2000s background texture (pinstripes / grid / glass)",
    optDensity: "Compact 2000s information density",
    optLinks: "Classic underlined links (#0000EE / Cyan)",
    optControls: "3D beveled / glossy buttons & inputs",
    optScroll: "Classic chunky scrollbars",
    optStatus: "Bottom status bar (Resolution, Hits, ▲ Top)",
    optCrt: "Subtle CRT monitor scanlines",
    screen: "Screen",
    tierCompact: "Compact",
    tierStandard: "Standard",
    tierWide: "Widescreen",
    sysPage: "System page",
    unavail: "Unavailable",
    enableSite: "Enable site",
    disableSite: "Disable site",
    resetBtn: "Reset"
  },
  de: {
    enableGlobal: "RetroWeb auf allen Websites aktivieren",
    colorModeTitle: "Farbmodus",
    modeLight: "Hell",
    modeDark: "Dunkel",
    modeAuto: "Auto",
    eraTitle: "Epoche (2000–2010)",
    eraClassicTitle: "2000–2004 Klassisch",
    eraClassicDesc: "(3D-Ränder, Win2K / Winamp)",
    eraWeb20Title: "2005–2008 Web 2.0",
    eraWeb20Desc: "(Glanz-Verläufe, phpBB / Portal)",
    eraAeroTitle: "2007–2010 Frutiger Aero",
    eraAeroDesc: "(Vista-Glas, Glanz-UI)",
    optionsTitle: "Retro-Funktionen",
    optAutoRes: "UI automatisch an Bildschirmauflösung anpassen",
    optTexture: "2000er Hintergrundmuster (Streifen / Raster)",
    optDensity: "Kompakte 2000er Informationsdichte",
    optLinks: "Klassische unterstrichene Links (#0000EE / Cyan)",
    optControls: "3D-abgeschrägte / glänzende Schaltflächen",
    optScroll: "Klassische breite Bildlaufleisten",
    optStatus: "Statusleiste unten (Auflösung, Besucher)",
    optCrt: "Dezente CRT-Monitor-Scanlines",
    screen: "Bildschirm",
    tierCompact: "Kompakt",
    tierStandard: "Standard",
    tierWide: "Breitbild",
    sysPage: "Systemseite",
    unavail: "Nicht verfügbar",
    enableSite: "Aktivieren",
    disableSite: "Deaktivieren",
    resetBtn: "Reset"
  },
  fr: {
    enableGlobal: "Activer RetroWeb sur tous les sites",
    colorModeTitle: "Mode de couleur",
    modeLight: "Clair",
    modeDark: "Sombre",
    modeAuto: "Auto",
    eraTitle: "Thème d'époque (2000–2010)",
    eraClassicTitle: "2000–2004 Classique",
    eraClassicDesc: "(Biseaux 3D, Win2K / Winamp)",
    eraWeb20Title: "2005–2008 Web 2.0",
    eraWeb20Desc: "(Dégradés brillants, phpBB)",
    eraAeroTitle: "2007–2010 Frutiger Aero",
    eraAeroDesc: "(Effet verre Vista)",
    optionsTitle: "Options rétro",
    optAutoRes: "Adapter l'interface à la résolution d'écran",
    optTexture: "Texture d'arrière-plan années 2000",
    optDensity: "Densité compacte années 2000",
    optLinks: "Liens soulignés classiques (#0000EE / Cyan)",
    optControls: "Boutons et champs 3D / brillants",
    optScroll: "Barres de défilement classiques",
    optStatus: "Barre d'état (Résolution, Visites)",
    optCrt: "Lignes de balayage CRT subtiles",
    screen: "Écran",
    tierCompact: "Compact",
    tierStandard: "Standard",
    tierWide: "Grand écran",
    sysPage: "Page système",
    unavail: "Indisponible",
    enableSite: "Activer",
    disableSite: "Désactiver",
    resetBtn: "Reset"
  },
  es: {
    enableGlobal: "Activar RetroWeb en todos los sitios",
    colorModeTitle: "Modo de color",
    modeLight: "Claro",
    modeDark: "Oscuro",
    modeAuto: "Auto",
    eraTitle: "Tema de época (2000–2010)",
    eraClassicTitle: "2000–2004 Clásico",
    eraClassicDesc: "(Bordes 3D, Win2K / Winamp)",
    eraWeb20Title: "2005–2008 Web 2.0",
    eraWeb20Desc: "(Degradados brillantes, phpBB)",
    eraAeroTitle: "2007–2010 Frutiger Aero",
    eraAeroDesc: "(Efecto cristal Vista)",
    optionsTitle: "Funciones retro",
    optAutoRes: "Ajustar interfaz a la resolución de pantalla",
    optTexture: "Textura de fondo de los 2000",
    optDensity: "Densidad compacta de los 2000",
    optLinks: "Enlaces subrayados clásicos (#0000EE / Cyan)",
    optControls: "Botones y campos 3D / brillantes",
    optScroll: "Barras de desplazamiento clásicas",
    optStatus: "Barra de estado inferior (Resolución, Visitas)",
    optCrt: "Líneas sutiles de monitor CRT",
    screen: "Pantalla",
    tierCompact: "Compacto",
    tierStandard: "Estándar",
    tierWide: "Ancha",
    sysPage: "Página del sistema",
    unavail: "No disponible",
    enableSite: "Activar",
    disableSite: "Desactivar",
    resetBtn: "Reset"
  },
  ru: {
    enableGlobal: "Включить RetroWeb на всех сайтах",
    colorModeTitle: "Цветовой режим",
    modeLight: "Светлая",
    modeDark: "Тёмная",
    modeAuto: "Авто",
    eraTitle: "Тема эпохи (2000–2010)",
    eraClassicTitle: "2000–2004 Классика",
    eraClassicDesc: "(3D-рамки, Win2K / Winamp)",
    eraWeb20Title: "2005–2008 Web 2.0",
    eraWeb20Desc: "(Глянец, phpBB / Портал)",
    eraAeroTitle: "2007–2010 Frutiger Aero",
    eraAeroDesc: "(Стекло Vista, глянец)",
    optionsTitle: "Ретро-функции",
    optAutoRes: "Автомасштаб под разрешение экрана",
    optTexture: "Фоновая текстура 2000-х (полосы / сетка)",
    optDensity: "Компактная плотность 2000-х",
    optLinks: "Классические подчёркнутые ссылки",
    optControls: "3D-кнопки и глянцевые поля ввода",
    optScroll: "Классические широкие полосы прокрутки",
    optStatus: "Нижняя панель (Экран, Хиты, ▲ Вверх)",
    optCrt: "Лёгкие линии ЭЛТ-монитора (CRT)",
    screen: "Экран",
    tierCompact: "Компакт",
    tierStandard: "Стандарт",
    tierWide: "Широкий",
    sysPage: "Системная страница",
    unavail: "Недоступно",
    enableSite: "Включить",
    disableSite: "Отключить",
    resetBtn: "Сброс"
  }
};

const checkboxIds = [
  "enabled",
  "autoResolution",
  "bgTexture",
  "compactDensity",
  "classicLinks",
  "beveledControls",
  "retroScrollbars",
  "statusBar",
  "crtOverlay"
];

let currentHost = "";
let currentSettings = { ...DEFAULT_SETTINGS };

function getLangDict() {
  const code =
    currentSettings.lang === "auto"
      ? (navigator.language || "en").slice(0, 2).toLowerCase()
      : currentSettings.lang;
  return I18N[code] || I18N.en;
}

function applyTranslations() {
  const t = getLangDict();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (t[key]) el.textContent = t[key];
  });

  const resEl = document.getElementById("resIndicator");
  if (resEl && window.screen) {
    const sw = window.screen.width;
    const sh = window.screen.height;
    const tier = sw < 1050 ? t.tierCompact : sw <= 1550 ? t.tierStandard : t.tierWide;
    resEl.textContent = `${t.screen}: ${sw}×${sh} (${tier})`;
  }
  updateSiteButton();
}

function syncPopupTheme() {
  const mode = currentSettings.colorMode;
  const isDark =
    mode === "dark" ||
    (mode === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.body.classList.toggle("dark-ui", isDark);
}

function syncControlsFromState() {
  const langSel = document.getElementById("langSelect");
  if (langSel) langSel.value = currentSettings.lang || "auto";

  checkboxIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.checked = Boolean(currentSettings[id]);
  });

  document.querySelectorAll('input[name="era"]').forEach((radio) => {
    radio.checked = radio.value === currentSettings.era;
  });

  document.querySelectorAll('input[name="colorMode"]').forEach((radio) => {
    radio.checked = radio.value === currentSettings.colorMode;
  });
}

function updateSiteButton() {
  const t = getLangDict();
  const hostEl = document.getElementById("siteHost");
  const btn = document.getElementById("toggleSiteBtn");

  if (!currentHost) {
    hostEl.textContent = t.sysPage;
    btn.disabled = true;
    btn.textContent = t.unavail;
    return;
  }

  hostEl.textContent = currentHost;
  hostEl.title = currentHost;
  btn.disabled = false;

  const isDisabled = currentSettings.disabledSites.includes(currentHost);
  btn.textContent = isDisabled ? t.enableSite : t.disableSite;
}

function saveSettings(patch) {
  currentSettings = { ...currentSettings, ...patch };
  syncPopupTheme();
  applyTranslations();
  chrome.storage.sync.set(currentSettings);
}

function init() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!chrome.runtime.lastError && tabs && tabs[0]) {
      const tab = tabs[0];
      if (tab.url && (tab.url.startsWith("http://") || tab.url.startsWith("https://"))) {
        try {
          currentHost = new URL(tab.url).hostname;
        } catch {
          currentHost = "";
        }
      }
    }

    chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
      if (chrome.runtime.lastError) return;
      currentSettings = { ...DEFAULT_SETTINGS, ...items };
      syncControlsFromState();
      syncPopupTheme();
      applyTranslations();

      const langSel = document.getElementById("langSelect");
      if (langSel) {
        langSel.addEventListener("change", () => saveSettings({ lang: langSel.value }));
      }

      checkboxIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("change", () => saveSettings({ [id]: el.checked }));
      });

      document.querySelectorAll('input[name="era"]').forEach((radio) => {
        radio.addEventListener("change", () => {
          if (radio.checked) saveSettings({ era: radio.value });
        });
      });

      document.querySelectorAll('input[name="colorMode"]').forEach((radio) => {
        radio.addEventListener("change", () => {
          if (radio.checked) saveSettings({ colorMode: radio.value });
        });
      });

      document.getElementById("resetBtn").addEventListener("click", () => {
        currentSettings = { ...DEFAULT_SETTINGS, disabledSites: [] };
        syncControlsFromState();
        syncPopupTheme();
        applyTranslations();
        chrome.storage.sync.set(currentSettings);
      });

      document.getElementById("toggleSiteBtn").addEventListener("click", () => {
        if (!currentHost) return;
        const list = new Set(currentSettings.disabledSites || []);
        if (list.has(currentHost)) {
          list.delete(currentHost);
        } else {
          list.add(currentHost);
        }
        saveSettings({ disabledSites: Array.from(list) });
        updateSiteButton();
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", init);
