/* ==========================================================================
   TRADESCRIBES — CONVERSION, TRACKING, DEMO, MODAL & GALLERY ENGINE
   Reads all editable content from window.TRADESCRIBES_CONFIG (site-config.js).
   Firebase Auth SDK is lazy-loaded only when the auth modal opens / Google clicked.
   ========================================================================== */

const CFG = window.TRADESCRIBES_CONFIG;
if (!CFG) throw new Error("site-config.js must load before marketing.js");

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* --------------------------------------------------------------------------
   1. UTM & FBCLID FIRST-TOUCH CAPTURE
   -------------------------------------------------------------------------- */
const UTM_KEY = "tradescribes_utms_v1";
function captureUtms() {
  try {
    const p = new URLSearchParams(location.search);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "ref"];
    const found = {};
    keys.forEach((k) => { const v = p.get(k); if (v) found[k] = v; });
    if (Object.keys(found).length) {
      const existing = JSON.parse(localStorage.getItem(UTM_KEY) || "{}");
      const merged = Object.assign({ first_landing_path: location.pathname, captured_at: new Date().toISOString() }, existing, found);
      localStorage.setItem(UTM_KEY, JSON.stringify(merged));
    }
    if (found.ref) localStorage.setItem("tradescribe_ref", found.ref);
  } catch (e) {}
}
function getUtms() {
  try { return JSON.parse(localStorage.getItem(UTM_KEY) || "{}"); } catch (e) { return {}; }
}
captureUtms();

/* --------------------------------------------------------------------------
   2. COOKIE CONSENT & META PIXEL (PageView, ViewContent, Lead, InitiateCheckout,
      CompleteRegistration, StartTrial — with eventID for CAPI deduplication)
   -------------------------------------------------------------------------- */
const CONSENT_KEY = "tradescribes_consent_v1";
let pixelLoaded = false;

function genEventId(prefix) {
  return prefix + "_" + Date.now() + "_" + Math.random().toString(36).slice(2, 10);
}

function getConsent() {
  try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
}

function initMetaPixel() {
  const pid = CFG.tracking && CFG.tracking.metaPixelId;
  if (!pid || pixelLoaded) return;
  if (getConsent() === "essential") return;
  pixelLoaded = true;
  if (!window.fbq) {
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  }
  window.fbq("init", pid);
  trackEvent("PageView");

  // Fire StartTrial if returning from successful Stripe checkout
  try {
    const sp = new URLSearchParams(location.search);
    if (sp.has("session_id") || sp.get("checkout") === "success") {
      trackEvent("StartTrial", { currency: cur, value: 0 });
    }
  } catch (e) {}
}

function trackEvent(name, params) {
  const eventId = genEventId(name.toLowerCase());
  try {
    if (getConsent() === "essential") return eventId;
    if (typeof window.fbq === "function") {
      window.fbq("track", name, params || {}, { eventID: eventId });
    }
  } catch (e) {}
  return eventId;
}

function setupCookieBanner() {
  const el = $("ts-cookie");
  const pref = getConsent();
  if (pref === "all") {
    initMetaPixel();
    return;
  }
  if (pref === "essential") return;
  // Detect likely EU/UK timezone for strict opt-in vs default consent banner
  const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "");
  const isEuUk = /^(Europe|Atlantic\/Reykjavik|Atlantic\/Faroe|Atlantic\/Canary)/i.test(tz);
  if (!isEuUk) initMetaPixel();
  if (el && CFG.tracking && CFG.tracking.showConsentBanner) {
    el.classList.add("ts-show");
    $("ts-cookie-accept")?.addEventListener("click", () => {
      try { localStorage.setItem(CONSENT_KEY, "all"); } catch (e) {}
      el.classList.remove("ts-show");
      initMetaPixel();
    });
    $("ts-cookie-decline")?.addEventListener("click", () => {
      try { localStorage.setItem(CONSENT_KEY, "essential"); } catch (e) {}
      el.classList.remove("ts-show");
    });
  }
}

/* --------------------------------------------------------------------------
   3. HYDRATE CONFIG-DRIVEN SECTIONS (Proof, Demo Video, Screenshots,
      Comparison, Founder, Testimonials, Footer, FAQ)
   -------------------------------------------------------------------------- */
function hydrateProofAndTestimonials() {
  const pr = CFG.proof || {};
  const proofEl = $("ts-proof-inline");
  if (proofEl) {
    if (pr.rating && pr.reviewCount) {
      const inner = `<strong>${esc(pr.rating)}/5</strong> &middot; Based on ${esc(pr.reviewCount)} verified reviews`;
      proofEl.innerHTML = pr.reviewSourceUrl
        ? `<a href="${esc(pr.reviewSourceUrl)}" target="_blank" rel="noopener noreferrer">${inner} &rarr;</a>`
        : inner;
      proofEl.classList.remove("ts-hidden");
    } else {
      proofEl.classList.add("ts-hidden");
    }
  }

  // Testimonials & Above-Pricing Proof Block (hidden cleanly if empty)
  const items = Array.isArray(CFG.testimonials) ? CFG.testimonials.filter((t) => t && t.quote) : [];
  const tSec = $("testimonials");
  const tGrid = $("ts-tgrid");
  const pProof = $("ts-pricing-proof");
  if (items.length && tSec && tGrid) {
    tGrid.innerHTML = items.map((t) => {
      const initials = (t.fullName || "TS").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
      const av = t.photo
        ? `<img class="ts-av" src="${esc(t.photo)}" alt="${esc(t.fullName)}" width="42" height="42" loading="lazy" />`
        : `<span class="ts-av" aria-hidden="true">${esc(initials)}</span>`;
      const media = t.mediaUrl
        ? `<a href="${esc(t.mediaUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:13px;font-weight:700;color:var(--brg)">Watch / Listen &rarr;</a>`
        : "";
      return `<article class="ts-rcard">
        <div>
          <span class="ts-ex-tag" style="margin-bottom:10px">${esc(t.trade || "Trade Pro")}</span>
          <p style="font-size:15px;color:var(--ink);margin-top:8px">&ldquo;${esc(t.quote)}&rdquo;</p>
          ${media ? `<div style="margin-top:10px">${media}</div>` : ""}
        </div>
        <div class="ts-revw">${av}<div><strong>${esc(t.fullName)}</strong><div style="font-size:13px;color:var(--stone)">${esc(t.businessName)}${t.city ? " &middot; " + esc(t.city) : ""}</div></div></div>
      </article>`;
    }).join("");
    tSec.classList.remove("ts-hidden");
    if (pProof) {
      const first = items[0];
      pProof.innerHTML = `<div class="ts-honest-badge" style="margin:0 auto 28px;display:flex;max-width:680px;justify-content:center;text-align:left"><span>&ldquo;${esc(first.quote)}&rdquo; &mdash; <strong>${esc(first.fullName)}</strong>, ${esc(first.businessName)}</span></div>`;
      pProof.classList.remove("ts-hidden");
    }
  } else {
    tSec?.classList.add("ts-hidden");
    pProof?.classList.add("ts-hidden");
  }
}

