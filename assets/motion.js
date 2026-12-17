/**
 * assets/motion.js — Zero-dependency JavaScript theme, motion physics,
 * beat-sync clock, and HyperFrames / HTML styleframe runtime.
 *
 * Parity target: assets/theme.ts + references/motion-and-brand.md + references/editing-and-audio.md
 * Works both in browsers (window.VideoSkillMotion) and Node/CommonJS (module.exports).
 *
 * Laws enforced:
 *   - Deterministic PRNG (mulberry32) — never Math.random()
 *   - Non-linear bezier & spring easing only — linear UI easing forbidden
 *   - GPU-only transform + opacity animations
 *   - Exact end-snap on PriceRoll (p >= 0.995)
 *   - Dual-offset SFX sync compensation (default 1.28f @30fps AAC priming)
 */

(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.VideoSkillMotion = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const THEME = Object.freeze({
    obsidian: Object.freeze({
      bg: "#0A0A0A",
      bgAlt: "#141416",
      surface: "#1C1C20",
      border: "rgba(255, 255, 255, 0.12)",
      text: "#F5F5F5",
      textDim: "#A1A1AA",
      primary: "#DC2626",
      primaryDeep: "#991B1B",
      glow: "rgba(220, 38, 38, 0.36)",
      captionBg: "rgba(10, 10, 10, 0.84)",
      captionBorder: "rgba(255, 255, 255, 0.16)",
    }),
    editorial: Object.freeze({
      bg: "#F7F6F3",
      bgAlt: "#EAE8E3",
      surface: "#111111",
      border: "rgba(13, 13, 13, 0.14)",
      text: "#0D0D0D",
      textDim: "#52525B",
      primary: "#DC2626",
      primaryDeep: "#991B1B",
      glow: "rgba(220, 38, 38, 0.24)",
      captionBg: "rgba(10, 10, 10, 0.88)",
      captionBorder: "rgba(255, 255, 255, 0.18)",
    }),
    crimsonZine: Object.freeze({
      bg: "#9E111B",
      bgAlt: "#8A0D16",
      cutoutPaper: "#F3EDE0",
      ink: "#1A1817",
      text: "#F3EDE0",
      textDim: "rgba(243, 237, 224, 0.78)",
      primary: "#DC2626",
      partnerAccent: "#325A96",
      captionBg: "rgba(26, 24, 23, 0.86)",
      captionBorder: "rgba(243, 237, 224, 0.22)",
    }),
    cinemaNoir: Object.freeze({
      bg: "#060506",
      bgAlt: "#0D0B0C",
      surface: "#141112",
      border: "rgba(185, 36, 42, 0.34)",
      text: "#F4F2EE",
      textDim: "#9E9794",
      gold: "#F2D27A",
      primary: "#D9292E",
      primaryDeep: "#7F1419",
      aura: "rgba(155, 22, 28, 0.36)",
      captionBg: "rgba(6, 5, 6, 0.88)",
      captionBorder: "rgba(185, 36, 42, 0.42)",
    }),
    fonts: Object.freeze({
      display: "Clash Display",
      displayZine: "Rubik Mono One",
      editorial: "Cormorant Garamond",
      body: "Inter",
      caption: "Montserrat",
      mono: "JetBrains Mono",
    }),
    ease: Object.freeze({
      out: Object.freeze({ css: "cubic-bezier(0.16, 1, 0.3, 1)", points: Object.freeze([0.16, 1, 0.3, 1]) }),
      luxury: Object.freeze({ css: "cubic-bezier(0.4, 0, 0.2, 1)", points: Object.freeze([0.4, 0, 0.2, 1]) }),
      inOut: Object.freeze({ css: "cubic-bezier(0.83, 0, 0.17, 1)", points: Object.freeze([0.83, 0, 0.17, 1]) }),
      in: Object.freeze({ css: "cubic-bezier(0.7, 0, 0.84, 0)", points: Object.freeze([0.7, 0, 0.84, 0]) }),
    }),
    spring: Object.freeze({
      snappy: Object.freeze({ damping: 14, stiffness: 165, mass: 0.6 }),
      smooth: Object.freeze({ damping: 22, stiffness: 95, mass: 1.0 }),
      luxury: Object.freeze({ damping: 28, stiffness: 65, mass: 1.2 }),
      bouncy: Object.freeze({ damping: 12, stiffness: 175, mass: 0.7 }),
    }),
    safeZones: Object.freeze({
      reels916: Object.freeze({
        width: 1080,
        height: 1920,
        top: 260,
        bottom: 440,
        left: 72,
        right: 160,
        splitSeamY: 880,
      }),
      feed45: Object.freeze({
        width: 1080,
        height: 1350,
        top: 100,
        bottom: 100,
        left: 72,
        right: 72,
      }),
      landscape169: Object.freeze({
        width: 1920,
        height: 1080,
        top: 80,
        bottom: 100,
        left: 120,
        right: 120,
      }),
    }),
    pacing: Object.freeze({
      snappyFrames: 20, // 18-22f @30fps
      luxuryFrames: 44, // 40-48f @30fps
      exitFrames: 10,   // ~8-12f @30fps
      staggerFrames: 4, // 3-6f @30fps
    }),
  });

  // --- 1. Deterministic PRNG (Law #5) ----------------------------------------

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function next() {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // --- 2. Non-Linear Bezier & Spring Physics (Laws #1, #2) -------------------

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function cubicBezier(x1, y1, x2, y2) {
    function sampleX(t) {
      return ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t;
    }
    function sampleY(t) {
      return ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t;
    }
    function slopeX(t) {
      return (3 * (1 - 3 * x2 + 3 * x1) * t + 2 * (3 * x2 - 6 * x1)) * t + 3 * x1;
    }

    return function ease(x) {
      const target = clamp(x, 0, 1);
      if (target === 0 || target === 1) return target;
      let t = target;
      for (let i = 0; i < 6; i += 1) {
        const dx = sampleX(t) - target;
        const s = slopeX(t);
        if (Math.abs(dx) < 1e-6) break;
        if (Math.abs(s) < 1e-6) break;
        t = clamp(t - dx / s, 0, 1);
      }
      return sampleY(t);
    };
  }

  const EASING_FNS = Object.freeze({
    out: cubicBezier.apply(null, THEME.ease.out.points),
    luxury: cubicBezier.apply(null, THEME.ease.luxury.points),
    inOut: cubicBezier.apply(null, THEME.ease.inOut.points),
    in: cubicBezier.apply(null, THEME.ease.in.points),
  });

  /**
   * Clamped non-linear interpolation (defaults to THEME.ease.out).
   */
  function interpolate(input, inputRange, outputRange, easingKey) {
    const inStart = inputRange[0];
    const inEnd = inputRange[1];
    const outStart = outputRange[0];
    const outEnd = outputRange[1];
    const raw = inEnd === inStart ? 1 : (input - inStart) / (inEnd - inStart);
    const t = clamp(raw, 0, 1);
    const easeFn =
      typeof easingKey === "function"
        ? easingKey
        : EASING_FNS[easingKey || "out"] || EASING_FNS.out;
    return outStart + (outEnd - outStart) * easeFn(t);
  }

  /**
   * Analytical damped spring solver matching Remotion's { damping, stiffness, mass }.
   */
  function springValue(opts) {
    const frame = opts.frame || 0;
    const fps = opts.fps || 30;
    const preset =
      typeof opts.config === "string"
        ? THEME.spring[opts.config] || THEME.spring.snappy
        : opts.config || THEME.spring.snappy;

    if (frame <= 0) return 0;

    const t = frame / fps;
    const m = preset.mass;
    const k = preset.stiffness;
    const c = preset.damping;
    const omega0 = Math.sqrt(k / m);
    const zeta = c / (2 * Math.sqrt(k * m));

    if (zeta < 1) {
      const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
      const decay = Math.exp(-zeta * omega0 * t);
      return (
        1 -
        decay *
          (Math.cos(omegaD * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(omegaD * t))
      );
    }

    if (Math.abs(zeta - 1) < 1e-4) {
      return 1 - Math.exp(-omega0 * t) * (1 + omega0 * t);
    }

    const s1 = -omega0 * (zeta - Math.sqrt(zeta * zeta - 1));
    const s2 = -omega0 * (zeta + Math.sqrt(zeta * zeta - 1));
    return 1 - (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s2 - s1);
  }

  // --- 3. Beat-Sync & Dual-Offset SFX Math (Laws #6, #8) ---------------------

  function createBeatClock(opts) {
    const fps = (opts && opts.fps) || 30;
    const bpm = (opts && opts.bpm) || 128;
    const sourceBeat0 = opts && typeof opts.sourceBeat0 === "number" ? opts.sourceBeat0 : 0.24;
    const outputAudioOffsetSec =
      opts && typeof opts.outputAudioOffsetSec === "number" ? opts.outputAudioOffsetSec : 0;
    const beatInterval = 60 / bpm;

    function beatT(n) {
      return sourceBeat0 + outputAudioOffsetSec + n * beatInterval;
    }

    function beatF(n) {
      return Math.round(beatT(n) * fps);
    }

    function localBeat(shot, n) {
      return beatF(n) - (shot.from || 0);
    }

    return Object.freeze({
      fps: fps,
      bpm: bpm,
      beatInterval: beatInterval,
      beatT: beatT,
      beatF: beatF,
      localBeat: localBeat,
    });
  }

  /**
   * Dual-offset SFX cue placement: compensates both SFX peak lag and AAC priming (~1.28f @30fps).
   */
  function sfxFrom(targetPeakF, peakF, outputAudioOffsetF) {
    const aacOffset = typeof outputAudioOffsetF === "number" ? outputAudioOffsetF : 1.28;
    return Math.max(0, Math.round(targetPeakF - peakF - aacOffset));
  }

  /**
   * HyperFrames GSAP Slot Guard: prevents 1-frame black flashes at sub-composition end.
   */
  function hyperframesSlotGuard(gsapTimeline, slotDurationSec) {
    if (gsapTimeline && typeof gsapTimeline.to === "function") {
      gsapTimeline.to({}, { duration: slotDurationSec }, 0);
    }
    return gsapTimeline;
  }

  // --- 4. Browser / HTML Styleframe Helpers ----------------------------------

  function applyBrandMode(mode, target) {
    const valid = THEME[mode] ? mode : "obsidian";
    const el = target || (typeof document !== "undefined" ? document.documentElement : null);
    if (el) {
      el.setAttribute("data-mode", valid);
    }
    return valid;
  }

  function applyAspectRatio(ratio, target) {
    const valid = THEME.safeZones[ratio] ? ratio : "reels916";
    if (target) {
      target.setAttribute("data-ratio", valid);
    }
    return THEME.safeZones[valid];
  }

  /**
   * Multi-property staggered entrance (opacity + translateY + scale, transform/opacity only).
   */
  function animateEntrance(elements, opts) {
    const cfg = opts || {};
    const list = Array.isArray(elements)
      ? elements
      : elements && typeof elements.length === "number"
        ? Array.from(elements)
        : elements
          ? [elements]
          : [];

    const preset = cfg.preset === "luxury" ? "luxury" : "snappy";
    const duration =
      typeof cfg.durationMs === "number"
        ? cfg.durationMs
        : preset === "luxury"
          ? 1467
          : 667;
    const staggerMs = typeof cfg.staggerMs === "number" ? cfg.staggerMs : 133;
    const distance = typeof cfg.distance === "number" ? cfg.distance : preset === "luxury" ? 18 : 28;
    const startScale = preset === "luxury" ? 0.98 : 0.95;
    const easing = preset === "luxury" ? THEME.ease.luxury.css : THEME.ease.out.css;

    return list.map(function (el, idx) {
      if (!el || typeof el.animate !== "function") return null;
      return el.animate(
        [
          { opacity: 0, transform: "translate3d(0, " + distance + "px, 0) scale(" + startScale + ")" },
          { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
        ],
        {
          duration: duration,
          delay: idx * staggerMs,
          easing: easing,
          fill: "both",
        }
      );
    });
  }

  /**
   * Exact-snap numeric counter roll (PriceRoll / NumberSpike).
   */
  function animatePriceRoll(el, opts) {
    if (!el || typeof requestAnimationFrame !== "function") return function noop() {};
    const cfg = opts || {};
    const fromValue = typeof cfg.fromValue === "number" ? cfg.fromValue : 0;
    const toValue = typeof cfg.toValue === "number" ? cfg.toValue : 100;
    const durationMs = typeof cfg.durationMs === "number" ? cfg.durationMs : 800;
    const prefix = cfg.prefix || "";
    const suffix = cfg.suffix || "";
    const easeFn = EASING_FNS[cfg.easing || "out"] || EASING_FNS.out;

    let rafId = 0;
    const start = performance.now();

    function tick(now) {
      const raw = clamp((now - start) / Math.max(1, durationMs), 0, 1);
      const p = easeFn(raw);
      const val = p >= 0.995 || raw >= 1 ? toValue : Math.round(fromValue + (toValue - fromValue) * p);
      el.textContent = prefix + val + suffix;
      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    return function cancel() {
      cancelAnimationFrame(rafId);
    };
  }

  /**
   * Subtle deterministic frame driver for BgMesh glow drift + procedural grain jitter.
   */
  function driveAmbientStack(frameEl, fps) {
    if (!frameEl || typeof requestAnimationFrame !== "function") return function noop() {};
    const targetFps = fps || 30;
    const grainEl = frameEl.querySelector(".ve-layer-grain");
    const meshEl = frameEl.querySelector(".ve-layer-bg");
    let frame = 0;
    let lastTime = performance.now();
    let rafId = 0;
    const stepMs = 1000 / targetFps;

    function tick(now) {
      if (now - lastTime >= stepMs) {
        lastTime = now;
        frame += 1;

        if (grainEl) {
          const gx = ((frame * 37) % 120) - 60;
          const gy = ((frame * 53) % 120) - 60;
          grainEl.style.backgroundPosition = gx + "px " + gy + "px";
        }

        if (meshEl && frameEl.getAttribute("data-mode") !== "crimsonZine") {
          const dx = Math.sin(frame / 55) * 48;
          const dy = Math.cos(frame / 70) * 38;
          const px = (50 + dx * 0.25).toFixed(2);
          const py = (35 + dy * 0.25).toFixed(2);
          meshEl.style.backgroundImage =
            "radial-gradient(circle at " + px + "% " + py + "%, var(--ve-mesh-glow) 0%, transparent 56%)";
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return function stop() {
      cancelAnimationFrame(rafId);
    };
  }

  return Object.freeze({
    THEME: THEME,
    EASING_FNS: EASING_FNS,
    mulberry32: mulberry32,
    clamp: clamp,
    cubicBezier: cubicBezier,
    interpolate: interpolate,
    springValue: springValue,
    createBeatClock: createBeatClock,
    sfxFrom: sfxFrom,
    hyperframesSlotGuard: hyperframesSlotGuard,
    applyBrandMode: applyBrandMode,
    applyAspectRatio: applyAspectRatio,
    animateEntrance: animateEntrance,
    animatePriceRoll: animatePriceRoll,
    driveAmbientStack: driveAmbientStack,
  });
});
