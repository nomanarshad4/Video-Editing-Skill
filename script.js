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
      { role: "Partner ≤10%", hex: "#3C5F8C" },
    ],
  },
};

const FLOW_STAGES = [
  {
    step: "01",
    title: "Hygiene",
    sub: "VFR → CFR 48kHz",
    tool: "video_tools.py preflight + inspect",
    rule: "Flag mobile VFR clips before cutting",
    output: "source-inventory.json + clean CFR clips",
  },
  {
    step: "02",
    title: "Theme",
    sub: "60/30/10 + Safe Zones",
    tool: "theme.ts / theme.css / styleframe.html",
    rule: "Calm editorial hierarchy, crisp hairlines",
    output: "Approved styleframe + locked tokens",
  },
  {
    step: "03",
    title: "Motion",
    sub: "5-Layer Stack",
    tool: "Remotion / HyperFrames + motion.js",
    rule: "Zero linear curves · mulberry32 PRNG",
    output: "Versioned v1_draft.mp4",
  },
  {
    step: "04",
    title: "Audio",
    sub: "Beat + Foley Sync",
    tool: "beatF(n) + starter-sfx + loudnorm",
    rule: "1.28f AAC priming fix · -14 / -16 LUFS",
    output: "Synced stereo mix + sfx_track.wav",
  },
  {
    step: "05",
    title: "QA & Export",
    sub: "Frame Audit + Dual MP4",
    tool: "video_tools.py qa-frames",
    rule: "Zero black flashes · safe zones clear",
    output: "BGM + SFX-only masters + cover JPG",
  },
];