function hydrateDemoVideo() {
  const box = $("ts-vid-box");
  const cap = $("ts-demo-cap");
  if (!box) return;
  const dv = CFG.demoVideo || {};
  if (cap && dv.caption) cap.textContent = dv.caption;
  if (!dv.url) {
    box.innerHTML = `<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;text-align:center;color:#F7F6F2">
      <span class="ts-ex-tag" style="background:rgba(255,255,255,.12);color:#FFF;border-color:rgba(255,255,255,.24)">DEMO VIDEO</span>
      <strong style="font-size:20px;color:#FFF">Product walkthrough coming soon</strong>
      <p style="font-size:14px;color:rgba(247,246,242,.78);max-width:420px">Try the interactive example invoice above or request a demo link below.</p>
    </div>`;
    return;
  }
  const poster = dv.poster ? `<img class="ts-vid-poster" src="${esc(dv.poster)}" alt="${esc(dv.title || "TradeScribes product demo")}" width="1200" height="675" loading="lazy" />` : "";
  box.innerHTML = `${poster}
    <button type="button" class="ts-vid-play" id="ts-vid-trigger">
      <span class="ts-play-circle" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg></span>
      <span class="ts-vid-dur">Watch Real App Demo${dv.duration ? " &middot; " + esc(dv.duration) : ""}</span>
    </button>`;
  $("ts-vid-trigger")?.addEventListener("click", () => {
    const u = dv.url.trim();
    if (/youtube\.com|youtu\.be|loom\.com/i.test(u)) {
      let embed = u;
      const yt = u.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
      if (yt) embed = `https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0`;
      else if (u.includes("loom.com/share/")) embed = u.replace("/share/", "/embed/") + "?autoplay=1";
      box.innerHTML = `<iframe class="ts-vid-el" src="${esc(embed)}" title="TradeScribes Product Demo" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    } else {
      box.innerHTML = `<video class="ts-vid-el" controls autoplay playsinline preload="metadata" poster="${esc(dv.poster || "")}"><source src="${esc(u)}" type="video/mp4" />Your browser does not support HTML5 video.</video>`;
    }
  });
}

function hydrateScreenshots() {
  const sec = $("real-app");
  const track = $("ts-shots-track");
  if (!sec || !track) return;
  const shots = Array.isArray(CFG.appScreenshots) ? CFG.appScreenshots.filter((s) => s && s.src) : [];
  if (!shots.length) { sec.classList.add("ts-hidden"); return; }
  track.innerHTML = shots.map((s) => `
    <figure class="ts-shot-card" style="margin:0">
      <img class="ts-shot-img" src="${esc(s.src)}" alt="${esc(s.alt || s.title)}" width="1200" height="675" loading="lazy" decoding="async" />
      <figcaption class="ts-shot-body">
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.caption)}</p>
      </figcaption>
    </figure>`).join("");
}

function hydrateComparison() {
  const tbody = $("ts-cmp-body");
  const disc = $("ts-cmp-note");
  if (!tbody || !CFG.comparison) return;
  tbody.innerHTML = CFG.comparison.rows.map((r) => `
    <tr>
      <td><strong>${esc(r.feature)}</strong></td>
      <td class="ts-cmp-hi">${esc(r.tradescribes)}</td>
      <td>${esc(r.paper)}</td>
      <td>${esc(r.typical)}</td>
    </tr>`).join("");
  if (disc) disc.textContent = CFG.comparison.disclaimer || "";
}

function hydrateFounder() {
  const card = $("ts-fnd-card");
  if (!card || !CFG.founder) return;
  const f = CFG.founder;
  const hasPhoto = Boolean(f.photo);
  card.classList.toggle("ts-no-photo", !hasPhoto);
  const photoHtml = hasPhoto
    ? `<img class="ts-fnd-img" src="${esc(f.photo)}" alt="${esc(f.name || "TradeScribes Founder")}" width="136" height="136" loading="lazy" />`
    : "";
  const who = [f.name, f.role, f.city || CFG.brand.cityProvince || CFG.brand.country].filter(Boolean).join(" · ");
  const links = [];
  if (f.email) links.push(`<a class="ts-fnd-lk" href="mailto:${esc(f.email)}">Email: ${esc(f.email)}</a>`);
  if (f.phone) links.push(`<a class="ts-fnd-lk" href="tel:${esc(f.phone.replace(/[^+\d]/g, ""))}">Call / Text: ${esc(f.phone)}</a>`);
  if (f.whatsapp) links.push(`<a class="ts-fnd-lk" href="${esc(f.whatsapp)}" target="_blank" rel="noopener noreferrer">Message on WhatsApp &rarr;</a>`);
  card.innerHTML = `${photoHtml}
    <div>
      <span class="ts-eye" style="margin-bottom:8px">From the Founder</span>
      <h2 style="font-size:clamp(1.5rem,2.6vw,2.1rem);margin-bottom:10px">${esc(f.headline)}</h2>
      <p style="font-size:15.5px;color:var(--stone);line-height:1.7;margin-bottom:12px">${esc(f.story)}</p>
      <div style="font-size:13.5px;font-weight:700;color:var(--ink)">${esc(who)}</div>
      <div class="ts-fnd-links">${links.join("")}</div>
    </div>`;
}

function hydrateFooterCompany() {
  const el = $("ts-company-line");
  if (!el) return;
  const b = CFG.brand;
  const loc = b.cityProvince ? `${b.cityProvince}, ${b.country}` : b.country;
  el.innerHTML = `&copy; 2026 ${esc(b.companyName)} &middot; ${esc(loc)} &middot; <a href="mailto:${esc(b.email)}" style="text-decoration:underline">${esc(b.email)}</a>`;
}

function hydrateTrialDisclosure() {
  const note = CFG.pricing.cardRequired ? CFG.pricing.cardNoteRequired : CFG.pricing.cardNoteNoCard;
  document.querySelectorAll("[data-trial-note]").forEach((el) => { el.textContent = note; });
}

/* --------------------------------------------------------------------------
   4. PRICING, CURRENCY, PLAN SELECTION & STRIPE / FIREBASE AUTH (UNMODIFIED PRICES)
   -------------------------------------------------------------------------- */
const PLANS = CFG.pricing.plans;
const CURS = CFG.pricing.currencies;
const API = CFG.pricing.apiBase;
let bill = "monthly";
let cur = "USD";
let mode = "trial";
let plan = "";
let docType = "invoice";

const fmt = (v, c) => (CURS[c] ? CURS[c].symbol : "$") + Number(v).toFixed(2);

function renderPrice() {
  const isA = bill === "annual";
  Object.keys(PLANS).forEach((k) => {
    const p = PLANS[k];
    const s = document.querySelector(`[data-str="${k}"]`);
    const a = document.querySelector(`[data-pr="${k}"]`);
    const per = document.querySelector(`[data-per="${k}"]`);
    const n = document.querySelector(`[data-pn="${k}"]`);
    const ms = document.querySelector(`[data-mstr="${k}"]`);
    const ma = document.querySelector(`[data-mpr="${k}"]`);
    const mp = document.querySelector(`[data-mper="${k}"]`);
    if (s) s.textContent = fmt(isA ? p.listAnnual : p.listMonthly, cur);
    if (a) a.textContent = fmt(isA ? p.annual : p.monthly, cur);
    if (per) per.textContent = `/mo ${cur}${isA ? " · billed annually" : ""}`;
    if (n) n.textContent = isA
      ? `Save ${CFG.pricing.annualSavePercent}% annual + ${CFG.pricing.discountPercent}% ${CFG.pricing.promoCode}`
      : `${CFG.pricing.discountPercent}% off with ${CFG.pricing.promoCode}`;
    if (ms) ms.textContent = fmt(isA ? p.listAnnual : p.listMonthly, cur);
    if (ma) ma.textContent = fmt(isA ? p.annual : p.monthly, cur);
    if (mp) mp.textContent = `/mo ${cur}`;
  });
}

function syncModalPlanUI() {
  $("ts-mpick")?.classList.remove("ts-need");
  document.querySelectorAll("[data-mplan]").forEach((b) => b.classList.toggle("ts-on", b.dataset.mplan === plan));
  if (mode === "trial") {
    const pl = PLANS[plan];
    if ($("ts-glbl")) $("ts-glbl").textContent = pl ? `Continue with Google — ${pl.name}` : "Continue with Google";
    if ($("ts-esub")) $("ts-esub").textContent = pl ? `Start ${pl.name} ${CFG.pricing.trialDays}-Day Trial →` : "Choose a Plan Above to Continue";
  }
}

function highlightSelectedPlan(k) {
  plan = k || "";
  document.querySelectorAll("[data-card]").forEach((card) => {
    const active = !!plan && card.dataset.card === plan;
    card.classList.toggle("ts-selected", active);
    const btn = card.querySelector(".ts-plan-btn");
    if (btn) {
      btn.classList.remove("ts-btn-green", "ts-btn-p", "ts-btn-o");
      if (active) {
        btn.classList.add("ts-btn-green");
        btn.textContent = "Selected — Start Free Trial →";
      } else {
        btn.classList.add(card.classList.contains("ts-pop") ? "ts-btn-p" : "ts-btn-o");
        btn.textContent = `Start ${CFG.pricing.trialDays}-Day Free Trial`;
      }
    }
  });
  syncModalPlanUI();
}

document.querySelectorAll("[data-bill]").forEach((b) => b.addEventListener("click", () => {
  bill = b.dataset.bill;
  document.querySelectorAll("[data-bill]").forEach((x) => x.classList.toggle("ts-on", x.dataset.bill === bill));
  renderPrice();
}));
document.querySelectorAll("[data-cur]").forEach((b) => b.addEventListener("click", () => {
  cur = b.dataset.cur;
  document.querySelectorAll("[data-cur]").forEach((x) => x.classList.toggle("ts-on", x.dataset.cur === cur));
  renderPrice();
}));
document.querySelectorAll("[data-mplan]").forEach((b) => b.addEventListener("click", () => {
  highlightSelectedPlan(b.dataset.mplan);
  setStat("", "");
}));
document.querySelectorAll("[data-card]").forEach((c) => c.addEventListener("click", (e) => {
  if (!e.target.closest("button")) highlightSelectedPlan(c.dataset.card);
}));

/* --------------------------------------------------------------------------
   5. INTERACTIVE EXAMPLE VOICE-TO-INVOICE WIDGET (Trade-Aware)
   -------------------------------------------------------------------------- */
const PRESETS = {
  plumbing: CFG.trades.plumbers.example,
  electrical: CFG.trades.electricians.example,
  hvac: CFG.trades.hvac.example,
  roofing: CFG.trades.roofers.example,
  contracting: CFG.trades.contractors.example
};

const pageTrade = document.body.dataset.trade || "";
let curDemo = (pageTrade && CFG.trades[pageTrade]) ? CFG.trades[pageTrade].example : PRESETS.plumbing;
let demoTimers = [];

const fmtMoney = (v) => "$" + Number(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function buildSampleInvoiceUrl(d) {
  try {
    const payload = {
      title: String(d.title || "Service Invoice").replace(/\s*\(Example\)\s*$/i, ""),
      client: String(d.client || "Valued Client").replace(/\s*\(Example(?: Client)?\)\s*$/i, ""),
      scope: d.transcript || "",
      docNum: d.docNum || "INV-1042",
      taxRate: typeof d.taxRate === "number" ? d.taxRate : 5,
      items: (d.items || []).map((i) => ({
        n: i.n,
        s: i.s || "Itemized from job note",
        qty: typeof i.qty === "number" ? i.qty : 1,
        rate: typeof i.rate === "number" ? i.rate : i.a
      }))
    };
    const json = JSON.stringify(payload);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    return "/sample-invoice-template.html#data=" + encodeURIComponent(b64);
  } catch (e) {
    return "/sample-invoice-template.html";
  }
}

function drawInv(d) {
  if (!$("ts-irows")) return;
  const taxRate = typeof d.taxRate === "number" ? d.taxRate : 12.5;
  const sub = d.items.reduce((s, i) => s + i.a, 0);
  const tax = Math.round(sub * taxRate) / 100;
  const isCustom = !!d.isCustom;
  const meta = docType === "quote"
    ? { p: isCustom ? "Sample Quote #" : "Example Quote #", sub: "Valid 14 days", b: isCustom ? "Live Sample Quote" : "Example Quote", tl: "Estimated Total" }
    : docType === "contract"
      ? { p: isCustom ? "Sample Contract #" : "Example Contract #", sub: "Scope & Warranty", b: isCustom ? "Live E-Sign Sample" : "E-Sign Example", tl: "Contract Value" }
      : { p: isCustom ? "Sample Invoice #" : "Example Invoice #", sub: "Due on Receipt", b: isCustom ? "Ready to Print / PDF" : "Example Stripe Link", tl: isCustom ? "Total Due" : "Total (Example)" };
  if ($("ts-dj")) $("ts-dj").textContent = d.jobLabel;
  if ($("ts-inum")) $("ts-inum").textContent = meta.p + d.docNum;
  if ($("ts-itit")) $("ts-itit").textContent = d.title;
  if ($("ts-icli")) $("ts-icli").textContent = `Bill to: ${d.client} · ${meta.sub}`;
  if ($("ts-ibadge")) $("ts-ibadge").textContent = meta.b;
  if ($("ts-itlbl")) $("ts-itlbl").textContent = meta.tl;
  if ($("ts-dtmr")) $("ts-dtmr").textContent = d.duration || "0:14";
  $("ts-irows").innerHTML = d.items.map((i) =>
    `<div class="ts-irow"><div><strong>${esc(i.n)}</strong><span class="ts-isub">${esc(i.s)}</span></div><strong class="ts-tab">${fmtMoney(i.a)}</strong></div>`
  ).join("");
  if ($("ts-isub")) $("ts-isub").textContent = fmtMoney(sub);
  const taxEl = $("ts-itax");
  if (taxEl) {
    taxEl.textContent = fmtMoney(tax);
    const taxLbl = taxEl.previousElementSibling;
    if (taxLbl) taxLbl.textContent = isCustom ? `Tax (${taxRate}% GST/Sales Tax)` : `Tax (Example ${taxRate}%)`;
  }
  if ($("ts-itot")) $("ts-itot").textContent = fmtMoney(sub + tax);

  // Add/update real "Open Proper Printable Invoice (1 Free Sample)" action bar
  const invBox = $("ts-dinv");
  if (invBox) {
    let act = $("ts-inv-act");
    if (!act) {
      act = document.createElement("div");
      act.id = "ts-inv-act";
      act.className = "ts-inv-act";
      invBox.appendChild(act);
    }
    const href = buildSampleInvoiceUrl(d);
    act.innerHTML = `<a href="${esc(href)}" target="_blank" rel="noopener" class="ts-inv-pdf-btn">Create Proper Printable Invoice (PDF) &rarr;</a>`;
  }
}

function titleCase(str) {
  return String(str || "")
    .trim()
    .replace(/^[-:•,.\s]+|[-:•,.\s]+$/g, "")
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function parseCustomJobNote(rawInput) {
  const original = String(rawInput || "").trim();
  let work = original;

  // 1. Extract optional tax rate (e.g. "no tax", "13% hst", "8.5% tax")
  let taxRate = 5;
  if (/\bno\s+tax\b|\btax\s*0%?\b/i.test(work)) {
    taxRate = 0;
    work = work.replace(/\bno\s+tax\b|\btax\s*0%?/gi, " ");
  } else {
    const tm = work.match(/(\d+(?:\.\d+)?)\s*%\s*(?:gst|hst|pst|vat|sales\s*tax|tax)?/i) ||
               work.match(/(?:gst|hst|pst|vat|tax)\s*(?:at|of|:)?\s*(\d+(?:\.\d+)?)\s*%?/i);
    if (tm && tm[1]) {
      const parsedTax = parseFloat(tm[1]);
      if (isFinite(parsedTax) && parsedTax >= 0 && parsedTax <= 30) {
        taxRate = parsedTax;
        work = work.replace(tm[0], " ");
      }
    }
  }

  // 2. Extract optional client name ("for Mike", "for Sarah Patel")
  let client = "Valued Client";
  const clMatch = work.match(/\bfor\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/);
  if (clMatch && clMatch[1] && !/^(?:Labor|Materials|Parts|Tax|Hours|Total)$/i.test(clMatch[1])) {
    client = clMatch[1];
    work = work.replace(clMatch[0], " ");
  }

  // 3. Split into natural item segments (commas, semicolons, newlines, "and", "plus", "&", "+")
  const rawParts = work
    .split(/(?:,|;|\n|\s+\+\s+|\s+plus\s+|\s+and\s+|\s*&\s*)/i)
    .map((s) => s.trim())
    .filter(Boolean);

  // Further split unpunctuated pairs like "stair 20 nuts 10" into ["stair 20", "nuts 10"]
  const parts = [];
  rawParts.forEach((seg) => {
    const multi = seg.match(/[a-zA-Z][a-zA-Z0-9\s'"/-]*?\s+\$?\d+(?:,\d{3})*(?:\.\d{1,2})?(?=\s+[a-zA-Z]|$)/g);
    if (multi && multi.length >= 2 && !/\b(?:hr|hrs|hour|hours|at|@|x|×)\b/i.test(seg)) {
      multi.forEach((m) => parts.push(m.trim()));
    } else {
      parts.push(seg);
    }
  });

  const items = [];
  const parseNum = (s) => parseFloat(String(s || "").replace(/,/g, ""));

  parts.forEach((seg) => {
    // Pattern A: Hours + optional hourly rate ("3 hrs labor at $120", "2.5 hours @ 100", "2 hrs labor")
    const hrM = seg.match(/(\d+(?:\.\d+)?)\s*(?:hr|hrs|hour|hours)\b/i);
    if (hrM) {
      const hrs = parseNum(hrM[1]);
      const rateM = seg.match(/(?:at|@|\$)\s*\$?(\d+(?:,\d{3})*(?:\.\d{1,2})?)(?:\s*\/?\s*(?:hr|hour))?/i);
      const rate = rateM ? parseNum(rateM[1]) : 125;
      const amt = Math.round(hrs * rate * 100) / 100;
      const labelClean = seg
        .replace(hrM[0], "")
        .replace(rateM ? rateM[0] : "", "")
        .replace(/\b(?:per\s*hr|\/hr|\/hour|each|of|for)\b/gi, "")
        .trim();
      items.push({
        n: titleCase(labelClean || "Field Labor"),
        s: `${hrs} hrs × ${fmtMoney(rate)}/hr`,
        qty: hrs,
        rate,
        a: amt
      });
      return;
    }

    // Pattern B: Qty × unit price ("4 switches at $15", "3 pipes x 40", "2 valves @ $35")
    const qtyM = seg.match(/^(\d+(?:\.\d+)?)\s+(.+?)\s+(?:at|@|x|×)\s*\$?(\d+(?:,\d{3})*(?:\.\d{1,2})?)\b/i);
    if (qtyM) {
      const qty = parseNum(qtyM[1]);
      const name = titleCase(qtyM[2]);
      const rate = parseNum(qtyM[3]);
      const amt = Math.round(qty * rate * 100) / 100;
      items.push({ n: name || "Line Item", s: `${qty} × ${fmtMoney(rate)}`, qty, rate, a: amt });
      return;
    }

    // Pattern C: Item name + price (with or without $, either "stair 20", "stair $20", or "$20 stair")
    const endPrice = seg.match(/^(.+?)\s+(?:is|was|for|costs?|:|=|-)?\s*\$?(\d+(?:,\d{3})*(?:\.\d{1,2})?)\s*(?:dollars?|bucks?|usd|cad|gbp)?$/i);
    const startPrice = seg.match(/^\$?(\d+(?:,\d{3})*(?:\.\d{1,2})?)\s*(?:dollars?|bucks?)?\s+(?:for\s+)?(.+)$/i);
    if (endPrice) {
      const name = titleCase(endPrice[1].replace(/^(?:installed|replaced|fixed|repaired|supply|supplied|added|did|a|an|the)\s+/i, ""));
      const amt = parseNum(endPrice[2]);
      if (isFinite(amt) && amt > 0) {
        items.push({ n: name || "Service Item", s: "Extracted from your note", qty: 1, rate: amt, a: amt });
        return;
      }
    } else if (startPrice) {
      const amt = parseNum(startPrice[1]);
      const name = titleCase(startPrice[2].replace(/^(?:installed|replaced|fixed|repaired|supply|supplied|added|did|a|an|the)\s+/i, ""));
      if (isFinite(amt) && amt > 0) {
        items.push({ n: name || "Service Item", s: "Extracted from your note", qty: 1, rate: amt, a: amt });
        return;
      }
    }
  });

  // Fallback if visitor typed text with no numbers at all
  if (items.length === 0) {
    const anyNums = original.match(/\d+(?:,\d{3})*(?:\.\d{1,2})?/g);
    if (anyNums && anyNums.length) {
      anyNums.forEach((n, idx) => {
        const amt = parseNum(n);
        if (isFinite(amt) && amt > 0) {
          items.push({ n: idx === 0 ? titleCase(original.replace(/\d+(?:,\d{3})*(?:\.\d{1,2})?/g, "").trim() || "Job Item") : `Item ${idx + 1}`, s: "Extracted from your note", qty: 1, rate: amt, a: amt });
        }
      });
    } else {
      items.push({ n: titleCase(original.slice(0, 48) || "Custom Service Job"), s: "Add a dollar amount (e.g. 'stair 20 and nuts 10') to calculate totals", qty: 1, rate: 0, a: 0 });
    }
  }

  const summaryTitle = items.length <= 2
    ? items.map((i) => i.n).join(" & ")
    : `${items[0].n}, ${items[1].n} + ${items.length - 2} more`;

  return {
    jobLabel: "Your Custom Job Note · Live Preview",
    duration: "0:06",
    transcript: original,
    docNum: "1042",
    title: summaryTitle,
    client,
    taxRate,
    isCustom: true,
    items
  };
}

function runDemo(d) {
  if (d) curDemo = d;
  demoTimers.forEach(clearTimeout);
  demoTimers = [];
  const inv = $("ts-dinv");
  const tr = $("ts-dtr");
  if (!inv || !tr) return;
  inv.classList.add("ts-gen");
  tr.textContent = "";
  const words = curDemo.transcript.split(" ");
  words.forEach((wd, i) => demoTimers.push(setTimeout(() => { tr.textContent += (i ? " " : "") + wd; }, i * 32)));
  demoTimers.push(setTimeout(() => { drawInv(curDemo); inv.classList.remove("ts-gen"); }, words.length * 32 + 120));
}

document.querySelectorAll("[data-preset]").forEach((t) => t.addEventListener("click", () => {
  document.querySelectorAll(".ts-dtab").forEach((x) => x.classList.remove("ts-on"));
  t.classList.add("ts-on");
  $("ts-tryf")?.classList.remove("ts-open");
  if (PRESETS[t.dataset.preset]) runDemo(PRESETS[t.dataset.preset]);
}));
document.querySelectorAll("[data-doctype]").forEach((b) => b.addEventListener("click", () => {
  docType = b.dataset.doctype;
  document.querySelectorAll("[data-doctype]").forEach((x) => x.classList.remove("ts-on"));
  b.classList.add("ts-on");
  drawInv(curDemo);
}));
$("ts-trybtn")?.addEventListener("click", () => {
  document.querySelectorAll(".ts-dtab").forEach((x) => x.classList.remove("ts-on"));
  $("ts-trybtn").classList.add("ts-on");
  $("ts-tryf")?.classList.add("ts-open");
  if ($("ts-tryin")) $("ts-tryin").placeholder = "e.g. stair 20 and nuts 10, 2 hrs labor at 120";
  $("ts-tryin")?.focus();
});
$("ts-rep")?.addEventListener("click", () => runDemo());
$("ts-tryf")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const c = ($("ts-tryin").value || "").trim();
  if (!c) return;
  runDemo(parseCustomJobNote(c));
});

// Optional live microphone voice button inside Try Your Own Note (when browser supports SpeechRecognition)
(function initVoiceTryBtn() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const form = $("ts-tryf");
  const inp = $("ts-tryin");
  if (!SR || !form || !inp || $("ts-trymic")) return;
  const micBtn = document.createElement("button");
  micBtn.type = "button";
  micBtn.id = "ts-trymic";
  micBtn.className = "ts-trymic";
  micBtn.title = "Speak your job note";
  micBtn.setAttribute("aria-label", "Speak your job note");
  micBtn.innerHTML = '<svg width="16" height="16" aria-hidden="true"><use href="#ic-mic"/></svg>';
  form.insertBefore(micBtn, inp);
  let rec = null;
  micBtn.addEventListener("click", () => {
    if (rec) { try { rec.stop(); } catch (e) {} rec = null; micBtn.classList.remove("ts-rec"); return; }
    rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    micBtn.classList.add("ts-rec");
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || "";
      if (spoken) {
        inp.value = spoken;
        runDemo(parseCustomJobNote(spoken));
      }
    };
    rec.onerror = () => { micBtn.classList.remove("ts-rec"); rec = null; };
    rec.onend = () => { micBtn.classList.remove("ts-rec"); rec = null; };
    try { rec.start(); } catch (e) { micBtn.classList.remove("ts-rec"); rec = null; }
  });
})();

/* --------------------------------------------------------------------------
   6. SECONDARY LEAD CAPTURE FORM (Validation + Honeypot + UTM + Lead Event)
   -------------------------------------------------------------------------- */
$("ts-lead-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const hp = ($("ts-lead-hp")?.value || "").trim();
  const email = ($("ts-lead-email")?.value || "").trim();
  const phone = ($("ts-lead-phone")?.value || "").trim();
  const msg = $("ts-lead-msg");
  const btn = $("ts-lead-btn");
  if (hp) return; // Honeypot spam trap
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    msg.className = "ts-lead-msg err";
    msg.textContent = "Please enter a valid email address.";
    return;
  }
  btn.disabled = true;
  btn.textContent = "Sending...";
  msg.className = "ts-lead-msg";
  msg.textContent = "";
  const eventId = trackEvent("Lead", { content_name: "Free Invoice Template & Demo", trade: pageTrade || "general" });
  const payload = {
    email,
    phone: phone || undefined,
    trade: pageTrade || "general",
    source_path: location.pathname,
    event_id: eventId,
    utms: getUtms()
  };
  let savedRemote = false;
  try {
    const r = await fetch(CFG.leadCapture.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (r.ok) savedRemote = true;
  } catch (err) {}
  // Store locally as backup in case user opens trial right after
  try { localStorage.setItem("tradescribes_lead_email", email); } catch (err) {}
  msg.className = "ts-lead-msg ok";
  msg.textContent = savedRemote
    ? `Sent! Check ${email} for your free trade invoice template & demo link.`
    : `Request received for ${email}. Need it faster? Email ${CFG.brand.email} and we'll reply right away.`;
  btn.textContent = "Sent ✓";
  $("ts-lead-email").value = "";
  if ($("ts-lead-phone")) $("ts-lead-phone").value = "";
  setTimeout(() => { btn.disabled = false; btn.textContent = CFG.leadCapture.buttonLabel; }, 4000);
});

