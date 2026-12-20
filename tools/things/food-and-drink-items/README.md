# Serving models

Run from the source root with Node 24, Blender 5.3.1 and the project dependencies. Use private sibling output directories.

```sh
node tools/things/food-and-drink-items/build.mjs ../models
node tools/things/asset-pipeline/asset.mjs check food-and-drink-items/bottle --out ../bottle
node --test src/things/food-and-drink-items/food.test.mjs
node tools/things/food-and-drink-items/check.mjs --case 1 --out ../food-1
node tools/things/food-and-drink-items/check.mjs --case 2 --out ../food-2
node tools/things/capture-harness/run.mjs record tools/things/food-and-drink-items/capture.json --case serving --out ../serving
```

Use `build.mjs ../models --publish` after changing a recipe. Each clean Blender process exports all four variants at three levels for each family. The batch driver uses the pipeline's decoded shell, winding, material, bounds, socket and cost checks and compares both passes before copying. The bottle is also a standalone entry for the standard pipeline commands. Only L0 is enabled. The L1 and L2 candidates have no parity certification.

The loopback lab lives at `window.foodLab` in a QA build. Each scenario starts at the right cooler inside Lazeez. Call reset after travel, then stage a catalogue key, set clock in seconds, and await pose with the desired number left. The draw argument selects chase, wide, detail, flight, close or context. The first four match the spec probe. Close and context look at the held object. Release clears the current assembly. The lab uses a private Inventory and M4 Grips instance with the game's student. Block injects an obstruction in the isolated sweep. Actor switches hands. Fail injects a broken print, invalid collision shape, displaced socket or a stalled completion. The transport can return after cancellation through deliver. Trace includes generation events and attachment counts. The live catalogue has no authority to change a sale or issue an item.

Blender exports a single rigid mesh with a custom per-vertex `_FOOD` attribute. Each triangle has constant cut, finish and print-region numbers. Cut 0 belongs to the container, positive numbers indicate withdrawal order and −1 selects compressed residue. Only the active triangles enter the draw. Cut faces are closed in the export. Runtime spans and local bounds are rebuilt together for each support, closure, remaining zone and fill. These are conservative collision proxies. The liquid wall is sampled at 33 points using exact frustum volumes in millimetres. A shared alphabet of original outlined capitals is sampled on the packaging. The material library supplies wear and grain.

For calibration with the campus bench, run Blender on `calibrate.py` with the absolute scratch directory after `--`, then use that directory's `job.json` with the asset pipeline's unmodified `rig.py`. This arrangement shows the source meshes including their alternative ranges. The runtime material passes, print, grips and cut selection are visible only in the game.

The full first case writes lossless player, wide, fixed cabinet detail and held close views. The cabinet camera is fixed inside the student's reach, so the hand can cross it. Use the separate close view to inspect the active cut. The recorded pair offsets are relative to a frozen pose. A second chase draw checks the restored camera. The second case starts three new browser contexts for the stalled transport, missing print and absent collision. Both cases write results.json beside the frames.

For an interactive inspection at the same room and player start as case 1, use the loopback QA console.

```js
foodLab.reset()
await foodLab.stage('takeout-3')
foodLab.clock(1)
await foodLab.pose(4)
foodLab.draw('context')
foodLab.clock(3)
await foodLab.pose(3)
foodLab.draw('close')
foodLab.clock(5)
await foodLab.pose(0)
foodLab.draw('close')
foodLab.dispose()
```

The grip test reports M4 position and signed skin separation in metres, and angle in radians. The additional contactGap array gives the nearest distance from each posed hand to a visible triangle in metres. It checks both hands on the kitchen plate. These are fixed contact samples. They cannot certify intermediate arm sweeps, unsampled body shapes or the clearance of an open lid during travel.

```sh
out="$(pwd)/../calibration"
blender -b -t 2 --factory-startup --python-exit-code 1 --python tools/things/food-and-drink-items/calibrate.py -- "$out"
blender -b -t 4 --factory-startup --python-exit-code 1 --python tools/things/asset-pipeline/rig.py -- "$out/job.json"
```

