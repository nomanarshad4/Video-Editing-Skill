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

  /**
   * Theme-aware palettes for the subtle cursor fire & burst FX.
   * Editorial uses normal/multiply-friendly terracotta embers so it stays crisp on light paper.
   */
  const FIRE_PALETTES = Object.freeze({
    cinemaNoir: Object.freeze({
      blend: "lighter",
      core: "255, 244, 212",
      mid: "223, 200, 139",
      warm: "217, 104, 40",
      cool: "184, 46, 46",
      fade: "110, 18, 22",
      sparkHot: "245, 224, 162",
      sparkCool: "217, 94, 40",
      ring: "223, 200, 139",
      alphaScale: 1,
    }),
    obsidian: Object.freeze({
      blend: "lighter",
      core: "248, 245, 240",
      mid: "218, 148, 140",
      warm: "184, 66, 70",
      cool: "136, 36, 40",
      fade: "72, 16, 18",
      sparkHot: "236, 234, 228",
      sparkCool: "194, 78, 82",
      ring: "236, 234, 228",
      alphaScale: 0.95,
    }),
    editorial: Object.freeze({
      blend: "source-over",
      core: "186, 62, 40",
      mid: "166, 52, 57",
      warm: "120, 44, 42",
      cool: "52, 44, 42",
      fade: "24, 23, 22",
      sparkHot: "166, 52, 57",
      sparkCool: "48, 42, 40",
      ring: "166, 52, 57",
      alphaScale: 0.65,
    }),
    crimsonZine: Object.freeze({
      blend: "lighter",
      core: "248, 242, 228",
      mid: "232, 198, 142",
      warm: "214, 138, 76",
      cool: "116, 152, 198",
      fade: "60, 95, 140",
      sparkHot: "243, 237, 224",
      sparkCool: "138, 174, 218",
      ring: "243, 237, 224",
      alphaScale: 0.95,
    }),
  });

  /**
   * Full-viewport theme-aware subtle cursor fire trail + optional click burst target.
   */
  function mountCursorFireFX(opts) {
    if (typeof window === "undefined" || typeof document === "undefined") return function noop() {};
    const cfg = opts || {};
    const canvas = cfg.canvas || document.getElementById("fireCanvas");
    const trigger = cfg.burstTarget || null;
    if (!canvas) return function noop() {};
    const ctx = canvas.getContext("2d");
    if (!ctx) return function noop() {};

    const flames = [];
    const embers = [];
    const rings = [];
    let rafId = 0;
    let igniteTimer = null;
    let hasPointer = false;
    let lastX = 0;
    let lastY = 0;
    const rand = mulberry32(cfg.seed || 1337);

    function reducedMotion() {
      return Boolean(
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    }

    function activePalette() {
      const mode = document.documentElement.getAttribute("data-mode") || "cinemaNoir";
      return FIRE_PALETTES[mode] || FIRE_PALETTES.cinemaNoir;
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function ensureRunning() {
      if (!rafId) rafId = requestAnimationFrame(step);
    }

    function spawnTrail(x1, y1, x2, y2) {
      if (reducedMotion()) return;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist < 2) return;

      const pal = activePalette();
      const steps = Math.min(8, Math.max(1, Math.ceil(dist / 7)));
      const velX = clamp(dx * 0.14, -3.5, 3.5);
      const velY = clamp(dy * 0.14, -3.5, 3.5);

      for (let s = 0; s < steps; s += 1) {
        const t = (s + 1) / steps;
        const px = x1 + dx * t;
        const py = y1 + dy * t;

        flames.push({
          x: px + (rand() - 0.5) * 4,
          y: py + (rand() - 0.5) * 4,
          vx: velX * 0.32 + (rand() - 0.5) * 0.65,
          vy: velY * 0.22 - (0.65 + rand() * 1.35),
          r: 6.5 + rand() * 6.5,
          life: 0.9,
          decay: 0.032 + rand() * 0.02,
          wobble: rand() * Math.PI * 2,
          subtle: true,
          pal: pal,
        });

        if (rand() > 0.64) {
          embers.push({
            x: px,
            y: py,
            px: px,
            py: py,
            vx: velX * 0.45 + (rand() - 0.5) * 1.6,
            vy: velY * 0.35 - (0.85 + rand() * 1.5),
            size: 0.9 + rand() * 1.1,
            life: 0.85,
            decay: 0.028 + rand() * 0.02,
            hot: rand() > 0.4,
            pal: pal,
          });
        }
      }

      if (flames.length > 220) flames.splice(0, flames.length - 220);
      if (embers.length > 160) embers.splice(0, embers.length - 160);
      ensureRunning();
    }

    function spawnBurst(x, y) {
      if (trigger) {
        trigger.classList.remove("is-ignited");
        void trigger.offsetWidth;
        trigger.classList.add("is-ignited");
        clearTimeout(igniteTimer);
        igniteTimer = setTimeout(function () {
          trigger.classList.remove("is-ignited");
        }, 240);
      }

      if (reducedMotion()) return;
      const pal = activePalette();
      rings.push({ x: x, y: y, r: 10, maxR: 135, life: 1, pal: pal });

      for (let i = 0; i < 22; i += 1) {
        const spread = (rand() - 0.5) * 34;
        flames.push({
          x: x + spread * 0.6,
          y: y + (rand() - 0.5) * 18,
          vx: (rand() - 0.5) * 1.8,
          vy: -(1.9 + rand() * 3.6),
          r: 12 + rand() * 15,
          life: 1,
          decay: 0.022 + rand() * 0.018,
          wobble: rand() * Math.PI * 2,
          subtle: false,
          pal: pal,
        });
      }

      for (let i = 0; i < 34; i += 1) {
        const angle = rand() * Math.PI * 2;
        const speed = 2.0 + rand() * 6.0;
        embers.push({
          x: x,
          y: y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (1.2 + rand() * 2.0),
          size: 1.0 + rand() * 1.7,
          life: 1,
          decay: 0.016 + rand() * 0.018,
          hot: rand() > 0.35,
          pal: pal,
        });
      }

      ensureRunning();
    }

    function step() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const currentPal = activePalette();
      ctx.save();
      ctx.globalCompositeOperation = currentPal.blend;

      for (let i = rings.length - 1; i >= 0; i -= 1) {
        const rg = rings[i];
        rg.life -= 0.048;
        if (rg.life <= 0) {
          rings.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(rg.life, 3);
        const radius = rg.r + (rg.maxR - rg.r) * ease;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(" + rg.pal.ring + ", " + (rg.life * 0.45).toFixed(3) + ")";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      for (let i = flames.length - 1; i >= 0; i -= 1) {
        const f = flames[i];
        f.life -= f.decay;
        if (f.life <= 0) {
          flames.splice(i, 1);
          continue;
        }
        f.wobble += 0.16;
        f.x += f.vx + Math.sin(f.wobble) * (f.subtle ? 0.55 : 0.8);
        f.y += f.vy;
        f.vx *= 0.96;
        f.vy *= 0.982;
        f.r *= f.subtle ? 0.968 : 0.98;

        const rad = Math.max(1.5, f.r);
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad);
        const a = f.life * (f.subtle ? 0.78 : 1) * f.pal.alphaScale;
        if (f.life > 0.6) {
          grad.addColorStop(0, "rgba(" + f.pal.core + ", " + (a * 0.68).toFixed(3) + ")");
          grad.addColorStop(0.38, "rgba(" + f.pal.mid + ", " + (a * 0.46).toFixed(3) + ")");
          grad.addColorStop(0.72, "rgba(" + f.pal.warm + ", " + (a * 0.3).toFixed(3) + ")");
          grad.addColorStop(1, "rgba(" + f.pal.cool + ", 0)");
        } else {
          grad.addColorStop(0, "rgba(" + f.pal.warm + ", " + (a * 0.58).toFixed(3) + ")");
          grad.addColorStop(0.5, "rgba(" + f.pal.cool + ", " + (a * 0.34).toFixed(3) + ")");
          grad.addColorStop(1, "rgba(" + f.pal.fade + ", 0)");
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = embers.length - 1; i >= 0; i -= 1) {
        const e = embers[i];
        e.life -= e.decay;
        if (e.life <= 0) {
          embers.splice(i, 1);
          continue;
        }
        e.px = e.x;
        e.py = e.y;
        e.vx *= 0.96;
        e.vy = e.vy * 0.96 - 0.08;
        e.x += e.vx;
        e.y += e.vy;

        ctx.beginPath();
        ctx.moveTo(e.px, e.py);
        ctx.lineTo(e.x, e.y);
        const rgb = e.hot ? e.pal.sparkHot : e.pal.sparkCool;
        ctx.strokeStyle = "rgba(" + rgb + ", " + (e.life * e.pal.alphaScale).toFixed(3) + ")";
        ctx.lineWidth = Math.max(0.6, e.size * e.life);
        ctx.lineCap = "round";
        ctx.stroke();
      }

      ctx.restore();

      if (flames.length || embers.length || rings.length) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    }

    function onMove(event) {
      const x = event.clientX;
      const y = event.clientY;
      if (!hasPointer) {
        hasPointer = true;
        lastX = x;
        lastY = y;
        return;
      }
      spawnTrail(lastX, lastY, x, y);
      lastX = x;
      lastY = y;
    }

    function onLeave() {
      hasPointer = false;
    }

    function onTriggerClick(event) {
      spawnBurst(event.clientX, event.clientY);
    }

    function onTriggerKey(event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const r = trigger.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height / 2);
      }
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("resize", resize);
    if (trigger) {
      trigger.addEventListener("click", onTriggerClick);
      trigger.addEventListener("keydown", onTriggerKey);
    }
    resize();

    return function destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("resize", resize);
      if (trigger) {
        trigger.removeEventListener("click", onTriggerClick);
        trigger.removeEventListener("keydown", onTriggerKey);
      }
    };
  }

  return Object.freeze({
    THEME: THEME,
    FIRE_PALETTES: FIRE_PALETTES,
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
    mountCursorFireFX: mountCursorFireFX,
  });
});
