"use strict";

const THEME_TOKENS = {
  cinemaNoir: {
    name: "CINEMA NOIR TOKENS",
    tokens: [
      { role: "Pitch Canvas", hex: "#060506" },
      { role: "Champagne Gold", hex: "#F2D27A" },
      { role: "Cinema Crimson", hex: "#D9292E" },
      { role: "Ivory Ink", hex: "#F4F2EE" },
    ],
  },
  obsidian: {
    name: "OBSIDIAN TOKENS",
    tokens: [
      { role: "Matte Canvas", hex: "#0B0B0D" },
      { role: "Surface", hex: "#19191D" },
      { role: "Ivory Ink", hex: "#ECEAE4" },
      { role: "Muted Accent", hex: "#B84246" },
    ],
  },
  editorial: {
    name: "EDITORIAL TOKENS",
    tokens: [
      { role: "Warm Paper", hex: "#F3F1EC" },
      { role: "Gallery Alt", hex: "#EAE7E0" },
      { role: "Charcoal Ink", hex: "#181716" },
      { role: "Muted Accent", hex: "#A63439" },
    ],
  },
  crimsonZine: {
    name: "CRIMSON ZINE TOKENS",
    tokens: [
      { role: "Vintage Wine", hex: "#6B1820" },
      { role: "Deep Tone", hex: "#4B0F15" },
      { role: "Cutout Cream", hex: "#F3EDE0" },
      { role: "Partner <=10%", hex: "#3C5F8C" },
    ],
  },
};

