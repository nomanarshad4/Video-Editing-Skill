# Edited Video Demos (`examples/`)

This folder holds lightweight, web-optimized (`≤ 6 MB`) edited showcase videos so visitors can watch real proof directly on the GitHub Pages site (`index.html`) and in `README.md` without bloating `git clone`.

## How to Add an Edited Video

1. Compress your finished edit to `≤ 6 MB` (H.264 `yuv420p`, `+faststart`, `48 kHz` stereo AAC) and auto-extract its poster frame using the built-in CLI:

   ```powershell
   python -B scripts/video_tools.py pack-demo path/to/your_edit.mp4 --slug apparel-drop-demo --max-mb 5.5
   ```

   This generates:
   - `examples/apparel-drop-demo.mp4`
   - `examples/apparel-drop-demo_poster.jpg`

2. Open `examples/demos.json`, set `"status": "ready"` on the matching entry (or add a new object to `"demos"`), and update the `title`, `lufs`, `summary`, and `proofPoints`.
3. Commit and push — the **Demo Reels Gallery** on `index.html` automatically switches that card to a native HTML5 `<video>` player.
