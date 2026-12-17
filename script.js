"use strict";

const BRAND_MODES = [
  {
    id: "obsidian",
    name: "Obsidian Drop",
    useCase: "Apparel drops, caps, night fragrances",
    tokens: [
      { role: "Canvas 60%", hex: "#0A0A0A" },
      { role: "Surface 30%", hex: "#1C1C20" },
      { role: "Primary Ink", hex: "#F5F5F5" },
      { role: "Kafka Red 10%", hex: "#DC2626" },
    ],
  },
  {
    id: "editorial",
    name: "Editorial Gallery",
    useCase: "Clean lookbooks, white tees, minimal scents",
    tokens: [
      { role: "Canvas 60%", hex: "#F7F6F3" },
      { role: "Surface 30%", hex: "#EAE8E3" },
      { role: "Primary Ink", hex: "#0D0D0D" },
      { role: "Kafka Red 10%", hex: "#DC2626" },
    ],
  },
  {
    id: "crimsonZine",
    name: "Crimson Zine",
    useCase: "Pop-ups, brand collabs, 4:5 illustrated posters",
    tokens: [
      { role: "Matte Canvas", hex: "#9E111B" },
      { role: "Contour Wave", hex: "#8A0D16" },
      { role: "Cutout Paper", hex: "#F3EDE0" },
      { role: "Partner ≤10%", hex: "#325A96" },
    ],
  },
];

const TEMPLATES = [
  {
    id: "apparel-drop",
    category: "Product",
    duration: "18s · 9:16",
    summary:
      "Obsidian snappy beat-sync drop reel with TextBehind hero typography, FlashCut pacing, SpecCard details, NumberSpike price reveal, and LogoLockup.",
    tags: ["Obsidian Drop", "18–22f Snappy", "TextBehind", "SpecCard"],
  },
  {
    id: "fragrance-mood",
    category: "Luxury",
    duration: "20s · 9:16",
    summary:
      "Obsidian or Editorial luxury reveal featuring 0.8s pre-reveal silence, atomizer spray foley cue, and structured olfactory pyramid SpecCard.",
    tags: ["Editorial Luxury", "40–48f Ease", "0.8s Silence", "Olfactory Card"],
  },
  {
    id: "cap-accessory-macro",
    category: "Product",
    duration: "15s · 9:16",
    summary:
      "Rapid macro texture crops with CalloutPill fabric details and CompareWipe colorway switcher synchronized to percussion hits.",
    tags: ["Macro Crops", "CalloutPill", "CompareWipe", "Beat Sync"],
  },
  {
    id: "ugc-talking-head",
    category: "UGC",
    duration: "35–45s · 9:16",
    summary:
      "Direct-cut talking-head ad structure with split-screen hook, phrase-boundary dead-air cuts, 1.0x / 1.18x / 1.32x punch-ins, and dark-boxed captions.",
    tags: ["Direct Cuts", "Punch-Ins", "Dark Captions", "Phrase Sync"],
  },
  {
    id: "collab-popup-zine",
    category: "Collab",
    duration: "12–15s · 9:16 / 4:5",
    summary:
      "Crimson Zine 6-layer illustrated teaser with compact top-left Kafka × Partner lockup, unboxed metadata, and calm matte saturation.",
    tags: ["Crimson Zine", "90/10 Collab", "4:5 & 9:16", "Poster Kit"],
  },
];

const SAFE_ZONES = {
  reels916: {
    label: "Reels / TikTok / Shorts (9:16)",
    width: 1080,
    height: 1920,
    top: 260,
    bottom: 440,
    left: 72,
    right: 160,
    ratio: "9 / 16",
  },
  feed45: {
    label: "Editorial Social Feed (4:5)",
    width: 1080,
    height: 1350,
    top: 100,
    bottom: 100,
    left: 72,
    right: 72,
    ratio: "4 / 5",
  },
  landscape169: {
    label: "YouTube / Web Showcase (16:9)",
    width: 1920,
    height: 1080,
    top: 80,
    bottom: 100,
    left: 120,
    right: 120,
    ratio: "16 / 9",
  },
};

const MOTION_CURVES = [
  {
    name: "ease.out",
    curve: "bezier(0.16, 1, 0.3, 1)",
    note: "Snappy streetwear & apparel drop entrances (18–22f @30fps)",
  },
  {
    name: "ease.luxury",
    curve: "bezier(0.4, 0, 0.2, 1)",
    note: "Editorial fragrance reveals with ≤ 1.02 overshoot (40–48f)",
  },
  {
    name: "spring.snappy",
    curve: "{ damping: 14, stiffness: 165, mass: 0.6 }",
    note: "Drops, caps, and punchy word-synced caption pops",
  },
  {
    name: "spring.luxury",
    curve: "{ damping: 28, stiffness: 65, mass: 1.2 }",
    note: "Fragrance bottles, editorial holds, and calm transitions",
  },
];

