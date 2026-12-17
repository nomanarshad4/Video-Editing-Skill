#!/usr/bin/env python3
"""
Unified zero-dependency CLI utility for video-editing-skill.

Subcommands:
  preflight    Check local toolchain (python, node, npm, ffmpeg, ffprobe, whisper).
  inspect      Scan raw media folder -> source-inventory.json (hashes, fps, VFR flags).
  qa-frames    Extract overview, 0-2.5s hook, and cut-boundary PNG frames via ffmpeg.
  starter-sfx  Generate deterministic 48kHz stereo starter SFX WAVs + sfx-peaks.json.
  pack-demo    Compress an edited video to <= 6 MB web MP4 + poster JPG for examples/.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import platform
import shutil
import struct
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any

SR = 48000
VIDEO_EXTS = {".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi"}
AUDIO_EXTS = {".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg"}
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".avif"}

TOOLS = [
    ("python", ["python", "python3"], ["--version"], False, "winget install Python.Python.3.12", "brew install python", "sudo apt install python3"),
    ("node", ["node"], ["--version"], False, "winget install OpenJS.NodeJS.LTS", "brew install node", "nvm install --lts"),
    ("npm", ["npm", "npm.cmd"], ["--version"], False, "Included with Node.js LTS", "Included with Node.js", "Included with Node.js"),
    ("ffmpeg", ["ffmpeg"], ["-version"], False, "winget install Gyan.FFmpeg", "brew install ffmpeg", "sudo apt install ffmpeg"),
    ("ffprobe", ["ffprobe"], ["-version"], False, "Included with Gyan.FFmpeg", "Included with ffmpeg", "Included with ffmpeg"),
    ("whisper", ["whisper-cli", "whisper", "faster-whisper"], ["--help"], True, "pip install openai-whisper", "brew install whisper-cpp", "pip install openai-whisper"),
]


# --- 1. PREFLIGHT ------------------------------------------------------------

def cmd_preflight(args: argparse.Namespace) -> int:
    sys_name = platform.system().lower()
    results = []
    for name, bins, vargs, optional, win_h, mac_h, lin_h in TOOLS:
        path = next((shutil.which(b) for b in bins if shutil.which(b)), None)
        hint = win_h if "windows" in sys_name else (mac_h if "darwin" in sys_name else lin_h)
        if not path:
            results.append({"name": name, "status": "missing", "optional": optional, "install_hint": hint})
            continue
        ver = "available"
        try:
            p = subprocess.run([path, *vargs], capture_output=True, text=True, timeout=10, check=False)
            lines = (p.stdout or p.stderr or "").strip().splitlines()
            if lines:
                ver = lines[0].strip()[:110]
        except Exception as exc:
            ver = f"unknown ({exc})"
        results.append({"name": name, "status": "ok", "optional": optional, "path": path, "version": ver})

    missing = [r["name"] for r in results if r["status"] != "ok" and not r["optional"]]
    payload = {"platform": platform.platform(), "ready": not missing, "missing_required": missing, "tools": results}

    if args.json:
        print(json.dumps(payload, indent=2))
    else:
        print(f"Preflight ({payload['platform']})")
        print("-" * 68)
        for r in results:
            tag = "OK  " if r["status"] == "ok" else ("OPT " if r["optional"] else "MISS")
            info = r.get("version") if r["status"] == "ok" else f"Install: {r['install_hint']}"
            print(f"[{tag}] {r['name']:<8} | {info}")
        print("-" * 68)
        print("All core tools ready." if not missing else f"Missing required: {', '.join(missing)}")
    return 0


# --- 2. MEDIA INSPECT --------------------------------------------------------

def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def _parse_rate(rate: str | None) -> float | None:
    if not rate or rate in ("0/0", "N/A"):
        return None
    if "/" in rate:
        n, d = rate.split("/", 1)
        try:
            return round(float(n) / float(d), 4) if float(d) else None
        except ValueError:
            return None
    try:
        return round(float(rate), 4)
    except ValueError:
        return None


def cmd_inspect(args: argparse.Namespace) -> int:
    root = Path(args.media_dir).resolve()
    if not root.exists():
        print(f"ERROR: Directory not found: {root}", file=sys.stderr)
        return 1

    ffprobe = shutil.which("ffprobe")
    exts = VIDEO_EXTS | AUDIO_EXTS | IMAGE_EXTS
    files = sorted(p for p in root.rglob("*") if p.is_file() and p.suffix.lower() in exts)
    assets: list[dict[str, Any]] = []

    for p in files:
        ext = p.suffix.lower()
        kind = "video" if ext in VIDEO_EXTS else ("audio" if ext in AUDIO_EXTS else "image")
        entry: dict[str, Any] = {"file": str(p), "name": p.name, "kind": kind, "size_bytes": p.stat().st_size, "sha256": _sha256(p)}
        if ffprobe:
            proc = subprocess.run([ffprobe, "-v", "error", "-show_format", "-show_streams", "-of", "json", str(p)],
                                  capture_output=True, text=True, timeout=20, check=False)
            if proc.returncode == 0:
                data = json.loads(proc.stdout)
                fmt = data.get("format", {})
                streams = data.get("streams", [])
                entry["duration_sec"] = round(float(fmt["duration"]), 3) if fmt.get("duration") else None
                vs = next((s for s in streams if s.get("codec_type") == "video"), None)
                aus = next((s for s in streams if s.get("codec_type") == "audio"), None)
                if vs:
                    avg_fps, r_fps = _parse_rate(vs.get("avg_frame_rate")), _parse_rate(vs.get("r_frame_rate"))
                    is_vfr = bool(avg_fps and r_fps and abs(avg_fps - r_fps) > 0.25)
                    entry["video"] = {
                        "codec": vs.get("codec_name"), "width": vs.get("width"), "height": vs.get("height"),
                        "avg_fps": avg_fps, "nominal_fps": r_fps, "is_vfr_suspected": is_vfr,
                    }
                    if is_vfr:
                        entry["action_required"] = "Normalize VFR -> CFR working copy before editing."
                if aus:
                    entry["audio"] = {
                        "codec": aus.get("codec_name"),
                        "sample_rate": int(aus["sample_rate"]) if aus.get("sample_rate") else None,
                        "channels": aus.get("channels"),
                    }
            else:
                entry["probe_error"] = (proc.stderr or "ffprobe failed").strip()
        assets.append(entry)

    vfr = [a["name"] for a in assets if a.get("video", {}).get("is_vfr_suspected")]
    report = {"source_dir": str(root), "ffprobe_used": bool(ffprobe), "total_assets": len(assets), "vfr_files": vfr, "assets": assets}
    out_text = json.dumps(report, indent=2)
    if args.out:
        out_p = Path(args.out)
        out_p.parent.mkdir(parents=True, exist_ok=True)
        out_p.write_text(out_text, encoding="utf-8")
        print(f"Wrote inventory ({len(assets)} assets, {len(vfr)} VFR warnings) -> {out_p}")
    else:
        print(out_text)
    return 0


# --- 3. QA FRAME EXTRACTION --------------------------------------------------

def _extract_png(ffmpeg: str, video: Path, t: float, out_png: Path) -> bool:
    p = subprocess.run([ffmpeg, "-y", "-v", "error", "-ss", f"{max(0.0, t):.4f}", "-i", str(video), "-frames:v", "1", str(out_png)],
                       capture_output=True, text=True, timeout=20, check=False)
    return p.returncode == 0 and out_png.exists()


def cmd_qa_frames(args: argparse.Namespace) -> int:
    ffmpeg, ffprobe = shutil.which("ffmpeg"), shutil.which("ffprobe")
    if not ffmpeg or not ffprobe:
        print("ERROR: ffmpeg/ffprobe not found. Install FFmpeg or use `npx remotion still`.", file=sys.stderr)
        return 1

    video = Path(args.video).resolve()
    if not video.exists():
        print(f"ERROR: Video not found: {video}", file=sys.stderr)
        return 1

    probe = subprocess.run([ffprobe, "-v", "error", "-select_streams", "v:0",
                            "-show_entries", "stream=avg_frame_rate:format=duration", "-of", "json", str(video)],
                           capture_output=True, text=True, timeout=20, check=True)
    pdata = json.loads(probe.stdout)
    duration = float(pdata["format"]["duration"])
    fps = _parse_rate(pdata["streams"][0].get("avg_frame_rate")) or 30.0

    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    frames = []

    count = max(2, args.overview)
    for i in range(count):
        t = (duration * 0.98) * (i / (count - 1))
        png = out_dir / f"overview_{i:02d}_{t:.2f}s.png"
        frames.append({"kind": "overview", "time_sec": round(t, 3), "file": str(png), "ok": _extract_png(ffmpeg, video, t, png)})

    if args.hook_check:
        for t in (0.1, 0.5, 1.0, 1.5, 2.0, 2.5):
            if t < duration:
                png = out_dir / f"hook_{t:.2f}s.png"
                frames.append({"kind": "hook_check", "time_sec": t, "file": str(png), "ok": _extract_png(ffmpeg, video, t, png)})

    if args.cuts.strip():
        fd = 1.0 / max(1.0, fps)
        for idx, raw in enumerate(x.strip() for x in args.cuts.split(",") if x.strip()):
            ct = float(raw)
            for df in (-2, 0, 2):
                t = max(0.0, min(duration - fd, ct + df * fd))
                tag = f"m{abs(df)}f" if df < 0 else f"p{df}f"
                png = out_dir / f"cut{idx:02d}_{ct:.2f}s_{tag}.png"
                frames.append({"kind": "cut_boundary", "cut_sec": ct, "delta_frames": df, "file": str(png), "ok": _extract_png(ffmpeg, video, t, png)})

    receipt = {"video": str(video), "duration_sec": round(duration, 3), "fps": round(fps, 3),
               "extracted_count": sum(1 for f in frames if f["ok"]), "frames": frames}
    (out_dir / "qa-frames.json").write_text(json.dumps(receipt, indent=2), encoding="utf-8")
    print(f"Extracted {receipt['extracted_count']} QA frames -> {out_dir}")
    return 0


# --- 4. DETERMINISTIC STARTER SFX -------------------------------------------

def _rng(seed: int):
    a = seed & 0xFFFFFFFF
    def nxt() -> float:
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = ((a ^ (a >> 15)) * (1 | a)) & 0xFFFFFFFF
        t = (t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296.0
    return nxt


def _lp(xs: list[float], hz: float) -> list[float]:
    a = (1.0 / SR) / (1.0 / (2.0 * math.pi * hz) + 1.0 / SR)
    y, out = 0.0, []
    for x in xs:
        y += a * (x - y)
        out.append(y)
    return out


def _hp(xs: list[float], hz: float) -> list[float]:
    rc = 1.0 / (2.0 * math.pi * hz)
    a = rc / (rc + 1.0 / SR)
    y, px, out = 0.0, 0.0, []
    for x in xs:
        y = a * (y + x - px)
        px = x
        out.append(y)
    return out


def _norm(xs: list[float], target: float) -> list[float]:
    mx = max((abs(s) for s in xs), default=1e-9)
    g = target / mx if mx > 1e-9 else 1.0
    return [s * g for s in xs]


def _write_wav(path: Path, xs: list[float]) -> dict[str, Any]:
    pk = max(range(len(xs)), key=lambda i: abs(xs[i]))
    pk_s = pk / SR
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for s in xs:
            v = int(max(-1.0, min(1.0, s)) * 32767)
            buf.extend(struct.pack("<hh", v, v))
        wf.writeframes(bytes(buf))
    return {"file": path.name, "placeholder": True, "duration_sec": round(len(xs) / SR, 4),
            "peak_sec": round(pk_s, 4), "peak_frame_30fps": round(pk_s * 30.0, 2), "peak_frame_60fps": round(pk_s * 60.0, 2)}


def cmd_starter_sfx(args: argparse.Namespace) -> int:
    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    def whoosh():
        r, n = _rng(101), int(SR * 0.36)
        s = _lp(_hp([r() * 2 - 1 for _ in range(n)], 280.0), 1900.0)
        return _norm([x * (math.sin(math.pi * ((i / n) ** 0.72)) ** 1.8) for i, x in enumerate(s)], 0.72)

    def impact():
        r, n = _rng(202), int(SR * 0.55)
        nz = _lp([r() * 2 - 1 for _ in range(n)], 500.0)
        ph, out = 0.0, []
        for i in range(n):
            t = i / SR
            ph += 2.0 * math.pi * (115.0 * math.exp(-t * 14.0) + 42.0) / SR
            out.append((math.sin(ph) * math.exp(-t * 6.5) + nz[i] * math.exp(-t * 28.0) * 0.45) * min(1.0, t / 0.004))
        return _norm(out, 0.90)

    def tap(seed: int, hz: float):
        r, n = _rng(seed), int(SR * 0.075)
        nz = _lp(_hp([r() * 2 - 1 for _ in range(n)], 900.0), 3600.0)
        return _norm([math.sin(2 * math.pi * hz * (i / SR)) * math.exp(-(i / SR) * 95) * 0.6 + nz[i] * math.exp(-(i / SR) * 140) * 0.65 for i in range(n)], 0.68)

    def spray():
        r, n = _rng(404), int(SR * 0.42)
        nz = _hp([r() * 2 - 1 for _ in range(n)], 3200.0)
        return _norm([x * min(1.0, (i / SR) / 0.018) * math.exp(-max(0.0, (i / SR) - 0.04) * 9.5) for i, x in enumerate(nz)], 0.62)

    def riser():
        r, n = _rng(505), int(SR * 0.85)
        air = _hp(_lp([r() * 2 - 1 for _ in range(n)], 2600.0), 320.0)
        ph, out = 0.0, []
        for i in range(n):
            u = i / n
            ph += 2.0 * math.pi * (90.0 + (u ** 2.2) * 320.0) / SR
            env = (u ** 2.1) * (1.0 if u < 0.96 else (1.0 - u) / 0.04)
            out.append((0.45 * math.sin(ph) + 0.55 * air[i]) * env)
        return _norm(out, 0.75)

    def shimmer():
        n, freqs = int(SR * 0.90), (523.25, 659.25, 783.99, 1046.5)
        return _norm([(sum(math.sin(2 * math.pi * f * (i / SR)) for f in freqs) / 4.0) * min(1.0, (i / SR) / 0.03) * math.exp(-(i / SR) * 3.8) for i in range(n)], 0.45)

    kit = [
        ("whoosh_soft.wav", whoosh()),
        ("impact_deep.wav", impact()),
        ("tap_dry_a.wav", tap(301, 240.0)),
        ("tap_dry_b.wav", tap(302, 290.0)),
        ("spray_mist.wav", spray()),
        ("riser_short.wav", riser()),
        ("shimmer_tail.wav", shimmer()),
    ]
    peaks = {fname: _write_wav(out_dir / fname, xs) for fname, xs in kit}
    (out_dir / "sfx-peaks.json").write_text(json.dumps(peaks, indent=2), encoding="utf-8")
    print(f"Generated {len(kit)} starter SFX WAVs + sfx-peaks.json -> {out_dir}")
    return 0


# --- 5. WEB DEMO PACKER (<= 6 MB FOR GITHUB PAGES) ---------------------------

def cmd_pack_demo(args: argparse.Namespace) -> int:
    ffmpeg, ffprobe = shutil.which("ffmpeg"), shutil.which("ffprobe")
    if not ffmpeg or not ffprobe:
        print("ERROR: ffmpeg/ffprobe not found. Install FFmpeg to pack demo videos.", file=sys.stderr)
        return 1

    src = Path(args.video).resolve()
    if not src.exists():
        print(f"ERROR: Video not found: {src}", file=sys.stderr)
        return 1

    probe = subprocess.run(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "json", str(src)],
        capture_output=True, text=True, timeout=20, check=True,
    )
    duration = max(1.0, float(json.loads(probe.stdout)["format"]["duration"]))

    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    slug = "".join(c if c.isalnum() or c in ("-", "_") else "-" for c in args.slug.strip()).strip("-") or src.stem
    out_mp4 = out_dir / f"{slug}.mp4"
    out_poster = out_dir / f"{slug}_poster.jpg"

    audio_kbps = 128
    # Reserve ~10% container/overhead margin to stay reliably under --max-mb
    total_kbps = (args.max_mb * 8192.0 * 0.90) / duration
    video_kbps = int(max(350, min(3200, total_kbps - audio_kbps)))

    scale_filter = (
        f"scale='if(gt(iw,ih),min({args.max_edge},iw),-2)':'if(gt(iw,ih),-2,min({args.max_edge},ih))'"
    )
    cmd = [
        ffmpeg, "-y", "-v", "error", "-i", str(src),
        "-vf", scale_filter,
        "-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p",
        "-b:v", f"{video_kbps}k", "-maxrate", f"{int(video_kbps * 1.25)}k", "-bufsize", f"{video_kbps * 2}k",
        "-c:a", "aac", "-b:a", f"{audio_kbps}k", "-ar", str(SR), "-ac", "2",
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if res.returncode != 0:
        print(f"ERROR: ffmpeg encode failed:\n{res.stderr}", file=sys.stderr)
        return res.returncode

    poster_t = min(max(0.5, args.poster_sec), max(0.1, duration - 0.1))
    subprocess.run(
        [ffmpeg, "-y", "-v", "error", "-ss", f"{poster_t:.3f}", "-i", str(out_mp4),
         "-frames:v", "1", "-q:v", "3", str(out_poster)],
        capture_output=True, text=True, check=False,
    )

    size_mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"Packed demo ({size_mb:.2f} MB, {video_kbps}k video) -> {out_mp4}")
    if out_poster.exists():
        print(f"Extracted poster -> {out_poster}")
    if size_mb > args.max_mb:
        print(f"WARNING: Output ({size_mb:.2f} MB) exceeded target {args.max_mb:.2f} MB; lower --max-edge or --max-mb.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="video-editing-skill helper CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_pre = sub.add_parser("preflight", help="Check local media/video toolchain.")
    p_pre.add_argument("--json", action="store_true")
    p_pre.set_defaults(func=cmd_preflight)

    p_ins = sub.add_parser("inspect", help="Inspect raw media assets for FPS/VFR/hashes.")
    p_ins.add_argument("media_dir")
    p_ins.add_argument("--out")
    p_ins.set_defaults(func=cmd_inspect)

    p_qa = sub.add_parser("qa-frames", help="Extract QA overview, hook, and cut-boundary frames.")
    p_qa.add_argument("video")
    p_qa.add_argument("--out", required=True)
    p_qa.add_argument("--overview", type=int, default=8)
    p_qa.add_argument("--cuts", default="")
    p_qa.add_argument("--hook-check", action="store_true")
    p_qa.set_defaults(func=cmd_qa_frames)

    p_sfx = sub.add_parser("starter-sfx", help="Generate deterministic starter SFX WAV kit + peak map.")
    p_sfx.add_argument("--out", required=True)
    p_sfx.set_defaults(func=cmd_starter_sfx)

    p_demo = sub.add_parser("pack-demo", help="Compress an edited video to <= 6 MB web MP4 + poster JPG.")
    p_demo.add_argument("video", help="Path to source edited MP4/MOV.")
    p_demo.add_argument("--slug", required=True, help="Output filename slug (e.g. apparel-drop-demo).")
    p_demo.add_argument("--out-dir", default="examples", help="Output directory (default: examples).")
    p_demo.add_argument("--max-mb", type=float, default=5.5, help="Target max file size in MB (default: 5.5).")
    p_demo.add_argument("--max-edge", type=int, default=1280, help="Max width/height in px (default: 1280).")
    p_demo.add_argument("--poster-sec", type=float, default=1.2, help="Timestamp in sec for poster JPG.")
    p_demo.set_defaults(func=cmd_pack_demo)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
