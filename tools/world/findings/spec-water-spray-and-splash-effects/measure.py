"""Measure the linked playback copies locally without storing or exporting their frames."""

import sys
from pathlib import Path

from PIL import Image

# File argument order follows References in the spec. Boxes are half open.
clips = [
    ("stream", (479, 360), 60, (159, 78, 301, 211), 190, [0, 1, 2, 5, 11]),
    ("tyres", (498, 367), 50, (310, 90, 495, 290), 200, [30, 31, 32, 41, 42, 46]),
    ("dive", (498, 280), 50, (180, 75, 320, 180), 214, range(34, 51)),
    ("heavy", (498, 280), 50, (160, 140, 340, 260), 190, range(50, 55)),
]

if len(sys.argv) != 5:
    raise SystemExit("Usage: python3 measure.py STREAM.gif TYRES.gif DIVE.gif HEAVY.gif")

for path, (kind, size, delay, box, threshold, frames) in zip(sys.argv[1:], clips):
    with Image.open(Path(path)) as clip:
        if clip.size != size or clip.n_frames <= max(frames):
            raise ValueError(f"Unexpected playback copy for {kind}")
        print(kind, "frames", clip.n_frames, "ms per frame", delay)
        for index in range(clip.n_frames):
            clip.seek(index)
            if clip.info.get("duration") != delay:
                raise ValueError(f"Frame timing changed at {kind} {index}")
            if index in frames:
                histogram = clip.convert("L").crop(box).histogram()
                print(index, index * delay, sum(histogram[threshold:]))