/* Minimalist Cinema Noir vector schematics (crisp ivory/gold lines + single crimson detail) */
const SVG_SCHEMATICS = {
  hygiene: `
    <svg class="arch-svg" viewBox="0 0 210 100" aria-hidden="true">
      <rect x="18" y="26" width="54" height="44" fill="var(--surface)" stroke="var(--text)" stroke-width="1.6"/>
      <rect x="24" y="32" width="42" height="32" fill="none" stroke="var(--hairline)" stroke-width="1"/>
      <line x1="72" y1="48" x2="138" y2="48" stroke="var(--text)" stroke-width="1.4"/>
      <circle cx="105" cy="48" r="3" fill="var(--crimson)"/>
      <rect x="138" y="26" width="54" height="44" fill="var(--surface)" stroke="var(--gold)" stroke-width="1.6"/>
      <line x1="154" y1="36" x2="176" y2="58" stroke="var(--crimson)" stroke-width="1.8"/>
      <line x1="176" y1="36" x2="154" y2="58" stroke="var(--crimson)" stroke-width="1.8"/>
      <line x1="10" y1="48" x2="18" y2="48" stroke="var(--text)" stroke-width="1.4"/>
      <line x1="192" y1="48" x2="200" y2="48" stroke="var(--gold)" stroke-width="1.4"/>
    </svg>`,
  motion: `
    <svg class="arch-svg" viewBox="0 0 210 100" aria-hidden="true">
      <polygon points="34,68 105,46 176,68 105,90" fill="var(--surface)" stroke="var(--hairline)" stroke-width="1.3"/>
      <polygon points="34,54 105,32 176,54 105,76" fill="var(--surface)" stroke="var(--text-dim)" stroke-width="1.4"/>
      <polygon points="34,40 105,18 176,40 105,62" fill="var(--surface)" stroke="var(--gold)" stroke-width="1.6"/>
      <circle cx="105" cy="40" r="3.5" fill="var(--crimson)"/>
      <line x1="20" y1="40" x2="34" y2="40" stroke="var(--gold)" stroke-width="1.2"/>
      <line x1="176" y1="40" x2="190" y2="40" stroke="var(--gold)" stroke-width="1.2"/>
    </svg>`,
  audio: `
    <svg class="arch-svg" viewBox="0 0 210 100" aria-hidden="true">
      <line x1="16" y1="50" x2="194" y2="50" stroke="var(--hairline)" stroke-width="1"/>
      <rect x="28" y="38" width="6" height="24" fill="var(--text-dim)"/>
      <rect x="44" y="28" width="6" height="44" fill="var(--text)"/>
      <rect x="60" y="42" width="6" height="16" fill="var(--text-dim)"/>
      <rect x="76" y="34" width="6" height="32" fill="var(--text)"/>
      <rect x="92" y="18" width="7" height="64" fill="var(--gold)"/>
      <line x1="95.5" y1="10" x2="95.5" y2="90" stroke="var(--crimson)" stroke-width="1.5" stroke-dasharray="3 2"/>
      <rect x="110" y="32" width="6" height="36" fill="var(--text)"/>
      <rect x="126" y="40" width="6" height="20" fill="var(--text-dim)"/>
      <rect x="142" y="26" width="6" height="48" fill="var(--text)"/>
      <rect x="158" y="38" width="6" height="24" fill="var(--text-dim)"/>
      <rect x="174" y="44" width="6" height="12" fill="var(--text-dim)"/>
    </svg>`,
  qa: `
    <svg class="arch-svg" viewBox="0 0 210 100" aria-hidden="true">
      <rect x="24" y="22" width="162" height="56" fill="var(--surface)" stroke="var(--text)" stroke-width="1.6"/>
      <rect x="42" y="32" width="126" height="36" fill="none" stroke="var(--gold)" stroke-width="1.2" stroke-dasharray="4 3"/>
      <circle cx="105" cy="50" r="10" fill="none" stroke="var(--crimson)" stroke-width="1.6"/>
      <circle cx="105" cy="50" r="2.5" fill="var(--crimson)"/>
      <line x1="16" y1="50" x2="24" y2="50" stroke="var(--crimson)" stroke-width="2"/>
      <line x1="186" y1="50" x2="194" y2="50" stroke="var(--crimson)" stroke-width="2"/>
    </svg>`,
  apparel: `
    <svg class="arch-svg" viewBox="0 0 210 100" aria-hidden="true">
      <rect x="74" y="10" width="62" height="80" fill="var(--surface)" stroke="var(--text)" stroke-width="1.6"/>
      <line x1="82" y1="30" x2="128" y2="30" stroke="var(--gold)" stroke-width="3"/>
      <rect x="86" y="42" width="38" height="26" fill="none" stroke="var(--text-dim)" stroke-width="1.2"/>
      <circle cx="122" cy="78" r="3" fill="var(--crimson)"/>
      <line x1="82" y1="78" x2="112" y2="78" stroke="var(--text-dim)" stroke-width="1.5"/>
    </svg>`,
  fragrance: `
    <svg class="arch-svg" viewBox="0 0 210 100" aria-hidden="true">
      <rect x="74" y="10" width="62" height="80" fill="var(--surface)" stroke="var(--text)" stroke-width="1.6"/>
      <rect x="98" y="24" width="14" height="9" fill="var(--gold)"/>
      <rect x="88" y="35" width="34" height="40" fill="none" stroke="var(--gold)" stroke-width="1.5"/>
      <circle cx="105" cy="55" r="4" fill="var(--crimson)"/>
      <path d="M116 26 Q132 18 144 24" fill="none" stroke="var(--crimson)" stroke-width="1.2" stroke-dasharray="2 2"/>
    </svg>`,
  ugc: `
    <svg class="arch-svg" viewBox="0 0 210 100" aria-hidden="true">
      <rect x="74" y="10" width="62" height="80" fill="var(--surface)" stroke="var(--text)" stroke-width="1.6"/>
      <line x1="74" y1="48" x2="136" y2="48" stroke="var(--crimson)" stroke-width="1.4" stroke-dasharray="3 2"/>
      <rect x="84" y="42" width="42" height="12" fill="var(--bg)" stroke="var(--gold)" stroke-width="1.2"/>
      <circle cx="105" cy="28" r="7" fill="none" stroke="var(--text-dim)" stroke-width="1.3"/>
      <path d="M90 78 Q105 64 120 78" fill="none" stroke="var(--text-dim)" stroke-width="1.3"/>
    </svg>`,
  zine: `
    <svg class="arch-svg" viewBox="0 0 210 100" aria-hidden="true">
      <rect x="68" y="12" width="74" height="76" fill="var(--surface)" stroke="var(--text)" stroke-width="1.6"/>
      <circle cx="82" cy="24" r="5" fill="var(--crimson)"/>
      <polygon points="84,78 90,42 124,40 128,78" fill="none" stroke="var(--gold)" stroke-width="1.6"/>
      <line x1="80" y1="34" x2="130" y2="34" stroke="var(--text)" stroke-width="2.2"/>
    </svg>`,
};