/* --------------------------------------------------------------------------
   7. AUTH MODAL, LAZY FIREBASE GOOGLE SIGN-IN & STRIPE CHECKOUT (100% PRESERVED)
   -------------------------------------------------------------------------- */
let fbPromise = null;
function loadFirebaseAuth() {
  if (!fbPromise) {
    fbPromise = Promise.all([
      import("https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js")
    ]).then(([appMod, authMod]) => {
      const fbApp = appMod.initializeApp({
        apiKey: "AIzaSyBCDXKN9_Aco_OyGniee9EnloE71ROCV0s",
        authDomain: "tradescribes.firebaseapp.com",
        projectId: "tradescribes",
        storageBucket: "tradescribes.firebasestorage.app",
        messagingSenderId: "65617962237",
        appId: "1:65617962237:web:f207bb4c9ef30922d7ca94"
      });
      return {
        fbAuth: authMod.getAuth(fbApp),
        fbProvider: new authMod.GoogleAuthProvider(),
        signInWithPopup: authMod.signInWithPopup
      };
    });
  }
  return fbPromise;
}

const amod = $("ts-amod");
const mst = $("ts-mst");
const ein = $("ts-ein");
const esub = $("ts-esub");
const gbtn = $("ts-gbtn");

function setStat(t, m) {
  if (!mst) return;
  mst.className = "ts-mstat" + (m ? " " + t : "");
  mst.textContent = m || "";
}
function ensurePlanChosen() {
  if (plan && PLANS[plan]) return true;
  if (!CFG.pricing.cardRequired) {
    highlightSelectedPlan("professional");
    return true;
  }
  setStat("err", "Please select a plan above (Starter, Professional, or Business) to continue.");
  $("ts-mpick")?.classList.add("ts-need");
  return false;
}
function setMenu(o) {
  const mdraw = $("ts-mdraw");
  const nav = $("ts-nav");
  if (!mdraw) return;
  if (o && nav) mdraw.style.top = Math.max(0, Math.round(nav.getBoundingClientRect().bottom)) + "px";
  mdraw.classList.toggle("ts-open", o);
  $("ts-mtog")?.setAttribute("aria-expanded", o ? "true" : "false");
  if ($("ts-im")) $("ts-im").style.display = o ? "none" : "block";
  if ($("ts-ix")) $("ts-ix").style.display = o ? "block" : "none";
}

