# Interactive Showcase, Styleframes & Web Motion Craft

Read this file when building or refining interactive HTML styleframes, GitHub Pages video showcases, motion sandboxes, or visual `README.md` galleries.

---

## 1. Calm Cinema Noir System & Multi-Theme Discipline

Avoid loud neon saturation across web UI chrome. Prefer matte, calm palettes with one restrained accent role:

| Theme (`data-mode`) | Canvas | Surface | Ink / Display | Accent / Script |
| :--- | :--- | :--- | :--- | :--- |
| **`cinemaNoir`** *(default)* | `#070607` | `#0C0B0C` / `#141213` | `#EAE7E0` / `#DFC88B` gold | `#B83B3F` crimson / `#C96D34` copper script |
| **`obsidian`** | `#0B0B0D` | `#121215` / `#19191D` | `#ECEAE4` | `#B84246` muted crimson |
| **`editorial`** | `#F3F1EC` | `#EAE7E0` / `#FAF9F6` | `#181716` | `#A63439` / `#B55928` |
| **`crimsonZine`** | `#6B1820` | `#5A131A` / `#4B0F15` | `#F3EDE0` | `#3C5F8C` (`<= 10%`) / `#E09C5A` |

- Copy density: keep card copy to **1–2 short plain-English lines** and avoid technical jargon walls.
- Reserve champagne gold (`#DFC88B`) for main display headings, active states, and the highlighted brand mark; keep card titles crisp ivory (`#EAE7E0`) and resting card buttons dark matte charcoal (gold on hover).

---

## 2. Signature Typography & Floating Navigation

- **Overlapping Display Pairing (`.ve-overlap-title`):**
  - Top block: `Anton` uppercase (`line-height: 0.92`, `color: var(--gold)`).
  - Overlapping script: `Alex Brush` slanted (`margin-top: -0.32em`, `margin-left: 0.12em`, `transform: rotate(-2.5deg)`, `color: var(--script)` with subtle backdrop shadow for readability).
- **Floating Frosted Numbered Navigation:**
  - No solid top navbar strip: float transparently over the hero with a soft frosted gradient shade (`::before`) on scroll so page content stays readable underneath.
  - Left: double-chevron mark + highlighted site name (`VIDEO EDITING` bold gold + `SKILL` lighter ivory) in `--font-nav: "Nura", "Bruno Ace", "Syncopate", sans-serif`.
  - Right: sharp `0px` frosted translucent boxes (`backdrop-filter: blur(12px)`, `gap: 6px`), each showing an uppercase label left + quiet mono index (`01`, `02`, `03`, `04`) right. Use the exact same box style for section filter bars.

---

## 3. Fanned Card Deck & 2-Stage Interaction

For 3–6 workflow or template cards on desktop (`> 768px`), arrange portrait `16px`-rounded cards with a subtle top specular highlight (`height: 80px`, `opacity: 0.3`) inside a centered relative stage:

- **Resting fan math** (`half = (N - 1) / 2`, `t = (i - half) / half`):
  - `x = t * min(half * (cardW - 18), (stageW - cardW - 24) / 2)` (`~18px` overlap per pair)
  - `y = t² * 20` (parabolic arch)
  - `rotate = 9.5 * t` deg (`z-index = i + 1`)
- **2-Stage interaction** (`transition: transform 380ms cubic-bezier(0.22, 1, 0.36, 1)`):
  - **Hover:** `y - 12px`, `scale(1.025)`, keep resting `rotate`, `z-index: 40`, highlight border in gold. Neighbors stay stationary.
  - **Click card body:** `y - 20px`, straighten to `rotate(0deg)`, `scale(1.05)`, `z-index: 60`; auto-reset to resting fan on `pointerleave` (ignore clicks on inner links/buttons).
- **Mobile (`<= 768px`):** Fall back cleanly to a 1-column stack keeping the `16px` rounded specular card shape.

---

## 4. Full-Viewport Theme-Aware Cursor Fire FX & Styleframe Hygiene

- **Cursor Fire FX (`VideoSkillMotion.mountCursorFireFX` in `assets/motion.js`):**
  - Mount a single viewport-fixed `<canvas id="fireCanvas">` (`position: fixed; inset: 0; pointer-events: none; z-index: 80`) so subtle `7–14px` curling flame wisps and sparks follow normal pointer movement across the entire page without requiring click-and-hold, plus an optional click burst on `#focalFrame` / `#styleframe`.
  - Read `document.documentElement.dataset.mode` dynamically so colors shift live with the theme — using `"lighter"` additive blending on dark modes (`cinemaNoir`, `obsidian`, `crimsonZine`) and `"source-over"` terracotta-charcoal ember ink on light `editorial` paper. Stop `requestAnimationFrame` when idle and respect `prefers-reduced-motion`.
- **Styleframe Sandbox (`assets/styleframe.html`) Hygiene:**
  - Always scope `[data-ratio="..."]` to `.ve-frame[data-ratio="..."]` in `assets/theme.css` so aspect-ratio toggle buttons never stretch.
  - Default **Safe Guides to OFF** on load (`#safeOverlay hidden` + `applySafeGuides(false)`) so the frame opens clean and users opt into overlays on demand.
  - Use textless geometric/optical background plates so foreground typography stays strictly inside safe bounds with zero text collision.

---

## 5. Lightweight Web Demos & Visual `README.md`

- Compress finished edits to `<= 6 MB` (`H.264 +faststart` + auto-extracted poster JPG) into `examples/` using:
  ```powershell
  python -B scripts/video_tools.py pack-demo <edit.mp4> --slug apparel-drop-demo --max-mb 5.5
  ```
  Then set `"status": "ready"` in `examples/demos.json` to switch that card to a native HTML5 `<video>` player.
- Keep `README.md` visual and scannable: lead with live links and `1440px` headless Chrome screenshots (`assets/previews/*.png`, visually verified via `read_file`), followed by one compact horizontal Mermaid workflow graph, a 4-row workflow table, and the install command.
