/* ══════════════════════════════════════════════════════════════════════════
   VALOR — THE JOURNEY
   Single-screen life dashboard. Vanilla JS, localStorage persistence.
   ══════════════════════════════════════════════════════════════════════════ */
(() => {
  "use strict";

  const STORAGE_KEY = "valor.journey.v1";

  /* ── Static definitions ──────────────────────────────────────────────── */

  const CATEGORY_META = [
    { id: "mind",   name: "MIND",   icon: "assets/img/emblem-mind.webp",   color: "#7f93ff", light: "#e0e5ff", dark: "#4348b8", target: 14, seed: 7, column: "left" },
    { id: "body",   name: "BODY",   icon: "assets/img/emblem-body.webp",   color: "#ff9a4a", light: "#ffe0c2", dark: "#a74718", target: 10, seed: 3, column: "left" },
    { id: "learn",  name: "LEARN",  icon: "assets/img/emblem-learn.webp",  color: "#ffcb52", light: "#fff2c8", dark: "#9c6414", target: 12, seed: 5, column: "left" },
    { id: "create", name: "CREATE", icon: "assets/img/emblem-create.webp", color: "#4fd9cf", light: "#d3fffa", dark: "#1b7b75", target: 8,  seed: 2, column: "left" },
    { id: "honor",  name: "HONOR",  icon: "assets/img/emblem-honor.webp",  color: "#ffbe3d", light: "#fff0c4", dark: "#965a0e", target: 7,  seed: 2, column: "right" },
    { id: "vital",  name: "VITAL",  icon: "assets/img/emblem-vital.webp",  color: "#ff5f72", light: "#ffd3d9", dark: "#9c2138", target: 9,  seed: 3, column: "right" },
    { id: "spirit", name: "SPIRIT", icon: "assets/img/emblem-spirit.webp", color: "#b98cff", light: "#ecdeff", dark: "#5a36a6", target: 8,  seed: 2, column: "right" },
    { id: "valor",  name: "VALOR",  icon: "assets/img/emblem-valor.webp",  color: "#62d791", light: "#d6ffe6", dark: "#1f7a4c", target: 12, seed: 3, column: "right" },
  ];
  const CAT_BY_ID = Object.fromEntries(CATEGORY_META.map((c) => [c.id, c]));

  /* Clockwise from top — matches the radar emblems. */
  const RADAR_ORDER = ["honor", "vital", "mind", "learn", "create", "body", "spirit", "valor"];

  const ACHIEVEMENTS = [
    { id: "first",       name: "FIRST STEP",  icon: "assets/img/trophy-goblet.webp",     desc: "Log your first act of valor.",             test: (d) => d.totalLogs >= 1,  req: (d) => `${Math.min(d.totalLogs, 1)}/1 log` },
    { id: "ten",         name: "MOMENTUM",    icon: "assets/img/trophy-medal-red.webp",  desc: "Ten deeds logged on the road.",            test: (d) => d.totalLogs >= 10, req: (d) => `${Math.min(d.totalLogs, 10)}/10 logs` },
    { id: "streak3",     name: "OATH KEEPER", icon: "assets/img/trophy-seal.webp",       desc: "Keep the flame alive three days running.", test: (d) => d.streak >= 3,     req: (d) => `streak ${Math.min(d.streak, 3)}/3` },
    { id: "twentyfive",  name: "VETERAN",     icon: "assets/img/trophy-medal-blue.webp", desc: "Twenty-five deeds carved into legend.",    test: (d) => d.totalLogs >= 25, req: (d) => `${Math.min(d.totalLogs, 25)}/25 logs` },
    { id: "journey60",   name: "HALFWAY HERO",icon: "assets/img/trophy-skull.webp",      desc: "Reach sixty percent of the whole journey.", test: (d) => d.overall >= 0.6,  req: (d) => `${Math.floor(d.overall * 100)}%/60%` },
  ];

  const RELICS = [
    { id: "key",     name: "IRON KEY",        icon: "assets/img/relic-key.webp",     req: 3,  line: "Opens the first gate." },
    { id: "potion",  name: "VITAL TONIC",     icon: "assets/img/relic-potion.webp",  req: 6,  line: "Brewed after six deeds." },
    { id: "scroll",  name: "SEALED SCROLL",   icon: "assets/img/relic-scroll.webp",  req: 12, line: "Twelve deeds unfold the map." },
    { id: "ring",    name: "SIGNET RING",     icon: "assets/img/relic-ring.webp",    req: 18, line: "Eighteen marks of the order." },
    { id: "coin",    name: "ALCHEMIST'S COIN",icon: "assets/img/relic-coin.webp",    req: 26, line: "Struck for twenty-six deeds." },
    { id: "feather", name: "QUILL OF LEGEND", icon: "assets/img/relic-feather.webp", req: 36, line: "Thirty-six deeds, written in gold." },
  ];

  const GEMS = [
    { id: "ruby",     name: "FIRST SPARK", icon: "assets/img/gem-ruby.webp",     req: 1  },
    { id: "sapphire", name: "KINDLING",    icon: "assets/img/gem-sapphire.webp", req: 5  },
    { id: "emerald",  name: "STEADY FLAME",icon: "assets/img/gem-emerald.webp",  req: 10 },
    { id: "amethyst", name: "RISING BLAZE",icon: "assets/img/gem-amethyst.webp", req: 15 },
    { id: "topaz",    name: "RADIANCE",    icon: "assets/img/gem-topaz.webp",    req: 20 },
    { id: "aqua",     name: "ASCENDANT",   icon: "assets/img/gem-aqua.webp",     req: 25 },
  ];

  const MILESTONES = [
    { frac: 0.10, type: "flag" },
    { frac: 0.25, type: "arch" },
    { frac: 0.40, type: "skull" },
    { frac: 0.55, type: "flag" },
    { frac: 0.70, type: "post" },
    { frac: 0.86, type: "arch" },
  ];

  const SEED_NOTE =
    "The gate is not the goal — the man who walks toward it is.\n\nToday: sharpen the mind, and tend the flame.";

  /* ── Date helpers ────────────────────────────────────────────────────── */

  const pad2 = (n) => String(n).padStart(2, "0");
  const dateKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const todayKey = () => dateKey(new Date());
  function shiftKey(key, delta) {
    const [y, m, d] = key.split("-").map(Number);
    return dateKey(new Date(y, m - 1, d + delta));
  }

  /* ── State: seed, load, save ─────────────────────────────────────────── */

  function buildSeedState() {
    const t = todayKey();
    const days = [
      { off: -7, active: ["mind", "learn", "body"],                inc: { mind: 1, learn: 1, body: 1 } },
      { off: -6, active: ["mind", "learn", "honor"],               inc: { mind: 1, learn: 1, honor: 1 } },
      { off: -5, active: ["mind", "create", "spirit", "vital"],    inc: { mind: 1, create: 1, spirit: 1, vital: 1 } },
      { off: -4, active: ["learn", "body", "valor"],               inc: { learn: 1, body: 1, valor: 1 } },
      { off: -3, active: ["mind", "vital", "spirit"],              inc: { mind: 1, vital: 1, spirit: 1 } },
      { off: -2, active: ["mind", "learn", "create", "valor"],     inc: { mind: 1, learn: 1, create: 1, valor: 1 } },
      { off: -1, active: ["mind", "body", "honor", "vital", "valor"], inc: { mind: 1, body: 1, honor: 1, vital: 1, valor: 1 } },
      { off: 0,  active: ["mind", "learn"],                        inc: { mind: 1, learn: 1 } },
    ];
    const dailyLog = {};
    for (const day of days) {
      dailyLog[shiftKey(t, day.off)] = {
        activeCategoryIds: day.active.slice(),
        increments: { ...day.inc },
      };
    }
    return {
      version: 1,
      categories: CATEGORY_META.map((m) => ({ id: m.id, value: m.seed, targetValue: m.target })),
      dailyLog,
      achievements: { first: true, ten: true, streak3: true, twentyfive: true, journey60: false },
      notes: SEED_NOTE,
    };
  }

  function normalizeState(raw) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.categories)) return null;
    const byId = new Map();
    for (const c of raw.categories) {
      if (c && typeof c.id === "string") byId.set(c.id, c);
    }
    const categories = CATEGORY_META.map((m) => {
      const src = byId.get(m.id) || {};
      const targetValue = Math.max(1, Math.round(Number(src.targetValue) || m.target));
      const value = Math.max(0, Math.min(targetValue, Math.round(Number(src.value) || 0)));
      return { id: m.id, value, targetValue };
    });
    const dailyLog = {};
    if (raw.dailyLog && typeof raw.dailyLog === "object") {
      for (const key of Object.keys(raw.dailyLog)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
        const src = raw.dailyLog[key] || {};
        const active = Array.isArray(src.activeCategoryIds)
          ? [...new Set(src.activeCategoryIds.filter((id) => CAT_BY_ID[id]))]
          : [];
        const increments = {};
        if (src.increments && typeof src.increments === "object") {
          for (const id of Object.keys(src.increments)) {
            const n = Math.max(0, Math.round(Number(src.increments[id]) || 0));
            if (CAT_BY_ID[id] && n > 0) increments[id] = n;
          }
        }
        if (active.length || Object.keys(increments).length) {
          dailyLog[key] = { activeCategoryIds: active, increments };
        }
      }
    }
    const achievements = {};
    for (const a of ACHIEVEMENTS) achievements[a.id] = !!(raw.achievements && raw.achievements[a.id]);
    const notes = typeof raw.notes === "string" ? raw.notes.slice(0, 4000) : "";
    return { version: 1, categories, dailyLog, achievements, notes };
  }

  let storageOK = true;
  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return normalizeState(JSON.parse(raw));
    } catch (err) {
      storageOK = false;
      return null;
    }
  }
  let saveTimer = 0;
  function persistNow() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageOK = true;
    } catch (err) {
      storageOK = false;
    }
  }
  function scheduleSave() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(persistNow, 180);
  }

  /* ── Mutable runtime ─────────────────────────────────────────────────── */

  let state = null;
  let D = null;                    // derived snapshot
  let currentDay = todayKey();
  let els = {};                    // per-plaque element refs
  let runeEls = {};
  let radar = { svg: null, poly: null, glow: null, dots: [], radii: new Array(8).fill(0), raf: 0 };
  let journey = { svg: null, pathEl: null, fillEl: null, markerEl: null, pathLen: 0, milestones: [], w: 0, h: 0, raf: 0 };
  let gemEls = [];
  let relicEls = [];
  let trophyEls = [];
  let popEls = {};
  let streakRefs = { root: null, label: null, row: null, count: -1 };
  const ui = { popoverOpen: false, tipKey: null };
  const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const make = (tag, cls, attrs = {}) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else el.setAttribute(k, v);
    }
    return el;
  };

  function retrigger(el, cls, ms = 1150) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth; // restart animation
    el.classList.add(cls);
    el._animTimers = el._animTimers || {};
    window.clearTimeout(el._animTimers[cls]);
    el._animTimers[cls] = window.setTimeout(() => el.classList.remove(cls), ms);
  }

  /* ── Shared SVG defs for gauges ──────────────────────────────────────── */

  function buildSharedDefs() {
    const holder = make("div", "sr-only", { "aria-hidden": "true" });
    holder.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;";
    holder.innerHTML = `
      <svg width="0" height="0" focusable="false" aria-hidden="true">
        <defs>
          <linearGradient id="arcGold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#ff8f24"/>
            <stop offset=".5" stop-color="#ffe49a"/>
            <stop offset="1" stop-color="#ffb648"/>
          </linearGradient>
        </defs>
      </svg>`;
    document.body.appendChild(holder);
  }

  const SVG_NS = "http://www.w3.org/2000/svg";

  /* ── Plaques ─────────────────────────────────────────────────────────── */

  function arcGaugeMarkup() {
    const ticks = [45, 90, 135].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const cx = 36, cy = 40;
      const x1 = cx + 31.5 * Math.cos(a), y1 = cy - 31.5 * Math.sin(a);
      const x2 = cx + 35.5 * Math.cos(a), y2 = cy - 35.5 * Math.sin(a);
      return `<line class="arc-tick" x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"/>`;
    }).join("");
    return `
      <svg viewBox="0 0 72 46" aria-hidden="true" focusable="false">
        ${ticks}
        <path class="arc-bed" d="M 8 40 A 28 28 0 0 1 64 40"/>
        <path class="arc-track" d="M 8 40 A 28 28 0 0 1 64 40"/>
        <path class="arc-fill" d="M 8 40 A 28 28 0 0 1 64 40" pathLength="100" stroke-dasharray="0 100"/>
        <line class="arc-needle" x1="36" y1="40" x2="36" y2="20" style="transform: rotate(-90deg)"/>
        <circle class="arc-hub" cx="36" cy="40" r="4.2"/>
      </svg>`;
  }

  function buildPlaque(meta, compact) {
    const root = make("article", `plaque ${compact ? "compact" : "main"}`, {
      "data-cat": meta.id,
      "data-tip": `cat:${meta.id}`,
      "aria-label": `${meta.name} discipline`,
    });
    root.style.setProperty("--cat-color", meta.color);
    root.style.setProperty("--cat-light", meta.light);
    root.style.setProperty("--cat-dark", meta.dark);

    const icon = make("img", "plaque-icon", { src: meta.icon, alt: "", draggable: "false" });
    const info = make("div", "plaque-info");
    const name = make("h2", "plaque-name", { text: meta.name });
    const metaRow = make("div", "plaque-meta");
    const value = make("span", "plaque-value", {
      html: `<span class="cur">0</span><span class="slash">/</span><span class="tgt">${meta.target}</span>`,
    });
    const toggle = make("button", "toggle", {
      type: "button",
      "aria-pressed": "false",
      "aria-label": `Toggle ${meta.name} active or dormant for today`,
    });
    toggle.innerHTML = `<span class="stud" aria-hidden="true"></span><span class="tlabel">DORMANT</span>`;
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleActive(meta.id);
    });
    metaRow.append(value, toggle);
    info.append(name, metaRow);

    let gauge, gaugeInner, vialFill = null;
    if (compact) {
      root.append(icon, info);
      gauge = make("div", "vial", { "data-tip": `cat:${meta.id}`, tabindex: "0", role: "img", "aria-label": `${meta.name} gauge` });
      vialFill = make("div", "vial-fill");
      gauge.appendChild(vialFill);
      root.appendChild(gauge);
    } else {
      gauge = make("div", "arc-gauge", { "data-tip": `cat:${meta.id}`, tabindex: "0", role: "img", "aria-label": `${meta.name} gauge` });
      gauge.innerHTML = arcGaugeMarkup();
      root.append(icon, info, gauge);
    }
    gaugeInner = gauge;

    els[meta.id] = {
      root, icon,
      cur: $(".cur", value), tgt: $(".tgt", value),
      toggle, tlabel: $(".tlabel", toggle),
      gauge: gaugeInner,
      arcFill: compact ? null : $(".arc-fill", gauge),
      needle: compact ? null : $(".arc-needle", gauge),
      vialFill,
      compact,
    };
    return root;
  }

  function buildPlaques() {
    const left = $("#leftPlaques");
    const right = $("#rightPlaques");
    right.classList.add("plaque-grid");
    left.innerHTML = "";
    right.innerHTML = "";
    for (const meta of CATEGORY_META) {
      const target = meta.column === "left" ? left : right;
      target.appendChild(buildPlaque(meta, meta.column === "right"));
    }
  }

  /* ── Radar chart ─────────────────────────────────────────────────────── */

  const RADAR_CX = 200, RADAR_CY = 200;
  const RADAR_R_OUT = 140, RADAR_R_IN = 34, RADAR_ICON_R = 167;

  const radarPoint = (r, i) => {
    const a = (i * Math.PI) / 4;
    return [RADAR_CX + r * Math.sin(a), RADAR_CY - r * Math.cos(a)];
  };
  const radarRatioToR = (ratio) => RADAR_R_IN + (RADAR_R_OUT - 16 - RADAR_R_IN) * Math.max(0, Math.min(1, ratio));
  const radarMaxR = RADAR_R_OUT - 16;

  function buildRadar() {
    const wrap = $("#radarWrap");
    const runes = $("#radarRunes");
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "radar-svg");
    svg.setAttribute("viewBox", "0 0 400 400");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    const NS = SVG_NS;
    const mk = (tag, attrs) => {
      const el = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      return el;
    };

    const defs = mk("defs", {});
    defs.innerHTML = `
      <radialGradient id="radarFill" cx="50%" cy="50%" r="62%">
        <stop offset="0" stop-color="#ffe09a" stop-opacity=".90"/>
        <stop offset=".55" stop-color="#ffa534" stop-opacity=".62"/>
        <stop offset="1" stop-color="#ff7d1c" stop-opacity=".44"/>
      </radialGradient>
      <filter id="radarGlow" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="7"/>
      </filter>
      <filter id="radarLineGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="2.6" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <radialGradient id="radarDisc" cx="50%" cy="46%" r="62%">
        <stop offset="0" stop-color="#3c2515" stop-opacity=".85"/>
        <stop offset=".7" stop-color="#1a0f08" stop-opacity=".85"/>
        <stop offset="1" stop-color="#0b0604" stop-opacity=".92"/>
      </radialGradient>`;
    svg.appendChild(defs);

    svg.appendChild(mk("circle", { cx: 200, cy: 200, r: 148, fill: "url(#radarDisc)", stroke: "rgba(240,200,120,.18)", "stroke-width": 1 }));

    // Octagonal rings
    [RADAR_R_OUT, 106, 72, 38].forEach((r, idx) => {
      const pts = Array.from({ length: 8 }, (_, i) => radarPoint(r, i).map((v) => v.toFixed(1)).join(",")).join(" ");
      svg.appendChild(mk("polygon", { points: pts, class: `rd-ring${idx === 0 ? " outer" : ""}` }));
    });

    // Spokes and ticks
    for (let i = 0; i < 8; i++) {
      const [x, y] = radarPoint(RADAR_R_OUT, i);
      svg.appendChild(mk("line", { x1: RADAR_CX, y1: RADAR_CY, x2: x.toFixed(2), y2: y.toFixed(2), class: "rd-spoke" }));
      const [tx1, ty1] = radarPoint(RADAR_R_OUT + 2, i);
      const [tx2, ty2] = radarPoint(RADAR_R_OUT + 8, i);
      svg.appendChild(mk("line", { x1: tx1.toFixed(2), y1: ty1.toFixed(2), x2: tx2.toFixed(2), y2: ty2.toFixed(2), class: "rd-tick" }));
    }
    // Faint runes between spokes
    const RUNES = ["ᚠ", "ᚢ", "ᚦ", "ᚨ", "ᚱ", "ᚲ", "ᚷ", "ᚹ"];
    const RUNE_COLORS = ["#ffcf78", "#ff8a9c", "#98a8ff", "#ffe08a", "#7fe6dd", "#ffb27a", "#c7a3ff", "#8fe3ad"];
    RUNES.forEach((glyph, i) => {
      const a = ((i * 45 + 22.5) * Math.PI) / 180;
      const rr = 124;
      const t = mk("text", {
        x: (RADAR_CX + rr * Math.sin(a)).toFixed(1),
        y: (RADAR_CY - rr * Math.cos(a)).toFixed(1),
        class: "rd-rune",
      });
      t.textContent = glyph;
      svg.appendChild(t);
    });

    // Data polygon layers
    const glow = mk("polygon", { class: "rd-glow-poly", points: "" });
    const poly = mk("polygon", { class: "rd-poly", points: "" });
    svg.appendChild(glow);
    svg.appendChild(poly);

    const dots = [];
    for (let i = 0; i < 8; i++) {
      const dot = mk("circle", { class: "rd-pt", r: 4.4, cx: 200, cy: 200 });
      dot.style.fill = RUNE_COLORS[i];
      svg.appendChild(dot);
      dots.push(dot);
    }
    svg.appendChild(mk("circle", { class: "rd-center", cx: 200, cy: 200, r: 3.6 }));
    wrap.insertBefore(svg, runes);

    radar.svg = svg;
    radar.glow = glow;
    radar.poly = poly;
    radar.dots = dots;

    // Vertex icon buttons
    runes.innerHTML = "";
    runes.style.position = "absolute";
    runes.style.inset = "0";
    runes.style.pointerEvents = "none";
    RADAR_ORDER.forEach((id, i) => {
      const meta = CAT_BY_ID[id];
      const a = (i * Math.PI) / 4;
      const xPct = 50 + (RADAR_ICON_R / 400) * 100 * Math.sin(a);
      const yPct = 50 - (RADAR_ICON_R / 400) * 100 * Math.cos(a);
      const btn = make("button", "rune-btn", {
        type: "button",
        "data-tip": `cat:${id}`,
        "aria-label": `${meta.name} — toggle active today`,
      });
      btn.style.left = `${xPct}%`;
      btn.style.top = `${yPct}%`;
      btn.style.pointerEvents = "auto";
      btn.style.setProperty("--rune-color", meta.color);
      const img = make("img", "", { src: meta.icon, alt: "", draggable: "false" });
      btn.appendChild(img);
      btn.addEventListener("click", () => toggleActive(id));
      runes.appendChild(btn);
      runeEls[id] = btn;
    });
  }

  function paintRadar(radii) {
    if (!radar.poly) return;
    const pts = radii.map((r, i) => radarPoint(r, i));
    const str = pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ");
    radar.poly.setAttribute("points", str);
    radar.glow.setAttribute("points", str);
    pts.forEach((p, i) => {
      radar.dots[i].setAttribute("cx", p[0].toFixed(2));
      radar.dots[i].setAttribute("cy", p[1].toFixed(2));
    });
  }

  function animateRadar(ratios, animate) {
    const targets = ratios.map(radarRatioToR);
    cancelAnimationFrame(radar.raf);
    if (!animate || REDUCED) {
      radar.radii = targets.slice();
      paintRadar(radar.radii);
      return;
    }
    const from = radar.radii.slice();
    const t0 = performance.now();
    const dur = 760;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      radar.radii = from.map((f, i) => f + (targets[i] - f) * e);
      paintRadar(radar.radii);
      if (t < 1) radar.raf = requestAnimationFrame(step);
    };
    radar.raf = requestAnimationFrame(step);
  }

  /* ── Trophy shelf, relics, gems, seal, streak, popover ───────────────── */

  function buildTrophies() {
    const row = $("#trophyRow");
    row.innerHTML = "";
    trophyEls = ACHIEVEMENTS.map((a) => {
      const el = make("div", "trophy unlocked", {
        role: "img", tabindex: "0", "data-tip": `ach:${a.id}`, "aria-label": a.name,
      });
      const img = make("img", "", { src: a.icon, alt: "", draggable: "false" });
      el.appendChild(img);
      row.appendChild(el);
      return el;
    });
  }

  function buildRelics() {
    const grid = $("#relicGrid");
    grid.innerHTML = "";
    relicEls = RELICS.map((r) => {
      const el = make("div", "relic-slot unlocked", {
        role: "img", tabindex: "0", "data-tip": `relic:${r.id}`, "aria-label": r.name,
      });
      const img = make("img", "", { src: r.icon, alt: "", draggable: "false" });
      el.appendChild(img);
      grid.appendChild(el);
      return el;
    });
  }

  function buildGems() {
    const tray = $("#gemTray");
    tray.innerHTML = "";
    gemEls = GEMS.map((g, i) => {
      const el = make("div", "gem-token lit", {
        role: "img", tabindex: "0", "data-tip": `gem:${i}`, "aria-label": g.name,
      });
      const img = make("img", "", { src: g.icon, alt: "", draggable: "false" });
      el.appendChild(img);
      tray.appendChild(el);
      return el;
    });
  }

  function buildSeal() {
    const seal = $("#waxSeal");
    seal.setAttribute("tabindex", "0");
    seal.setAttribute("data-tip", "seal");
    seal.setAttribute("aria-label", "Wax seal — lifetime deeds");
  }

  function buildStreak() {
    const root = $("#streakChain");
    root.setAttribute("tabindex", "0");
    root.setAttribute("data-tip", "streak");
    root.innerHTML = "";
    const label = make("span", "streak-label");
    label.innerHTML = `STREAK <b>0</b> DAYS`;
    const row = make("span", "pip-row");
    root.append(label, row);
    streakRefs = { root, label, row, count: -1, litCount: -1 };
  }

  function buildPopover() {
    const grid = $("#popoverGrid");
    grid.innerHTML = "";
    popEls = {};
    for (const meta of CATEGORY_META) {
      const btn = make("button", "pop-item", {
        type: "button", "data-id": meta.id, "aria-label": `Add one to ${meta.name}`,
      });
      btn.innerHTML = `<img src="${meta.icon}" alt="" draggable="false"><span class="pop-name">${meta.name}</span><span class="pop-val">0/0</span>`;
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        incrementCategory(meta.id);
        retrigger(btn, "pulse", 480);
      });
      grid.appendChild(btn);
      popEls[meta.id] = { btn, val: $(".pop-val", btn) };
    }
  }

  /* ── Journey panorama path, milestones, diamond marker ───────────────── */

  function smoothPath(points) {
    if (points.length < 2) return "";
    let d = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] || points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
    }
    return d;
  }

  function milestoneMarkup(type) {
    const halo = `<circle class="ms-halo" cx="0" cy="-27" r="31"/>`;
    if (type === "flag") {
      return `${halo}
        <ellipse class="ms-base" cx="0" cy="1" rx="9.5" ry="3.2"/>
        <line class="ms-pole" x1="0" y1="0" x2="0" y2="-50"/>
        <circle cx="0" cy="-52" r="3.2" fill="#c9a05a" stroke="#1a0e06" stroke-width="1.2"/>
        <path class="ms-flag" d="M 1 -47 C 13 -51 19 -40 34 -44 L 34 -23 C 19 -19 13 -30 1 -26 Z"/>
        <path class="ms-mark" d="M 14 -36 l 4.5 4 -4.5 4 -4.5 -4 z"/>`;
    }
    if (type === "arch") {
      return `${halo}
        <ellipse class="ms-base" cx="0" cy="1" rx="20" ry="3.4"/>
        <path class="ms-arch" d="M -13 0 V -32 Q -13 -53 0 -53 Q 13 -53 13 -32 V 0"/>
        <path class="ms-arch" d="M -6 -30 Q -6 -44 0 -44 Q 6 -44 6 -30" stroke-width="1.8" opacity=".7"/>
        <path class="ms-arch" d="M -13 -30 H 13" stroke-width="2"/>
        <path class="ms-arch" d="M -16 -9 H 16" stroke-width="2.4"/>
        <path class="ms-mark" d="M 0 -59 l 4.6 5 -4.6 5 -4.6 -5 z"/>`;
    }
    if (type === "skull") {
      return `${halo}
        <ellipse class="ms-base" cx="0" cy="1" rx="9.5" ry="3.2"/>
        <line class="ms-pole" x1="0" y1="0" x2="0" y2="-24"/>
        <g transform="translate(0,-34)">
          <path class="ms-bone" d="M -11 -2 C -13 -12 -8 -17 0 -17 C 8 -17 13 -12 11 -2 C 10 3 6 4 5 8 L -5 8 C -6 4 -10 3 -11 -2 Z"/>
          <circle class="ms-eye" cx="-4.4" cy="-5" r="3"/>
          <circle class="ms-eye" cx="4.4" cy="-5" r="3"/>
          <path class="ms-eye" d="M 0 -1 l 2 3 -4 0 z"/>
          <path d="M -4 4 v 4 M 0 4 v 4.4 M 4 4 v 4" stroke="#1a0e06" stroke-width="1" fill="none" opacity=".8"/>
        </g>`;
    }
    /* post / signpost */
    return `${halo}
      <ellipse class="ms-base" cx="0" cy="1" rx="10.5" ry="3.2"/>
      <line class="ms-pole" x1="0" y1="0" x2="0" y2="-48"/>
      <path class="ms-mark" d="M 0 -55 l 4.2 4.2 -4.2 4.2 -4.2 -4.2 z"/>
      <g transform="rotate(-6 0 -33)">
        <rect class="ms-post" x="-19" y="-40" width="38" height="15" rx="2.5"/>
        <path class="ms-mark" d="M 0 -37 l 4 4.5 -4 4.5 -4 -4.5 z"/>
        <path d="M -12 -32.5 H -6 M 6 -32.5 H 12" stroke="#1a0e06" stroke-width="1.6" stroke-linecap="round" opacity=".65"/>
      </g>`;
  }

  function buildJourney() {
    const layer = $("#journeyLayer");
    if (!layer) return;
    const W = layer.clientWidth;
    const H = layer.clientHeight;
    if (W < 80 || H < 80) return;
    const layerRect = layer.getBoundingClientRect();
    const pRect = $(".portrait").getBoundingClientRect();
    const gRect = $("#gateWrap").getBoundingClientRect();

    const sx = Math.max(96, pRect.right - layerRect.left - 6);
    const sy = Math.min(H - 26, pRect.bottom - layerRect.top + 20);
    const ex = gRect.left - layerRect.left + gRect.width * 0.5 - 4;
    const ey = gRect.bottom - layerRect.top - gRect.height * 0.11;

    const c1x = ex - (ex - W * 0.84) * 0.35;
    const c1y = H * 0.81 + (ey - H * 0.81) * 0.32;
    const points = [
      [sx, sy],
      [W * 0.22, H * 0.89],
      [W * 0.36, H * 0.82],
      [W * 0.49, H * 0.76],
      [W * 0.62, H * 0.82],
      [W * 0.74, H * 0.74],
      [W * 0.84, H * 0.81],
      [c1x, c1y],
      [ex, ey],
    ];
    const d = smoothPath(points);
    const s = Math.max(0.72, Math.min(1.1, H / 272));

    layer.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="brassStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#7c5528"/>
            <stop offset=".18" stop-color="#f4d48d"/>
            <stop offset=".4" stop-color="#b3843f"/>
            <stop offset=".62" stop-color="#fae3aa"/>
            <stop offset=".84" stop-color="#9c6d35"/>
            <stop offset="1" stop-color="#edc47b"/>
          </linearGradient>
          <linearGradient id="emberStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#ffd47c"/>
            <stop offset=".5" stop-color="#ff9b2c"/>
            <stop offset="1" stop-color="#ffe4a6"/>
          </linearGradient>
          <linearGradient id="goldFlag" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#fff0bd"/>
            <stop offset=".55" stop-color="#f2b54a"/>
            <stop offset="1" stop-color="#a26721"/>
          </linearGradient>
          <linearGradient id="diamondFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#fffbea"/>
            <stop offset=".3" stop-color="#ffe199"/>
            <stop offset=".64" stop-color="#ffb547"/>
            <stop offset="1" stop-color="#cf6d19"/>
          </linearGradient>
          <filter id="softGlow" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
            <feGaussianBlur stdDeviation="4.2"/>
          </filter>
          <filter id="emberGlow" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
            <feGaussianBlur stdDeviation="2.6" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="markerGlow" x="-180%" y="-180%" width="460%" height="460%">
            <feGaussianBlur stdDeviation="4" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <path class="j-path-shadow" d="${d}"/>
        <path class="j-path-bed" d="${d}"/>
        <path class="j-path-glow" d="${d}"/>
        <path class="j-path-brass" d="${d}"/>
        <path class="j-dashes" d="${d}"/>
        <path class="j-path-fill" d="${d}"/>
        <g class="j-milestones"></g>
        <g class="diamond-marker">
          <circle class="dm-halo" r="25"/>
          <polygon class="dm-gem" points="0,-17 12.5,0 0,19 -12.5,0"/>
          <path class="dm-facet" d="M -12.5 0 H 12.5 M 0 -17 L -5 0 L 0 19 L 5 0 Z M 0 -17 L 0 19"/>
          <circle class="dm-spark" cx="-4.2" cy="-6.4" r="1.7"/>
          <circle class="dm-spark" cx="4.6" cy="5" r="1.1" opacity=".8"/>
        </g>
      </svg>`;

    const svg = $("svg", layer);
    const pathEl = $(".j-path-bed", svg);
    const fillEl = $(".j-path-fill", svg);
    const markerEl = $(".diamond-marker", svg);
    const msGroup = $(".j-milestones", svg);
    const L = pathEl.getTotalLength();

    const milestones = [];
    for (const m of MILESTONES) {
      const pt = pathEl.getPointAtLength(m.frac * L);
      const g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", "milestone");
      g.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
      g.innerHTML = `<g transform="scale(${s.toFixed(3)})">${milestoneMarkup(m.type)}</g>`;
      msGroup.appendChild(g);
      milestones.push({ el: g, frac: m.frac });
    }

    fillEl.style.strokeDasharray = `${L} ${L}`;
    fillEl.style.strokeDashoffset = `${L}`;
    journey = { svg, pathEl, fillEl, markerEl, pathLen: L, milestones, w: W, h: H, layer, raf: 0 };
  }

  function updateJourney(animate) {
    if (!journey.svg || !journey.pathLen) return;
    const L = journey.pathLen;
    const overall = D ? D.overall : 0;
    journey.fillEl.style.strokeDashoffset = `${L * (1 - overall)}`;
    const at = Math.max(0.002, Math.min(0.998, overall)) * L;
    const pt = journey.pathEl.getPointAtLength(at);
    if (!animate) journey.markerEl.style.transition = "none";
    journey.markerEl.style.transform = `translate(${pt.x.toFixed(2)}px, ${(pt.y - 11).toFixed(2)}px)`;
    if (!animate) {
      void journey.markerEl.getBoundingClientRect();
      journey.markerEl.style.transition = "";
    }
    for (const ms of journey.milestones) {
      ms.el.classList.toggle("passed", overall >= ms.frac);
    }
  }

  function scheduleJourneyRebuild() {
    cancelAnimationFrame(journey.raf);
    journey.raf = requestAnimationFrame(() => {
      buildJourney();
      updateJourney(false);
    });
  }

  /* ── Derived values ──────────────────────────────────────────────────── */

  function dayHasActivity(key) {
    const e = state.dailyLog[key];
    if (!e) return false;
    if (e.activeCategoryIds && e.activeCategoryIds.length) return true;
    const inc = e.increments || {};
    for (const id in inc) if (inc[id] > 0) return true;
    return false;
  }

  function computeStreak(t) {
    let key = t;
    let streak = 0;
    if (!dayHasActivity(key)) key = shiftKey(key, -1);
    while (streak < 3660 && dayHasActivity(key)) {
      streak++;
      key = shiftKey(key, -1);
    }
    return streak;
  }

  function derive() {
    const cats = {};
    let valueSum = 0, targetSum = 0;
    for (const c of state.categories) {
      if (!CAT_BY_ID[c.id]) continue;
      cats[c.id] = c;
      valueSum += c.value;
      targetSum += c.targetValue;
    }
    let totalLogs = 0;
    for (const key of Object.keys(state.dailyLog)) {
      const inc = state.dailyLog[key].increments || {};
      for (const id of Object.keys(inc)) totalLogs += inc[id] || 0;
    }
    const week = {};
    for (const m of CATEGORY_META) {
      let n = 0;
      for (let i = 0; i < 7; i++) {
        const k = shiftKey(currentDay, -i);
        const inc = state.dailyLog[k] && state.dailyLog[k].increments;
        n += (inc && inc[m.id]) || 0;
      }
      week[m.id] = n;
    }
    const today = state.dailyLog[currentDay] || null;
    const activeIds = new Set((today && today.activeCategoryIds) || []);
    const streak = computeStreak(currentDay);
    const overall = targetSum > 0 ? Math.min(1, valueSum / targetSum) : 0;
    return {
      cats, valueSum, targetSum, totalLogs, week, activeIds, streak, overall,
      overallPct: Math.round(overall * 1000) / 10,
    };
  }

  function ensureDay(key) {
    if (!state.dailyLog[key]) state.dailyLog[key] = { activeCategoryIds: [], increments: {} };
    return state.dailyLog[key];
  }

  function computeAchievementUnlocks() {
    const newly = [];
    for (const a of ACHIEVEMENTS) {
      if (!state.achievements[a.id] && a.test(D)) {
        state.achievements[a.id] = true;
        newly.push(a.id);
      }
    }
    return newly;
  }

  function commit(fn, opts = {}) {
    const prev = D || derive();
    fn();
    D = derive();
    const newlyUnlocked = computeAchievementUnlocks();
    const justRelics = RELICS.map((r, i) => (prev.totalLogs < r.req && D.totalLogs >= r.req ? i : -1)).filter((i) => i >= 0);
    const justGems = GEMS.map((g, i) => (prev.totalLogs < g.req && D.totalLogs >= g.req ? i : -1)).filter((i) => i >= 0);
    persistNow();
    renderAll({
      newlyUnlocked, justRelics, justGems,
      justLogged: opts.justLogged || null,
      sealBumped: D.totalLogs > prev.totalLogs,
    });
    if (opts.announce) announce(opts.announce);
  }

  let announceTimer = 0;
  function announce(text) {
    const live = $("#live");
    if (!live) return;
    window.clearTimeout(announceTimer);
    live.textContent = "";
    announceTimer = window.setTimeout(() => { live.textContent = text; }, 40);
  }

  /* ── User actions ────────────────────────────────────────────────────── */

  function toggleActive(id) {
    const meta = CAT_BY_ID[id];
    if (!meta) return;
    currentDay = todayKey();
    const wasActive = D.activeIds.has(id);
    commit(() => {
      const day = ensureDay(currentDay);
      const idx = day.activeCategoryIds.indexOf(id);
      if (idx >= 0) day.activeCategoryIds.splice(idx, 1);
      else day.activeCategoryIds.push(id);
      if (!day.activeCategoryIds.length && !Object.keys(day.increments).length) delete state.dailyLog[currentDay];
    }, { announce: `${meta.name} marked ${wasActive ? "dormant" : "active"} for today.` });
  }

  function incrementCategory(id) {
    const meta = CAT_BY_ID[id];
    if (!meta) return;
    currentDay = todayKey();
    const c = state.categories.find((x) => x.id === id);
    if (!c || c.value >= c.targetValue) return;
    commit(() => {
      c.value += 1;
      const day = ensureDay(currentDay);
      day.increments[id] = (day.increments[id] || 0) + 1;
    }, { justLogged: id, announce: `${meta.name} increased to ${c.value} of ${c.targetValue}.` });
  }

  /* ── Renderers ───────────────────────────────────────────────────────── */

  function updatePlaques() {
    for (const meta of CATEGORY_META) {
      const p = els[meta.id];
      const c = D.cats[meta.id];
      if (!p || !c) continue;
      const active = D.activeIds.has(meta.id);
      const ratio = c.targetValue ? c.value / c.targetValue : 0;
      const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
      p.root.classList.toggle("is-active", active);
      p.cur.textContent = String(c.value);
      p.tgt.textContent = String(c.targetValue);
      p.toggle.setAttribute("aria-pressed", String(active));
      p.toggle.setAttribute("aria-label", `${meta.name} is ${active ? "active" : "dormant"} today. Toggle to ${active ? "dormant" : "active"}.`);
      p.tlabel.textContent = active ? "ACTIVE" : "DORMANT";
      if (p.arcFill) p.arcFill.style.strokeDasharray = `${pct} 100`;
      if (p.needle) p.needle.style.transform = `rotate(${(-90 + 1.8 * pct).toFixed(2)}deg)`;
      if (p.vialFill) p.vialFill.style.height = `${pct}%`;
      p.gauge.setAttribute("aria-label", `${meta.name} gauge: ${c.value} of ${c.targetValue}, ${pct} percent, ${active ? "active" : "dormant"} today.`);
    }
  }

  function updateRadar(initial) {
    const ratios = RADAR_ORDER.map((id) => {
      const c = D.cats[id];
      return c ? c.value / c.targetValue : 0;
    });
    const sig = ratios.map((r) => r.toFixed(4)).join("|");
    if (initial || sig !== radar.sig) {
      radar.sig = sig;
      animateRadar(ratios, true);
    }
    for (const id of RADAR_ORDER) {
      const btn = runeEls[id];
      const meta = CAT_BY_ID[id];
      const c = D.cats[id];
      if (!btn || !c) continue;
      const active = D.activeIds.has(id);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
      btn.setAttribute("aria-label", `${meta.name}, ${c.value} of ${c.targetValue}, ${active ? "active" : "dormant"} today. Toggle active state.`);
    }
  }

  function updateTrophies(newly) {
    trophyEls.forEach((el, i) => {
      const a = ACHIEVEMENTS[i];
      const unlocked = !!state.achievements[a.id];
      el.classList.toggle("unlocked", unlocked);
      el.classList.toggle("locked", !unlocked);
      el.setAttribute("aria-label", `${a.name} — ${unlocked ? "unlocked" : "sealed"}. ${a.desc}`);
      if (newly.includes(a.id)) retrigger(el, "just-unlocked", 1300);
    });
  }

  function updateRelics(newly) {
    relicEls.forEach((el, i) => {
      const r = RELICS[i];
      const unlocked = D.totalLogs >= r.req;
      el.classList.toggle("unlocked", unlocked);
      el.classList.toggle("locked", !unlocked);
      el.setAttribute("aria-label", `${r.name} — ${unlocked ? "recovered" : "sealed"}. ${r.line}`);
      if (newly.includes(i)) retrigger(el, "just-unlocked", 1300);
    });
  }

  function updateGems(newly) {
    gemEls.forEach((el, i) => {
      const g = GEMS[i];
      const lit = D.totalLogs >= g.req;
      el.classList.toggle("lit", lit);
      el.setAttribute("aria-label", `${g.name} gem — ${lit ? "lit" : "dim"}. Earned at ${g.req} deeds.`);
      if (newly.includes(i)) retrigger(el, "just-lit", 1100);
    });
  }

  function updateSeal(bumped) {
    const num = $("#sealNum");
    const seal = $("#waxSeal");
    if (num) num.textContent = String(D.totalLogs);
    if (seal) {
      seal.setAttribute("aria-label", `Wax seal — ${D.totalLogs} lifetime deeds`);
      if (bumped) retrigger(seal, "bump", 620);
    }
  }

  function updateStreak() {
    const streak = D.streak;
    const count = Math.max(8, Math.min(streak, 14));
    const row = streakRefs.row;
    if (!row) return;
    if (streakRefs.count !== count) {
      row.innerHTML = "";
      for (let i = 0; i < count; i++) row.appendChild(make("span", "pip"));
      streakRefs.count = count;
    }
    Array.from(row.children).forEach((pip, i) => pip.classList.toggle("lit", i < Math.min(streak, count)));
    streakRefs.label.innerHTML = `STREAK <b>${streak}</b> ${streak === 1 ? "DAY" : "DAYS"}`;
    streakRefs.root.setAttribute("aria-label", `Streak: ${streak} consecutive active ${streak === 1 ? "day" : "days"}`);
  }

  function updatePopover() {
    for (const meta of CATEGORY_META) {
      const p = popEls[meta.id];
      const c = D.cats[meta.id];
      if (!p || !c) continue;
      const maxed = c.value >= c.targetValue;
      p.btn.disabled = maxed;
      p.btn.classList.toggle("is-max", maxed);
      p.val.textContent = maxed ? "MAX" : `${c.value}/${c.targetValue}`;
      p.btn.setAttribute("aria-label", maxed ? `${meta.name} is complete` : `Add one to ${meta.name}, ${c.value} of ${c.targetValue}`);
    }
    const sub = $("#popoverSub");
    if (sub) sub.textContent = `+1 · ${D.totalLogs} DEEDS LOGGED`;
  }

  /* ── Tooltip ─────────────────────────────────────────────────────────── */

  function tipFor(key) {
    if (!key) return null;
    const sep = key.indexOf(":");
    const kind = sep < 0 ? key : key.slice(0, sep);
    const arg = sep < 0 ? "" : key.slice(sep + 1);

    if (kind === "cat") {
      const meta = CAT_BY_ID[arg];
      const c = D && D.cats[arg];
      if (!meta || !c) return null;
      const active = D.activeIds.has(arg);
      const pct = Math.round((c.value / c.targetValue) * 100);
      return {
        icon: meta.icon, title: meta.name,
        bodyHTML: `<b>${c.value} / ${c.targetValue}</b> &nbsp;·&nbsp; ${D.week[arg]} this week`,
        sub: `${active ? "ACTIVE TODAY" : "DORMANT TODAY"} · ${pct}% COMPLETE`,
      };
    }
    if (kind === "ach") {
      const a = ACHIEVEMENTS.find((x) => x.id === arg);
      if (!a) return null;
      const unlocked = !!state.achievements[a.id];
      return {
        icon: a.icon, title: a.name, bodyHTML: a.desc,
        sub: `${unlocked ? "UNLOCKED" : "SEALED"} · ${a.req(D)}`,
      };
    }
    if (kind === "relic") {
      const r = RELICS.find((x) => x.id === arg);
      if (!r) return null;
      const unlocked = D.totalLogs >= r.req;
      return {
        icon: r.icon, title: r.name, bodyHTML: r.line,
        sub: `${unlocked ? "RECOVERED" : "SEALED"} · ${Math.min(D.totalLogs, r.req)}/${r.req} LIFETIME DEEDS`,
      };
    }
    if (kind === "gem") {
      const i = Number(arg);
      const g = GEMS[i];
      if (!g) return null;
      const lit = D.totalLogs >= g.req;
      return {
        icon: g.icon, title: g.name,
        bodyHTML: `${g.req} lifetime ${g.req === 1 ? "deed" : "deeds"} — ${lit ? "recovered and shining." : "not yet earned."}`,
        sub: `GEM ${i + 1} OF 6 · ${lit ? "LIT" : "DIM"} · ${Math.min(D.totalLogs, g.req)}/${g.req}`,
      };
    }
    if (kind === "seal") {
      return {
        icon: "assets/img/trophy-seal.webp", title: "WAX SEAL",
        bodyHTML: `<b>${D.totalLogs}</b> ${D.totalLogs === 1 ? "deed" : "deeds"} sealed in wax.`,
        sub: "LIFETIME INCREMENTS · NEVER RESETS",
      };
    }
    if (kind === "streak") {
      return {
        icon: null, title: "STREAK",
        bodyHTML: `<b>${D.streak}</b> ${D.streak === 1 ? "day" : "days"} of keeping the flame alive.`,
        sub: "CONSECUTIVE DAYS WITH AN ACTIVE DISCIPLINE",
      };
    }
    return null;
  }

  function paintTip(key) {
    const tip = tipFor(key);
    const card = $("#tooltip");
    if (!card) return false;
    if (!tip) { hideTip(); return false; }
    $("#tooltipTitle").textContent = tip.title;
    $("#tooltipBody").innerHTML = tip.bodyHTML;
    $("#tooltipSub").textContent = tip.sub;
    const rune = $("#tooltipRune");
    rune.innerHTML = tip.icon ? `<img src="${tip.icon}" alt="">` : "";
    rune.classList.toggle("is-empty", !tip.icon);
    card.classList.add("is-visible");
    card.setAttribute("aria-hidden", "false");
    return true;
  }

  function showTipFor(el) {
    if (!el || ui.popoverOpen) return;
    const key = el.getAttribute && el.getAttribute("data-tip");
    if (!key) return;
    ui.tipKey = key;
    paintTip(key);
  }

  function renderTip(key) {
    if (!key) return;
    paintTip(key);
  }

  function hideTip() {
    ui.tipKey = null;
    const card = $("#tooltip");
    if (!card) return;
    card.classList.remove("is-visible");
    card.setAttribute("aria-hidden", "true");
  }

  /* ── Inline log popover ──────────────────────────────────────────────── */

  function setPopover(open) {
    if (ui.popoverOpen === open) return;
    ui.popoverOpen = open;
    const pop = $("#logPopover");
    const btn = $("#logBtn");
    if (!pop || !btn) return;
    pop.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    if (open) {
      hideTip();
      updatePopover();
      const first = pop.querySelector(".pop-item:not(:disabled)");
      if (first) first.focus({ preventScroll: true });
    } else if (pop.contains(document.activeElement)) {
      btn.focus({ preventScroll: true });
    }
  }

  /* ── Master render ───────────────────────────────────────────────────── */

  function renderAll(hints = {}) {
    D = derive();
    updatePlaques();
    updateRadar(!!hints.initial);
    updateTrophies(hints.newlyUnlocked || []);
    updateRelics(hints.justRelics || []);
    updateGems(hints.justGems || []);
    updateSeal(!!hints.sealBumped);
    updateStreak();
    updatePopover();
    if (hints.initial) updateJourney(false);
    else updateJourney(true);
    if (ui.tipKey && !ui.popoverOpen) renderTip(ui.tipKey);
  }

  /* ── Wiring ──────────────────────────────────────────────────────────── */

  function bindEvents() {
    const logBtn = $("#logBtn");
    if (logBtn) logBtn.addEventListener("click", () => setPopover(!ui.popoverOpen));

    document.addEventListener("pointerdown", (e) => {
      if (!ui.popoverOpen) return;
      if (e.target.closest && (e.target.closest("#logPopover") || e.target.closest("#logBtn"))) return;
      setPopover(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (ui.popoverOpen) {
          setPopover(false);
          if (logBtn) logBtn.focus({ preventScroll: true });
        }
        hideTip();
      }
    });

    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest && e.target.closest("[data-tip]");
      if (!t) return;
      const key = t.getAttribute("data-tip");
      if (ui.tipKey !== key) showTipFor(t);
      else if (!ui.popoverOpen && !$("#tooltip").classList.contains("is-visible")) showTipFor(t);
    });
    document.addEventListener("pointerout", (e) => {
      const t = e.target.closest && e.target.closest("[data-tip]");
      if (!t) return;
      const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("[data-tip]");
      if (!to || to.getAttribute("data-tip") !== t.getAttribute("data-tip")) hideTip();
    });
    document.addEventListener("focusin", (e) => {
      const t = e.target.closest && e.target.closest("[data-tip]");
      if (t) showTipFor(t);
    });
    document.addEventListener("focusout", (e) => {
      const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("[data-tip]");
      if (to) showTipFor(to);
      else hideTip();
    });

    const notes = $("#notesInput");
    if (notes) {
      notes.value = state.notes || "";
      notes.addEventListener("input", () => {
        state.notes = notes.value.slice(0, 4000);
        scheduleSave();
      });
    }

    const top = $(".top-realm");
    if (top && "ResizeObserver" in window) {
      let roRaf = 0;
      new ResizeObserver(() => {
        cancelAnimationFrame(roRaf);
        roRaf = requestAnimationFrame(() => {
          if (journey.w === top.clientWidth && journey.h === top.clientHeight) return;
          scheduleJourneyRebuild();
        });
      }).observe(top);
    }
    window.addEventListener("resize", scheduleJourneyRebuild);

    window.setInterval(() => {
      const t = todayKey();
      if (t === currentDay) return;
      currentDay = t;
      D = derive();
      const newly = computeAchievementUnlocks();
      persistNow();
      renderAll({ newlyUnlocked: newly });
    }, 30000);

    window.addEventListener("pagehide", persistNow);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") persistNow();
      else {
        const t = todayKey();
        if (t !== currentDay) {
          currentDay = t;
          D = derive();
          const newly = computeAchievementUnlocks();
          renderAll({ newlyUnlocked: newly });
        }
      }
    });
  }

  function init() {
    const stored = loadState();
    if (stored) state = stored;
    else {
      state = buildSeedState();
      persistNow();
    }
    currentDay = todayKey();

    buildSharedDefs();
    buildPlaques();
    buildRadar();
    buildTrophies();
    buildRelics();
    buildGems();
    buildSeal();
    buildStreak();
    buildPopover();
    buildJourney();
    D = derive();
    bindEvents();
    renderAll({ initial: true });

    if (!storageOK) {
      console.warn("Valor: localStorage is unavailable; progress will not persist after closing this tab.");
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
