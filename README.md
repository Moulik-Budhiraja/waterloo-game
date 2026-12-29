# Waterloo Walk

Explore the University of Waterloo in a third-person browser game. The walk covers a 1.3 km radius around the campus core and extends through Waterloo Park to Silver Lake and Perimeter Institute.

Walk into a lecture hall, take the ION to the park or play table tennis on campus. The sun and weather follow Waterloo by default. Open the map to choose a different time or weather, or go back to live conditions.

## Run locally

Use Node.js 24 and a WebGL 2 browser. The repository includes the built terrain, buildings, lighting and characters. You can play without Blender or a university login.

For a local game, run `npm ci` once, then `npm run play` and open [localhost:4173](http://localhost:4173). This serves a temporary build on your computer. Press Ctrl+C to stop and remove it.

The game targets 60 FPS automatically. On large displays, it starts with a smaller 3D scene to keep the first few seconds smooth. If frames keep arriving late, it reduces scene resolution and refreshes sun shadows and reflections less often. It brings detail back when the view stays smooth. Text, menus and touch controls keep their usual resolution.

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

Run `npm run check` and `npm test` for type, geometry and movement checks. After building, `npm run verify` plays through the game in desktop and touch layouts using an installed copy of Google Chrome.

Run `npm run fps` to measure live play in Arts Quad and rainy University Shops Plaza at 1280 × 720. Use `npm run fps -- --retina` for 1440 × 900 at 2× or `npm run fps -- --touch` for an emulated touch layout. Add `--orbit` to any layout to test repeated camera rotations.

The diagnostic builds a temporary copy and opens a fresh Chrome session. The standard routes warm up for four seconds, then the player turns and runs for ten seconds with the game clock advancing. The report includes average FPS, callback times, animation frame intervals over 25 ms, elapsed game time and the median scene resolution. This local diagnostic is separate from release certification.

Run `npm run fps -- --retina --tour` to repeat the courtyard turn and longer routes through Engineering, the Student Life Centre, Davis Centre, the transit terminal, the Perimeter Institute, and snowy routes by Laurel Creek and Silver Lake. The tour includes normal streaming after arrival and takes several minutes. Each route reports the longest frame interval, estimated missed refreshes at 60 Hz and median scene size. Use `intervalFps` to compare browser animation timestamps and `fps` to compare elapsed time between callbacks. Omit `--retina` for desktop or use `--touch` for the touch layout.

## Reconstruction

[Sources and methods](REFERENCES.md) covers the aerial photography, laser measurements, floor plans, camera matching and sound credits. The survey tools take their original reference files as inputs. The game uses the resulting meshes, maps and fitted measurements. Details and access routes are still being checked against real places.