const CLI_COMMANDS = [
  {
    title: "1. Toolchain Preflight",
    desc: "Verify local Python, Node, npm, FFmpeg, FFprobe, and optional Whisper availability.",
    cmd: "python -B scripts/video_tools.py preflight",
  },
  {
    title: "2. Raw Media Inspection",
    desc: "Generate source-inventory.json with SHA-256 hashes, FPS, audio specs, and VFR warnings.",
    cmd: "python -B scripts/video_tools.py inspect <raw_media_dir> --out <project>/source-inventory.json",
  },
  {
    title: "3. Deterministic Starter SFX",
    desc: "Synthesize 48kHz stereo placeholder WAVs (whoosh, impact, taps, spray, riser) + sfx-peaks.json.",
    cmd: "python -B scripts/video_tools.py starter-sfx --out <project>/public/audio/sfx",
  },
  {
    title: "4. Visual QA Frame Extraction",
    desc: "Extract overview, 0–2.5s hook frames, and exact cut-boundary PNGs for frame-by-frame review.",
    cmd: "python -B scripts/video_tools.py qa-frames <video.mp4> --out <project>/qa/v1 --cuts 1.5,4.2 --hook-check",
  },
];

const TWELVE_LAWS = [
  ["Zero Linear Easing", "Every interpolate() uses a named bezier or spring() with clamped bounds."],
  ["2–3 Property Entrances", "Animate opacity + translateY + scale together, stagger 3–6f, exit faster (~10f)."],
  ["5-Layer Visual Stack", "BgMesh → Assets → Type/UI → Color Grade → Procedural Grain + Vignette."],
  ["Every Frame Lives", "Still photos get alternating Ken Burns (1.0 → 1.08); holds >2s breathe subtly."],
  ["Deterministic Rendering", "Ban Math.random() / Date.now(); use seeded mulberry32 everywhere."],
  ["Derived Timing", "Drive timing from useVideoConfig().fps or beatF(n) — never magic frame numbers."],
  ["Phrase-Boundary Cuts", "Trim dead air (>0.2s) between phrases only, preserving 40–80ms consonant decay."],
  ["Visuals Before SFX", "Lock BGM and cuts first, then pin real foley SFX with dual-offset compensation."],
  ["Cost Gate on Paid APIs", "Always quote credit cost and get explicit confirmation before paid AI generation."],
  ["Non-Destructive Versions", "Export v1_draft.mp4, v2_reviewed.mp4, final_with_bgm.mp4 — never overwrite."],
  ["Dual Social Delivery", "Ship final_with_bgm.mp4, final_no_bgm_sfx_only.mp4, sfx_track.wav, and cover_9x16.jpg."],
  ["Mandatory Verify Loop", "Extract key & cut-boundary frames, visually inspect, verify LUFS, fix, re-render."],
];

const state = {
  mode: "obsidian",
  templateFilter: "all",
  zone: "reels916",
  toastTimer: null,
};

const els = {
  modeGrid: document.getElementById("modeGrid"),
  templateFilters: document.getElementById("templateFilters"),
  templateGrid: document.getElementById("templateGrid"),
  zoneTabs: document.getElementById("zoneTabs"),
  zoneFrame: document.getElementById("zoneFrame"),
  zoneSafeBox: document.getElementById("zoneSafeBox"),
  zoneSafeLabel: document.getElementById("zoneSafeLabel"),
  zoneSpecs: document.getElementById("zoneSpecs"),
  motionSpecs: document.getElementById("motionSpecs"),
  cliGrid: document.getElementById("cliGrid"),
  lawsGrid: document.getElementById("lawsGrid"),
  toast: document.getElementById("toast"),
};

function showToast(msg) {
  if (state.toastTimer) clearTimeout(state.toastTimer);
  els.toast.textContent = msg;
  els.toast.hidden = false;
  state.toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2200);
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
    showToast(`Copied ${label}`);
  } catch {
    showToast(label);
  }
}

function setBrandMode(mode) {
  state.mode = mode;
  document.documentElement.dataset.mode = mode;
  document.querySelectorAll("[data-set-mode]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.setMode === mode);
  });
}

function renderBrandModes() {
  els.modeGrid.innerHTML = BRAND_MODES.map(
    (mode) => `
      <article class="mode-card">
        <div class="mode-card-head">
          <div>
            <h3 class="mode-name">${mode.name}</h3>
            <p class="mode-usecase">${mode.useCase}</p>
          </div>
          <button type="button" class="mode-apply-btn" data-set-mode="${mode.id}">
            Apply Mode
          </button>
        </div>

        <div class="swatch-grid">
          ${mode.tokens
            .map(
              (token) => `
              <button
                type="button"
                class="swatch-btn"
                data-copy="${token.hex}"
                data-copy-label="${mode.name} ${token.role} (${token.hex})"
              >
                <span class="swatch-dot" style="background:${token.hex}"></span>
                <span class="swatch-meta">
                  <span class="swatch-role">${token.role}</span>
                  <span class="swatch-hex">${token.hex}</span>
                </span>
              </button>
            `
            )
            .join("")}
        </div>
      </article>
    `
  ).join("");
}

