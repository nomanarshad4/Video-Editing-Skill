# Video Editing & Brand Creative Skill

Production grade AI video editing, Remotion / HyperFrames motion graphics, FFmpeg cutting, and `9:16` / `4:5` / `16:9` creative templates with deterministic QA.

- **Live Demo:** https://nomanarshad4.github.io/Video-Editing-Skill/
- **Styleframe Sandbox:** https://nomanarshad4.github.io/Video-Editing-Skill/assets/styleframe.html

---

## Workflow

```mermaid
flowchart LR
    classDef dark fill:#18181b,stroke:#3f3f46,color:#eceae4,rx:8,ry:8
    classDef accent fill:#7f1d24,stroke:#a33840,color:#f3ede0,rx:8,ry:8
    classDef gate fill:#27272a,stroke:#71717a,color:#f4f4f5,rx:8,ry:8

    A["1. Hygiene<br/>VFR → CFR"]:::dark --> B["2. Theme<br/>60/30/10"]:::dark --> C["3. Motion<br/>5-Layer Stack"]:::dark --> D["4. Audio<br/>Beat + SFX"]:::dark --> E{"5. QA Pass?"}:::gate
    E -- "Yes" --> F["6. Dual Export<br/>BGM + SFX"]:::accent
    E -- "Fix" --> C
```

---

## Why Use It

| Problem | Solved By |
| :--- | :--- |
| **Lip-sync drift** | `inspect` flags mobile VFR; single-pass CFR (`30`/`60fps`, `48 kHz`) |
| **Generic AI motion** | Zero linear easing, 5-layer filmic stack, hard `9:16` / `4:5` / `16:9` safe zones |
| **Off-beat audio** | `beatF(n)` grid, `1.28f` AAC priming offset, `-14` / `-16 LUFS` targets |
| **Blind exports** | Mandatory `qa-frames` hook & cut-strip inspection + dual BGM/SFX-only delivery |

---

## Quick Start

```bash
# Install into your project
git clone https://github.com/nomanarshad4/Video-Editing-Skill.git .agents/skills/video-editing-skill

# Preflight, inspect raw clips, extract QA frames, or pack <= 6 MB demo reels
python -B scripts/video_tools.py preflight
python -B scripts/video_tools.py inspect <media_dir> --out source-inventory.json
python -B scripts/video_tools.py qa-frames <video.mp4> --out qa/v1 --cuts 1.5,4.2 --hook-check
python -B scripts/video_tools.py pack-demo <edit.mp4> --slug apparel-drop-demo --max-mb 5.5
```

---

## Key Files

- [`SKILL.md`](./SKILL.md) — 12 non-negotiable laws & 6-step workflow
- [`assets/`](./assets/) — `theme.ts`, `theme.css`, `motion.js`, `styleframe.html` (Cinema Noir, Obsidian, Editorial, Crimson Zine)
- [`references/`](./references/) — Motion templates, brand/collab rules, cutting & audio QA
- [`examples/`](./examples/) — Web-ready demo reels (`demos.json` + [`README.md`](./examples/README.md))
- [`scripts/video_tools.py`](./scripts/video_tools.py) — Zero-dependency Python CLI