const PIPELINE_BLOCKS = [
  {
    num: "01 / PREP",
    metric: "SYNC LOCKED",
    category: "prep",
    svg: "hygiene",
    title: "CLEAN MEDIA",
    desc: "Checks raw clips first and fixes frame rates so audio stays in sync.",
    specLeft: "30 / 60 FPS",
    specRight: "48 kHz Audio",
    btnLabel: "COPY CHECK CLI",
    action: "copy",
    copyText: "python -B scripts/video_tools.py inspect <media_dir> --out source-inventory.json",
  },
  {
    num: "02 / MOTION",
    metric: "5 LAYERS",
    category: "motion",
    svg: "motion",
    title: "SMOOTH MOTION",
    desc: "Smooth easing curves, subtle film grain, and safe zones on every frame.",
    specLeft: "Smooth Curves",
    specRight: "Safe Margins",
    btnLabel: "OPEN SANDBOX",
    action: "link",
    href: "./assets/styleframe.html",
  },
  {
    num: "03 / AUDIO",
    metric: "ON BEAT",
    category: "audio",
    svg: "audio",
    title: "BEAT & SFX",
    desc: "Cuts land right on the beat with balanced music and crisp sound effects.",
    specLeft: "Beat Grid",
    specRight: "Balanced Mix",
    btnLabel: "COPY SFX CLI",
    action: "copy",
    copyText: "python -B scripts/video_tools.py starter-sfx --out public/audio/sfx",
  },
  {
    num: "04 / EXPORT",
    metric: "-14 LUFS",
    category: "qa",
    svg: "qa",
    title: "QA & EXPORT",
    desc: "Reviews key frames before saving both music and SFX-only video files.",
    specLeft: "Frame Check",
    specRight: "Dual Export",
    btnLabel: "COPY QA CLI",
    action: "copy",
    copyText: "python -B scripts/video_tools.py qa-frames <video.mp4> --out qa/v1 --cuts 1.5,4.2 --hook-check",
  },
];

const FALLBACK_DEMOS = [
  {
    id: "apparel-drop-demo",
    num: "01 / 9:16 REEL",
    metric: "18 SEC",
    category: "reels",
    svg: "apparel",
    title: "APPAREL DROP",
    ratio: "9:16",
    lufs: "-14.0 LUFS",
    status: "placeholder",
    video: "./examples/apparel-drop-demo.mp4",
    poster: "./examples/apparel-drop-demo_poster.jpg",
    summary: "Fast beat-synced drop reel with bold titles, quick fit cuts, and a clean outro.",
    specLeft: "Snappy Cuts",
    specRight: "-14 LUFS",
  },
  {
    id: "fragrance-mood-demo",
    num: "02 / 9:16 LUXURY",
    metric: "20 SEC",
    category: "reels",
    svg: "fragrance",
    title: "FRAGRANCE MOOD",
    ratio: "9:16",
    lufs: "-14.0 LUFS",
    status: "placeholder",
    video: "./examples/fragrance-mood-demo.mp4",
    poster: "./examples/fragrance-mood-demo_poster.jpg",
    summary: "Slow product reveal with a quiet pause, spray sound cue, and scent note card.",
    specLeft: "Luxury Pace",
    specRight: "Clean Reveal",
  },
  {
    id: "ugc-talking-head-demo",
    num: "03 / UGC AD",
    metric: "35 SEC",
    category: "ugc",
    svg: "ugc",
    title: "TALKING HEAD",
    ratio: "9:16",
    lufs: "-14.0 LUFS",
    status: "placeholder",
    video: "./examples/ugc-talking-head-demo.mp4",
    poster: "./examples/ugc-talking-head-demo_poster.jpg",
    summary: "Direct-cut creator ad with a split-screen hook, jump cuts, and clear captions.",
    specLeft: "Split Hook",
    specRight: "Clean Cuts",
  },
  {
    id: "collab-popup-zine-demo",
    num: "04 / 4:5 POST",
    metric: "15 SEC",
    category: "zine",
    svg: "zine",
    title: "CRIMSON ZINE",
    ratio: "4:5",
    lufs: "-14.0 LUFS",
    status: "placeholder",
    video: "./examples/collab-popup-zine-demo.mp4",
    poster: "./examples/collab-popup-zine-demo_poster.jpg",
    summary: "Editorial pop-up teaser with layered cutout art, calm colors, and event details.",
    specLeft: "4:5 Feed",
    specRight: "Collab Ready",
  },
];

