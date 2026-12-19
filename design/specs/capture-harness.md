# Scripted playthroughs and fixed camera recordings

## Summary

A builder can point one command at an acceptance check in a spec and record the running game. The check fixes the starting world, the inputs and the views. The player can turn and walk while a second camera stays at the curb or follows from the side. A judge can replay the exact check from the recording directory and see the first difference in state or pixels. Ordinary play has no recorder, new controls or extra draws.

## References

I checked these project sources and the running game on 19 December 2026.

[The wishlist](../wishlist/foundations.json) defines the command and the feature lifecycle. [The builder guide](../guides/builder.md) requires the player view and a wider context view. [The direction](../direction.md) gives control of aim to the player. This tool measures existing actions. It introduces no action family, animation or feel timing to take from another game's footage.

[The view command](../../tools/world/views.mjs) shows the private build, loopback server, Chrome launch, loading screen gate and pose format. [The game loop](../../src/main.ts) exposes freeze, travel, update, render and diagnostics on loopback. [Controls](../../src/input.ts) gives the yaw rate. [Chase](../../src/camera.ts) supplies the camera convention and collision rules. [The lens](../../src/lens.ts) resets draw counters immediately before rendering the scene and its post-processing passes.

[Local conditions](../../src/weather.ts) defines Toronto civil time and the six sky choices. [Terrain](../../src/terrain.ts) distinguishes the initial 158 m load from the 410 m neighbourhood. [The park plan](../../src/park-plan.ts) and [sports placements](../../src/park-games.ts) put the west free throw at local court coordinates (−7.79, 0) m. Transforming by 0.526 radians about (727.26, 444.91) m gives (720.523, 448.821) m. I saw the hoop and painted circle at the rounded test pose.

