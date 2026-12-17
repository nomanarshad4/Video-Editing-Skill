# Motion Craft, Components & Brand Templates

Read this file when building Remotion / HyperFrames product promos, motion
graphics, drop reels, or cover frames.

---

## 1. Typography & Safe-Zone Specs

| Element | Fonts (Google / Fontshare) | Weight | Tracking / Leading | 9:16 (1080w) | 16:9 (1920w) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Drop / Hero Display** | `Clash Display` / `Bebas Neue` / `Anton` | 700–800 | `-0.03em` / `1.02` | `84–136px` | `110–164px` |
| **Zine / Collab Display** | `Rubik Mono One` / `Bowlby One` / bulbous retro | 800–900 | `-0.04em` / `0.92` | `96–152px` | `120–176px` |
| **Fragrance / Luxury Serif** | `Cormorant Garamond` / `Playfair Display` | 500–600 | `-0.01em` / `1.08` | `72–112px` | `96–144px` |
| **Body / Specs** | `Inter` / `Space Grotesk` | 400–600 | `0.02em` / `1.3` | `32–44px` | `36–48px` |
| **Prices / Counters** | `JetBrains Mono` (`tabular-nums`) | 500–700 | `0.06em` / `1.1` | `28–42px` | `32–44px` |
| **Captions** | `Montserrat ExtraBold` (ALL CAPS) | 800 | `0.01em` / `1.15` | `58–64px` | `50–56px` |

- Always load fonts via `@remotion/google-fonts` or `@font-face` + `staticFile()`.
- Use **pixel `gap`** (`gap: 36`) around large headlines—never `em` (resolves to parent `16px`).
- Animate `transform` and `opacity` only—never `top`/`left`/`width`/`height`.
- **HyperFrames & HTML Styleframe Kit**: For browser/HyperFrames compositions or Guided-mode styleframe sign-off, load `../assets/theme.css` (3-mode CSS variables, 5-layer visual stack, safe zones, packaging components, GPU-only keyframes) and `../assets/motion.js` (`THEME`, `mulberry32`, non-linear `interpolate`/`springValue`, `createBeatClock`, `sfxFrom`, `animateEntrance`, `animatePriceRoll`, `hyperframesSlotGuard`), starting from `../assets/styleframe.html`.
- **HyperFrames Slot Guard**: End every GSAP sub-composition timeline with
  `tl.to({}, { duration: SLOT_DURATION }, 0)` (or `VideoSkillMotion.hyperframesSlotGuard(tl, SLOT_DURATION)`) to prevent 1-frame black flashes.

---

## 2. Core Copy-Paste Remotion Components

### Deterministic PRNG (`mulberry32`)
```ts
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
```

### 5-Layer Stack (`BgMesh`, `Grade`, `Grain`, `Vignette`)
```tsx
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export const BgMesh: React.FC<{ mode?: "dark" | "light" }> = ({ mode = "dark" }) => {
  const frame = useCurrentFrame();
  const dx = Math.sin(frame / 55) * 48;
  const dy = Math.cos(frame / 70) * 38;
  const base = mode === "dark" ? theme.obsidian.bg : theme.editorial.bg;
  const glow = mode === "dark" ? "rgba(220, 38, 38, 0.16)" : "rgba(220, 38, 38, 0.08)";
  return (
    <AbsoluteFill
      style={{
        backgroundColor: base,
        backgroundImage: `radial-gradient(circle at ${50 + dx * 0.25}% ${35 + dy * 0.25}%, ${glow} 0%, transparent 55%)`,
      }}
    />
  );
};

export const Grade: React.FC<{ mode?: "dark" | "light" }> = ({ mode = "dark" }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      mixBlendMode: "multiply",
      background:
        mode === "dark"
          ? "linear-gradient(180deg, rgba(10,10,10,0.18) 0%, rgba(220,38,38,0.05) 50%, rgba(10,10,10,0.28) 100%)"
          : "linear-gradient(180deg, rgba(247,246,243,0.08) 0%, rgba(13,13,13,0.06) 100%)",
    }}
  />
);

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.055 }) => {
  const frame = useCurrentFrame();
  const svg = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='220' height='220' filter='url(#n)' opacity='0.55'/></svg>`
  );
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity,
        mixBlendMode: "overlay",
        backgroundImage: `url("data:image/svg+xml,${svg}")`,
        backgroundPosition: `${((frame * 37) % 120) - 60}px ${((frame * 53) % 120) - 60}px`,
      }}
    />
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.65 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);
```

### Multi-Property Entrance, Ken Burns & Exact-Snap Price Roll
```tsx
import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export const Entrance: React.FC<{
  delay?: number;
  distance?: number;
  preset?: "snappy" | "smooth" | "luxury";
  children: React.ReactNode;
}> = ({ delay = 0, distance = 28, preset = "snappy", children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring[preset] });
  const c = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  return (
    <div style={{
      opacity: interpolate(p, [0, 1], [0, 1], c),
      transform: `translateY(${interpolate(p, [0, 1], [distance, 0], c)}px) scale(${interpolate(p, [0, 1], [0.95, 1], c)})`,
    }}>
      {children}
    </div>
  );
};