const SAFE_ZONES = {
  reels916: { width: 1080, height: 1920, top: 260, bottom: 440, left: 72, right: 160, ratio: "9 / 16" },
  feed45: { width: 1080, height: 1350, top: 100, bottom: 100, left: 72, right: 72, ratio: "4 / 5" },
  landscape169: { width: 1920, height: 1080, top: 80, bottom: 100, left: 120, right: 120, ratio: "16 / 9" },
};

const QUICK_CLI = [
  { label: "preflight", cmd: "python -B scripts/video_tools.py preflight" },
  { label: "inspect", cmd: "python -B scripts/video_tools.py inspect <media_dir> --out source-inventory.json" },
  { label: "qa-frames", cmd: "python -B scripts/video_tools.py qa-frames <video.mp4> --out qa/v1 --cuts 1.5,4.2 --hook-check" },
  { label: "pack-demo", cmd: "python -B scripts/video_tools.py pack-demo <edit.mp4> --slug apparel-drop-demo --max-mb 5.5" },
];

const TWELVE_LAWS = [
  ["01 · Zero Linear Easing", "Named cubic-beziers or springs with clamped bounds only."],
  ["02 · Multi-Property Motion", "Animate opacity + translateY + scale together; exit faster (~10f)."],
  ["03 · 5-Layer Visual Stack", "BgMesh → Assets → Type/UI → Grade → Procedural Grain + Vignette."],
  ["04 · Every Frame Lives", "Alternating Ken Burns on stills; subtle breathing on >2s holds."],
  ["05 · Deterministic Render", "Ban Math.random() / Date.now(); use seeded mulberry32."],
  ["06 · Derived Timing", "Drive all timing from fps or beatF(n) — never magic frame numbers."],
  ["07 · Phrase-Boundary Cuts", "Trim >0.2s dead air between phrases; preserve 50–80ms consonant decay."],
  ["08 · Visuals Before SFX", "Lock BGM and cuts first, then pin dual-offset foley SFX."],
  ["09 · Cost Gate", "Quote credits/cost and get approval before paid AI generation."],
  ["10 · Non-Destructive", "Version every render (v1_draft, v2_reviewed, final_*); never overwrite."],
  ["11 · Dual Delivery", "Export final_with_bgm.mp4, final_no_bgm_sfx_only.mp4, sfx_track.wav & cover."],
  ["12 · Mandatory QA Loop", "Inspect extracted hook/cut frames & LUFS before shipping."],
];

const state = {
  mode: "cinemaNoir",
  pipelineFilter: "all",
  demoFilter: "all",
  zone: "reels916",
  demos: FALLBACK_DEMOS,
  toastTimer: null,
};

const els = {
  liveTimecode: document.getElementById("liveTimecode"),
  focalFrame: document.getElementById("focalFrame"),
  fireCanvas: document.getElementById("fireCanvas"),
  pipelineFilters: document.getElementById("pipelineFilters"),
  pipelineGrid: document.getElementById("pipelineGrid"),
  demoFilters: document.getElementById("demoFilters"),
  demoGrid: document.getElementById("demoGrid"),
  zoneTabs: document.getElementById("zoneTabs"),
  zoneFrame: document.getElementById("zoneFrame"),
  zoneSafeBox: document.getElementById("zoneSafeBox"),
  zoneSafeLabel: document.getElementById("zoneSafeLabel"),
  zoneSpecs: document.getElementById("zoneSpecs"),
  activeThemeTitle: document.getElementById("activeThemeTitle"),
  swatchRow: document.getElementById("swatchRow"),
  cliList: document.getElementById("cliList"),
  lawsGrid: document.getElementById("lawsGrid"),
  toast: document.getElementById("toast"),
};

function showToast(msg) {
  if (state.toastTimer) clearTimeout(state.toastTimer);
  els.toast.textContent = msg;
  els.toast.hidden = false;
  state.toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2000);
}

async function copyText(text, label) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    showToast(`COPIED: ${label}`);
  } catch {
    showToast(label);
  }
}

