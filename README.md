# Video Editing Skill

Production grade AI video editing, Remotion / HyperFrames motion graphics, FFmpeg cutting, and `9:16` / `4:5` / `16:9` creative templates with deterministic QA.

- **Live Demo:** https://nomanarshad4.github.io/Video-Editing-Skill/
- **Styleframe Sandbox:** https://nomanarshad4.github.io/Video-Editing-Skill/assets/styleframe.html

---

## Showcase

### Hero & Floating Navigation
![Video Editing Skill Hero](./assets/previews/showcase-hero.png)

### 4-Step Workflow Cards
![4-Step Fanned Workflow Cards](./assets/previews/showcase-cards.png)

### Themes, Safe Zones & CLI Toolkit
![Themes, Safe Zones and CLI Toolkit](./assets/previews/showcase-toolkit.png)

### Live Styleframe Sandbox
![Interactive Styleframe Sandbox](./assets/previews/styleframe-sandbox.png)

---

## Workflow Graph

```mermaid
flowchart LR
    classDef dark fill:#141213,stroke:#3f3f46,color:#eae7e0,rx:8,ry:8
    classDef accent fill:#7a2125,stroke:#b83b3f,color:#eae7e0,rx:8,ry:8
    classDef gate fill:#1e1c1d,stroke:#dfc88b,color:#dfc88b,rx:8,ry:8

    A["01 Prep<br/>VFR → CFR"]:::dark --> B["02 Motion<br/>5-Layer Stack"]:::dark --> C["03 Audio<br/>Beat + SFX"]:::dark --> D{"04 QA Pass?"}:::gate
    D -- "Yes" --> E["Dual Export<br/>BGM + SFX"]:::accent
    D -- "Fix v2+" --> B
```

## Workflow Table

| Stage | What It Does | Tool / Standard | Output |
| :--- | :--- | :--- | :--- |
| **01 · Prep** | Checks raw clips and fixes frame rates so audio stays in sync | `video_tools.py inspect` · CFR `30/60fps` `48 kHz` | `source-inventory.json` + clean clips |
| **02 · Motion** | Applies calm themes, smooth non-linear curves, and safe zones | `theme.ts` · `theme.css` · `motion.js` · `styleframe.html` | Versioned `v1_draft.mp4` |
| **03 · Audio** | Aligns cuts to the beat with balanced ducking and crisp SFX | `beatF(n)` · `starter-sfx` · `1.28f` AAC priming fix | Synced mix + `sfx_track.wav` |
| **04 · Export** | Audits hook & cut frames and verifies stereo loudness | `video_tools.py qa-frames` · `-14 / -16 LUFS` | Dual BGM & SFX-only MP4 + cover |

---

## Install

```bash
git clone https://github.com/nomanarshad4/Video-Editing-Skill.git .agents/skills/video-editing-skill
```

Full rules, motion tokens, and CLI reference live in [`SKILL.md`](./SKILL.md), [`assets/`](./assets/), [`references/`](./references/), and [`scripts/video_tools.py`](./scripts/video_tools.py).
