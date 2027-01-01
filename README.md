# Waterloo Walk

Explore the University of Waterloo in a third-person browser game. The walk covers a 1.3 km radius around the campus core and extends through Waterloo Park to Silver Lake and Perimeter Institute.

Walk into a lecture hall, take the ION to the park or play table tennis on campus. The sun and weather follow Waterloo by default. Open the map to choose a different time or weather, or go back to live conditions.

## Run locally

Use Node.js 24 and a WebGL 2 browser. The repository includes the built terrain, buildings, lighting and characters. You can play without Blender or a university login.

For a local game, run `npm ci` once, then `npm run play` and open [localhost:4173](http://localhost:4173). This serves a temporary build on your computer. Press Ctrl+C to stop and remove it.

The default 100% render resolution keeps the full scene resolution, anti-aliasing, shadows and reflections for your device. For slower devices, choose **Settings → Graphics → Render resolution → Adaptive**. This mode targets 60 FPS by adjusting the scene resolution, anti-aliasing, shadow detail and how often shadows and reflections refresh. Text, menus and touch controls keep their usual resolution.

**Settings → Graphics → Graphics quality** trades detail for speed. It works with any render resolution. Each part of the picture also has its own row below it: scene detail, edge smoothing, shadows, reflections, sunlight, rain, snow, grass, trees, people and rooms. A row on Auto follows the chosen quality.

- **Full detail** is the default and changes nothing.
- **Balanced** draws a slightly softer scene, updates sun shadows every other frame, and leaves out sunlight reflected onto nearby surfaces.
- **Performance** draws the softest scene, with about half the rain and snow. It also leaves out sunbeams and people's reflections on cars, and uses the phone's shorter ranges for passers-by and rooms seen through glass.

To build and serve a release on the calibrated performance runner, use the following commands.

```sh
npm ci
npm run build
npm start
```

Open [localhost:4173](http://localhost:4173). To serve the same build on a connected Tailscale interface, use `npm start -- --tailnet` and open the address it prints.

## Join the world board

Anyone can follow the [Waterloo city board](https://world.moulik.dev/). To contribute, accept an invitation with push access to this repo and open the latest main branch in T3 Code. You need Node 24, OpenSSH and an Ed25519 or RSA SSH key on your GitHub account.

Give your agent [SKILL.md](https://world.moulik.dev/SKILL.md) and say “Use my T3 account to run as many eligible Waterloo tasks in parallel as it supports and submit the results for review.” You can specify a smaller budget if you like. The [worker guide](tools/world/README.md) covers setup and troubleshooting.

## Controls

| Action | Keyboard and mouse |
| --- | --- |
| Walk or run | WASD, hold Shift to run |
| Turn the camera | Drag or use the arrow keys |
| Zoom | Scroll |
| Jump | Space |
| Use a nearby object | E |
| Pause and open the map | M or Escape |
| Travel with the map open | 1 through 0 |

On a phone, use the stick to walk, drag to look around and tap the prompts to interact.

## Check a build

Run `npm run check` and `npm test` for type, geometry and movement checks. The type check uses native TypeScript 7. Deploys also run `npm run check:5.9` while the two compilers are compared. `npm test` runs the files in `tests` and the ones kept beside the code in `src` and `tools`. Two sign face files have their own script, `npm run test:sign-faces`, because they need the Python packages in `tools/things/sign-face-generator/requirements.txt`. Point `FACE_PYTHON` at that interpreter and run it after changing sign faces. Releases don't run it. To run one file, use `node --test path/to/file.test.mjs`. After building, `npm run verify` plays through the game in desktop and touch layouts using an installed copy of Google Chrome.

### Track frame pacing

Run `npm run fps` to measure live play in Arts Quad and rainy University Shops Plaza at 1280 × 720. Use `npm run fps -- --retina` for 1440 × 900 at 2× or `npm run fps -- --touch` for an emulated touch layout. Add `--orbit` to any layout to test repeated camera rotations. Add `--quality balanced` or `--quality performance` to measure a reduced graphics quality, and `--detail grass=none,people=few` to change single rows on top of it.

The diagnostic builds a temporary copy and opens a fresh Chrome session. The standard routes warm up for four seconds, then the player turns and runs for ten seconds with the game clock advancing. The report includes average FPS, callback times, animation frame intervals over 25 ms, elapsed game time and the number of frames at each combination of resolution, anti-aliasing samples and shadow map size. This local diagnostic is separate from release certification.

Run `npm run fps -- --retina --tour` to repeat the courtyard turn and longer routes through Engineering, the Student Life Centre, Davis Centre, the transit terminal, the Perimeter Institute, and snowy routes by Laurel Creek and Silver Lake. The tour includes normal streaming after arrival and takes several minutes. Each route reports the longest frame interval, estimated missed refreshes at 60 Hz and median scene size. Use `intervalFps` to compare browser animation timestamps and `fps` to compare elapsed time between callbacks. Omit `--retina` for desktop or use `--touch` for the touch layout.

To repeat just the courtyard turn for at least 65 seconds, use `npm run fps -- --retina --tour --route courtyard-turn --min-seconds 65`. Tour routes require a full turn. If slow frames limit the simulated movement, extend the duration equally on both builds. An incomplete sample reports the route, frame count, clock advance, distance, angle in radians and WebGL error code.

Add `--night` to start the same routes at 10 p.m. Toronto time. The diagnostic checks the in-game clock after warmup and lets it continue to advance throughout the run. For example, use `npm run fps -- --retina --night --route budget-shops` for the rainy storefronts.

### Measure ordinary play

Run `node tools/measure-play.mjs` to start a fresh local test build and play 120 frames after warmup. Use `--phone` for the touch layout, `--night` for evening light, or `--route walk` or `--route turn` to hold a movement key. The game starts at its usual entrance. Add `--shops` to travel through the map to the shopping plaza and wait for its lighting to reach the screen before warmup. The weather report and forecast seed are fixed. The default seed is 1. Use `--seed 7` to include rain in the daytime run. Use `--rain` to select the manual Rain setting at 4 pm, or 10 pm with `--night`.

By default the game follows the browser clock. To give both builds the same amount of simulated time, run `node tools/measure-play.mjs --phone --shops --route turn --rain --step-hz 30 --warmup 90 --frames 180`. This advances the game by six seconds over the 180 measured frames. The requested step rate applies to warmup and play. Frame intervals, travel and CPU time still use real time. Run each build twice and reverse the order for the second pair.

To compare two builds, run `node tools/measure-play.mjs --baseline /path/to/old --build /path/to/new --phone --shops --rain --route turn --step-hz 30 --warmup 90 --frames 180`. Omit `--build` to compare the old build with the current checkout. The command runs each version twice, reversing the order on the second round. Each ratio divides the old average by the new average. A CPU ratio of 10 means the same number of frames took one tenth the CPU time. Frame time and memory have their own ratios. The result includes all four runs.

For a slow reference build, `--timeout-ms 600000` gives the test driver at least ten minutes to wait for each stage. The game keeps its own timeouts. Longer runs reduce the effect of loading and compilation. On the browser clock, a faster game can cover less distance in a fixed number of frames. Use the recorded courses for exact route comparisons.

The JSON reports the drawing buffer size, frame intervals in milliseconds, submitted triangles and draw calls. At the Shops, `travel.mapMs` measures time from selecting the destination until the map closes. From the same selection, `travel.fieldMs` measures time to the first upload of lighting for the destination. Either event can come first. The game can keep drawing with the old lighting. The `travel.readyMs` and `travel.cpuMs` readings run through the first game frame with the map closed and the new lighting in use. A trip that never gets its lighting fails the run.

For the whole visit, `tripCpuMs` measures CPU time from selecting the Shops through the last measured frame. It includes travel, warmup and play. The per-frame figure covers play alone. Use the same warmup and frame counts when comparing visits.

Compare runs at the same buffer size. The totals include vehicle reflections. Use `cubeCalls` and `cubeTriangles` to see how much of each total went to the reflection views. CPU milliseconds per frame include Chrome's renderer, browser and other processes. The GPU process figure measures CPU work submitting graphics. Heap readings cover the main page before and after garbage collection. The separate performance budget measures graphics storage and checks recorded play.

On a Mac with Xcode Command Line Tools, add `--mac-counters` to measure CPU instructions and cycles per frame during play. The command compiles a temporary helper to sample Chrome's processes. It also reports their combined memory footprint in bytes at the end of play, before garbage collection. Instruction counts measure CPU work. Use frame time to judge how smoothly the game runs.

For each frame, `bufferBytes` adds the sizes of new WebGL buffer stores (`allocationBytes`) and writes to existing buffers (`updateBytes`) on the scene canvas. This counts repeated writes and allocations that reserve space without copying data. It excludes texture uploads. Read it separately from CPU time, memory in use and physical bus traffic.

To compare archived versions from before the lighting worker, add `--legacy` and specify both build directories. For example, run `node tools/measure-play.mjs --legacy --baseline /path/to/old --build /path/to/new --route turn --step-hz 30 --warmup 120 --frames 240`. Travel ends at the first game frame after the map closes. The command rejects this option for builds with the lighting worker.

## Reconstruction

[Sources and methods](REFERENCES.md) covers the aerial photography, laser measurements, floor plans, camera matching and sound credits. The survey tools take their original reference files as inputs. The game uses the resulting meshes, maps and fitted measurements. Details and access routes are still being checked against real places.