function setBrandMode(mode) {
  if (!THEME_TOKENS[mode]) return;
  state.mode = mode;
  document.documentElement.dataset.mode = mode;
  document.querySelectorAll("[data-set-mode]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.setMode === mode);
  });
  renderActiveThemeTokens();
}

function layoutFanDeck(container) {
  if (!container) return;
  const cards = Array.from(container.querySelectorAll(".arch-card"));
  const total = cards.length;
  if (!total) return;

  const vw = window.innerWidth;
  if (vw <= 768) {
    container.style.height = "";
    cards.forEach((card) => {
      card.classList.remove("is-hovered", "is-active");
    });
    return;
  }

  const cardW = vw >= 1280 ? 248 : vw >= 1024 ? 216 : 192;
  const cardH = vw >= 1280 ? 366 : vw >= 1024 ? 344 : 334;
  const stageW = container.clientWidth || Math.min(vw - 48, 1240);
  const half = (total - 1) / 2;

  // Classic ~18px overlap per adjacent pair, clamped smoothly to stage width
  const desiredSpreadX = half * (cardW - 18);
  const maxHalfSpan = Math.max(40, (stageW - cardW - 24) / 2);
  const effectiveSpreadX = half === 0 ? 0 : Math.min(desiredSpreadX, maxHalfSpan);

  container.style.height = `${cardH + 74}px`;

  cards.forEach((card, index) => {
    const t = half === 0 ? 0 : (index - half) / half;
    const baseX = t * effectiveSpreadX;
    const baseY = t * t * 20;
    const baseRot = half === 0 ? 0 : 9.5 * t;
    const baseZ = index + 1;

    card.dataset.baseX = baseX.toFixed(2);
    card.dataset.baseY = baseY.toFixed(2);
    card.dataset.baseRot = baseRot.toFixed(2);
    card.dataset.baseZ = String(baseZ);

    card.style.setProperty("--card-w", `${cardW}px`);
    card.style.setProperty("--card-h", `${cardH}px`);
    applyCardPose(card);
  });
}

function applyCardPose(card) {
  const bx = Number(card.dataset.baseX || 0);
  const by = Number(card.dataset.baseY || 0);
  const brot = Number(card.dataset.baseRot || 0);
  const bz = Number(card.dataset.baseZ || 1);
  const isActive = card.classList.contains("is-active");
  const isHovered = card.classList.contains("is-hovered");

  if (isActive) {
    card.style.setProperty("--tx", `${bx}px`);
    card.style.setProperty("--ty", `${by - 20}px`);
    card.style.setProperty("--rot", "0deg");
    card.style.setProperty("--sc", "1.05");
    card.style.setProperty("--z", "60");
  } else if (isHovered) {
    card.style.setProperty("--tx", `${bx}px`);
    card.style.setProperty("--ty", `${by - 12}px`);
    card.style.setProperty("--rot", `${brot}deg`);
    card.style.setProperty("--sc", "1.025");
    card.style.setProperty("--z", "40");
  } else {
    card.style.setProperty("--tx", `${bx}px`);
    card.style.setProperty("--ty", `${by}px`);
    card.style.setProperty("--rot", `${brot}deg`);
    card.style.setProperty("--sc", "1");
    card.style.setProperty("--z", String(bz));
  }
}

function bindFanDeckInteractions(container) {
  if (!container) return;
  container.querySelectorAll(".arch-card").forEach((card) => {
    card.addEventListener("pointerenter", () => {
      if (window.innerWidth <= 768) return;
      card.classList.add("is-hovered");
      applyCardPose(card);
    });

    card.addEventListener("pointerleave", () => {
      card.classList.remove("is-hovered", "is-active");
      applyCardPose(card);
    });

    card.addEventListener("click", (event) => {
      if (window.innerWidth <= 768) return;
      if (event.target.closest("a, button, video")) return;
      const wasActive = card.classList.contains("is-active");
      container.querySelectorAll(".arch-card.is-active").forEach((other) => {
        other.classList.remove("is-active");
        applyCardPose(other);
      });
      if (!wasActive) {
        card.classList.add("is-active");
        applyCardPose(card);
      }
    });
  });
}

