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
    { frac: 0.10, type: "flag", name: "FIRST LIGHT",         flavor: "The first ember catches. A single step is still a step." },
    { frac: 0.25, type: "arch", name: "THE OPEN ROAD",       flavor: "A quarter of the way walked, and the road no longer frightens you." },
    { frac: 0.40, type: "skull", name: "THE SKULL GATE",     flavor: "Two-fifths behind you. You have looked fear in the eye and kept walking." },
    { frac: 0.55, type: "flag", name: "THE MIDDLE BANNER",   flavor: "Past the midpoint, the banner flies for those who keep their word." },
    { frac: 0.70, type: "post", name: "THE SIGNPOST",        flavor: "Seventy percent walked. The gate is close enough to catch the light." },
    { frac: 0.86, type: "arch", name: "THE THRESHOLD ARCH",  flavor: "Nearly home. The last arch leans in to listen for your step." },
  ];

  const CHAPTERS = [
    { at: 0.00, numeral: "I",   name: "THE FIRST EMBER" },
    { at: 0.10, numeral: "II",  name: "THE WANDERING ROAD" },
    { at: 0.25, numeral: "III", name: "THE OPEN COUNTRY" },
    { at: 0.40, numeral: "IV",  name: "THE TRIAL GATE" },
    { at: 0.55, numeral: "V",   name: "THE MIDWAY STANDARD" },
    { at: 0.70, numeral: "VI",  name: "THE SIGNPOST" },
    { at: 0.86, numeral: "VII", name: "THE THRESHOLD" },
  ];

  const RADAR_RUNE_COLORS = ["#ffcf78", "#ff8a9c", "#98a8ff", "#ffe08a", "#7fe6dd", "#ffb27a", "#c7a3ff", "#8fe3ad"];

  const LEFT_PLAQUES = ["mind", "body", "learn", "create"];
  const RIGHT_PLAQUES = [["honor", "vital"], ["spirit", "valor"]];

  function chapterFor(overall) {
    let ch = CHAPTERS[0];
    for (const c of CHAPTERS) if (overall >= c.at - 1e-9) ch = c;
    return ch;
  }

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
      sound: false,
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
    return { version: 1, categories, dailyLog, achievements, notes, sound: raw.sound === true };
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
  const audio = { ctx: null, master: null };
  let toastTimer = 0;
  let dawnTimer = 0;
  let shareBusy = false;
  let lightTimer = 0;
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
    const catIdx = CATEGORY_META.findIndex((m) => m.id === meta.id);
    toggle.setAttribute("aria-keyshortcuts", String(catIdx + 1));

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
    const RUNE_COLORS = RADAR_RUNE_COLORS;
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
    if (!$(".seal-ripple", seal)) {
      const ripple = make("span", "seal-ripple");
      ripple.setAttribute("aria-hidden", "true");
      seal.appendChild(ripple);
    }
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
    MILESTONES.forEach((m, idx) => {
      const pt = pathEl.getPointAtLength(m.frac * L);
      const g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", "milestone");
      g.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
      g.setAttribute("data-tip", `ms:${idx}`);
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "img");
      g.setAttribute("aria-label", `${m.name} — ${Math.round(m.frac * 100)}% of the journey`);
      g.innerHTML = `<g transform="scale(${s.toFixed(3)})">${milestoneMarkup(m.type)}</g><circle class="ms-hit" r="22" fill="rgba(0,0,0,0)"/>`;
      msGroup.appendChild(g);
      milestones.push({ el: g, frac: m.frac, idx });
    });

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
    const justMilestones = MILESTONES.map((m, i) => (prev.overall < m.frac - 1e-9 && D.overall >= m.frac - 1e-9 ? i : -1)).filter((i) => i >= 0);
    persistNow();
    renderAll({
      newlyUnlocked, justRelics, justGems, justMilestones,
      justLogged: opts.justLogged || null,
      sealBumped: D.totalLogs > prev.totalLogs,
    });
    let msg = opts.announce || "";
    if (justMilestones.length) {
      const m = MILESTONES[justMilestones[justMilestones.length - 1]];
      const extra = `Waypoint passed: ${m.name}, ${Math.round(m.frac * 100)}% of the journey.`;
      msg = msg ? `${msg} ${extra}` : extra;
    }
    if (msg) announce(msg);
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
      const catNum = CATEGORY_META.findIndex((m) => m.id === arg) + 1;
      return {
        icon: meta.icon, title: meta.name,
        bodyHTML: `<b>${c.value} / ${c.targetValue}</b> &nbsp;·&nbsp; ${D.week[arg]} this week`,
        sub: `${active ? "ACTIVE TODAY" : "DORMANT TODAY"} · ${pct}% COMPLETE`,
        hintHTML: `<kbd>${catNum}</kbd> toggle <span class="hint-sep">·</span> <kbd>←→↑↓</kbd> move`,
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
    if (kind === "ms") {
      const i = Number(arg);
      const m = MILESTONES[i];
      if (!m || !D) return null;
      const passed = D.overall >= m.frac - 1e-9;
      return {
        icon: null, title: m.name,
        bodyHTML: `<b>${Math.round(m.frac * 100)}% of the journey.</b> ${m.flavor}`,
        sub: `WAYPOINT ${i + 1} OF ${MILESTONES.length} · ${passed ? "PASSED" : "AHEAD"} · NOW ${Math.round(D.overall * 100)}%`,
      };
    }
    if (kind === "log") {
      return {
        icon: null, title: "LOG PROGRESS",
        bodyHTML: `Add one deed to any discipline. <b>${D.totalLogs}</b> carved so far.`,
        sub: "ONE STEP AT A TIME",
        hintHTML: `<kbd>+</kbd> or <kbd>N</kbd> open the log`,
      };
    }
    if (kind === "sound") {
      const on = !!(state && state.sound);
      return {
        icon: null, title: "SOUND",
        bodyHTML: on ? "Bells and chimes are awake for milestones and unlocks." : "Synthesized bells are muted. Nothing plays until you ask.",
        sub: on ? "SOUND ON" : "SOUND OFF · DEFAULT",
        hintHTML: `<kbd>CLICK</kbd> ${on ? "to mute" : "to unmute"}`,
      };
    }
    if (kind === "tale") {
      return {
        icon: "assets/img/relic-scroll.webp", title: "TALE OF VALOR",
        bodyHTML: "Forge a shareable card of this chapter — radar, seal, streak, relics and trophies — and save it as a PNG.",
        sub: "1080 × 1350 · DOWNLOADS INSTANTLY",
        hintHTML: `<kbd>CLICK</kbd> to forge &amp; download`,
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
    const hint = $("#tooltipHint");
    if (hint) hint.innerHTML = tip.hintHTML || "";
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

  /* ── Sound: opt-in synthesized WebAudio ──────────────────────────────── */

  function ensureAudio() {
    if (audio.ctx) return audio.ctx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audio.ctx = new Ctx();
      audio.master = audio.ctx.createGain();
      audio.master.gain.value = state && state.sound ? 1 : 0;
      audio.master.connect(audio.ctx.destination);
    } catch (err) {
      audio.ctx = null;
      audio.master = null;
      return null;
    }
    return audio.ctx;
  }

  function unlockAudio() {
    if (!state || !state.sound) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    if (audio.master) audio.master.gain.setTargetAtTime(1, ctx.currentTime, 0.03);
  }

  function activeAudio() {
    if (!state || !state.sound) return null;
    const ctx = ensureAudio();
    if (!ctx || !audio.master) return null;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function bell(freq, delay, dur, vol) {
    const ctx = activeAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const partials = [
      [1, 1, 1],
      [2.01, 0.34, 0.7],
      [3.02, 0.16, 0.5],
      [4.1, 0.08, 0.36],
    ];
    for (const [ratio, amp, life] of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq * ratio;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * amp), t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * life);
      osc.connect(g);
      g.connect(audio.master);
      osc.start(t0);
      osc.stop(t0 + dur * life + 0.04);
    }
  }

  function thump(delay, vol) {
    const ctx = activeAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(104, t0);
    osc.frequency.exponentialRampToValueAtTime(42, t0 + 0.2);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
    osc.connect(g);
    g.connect(audio.master);
    osc.start(t0);
    osc.stop(t0 + 0.3);
  }

  function chime(notes, spacing, dur, vol) {
    notes.forEach((f, i) => bell(f, i * spacing, dur, vol));
  }

  function tickSound() {
    const ctx = activeAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(660, t0);
    osc.frequency.exponentialRampToValueAtTime(880, t0 + 0.06);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.045, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
    osc.connect(g);
    g.connect(audio.master);
    osc.start(t0);
    osc.stop(t0 + 0.16);
  }

  function setSoundEnabled(on, opts = {}) {
    state.sound = !!on;
    const btn = $("#soundBtn");
    if (btn) {
      btn.classList.toggle("is-on", state.sound);
      btn.setAttribute("aria-pressed", String(state.sound));
      btn.setAttribute("aria-label", state.sound ? "Sound on. Mute sound." : "Sound muted. Turn on sound.");
    }
    if (state.sound) {
      unlockAudio();
      if (opts.confirm !== false && state.sound) chime([523.25, 783.99], 0.09, 0.9, 0.1);
    } else if (audio.ctx && audio.master) {
      audio.master.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.04);
    }
    if (ui.tipKey === "sound") renderTip("sound");
    if (opts.persist !== false) persistNow();
  }

  /* ── Ceremonies: toast, ember burst, wax stamp, bells ────────────────── */

  function showToast(kicker, title, sub) {
    const el = $("#ceremonyToast");
    if (!el) return;
    const k = $("#toastKicker");
    const t = $("#toastTitle");
    const s = $("#toastSub");
    if (k) k.textContent = kicker || "";
    if (t) t.textContent = title || "";
    if (s) s.textContent = sub || "";
    el.classList.remove("is-visible");
    void el.offsetWidth;
    el.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove("is-visible"), 3800);
  }

  function hideToast() {
    window.clearTimeout(toastTimer);
    const el = $("#ceremonyToast");
    if (el) el.classList.remove("is-visible");
  }

  function spawnEmbers(x, y) {
    const layer = journey.layer || $("#journeyLayer");
    if (!layer || REDUCED) return;
    const burst = make("div", "ember-burst");
    burst.style.left = `${x.toFixed(1)}px`;
    burst.style.top = `${y.toFixed(1)}px`;
    burst.appendChild(make("span", "ember-ring"));
    const palette = ["#ffe6a3", "#ffc45a", "#ff9a2e", "#ff7a1c", "#fff3cf"];
    const count = 24;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
      const dist = 34 + Math.random() * 62;
      const p = make("i", "ember-p");
      p.style.setProperty("--dx", `${(Math.cos(a) * dist).toFixed(1)}px`);
      p.style.setProperty("--dy", `${(Math.sin(a) * dist - 14 - Math.random() * 24).toFixed(1)}px`);
      p.style.setProperty("--d", `${Math.round(Math.random() * 170)}ms`);
      p.style.setProperty("--c", palette[i % palette.length]);
      const sz = 0.55 + Math.random() * 0.85;
      p.style.width = `${(7 * sz).toFixed(1)}px`;
      p.style.height = `${(7 * sz).toFixed(1)}px`;
      burst.appendChild(p);
    }
    layer.appendChild(burst);
    window.setTimeout(() => burst.remove(), 1600);
  }

  function runMilestoneCeremony(idx) {
    const m = MILESTONES[idx];
    if (!m) return;
    const pct = Math.round(m.frac * 100);
    const ms = journey.milestones ? journey.milestones[idx] : null;
    if (ms && ms.el) retrigger(ms.el, "ceremony", 1300);
    if (journey.pathEl && journey.pathLen) {
      const pt = journey.pathEl.getPointAtLength(m.frac * journey.pathLen);
      spawnEmbers(pt.x, pt.y - 20);
    }
    const seal = $("#waxSeal");
    if (seal) retrigger(seal, "stamp", 950);
    showToast(`WAYPOINT PASSED · ${pct}%`, m.name, m.flavor);
    if (state.sound) {
      thump(0, 0.22);
      chime([523.25, 659.25, 783.99, 1046.5], 0.115, 1.7, 0.11);
    }
  }

  function runCeremonies(hints) {
    if (!hints) return;
    const ms = hints.justMilestones || [];
    if (ms.length) {
      ms.forEach((idx, i) => {
        if (i === 0) runMilestoneCeremony(idx);
        else {
          const m = MILESTONES[idx];
          const node = journey.milestones && journey.milestones[idx];
          if (node) retrigger(node.el, "ceremony", 1300);
          if (m) showToast(`${Math.round(m.frac * 100)}% · WAYPOINT`, m.name, m.flavor);
        }
      });
      return;
    }
    if (!state.sound) return;
    const newly = hints.newlyUnlocked || [];
    const relics = hints.justRelics || [];
    const gems = hints.justGems || [];
    if (newly.length) chime([659.25, 987.77], 0.11, 1.5, 0.1);
    if (relics.length) chime([440, 659.25, 880], 0.1, 1.4, 0.09);
    if (gems.length) chime([880, 1174.66, 1567.98], 0.07, 1.1, 0.075);
    if (hints.justLogged && !newly.length && !relics.length && !gems.length) tickSound();
  }

  /* ── Living light: time of day ───────────────────────────────────────── */

  const LIGHT_KEYS = [
    { h: 0,  bright: 0.84, sat: 0.92, glowA: 0.36, glowB: 0.10, shade: 0.66, vig: 1.16, candle: 1.26, size: 1.14, rate: 1.15, halo: 1.14 },
    { h: 5,  bright: 0.86, sat: 0.94, glowA: 0.36, glowB: 0.12, shade: 0.64, vig: 1.14, candle: 1.2,  size: 1.1,  rate: 1.12, halo: 1.1 },
    { h: 7,  bright: 0.98, sat: 1.06, glowA: 0.26, glowB: 0.20, shade: 0.52, vig: 0.96, candle: 0.82, size: 0.94, rate: 0.95, halo: 0.88 },
    { h: 12, bright: 1.06, sat: 1.06, glowA: 0.16, glowB: 0.22, shade: 0.42, vig: 0.82, candle: 0.55, size: 0.85, rate: 0.86, halo: 0.7 },
    { h: 16, bright: 1.04, sat: 1.08, glowA: 0.18, glowB: 0.20, shade: 0.46, vig: 0.88, candle: 0.62, size: 0.88, rate: 0.9,  halo: 0.78 },
    { h: 19, bright: 0.94, sat: 1.12, glowA: 0.32, glowB: 0.22, shade: 0.58, vig: 1.04, candle: 1.0,  size: 1.02, rate: 1.06, halo: 1.0 },
    { h: 22, bright: 0.85, sat: 0.94, glowA: 0.36, glowB: 0.11, shade: 0.66, vig: 1.16, candle: 1.26, size: 1.13, rate: 1.15, halo: 1.14 },
    { h: 24, bright: 0.84, sat: 0.92, glowA: 0.36, glowB: 0.10, shade: 0.66, vig: 1.16, candle: 1.26, size: 1.14, rate: 1.15, halo: 1.14 },
  ];

  function daypartFor(hour) {
    if (hour >= 5 && hour < 8) return "dawn";
    if (hour >= 8 && hour < 12) return "morning";
    if (hour >= 12 && hour < 17) return "afternoon";
    if (hour >= 17 && hour < 20) return "dusk";
    return "night";
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function updateLivingLight(now = new Date()) {
    const app = $("#app");
    if (!app) return;
    const hour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    let a = LIGHT_KEYS[0], b = LIGHT_KEYS[LIGHT_KEYS.length - 1];
    for (let i = 0; i < LIGHT_KEYS.length - 1; i++) {
      if (hour >= LIGHT_KEYS[i].h && hour <= LIGHT_KEYS[i + 1].h) { a = LIGHT_KEYS[i]; b = LIGHT_KEYS[i + 1]; break; }
    }
    const span = Math.max(0.001, b.h - a.h);
    const t = Math.max(0, Math.min(1, (hour - a.h) / span));
    const val = (k) => lerp(a[k], b[k], t);
    const st = app.style;
    st.setProperty("--pano-bright", val("bright").toFixed(3));
    st.setProperty("--pano-sat", val("sat").toFixed(3));
    st.setProperty("--glow-a", val("glowA").toFixed(3));
    st.setProperty("--glow-b", val("glowB").toFixed(3));
    st.setProperty("--light-shade", val("shade").toFixed(3));
    st.setProperty("--vig", val("vig").toFixed(3));
    st.setProperty("--candle-a", val("candle").toFixed(3));
    st.setProperty("--candle-size", val("size").toFixed(3));
    st.setProperty("--flicker-rate", val("rate").toFixed(3));
    st.setProperty("--halo-a", val("halo").toFixed(3));
    app.dataset.daypart = daypartFor(hour);
  }

  /* ── Dawn scroll (midnight rollover) ─────────────────────────────────── */

  function showDawnScroll() {
    const el = $("#dawnScroll");
    if (!el) return;
    el.classList.remove("is-visible");
    void el.offsetWidth;
    el.classList.add("is-visible");
    window.clearTimeout(dawnTimer);
    dawnTimer = window.setTimeout(() => el.classList.remove("is-visible"), 5200);
    if (state.sound) chime([392, 523.25], 0.16, 1.6, 0.08);
  }

  function applyDayRollover() {
    currentDay = todayKey();
    D = derive();
    const newly = computeAchievementUnlocks();
    persistNow();
    renderAll({ newlyUnlocked: newly, rolledOver: true });
    showDawnScroll();
    updateLivingLight();
    announce("A new day dawns. Yesterday’s deeds are sealed; today begins anew.");
  }

  /* ── Tale of Valor share card (canvas → PNG) ─────────────────────────── */

  const imgCache = new Map();
  function loadImg(src) {
    if (imgCache.has(src)) return imgCache.get(src);
    const p = new Promise((resolve) => {
      const im = new Image();
      im.onload = () => {
        if (im.decode) im.decode().then(() => resolve(im)).catch(() => resolve(im));
        else resolve(im);
      };
      im.onerror = () => resolve(null);
      im.src = src;
    });
    imgCache.set(src, p);
    return p;
  }

  function rrect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function setFont(ctx, weight, size, family, italic) {
    ctx.font = `${italic ? "italic " : ""}${weight} ${size}px ${family}`;
  }

  function spacedWidth(ctx, text, spacing) {
    const chars = Array.from(text);
    let w = 0;
    for (const ch of chars) w += ctx.measureText(ch).width + spacing;
    return w - spacing;
  }

  function drawSpaced(ctx, text, x, y, spacing, align = "left") {
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
    const prevAlign = ctx.textAlign;
    ctx.textAlign = "left";
    chars.forEach((ch, i) => {
      ctx.fillText(ch, cx, y);
      cx += widths[i] + spacing;
    });
    ctx.textAlign = prevAlign;
    return total;
  }

  function goldGrad(ctx, yTop, yBot) {
    const g = ctx.createLinearGradient(0, yTop, 0, yBot);
    g.addColorStop(0, "#fff8dc");
    g.addColorStop(0.34, "#ffdd8c");
    g.addColorStop(0.64, "#e5a646");
    g.addColorStop(0.86, "#b4732b");
    g.addColorStop(1, "#f3c873");
    return g;
  }

  function drawCover(ctx, img, x, y, w, h) {
    const scale = Math.max(w / img.width, h / img.height);
    const sw = w / scale, sh = h / scale;
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  }

  function drawContain(ctx, img, cx, cy, maxW, maxH) {
    const scale = Math.min(maxW / img.width, maxH / img.height);
    const dw = img.width * scale, dh = img.height * scale;
    ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
  }

  function octagonPath(ctx, cx, cy, r) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const x = cx + r * Math.sin(a), y = cy - r * Math.cos(a);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawWaxSeal(ctx, cx, cy, r, count) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.65)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    const g = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.36, r * 0.1, cx, cy, r);
    g.addColorStop(0, "#ef6c5c");
    g.addColorStop(0.3, "#cb3b3d");
    g.addColorStop(0.62, "#9c1f28");
    g.addColorStop(0.86, "#6b1019");
    g.addColorStop(1, "#400810");
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const wob = 1 + Math.sin(i * 2.4) * 0.03 + Math.cos(i * 1.3) * 0.02;
      const x = cx + Math.cos(a) * r * wob, y = cy + Math.sin(a) * r * wob;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = "rgba(255, 208, 170, .45)";
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([r * 0.09, r * 0.09]);
    ctx.strokeStyle = "rgba(255, 196, 160, .32)";
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    if (typeof count === "number") {
      ctx.save();
      setFont(ctx, 800, r * 0.8, '"Cinzel", Georgia, serif');
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = goldGrad(ctx, cy - r * 0.42, cy + r * 0.42);
      ctx.shadowColor = "rgba(50, 4, 8, .95)";
      ctx.shadowBlur = 2;
      ctx.shadowOffsetY = 1.5;
      ctx.fillText(String(count), cx, cy + r * 0.04);
      ctx.restore();
    }
  }

  function drawFlame(ctx, cx, cy, s) {
    ctx.save();
    ctx.shadowColor = "rgba(255, 148, 40, .75)";
    ctx.shadowBlur = 22 * s;
    const g = ctx.createRadialGradient(cx - 5 * s, cy + 2 * s, 2 * s, cx, cy + 2 * s, 28 * s);
    g.addColorStop(0, "#fff7d8");
    g.addColorStop(0.34, "#ffd36a");
    g.addColorStop(0.68, "#ff9a2e");
    g.addColorStop(1, "#c25512");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx + 1 * s, cy - 31 * s);
    ctx.bezierCurveTo(cx + 8 * s, cy - 17 * s, cx + 23 * s, cy - 8 * s, cx + 18 * s, cy + 11 * s);
    ctx.bezierCurveTo(cx + 14 * s, cy + 25 * s, cx - 14 * s, cy + 25 * s, cx - 18 * s, cy + 11 * s);
    ctx.bezierCurveTo(cx - 22 * s, cy - 3 * s, cx - 7 * s, cy - 9 * s, cx + 1 * s, cy - 31 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    const ig = ctx.createRadialGradient(cx - 2 * s, cy + 8 * s, 1 * s, cx, cy + 9 * s, 13 * s);
    ig.addColorStop(0, "#fffbea");
    ig.addColorStop(0.6, "rgba(255, 226, 150, .85)");
    ig.addColorStop(1, "rgba(255, 190, 90, 0)");
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8 * s);
    ctx.bezierCurveTo(cx + 5 * s, cy + 1 * s, cx + 11 * s, cy + 5 * s, cx + 8 * s, cy + 14 * s);
    ctx.bezierCurveTo(cx + 5 * s, cy + 20 * s, cx - 5 * s, cy + 20 * s, cx - 8 * s, cy + 14 * s);
    ctx.bezierCurveTo(cx - 11 * s, cy + 5 * s, cx - 4 * s, cy + 1 * s, cx, cy - 8 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawGem(ctx, cx, cy, s) {
    ctx.save();
    ctx.shadowColor = "rgba(255, 170, 60, .55)";
    ctx.shadowBlur = 18;
    const g = ctx.createLinearGradient(cx - 20 * s, cy - 26 * s, cx + 18 * s, cy + 26 * s);
    g.addColorStop(0, "#fffbea");
    g.addColorStop(0.3, "#ffe199");
    g.addColorStop(0.64, "#ffb547");
    g.addColorStop(1, "#b85d14");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 28 * s);
    ctx.lineTo(cx + 21 * s, cy - 6 * s);
    ctx.lineTo(cx, cy + 29 * s);
    ctx.lineTo(cx - 21 * s, cy - 6 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = "#fff3cf";
    ctx.lineWidth = 1.8 * s;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.strokeStyle = "rgba(92, 46, 8, .7)";
    ctx.lineWidth = 1.2 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 21 * s, cy - 6 * s);
    ctx.lineTo(cx + 21 * s, cy - 6 * s);
    ctx.moveTo(cx, cy - 28 * s);
    ctx.lineTo(cx - 7 * s, cy - 6 * s);
    ctx.lineTo(cx, cy + 29 * s);
    ctx.lineTo(cx + 7 * s, cy - 6 * s);
    ctx.lineTo(cx, cy - 28 * s);
    ctx.stroke();
    ctx.restore();
  }

  async function buildTaleCanvas() {
    const W = 1080, H = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    const now = new Date();

    try {
      await Promise.all([
        document.fonts.load('700 70px "Cinzel Decorative"'),
        document.fonts.load('700 24px "Cinzel"'),
        document.fonts.load('600 16px "Cinzel"'),
        document.fonts.load('italic 600 26px "Cormorant Garamond"'),
      ]);
    } catch (err) { /* fall back to system fonts */ }

    const srcs = [
      "assets/img/walnut.webp", "assets/img/panorama.webp", "assets/img/filigree-corner.webp", "assets/img/parchment.webp",
      ...CATEGORY_META.map((m) => m.icon),
      ...RELICS.map((r) => r.icon),
      ...ACHIEVEMENTS.map((a) => a.icon),
    ];
    const loaded = await Promise.all([...new Set(srcs)].map(loadImg));
    const imgs = {};
    [...new Set(srcs)].forEach((s, i) => { imgs[s] = loaded[i]; });

    const CENTER = 540;

    /* Background */
    ctx.fillStyle = "#0b0604";
    ctx.fillRect(0, 0, W, H);
    if (imgs["assets/img/walnut.webp"]) {
      ctx.save(); ctx.globalAlpha = 0.9; drawCover(ctx, imgs["assets/img/walnut.webp"], 0, 0, W, H); ctx.restore();
    }
    let bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "rgba(22, 12, 6, .84)");
    bg.addColorStop(0.42, "rgba(12, 7, 4, .9)");
    bg.addColorStop(1, "rgba(6, 3, 2, .96)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    if (imgs["assets/img/panorama.webp"]) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 1010, W, 340); ctx.clip();
      ctx.globalAlpha = 0.24;
      drawCover(ctx, imgs["assets/img/panorama.webp"], 0, 1000, W, 390);
      ctx.restore();
      const fg = ctx.createLinearGradient(0, 1000, 0, H);
      fg.addColorStop(0, "rgba(8, 4, 2, 0)");
      fg.addColorStop(0.35, "rgba(8, 4, 2, .58)");
      fg.addColorStop(1, "rgba(5, 2, 1, .95)");
      ctx.fillStyle = fg;
      ctx.fillRect(0, 1000, W, H - 1000);
    }

    let glow = ctx.createRadialGradient(CENTER, 612, 30, CENTER, 612, 440);
    glow.addColorStop(0, "rgba(255, 152, 48, .22)");
    glow.addColorStop(0.52, "rgba(200, 92, 24, .09)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 140, W, 900);

    glow = ctx.createRadialGradient(120, 130, 10, 120, 130, 360);
    glow.addColorStop(0, "rgba(255, 170, 80, .14)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 520, 520);

    /* Frame */
    ctx.save();
    const frameGrad = ctx.createLinearGradient(0, 0, W, H);
    frameGrad.addColorStop(0, "#ffe9b0");
    frameGrad.addColorStop(0.24, "#b98542");
    frameGrad.addColorStop(0.5, "#e2b56d");
    frameGrad.addColorStop(0.76, "#7f5527");
    frameGrad.addColorStop(1, "#f1c980");
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = 3;
    rrect(ctx, 28, 28, W - 56, H - 56, 20);
    ctx.stroke();
    ctx.strokeStyle = "rgba(233, 189, 104, .42)";
    ctx.lineWidth = 1.2;
    rrect(ctx, 41, 41, W - 82, H - 82, 13);
    ctx.stroke();
    ctx.restore();

    const fil = imgs["assets/img/filigree-corner.webp"];
    if (fil) {
      const fs = 176, m = -8;
      const corner = (x, y, sx, sy) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(sx, sy);
        ctx.globalAlpha = 0.92;
        ctx.drawImage(fil, 0, 0, fs, fs);
        ctx.restore();
      };
      corner(m, m, 1, 1);
      corner(W - m, m, -1, 1);
      corner(m, H - m, 1, -1);
      corner(W - m, H - m, -1, -1);
    }

    /* Header */
    ctx.save();
    ctx.textBaseline = "alphabetic";
    setFont(ctx, 600, 19, '"Cinzel", Georgia, serif');
    ctx.fillStyle = "#cfa55f";
    drawSpaced(ctx, "✦  THE JOURNEY  ✦", CENTER, 98, 6, "center");

    const titleGrad = goldGrad(ctx, 112, 190);
    setFont(ctx, 700, 70, '"Cinzel Decorative", "Cinzel", Georgia, serif');
    let titleSize = 70;
    while (spacedWidth(ctx, "TALE OF VALOR", 4) > 880 && titleSize > 44) {
      titleSize -= 2;
      setFont(ctx, 700, titleSize, '"Cinzel Decorative", "Cinzel", Georgia, serif');
    }
    ctx.shadowColor = "rgba(0, 0, 0, .75)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = titleGrad;
    drawSpaced(ctx, "TALE OF VALOR", CENTER, 176, 4, "center");
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    const chapter = chapterFor(D.overall);
    setFont(ctx, 600, 19.5, '"Cinzel", Georgia, serif');
    ctx.fillStyle = "#e4c180";
    drawSpaced(ctx, `CHAPTER ${chapter.numeral}  ·  ${chapter.name}`, CENTER, 224, 3.2, "center");

    setFont(ctx, 600, 13.5, '"Cinzel", Georgia, serif');
    ctx.fillStyle = "#a98458";
    drawSpaced(ctx, `${Math.round(D.overall * 100)}% OF THE JOURNEY`, CENTER, 256, 4.6, "center");

    const lineGrad = (x1, x2) => {
      const lg = ctx.createLinearGradient(x1, 0, x2, 0);
      lg.addColorStop(0, "rgba(233, 189, 104, 0)");
      lg.addColorStop(0.5, "rgba(233, 189, 104, .8)");
      lg.addColorStop(1, "rgba(233, 189, 104, 0)");
      return lg;
    };
    ctx.fillStyle = lineGrad(360, 527);
    ctx.fillRect(360, 280, 167, 1.4);
    ctx.fillStyle = lineGrad(553, 720);
    ctx.fillRect(553, 280, 167, 1.4);
    ctx.save();
    ctx.translate(CENTER, 280.7); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#f4d48d";
    ctx.fillRect(-5, -5, 10, 10);
    ctx.strokeStyle = "#5a3a19"; ctx.lineWidth = 1.4;
    ctx.strokeRect(-5, -5, 10, 10);
    ctx.restore();

    /* Radar */
    const RC = { x: CENTER, y: 606, r: 172, rIcon: 204, rLabel: 256 };
    const disc = ctx.createRadialGradient(RC.x, RC.y - 24, 12, RC.x, RC.y, RC.r + 34);
    disc.addColorStop(0, "#3c2515");
    disc.addColorStop(0.68, "#1a0f08");
    disc.addColorStop(1, "#0a0604");
    ctx.fillStyle = disc;
    ctx.beginPath(); ctx.arc(RC.x, RC.y, RC.r + 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(240, 200, 120, .22)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    [1, 0.76, 0.52, 0.28].forEach((rr, idx) => {
      octagonPath(ctx, RC.x, RC.y, RC.r * rr);
      ctx.strokeStyle = idx === 0 ? "rgba(240, 200, 120, .62)" : "rgba(240, 200, 120, .26)";
      ctx.lineWidth = idx === 0 ? 2.2 : 1.4;
      ctx.stroke();
    });

    const ptAt = (radius, i) => {
      const a = (i * Math.PI) / 4;
      return [RC.x + radius * Math.sin(a), RC.y - radius * Math.cos(a)];
    };
    for (let i = 0; i < 8; i++) {
      const [x, y] = ptAt(RC.r, i);
      ctx.strokeStyle = "rgba(240, 200, 120, .28)";
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(RC.x, RC.y); ctx.lineTo(x, y); ctx.stroke();
      const [tx1, ty1] = ptAt(RC.r + 4, i);
      const [tx2, ty2] = ptAt(RC.r + 13, i);
      ctx.strokeStyle = "rgba(240, 200, 120, .5)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(tx1, ty1); ctx.lineTo(tx2, ty2); ctx.stroke();
    }

    const RUNES = ["ᚠ", "ᚢ", "ᚦ", "ᚨ", "ᚱ", "ᚲ", "ᚷ", "ᚹ"];
    ctx.save();
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    RUNES.forEach((glyph, i) => {
      const a = ((i * 45 + 22.5) * Math.PI) / 180;
      const rr = RC.r * 0.74;
      ctx.fillStyle = "rgba(240, 200, 120, .38)";
      ctx.fillText(glyph, RC.x + rr * Math.sin(a), RC.y - rr * Math.cos(a));
    });
    ctx.restore();

    const rIn = RC.r * (34 / 140);
    const rMax = RC.r * (124 / 140);
    const dataPts = RADAR_ORDER.map((id, i) => {
      const c = D.cats[id];
      const ratio = c ? Math.max(0, Math.min(1, c.value / c.targetValue)) : 0;
      return ptAt(rIn + (rMax - rIn) * ratio, i);
    });
    const tracePoly = (pts) => {
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.closePath();
    };
    ctx.save();
    const polyFill = ctx.createRadialGradient(RC.x, RC.y, 10, RC.x, RC.y, rMax);
    polyFill.addColorStop(0, "rgba(255, 231, 166, .92)");
    polyFill.addColorStop(0.55, "rgba(255, 170, 60, .68)");
    polyFill.addColorStop(1, "rgba(255, 124, 28, .5)");
    ctx.shadowColor = "rgba(255, 158, 46, .9)";
    ctx.shadowBlur = 26;
    ctx.fillStyle = polyFill;
    tracePoly(dataPts);
    ctx.fill();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = "#ffc463";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(255, 170, 60, .9)";
    ctx.shadowBlur = 12;
    tracePoly(dataPts);
    ctx.stroke();
    ctx.restore();
    dataPts.forEach((p, i) => {
      ctx.save();
      ctx.shadowColor = "rgba(255, 190, 90, .9)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = RADAR_RUNE_COLORS[i];
      ctx.strokeStyle = "#3a1e0c";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p[0], p[1], 7.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "rgba(255, 255, 255, .62)";
      ctx.beginPath(); ctx.arc(p[0] - 2.2, p[1] - 2.2, 2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "#ffd583";
    ctx.strokeStyle = "#5c3312";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(RC.x, RC.y, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    RADAR_ORDER.forEach((id, i) => {
      const meta = CAT_BY_ID[id];
      const active = D.activeIds.has(id);
      const [bx, by] = ptAt(RC.rIcon, i);
      const [lx, ly] = ptAt(RC.rLabel, i);
      /* badge */
      ctx.save();
      if (active) { ctx.shadowColor = meta.color; ctx.shadowBlur = 16; }
      const bg = ctx.createRadialGradient(bx - 8, by - 9, 2, bx, by, 27);
      bg.addColorStop(0, "#4a2f19"); bg.addColorStop(0.6, "#22130a"); bg.addColorStop(1, "#0c0604");
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bx, by, 25, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = active ? meta.color : "rgba(233, 189, 104, .58)";
      ctx.lineWidth = active ? 2.6 : 1.6;
      ctx.beginPath(); ctx.arc(bx, by, 25, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      const icon = imgs[meta.icon];
      if (icon) {
        ctx.save();
        ctx.beginPath(); ctx.arc(bx, by, 22, 0, Math.PI * 2); ctx.clip();
        drawContain(ctx, icon, bx, by, 42, 42);
        ctx.restore();
      } else {
        ctx.fillStyle = meta.color;
        ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill();
      }
      /* label */
      ctx.save();
      setFont(ctx, 700, 10.5, '"Cinzel", Georgia, serif');
      ctx.fillStyle = active ? "#f6d998" : "#a98d68";
      ctx.textBaseline = "middle";
      drawSpaced(ctx, meta.name, lx, ly, 2.2, "center");
      ctx.restore();
    });

    /* Stat panels */
    const PY = 896, PH = 120, PW = 296, PX = [80, 392, 704];
    const drawPanel = (x, label, value, iconFn, valueSize = 44) => {
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, .6)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 7;
      const pg = ctx.createLinearGradient(0, PY, 0, PY + PH);
      pg.addColorStop(0, "rgba(46, 27, 14, .9)");
      pg.addColorStop(0.55, "rgba(22, 13, 8, .93)");
      pg.addColorStop(1, "rgba(10, 6, 4, .96)");
      ctx.fillStyle = pg;
      rrect(ctx, x, PY, PW, PH, 15);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = "rgba(233, 189, 104, .5)";
      ctx.lineWidth = 1.6;
      rrect(ctx, x, PY, PW, PH, 15);
      ctx.stroke();
      ctx.strokeStyle = "rgba(233, 189, 104, .18)";
      ctx.lineWidth = 1;
      rrect(ctx, x + 6, PY + 6, PW - 12, PH - 12, 10);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      setFont(ctx, 600, 12, '"Cinzel", Georgia, serif');
      ctx.fillStyle = "#c9a15e";
      drawSpaced(ctx, label, x + 22, PY + 37, 2.5, "left");
      setFont(ctx, 700, valueSize, '"Cinzel Decorative", "Cinzel", Georgia, serif');
      ctx.fillStyle = goldGrad(ctx, PY + 54, PY + 102);
      ctx.shadowColor = "rgba(0,0,0,.6)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;
      ctx.fillText(value, x + 21, PY + 94);
      ctx.restore();

      const icx = x + PW - 54, icy = PY + PH / 2 + 2;
      iconFn(icx, icy);
    };

    const relicCount = RELICS.filter((r) => D.totalLogs >= r.req).length;
    const trophyCount = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;
    drawPanel(PX[0], "SEALED DEEDS", String(D.totalLogs), (x, y) => {
      drawWaxSeal(ctx, x, y, 32, null);
      ctx.save();
      setFont(ctx, 800, 13, '"Cinzel", Georgia, serif');
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffe2a2";
      ctx.shadowColor = "rgba(50, 4, 8, .95)"; ctx.shadowBlur = 2; ctx.shadowOffsetY = 1.2;
      ctx.fillText("✦", x, y + 0.5);
      ctx.restore();
    });
    drawPanel(PX[1], "DAY STREAK", `${D.streak} ${D.streak === 1 ? "DAY" : "DAYS"}`, (x, y) => drawFlame(ctx, x, y, 1.0), 39);
    drawPanel(PX[2], "RELICS RECOVERED", `${relicCount} / ${RELICS.length}`, (x, y) => drawGem(ctx, x, y, 1.0), 42);

    /* Relic & trophy rows */
    const rowY = 1090, slot = 66, gap = 10;
    const relicStart = 82, relicTotal = 6 * slot + 5 * gap;
    const trophyStart = W - 82 - (5 * slot + 4 * gap), trophyTotal = 5 * slot + 4 * gap;
    const drawRowLabel = (label, countTxt, cx) => {
      ctx.save();
      setFont(ctx, 600, 12.5, '"Cinzel", Georgia, serif');
      ctx.fillStyle = "#c9a15e";
      const main = `${label} · `;
      const w1 = spacedWidth(ctx, main, 2.6);
      const w2 = spacedWidth(ctx, countTxt, 2.6);
      const startX = cx - (w1 + w2) / 2;
      drawSpaced(ctx, main, startX, 1068, 2.6, "left");
      ctx.fillStyle = "#9a7b52";
      drawSpaced(ctx, countTxt, startX + w1, 1068, 2.6, "left");
      ctx.restore();
    };
    const slotRow = (items, unlockedFn, startX) => {
      items.forEach((it, i) => {
        const x = startX + i * (slot + gap), y = rowY;
        const unlocked = unlockedFn(i);
        ctx.save();
        const sg = ctx.createLinearGradient(0, y, 0, y + slot);
        sg.addColorStop(0, unlocked ? "rgba(48, 28, 14, .9)" : "rgba(24, 15, 10, .85)");
        sg.addColorStop(1, unlocked ? "rgba(15, 9, 5, .95)" : "rgba(9, 6, 4, .92)");
        ctx.fillStyle = sg;
        rrect(ctx, x, y, slot, slot, 12);
        ctx.fill();
        ctx.strokeStyle = unlocked ? "rgba(240, 200, 120, .65)" : "rgba(160, 128, 86, .24)";
        ctx.lineWidth = unlocked ? 1.8 : 1.2;
        rrect(ctx, x, y, slot, slot, 12);
        ctx.stroke();
        ctx.restore();
        const img = imgs[it.icon];
        if (img) {
          ctx.save();
          ctx.globalAlpha = unlocked ? 1 : 0.22;
          if (unlocked) { ctx.shadowColor = "rgba(255, 170, 60, .5)"; ctx.shadowBlur = 12; }
          drawContain(ctx, img, x + slot / 2, y + slot / 2, 48, 48);
          ctx.restore();
        }
      });
    };
    drawRowLabel("RELICS", `${relicCount} / ${RELICS.length}`, relicStart + relicTotal / 2);
    slotRow(RELICS, (i) => D.totalLogs >= RELICS[i].req, relicStart);
    drawRowLabel("TROPHIES", `${trophyCount} / ${ACHIEVEMENTS.length}`, trophyStart + trophyTotal / 2);
    slotRow(ACHIEVEMENTS, (i) => !!state.achievements[ACHIEVEMENTS[i].id], trophyStart);

    /* Footer */
    ctx.save();
    ctx.fillStyle = lineGrad(170, 527);
    ctx.fillRect(170, 1192, 357, 1.3);
    ctx.fillStyle = lineGrad(553, 910);
    ctx.fillRect(553, 1192, 357, 1.3);
    ctx.translate(CENTER, 1192.6); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#f4d48d"; ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();

    ctx.save();
    setFont(ctx, 600, 25, '"Cormorant Garamond", Georgia, serif', true);
    ctx.fillStyle = "#ecd6a9";
    ctx.textAlign = "center";
    ctx.fillText("“The gate is not the goal — the man who walks toward it is.”", CENTER, 1234);
    ctx.restore();

    const monthNames = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
    const dateStr = `${monthNames[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
    ctx.save();
    setFont(ctx, 600, 11.5, '"Cinzel", Georgia, serif');
    ctx.fillStyle = "#a98458";
    drawSpaced(ctx, `VALOR  ·  THE JOURNEY  ·  ${dateStr}`, CENTER, 1272, 3.8, "center");
    ctx.restore();

    return canvas;
  }

  async function downloadTale() {
    if (shareBusy) return;
    shareBusy = true;
    const btn = $("#taleBtn");
    if (btn) { btn.classList.add("is-forging"); btn.disabled = true; }
    try {
      const canvas = await buildTaleCanvas();
      const filename = `valor-tale-${dateKey(new Date())}.png`;
      const blob = await new Promise((resolve, reject) => {
        if (canvas.toBlob) {
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Empty image"))), "image/png");
        } else {
          try {
            const data = canvas.toDataURL("image/png").split(",")[1];
            const bin = atob(data);
            const arr = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
            resolve(new Blob([arr], { type: "image/png" }));
          } catch (err) { reject(err); }
        }
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      if (btn) retrigger(btn, "is-done", 700);
      showToast("TALE OF VALOR", "SEALED & SAVED", filename);
      announce(`Tale of Valor saved as ${filename}.`);
      if (state.sound) chime([587.33, 880], 0.09, 1.1, 0.08);
    } catch (err) {
      showToast("TALE OF VALOR", "THE INK RAN DRY", "The card could not be drawn.");
      announce("The Tale of Valor card could not be generated.");
    } finally {
      shareBusy = false;
      if (btn) { btn.classList.remove("is-forging"); btn.disabled = false; }
    }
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
    runCeremonies(hints);
    updateSoundButton();
  }

  function updateSoundButton() {
    const btn = $("#soundBtn");
    if (!btn) return;
    const on = !!(state && state.sound);
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "Sound on. Mute sound." : "Sound muted. Turn on sound.");
  }

  /* ── Keyboard helpers ────────────────────────────────────────────────── */

  function isTypingTarget(t) {
    if (!t || !t.tagName) return false;
    const tag = t.tagName.toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || t.isContentEditable === true;
  }

  function plaqueNeighbor(id, key) {
    const li = LEFT_PLAQUES.indexOf(id);
    if (li >= 0) {
      if (key === "ArrowUp") return LEFT_PLAQUES[Math.max(0, li - 1)];
      if (key === "ArrowDown") return LEFT_PLAQUES[Math.min(LEFT_PLAQUES.length - 1, li + 1)];
      if (key === "ArrowRight") return RIGHT_PLAQUES[Math.floor(li / 2)][li % 2];
      return id;
    }
    const r = RIGHT_PLAQUES.findIndex((row) => row.includes(id));
    if (r < 0) return id;
    const c = RIGHT_PLAQUES[r].indexOf(id);
    if (key === "ArrowUp") return r > 0 ? RIGHT_PLAQUES[r - 1][c] : id;
    if (key === "ArrowDown") return r < RIGHT_PLAQUES.length - 1 ? RIGHT_PLAQUES[r + 1][c] : id;
    if (key === "ArrowRight") return c < RIGHT_PLAQUES[r].length - 1 ? RIGHT_PLAQUES[r][c + 1] : id;
    if (key === "ArrowLeft") return c > 0 ? RIGHT_PLAQUES[r][c - 1] : LEFT_PLAQUES[r * 2 + c];
    return id;
  }

  function handleKeydown(e, logBtn) {
    if (e.defaultPrevented) return;
    if (e.key === "Escape") {
      if (ui.popoverOpen) {
        setPopover(false);
        if (logBtn) logBtn.focus({ preventScroll: true });
      }
      hideTip();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target;
    if (isTypingTarget(target)) return;

    const isPlus = e.key === "+" || e.code === "NumpadAdd";
    const isN = (e.key === "n" || e.key === "N") && !e.metaKey && !e.ctrlKey;
    if (isPlus || isN) {
      if (e.repeat) return;
      e.preventDefault();
      unlockAudio();
      setPopover(!ui.popoverOpen);
      return;
    }
    if (ui.popoverOpen) return;

    if (!e.repeat && /^[1-8]$/.test(e.key)) {
      const meta = CATEGORY_META[Number(e.key) - 1];
      if (meta) {
        e.preventDefault();
        unlockAudio();
        toggleActive(meta.id);
      }
      return;
    }
    if (/^Arrow(Up|Down|Left|Right)$/.test(e.key)) {
      const plaque = target && target.closest && target.closest(".plaque");
      if (!plaque) return;
      const id = plaque.getAttribute("data-cat");
      const next = plaqueNeighbor(id, e.key);
      if (next && next !== id && els[next] && els[next].toggle) {
        e.preventDefault();
        els[next].toggle.focus({ preventScroll: true });
      }
    }
  }

  /* ── Wiring ──────────────────────────────────────────────────────────── */

  function bindEvents() {
    const logBtn = $("#logBtn");
    if (logBtn) logBtn.addEventListener("click", () => setPopover(!ui.popoverOpen));

    const soundBtn = $("#soundBtn");
    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        const next = !(state && state.sound);
        unlockAudio();
        setSoundEnabled(next);
        announce(next ? "Sound on." : "Sound muted.");
      });
    }
    const taleBtn = $("#taleBtn");
    if (taleBtn) {
      taleBtn.addEventListener("click", () => {
        if (state.sound) unlockAudio();
        downloadTale();
      });
    }

    /* Resume audio on the first gesture after a reload with sound enabled. */
    const wakeAudio = () => { unlockAudio(); };
    document.addEventListener("pointerdown", wakeAudio, { passive: true });
    document.addEventListener("keydown", wakeAudio);

    document.addEventListener("pointerdown", (e) => {
      if (!ui.popoverOpen) return;
      if (e.target.closest && (e.target.closest("#logPopover") || e.target.closest("#logBtn"))) return;
      setPopover(false);
    });

    document.addEventListener("keydown", (e) => handleKeydown(e, logBtn));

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

    if (lightTimer) window.clearInterval(lightTimer);
    lightTimer = window.setInterval(() => {
      updateLivingLight();
      if (todayKey() !== currentDay) applyDayRollover();
    }, 30000);
    updateLivingLight();

    window.addEventListener("pagehide", persistNow);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") persistNow();
      else {
        updateLivingLight();
        unlockAudio();
        if (todayKey() !== currentDay) applyDayRollover();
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
    updateLivingLight();
    bindEvents();
    renderAll({ initial: true });

    if (!storageOK) {
      console.warn("Valor: localStorage is unavailable; progress will not persist after closing this tab.");
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