[WebCodecs, W3C working draft of 19 November 2026](https://www.w3.org/TR/2026/WD-webcodecs-20261119/) defines presentation timestamps in integer microseconds and encoder flush. I checked VP8 support through VideoEncoder.isConfigSupported in Chrome on Ralph at 960 by 540 pixels and 30 frames per second. Check it again at the requested size before starting.

## Player experience

From behind my backpack I see the path and the yellow inset beside it. I walk forward, let go and turn left. In the player view the path swings right. From the fixed camera the lamp stays put as I approach it. From a camera following above me the lamp moves past me while the view keeps pointing north. My aim and the route I walk agree across all three recordings.

In rain I can see drops against the sky beyond the shop canopy. The first still already shows the shops, cars and pavement. A loading veil, a jump in the shadows between takes or a change in my route when someone adds a camera spoils the comparison. Ordinary play keeps its sounds. The test videos are silent and have no countdown or recording badge.

## Behaviour and numbers

### Run a check

Use `node tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR` from the source root. SPEC is a UTF-8 Markdown file with fenced `capture` blocks, each containing one JSON object, or a JSON file with one such object. Read the selected case by its unique id. Accept a relative or absolute path. Write only to a new directory outside source. Use `node tools/things/capture-harness/run.mjs replay DIR/manifest.json --out NEW` for a fresh run from the embedded case. Replay never needs the old Markdown file.

Version 1 and all unsourced limits below are chosen for this recording format. The examples under Acceptance checks give the required fields. Optional fields are level, fixtures and an observer track. Reject unknown fields, duplicate keys or ids, nonfinite numbers, invalid lengths, bad enums, unsorted times and out-of-range values before launching. Use 1 to 64 lowercase ASCII letters, digits or hyphens per id so names fit in one path component. No expression evaluation or executable fields are allowed. Report the case and field path on error.

`pose` gives east and south in metres, then player yaw and pitch in radians. Use the engine's insideWorld test including its boundary. Resolve height from the walkable surface. An optional `level` names a registered start surface on a particular floor and must resolve uniquely at that point. Reject an obstructed start or a horizontal correction over 0.1 m, the existing view tolerance. Record resolved height, level, heading and aim. Use finite yaw normalized to [−π, π) and the views command's inclusive pitch range of −0.38 to 1.22 radians. A whole revolution returns the original view.

`when` is an ISO date and whole minute with explicit Toronto UTC offset, seconds 00. Round-trip it through America/Toronto. Reject nonexistent minutes or wrong offsets and keep both occurrences of a repeated hour distinct. Use the supplied instant for the calendar and the sun, including during the repeated hour. The local minute runs from 0 at midnight to 23 × 60 + 59 = 1439. Accept exactly Clear, Partly cloudy, Overcast, Fog, Rain and Snow. Pin the sky and civil instant for the take. Simulation time still advances, including precipitation, movement and animation. Leave seasonal effects to the engine at that date.

`viewport` gives even integer width and height in CSS pixels, each from 320 through 4096, chosen to accommodate phones and 4K with even video dimensions. Use device scale 1 so the output has exactly those dimensions. `device` is desktop or phone. Set mobile and touch emulation together only for phone. Use the same browser build, graphics backend, fonts, locale en-CA and timezone for comparison. `seed` is an unsigned 32-bit integer including 0 and 4294967295, chosen to fit the existing generators. Start each take with empty browser storage, no saved activity, the default character standing at rest, no item in use and all controls clear.

### Start at the same instant

Before the first game module runs, install the seed and clock in a fresh isolated context. For unseeded Math.random calls use the chosen reproducible 32-bit recurrence `s = (Math.imul(1664525,s) + 1013904223) >>> 0` and return s divided by 4294967296. The output spans 0 through 0.9999999997671694 and never reaches 1. Keep existing seeded world generators, including traffic and crowd, at their own initial seeds. Reset them by reloading from scratch for every take. Keep capture and encoding work out of gameplay random streams. Use a fixed epoch plus elapsed simulation time for gameplay timers and a separate pinned civil clock for conditions. Intercept /conditions before navigation and supply that epoch with a null report. Prime waterloo.atmosphere.v1, apply the requested override through Waterloo and verify the resolved date, minute and sky. Suppress subsequent live refreshes. Freezing the walker alone still lets the animation loop call waterloo.tick().

Start with the ordinary animation loop gated before its first simulation update. Wait for window.walk, body.ready, zero loading opacity and document.fonts.ready. Let loading transitions finish independently of gameplay time. Freeze, clear controls and await the destination, including Terrain.loadStart at 410 m, all pending terrain jobs and the result of walk.go. Run the normal zero-time snap, wait for requested models, textures and registered readiness promises, and refresh visibility before drawing. During play, drain new work for each visible region before sampling. Commit concurrent results in stable asset-id order at the same simulation boundary. Never depend on network completion order, wall sleeps or a number of warmup frames. Gate ordinary player updates separately from any task that must finish loading. Only wait at frozen time for work that can complete without gameplay. For an event that requires play, advance the prescribed inputs and check its tick in the trace.

Every case supplies `wait`, a list of named readiness conditions. Built-ins are game, fonts, terrain and pose. All four are mandatory. Each also covers the readiness of any requested view at that point. Optional `fixtures` is a map keyed by registered item id with JSON parameters. Apply fixtures in sorted id order after travel and before the snap. An item can set named actors' positions, routes, behaviour, inventory or forced random draws there. Require readback and store the resolved state, including stable actor ids, initial position, activity, route progression and random stream state. With no fixtures, use the pristine seeded simulation and verify that initial snapshot on replay. Never remove passers-by to stabilize a shot. No check below depends on a particular passer-by or interaction.

### Time and input

Use 60 simulation ticks per second, chosen for input precision and two samples of input per 30 Hz video interval. Feed update exactly 1/60 s per active tick. The current on-foot loop computes ceil(72/60) = 2 physics substeps of 1/120 s. Keep that subdivision inside the game. Tick 0 is the settled starting image. At boundary t, after capturing that state, dispatch all inputs stamped t in array order, advance once and observe boundary t + 1. Process UI timers at the same virtual times. A paused menu can accept inputs while the gameplay update stays paused under its ordinary rules. No wall time spent compiling, waiting or encoding advances a tick.

Use an even `ticks` count N between 2 and 216000 inclusive, chosen to span a single video interval through one hour. Inputs use integers from 0 through N − 1. Stills use strictly increasing unique integers from 0 through N including odd ticks. At least one still is required. The shortest run has one video frame, two updates and three possible stills. The longest has 108000 video frames, 216000 updates and 216001 possible stills. Stream results to disk.

An input is an array beginning with tick and operation. For down and up append a browser KeyboardEvent.code supported by the game. For look append horizontal and vertical relative mouse motion in CSS pixels. For wheel append signed vertical pixels. For buttonDown and buttonUp append the browser mouse button number (0 for left, 1 for middle or 2 for right) and viewport x and y in CSS pixels. For touchStart, touchMove, touchEnd and touchCancel append a nonnegative safe integer contact id and viewport x and y. Coordinates start at the upper left and exclude the right and bottom edges. Use actual event targets, pointer capture, normal hit testing and the same relative-mouse path as locked play. Apply relative movement exactly once even at the first motion. A clear operation has no arguments and invokes the same release as loss of focus. Reject unmatched transitions, duplicate holds, unknown operations and live contacts or held keys at the end. Clear on failure too.

KeyW down at 0 sets forward on the first update and stays held through update 30 when released at boundary 30. ArrowLeft down at 30 and up at 45 applies 15 updates of the existing 2.16 radians per second, a turn of 0.54 radians. Release stops further turning. A clear at 30 instead of the W release cancels the hold before update 31. A press and release on one boundary give no held movement. Preserve one-shot edges and buffers from Controls, including its Space latch. The game decides whether an action starts, contacts, misses, cancels or recovers. Record the input before dispatch and the resulting events in order at their emitting tick and substep. Never inject an outcome or move either body to reproduce a contact.

### Record the same moment from each view

Accept 1 to 8 uniquely named cameras per case, chosen to cover simultaneous comparisons while bounding work per sample. Each camera records all listed stills. With `video:true` each also produces a movie. With false the run produces only stills and the trace. A player camera uses the unmodified chase image with its HUD, arm shortening, aim and live projection. A fixed camera uses `at` in world [east, up, south] metres. A follow camera adds `offset` in the same axes to the current feet of `target`, either player or a registered actor id. Resolve the target after the update. Translation follows exactly, without any easing, yaw inheritance or extrapolation. Failure to find the target at any sampled time fails the take.

Use `angles` in radians for fixed and follow views. Yaw 0 looks north, positive yaw turns west and positive pitch looks down. Use the player yaw convention, observer pitch from −π/2 through π/2, zero roll and Three.js YXZ order with x rotation equal to negative pitch. At the vertical limits look straight up or down and retain yaw to orient the image. Use the Chase defaults of 56 degrees vertical field of view, 0.052 m near and 1250 m far, with viewport aspect. Render the scene without the player HUD in these two views. An optional `track` array of [tick, yaw, pitch] replaces the observer angles from each listed tick through the next change. Keep its ticks strictly increasing within 0 through N. The player cannot have a track.

The player simulation runs once per tick. Record the chase view first, then observers by id. Save and restore camera-dependent visibility, sky, weather, lens, shadow, reflection and render-target state around each observer. Use the same projection-dependent culling, materials, level of detail and post-processing as a game camera there. Request the regions seen by the observer independently without activating distant gameplay. Walls, closed doors and floors occlude normally. Glass retains its actual material. Do not push an observer through an obstruction, hide an occluder or redirect the player. Capture the actual compositor pixels for the player including UI, and the rendered scene pixels for observers. Freeze animations of the HUD on the case timeline. Reuse one pixel sample for a still and video at the same boundary. A render may never tick the world, consume an input, select an interaction or change the next chase frame.

Write lossless sRGB PNG files as CAMERA/TICK.png with decimal tick names, and CAMERA.webm with silent VP8 at 30 frames per second. Encode boundaries 0, 2, …, N − 2. Frame i has timestamp round(i × 1000000 / 30) microseconds and duration up to the next rounded timestamp. The first three timestamps are 0, 33333 and 66667 microseconds. The last possible frame starts at 3599966667 and ends at 3600000000 microseconds. Store equivalent container times to the nearest millisecond, with a final duration of N/60 seconds. Use 4000000 bits per second at 960 × 540, chosen for legible motion on the tested machine. Scale by pixel count, rounded to the nearest bit per second, from 790123 at 320 × 320 to 129453827 at 4096 × 4096. Check actual support for that configuration. Feed WebCodecs explicitly timestamped frames, flush it and mux WebM locally. Decode the finished track and verify dimensions, count, timing and seek to the last frame before success. A screen recorder driven by elapsed wall time would duplicate frames on a slow machine.

### Compare evidence

Write manifest.json last. Include format version, normalized case, resolved start, content digests of the build and assets, execution environment, effective settings, ordered file inventory with byte lengths and digests, timebase, expected counts and completion status. Use SHA-256 for file integrity. Keep relative paths inside the recording. Save trace.jsonl with one entry at every boundary from 0 through N. Include player pose and activity, aim, applied input edges, held state, environment, ordered events, registered observations, actor state digest, exact camera transforms, projection and sampled frame references. At each sample record a digest of raw row-major 8-bit RGBA pixels before compression, plus renderer counters. Store host elapsed times separately from deterministic fields.

Replay validates the original inventory and case, builds from the current source and runs in a new context without using recorded poses as inputs. Compare ordered events, ticks, ids, inputs and counts exactly. Serialize positions and angles to the nearest millionth of a metre or radian for comparison, chosen to expose submillimetre drift. On the same build and execution profile require identical state and raw pixel digests, including at video-only boundaries. Never grade pixels by the compressed movie's file digest. Write comparison.json with the first differing tick, field or view, expected and actual values and links to both sets of evidence. For differing PNGs include a pixel difference image and maximum absolute channel error. A changed build or graphics profile must still produce fresh evidence and name the mismatch. Report it as a cross-build or cross-profile comparison and never certify exact reproduction.

## States and edge cases

Validate, build, open, settle, run, drain, verify and publish in order. Test startup failure with a runner-owned request interceptor and test stalled encodes, late results and pixel changes with injected test doubles at the encoder and sample boundaries. These are test controls outside the case file. Never accept arbitrary code in a case. Each run owns a unique temporary directory beside its requested destination, one loopback server on an assigned port, one new browser context and its own encoder resources. Never overwrite an existing output. On success close resources and rename the complete directory into place. Use exit 0 for success, 1 for invalid or incomplete runs and 2 for completed replays with differences or incompatible profiles. A failed replay cannot alter the original recording.

Use the existing 90 second view timeout per readiness gate, measured by the host. Use the same limit for build startup, a stalled encode, a pending file write or shutdown, chosen to catch deadlocks even on long takes. At 90 seconds with no completion fail with the stage, tick, view and missing resource. Treat page errors, required asset failures, wrong pose or environment, lost WebGL context, unexpected navigation, unsupported encoder, disk failure or cancellation as terminal. Stop scheduling work, invalidate the run id, release inputs, abort pending requests, close frames, discard queued chunks and detach callbacks. Ignore any late result carrying the old id. Close the context and browser, stop only the owned server by process handle, await exit and remove the partial output. Report the failure on stderr. A fresh invocation starts at zero even after cancellation. Reload during a take aborts it. No game save, storage preference, pointer lock or capture session carries over. A second simultaneous invocation owns separate resources and must fail cleanly if it loses a race to publish to the same destination.

## Interfaces

Put browser code in `src/things/capture-harness/` and the Node command, schema, encoder support, examples and focused tests in `tools/things/capture-harness/`. Use the installed playwright-core and Chrome. Use the private build and server pattern in tools/build.mjs and tools/server.mjs with --view-root. If the default resolver stalls in a synchronized source directory, use the explicit local resolver pattern from [the isolated view build](../../tools/world/findings/weather-tree-clearance/view-build.mjs), preserving the actual game entry, feature discovery, fonts and assets. Keep the release output untouched.

At the time of writing the synchronized source had no accepted feature-modules spec. The [feature-modules wishlist entry](../wishlist/foundations.json) provides setup access to scene, ground, physics, people and clock, a per-frame update, save data and teardown. Register through that item's actual lifecycle. Bind the capture adapter during setup only in a loopback QA take, observe the normal update once and release subscriptions at teardown. Contribute no save data. If setup occurs after clock or random initialization, prime those in the browser init script. If the registry lacks a pre-update gate or final render hook, add only the guarded handoff at the existing QA boundary in src/main.ts. Expose the existing freeze, go, controls, waterloo, update, render, chase, terrain, renderer and info through that handoff. Keep gameplay input authority in src/input.ts. Share its event routing for relative motion or pointer capture if synthetic events cannot reproduce locked input. Use a capture-only clock override in src/weather.ts if the report would skew the requested instant. The regular game, ordinary ?qa sessions, tools/world/views.mjs, tests/play.mjs, survey replays, storage and build commands retain their current behaviour. Replace or delete no existing file, command, selector or saved value.

Publish the version 1 case schema and a Node API `record(caseData, out)` and `replay(manifestPath, out)` that resolve to the written manifest and comparison paths where present. Both CLI and API use the same validator. Provide a QA registry `registerCapture(id, adapter)` returning an unsubscribe function. Reject duplicate ids. Support optional adapter methods `prepare(params, seed)`, `ready(name)`, `target(id)`, `observe(tick)` and `dispose()`. Preparation returns the resolved fixture. Readiness returns a promise. Target returns world [x,y,z] metres. Observation returns JSON including ordered events. Qualify names with the owning item id and a slash. Fail on unknown ids, missing requested capabilities, rejected promises or nonfinite observations. Dispose in reverse registration order even after partial preparation.

I parsed each JSON array in design/wishlist and filtered for deps including capture-harness. The query returned six direct consumers. Per-house-facade-fitting uses fixed poses and lossless stills. Environment-debug-controls supplies prepare and ready for snow, wetness, foliage and clock scrubbing. An explicitly requested scrub owns civil time after the initial instant and must report it each tick. People-variety-audit uses seeded population fixtures, actor targets and observations. Movement-test-courses uses the input timeline, contact events and per-tick pose. Replay-recorder-and-editor can consume the case, camera tracks, video and timebase without launching the QA command during play. Performance-budget receives device metadata and per-view counters plus separate host durations for simulation, rendering, readback and encoding. It owns device budgets and measurement on reference hardware.

## Coverage

Use one runner per invocation and no placed world objects. Apply the same lookup to every playable coordinate and registered level in Waterloo and Kitchener as the map grows. Never substitute the default spawn for missing map data. Support every sky, every valid local minute, both device modes and any mix of the three camera types. There is no probability of selecting a different pose or a random view. The test locations sample a campus walkway, a shop frontage and a park court. They do not define an allowlist.

## Art direction

The recorder adds no visible geometry, overlay or texture to the game. At zero placed instances it adds zero triangles, zero scene draw calls and zero MB of scene textures. Compare against the unmodified game frame at the same pose. Do not add a watermark, a colour filter, a substitute model or a cut to a different camera. No Blender asset or reference prop is required.

Budget one ordinary scene render per requested view at a boundary, with zero extra simulation steps for observers. Keep at most two unconsumed raw frames across all encoders, chosen to allow one frame in transfer and one awaiting consumption. Apply backpressure before reading another. At four bytes per pixel the raw queue spans 2 × 320 × 320 × 4 = 819200 bytes through 2 × 4096 × 4096 × 4 = 134217728 bytes. At 960 × 540 it holds at most 4147200 bytes even for eight cameras. Count outstanding owned raw buffers until release. Record the high-water count and bytes. This limit excludes the game's render targets and internal codec allocations.

## Milestones

```json
[
  {
    "title":"Record a seeded walk from the player and a fixed camera",
    "goal":"Run version 1 Markdown or JSON cases in the game with controlled time, weather, readiness, fixtures and input. Write verified PNG stills, a trace and a manifest for player and fixed views with video off. Reject invalid starts and clean up failed runs."
  },
  {
    "title":"Replay synchronized movies and following views across the map",
    "goal":"Complete the schema, follow targets, observer tracks, streaming video, replay comparison and performance reporting. Support every available place and level through the same interfaces and verify recovery, camera independence and matching frames."
  }
]
```

## Acceptance checks

Use the source root and this spec for SPEC. Use a different nonexistent destination path beside source for every invocation. The following cases use chosen test inputs. Each numbered check inherits the entire named case, including its readiness gates, date, seed, starting state, cameras and input times. Leave everything else at the pristine start defined above. For each milestone inspect the player and wide results from its first check and use the tick 0 pair for the board. Convert copies to JPEG for upload and keep the original PNGs for comparison.

```capture
{
  "version":1,"id":"quad","device":"desktop","viewport":[960,540],
  "pose":[46.24,44.16,0.644,0.19],"when":"2026-10-06T13:00:00-04:00",
  "sky":"Clear","seed":17,"wait":["game","fonts","terrain","pose"],
  "ticks":60,"inputs":[[0,"down","KeyW"],[30,"up","KeyW"],[30,"down","ArrowLeft"],[45,"up","ArrowLeft"]],
  "cameras":[{"id":"close","type":"player"},{"id":"wide","type":"fixed","at":[46.24,11.4864,53.16],"angles":[0,0.5]}],
  "stills":[0,30,45,60],"video":false
}
```

```capture
{
  "version":1,"id":"court","device":"desktop","viewport":[960,540],
  "pose":[720.51,448.82,2.093,0.12],"when":"2026-10-06T13:00:00-04:00",
  "sky":"Clear","seed":17,"wait":["game","fonts","terrain","pose"],
  "ticks":60,"inputs":[[0,"down","KeyW"],[30,"up","KeyW"],[30,"down","ArrowLeft"],[45,"up","ArrowLeft"]],
  "cameras":[{"id":"close","type":"player"},{"id":"wide","type":"fixed","at":[720.51,1.12,457.82],"angles":[0,0.5]},{"id":"rail","type":"follow","target":"player","offset":[0,6,9],"angles":[0,0.5]}],
  "stills":[0,30,45,60],"video":true
}
```

```capture
{
  "version":1,"id":"shops","device":"desktop","viewport":[960,540],
  "pose":[246.28,-244.24,-1.15,0.19],"when":"2026-10-06T16:00:00-04:00",
  "sky":"Rain","seed":17,"wait":["game","fonts","terrain","pose"],
  "ticks":60,"inputs":[[0,"down","KeyW"],[30,"up","KeyW"],[30,"down","ArrowLeft"],[45,"up","ArrowLeft"]],
  "cameras":[{"id":"close","type":"player"},{"id":"wide","type":"fixed","at":[246.28,13.546431,-235.24],"angles":[0,0.5]},{"id":"rail","type":"follow","target":"player","offset":[0,6,9],"angles":[0,0.5]}],
  "stills":[0,30,45,60],"video":true
}
```

1. Milestone 1 runs `record` with `--case quad`. Check 13 × 60 = 780 local minutes, player height 5.4864 m and the yellow inset left of the path at Arts Quad. The wide camera starts 5.4864 + 6 = 11.4864 m up and 44.16 + 9 = 53.16 m south. The lamp and paving stay fixed in that view. The player advances northwest during the first 30/60 = 0.5 s. Aim at tick 45 and tick 60 is 0.644 + 0.54 = 1.184 radians. Expect 60 + 1 = 61 trace rows, 2 × 4 = 8 PNGs and zero movies. Repeat from the same object saved as JSON. Require both traces and every raw sample to agree under the comparison rules.

2. Milestone 1 repeats quad with [30,"clear"] replacing the KeyW up event, before the turn. Check that forward is released, the 15 turning updates still occur and the final aim remains 1.184 radians. Separately change the last up to tick 60. Reject that script before launch because 60 − 1 = 59 is the last input boundary. With an unchanged valid quad use a runner test that rejects the ground.bin request during startup. Expect exit 1, the failed asset name and no completed output or surviving child. Restore the request and rerun the first check in a fresh context. All eight images must be reproducible.

3. Milestone 1 measures quad at boundary 0. On 19 December I read walk.info() after each of three identical frozen draws per view. The player returned 345 calls and 3352796 triangles each time. Wide returned 540 calls and 3925744 triangles. For the builder's current build run a paired control using the same start, assets, projection and ordinary lens with capture readback disabled. Require zero additional calls and triangles per view relative to its paired control and one draw of each requested view for the sample. The measured example sums to 345 + 540 = 885 calls and 3352796 + 3925744 = 7278540 triangles. Use the current paired values if world content changes. Lens.draw resets these counters for every draw. Read before switching cameras. The smoothed ms field updates in the live animation loop and cannot measure frozen steps.

4. Milestone 2 records court and replays its manifest in a fresh directory. At 780 local minutes the player sees the hoop ahead at Waterloo Park. The wide view includes the free throw circle and fence. At tick 0 the follow camera starts at [720.51, −4.88 + 6, 448.82 + 9] = [720.51, 1.12, 457.82] m. Its scene pixels must match wide at this instant. By tick 60 the player has moved west and south, the fixed camera has stayed put, the follower has translated by the player's exact displacement and both observer yaws remain 0. Player yaw is 2.093 + 0.54 = 2.633 radians. Inspect all three movies. Each contains 60/2 = 30 frames over 60/60 = 1 second. The last starts at round(29 × 1000000/30) = 966667 microseconds before muxing. Expect 3 × 4 = 12 stills including tick 45 between movie frames and tick 60 after the last one. Require exit 0 and zero differing state rows or raw frames.

5. Milestone 2 records shops twice and replays the first take. Check 16 × 60 = 960 local minutes and Rain at University Shops Plaza. The canopy and shop windows appear on the left of the player image and parked cars on the right. In the wide view the shop corner stays fixed behind the walkers. The camera is 7.546431 + 6 = 13.546431 m up and −244.24 + 9 = −235.24 m south. The final aim is −1.15 + 0.54 = −0.61 radians. Check the same 90 video frames and 12 stills across takes. In two pre-tool probes the first player render varied by 3638072 − 3614460 = 23612 triangles despite matching player motion and loaded terrain. Require the builder to settle the visible geometry and reproduce the first image too. A match at the end alone fails.

6. Milestone 2 repeats court with only close, then with all views and `"track":[[30,0.25,0.5],[45,0,0.5]]` on rail. The observer turns for 15/60 = 0.25 s. All 61 player states, the 30 player video samples and four player stills must match check 4. The fixed view remains unchanged. In a test copy of the recording remove close/45.png. Replay must identify that missing file and exit 1 before launching. In a separate test flip the least significant bit of the red channel at pixel (0,0) of the newly sampled close image at tick 45 before comparison. Require exit 2, first difference close at 45, maximum error 1 and a one-pixel difference image. Keep the originals unchanged.

7. Milestone 2 runs court with a test encoder that holds its first two raw frames until the queue reaches its limit, then releases one whenever full and drains at end. Check a peak of two frames and at most 4147200 raw bytes, 60 world updates and 90 encoded frames. Per view the 30 video boundaries already include 0 and 30. Adding 45 and 60 gives 32 distinct sample boundaries, or 3 × 32 = 96 view samples. Repeat with a forced encoder failure on the second frame, then deliver the old callback during a fresh court run. Expect no published failed take and the original 96 matching samples from the new run.

8. Milestone 2 uses court for a same-pose detail comparison. Capture wide at tick 0 under ordinary detail selection and again with the recording path forced to retain the full game buffers and full source detail for the court. Use a QA-only detail selector with the level-of-detail provider when available. For the current court geometry built by [park sports](../../src/park-sports.ts), hold the same meshes and verify identical geometry and material bindings in both passes. Require zero pixels with an absolute difference above 0 per 8-bit RGB channel across 960 × 540 = 518400 pixels, chosen because this tool may introduce no reduction. Inspect the painted arc, net and backboard in both. A smaller internal recording buffer fails even if it was enlarged to the requested dimensions.

## Out of scope

The player controller and individual mechanics own movement, timing and contact outcomes. World-streaming and level-of-detail own region delivery and asset variants. Feature-modules owns feature discovery. Game-clock and environment-debug-controls own calendar policy and environmental editing. Performance-budget sets hardware targets. Replay-recorder-and-editor owns the player-facing timeline, audio mix and editing tools. The capture command supplies reproducible evidence. It does not decide whether a mechanic feels right, change the board or publish a recording.
