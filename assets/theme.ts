// theme.ts — Single source of truth for Kafka (كافكا) brand videos & social posts.
// Copy this file into `src/theme.ts` for every new Remotion project.
// NEVER inline hex colors, easings, or spring configs inside components.

import { Easing } from "remotion";

export const theme = {
  // Mode A: Obsidian Drop (dark streetwear drops, caps, night fragrances)
  obsidian: {
    bg: "#0A0A0A",
    bgAlt: "#141416",
    surface: "#1C1C20",
    border: "rgba(255, 255, 255, 0.12)",
    text: "#F5F5F5",
    textDim: "#A1A1AA",
    primary: "#DC2626", // Kafka Red — MAX 1 hero/glowing element per frame
    primaryDeep: "#991B1B",
    glow: "rgba(220, 38, 38, 0.36)",
    captionBg: "rgba(10, 10, 10, 0.84)",
    captionBorder: "rgba(255, 255, 255, 0.16)",
  },

  // Mode B: Editorial Gallery (clean white tees, minimalist fragrance, studio lookbooks)
  editorial: {
    bg: "#F7F6F3",
    bgAlt: "#EAE8E3",
    surface: "#111111",
    border: "rgba(13, 13, 13, 0.14)",
    text: "#0D0D0D",
    textDim: "#52525B",
    primary: "#DC2626", // Kafka Red — MAX 1 hero/glowing element per frame
    primaryDeep: "#991B1B",
    glow: "rgba(220, 38, 38, 0.24)",
    captionBg: "rgba(10, 10, 10, 0.88)",
    captionBorder: "rgba(255, 255, 255, 0.18)",
  },

  // Mode C: Crimson Zine (pop-ups, brand collabs, illustrated 4:5 posters & launch teasers)
  // Low-saturation matte textured crimson + vintage cream + max ~5-10% muted partner accent.
  crimsonZine: {
    bg: "#9E111B",          // Matte vintage crimson canvas (never neon/oversaturated)
    bgAlt: "#8A0D16",       // Subtle organic contour wave tone
    cutoutPaper: "#F3EDE0", // Hand-cut angular paper-sticker border & primary cream ink
    ink: "#1A1817",         // Warm charcoal illustration linework
    text: "#F3EDE0",
    textDim: "rgba(243, 237, 224, 0.78)",
    primary: "#DC2626",     // Kafka crest red
    partnerAccent: "#325A96", // Restrained muted partner tint (e.g. Caffinity blue — <=10% frame)
    captionBg: "rgba(26, 24, 23, 0.86)",
    captionBorder: "rgba(243, 237, 224, 0.22)",
  },

  // Mode D: Cinema Noir (reference editorial theme — pitch obsidian + diffused crimson aura + champagne gold)
  cinemaNoir: {
    bg: "#060506",
    bgAlt: "#0D0B0C",
    surface: "#141112",
    border: "rgba(185, 36, 42, 0.34)",
    hairline: "rgba(255, 255, 255, 0.08)",
    text: "#F4F2EE",
    textDim: "#9E9794",
    gold: "#F2D27A",        // Warm champagne gold — display headlines, brand mark, flush CTA
    primary: "#D9292E",     // Crisp cinema crimson — chevron tab, active reticle, hairline focus
    primaryDeep: "#7F1419",
    aura: "rgba(155, 22, 28, 0.36)",
    telemetry: "rgba(215, 68, 72, 0.56)",
    captionBg: "rgba(6, 5, 6, 0.88)",
    captionBorder: "rgba(185, 36, 42, 0.42)",
  },

  fonts: {
    display: "Clash Display",        // Drop headlines (or Bebas Neue / Anton / Syne)
    displayZine: "Rubik Mono One",   // Chunky bulbous retro-modern zine posters (or Shrikhand / Bowlby One)
    editorial: "Cormorant Garamond", // Fragrance / luxury italic accents
    body: "Inter",                   // Clean unboxed dates, locations, specs & UI labels
    caption: "Montserrat",           // ExtraBold 800 ALL CAPS short-form captions
    mono: "JetBrains Mono",          // GSM specs, prices, drop countdowns (tabular-nums)
  },

  // Non-linear curves only. Linear interpolation is forbidden.
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),     // Snappy streetwear / drop entrances
    luxury: Easing.bezier(0.4, 0, 0.2, 1),   // Editorial fragrance slow reveals
    inOut: Easing.bezier(0.83, 0, 0.17, 1),  // Camera moves & Ken Burns
    in: Easing.bezier(0.7, 0, 0.84, 0),      // Fast exits (~8-12f)
  },

  spring: {
    snappy: { damping: 14, stiffness: 165, mass: 0.6 }, // Apparel drops, caps, captions
    smooth: { damping: 22, stiffness: 95, mass: 1.0 },  // Cards, layouts, accessories
    luxury: { damping: 28, stiffness: 65, mass: 1.2 },  // Fragrance bottles, editorial holds
    bouncy: { damping: 12, stiffness: 175, mass: 0.7 }, // Price spikes, logo stamps
  },

  safeZones: {
    reels916: {
      width: 1080,
      height: 1920,
      top: 260,
      bottom: 440,
      left: 72,
      right: 160, // Clears right-side Instagram/TikTok action buttons
      splitSeamY: 880,
    },
    feed45: {
      width: 1080,
      height: 1350,
      top: 100,
      bottom: 100,
      left: 72,
      right: 72,
    },
    landscape169: {
      width: 1920,
      height: 1080,
      top: 80,
      bottom: 100,
      left: 120,
      right: 120,
    },
  },
} as const;

export type BrandMode = "obsidian" | "editorial" | "crimsonZine" | "cinemaNoir";
