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

## Continuous contact, revision 1

The moving instruments use the same original noise as the strikes. Each take also uses the adjacent seed for its second resonator and delayed scrape band. The driver runs at a fixed 48 kHz. The filters and roll oscillator continue across each two-second boundary. A change of texture rate moves their frequencies over 20 ms. Phase integrates this ramp through virtual playback. The engine applies the release and the incoming layer supplies the complementary attack.

Run the following from the source root with an external output directory.

```sh
mkdir -p ../motion-proof
node tools/things/material-impact-sounds/motion-meter.mjs
node tools/things/material-impact-sounds/joins.mjs
node --test src/things/material-impact-sounds/*.test.mjs
node tools/things/material-impact-sounds/check.mjs ../motion-proof --motion
```

The meter regenerates motion-levels.json and motion-report.json. Each row of takes lists second-mode weight, seed, delay in ms and roll frequency in Hz. Each solo runs for 16 seconds at 48 kHz. Normalize each take to −24 LUFS at unit pitch and texture rate, then measure all four in sequence. Each peak row gives dBTP at low pitch with slow then fast texture, followed by high pitch with slow then fast texture. The joins tool tests both ends of the overlap and uses the pipeline's eight-period playback comparison for every seed.

The replay writes frames, motion.json and dry mono float32 PCM. The file suffix is the sample rate. Inspect the initial support impulse, all 90 positions, the two camera traces and the final silent interval. Use the recorded mixer admissions to distinguish actual starts from resolved steps. The solver clock drives offline envelopes. The live mixer sees the last continuing state of each update. Gate tests check live starts separately.

For the fixed-point cases, use reset('empty'), clock(seconds), motion(slip,travel,mass,pair) and remove(). Both speeds are in m/s. The defaults are 2 kg and glass on wood. In the transfer recording listen for the pulse turning into a steady grain at 250 ms. In continuous48000.f32 and continuous44100.f32 listen through the seven joins for clicks, missing beats or fresh onsets. The M2 listening pass covered these cases, the plastic and concrete scrape and the glass and wood roll on take 2. It did not cover every possible pairing.
