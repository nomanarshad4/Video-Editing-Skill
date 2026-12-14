# Short-Form Editing, Audio / Beat-Sync & QA Gates

Read this file when cutting talking-head/UGC footage, designing captions,
syncing BGM/SFX, or running pre-delivery QA.

---

## 1. Short-Form & Talking-Head Cutting Rules

- **Opening**: Speech or hero motion starts within **`0.1s`** (zero "Hey guys", zero slow intro logos). First visual cut lands at **`0.6–1.0s`** on the first charged word.
- **Rhythm**: Average shot `1.1–1.4s` (up to `2.8s` for editorial); trigger a new visual event every `3–5s` in the first 30s; never leave `> 3s` static.
- **Retakes & Breath Phrases**:
  - Keep the last clean full take; only join takes where both sides are silent.
  - Trim dead air between phrases down to `< 0.18–0.20s`, **preserving natural `0.20–0.40s` beats** after commas/list markers.
  - **Never cut inside a phrase** (even for fillers unless silent on both sides), and pad cut-outs by **`+50–80ms`** so final consonants never clip.
  - **Never fade the last spoken word.**
- **Single-Pass Lip Sync**: Never encode segments separately and concat (drifts ~1f per join). Normalize VFR→CFR first (`ffmpeg -vsync cfr -r 30 -ar 48000 -ac 2`), then cut in a single pass.
- **B-Roll Priority**: Real brand video → macro unboxing/texture → animated `SpecCard`/`CompareWipe` → product photo with Ken Burns → AI video (`≤ 2.5s` clips, only if user-approved). Use each B-roll shot **once per reel** (`footage-ledger.json`).

### Red / White / Black Caption Rules
- `1–3 words` per chunk (or `≤ 14` CJK chars), split on phrase boundaries, hard-swapping **2 frames early**.
- **One unified container** across the whole reel: `background: rgba(10,10,10,0.84)`, `border: 1px solid rgba(255,255,255,0.16)`, `borderRadius: 10px`, `padding: 8px 18px` (readable over white tees AND dark studios).
- Default ink `#F5F5F5`; highlight `25–35%` of power chunks in **Brand Red (`#DC2626`)**.
- **Position**: On horizontal seam (`y ≈ 880px`) in split screen; over upper chest (`y ≈ 1220–1360px`) in punch-ins. **NEVER over speaker's mouth/chin**, especially in `0.0–2.5s`.

---

## 2. Beat-Sync Math & Real Foley Sound Design

### Beat Grid (`src/timeline.ts`)
Pick BGM first, measure BPM + first downbeat `SOURCE_BEAT0`, then anchor all cuts and SFX via one clock:
```ts
export const FPS = 30;
export const SOURCE_BEAT0 = 0.24;          // Measured first downbeat (sec)
export const BEAT_INT = 60 / 128;          // Seconds per beat
export const OUTPUT_AUDIO_OFFSET_SEC = 0;  // Set only after render backtest
export const beatT = (n: number) => SOURCE_BEAT0 + OUTPUT_AUDIO_OFFSET_SEC + n * BEAT_INT;
export const beatF = (n: number) => Math.round(beatT(n) * FPS);
export const localBeat = (shot: { from: number }, n: number) => beatF(n) - shot.from;
```
- Dense cuts → `beatF(n)`. Isolated hero slam / bottle drop → exact measured transient. Cap full-screen beat slams at **`≤ 3` per reel**.

### Category Foley Palette (Real Recorded Audio Preferred)
- **Apparel**: Heavy cotton rustle, zipper pull, soft air whoosh, damped cloth thud.
- **Fragrance / Scents**: Real atomizer mist spray (`psssht`), heavy glass cap click on marble, warm sub-bass swell, airy shimmer.
- **Caps / Accessories**: Snapback plastic click, camera shutter flash, soft brim tap, dry micro-click.
- **Avoid**: Sci-fi laser zaps, cartoon pitch-drop plops, whoosh on every cut, or identical machine-gun clicks (alternate 2–3 samples stepping volume `0.38 → 0.30 → 0.24`).
- **Pre-Reveal Silence**: Drop BGM/SFX to near-silence for **`0.6–1.0s`** right before a bottle reveal, price drop, or final slam.

### Dual-Offset SFX Sync Compensation
Compensate both the audio file's internal peak lag (`PEAK_F`, auto-measured in `sfx-peaks.json`) and AAC encoder priming (`~1.28f` @30fps):
```ts
const OUTPUT_AUDIO_OFFSET_F = 1.28;
export const sfxFrom = (targetPeakF: number, peakF: number) =>
  Math.max(0, Math.round(targetPeakF - peakF - OUTPUT_AUDIO_OFFSET_F));
```
- Never layer real SFX over baked synthetic audio (replace cleanly; mute presenter video track whenever laying a separate voice stem).

### Mixing, Loudness & Dual Delivery
- Duck BGM **`11–18 dB`** under voiceover; lift `+3–4 dB` during visual holds.
- **Stereo Master Targets** (measure on the final encoded stereo MP4):
  - **9:16 Reels / TikTok / Shorts**: **`-14.0 LUFS`**, True Peak **`≤ -1.5 dBTP`**.
  - **16:9 YouTube / Web**: **`-16.0 LUFS`**, True Peak **`≤ -1.5 dBTP`**.
  ```powershell
  ffmpeg -i renders/final_with_bgm.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null -
  ```
- Export **`final_with_bgm.mp4`**, **`final_no_bgm_sfx_only.mp4`** (pass `--props=props-nobgm.json` on Windows PowerShell, never inline JSON quotes), and **`sfx_track.wav`**.
- **Honest Reporting**: Since an agent cannot listen with human ears, report measured LUFS, true peak, stream sync, and flag 2–3 timestamps for user listening check.

---

## 3. Mandatory Pre-Delivery QA Checklist

Run `video_tools.py qa-frames` (or `npx remotion still`), inspect **every** PNG via `read_file`, and verify before delivering (use a clean-context subagent review for full campaigns):

- [ ] **Palette**: Obsidian, Editorial, or Crimson Zine locked; `≤ 1` bright Brand Red focal/glow element per frame (`≤ 10%` muted partner tint in collabs); low-saturation filmic balance; zero raw color emojis.
- [ ] **Motion**: Zero linear easing; clamped interpolations; 2–3 property staggered entrances; faster exits; 5-layer stack; Ken Burns on stills; hero holds `≥ 15–30f` & outro `≥ 1.0s`.
- [ ] **Static Posters / AI Illustrations**: Exact target dimensions (`1080×1350` for `4:5` feed, `1080×1920` for `9:16`); zero typos; accurate `كافكا` calligraphy & circular partner crest; clean anatomy (strictly 2 arms/hands); zero paper-cutout-to-letter optical fusion; unboxed clean metadata.
- [ ] **Safe Zones & Captions**: All text inside safe zone (`y: 260–1480`, `x: 72–920` for 9:16); dark caption box readable on white & dark footage; nothing over mouth/chin in `0–2.5s`; `TextBehind` subject `< 60%` frame.
- [ ] **Cuts & Assets**: Zero 1-frame black flashes on cut-boundary strips; zero duplicate B-roll shots; clean full MP4 decode (`ffmpeg -v error -i <mp4> -f null -`).
- [ ] **Audio**: Speech unclipped & unfaded; video/audio durations match `< 40ms`; beat/SFX sync verified; stereo LUFS & dBTP within target; dual BGM + no-BGM renders + `sfx_track.wav` saved.