function openMod(m, p) {
  setMenu(false);
  mode = m;
  if (p) highlightSelectedPlan(p);
  setStat("", "");
  if (gbtn) gbtn.disabled = false;
  if (esub) { esub.disabled = false; delete esub.dataset.requireCard; }
  const noCard = !CFG.pricing.cardRequired;
  if (m === "login") {
    if ($("ts-mh")) $("ts-mh").textContent = `Log In to ${CFG.brand.name}`;
    if ($("ts-ms")) $("ts-ms").textContent = "Access your quotes, invoices, CRM, and billing portal.";
    if ($("ts-mpick")) $("ts-mpick").style.display = "none";
    if ($("ts-glbl")) $("ts-glbl").textContent = "Sign in with Google";
    if (esub) esub.textContent = "Sign In with Email";
  } else {
    if ($("ts-mh")) $("ts-mh").textContent = `Start Your ${CFG.pricing.trialDays}-Day Free Trial`;
    if ($("ts-ms")) {
      $("ts-ms").textContent = noCard
        ? "Enter your email for instant 7-day access — no credit card required."
        : "Choose your plan below, then sign up with Google or email.";
    }
    if ($("ts-mpick")) $("ts-mpick").style.display = noCard ? "none" : "block";
    renderPrice();
    syncModalPlanUI();
    if (noCard) {
      if (!plan) plan = "professional";
      if ($("ts-glbl")) $("ts-glbl").textContent = "Start Free Trial with Google (No Card)";
      if (esub) esub.textContent = `Start ${CFG.pricing.trialDays}-Day Free Access (No Card)`;
    }
    const sel = PLANS[plan] || PLANS.professional;
    trackEvent("InitiateCheckout", {
      value: bill === "annual" ? sel.annual * 12 : sel.monthly,
      currency: cur,
      content_name: `${CFG.brand.name} ${sel.fullName}`
    });
  }
  amod?.classList.add("ts-open");
  $("ts-mstick")?.classList.remove("ts-show");
  // Warm up Firebase SDK in background while user looks at modal so Google popup opens instantly
  loadFirebaseAuth().catch(() => {});
}