const PROOF_ITEMS = [
  {
    metric: "0ms VFR Drift",
    title: "Locked Lip-Sync",
    desc: "Flags variable-framerate phone clips first and cuts in single-pass CFR so audio never drifts.",
  },
  {
    metric: "Zero Linear Curves",
    title: "Real Motion Craft",
    desc: "Enforces named cubic-beziers, springs, staggered entrances, and a 5-layer filmic stack.",
  },
  {
    metric: "1.28f Priming Fix",
    title: "On-Beat SFX & LUFS",
    desc: "Compensates SFX attack peaks and AAC priming while mastering to -14 / -16 LUFS.",
  },
  {
    metric: "Dual Delivery",
    title: "Verified Before Ship",
    desc: "Audits hook & cut-boundary frames via qa-frames and exports both BGM and SFX-only masters.",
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

const TEMPLATES = [
  ["apparel-drop", "18s · 9:16", "Snappy beat-sync drop with TextBehind, FlashCut, SpecCard, NumberSpike & LogoLockup."],
  ["fragrance-mood", "20s · 9:16", "Luxury reveal with 0.8s pre-reveal silence, atomizer mist foley & olfactory SpecCard."],
  ["cap-accessory-macro", "15s · 9:16", "Rapid macro crops, CalloutPill texture specs & CompareWipe colorway switcher."],
  ["ugc-talking-head", "35–45s · 9:16", "0.1s split-screen hook, phrase-boundary cuts, 1.0x/1.18x/1.32x punch-ins & boxed captions."],
  ["collab-popup-zine", "12–15s · 4:5", "Crimson Zine 6-layer teaser with compact corner co-brand lockup & unboxed details."],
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

const FALLBACK_DEMOS = [
  {
    id: "apparel-drop-demo",
    title: "Apparel Drop Reel",
    template: "apparel-drop",
    mode: "Cinema Noir",
    ratio: "9:16",
    fps: 30,
    lufs: "-14.0 LUFS",
    status: "placeholder",
    video: "./examples/apparel-drop-demo.mp4",
    poster: "./examples/apparel-drop-demo_poster.jpg",
    summary: "18s beat-synced streetwear drop with TextBehind, FlashCut, SpecCard & LogoLockup.",
  },
  {
    id: "fragrance-mood-demo",
    title: "Fragrance Luxury Reveal",
    template: "fragrance-mood",
    mode: "Editorial",
    ratio: "9:16",
    fps: 30,
    lufs: "-14.0 LUFS",
    status: "placeholder",
    video: "./examples/fragrance-mood-demo.mp4",
    poster: "./examples/fragrance-mood-demo_poster.jpg",
    summary: "20s slow Ken Burns into 0.8s silence, atomizer foley & olfactory pyramid SpecCard.",
  },
  {
    id: "ugc-talking-head-demo",
    title: "UGC Talking-Head Ad",
    template: "ugc-talking-head",
    mode: "Obsidian",
    ratio: "9:16",
    fps: 30,
    lufs: "-14.0 LUFS",
    status: "placeholder",
    video: "./examples/ugc-talking-head-demo.mp4",
    poster: "./examples/ugc-talking-head-demo_poster.jpg",
    summary: "35s single-pass CFR cut with split-screen hook, punch-ins & safe-zone captions.",
  },
];

const state = {
  mode: "cinemaNoir",
  flowIdx: 0,
  zone: "reels916",
  toastTimer: null,
};

const els = {
  liveTimecode: document.getElementById("liveTimecode"),
  flowTrack: document.getElementById("flowTrack"),
  flowStrip: document.getElementById("flowStrip"),
  proofGrid: document.getElementById("proofGrid"),
  demoGrid: document.getElementById("demoGrid"),
  zoneTabs: document.getElementById("zoneTabs"),
  zoneFrame: document.getElementById("zoneFrame"),
  zoneSafeBox: document.getElementById("zoneSafeBox"),
  zoneSafeLabel: document.getElementById("zoneSafeLabel"),
  zoneSpecs: document.getElementById("zoneSpecs"),
  activeThemeTitle: document.getElementById("activeThemeTitle"),
  swatchRow: document.getElementById("swatchRow"),
  cliList: document.getElementById("cliList"),
  templateGrid: document.getElementById("templateGrid"),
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

function renderFlowchart() {
  els.flowTrack.innerHTML = FLOW_STAGES.map(
    (s, idx) => `
      <button
        type="button"
        class="flow-node${idx === state.flowIdx ? " is-active" : ""}"
        data-flow-idx="${idx}"
        role="listitem"
      >
        <span class="flow-step-tag">0${idx + 1} / STEP</span>
        <h3 class="flow-node-title">${s.title}</h3>
        <p class="flow-node-sub">${s.sub}</p>
      </button>
    `
  ).join("");

  const cur = FLOW_STAGES[state.flowIdx];
  els.flowStrip.innerHTML = `
    <span class="flow-kv"><strong>Tool:</strong> ${cur.tool}</span>
    <span class="flow-kv"><strong>Rule:</strong> ${cur.rule}</span>
    <span class="flow-kv"><strong>Output:</strong> ${cur.output}</span>
  `;
}

function renderProof() {
  els.proofGrid.innerHTML = PROOF_ITEMS.map(
    (item) => `
      <article class="proof-card">
        <span class="proof-metric">${item.metric}</span>
        <h3 class="proof-title">${item.title}</h3>
        <p class="proof-desc">${item.desc}</p>
      </article>
    `
  ).join("");
}

function renderDemos(demos) {
  els.demoGrid.innerHTML = demos
    .map((demo) => {
      const isReady = demo.status === "ready";
      const packCmd = `python -B scripts/video_tools.py pack-demo <edit.mp4> --slug ${demo.id} --max-mb 5.5`;
      const media = isReady
        ? `<video controls playsinline preload="metadata" poster="${demo.poster}">
             <source src="${demo.video}" type="video/mp4" />
           </video>`
        : `<div class="demo-meta-row">
             <span>${demo.mode}</span>
             <span>${demo.ratio} · ${demo.lufs}</span>
           </div>
           <div>
             <h4 class="demo-slot-title">${demo.template}</h4>
             <p class="demo-slot-sub">Pack clip <= 6 MB into <code>examples/${demo.id}.mp4</code></p>
           </div>`;

      return `
        <article class="demo-card">
          <div class="demo-media${isReady ? " has-video" : ""}">${media}</div>
          <div class="demo-body">
            <h3 class="demo-title">${demo.title}</h3>
            <p class="demo-summary">${demo.summary}</p>
            <div class="demo-actions">
              <a href="./assets/styleframe.html" class="copy-btn">LIVE PREVIEW</a>
              <button
                type="button"
                class="copy-btn"
                data-copy="${packCmd.replace(/"/g, "&quot;")}"
                data-copy-label="pack-demo CLI"
              >
                COPY PACK CLI
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

async function loadDemos() {
  try {
    const res = await fetch("./examples/demos.json", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.demos) && data.demos.length) {
        renderDemos(data.demos);
        return;
      }
    }
  } catch {
    // Fallback for file:// browsing
  }
  renderDemos(FALLBACK_DEMOS);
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

function renderDrawers() {
  els.templateGrid.innerHTML = TEMPLATES.map(
    ([id, dur, desc]) => `
      <article class="mini-card">
        <div class="mini-card-top">
          <h4 class="mini-card-title">${id}</h4>
          <span class="mono-tag">${dur}</span>
        </div>
        <p class="mini-card-sub">${desc}</p>
      </article>
    `
  ).join("");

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

function bindEvents() {
  document.addEventListener("click", (event) => {
    const flowBtn = event.target.closest("[data-flow-idx]");
    if (flowBtn) {
      state.flowIdx = Number(flowBtn.dataset.flowIdx) || 0;
      renderFlowchart();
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
}

function init() {
  renderFlowchart();
  renderProof();
  loadDemos();
  renderSafeZone(state.zone);
  renderActiveThemeTokens();
  renderCli();
  renderDrawers();
  startTimecode();
  bindEvents();
}

init();
