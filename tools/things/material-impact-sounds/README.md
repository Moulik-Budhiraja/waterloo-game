# Strike bank, revision 1

Original live synthesis for the effects bus, authored 25 December 2026. No sampled performances, recorded noise, downloads or third-party sound assets. No change to the five pending catalogue entries. The [Freesound licensing FAQ](https://freesound.org/help/faq/) informed the provenance check. [Web Audio](https://www.w3.org/TR/2021/REC-webaudio-20210617/) defines oscillator scheduling, filter Q and exponential automation. Timbres, times and levels are design choices in the [spec](../../../design/specs/material-impact-sounds.md).

From the source root with Node 24, Chrome and an external output folder, run

```sh
mkdir -p ../impact-proof
node tools/things/material-impact-sounds/meter.mjs
node --test src/things/material-impact-sounds/impact.test.mjs
node tools/things/material-impact-sounds/check.mjs ../impact-proof
node tools/things/material-impact-sounds/listen.mjs ../impact-proof
ffmpeg -f f32le -ar 48000 -ac 1 -i ../impact-proof/listen.f32 ../impact-proof/listen.wav
```

The meter regenerates levels.json and report.json. Each set name ends in 0 for light or 1 for firm. Takes list the second-mode weight before doubling, noise seed and echo delay in ms. A tanh curve controls crest factor before trim. The meter first matches each take and then corrects the concatenated set at unity pitch. Peaks lists each take at the low and high pitch limits, in that order. Strikes use fixed texture frequency. The number of copies for sub-400 ms events comes from the pipeline meter.

The staged replay opens a fresh muted page per case. The trace contains physical events and isolated mixer decisions. The local QA control is walk.impactLab. Call reset('A',138,['sheet','fabric']) and walk.bodyLab.advance(1,60) for a live pair. Use reset('empty',138), clock(seconds) and feed(kg,metresPerSecond,forceFailure) for boundary cases. The controlled timestamp schedules the dry replay. Live starts use the device clock. trace() returns detached records. dry() returns mono samples at 48 kHz. Pass 0 or 1 to hear an isolated component at unity layer weight.

The reel contains three groups, glass/concrete, sheet/fabric and pipe/fabric. Each group plays the pair, then each tap alone, one second per entry. On the M1 replay the glass ping had a short percussive edge, the sheet gave a low hollow knock and the pipe sustained a higher note. The same short, soft thud was audible in both fabric taps. There was no shatter. This listening pass covers these combinations on take 2. It does not establish perceptual quality for the entire matrix.
