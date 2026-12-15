(() => {
  // Never run inside embedded third-party iframes
  if (window.top !== window.self) return;

  const DEFAULT_SETTINGS = {
    enabled: true,
    era: "web20",          // "early2000s" | "web20" | "aero"
    colorMode: "auto",     // "light" | "dark" | "auto"
    lang: "auto",          // "auto" | "tr" | "en" | "de" | "fr" | "es" | "ru"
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

  const STATUS_BAR_ID = "retroweb-2000s-statusbar";
  const CRT_ID = "retroweb-2000s-crt";

  const SKIP_TAGS = new Set([
    "SCRIPT", "STYLE", "LINK", "META", "NOSCRIPT", "BR", "HR",
    "IMG", "PICTURE", "VIDEO", "AUDIO", "SOURCE", "TRACK", "CANVAS",
    "IFRAME", "SVG", "PATH", "CIRCLE", "RECT", "LINE", "POLYGON", "G",
    "DEFS", "CLIPPATH", "MASK", "USE", "SYMBOL", "OPTION", "OPTGROUP"
  ]);

  // Exclude video player internals, maps, and rich code/doc editors from surface tagging
  const EXCLUDED_ANCESTOR_SELECTOR = [
    `#${STATUS_BAR_ID}`,
    "pre",
    "code",
    ".html5-video-player",
    ".ytp-bezel",
    ".ytp-bezel-text-wrapper",
    ".ytp-caption-window-container",
    ".video-js",
    ".vjs-control-bar",
    ".plyr",
    ".video-player__container",
    ".player-controls",
    ".watch-video",
    ".vp-player-ui-overlays",
    ".gm-style",
    ".kix-appview-editor",
    ".monaco-editor",
    ".CodeMirror"
  ].join(", ");

  const SB_I18N = {
    tr: { res: "Çözünürlük", hits: "Sayaç", top: "▲ Yukarı", light: "Aydınlık", dark: "Karanlık" },
    en: { res: "Res", hits: "Hits", top: "▲ Top", light: "Light", dark: "Dark" },
    de: { res: "Auflösung", hits: "Besucher", top: "▲ Oben", light: "Hell", dark: "Dunkel" },
    fr: { res: "Rés", hits: "Visites", top: "▲ Haut", light: "Clair", dark: "Sombre" },
    es: { res: "Res", hits: "Visitas", top: "▲ Arriba", light: "Claro", dark: "Oscuro" },
    ru: { res: "Экран", hits: "Хиты", top: "▲ Вверх", light: "Светлая", dark: "Тёмная" }
  };

  const ERA_LABELS = {
    early2000s: "2000–2004 Classic",
    web20: "2005–2008 Web 2.0",
    aero: "2007–2010 Frutiger Aero"
  };

  const darkMediaQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const rIC = window.requestIdleCallback || ((cb) => setTimeout(cb, 80));

  let observer = null;
  let scanTimer = null;
  let resizeTimer = null;
  let isCurrentlyActive = false;
  let activeSettings = { ...DEFAULT_SETTINGS };
  let scannedNodes = new WeakSet();
  let pendingRoots = new Set();

  function getHostname() {
    try {
      return window.location.hostname || "";
    } catch {
      return "";
    }
  }

  function resolveColorMode(mode) {
    if (mode === "dark") return "dark";
    if (mode === "light") return "light";
    return darkMediaQuery && darkMediaQuery.matches ? "dark" : "light";
  }

  function getResolutionTier() {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    let tier = "standard";
    let scale = "1";
    let maxW = "none";

    if (w < 1050) {
      tier = "compact";
      scale = "0.94";
      maxW = "100%";
    } else if (w <= 1550) {
      tier = "standard";
      scale = "1";
      maxW = "100%";
    } else if (w <= 2100) {
      tier = "wide";
      scale = "1.05";
      maxW = "1360px";
    } else {
      tier = "ultrawide";
      scale = "1.12";
      maxW = "1480px";
    }
    return { w, h, tier, scale, maxW };
  }

  function applyResolutionMetrics() {
    const root = document.documentElement;
    if (!root || !isCurrentlyActive) return;

    const info = getResolutionTier();
    if (activeSettings.autoResolution) {
      root.dataset.retrowebRes = info.tier;
      root.style.setProperty("--rw-ui-scale", info.scale);
      root.style.setProperty("--rw-max-width", info.maxW);
    } else {
      delete root.dataset.retrowebRes;
      root.style.removeProperty("--rw-ui-scale");
      root.style.removeProperty("--rw-max-width");
    }

    const resBadge = document.getElementById("rw-sb-res");
    if (resBadge) {
      resBadge.textContent = `${info.w}×${info.h}`;
    }
  }

  function hashHostToVisits(host) {
    let hash = 148203;
    for (let i = 0; i < host.length; i++) {
      hash = ((hash << 5) - hash + host.charCodeAt(i)) | 0;
    }
    const num = Math.abs(hash % 899999) + 100000;
    return String(num).padStart(6, "0");
  }

  function parseRgba(colorStr) {
    if (!colorStr || colorStr === "transparent") return null;
    const match = colorStr.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!match) return null;
    const r = Number(match[1]);
    const g = Number(match[2]);
    const b = Number(match[3]);
    const a = match[4] !== undefined ? Number(match[4]) : 1;
    return { r, g, b, a };
  }

  function getLuminance(c) {
    return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  }

  function isDarkColor(colorStr) {
    const c = parseRgba(colorStr);
    if (!c || c.a < 0.22) return false;
    return getLuminance(c) < 105;
  }

  function isLightColor(colorStr) {
    const c = parseRgba(colorStr);
    if (!c || c.a < 0.22) return false;
    return getLuminance(c) > 195;
  }

  function clearRetroTags() {
    scannedNodes = new WeakSet();
    pendingRoots.clear();
    document.querySelectorAll("[data-rw-surface], [data-rw-logo-fix]").forEach((el) => {
      delete el.dataset.rwSurface;
      delete el.dataset.rwLogoFix;
    });
  }

  function classifyElement(el, mode, vw, vh) {
    if (scannedNodes.has(el)) return;
    scannedNodes.add(el);

    const tag = el.tagName;
    if (!tag || SKIP_TAGS.has(tag)) return;
    if (el.id === STATUS_BAR_ID || el.id === CRT_ID) return;
    if (el.closest(EXCLUDED_ANCESTOR_SELECTOR)) return;

    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const role = el.getAttribute("role") || "";

    // 0. Dropdowns / Autocomplete Popovers / Menus
    if (role === "listbox" || role === "menu" || el.classList.contains("aajZCb") || el.classList.contains("UUbT9")) {
      el.dataset.rwSurface = "dropdown";
      return;
    }
    if (el.closest('[role="listbox"], [role="menu"], [data-rw-surface="dropdown"]')) {
      return;
    }

    // 1. Horizontal top <nav> vs vertical <nav> sidebar/tree
    if (tag === "NAV") {
      if (rect.width >= 260 && rect.height <= 96 && rect.width > rect.height * 2.4 && rect.top < 240) {
        el.dataset.rwSurface = "topbar";
      } else if (rect.height >= 180 && rect.width <= Math.min(380, vw * 0.36)) {
        el.dataset.rwSurface = "sidebar";
      }
      return;
    }

    if (tag === "HEADER") return;

    const bgDark = isDarkColor(style.backgroundColor);
    const bgLight = isLightColor(style.backgroundColor);
    const hasOpaqueBg = bgDark || bgLight;
    const needsRetheme = mode === "light" ? bgDark : bgLight;

    // 2. Search bar wrappers
    const isSearchWrapper =
      role === "search" ||
      ((tag === "DIV" || tag === "FORM" || tag.includes("-")) &&
        rect.height >= 28 &&
        rect.height <= 84 &&
        rect.width >= 180 &&
        rect.width <= vw * 0.72 &&
        el.querySelector('input[type="text"], input[type="search"], textarea') &&
        (hasOpaqueBg || parseFloat(style.borderRadius) >= 14));

    if (isSearchWrapper && !el.closest('[data-rw-surface="searchbar"]')) {
      el.dataset.rwSurface = "searchbar";
      return;
    }

    // 3. Vertical sidebars
    const isVerticalRail =
      hasOpaqueBg &&
      (rect.left <= 16 || rect.right >= vw - 16) &&
      rect.width >= 40 &&
      rect.width <= Math.min(380, vw * 0.35) &&
      rect.height >= vh * 0.38;

    if (isVerticalRail || tag === "ASIDE" || role === "complementary") {
      el.dataset.rwSurface = "sidebar";
      return;
    }

    // 4. Bottom footers
    const isBottomBar =
      tag === "FOOTER" ||
      role === "contentinfo" ||
      (hasOpaqueBg && rect.width >= vw * 0.60 && rect.height <= 260 && rect.bottom >= vh - 70 && rect.top >= vh * 0.55);

    if (isBottomBar) {
      el.dataset.rwSurface = "footer";
      return;
    }

    // 5. Table headers & grid headers
    if (tag === "THEAD" || tag === "TH" || role === "columnheader" || (role === "row" && needsRetheme && rect.height <= 64)) {
      el.dataset.rwSurface = "tablehead";
      return;
    }

    // 6. Interactive buttons / pill chips
    const isControl =
      tag === "BUTTON" ||
      role === "button" ||
      (tag === "A" && hasOpaqueBg && rect.height >= 20 && rect.height <= 50 && rect.width <= 260);

    if (isControl && (needsRetheme || (style.backgroundImage && style.backgroundImage.includes("gradient")))) {
      el.dataset.rwSurface = "chip";
      return;
    }

    // 7. General mismatched dark/light panels
    if (needsRetheme) {
      el.dataset.rwSurface = "panel";
    }
  }

  function scanRoot(rootEl, mode, vw, vh, budget) {
    if (!rootEl || rootEl.nodeType !== 1) return 0;
    let count = 0;
    if (rootEl !== document.body) {
      classifyElement(rootEl, mode, vw, vh);
      count++;
    }
    const nodes = rootEl.getElementsByTagName("*");
    const limit = Math.min(nodes.length, budget);
    for (let i = 0; i < limit; i++) {
      classifyElement(nodes[i], mode, vw, vh);
      count++;
    }
    return count;
  }

  function scanLogos(mode) {
    if (!document.body) return;
    const svgs = document.body.querySelectorAll("svg");
    const maxSvgs = Math.min(svgs.length, 160);
    for (let i = 0; i < maxSvgs; i++) {
      const svg = svgs[i];
      if (svg.closest(`header, [data-rw-surface="topbar"], button, [role="button"], #${STATUS_BAR_ID}`)) continue;
      const r = svg.getBoundingClientRect();
      if (r.width >= 80 && r.height >= 24 && r.width <= 460 && r.height <= 190) {
        const s = window.getComputedStyle(svg);
        const path = svg.querySelector("path");
        const pathFill = path ? window.getComputedStyle(path).fill : "";
        if (mode === "light" && (isLightColor(s.color) || isLightColor(s.fill) || isLightColor(pathFill))) {
          svg.dataset.rwLogoFix = "darken";
        } else if (mode === "dark" && (isDarkColor(s.color) || isDarkColor(s.fill) || isDarkColor(pathFill))) {
          svg.dataset.rwLogoFix = "lighten";
        } else {
          delete svg.dataset.rwLogoFix;
        }
      }
    }
  }

  function flushScan() {
    scanTimer = null;
    if (!isCurrentlyActive || !document.body) {
      pendingRoots.clear();
      return;
    }

    const mode = resolveColorMode(activeSettings.colorMode);
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;

    const roots = pendingRoots.size > 0 ? Array.from(pendingRoots) : [document.body];
    pendingRoots.clear();

    let remainingBudget = 4200;
    for (const root of roots) {
      if (remainingBudget <= 0) break;
      if (!document.contains(root)) continue;
      remainingBudget -= scanRoot(root, mode, vw, vh, remainingBudget);
    }

    scanLogos(mode);
  }

  function scheduleScan(targetRoot) {
    if (!isCurrentlyActive) return;
    if (targetRoot && targetRoot.nodeType === 1) {
      pendingRoots.add(targetRoot);
    } else if (document.body) {
      pendingRoots.add(document.body);
    }
    if (scanTimer) return;
    scanTimer = setTimeout(() => {
      rIC(() => flushScan());
    }, 320);
  }

  function startObserver() {
    if (observer || !document.documentElement) return;
    observer = new MutationObserver((mutations) => {
      if (!isCurrentlyActive) return;
      for (let i = 0; i < mutations.length; i++) {
        const added = mutations[i].addedNodes;
        for (let j = 0; j < added.length; j++) {
          const n = added[j];
          if (n.nodeType === 1 && n.id !== STATUS_BAR_ID && n.id !== CRT_ID) {
            scheduleScan(n);
          }
        }
      }
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function stopObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (scanTimer) {
      clearTimeout(scanTimer);
      scanTimer = null;
    }
    pendingRoots.clear();
  }

  function updateCrtOverlay(shouldShow) {
    const existing = document.getElementById(CRT_ID);
    if (!shouldShow) {
      if (existing) existing.remove();
      return;
    }
    if (!document.body) {
      document.addEventListener("DOMContentLoaded", () => updateCrtOverlay(shouldShow), { once: true });
      return;
    }
    if (!existing) {
      const crt = document.createElement("div");
      crt.id = CRT_ID;
      document.body.appendChild(crt);
    }
  }

  function updateStatusBar(shouldShow, era, mode) {
    const existing = document.getElementById(STATUS_BAR_ID);
    if (!shouldShow) {
      if (existing) existing.remove();
      return;
    }
    if (!document.body) {
      document.addEventListener("DOMContentLoaded", () => updateStatusBar(shouldShow, era, mode), { once: true });
      return;
    }

    let bar = existing;
    if (!bar) {
      bar = document.createElement("div");
      bar.id = STATUS_BAR_ID;
      document.body.appendChild(bar);
    }

    const host = getHostname() || "local";
    const visits = hashHostToVisits(host);
    const info = getResolutionTier();
    const rawLang =
      activeSettings.lang === "auto"
        ? (navigator.language || "en").slice(0, 2).toLowerCase()
        : activeSettings.lang;
    const t = SB_I18N[rawLang] || SB_I18N.en;
    const eraLabel = ERA_LABELS[era] || ERA_LABELS.web20;
    const modeLabel = mode === "dark" ? t.dark : t.light;

    // Build status bar cleanly using DOM APIs
    bar.textContent = "";

    const leftGroup = document.createElement("div");
    leftGroup.className = "rw-sb-group";

    const eraCell = document.createElement("span");
    eraCell.className = "rw-sb-cell";
    const eraStrong = document.createElement("strong");
    eraStrong.textContent = "RetroWeb v1.0: ";
    eraCell.appendChild(eraStrong);
    eraCell.appendChild(document.createTextNode(`${eraLabel} (${modeLabel})`));

    const resCell = document.createElement("span");
    resCell.className = "rw-sb-cell";
    resCell.appendChild(document.createTextNode(`${t.res}: `));
    const resVal = document.createElement("span");
    resVal.id = "rw-sb-res";
    resVal.textContent = `${info.w}×${info.h}`;
    resCell.appendChild(resVal);

    leftGroup.appendChild(eraCell);
    leftGroup.appendChild(resCell);

    const rightGroup = document.createElement("div");
    rightGroup.className = "rw-sb-group";

    const hitsCell = document.createElement("span");
    hitsCell.className = "rw-sb-cell rw-sb-counter";
    hitsCell.appendChild(document.createTextNode(`${t.hits}: `));
    const hitsCode = document.createElement("code");
    hitsCode.textContent = visits;
    hitsCell.appendChild(hitsCode);

    const topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "rw-sb-top";
    topBtn.textContent = t.top;
    topBtn.addEventListener("click", () => window.scrollTo(0, 0));

    rightGroup.appendChild(hitsCell);
    rightGroup.appendChild(topBtn);

    bar.appendChild(leftGroup);
    bar.appendChild(rightGroup);
  }

  function applySettings(raw) {
    activeSettings = { ...DEFAULT_SETTINGS, ...(raw || {}) };
    const host = getHostname();
    const disabledSites = Array.isArray(activeSettings.disabledSites) ? activeSettings.disabledSites : [];
    const isSiteDisabled = host && disabledSites.includes(host);
    const isFullscreen = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const isActive = Boolean(activeSettings.enabled) && !isSiteDisabled && !isFullscreen;
    isCurrentlyActive = isActive;

    const root = document.documentElement;
    if (!root) return;

    if (!isActive) {
      stopObserver();
      clearRetroTags();
      root.classList.remove("retroweb-active");
      [
        "retrowebEra",
        "retrowebMode",
        "retrowebRes",
        "retrowebTexture",
        "retrowebDensity",
        "retrowebLinks",
        "retrowebControls",
        "retrowebScrollbars",
        "retrowebStatusbar"
      ].forEach((k) => delete root.dataset[k]);
      root.style.removeProperty("--rw-ui-scale");
      root.style.removeProperty("--rw-max-width");
      updateStatusBar(false);
      updateCrtOverlay(false);
      return;
    }

    const resolvedMode = resolveColorMode(activeSettings.colorMode);
    const validEra = ["early2000s", "web20", "aero"].includes(activeSettings.era)
      ? activeSettings.era
      : "web20";

    clearRetroTags();
    root.classList.add("retroweb-active");
    root.dataset.retrowebEra = validEra;
    root.dataset.retrowebMode = resolvedMode;
    root.dataset.retrowebTexture = activeSettings.bgTexture ? "on" : "off";
    root.dataset.retrowebDensity = activeSettings.compactDensity ? "on" : "off";
    root.dataset.retrowebLinks = activeSettings.classicLinks ? "on" : "off";
    root.dataset.retrowebControls = activeSettings.beveledControls ? "on" : "off";
    root.dataset.retrowebScrollbars = activeSettings.retroScrollbars ? "on" : "off";
    root.dataset.retrowebStatusbar = activeSettings.statusBar ? "on" : "off";

    applyResolutionMetrics();
    updateStatusBar(Boolean(activeSettings.statusBar), validEra, resolvedMode);
    updateCrtOverlay(Boolean(activeSettings.crtOverlay));
    startObserver();

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => scheduleScan(document.body), { once: true });
    } else {
      scheduleScan(document.body);
    }
  }

  // Register global lifecycle listeners once
  window.addEventListener("load", () => {
    if (isCurrentlyActive) scheduleScan(document.body);
  }, { once: true });

  function handleFullscreenChange() {
    applySettings(activeSettings);
  }
  document.addEventListener("fullscreenchange", handleFullscreenChange);
  document.addEventListener("webkitfullscreenchange", handleFullscreenChange);

  window.addEventListener("resize", () => {
    if (!isCurrentlyActive) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      applyResolutionMetrics();
      scannedNodes = new WeakSet();
      scheduleScan(document.body);
    }, 200);
  });

  if (darkMediaQuery && darkMediaQuery.addEventListener) {
    darkMediaQuery.addEventListener("change", () => {
      if (isCurrentlyActive && activeSettings.colorMode === "auto") {
        applySettings(activeSettings);
      }
    });
  }

  chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
    if (chrome.runtime.lastError) return;
    applySettings(items);
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "sync") return;
    chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
      if (chrome.runtime.lastError) return;
      applySettings(items);
    });
  });
})();
