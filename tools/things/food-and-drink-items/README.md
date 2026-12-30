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


## Following a serving through the game

Run the four routes separately on a local checkout. Use a fresh output directory for each run.

```sh
node --test src/things/food-and-drink-items/journal.test.mjs
for case_number in 3 4 5 6
do
  node tools/things/food-and-drink-items/check.mjs --case "$case_number" --out "../food-$case_number" || exit 1
done
```

Each route uses a fresh browser context. The game owns the clock, grip, collection, wallet, city receipts and save. Read the staged observations in `results.json` alongside the chase and wide frames. Close and context cameras move only the recording camera and restore it before input.

* Check 3 buys a bottle at Lazeez, travels to T&T after one sip, reloads, unpacks and finishes it. Compare the order ID, history, cash and per-portion dose keys through the final shell.
* Check 4 buys canned tea at Waterloo Central. It interrupts the first sip with travel, tries buying again with a full bag and unpacks via the phone. It injects focus loss, grip withdrawal and a checkpoint fault in separate attempts. Time is split at the 1.48 second boundary.
* Check 5 stages the mixed box through the city purchase path, takes two bites and tests the paid delivery refusal. The conversation uses a real resident rig with a fixed identity and a supplied 54 mm hand separation. It pauses the resident's meal by starting flight and checks the saved remainder after a reload. The node tests vary consent, range, clearance, floor and wrist gap at contact.
* Check 6 supplies cold and room temperature histories at T&T, replays samples, rolls time back, recalls the meal and uses the phone throw. At Lazeez the local QA provider supplies a sandwich, bin contact, cup and kitchen output. It tests Inventory, player controls, doses and replay in the running game. Kitchen inputs check the accounting contract only. The test provider chooses the output, quality and ingredients.

The loopback QA page exposes `foodLab.fixture()` for the next provider request, `preview(request)`, `contact(token, evidence)`, `interval(id, samples)`, `inspect(observer, id)`, `receipt()`, `dose(id, index)` and `restart()`. A contact token belongs to one page and provider generation. Committed results are recoverable from the issuing ledger by the same request and evidence. No half-finished input survives restart.

The condition clock uses game milliseconds. With no measured storage history the estimate is 21 °C and the record flags a gap. Inspection reports whether quality permits sale. The merchant still owns the quote, eligibility and final authorisation. The dose journal supplies exact fractions and leaves physiological changes to the effects owner. The indoor bin fallback uses the furniture opening and estimates 12 places. Returnable Renison meals retain the original combined vessel and return flow.


## District displays and checkout

Run checks individually in order. Case 9 launches one headless Blender build for the cost-only carton before Chrome.

```sh
for number in 7 8 9
do
  node tools/things/food-and-drink-items/check.mjs --case "$number" --out "../food-$number" || exit 1
done
node --test src/things/food-and-drink-items/district.test.mjs
```

* Case 7 places the cooler insert at B. Closed and open are supplied snapshots. E goes through the live interaction resolver with the measured shoulder distance. The insert owns fourteen units in a private Inventory. The selected ID fits to the student through Grips before and after signing over title. The test moves to C and drives the scan and tender markers for an isolated middle lane. The private merchant, card approval and memory checkpoint are fixtures. Economy settles with Inventory. This does not join real stores or change city money.
* Case 8 compares the entire point directory with the four source audits. It writes crosswalk.json including price channels, profile ordinals, refusal reasons, isolated consumer records and display counts. The headless placement audit uses one quad per art label. The browser independently counts faces at B, D and C. The bottle leaves the hand for an empty setting at B using E. A trip and a reload precede pickup. Refresh the directory after map changes with the command below. No translated name enters the ID.
* Case 9 writes the eight fixed views, two additional snack views and paired render counts. The hidden pass hides only the replacement batches, leaving masked room indices unchanged. A repeated full draw measures background drift. Unseen shelves and the overhead roof cannot qualify detail. In a separate scene, force all tiers for cost, then compare a bottle and its shadow at five poses across four thresholds. Each proposed reduction must pass every pixel test before use. No lower detail is enabled.

```sh
node tools/world/findings/spec-food-and-drink-items/audit.mjs | node tools/things/food-and-drink-items/directory.mjs > src/things/food-and-drink-items/directory.ts
```

The service seeds the extract and replaces each level on load. A counter owner can reserve the exact points with `service.counters.adopt(points)` and call its returned removal on teardown. `service.retail(inventory, stock)` reads issuer revisions, legal title, freshness, entry permission and an Economy quote again at contact. The issuer supplies pick and checkout. `service.consumer(owner, provider)` gives the eleven dependent owners scoped reads, previews, contacts, subscriptions and release. See coverage.mjs for isolated callers. No provider is installed by an audit.

Room builders record existing geometry spans and empty supports. Interiors announces each rendered room before returning it. Room readiness includes the first serving attempt, with an eight-second guard for frozen simulations. A failed fetch releases the wait immediately and the retry proceeds over the original geometry. Only completed batches replace the original indices. All instances in a batch share the active cut, print page, material and opaque shadow range. The displays are visual references without Inventory units. A player placement has its own Inventory ID and draw. The live table path uses the existing city drop and hold operations.


For the metric comparison of the test carton, bottle, mixed box, snack bag and existing campus bench, run the optional calibration pass. The standard Blender rig shows the source solids. Inspect the game for the selected cuts, shader print, glass and hands.

```sh
out="$(pwd)/../carton-check"
Blender --background --factory-startup -t 2 --python-exit-code 1 --python tools/things/food-and-drink-items/carton.py -- --calibrate "$out"
Blender --background --factory-startup -t 3 --python-exit-code 1 --python tools/things/asset-pipeline/rig.py -- "$out/job.json"
```
