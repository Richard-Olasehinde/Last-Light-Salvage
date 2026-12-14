#!/usr/bin/env python3
"""Crop a tall landscape recording to a rig-tracking 1080x1620 portrait window.

Usage: crop-portrait.py <frames_dir> <out_dir> <track.json> <canvas_top> <src_w>
frames_dir contains 00001.jpg, 00002.jpg ... at src_w x src_h.
track.json is [{"t": seconds, "x": rigScreenX}, ...] sampled during capture.
The window is 1080 wide (x follows the rig, clamped), canvas_top..+1620 tall.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image

W, H = 1080, 1620


def track_x(track: list[dict], t: float) -> float:
    if not track:
        return 0.0
    if t <= track[0]["t"]:
        return track[0]["x"]
    if t >= track[-1]["t"]:
        return track[-1]["x"]
    for i in range(1, len(track)):
        a, b = track[i - 1], track[i]
        if b["t"] >= t:
            f = (t - a["t"]) / max(1e-6, b["t"] - a["t"])
            return a["x"] + (b["x"] - a["x"]) * f
    return track[-1]["x"]


def frame_bounds(track: list[dict], t: float, fallback: tuple[int, int]) -> tuple[int, int]:
    """Arena render bounds (page/frame space) at time t, else the static clamp."""
    lo, hi = fallback
    prev = None
    for entry in track:
        if "ax0" not in entry:
            continue
        if entry["t"] <= t:
            prev = entry
        else:
            if prev is None:
                return entry["ax0"], entry["ax1"]
            f = (t - prev["t"]) / max(1e-6, entry["t"] - prev["t"])
            return (
                prev["ax0"] + (entry["ax0"] - prev["ax0"]) * f,
                prev["ax1"] + (entry["ax1"] - prev["ax1"]) * f,
            )
    if prev:
        return prev["ax0"], prev["ax1"]
    return fallback


def main() -> None:
    frames_dir, out_dir, track_file, canvas_top, src_w = sys.argv[1:6]
    canvas_top, src_w = int(canvas_top), int(src_w)
    canvas_left = int(sys.argv[6]) if len(sys.argv) > 6 else 0
    canvas_w = int(sys.argv[7]) if len(sys.argv) > 7 else src_w
    raw = json.loads(Path(track_file).read_text())
    fps = 25
    track = []
    for entry in raw:
        if "fps" in entry:
            fps = int(entry["fps"])
        elif "t" in entry and "x" in entry:
            track.append(entry)
    if not track:
        track = [{"t": 0.0, "x": src_w / 2}]
    frames = sorted(Path(frames_dir).glob("*.jpg"))
    if not frames:
        raise SystemExit("no frames")
    src = Image.open(frames[0])
    src_h = src.height
    src.close()
    # Keep the window inside the canvas so page margins never enter frame.
    min_x = max(0, min(canvas_left, src_w - W))
    max_x = min(src_w - W, canvas_left + max(canvas_w, W) - W)
    if max_x < min_x:
        max_x = min_x
    max_y = src_h - H
    if max_y < 0:
        raise SystemExit(f"source too short: {src_h} < {H}")
    top = min(canvas_top, max_y)
    Path(out_dir).mkdir(parents=True, exist_ok=True)
    # Frame i is at t = i / fps. Smooth x with a short moving average so the
    # tracking window glides instead of stepping.
    xs = [track_x(track, i / fps) for i in range(len(frames))]
    smoothed = []
    window = 7
    for i, x in enumerate(xs):
        lo = max(0, i - window // 2)
        hi = min(len(xs), i + window // 2 + 1)
        smoothed.append(sum(xs[lo:hi]) / (hi - lo))
    static_bounds = (min_x, max_x)
    for i, frame in enumerate(frames):
        ax0, ax1 = frame_bounds(track, i / fps, static_bounds)
        f_lo = max(min_x, int(ax0))
        f_hi = min(max_x, int(ax1) - W)
        if f_hi < f_lo:
            f_lo, f_hi = static_bounds
        x = int(max(f_lo, min(f_hi, smoothed[i] - W // 2)))
        im = Image.open(frame)
        im.crop((x, top, x + W, top + H)).save(
            Path(out_dir) / frame.name, quality=92, subsampling=0
        )
        im.close()
    print(f"cropped {len(frames)} frames -> {out_dir} ({W}x{H} @ {fps}fps)")


if __name__ == "__main__":
    main()
