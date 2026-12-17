# Video Editing & Brand Creative Skill

Production grade Video editing, Remotion, HyperFrames, motion graphics, FFmpeg short form cutting, deterministic Python QA tooling, and editorial `4:5` / `9:16` / `16:9` social posts skill.

**Live Interactive Showcase:** [nomanarshad4.github.io/Video-Editing-Skill](https://nomanarshad4.github.io/Video-Editing-Skill/) — Explore the production flowchart, preview all 3 brand modes live, inspect `9:16` / `4:5` / `16:9` safe zones, open the [HTML Styleframe Sandbox](https://nomanarshad4.github.io/Video-Editing-Skill/assets/styleframe.html), watch demo reels, and copy CLI commands.

---

## End-to-End Production Flowchart

```mermaid
flowchart TD
    A["1. Brief & Raw Media<br/>(Phone clips, studio shots, voiceover)"] --> B["2. Preflight & Media Hygiene<br/>video_tools.py preflight + inspect<br/>Flag VFR -> Normalize to CFR 48kHz"]
    B --> C["3. Brand Mode & Styleframe<br/>Obsidian / Editorial / Crimson Zine<br/>assets/theme.ts + assets/styleframe.html"]
    C --> D["4. Motion & Cut Assembly<br/>Remotion / HyperFrames / FFmpeg<br/>5-Layer Stack + Non-Linear Curves + Safe Zones"]
    D --> E["5. Beat-Sync & Dual-Offset Audio<br/>beatF(n) Grid + Real Foley / starter-sfx<br/>1.28f AAC Priming Compensation + Ducking"]
    E --> F["6. Mandatory Frame & Loudness QA<br/>qa-frames (Overview, 0-2.5s Hook, Cut Strips)<br/>-14 / -16 LUFS & <= -1.5 dBTP"]
    F --> G{"QA Pass?<br/>Zero flashes, sync & safe zones clean?"}
    G -- "No (Fix & Version v2+)" --> D
    G -- "Yes" --> H["7. Dual Social Delivery<br/>final_with_bgm.mp4 + final_no_bgm_sfx_only.mp4<br/>sfx_track.wav + cover_9x16.jpg"]
```

---

## Why This Skill Works (Generic AI Edit vs. Video-Editing-Skill)

| Editing Challenge | Generic AI / Ad-Hoc Edit | With `video-editing-skill` |
| :--- | :--- | :--- |
| **Mobile Lip-Sync Drift** | Cuts raw VFR phone clips directly; audio drifts out of sync after 2–3 joins | `inspect` flags VFR clips first; single-pass CFR (`30`/`60fps`, `48 kHz`) prevents drift |
| **Robotic Motion Feel** | Linear keyframes, single-property fades, flat solid `#000` backgrounds | Zero linear easing; 2–3 property staggered entrances (`opacity + translateY + scale`) over a 5-layer stack |
| **Platform UI Clipping** | Captions or titles collide with Reels/TikTok buttons or cover the speaker's mouth | Hard pixel safe zones (`9:16`, `4:5`, `16:9`) enforced in `theme.ts`, `theme.css`, and `styleframe.html` |
| **Choppy Speech Cuts** | Mid-word cuts, clipped trailing consonants, awkward fades on last word | Phrase-boundary cuts only, preserving `0.20–0.40s` natural beats and `+50–80ms` consonant decay |
| **Off-Beat SFX Hits** | Sounds land 2–5 frames late due to internal attack lag + AAC encoder priming | `sfx-peaks.json` + dual-offset `sfxFrom()` compensates both peak lag and `1.28f` AAC priming |
| **Inconsistent Loudness** | Clips distort or sound quiet compared to feed posts; no BGM-free upload version | Measured `-14.0 LUFS` (`9:16`) / `-16.0 LUFS` (`16:9`), `≤ -1.5 dBTP`, plus dual BGM + SFX-only renders |
| **Blind Shipping** | Ships first render without checking cut boundaries or typos | Mandatory `qa-frames` inspection (hook, overview, `-2f/0f/+2f` cut strips) before final delivery |

---

## Edited Demo Reels (`examples/`)

Real edited proof clips live in [`examples/`](./examples/) and play natively inside the [Live Showcase Demo Gallery](https://nomanarshad4.github.io/Video-Editing-Skill/#demos). To keep `git clone` fast for agent installations, pack any finished edit to `≤ 6 MB` (H.264 `+faststart` + auto-extracted poster JPG) using:

```bash
python -B scripts/video_tools.py pack-demo <path/to/edit.mp4> --slug apparel-drop-demo --max-mb 5.5
```

Then set `"status": "ready"` in [`examples/demos.json`](./examples/demos.json) (see [`examples/README.md`](./examples/README.md)).

---

## Repository Structure

```text
Video-Editing-Skill/
├── SKILL.md                       # Skill definition, 12 non-negotiable laws, and 6-step workflow
├── index.html                     # Interactive GitHub Pages showcase & safe-zone inspector
├── styles.css                     # 3-mode brand theme stylesheet (Obsidian, Editorial, Crimson Zine)
├── script.js                      # Live mode switcher, safe-zone visualizer, template & CLI explorer
├── assets/
│   ├── theme.ts                   # Single source of truth for Remotion (colors, fonts, easings, springs, safe zones)
│   ├── theme.css                  # CSS variables for all 3 brand modes, 5-layer stack, safe zones & GPU keyframes
│   ├── motion.js                  # Zero-dependency JS motion physics, mulberry32 PRNG, beat-sync & SFX timing kit
│   └── styleframe.html            # Interactive Guided-mode styleframe & HyperFrames motion sandbox
├── examples/
│   ├── demos.json                 # Showcase demo reel manifest (video paths, poster JPGs, QA badges)
│   └── README.md                  # Guide for packing <= 6 MB web demo MP4s into the gallery
├── references/
│   ├── brand-and-collabs.md       # Kafka identity, 90/10 collab rules, Crimson Zine 6-layer poster system, 4:5 QA
│   ├── motion-and-brand.md        # Remotion components, packaging kit, 5 brand templates, cover & plate specs
│   └── editing-and-audio.md       # Talking-head cutting, captions, beat-sync math, foley, LUFS & QA checklist
└── scripts/
    └── video_tools.py             # Zero-dependency Python CLI (preflight, inspect, qa-frames, starter-sfx)
```

---

## Brand Modes (60 / 30 / 10 System)

Defined in [`assets/theme.ts`](./assets/theme.ts) for Remotion (`src/theme.ts`) and mirrored in [`assets/theme.css`](./assets/theme.css) + [`assets/motion.js`](./assets/motion.js) for HTML styleframes ([`assets/styleframe.html`](./assets/styleframe.html)) and HyperFrames:

| Mode | Use Case | Canvas (60%) | Surface (30%) | Primary Ink | Accent (10%) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Obsidian Drop** | Apparel drops, caps, night scents | `#0A0A0A` | `#141416` / `#1C1C20` | `#F5F5F5` | `#DC2626` (max 1 focal/glow per frame) |
| **Editorial Gallery** | Clean lookbooks, white tees, minimal scents | `#F7F6F3` | `#EAE8E3` / `#111111` | `#0D0D0D` | `#DC2626` (max 1 focal/glow per frame) |
| **Crimson Zine** | Pop-ups, brand collabs, `4:5` illustrated posters | `#9E111B` | `#8A0D16` / `#F3EDE0` | `#F3EDE0` | `≤ 10%` muted partner tint (e.g. `#325A96`) |

---

## Reusable Templates & Motion Kit

See [`references/motion-and-brand.md`](./references/motion-and-brand.md) for copy-paste Remotion primitives (`mulberry32`, `BgMesh`, `Grade`, `Grain`, `Vignette`, `Entrance`, `KenBurns`, `PriceRoll`) and 5 ready-to-use `9:16` (`1080×1920`, `30fps`) templates:

- **`apparel-drop`** (`18s`) — Obsidian / Snappy beat-sync drop reel with `TextBehind`, `FlashCut`, `SpecCard`, `NumberSpike`, and `LogoLockup`.
- **`fragrance-mood`** (`20s`) — Obsidian or Editorial luxury reveal with `0.8s` pre-reveal silence, atomizer spray cue, and olfactory pyramid `SpecCard`.
- **`cap-accessory-macro`** (`15s`) — Rapid macro crops, `CalloutPill` texture specs, and `CompareWipe` colorway switcher.
- **`ugc-talking-head`** (`35–45s`) — Direct-cut talking-head structure with split-screen hook, `1.0× / 1.18× / 1.32×` punch-ins, and dark-boxed captions.
- **`collab-popup-zine`** (`12–15s`) — Crimson Zine layered teaser (`9:16` or `4:5`) with `كافكا × Partner` corner lockup and unboxed metadata.

---

## CLI Utility (`scripts/video_tools.py`)

Zero-dependency Python 3 utility for media hygiene, QA frame extraction, and starter foley generation:

```bash
# 1. Check local toolchain (python, node, npm, ffmpeg, ffprobe, optional whisper)
python -B scripts/video_tools.py preflight

# 2. Scan raw media folder for hashes, FPS, audio specs, and VFR warnings
python -B scripts/video_tools.py inspect <raw_media_dir> --out <project>/source-inventory.json

# 3. Generate deterministic 48kHz stereo starter SFX WAVs + sfx-peaks.json
python -B scripts/video_tools.py starter-sfx --out <project>/public/audio/sfx

# 4. Extract overview, 0–2.5s hook, and cut-boundary PNG frames for visual QA
python -B scripts/video_tools.py qa-frames <video.mp4> --out <project>/qa/v1 --cuts 1.5,4.2 --hook-check

# 5. Compress an edited demo video to <= 6 MB web MP4 + poster JPG for examples/
python -B scripts/video_tools.py pack-demo <edit.mp4> --slug apparel-drop-demo --max-mb 5.5
```

### `starter-sfx` Kit Contents
`whoosh_soft.wav`, `impact_deep.wav`, `tap_dry_a.wav`, `tap_dry_b.wav`, `spray_mist.wav`, `riser_short.wav`, `shimmer_tail.wav`, and `sfx-peaks.json` (with measured peak seconds and 30fps/60fps frame offsets).

---

## Delivery & QA Standards

- **12 Non-Negotiable Laws** ([`SKILL.md`](./SKILL.md)): Zero linear easing, 2–3 property entrances, 5-layer visual stack, deterministic PRNG (`mulberry32`), `fps`/`beatF(n)` derived timing, phrase-boundary speech cuts, dual-offset SFX sync, non-destructive versioning, and mandatory frame-by-frame QA.
- **Dual Social Delivery**: Export `final_with_bgm.mp4`, `final_no_bgm_sfx_only.mp4`, `sfx_track.wav`, and `cover_9x16.jpg`.
- **Loudness Targets** ([`references/editing-and-audio.md`](./references/editing-and-audio.md)): `-14.0 LUFS` (`9:16` Reels/TikTok/Shorts) or `-16.0 LUFS` (`16:9` YouTube/Web) with True Peak `≤ -1.5 dBTP`.

---

## Installation as an Agent Skill

Clone or copy this repository into your project's `.agents/skills/` folder:

```bash
git clone https://github.com/nomanarshad4/Video-Editing-Skill.git .agents/skills/video-editing-skill
```