function renderPipeline() {
  const items =
    state.pipelineFilter === "all"
      ? PIPELINE_BLOCKS
      : PIPELINE_BLOCKS.filter((b) => b.category === state.pipelineFilter);

  els.pipelineGrid.innerHTML = items
    .map((b) => {
      const actionBtn =
        b.action === "link"
          ? `<a href="${b.href}" class="arch-btn">${b.btnLabel}</a>`
          : `<button type="button" class="arch-btn" data-copy="${b.copyText.replace(/"/g, "&quot;")}" data-copy-label="${b.title} CLI">${b.btnLabel}</button>`;

      return `
        <article class="arch-card">
          <div class="arch-top">
            <span class="arch-num">${b.num}</span>
            <span class="arch-metric">${b.metric}</span>
          </div>
          <div class="arch-visual">${SVG_SCHEMATICS[b.svg]}</div>
          <h3 class="arch-card-title">${b.title}</h3>
          <p class="arch-desc">${b.desc}</p>
          <div class="arch-specs">
            <span>${b.specLeft}</span>
            <span>${b.specRight}</span>
          </div>
          ${actionBtn}
        </article>
      `;
    })
    .join("");

  bindFanDeckInteractions(els.pipelineGrid);
  layoutFanDeck(els.pipelineGrid);
}

function renderDemos() {
  const items =
    state.demoFilter === "all"
      ? state.demos
      : state.demos.filter((d) => d.category === state.demoFilter);

  els.demoGrid.innerHTML = items
    .map((d) => {
      const isReady = d.status === "ready";
      const packCmd = `python -B scripts/video_tools.py pack-demo <edit.mp4> --slug ${d.id} --max-mb 5.5`;
      const visual = isReady
        ? `<video controls playsinline preload="metadata" poster="${d.poster}"><source src="${d.video}" type="video/mp4" /></video>`
        : SVG_SCHEMATICS[d.svg] || SVG_SCHEMATICS.apparel;

      const btn = isReady
        ? `<a href="./assets/styleframe.html" class="arch-btn">OPEN SANDBOX</a>`
        : `<button type="button" class="arch-btn" data-copy="${packCmd.replace(/"/g, "&quot;")}" data-copy-label="pack-demo CLI (${d.id})">ADD VIDEO CLI</button>`;

      return `
        <article class="arch-card">
          <div class="arch-top">
            <span class="arch-num">${d.num}</span>
            <span class="arch-metric">${d.metric}</span>
          </div>
          <div class="arch-visual${isReady ? " has-video" : ""}">${visual}</div>
          <h3 class="arch-card-title">${d.title}</h3>
          <p class="arch-desc">${d.summary}</p>
          <div class="arch-specs">
            <span>${d.specLeft}</span>
            <span>${d.specRight}</span>
          </div>
          ${btn}
        </article>
      `;
    })
    .join("");

  bindFanDeckInteractions(els.demoGrid);
  layoutFanDeck(els.demoGrid);
}

async function loadDemos() {
  try {
    const res = await fetch("./examples/demos.json", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.demos) && data.demos.length) {
        const byId = new Map(data.demos.map((x) => [x.id, x]));
        state.demos = FALLBACK_DEMOS.map((base) => {
          const match = byId.get(base.id);
          return match ? { ...base, ...match } : base;
        });
      }
    }
  } catch {
    // Fallback for file:// browsing
  }
  renderDemos();
}

function renderActiveThemeTokens() {
  const active = THEME_TOKENS[state.mode];
  els.activeThemeTitle.textContent = active.name;
  els.swatchRow.innerHTML = active.tokens
    .map(
      (t) => `
      <button
        type="button"
        class="swatch-btn"
        data-copy="${t.hex}"
        data-copy-label="${t.role} (${t.hex})"
      >
        <span class="swatch-dot" style="background:${t.hex}"></span>
        <span class="swatch-meta">
          <span class="swatch-role">${t.role}</span>
          <span class="swatch-hex">${t.hex}</span>
        </span>
      </button>
    `
    )
    .join("");
}