document.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.plan) highlightSelectedPlan(b.dataset.plan);
  openMod(b.dataset.act, b.dataset.plan || "");
}));
$("ts-mxc")?.addEventListener("click", () => amod?.classList.remove("ts-open"));
amod?.addEventListener("click", (e) => { if (e.target === amod) amod.classList.remove("ts-open"); });
$("ts-mtog")?.addEventListener("click", () => setMenu(!$("ts-mdraw")?.classList.contains("ts-open")));
document.querySelectorAll(".ts-mlk").forEach((a) => a.addEventListener("click", () => setMenu(false)));
$("ts-bar-x")?.addEventListener("click", () => $("ts-bar")?.classList.add("ts-hidden"));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { amod?.classList.remove("ts-open"); setMenu(false); } });

async function railwaySignIn(email) {
  const r = await fetch(API + "/stripe/account/signin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  });
  if (r.status === 429) throw new Error("Too many attempts. Please wait a moment.");
  if (r.status === 404) return { found: false };
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.token) throw new Error(d.error || "Could not sign in.");
  const u = new URL(location.href);
  u.searchParams.set("claim", d.token);
  location.assign(u.toString());
  return { found: true };
}

function goStripe(k, email) {
  const pl = PLANS[k] || PLANS.professional;
  trackEvent("InitiateCheckout", {
    value: bill === "annual" ? pl.annual * 12 : pl.monthly,
    currency: cur,
    content_name: `${CFG.brand.name} ${pl.fullName}`
  });
  const u = new URL(pl.stripeUrl);
  if (email) u.searchParams.set("prefilled_email", email);
  location.href = u.toString();
}

