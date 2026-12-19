/* TradeScribes FloatingTools — GPU-only, zero-dependency, post-LCP lazy init */
(function () {
  "use strict";

  // Single config object for easy tweaking (set enabled: false here or in site-config.js to disable)
  // Tuple fields: [icon, x%, y%, sizePx, opacity, blurPx, dyPx, rotDeg, durSec, delaySec, plane, tone, mobile]
  var FLOATING_TOOLS_CONFIG = {
    enabled: true,
    parallax: { enabled: true, minWidth: 768, farPx: 14, nearPx: 28 },
    variants: {
      hero: [
        ["wrench",        3,  6, 54, .17, 0.4, -26,  6, 13,  -2, "near", "p", 1],
        ["bolt",         16,  4, 34, .11, 1.6,  22, -5, 11,  -6, "far",  "s", 0],
        ["mic",          46,  4, 46, .15, 0.7, -30,  5, 14,  -4, "near", "p", 1],
        ["hard-hat",     74,  3, 38, .11, 1.5,  24, -4, 16,  -9, "far",  "s", 0],
        ["invoice-check",93,  5, 62, .19, 0,   -34,  5, 15,  -3, "near", "p", 1],
        ["water-drop",    2, 44, 34, .12, 1.4,  28, -6, 12,  -7, "far",  "p", 0],
        ["snowflake",    47, 42, 32, .10, 1.8, -22,  8, 17, -11, "far",  "s", 0],
        ["pipe-wrench",  94, 46, 64, .18, 0,    32, -7, 16,  -5, "near", "s", 1],
        ["hammer",        4, 79, 60, .18, 0,   -30,  6, 14,  -8, "near", "s", 1],
        ["sound-wave",   24, 89, 44, .14, 0.8,  24, -4, 10,  -1, "far",  "p", 0],
        ["dollar-coin",  46, 85, 36, .12, 1.4, -26,  5, 13,  -6, "far",  "p", 1],
        ["credit-card",  68, 91, 46, .15, 0.6,  26, -5, 15, -10, "near", "p", 0],
        ["roof",         92, 83, 56, .17, 0.4, -28,  4, 18,  -4, "near", "p", 1],
        ["flame",        34, 12, 30, .09, 1.9,  20, -6, 11,  -3, "far",  "s", 0],
        ["phone-bubble", 84, 90, 36, .11, 1.5, -22,  7, 12,  -9, "far",  "s", 0]
      ],
      video: [
        ["mic",           5,  6, 64, .22, 0,   -32,  6, 14,  -3, "near", "p", 1],
        ["sound-wave",   13, 24, 38, .13, 1.4,  24, -4, 11,  -7, "far",  "s", 0],
        ["pipe-elbow",    3, 46, 56, .20, 0.4,  30, -7, 16,  -5, "near", "s", 1],
        ["screwdriver",  11, 66, 36, .12, 1.5, -24,  6, 12,  -2, "far",  "p", 0],
        ["wrench",        5, 86, 68, .23, 0,   -34, -5, 17,  -9, "near", "p", 1],
        ["plug",         24,  6, 34, .11, 1.6,  22,  5, 13,  -4, "far",  "s", 0],
        ["hard-hat",     74,  5, 36, .12, 1.5, -22, -5, 15,  -8, "far",  "s", 1],
        ["invoice-check",92,  7, 66, .23, 0,    34, -6, 15,  -2, "near", "p", 1],
        ["bolt",         84, 28, 34, .13, 1.4, -24,  7, 10,  -6, "far",  "p", 0],
        ["credit-card",  93, 48, 60, .21, 0.3, -30,  5, 16, -11, "near", "p", 1],
        ["flame",        86, 68, 38, .13, 1.3,  26, -6, 12,  -4, "far",  "s", 0],
        ["phone-bubble", 91, 86, 62, .22, 0,    30, -5, 18,  -7, "near", "s", 1],
        ["water-drop",   26, 93, 32, .11, 1.7, -20,  4, 11,  -5, "far",  "p", 0],
        ["dollar-coin",  72, 92, 44, .16, 0.7,  24, -4, 14, -10, "near", "p", 0]
      ]
    }
  };

  // All 18 consistent line-style trade icons in one inline SVG sprite
  var ICONS = {
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/>',
    hammer: '<path d="m15 12-8.5 8.5a2.12 2.12 0 0 1-3-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25V7.86c0-.55-.45-1-1-1H16.4c-.84 0-1.65-.33-2.25-.93L12.9 4.7a2.4 2.4 0 0 0-3.4 0L7.7 6.5l1.4 1.4 2.1-2.1 4.2 4.2-2.1 2.1 2.8 2.8 1.5-1.5"/>',
    "pipe-wrench": '<path d="M4.2 19.8a2.1 2.1 0 0 1 0-3l9.4-9.4 3 3-9.4 9.4a2.1 2.1 0 0 1-3 0ZM13 6l3-3 5 5-3 3M15 5l2 2M11 8l2 2"/>',
    screwdriver: '<path d="m14.5 9.5 5-5 1.5 1.5-5 5M10 14l4.5-4.5M4.5 19.5a2.1 2.1 0 0 1 0-3l4-4 3 3-4 4a2.1 2.1 0 0 1-3 0Z"/>',
    bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>',
    plug: '<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a6 6 0 0 1-12 0V8Z"/>',
    "water-drop": '<path d="M12 2.7 17.7 8.4a8 8 0 1 1-11.4 0ZM9.5 14.5a3.5 3.5 0 0 0 3.5 3"/>',
    "pipe-elbow": '<path d="M4 7h7a6 6 0 0 1 6 6v7M4 13h5a2 2 0 0 1 2 2v5M3 5v10M9 21h10"/>',
    snowflake: '<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1M9 4l3 3 3-3M9 20l3-3 3 3"/>',
    flame: '<path d="M12 3c.5 4-4 6-4 11a6 6 0 0 0 12 0c0-4.5-3-7.5-4.5-9-.2 2-1.5 3-2.5 3 1-2.2.2-4.2-1-5Z"/>',
    roof: '<path d="m3 11 9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>',
    "hard-hat": '<path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2ZM10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5M4 15v-3a6 6 0 0 1 6-6M14 6a6 6 0 0 1 6 6v3"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3ZM19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    "sound-wave": '<path d="M3 10v4M7.5 7v10M12 4v16M16.5 7v10M21 10v4"/>',
    "invoice-check": '<path d="M14 2H6a2 2 0 0 0-2 2v16l3-2 2.5 2 2.5-2 2.5 2 3-2V8ZM14 2v6h6M8.5 13l2 2 4.5-4.5"/>',
    "dollar-coin": '<circle cx="12" cy="12" r="9"/><path d="M15 9.5a2.5 2.5 0 0 0-2.5-2h-1a2 2 0 0 0 0 4h1a2 2 0 0 1 0 4h-1.5A2.5 2.5 0 0 1 8.5 14M12 5.5v13"/>',
    "credit-card": '<rect width="20" height="14" x="2" y="5" rx="2.5"/><path d="M2 10h20M6 15h4"/>',
    "phone-bubble": '<rect width="10" height="17" x="4" y="4" rx="2"/><path d="M8.5 18h1M13 6h6a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3l-3 2V6Z"/>'
  };

  var NS = "http://www.w3.org/2000/svg";
  var mounted = [], io = null, rafId = 0;

  function isEnabled() {
    var sc = window.TRADESCRIBES_CONFIG && window.TRADESCRIBES_CONFIG.floatingTools;
    return !(sc && sc.enabled === false) && FLOATING_TOOLS_CONFIG.enabled !== false;
  }
  function isLowEnd() {
    var m = navigator.deviceMemory, c = navigator.hardwareConcurrency;
    return (typeof m === "number" && m <= 4) || (typeof c === "number" && c <= 4);
  }
  function isReduced() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function ensureSprite() {
    if (document.getElementById("ts-ft-sprite")) return;
    var host = document.getElementById("ts-marketing-root") || document.body;
    if (!host) return;
    var syms = "", attr = ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">';
    for (var k in ICONS) syms += '<symbol id="ft-' + k + '"' + attr + ICONS[k] + "</symbol>";
    var d = document.createElement("div");
    d.innerHTML = '<svg id="ts-ft-sprite" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>' + syms + "</defs></svg>";
    host.insertBefore(d.firstChild, host.firstChild);
  }

  function buildPlane(items, planeName) {
    var plane = document.createElement("div");
    plane.className = "ts-ft-plane ts-ft-" + planeName;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it[10] !== planeName) continue;
      var wrap = document.createElement("span");
      wrap.className = "ts-ft-wrap" + (it[12] ? "" : " ts-ft-desk-only") + (it[11] === "s" ? " ts-ft-tone-s" : " ts-ft-tone-p");
      wrap.style.cssText = "--ft-x:" + it[1] + "%;--ft-y:" + it[2] + "%;--ft-sz:" + it[3] + "px;--ft-op:" + it[4] + ";--ft-blur:" + it[5] + "px;";
      var ic = document.createElement("span");
      ic.className = "ts-ft-icon";
      ic.style.cssText = "--ft-dy:" + it[6] + "px;--ft-rot:" + it[7] + "deg;--ft-dur:" + it[8] + "s;--ft-del:" + it[9] + "s;";
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      var use = document.createElementNS(NS, "use");
      use.setAttribute("href", "#ft-" + it[0]);
      svg.appendChild(use);
      ic.appendChild(svg);
      wrap.appendChild(ic);
      plane.appendChild(wrap);
    }
    return plane;
  }

  function ensureObserver() {
    if (io || typeof IntersectionObserver === "undefined") return;
    io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        for (var j = 0; j < mounted.length; j++) {
          if (mounted[j].section === entries[i].target) {
            mounted[j].visible = entries[i].isIntersecting;
            mounted[j].layer.classList.toggle("ts-ft-active", entries[i].isIntersecting);
          }
        }
      }
    }, { rootMargin: "80px 0px", threshold: 0.01 });
  }

  function updateParallax() {
    rafId = 0;
    var p = FLOATING_TOOLS_CONFIG.parallax;
    if (!p.enabled || window.innerWidth < p.minWidth || isReduced() || isLowEnd()) return;
    var vh = window.innerHeight || 900;
    for (var i = 0; i < mounted.length; i++) {
      var m = mounted[i];
      if (!m.visible) continue;
      var r = m.section.getBoundingClientRect();
      var t = Math.max(-1, Math.min(1, (r.top + r.height * 0.5 - vh * 0.5) / vh));
      m.farPlane.style.transform = "translate3d(0," + (t * p.farPx).toFixed(1) + "px,0)";
      m.nearPlane.style.transform = "translate3d(0," + (t * p.nearPx).toFixed(1) + "px,0)";
    }
  }

  function onScroll() {
    if (rafId) return;
    for (var i = 0; i < mounted.length; i++) {
      if (mounted[i].visible) { rafId = requestAnimationFrame(updateParallax); return; }
    }
  }

  function mount(sectionEl, opts) {
    if (!isEnabled() || !sectionEl || sectionEl.querySelector(".ts-ft-layer")) return null;
    var variant = (opts && opts.variant) || "hero";
    var raw = FLOATING_TOOLS_CONFIG.variants[variant];
    if (!raw || !raw.length) return null;
    ensureSprite();
    ensureObserver();
    var items = isLowEnd() ? raw.filter(function (_, idx) { return idx % 2 === 0; }) : raw;
    var layer = document.createElement("div");
    layer.className = "ts-ft-layer ts-ft-v-" + variant;
    layer.setAttribute("aria-hidden", "true");
    layer.dataset.ftVariant = variant;
    var farPlane = buildPlane(items, "far");
    var nearPlane = buildPlane(items, "near");
    layer.appendChild(farPlane);
    layer.appendChild(nearPlane);
    sectionEl.classList.add("ts-ft-host");
    sectionEl.insertBefore(layer, sectionEl.firstChild);
    var entry = { section: sectionEl, layer: layer, farPlane: farPlane, nearPlane: nearPlane, visible: false };
    mounted.push(entry);
    if (io) io.observe(sectionEl);
    else { entry.visible = true; layer.classList.add("ts-ft-active"); }
    requestAnimationFrame(function () { layer.classList.add("ts-ft-ready"); });
    return layer;
  }

  function initAll() {
    if (!isEnabled() || document.documentElement.classList.contains("ts-mode-app")) return;
    mount(document.getElementById("ts-hero"), { variant: "hero" });
    mount(document.getElementById("demo"), { variant: "video" });
    if (mounted.length && FLOATING_TOOLS_CONFIG.parallax.enabled && !isReduced() && !isLowEnd()) {
      window.addEventListener("scroll", onScroll, { passive: true });
    }
  }

  function schedule() {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (window.requestIdleCallback) window.requestIdleCallback(initAll, { timeout: 350 });
        else setTimeout(initAll, 80);
      });
    });
  }

  window.FloatingTools = { config: FLOATING_TOOLS_CONFIG, mount: mount };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule, { once: true });
  else schedule();
})();