export const KenBurns: React.FC<{ src: string; direction?: "in" | "out"; zoom?: number }> = ({
  src, direction = "in", zoom = 1.08,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const c = { easing: theme.ease.inOut, extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const scale = interpolate(frame, [0, durationInFrames], direction === "in" ? [1, zoom] : [zoom, 1], c);
  const panX = interpolate(frame, [0, durationInFrames], [0, direction === "in" ? -18 : 18], c);
  return <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale}) translateX(${panX}px)` }} />;
};

export const PriceRoll: React.FC<{ fromValue: number; toValue: number; delay?: number; frames?: number; prefix?: string }> = ({
  fromValue, toValue, delay = 0, frames = 24, prefix = "$",
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, frames], [0, 1], { easing: theme.ease.out, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const val = p >= 0.995 ? toValue : Math.round(fromValue + (toValue - fromValue) * p); // exact end snap
  return <span style={{ fontVariantNumeric: "tabular-nums" }}>{prefix}{val}</span>;
};
```

---

## 3. Brand Packaging Components

One signature technique acts as hero at most once per video:

- **`TextBehind`**: 3-layer composite (original → giant bold white/red title → matted foreground PNG/WebM alpha). Subject must occupy `< 60%` of frame so background text reads clearly.
- **`SpecCard`**: Dark translucent card (`#141416`, `1px` light edge, red dot) for garment GSM (`420 GSM`), cap specs (`6-PANEL`), or fragrance notes (`TOP / HEART / BASE`), staggered `4f` per row.
- **`NumberSpike`**: Scarcity (`ONLY 100 PCS`), longevity (`12H EXTRAIT`), or price drop; pair with `0.6–0.8s` pre-reveal silence.
- **`CompareWipe`**: Crisp hairline wipe across Black / White / Red colorways or styling before/after.
- **`FlashCut`**: 2–3f crisp flash on kick/snare beat (`≤ 3` full-screen slams per reel).
- **`CalloutPill`**: Thin `1px` animated leader line pointing to stitching, hardware, or bottle cap.
- **`PunchInHost`**: Hard-cut `1.0× / 1.18× / 1.32×` speaker jumps on sentence boundaries.
- **`LogoLockup`**: Mark (`0–0.6s`) → wordmark (`0.4–1.1s`) → red CTA pill → calm stillness hold (`≥ 1.0–1.5s`).

---

## 4. Reusable Brand Templates (9:16 · 1080×1920 · 30fps)

| Template | Dur | Canvas / Motion | Shot Blueprint |
| :--- | :--- | :--- | :--- |
| **`apparel-drop`** | 18s | Obsidian / Snappy (beat-sync) | `0–2s` `TextBehind` drop title → `2–6.5s` 3 beat-synced fit `FlashCut`s → `6.5–10.5s` `SpecCard` (420 GSM, fit, stitch) → `10.5–14.5s` `0.6s` silence + `NumberSpike` (scarcity/date) → `14.5–18s` `LogoLockup` hold |
| **`fragrance-mood`** | 20s | Obsidian or Editorial / Luxury | `0–3s` slow bottle silhouette `KenBurns` → `3–7s` `0.8s` silence + atomizer spray reveal + italic serif name → `7–13s` `SpecCard` olfactory pyramid (Top/Heart/Base) → `13–16.5s` `TextBehind` (`12H EXTRAIT`) → `16.5–20s` bottle hero + `LogoLockup` |
| **`cap-accessory-macro`** | 15s | Obsidian / Snappy (beat-sync) | `0–2s` 3 rapid macro crops (brim → crest → clasp) → `2–6.5s` `CalloutPill` texture specs → `6.5–11.5s` `CompareWipe` (Black / White / Red colorways) → `11.5–15s` `LogoLockup` + CTA |
| **`ugc-talking-head`** | 35–45s | Real footage + Obsidian pills | `0–3s` Split-screen hook (product top `y:0–880`, speaker bottom) → `3–10s` tactile proof B-roll → `10–28s` 3 benefits alternating full B-roll (50%) / split (35%) / punch-ins (15%) → `28–38s` styled wear-shot payoff + CTA |
| **`collab-popup-zine`** | 12–15s | Crimson Zine / Out-Layers (`9:16` or `4:5`) | `0–1.5s` Matte crimson waves + top-left `كافكا × Partner` stamp → `1.5–4s` Giant chunky cream `KAFKA / POP-UP` slam → `4–9s` Angular paper-cutout illustrated character pop-in over Line 2 with subtle floating steam/Ken Burns → `9–12s` Unboxed `VISIT OUR STALL` + Date/Location slide-up over lower foreground → `12–15s` Calm stillness hold |

---

## 5. Cover Frame & Optional AI Studio Prompt

- **Cover Spec (`cover_9x16.jpg` / `cover_4x5.jpg`)**: Clean unobstructed hero frame + top/bottom dark vignette (`rgba(0,0,0,0.65)`) + uppercase kicker (`DROP 04 · CAPS`) + bold white headline (`≤ 6 words`, readable at 320px width) + single Brand Red pill (`OUT NOW`). Optionally splice as first `0.5s` (shifting audio `+0.5s`).
- **AI Studio Plate Skeleton** *(only when real footage is unavailable; keep terms identical across a set)*:
  > `[product], luxury streetwear editorial photography, matte obsidian black studio, subtle crimson red rim light, crisp white key light, shallow depth of field, 35mm film grain, no text, no watermark, 9:16`