async function startNoCardTrial(email, name, method) {
  const selPlan = plan && PLANS[plan] ? plan : "professional";
  const eventId = trackEvent("CompleteRegistration", { method, content_name: selPlan });
  let ref;
  try { ref = localStorage.getItem("tradescribe_ref") || undefined; } catch (x) {}
  const ep = (CFG.pricing.trialStartEndpoint || "/stripe/trial/start");

  const r = await fetch(API + ep, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      name: name || undefined,
      planId: selPlan,
      currency: cur,
      referralSlug: ref,
      utms: getUtms(),
      eventId
    })
  });
  const d = await r.json().catch(() => ({}));

  // Case 1: Trial already expired for this email -> require credit card via Stripe now
  if (r.status === 402 || d.error === "trial_expired" || d.requiresCard) {
    if ($("ts-mpick")) { $("ts-mpick").style.display = "block"; syncModalPlanUI(); }
    setStat("err", d.message || "Your 7-day free trial for this email has ended. Choose a plan and add your card via Stripe to continue (30% off with LAUNCH30).");
    if (esub) {
      esub.disabled = false;
      esub.dataset.requireCard = "1";
      esub.textContent = "Add Card & Continue to Stripe →";
    }
    if (gbtn) gbtn.disabled = false;
    return { ok: false, expired: true };
  }

  // Case 2: Instant 7-day no-card access granted!
  if (r.ok && (d.claimToken || d.stripeCustomerId)) {
    trackEvent("StartTrial", { currency: cur, value: 0, content_name: `${CFG.brand.name} ${selPlan}` });
    if (d.claimToken) {
      const u = new URL(location.href);
      u.searchParams.set("claim", d.claimToken);
      location.assign(u.toString());
      return { ok: true };
    }
    try {
      localStorage.setItem("tradescribe_account", JSON.stringify({
        stripeCustomerId: d.stripeCustomerId,
        refSlug: d.refSlug || "trial",
        email: d.email || email,
        name: d.name || name || null,
        sessionToken: d.sessionToken || null,
        plan: d.plan || selPlan,
        noCardTrial: true,
        trialEndsAt: d.trialEnd || d.trialEndsAt || new Date(Date.now() + CFG.pricing.trialDays * 86400000).toISOString()
      }));
    } catch (e) {}
    const u = new URL(location.href);
    u.searchParams.set("app", "1");
    location.assign(u.toString());
    return { ok: true };
  }

  // Case 3: Backend /stripe/trial/start route not yet deployed (404) or transient server error
  throw new Error(d.error || (r.status === 404
    ? "No-card email trial endpoint (/api/stripe/trial/start) is not enabled on the server yet. Deploy no-card-trial-routes.js on Railway to activate instant email-only access."
    : "Could not start your free trial right now. Please try again."));
}