function renderSafeZone(zoneKey) {
  state.zone = zoneKey;
  const z = SAFE_ZONES[zoneKey];
  els.zoneFrame.style.aspectRatio = z.ratio;
  els.zoneSafeBox.style.top = `${(z.top / z.height) * 100}%`;
  els.zoneSafeBox.style.bottom = `${(z.bottom / z.height) * 100}%`;
  els.zoneSafeBox.style.left = `${(z.left / z.width) * 100}%`;
  els.zoneSafeBox.style.right = `${(z.right / z.width) * 100}%`;
  els.zoneSafeLabel.textContent = `${z.width - z.left - z.right}×${z.height - z.top - z.bottom}px`;

  els.zoneSpecs.innerHTML = `
    <div class="spec-item"><dt>Canvas</dt><dd>${z.width}×${z.height}</dd></div>
    <div class="spec-item"><dt>Top / Bottom</dt><dd>${z.top} / ${z.bottom}px</dd></div>
    <div class="spec-item"><dt>Left / Right</dt><dd>${z.left} / ${z.right}px</dd></div>
    <div class="spec-item"><dt>Ratio</dt><dd>${z.ratio.replace(" / ", ":")}</dd></div>
  `;

  els.zoneTabs.querySelectorAll("[data-zone]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.zone === zoneKey);
  });
}

function renderCli() {
  els.cliList.innerHTML = QUICK_CLI.map(
    (c) => `
      <div class="cli-row">
        <code class="cli-row-code">${c.cmd.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code>
        <button
          type="button"
          class="copy-btn"
          data-copy="${c.cmd.replace(/"/g, "&quot;")}"
          data-copy-label="${c.label} command"
        >
          COPY
        </button>
      </div>
    `
  ).join("");
}

function renderLaws() {
  els.lawsGrid.innerHTML = TWELVE_LAWS.map(
    ([title, desc]) => `
      <article class="mini-card">
        <h4 class="mini-card-title">${title}</h4>
        <p class="mini-card-sub">${desc}</p>
      </article>
    `
  ).join("");
}

function startTimecode() {
  if (!els.liveTimecode) return;
  let totalFrames = 4 * 30 + 12;
  setInterval(() => {
    totalFrames = (totalFrames + 1) % (60 * 30);
    const sec = Math.floor(totalFrames / 30);
    const frm = totalFrames % 30;
    const pad = (n) => String(n).padStart(2, "0");
    els.liveTimecode.textContent = `00:00:${pad(sec)}:${pad(frm)}`;
  }, 1000 / 30);
}

function initHeaderScroll() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const sync = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  sync();
  window.addEventListener("scroll", sync, { passive: true });
}

function initFireFX() {
  if (window.VideoSkillMotion && typeof window.VideoSkillMotion.mountCursorFireFX === "function") {
    window.VideoSkillMotion.mountCursorFireFX({
      canvas: els.fireCanvas,
      burstTarget: els.focalFrame,
    });
  }
}

function bindEvents() {
  document.addEventListener("click", (event) => {
    const pFilter = event.target.closest("[data-pipeline-filter]");
    if (pFilter) {
      state.pipelineFilter = pFilter.dataset.pipelineFilter;
      els.pipelineFilters.querySelectorAll("[data-pipeline-filter]").forEach((b) => {
        b.classList.toggle("is-active", b === pFilter);
      });
      renderPipeline();
      return;
    }

    const dFilter = event.target.closest("[data-demo-filter]");
    if (dFilter) {
      state.demoFilter = dFilter.dataset.demoFilter;
      els.demoFilters.querySelectorAll("[data-demo-filter]").forEach((b) => {
        b.classList.toggle("is-active", b === dFilter);
      });
      renderDemos();
      return;
    }

    const modeBtn = event.target.closest("[data-set-mode]");
    if (modeBtn) {
      setBrandMode(modeBtn.dataset.setMode);
      return;
    }

    const zoneBtn = event.target.closest("[data-zone]");
    if (zoneBtn) {
      renderSafeZone(zoneBtn.dataset.zone);
      return;
    }

    const copyBtn = event.target.closest("[data-copy]");
    if (copyBtn) {
      copyText(copyBtn.dataset.copy, copyBtn.dataset.copyLabel);
    }
  });

  window.addEventListener("resize", () => {
    layoutFanDeck(els.pipelineGrid);
    layoutFanDeck(els.demoGrid);
  });
}

function init() {
  renderPipeline();
  loadDemos();
  renderSafeZone(state.zone);
  renderActiveThemeTokens();
  renderCli();
  renderLaws();
  startTimecode();
  initHeaderScroll();
  initFireFX();
  bindEvents();
}

init();