function renderTemplateFilters() {
  const categories = [...new Set(TEMPLATES.map((t) => t.category))];
  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-chip";
    btn.dataset.templateFilter = cat;
    btn.textContent = cat;
    els.templateFilters.appendChild(btn);
  });
}

function renderTemplates() {
  const visible =
    state.templateFilter === "all"
      ? TEMPLATES
      : TEMPLATES.filter((t) => t.category === state.templateFilter);

  els.templateGrid.innerHTML = visible
    .map(
      (tpl) => `
      <article class="template-card">
        <div class="template-top">
          <span class="template-id">${tpl.id}</span>
          <span class="template-duration">${tpl.duration}</span>
        </div>
        <p class="template-summary">${tpl.summary}</p>
        <div class="pill-list">
          ${tpl.tags.map((tag) => `<span class="pill">${tag}</span>`).join("")}
        </div>
      </article>
    `
    )
    .join("");
}

function renderSafeZone(zoneKey) {
  state.zone = zoneKey;
  const zone = SAFE_ZONES[zoneKey];
  els.zoneFrame.style.aspectRatio = zone.ratio;

  const topPct = (zone.top / zone.height) * 100;
  const bottomPct = (zone.bottom / zone.height) * 100;
  const leftPct = (zone.left / zone.width) * 100;
  const rightPct = (zone.right / zone.width) * 100;

  els.zoneSafeBox.style.top = `${topPct}%`;
  els.zoneSafeBox.style.bottom = `${bottomPct}%`;
  els.zoneSafeBox.style.left = `${leftPct}%`;
  els.zoneSafeBox.style.right = `${rightPct}%`;
  els.zoneSafeLabel.textContent = `${zone.width - zone.left - zone.right}×${zone.height - zone.top - zone.bottom}px SAFE`;

  els.zoneSpecs.innerHTML = `
    <div class="spec-item"><dt>Canvas</dt><dd>${zone.width}×${zone.height}</dd></div>
    <div class="spec-item"><dt>Top / Bottom</dt><dd>${zone.top}px / ${zone.bottom}px</dd></div>
    <div class="spec-item"><dt>Left / Right</dt><dd>${zone.left}px / ${zone.right}px</dd></div>
    <div class="spec-item"><dt>Preset</dt><dd>${zoneKey}</dd></div>
  `;

  els.zoneTabs.querySelectorAll("[data-zone]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.zone === zoneKey);
  });
}

function renderMotionCurves() {
  els.motionSpecs.innerHTML = MOTION_CURVES.map(
    (item) => `
      <div class="motion-row">
        <div class="motion-row-top">
          <span class="motion-name">${item.name}</span>
          <span class="motion-curve">${item.curve}</span>
        </div>
        <p class="motion-note">${item.note}</p>
      </div>
    `
  ).join("");
}

function renderCli() {
  els.cliGrid.innerHTML = CLI_COMMANDS.map(
    (item) => `
      <article class="cli-card">
        <div class="cli-top">
          <h3 class="cli-title">${item.title}</h3>
          <button
            type="button"
            class="copy-btn"
            data-copy="${item.cmd.replace(/"/g, "&quot;")}"
            data-copy-label="${item.title} command"
          >
            Copy
          </button>
        </div>
        <p class="cli-desc">${item.desc}</p>
        <pre class="cli-code">${item.cmd.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
      </article>
    `
  ).join("");
}

function renderLaws() {
  els.lawsGrid.innerHTML = TWELVE_LAWS.map(
    ([title, desc], idx) => `
      <li class="law-card">
        <span class="law-num">LAW ${String(idx + 1).padStart(2, "0")}</span>
        <h3 class="law-title">${title}</h3>
        <p class="law-desc">${desc}</p>
      </li>
    `
  ).join("");
}

function bindEvents() {
  document.addEventListener("click", (event) => {
    const modeBtn = event.target.closest("[data-set-mode]");
    if (modeBtn) {
      setBrandMode(modeBtn.dataset.setMode);
      return;
    }

    const copyBtn = event.target.closest("[data-copy]");
    if (copyBtn) {
      copyText(copyBtn.dataset.copy, copyBtn.dataset.copyLabel);
      return;
    }

    const filterBtn = event.target.closest("[data-template-filter]");
    if (filterBtn) {
      state.templateFilter = filterBtn.dataset.templateFilter;
      els.templateFilters.querySelectorAll("[data-template-filter]").forEach((btn) => {
        btn.classList.toggle("is-active", btn === filterBtn);
      });
      renderTemplates();
      return;
    }

    const zoneBtn = event.target.closest("[data-zone]");
    if (zoneBtn) {
      renderSafeZone(zoneBtn.dataset.zone);
    }
  });
}

function init() {
  renderBrandModes();
  renderTemplateFilters();
  renderTemplates();
  renderSafeZone(state.zone);
  renderMotionCurves();
  renderCli();
  renderLaws();
  bindEvents();
}

init();