gbtn?.addEventListener("click", async () => {
  if (mode === "trial" && !ensurePlanChosen()) return;
  setStat("", "");
  gbtn.disabled = true;
  try {
    const { fbAuth, fbProvider, signInWithPopup } = await loadFirebaseAuth();
    const res = await signInWithPopup(fbAuth, fbProvider);
    const em = (res.user && res.user.email || "").trim();
    const nm = (res.user && res.user.displayName || "").trim();
    if (mode === "login" && em) {
      setStat("info", "Checking account...");
      try { if ((await railwaySignIn(em)).found) return; } catch (e) {}
      openMod("trial", "");
      if (ein) ein.value = em;
      setStat("info", `No active account found for ${em}. Start your ${CFG.pricing.trialDays}-day free trial above — no card required.`);
      return;
    }
    if (!CFG.pricing.cardRequired) {
      setStat("info", "Creating your 7-day free access (no card required)...");
      await startNoCardTrial(em, nm, "google");
      return;
    }
    trackEvent("CompleteRegistration", { method: "google", content_name: plan });
    goStripe(plan, em);
  } catch (e) {
    setStat("err", e.message || "Sign-in cancelled.");
    gbtn.disabled = false;
  }
});

esub?.addEventListener("click", (e) => { if (mode === "trial" && !ensurePlanChosen()) e.preventDefault(); });
$("ts-eform")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const em = (ein?.value || "").trim();
  if (mode === "trial" && !ensurePlanChosen()) return;
  if (!em.includes("@")) { setStat("err", "Please enter a valid business email."); return; }
  esub.disabled = true;
  setStat("", "");
  if (mode === "login") {
    esub.textContent = "Looking up account...";
    try {
      const r = await railwaySignIn(em);
      if (!r.found) {
        openMod("trial", "");
        ein.value = em;
        setStat("info", "No account found yet. Enter your email to start 7 days free — no credit card required.");
      }
    } catch (err) {
      setStat("err", err.message);
      esub.disabled = false;
      esub.textContent = "Sign In with Email";
    }
    return;
  }

  // If this email's 7-day trial already expired, now require credit card via Stripe Checkout
  if (esub.dataset.requireCard === "1" || CFG.pricing.cardRequired) {
    esub.textContent = "Opening Stripe Checkout...";
    goStripe(plan, em);
    return;
  }

  // Email-only 7-day free trial (NO credit card required!)
  esub.textContent = "Starting your 7-day free access...";
  try {
    await startNoCardTrial(em, "", "email");
  } catch (err) {
    setStat("err", err.message || "Could not start trial right now.");
    esub.disabled = false;
    esub.textContent = `Start ${CFG.pricing.trialDays}-Day Free Access (No Card)`;
  }
});

/* --------------------------------------------------------------------------
   8. FAQ ACCORDION, VIEWCONTENT PIXEL, MOBILE STICKY BAR & DESKTOP GALLERY LOCK
   -------------------------------------------------------------------------- */
document.querySelectorAll(".ts-fqbtn").forEach((b) => b.addEventListener("click", () => {
  const it = b.closest(".ts-faq");
  const open = it.classList.contains("ts-open");
  document.querySelectorAll(".ts-faq").forEach((x) => {
    x.classList.remove("ts-open");
    x.querySelector(".ts-fqbtn")?.setAttribute("aria-expanded", "false");
  });
  if (!open) {
    it.classList.add("ts-open");
    b.setAttribute("aria-expanded", "true");
  }
}));

// Fire Meta Pixel ViewContent once when Pricing scrolls into view + hide mobile sticky CTA on Pricing
let pricingInView = false;
let pricingViewed = false;
const pricingEl = $("pricing");
if (pricingEl && "IntersectionObserver" in window) {
  new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      pricingInView = entry.isIntersecting;
      if (entry.isIntersecting && !pricingViewed) {
        pricingViewed = true;
        trackEvent("ViewContent", { content_name: "TradeScribes Pricing", currency: cur });
      }
      updateStickyBar();
    });
  }, { threshold: 0.15 }).observe(pricingEl);
}

function updateStickyBar() {
  const bar = $("ts-mstick");
  const hero = $("ts-hero");
  if (!bar || !hero) return;
  const pastHero = hero.getBoundingClientRect().bottom < 0;
  const modalOpen = amod?.classList.contains("ts-open");
  bar.classList.toggle("ts-show", pastHero && !pricingInView && !modalOpen);
}

// Desktop-only (>=961px & non-reduced-motion) locked-screen horizontal 9-photo gallery
const galSec = $("built-for-trades");
const galSticky = $("ts-gal-sticky");
const galTrack = $("ts-gal-track");
const galFill = $("ts-gal-fill");
const galHudNum = $("ts-gal-hud-num");
const galHudLbl = $("ts-gal-hud-lbl");
const GAL_LABELS = ["PLUMBING & HEATING", "ELECTRICAL", "TRUCK-CAB VOICE NOTE", "ROOFING", "CARPENTRY & FRAMING", "CREW DISPATCH", "HVAC & MECHANICAL", "GENERAL CONTRACTING", "EVENINGS RECLAIMED"];
let galMaxX = 0;

function sizeGallery() {
  if (!galSec || !galSticky || !galTrack) return;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (window.innerWidth <= 960 || reduced) {
    galSec.style.height = "";
    galSticky.style.height = "";
    galSticky.classList.remove("ts-pinned", "ts-after");
    galTrack.style.transform = "";
    galMaxX = 0;
    return;
  }
  const vh = window.innerHeight || 800;
  const vw = window.innerWidth || 1280;
  galSticky.style.height = vh + "px";
  galMaxX = Math.max(0, galTrack.scrollWidth - vw);
  galSec.style.height = (galMaxX + vh) + "px";
}

function updateGallery() {
  if (!galSec || !galSticky || !galTrack || galMaxX <= 0 || window.innerWidth <= 960) return;
  const scrolled = -galSec.getBoundingClientRect().top;
  if (scrolled <= 0) {
    galSticky.classList.remove("ts-pinned", "ts-after");
  } else if (scrolled >= galMaxX) {
    galSticky.classList.remove("ts-pinned");
    galSticky.classList.add("ts-after");
  } else {
    galSticky.classList.remove("ts-after");
    galSticky.classList.add("ts-pinned");
  }
  const x = Math.max(0, Math.min(galMaxX, scrolled));
  galTrack.style.transform = `translate3d(${(-x).toFixed(2)}px,0,0)`;
  const p = galMaxX > 0 ? x / galMaxX : 0;
  if (galFill) galFill.style.transform = `scaleX(${p.toFixed(4)})`;
  const idx = Math.min(9, Math.max(1, Math.round(1 + p * 8)));
  if (galHudNum) galHudNum.textContent = (idx < 10 ? "0" + idx : idx) + " / 09";
  if (galHudLbl) galHudLbl.textContent = GAL_LABELS[idx - 1] || "";
}

window.addEventListener("scroll", () => { updateStickyBar(); updateGallery(); }, { passive: true });
window.addEventListener("resize", () => { sizeGallery(); updateGallery(); updateStickyBar(); }, { passive: true });
window.addEventListener("load", () => { sizeGallery(); updateGallery(); }, { passive: true });

