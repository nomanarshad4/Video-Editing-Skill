---
name: video-editing-skill
description: >-
  End-to-end AI video editing, motion graphics, short-form Reels/Shorts/TikTok,
  product promos, and editorial 4:5/9:16 social posts tailored for Kafka (كافكا)
  — a White/Red/Black clothing (jackets, caps, pants, tees, sweatshirts) and
  accessories (fragrances, testers, totes) brand. Use whenever the user asks to
  edit raw footage, build a product promo, drop reel, or pop-up/collab launch
  post, create stylized illustrated teasers or fragrance/accessory showcases,
  add beat-synced motion graphics or word-synced captions in Remotion/HyperFrames/FFmpeg,
  design sound effects and BGM sync, produce talking-head/UGC ads or covers, or
  fix a video or social post that looks generic, cluttered, or out of sync.
---

# Video Editing & Brand Creative Skill — Kafka (كافكا)

Lean, production-grade editing, motion-graphics, and editorial social-post workflow for **Kafka (`كافكا`)** — White / Red / Black streetwear & fragrances.

## 1. Brand System (60 / 30 / 10 — Always Enforced)

Copy [theme.ts](./assets/theme.ts) into `src/theme.ts` for every Remotion project (or import [theme.css](./assets/theme.css) + [motion.js](./assets/motion.js) for HyperFrames / HTML styleframes). Never inline hex colors or easings.

| Mode | Canvas (60%) | Surface (30%) | Primary Ink | Accent (10% — Restrained) |
| :--- | :--- | :--- | :--- | :--- |
| **Obsidian Drop** *(Apparel drops, caps, night scents)* | `#0A0A0A` | `#141416` / `#1C1C20` | `#F5F5F5` | `#DC2626` (MAX 1 per frame) |
| **Editorial Gallery** *(Clean lookbooks, white tees, minimal scents)* | `#F7F6F3` | `#EAE8E3` / `#111111` | `#0D0D0D` | `#DC2626` (MAX 1 per frame) |
| **Crimson Zine** *(Pop-ups, collabs, 4:5 illustrated posters & teasers)* | `#9E111B` (matte grained) | `#8A0D16` waves / `#F3EDE0` cutout | `#F3EDE0` cream | `≤ 10%` muted partner tint (e.g. `#325A96`) |
| **Cinema Noir** *(Director reels, launch trailers, atmospheric showcases)* | `#060506` (crimson aura) | `#0D0B0C` / `#141112` | `#F4F2EE` ivory / `#F2D27A` gold | `#D9292E` hairlines & CTA chevron |

- **One Focal Point & Low Saturation**: Never glow >1 element in bright Red; for zine posters/collabs keep saturation calm/matte and partner accents `≤ 10%`.
- **Collab & Poster Hygiene**: Compact circular `كافكا × Partner` lockup in top-left corner; always signal apparel/scents visually; **no boxed detail bars**, **no filler announcement lines**, and **no unconfirmed hours** (see [brand-and-collabs.md](./references/brand-and-collabs.md)).
- **No Raw Platform Emojis**: Replace full-color emojis with monochrome or Brand Red SVGs.
- **9:16 Safe Zone (`1080×1920`)**: Keep critical text, logos, and captions inside `y: 260–1480px`, `x: 72–920px`.
- **Category Pacing**:
  - **Apparel Drops / Caps**: Snappy (`18–22f` @30fps, `bezier(0.16, 1, 0.3, 1)`), `1.1–1.5s` beat-synced cuts.
  - **Fragrances / Scents**: Editorial Luxury (`40–48f`, `bezier(0.4, 0, 0.2, 1)`, overshoot `≤ 1.02`), `0.8s` pre-reveal silence.
  - **Talking-Head / UGC**: Direct cuts (`0.1s` start, `1.1–1.4s` shots), dark-boxed captions, `1.0× / 1.18× / 1.32×` punch-ins.

---

## 2. The 12 Non-Negotiable Laws

