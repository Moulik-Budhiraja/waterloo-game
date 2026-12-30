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

## Owner coverage and listening sheet, revision 1

Run in a fresh output folder outside source. The normal view build opens a private ephemeral port and a muted browser. No system sound change is needed.

```sh
mkdir -p ../coverage
node tools/things/material-impact-sounds/check.mjs ../coverage --coverage
node --test src/things/material-impact-sounds/*.test.mjs
```

Optional case names after `--coverage` are throw, silent, ports, examples, burst, matrix, costOff and costOn. Keep throw before silent and costOff before costOn. Each pair uses separate fresh pages in the same browser to reset ambient simulation as well as the body fixture. The performance run uses the saved real clock, twenty sorted means after warm-up and renderer counters immediately after each view. See coverage.json for physics, admissions, normalized waveform fingerprints and timing. The camera never sets the listener.

Register once per owner and generation. Keep the returned port until disposal or solver replacement. On independent reports use monotonically increasing serials across hits and motion. The first side is the mover. Actor and pair name the two binding IDs within this registration's owner and generation. Supply both part IDs and raw tags. Set point.shell when the source belongs to a shell. Renew motion each step, then end it by pair and solver time. An impact notice from breakage goes to forward, which identifies its side without admitting a second strike. An independent shard uses hit with a new serial and no episode. A window owner may use fracture(receipt) to offer the separate fracture cue to the one onFracture listener. A false return leaves the local fallback responsible. There is no automatic fracture on contact.

The matrix uses a fresh port, variation service and 48 kHz offline context per ordered pair and family. Its mixer adapter drives the production instrument and acknowledges starts synchronously. Four one-second slots start at 0, 1, 2 and 3 seconds. The adapter ramps motion down from 750 to 770 ms. It counts shapers to catch doubled diagonal layers, checks the silent gap and compares energy-normalized PCM rounded at one part per million. The live mixer is checked separately by the gameplay, port and burst cases. The two meter reports cover the original 48 sets and 192 performances. No recipes or trim values changed in M3.

### Listening sheet

On 25 December 2026 I checked examplesPair.f32 and both isolated taps examples0.f32 and examples1.f32 in order at a fixed level. The source is mono 48 kHz float32. The listening copies were converted to mono 24 kHz PCM. Each group starts at the second shown. The solo taps keep the source gain and remove the pair weighting.

|Second|First tap|Second tap|Pair|
|---|---|---|---|
|0|Plastic case, short pitched click|Concrete, blunt tick|Compact click with a short knock|
|1|Glass bottle, high sustained ping|Concrete, sharp onset|Clear ring without shattering|
|2|Rubber sole, lower note|Plastic, hollow clack|Short rounded knock|
|3|Fabric, muffled thud|Sheet, lower vibrating tail|Dull landing with a lingering panel note|
|4|Unidentified finish, concrete fallback|Concrete|Single dry knock|
|5|Rebound case, pipe|Concrete|A higher ringing tail than the case|
|6|Screen, glass|Concrete|Brighter than the plastic case at the same level setting|

The matrix checks all rendered combinations mechanically. Listening did not cover every combination or every take. The four dependent audio owners and the residential window family were absent at verification. Breakage is installed. Its two loose-side notices were modelled with the actual sphere episode. No city props were added for these checks.