// Keep live-app React pricing synced when in ts-mode-app
const ROOT_PLANS = [
  { key: "starter", orig: "7.14", disc: "5.00", oldNums: ["29", "24", "39"] },
  { key: "professional", orig: "14.29", disc: "10.00", oldNums: ["79", "65", "109"] },
  { key: "business", orig: "35.71", disc: "25.00", oldNums: ["199", "159", "269"] }
];
setInterval(() => {
  if (!document.documentElement.classList.contains("ts-mode-app")) return;
  const rootEl = $("root");
  if (!rootEl) return;
  const txt = rootEl.innerText || "";
  let sym = "$", code = "USD";
  if (txt.includes("/mo GBP") || txt.includes("£")) { sym = "£"; code = "GBP"; }
  else if (txt.includes("/mo CAD")) { sym = "$"; code = "CAD"; }
  ROOT_PLANS.forEach((p) => rootEl.querySelectorAll("h1,h2,h3,h4,div,span,p").forEach((el) => {
    if (el.children.length === 0 && el.textContent.trim().toLowerCase() === p.key) {
      let card = el.parentElement;
      for (let i = 0; i < 5; i++) { if (card && card.querySelector("button")) break; if (card && card.parentElement) card = card.parentElement; }
      if (!card) return;
      card.querySelectorAll("div,p,span,h2,h3,h4").forEach((pe) => {
        const pt = pe.textContent.trim();
        const isOld = (pt.includes("/mo") || pt.includes("$") || pt.includes("£")) && p.oldNums.some((n) => pt.includes(n)) && pt.length < 40;
        const al = pe.getAttribute("data-ts-rp");
        if ((isOld && !al) || (al && al !== code)) {
          pe.setAttribute("data-ts-rp", code);
          pe.innerHTML = `<div style="text-align:center;margin:6px 0"><span style="text-decoration:line-through;color:#71717A;font-size:18px;margin-right:8px">${sym}${p.orig}</span><span style="color:#10B981;font-size:36px;font-weight:800">${sym}${p.disc}</span><span style="color:#A1A1AA;font-size:14px"> /mo ${code}</span><div style="margin-top:4px;color:#34D399;font-size:11.5px;font-weight:800">30% OFF WITH LAUNCH30</div></div>`;
        }
      });
    }
  }));
}, 500);

/* Day-7 Post-Trial Credit Card Paywall Gate (active only in ts-mode-app once 7-day trial ends) */
function showExpiredPaywall(acc) {
  if ($("ts-exp-wall")) return;
  const email = acc && acc.email ? acc.email : "";
  let pCur = "USD";
  const wrap = document.createElement("div");
  wrap.id = "ts-exp-wall";
  wrap.className = "ts-exp-wall";
  wrap.setAttribute("role", "dialog");
  wrap.setAttribute("aria-modal", "true");
  wrap.setAttribute("aria-labelledby", "ts-exp-h");

  const renderCards = () => {
    const c = (CFG.pricing.currencies && CFG.pricing.currencies[pCur]) || { code: "USD", symbol: "$" };
    return ["starter", "professional", "business"].map((k) => {
      const p = PLANS[k];
      const u = new URL(p.stripeUrl);
      if (email) u.searchParams.set("prefilled_email", email);
      return `<a class="ts-exp-plan${p.popular ? " ts-pop" : ""}" href="${esc(u.toString())}">
        <div><strong>${esc(p.name)}</strong>${p.popular ? '<span class="ts-mppop" style="margin-left:6px">Popular</span>' : ""}<div class="ts-exp-desc">${esc(p.desc)}</div></div>
        <div class="ts-exp-pr"><span class="ts-tab ts-exp-str">${c.symbol}${p.listMonthly.toFixed(2)}</span><strong class="ts-tab">${c.symbol}${p.monthly.toFixed(2)}</strong><span>/mo ${c.code}</span></div>
      </a>`;
    }).join("");
  };

  wrap.innerHTML = `<div class="ts-exp-card">
    <div class="ts-exp-badge">7-Day Free Trial Ended</div>
    <h2 id="ts-exp-h">Add a Payment Card to Keep Full Access</h2>
    <p class="ts-exp-sub">Your 7-day free trial${email ? ` for <strong>${esc(email)}</strong>` : ""} has finished. Your quotes, invoices, and CRM records are safely saved — choose a plan below to continue with <strong>30% off (code ${esc(CFG.pricing.promoCode)})</strong>.</p>
    <div class="ts-exp-cur" role="group" aria-label="Currency">
      <button type="button" class="ts-mcbtn ts-on" data-ecur="USD">USD $</button>
      <button type="button" class="ts-mcbtn" data-ecur="CAD">CAD $</button>
      <button type="button" class="ts-mcbtn" data-ecur="GBP">GBP &pound;</button>
    </div>
    <div class="ts-exp-list" id="ts-exp-list">${renderCards()}</div>
    <div class="ts-exp-foot">
      <span>Secured by Stripe &middot; Cancel anytime</span>
      <button type="button" class="ts-exp-out" id="ts-exp-out">Sign Out / Switch Email</button>
    </div>
  </div>`;
  document.body.appendChild(wrap);

  wrap.querySelectorAll("[data-ecur]").forEach((b) => b.addEventListener("click", () => {
    pCur = b.dataset.ecur;
    wrap.querySelectorAll("[data-ecur]").forEach((x) => x.classList.toggle("ts-on", x.dataset.ecur === pCur));
    const list = $("ts-exp-list");
    if (list) list.innerHTML = renderCards();
  }));
  $("ts-exp-out")?.addEventListener("click", () => {
    try { localStorage.removeItem("tradescribe_account"); } catch (e) {}
    location.assign("/");
  });
}

async function checkAppTrialGate() {
  if (!document.documentElement.classList.contains("ts-mode-app")) return;
  let acc = null;
  try { acc = JSON.parse(localStorage.getItem("tradescribe_account") || "null"); } catch (e) {}
  if (!acc || !acc.stripeCustomerId || !acc.email) return;

  try {
    const r = await fetch(API + "/stripe/account/me", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId: acc.stripeCustomerId, email: acc.email })
    });
    if (r.ok) {
      const st = await r.json().catch(() => null);
      if (st && (st.status === "canceled" || st.status === "incomplete_expired" || (st.noCardTrial && st.requiresCard))) {
        showExpiredPaywall(acc);
        return;
      }
      if (st && (st.status === "active" || st.status === "trialing")) return;
    }
  } catch (e) {}

  // Fallback local expiration check if server was momentarily unreachable
  if (acc.noCardTrial && acc.trialEndsAt && Date.parse(acc.trialEndsAt) <= Date.now()) {
    showExpiredPaywall(acc);
  }
}

/* Boot */
hydrateProofAndTestimonials();
hydrateDemoVideo();
hydrateScreenshots();
hydrateComparison();
hydrateFounder();
hydrateFooterCompany();
hydrateTrialDisclosure();
renderPrice();
drawInv(curDemo);
sizeGallery();
updateGallery();
updateStickyBar();
setupCookieBanner();
checkAppTrialGate();