1. **Zero Linear Easing**: Every `interpolate()` uses a named bezier or `spring()` with `extrapolateLeft/Right: "clamp"`.
2. **2–3 Property Entrances & Faster Exits**: Animate `opacity + translateY + scale` together, stagger siblings by `3–6f`, exit faster (`~10f`).
3. **5-Layer Visual Stack**: `BgMesh` → `Assets` → `Type/UI` → `Color Grade` → `Procedural Grain + Vignette`. Never flat solid backgrounds.
4. **Every Frame Lives**: Still photos get alternating Ken Burns (`1.0 → 1.08`), video uses `<OffthreadVideo>`, holds `> 2s` breathe subtly.
5. **Deterministic Rendering**: Ban `Math.random()` / `Date.now()`; use seeded `mulberry32`.
6. **Derived Timing**: Drive all timing from `useVideoConfig().fps` or `beatF(n)` — never raw magic frame numbers.
7. **Phrase-Boundary Cuts Only**: Cut speech dead air (`> 0.2s`) **between** phrases, never mid-phrase; keep `40–80ms` consonant decay.
8. **Lock Visuals Before SFX Pinning**: Pick BGM first, lock cuts, then pin real/foley SFX with dual-offset compensation. Never double over baked synth audio.
9. **Cost Gate on Paid APIs**: Quote credits/cost and get `"yes"` before running paid AI video/image/voice generation.
10. **Non-Destructive Versioning**: Output `renders/v1_draft.mp4`, `v2_reviewed.mp4`, `final_with_bgm.mp4`; never overwrite earlier drafts.
11. **Dual Social Delivery**: When BGM is used, render **both** `final_with_bgm.mp4` and `final_no_bgm_sfx_only.mp4` (via `bgm` prop) + `sfx_track.wav`.
12. **Mandatory Verify Loop**: Never ship blind — extract key + cut-boundary frames, visually inspect, verify loudness (`-14` / `-16 LUFS`), fix, re-render.

---

## 3. Workflow & Modes

Pick mode from user intent: **Template** (use a preset from [motion-and-brand.md](./references/motion-and-brand.md)), **Autonomous** (run end-to-end without pausing except on paid APIs), or **Guided** (confirm brief → copy & customize [assets/styleframe.html](./assets/styleframe.html) → storyboard before coding).

1. **Preflight & Media Hygiene**:
   ```powershell
   python -B .agents/skills/video-editing-skill/scripts/video_tools.py preflight
   python -B .agents/skills/video-editing-skill/scripts/video_tools.py inspect <raw_media_dir> --out <project>/source-inventory.json
   ```
   Normalize any flagged mobile VFR clips to CFR (`30`/`60fps`, `48 kHz` stereo) before cutting. Track used clips in `footage-ledger.json` so no B-roll repeats.
2. **Storyboard & Style**: Load [motion-and-brand.md](./references/motion-and-brand.md) for product presets, components, and cover rules. For pop-up/collab announcements, stylized illustrated `4:5` posters, or partner guidelines, load [brand-and-collabs.md](./references/brand-and-collabs.md). For talking-head/UGC or audio/beat-sync, load [editing-and-audio.md](./references/editing-and-audio.md).
3. **Build**: Keep one `src/theme.ts` and one `src/timeline.ts` (`SHOTS`, `CAPTIONS`, `SFX_CUES`). Check 2 stills per shot via `npx remotion still` while building.
4. **Sound & Mix**: Prefer real foley/SFX. Need clean placeholder WAVs?
   ```powershell
   python -B .agents/skills/video-editing-skill/scripts/video_tools.py starter-sfx --out <project>/public/audio/sfx
   ```
5. **QA & Inspect** (mandatory):
   ```powershell
   python -B .agents/skills/video-editing-skill/scripts/video_tools.py qa-frames <video.mp4> --out <project>/qa/v1 --cuts 1.5,4.2 --hook-check
   ```
   Inspect every PNG with `read_file` against the checklist in [editing-and-audio.md](./references/editing-and-audio.md). For full campaign promos, run a fresh-context subagent QA pass.
6. **Deliver & Learn**: Export `final_with_bgm.mp4`, `final_no_bgm_sfx_only.mp4`, `sfx_track.wav`, and `cover_9x16.jpg`. Log any user edit preferences into `<project>/brand-notes.md` so notes never repeat.

---

## 4. Managed Files

- [assets/theme.ts](./assets/theme.ts) — Kafka (`كافكا`) Obsidian, Editorial & Crimson Zine tokens, fonts, springs, easings, safe zones (Remotion / TypeScript).
- [assets/theme.css](./assets/theme.css) — CSS custom properties for all 3 brand modes, 5-layer visual stack, safe-zone presets, packaging UI, and GPU-only keyframes (HTML / HyperFrames).
- [assets/motion.js](./assets/motion.js) — Zero-dependency JS theme tokens, `mulberry32`, non-linear bezier & spring solvers, beat-sync & dual-offset SFX clock, and DOM motion helpers.
- [assets/styleframe.html](./assets/styleframe.html) — Interactive Guided-mode static styleframe & HyperFrames motion sandbox (`9:16` / `4:5` / `16:9`).
- [references/brand-and-collabs.md](./references/brand-and-collabs.md) — Kafka identity, collab restraint rules, 6-layer Crimson Zine poster system, `4:5` pipeline, active partner log.
- [references/motion-and-brand.md](./references/motion-and-brand.md) — Copy-paste Remotion components, packaging kit, 5 product/collab templates, cover spec.
- [references/editing-and-audio.md](./references/editing-and-audio.md) — Talking-head cutting, captions, beat-sync math, foley palette, loudness & QA checklist (video + static).
- [scripts/video_tools.py](./scripts/video_tools.py) — Unified CLI (`preflight`, `inspect`, `qa-frames`, `starter-sfx`).
