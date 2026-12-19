# Fast-travel flight in the style of the character-switch camera

## Summary

Choosing a destination on the full map, a named place or a dropped pin, starts a flight that lifts the camera off the player in three pulls with a 0.60 s hold after each, rises through a thin cloud layer, pans or veils across to the destination, waits above it until the destination has streamed in and the landing is committed, then drops in three steps and swings into the follow camera behind the player standing at the new place. The flight renders the one game scene through level of detail, so there is no painted stand-in city, no crossfade and no white flash. It plays the same from outdoors or indoors, in any weather and over any distance. If the destination cannot load or the landing is blocked, the flight returns the player to the start and says why. It lives in `src/things/fast-travel-sky-switch/` and replaces `src/aerial.ts`, `src/aerial-park.ts` and the CSS haze overlay.

## References

1. "GTA 5 Character Switching [HD] (HD 720p)", channel GrandTheftAuto5, uploaded 2013-09-15, 1280×720 at 30 fps: https://www.youtube.com/watch?v=Yb7i5G0Hywk. One switch, timed with a per-frame difference trace and contact sheets. The lift starts at frame 551 (18.37 s) and settles overhead at frame 569. Later pulls are cuts at frames 613, 632 and 651 (20.43, 21.07, 21.70 s), 19 frames (0.63 s) apart; after each cut the image moves by only 1 to 5 of 255 per frame, which reads as a hold. The pan runs frames 674 to 700 (0.90 s) in haze, the wait over the destination frames 701 to 887 (6.23 s, loading). Descent cuts at frames 888, 987 and 1063 (29.60, 32.90, 35.43 s); the swing down behind the car runs frames 1094 to 1150 (1.90 s). Take the structure, not the green tint, over-bright cuts or the white cloud frame at 651.
2. "How To Switch Characters In GTA 5 (PS4, PS5, Xbox, & PC)", channel Chad Reddings, uploaded 2024-07-10, 1280×720 at 60 fps: https://www.youtube.com/watch?v=tkAPjIH79Zk. Switch one: the swing from behind the player to overhead starts at frame 2816 (46.93 s) and its motion falls below a difference of 3 after 23 frames (0.38 s); pulls at frames 2864, 2900 and 2936 (47.73, 48.33, 48.93 s), 36 frames (0.60 s) apart; pan frames 2976 to 3008 (0.55 s); wait frames 3009 to 3047 (0.65 s); first descent cut at frame 3048. Switch two: the swing starts at frame 4155 (69.25 s) and settles by 4181 (0.43 s); pulls at frames 4192, 4227 and 4264 (0.58 to 0.62 s apart); pan frames 4304 to 4337 (0.57 s); wait frames 4338 to 4376 (0.65 s); descent cuts at frames 4377 and 4414 (0.62 s apart). Take the 0.42 s swing, the 0.60 s pull period, the 0.55 to 0.90 s pan and the 0.65 s minimum wait.
3. W3C, WCAG 2.2, Recommendation 2023-10-05, success criterion 2.3.1 and "general flash": https://www.w3.org/TR/WCAG22/#three-flashes-or-below-threshold. A general flash is a pair of opposing changes in relative luminance of 0.10 or more. Take 0.10 as the largest allowed rise in mean relative luminance; this makes "no white flash" measurable.
4. MDN, "prefers-reduced-motion" (accessed 2026-12-19): https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion, already read in `src/main.ts`.
5. OpenStreetMap at Erb Street West and Caroline Street, Uptown Waterloo (accessed 2026-12-19): https://www.openstreetmap.org/?mlat=43.46442&mlon=-80.52544#map=18/43.46442/-80.52544. The game's street data (`public/assets/campus.json`, built 2026-12-13) has Caroline Street North ending and Caroline Street South starting at 624 m south, 1,305 to 1,366 m east, where Erb Street West crosses. The map accepts a landing at (1340, 620) with no offset; this is the Uptown destination in the checks. King and Erb and Waterloo Public Square are still outside the playable edge.
6. City of Waterloo imagery archive, layer 44, spring 2026: https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer. Compare L3 views against it for layout.

## Player experience

The player picks "Laurel Creek" on the map and the map, HUD and crosshair vanish. The camera swings up over the player's head in a fast, slowing arc; after about 0.4 s the character is seen from straight above, screen-up still where they were looking, colour slightly muted and corners darker. It holds just over half a second, creeping higher. A snap with a short zoom blur lifts it to low-aircraft height and it holds again. A third snap pulls it through a thin, broken cloud layer to where all of campus fits on screen.

For a close destination the city slides underneath until the destination is centred. For a far one the cloud thickens into a soft veil, never brighter than the city, and thins again over the destination. The camera waits there at least 0.65 s, clouds drifting with the real wind, until the destination is ready; after 4 s a small line reads "Arriving at Laurel Creek".

It drops in three steps mirroring the climb, the second ending just above the player at the new place, then swings for 0.8 s into the follow camera and the HUD returns. Rising whooshes mark each pull, a wind bed plays in the clouds and falling whooshes mark each drop.

A good version is quick and rhythmic and the city looks the same at every height. A bad version swaps to a flatter painted map at altitude, pops trees or roofs, flashes bright entering cloud, freezes the city, shows ceilings from inside, lands and then jumps back when the landing fails, or smears rain across a view from 600 m.

## Behaviour and numbers

**Clock.** The flight has its own millisecond timeline. Each frame adds elapsed real time capped at 65 ms (today's rule in `src/aerial.ts`), so a slow or hidden tab stretches the flight instead of skipping beats.

**Ground reference.** g0 is the player's y at departure and g1 the ground at the committed landing. Heights below are above the ground reference, which blends from g0 to g1 over the pan with the pan's curve.

**Levels.** The flight camera uses a 50° vertical field of view (chosen: narrower than the 55 to 68° follow camera so overhead views flatten like the footage) and looks straight down at L1 to L3.
- L1 = 8 m (chosen: the player's shoulders fill about 7% of the frame height). If the player is indoors or `phys.plan.at(x, z)` returns a layout covering them, L1 = `b.base + b.h` − g0 + 6 m for that layout's block `b`: 3.94 + 16.58 − 3.965 + 6 = 22.6 m for the Davis Centre start in the checks. L1 is at most 0.4 × L3.
- L3 = clamp((R_far − 20 m) / (tan 25° × √(1 + aspect²)), 200 m, 620 m), where R_far is the far-detail radius world-streaming guarantees (710 m assumed). The L3 footprint, corners included, stays inside streamed far detail. At 16:9 L3 is 620 m; 21:9, 583 m; 2560×1080, 575 m; 32:9, 400 m; a 430×820 phone, 620 m. With today's 410 m terrain radius as R_far it is 410 m at 16:9.
- L2 = √(L1 × L3), so each pull multiplies height by the same factor: 70.4 m (8.8×) outdoors at 16:9, 118 m from the Davis Centre roof.
Levels are recomputed on resize; a running step eases to the new target.

**Climb.** Heights move in log space.
- Pull 1, 0 to 420 ms: from the follow camera pose to directly above the player at L1/1.06, ease-out cubic `1 − (1 − t)³` on position (horizontal linear, height in log space), orientation (slerp to pitch −90° keeping the follow yaw) and field of view (follow value to 50°). Source: the 0.38 to 0.43 s swings in reference 2.
- Hold 1, 420 to 1,020 ms: creep from L1/1.06 to L1, ease-out cubic (chosen: 6% over 0.60 s matches the slow drift after each cut in both references).
- Pull 2, 1,020 to 1,180 ms: log-height L1 to L2/1.06, smootherstep `6t⁵ − 15t⁴ + 10t³` (chosen: the footage cuts in one frame; 160 ms keeps the snap while streaming and level of detail see every height).
- Hold 2, 1,180 to 1,780 ms: creep to L2.
- Pull 3, 1,780 to 1,940 ms: to L3/1.06, through the cloud planes.
- Hold 3, 1,940 to 2,540 ms: creep to L3.
The 600 ms holds match the 0.58 to 0.63 s pull spacing in both references and the direction.

**Pan.** Starts at 2,540 ms. d is the horizontal distance from departure to the requested landing. D_v = 0.75 × L3 (465 m at 620 m; chosen so a visible pan never crosses more than about one screen height).
- Visible, d ≤ D_v: T = 550 + 350 × d / D_v ms (550 ms at 0 m, 900 ms at D_v; source: 0.55 to 0.90 s pans in references 1 and 2). Position and yaw (shorter arc from departure yaw to destination yaw) follow smoothstep `3t² − 2t³`.
- Veiled, d > D_v: 900 ms. From 0 to 350 ms the veil rises 0 to 1 (smoothstep) while the camera moves toward the destination at v = D_v / 0.9 s (517 m/s at 620 m). From 350 to 550 ms the veil is opaque and the camera jumps to 0.35 s × v short of the destination. From 550 to 900 ms the veil falls to 0 while the camera covers that last stretch. The jump is d − 0.778 × D_v, positive for every d > D_v, so the camera never moves backwards, and 900 ms equals the longest visible pan, so the variants meet without a step. Yaw turns linearly.

**Wait.** The camera holds at L3 over the destination for at least 650 ms (source: 39 frames at 60 fps in both switches of reference 2) and until readiness (see States). Only clouds move, at the wind `(windX, windZ)` × 3, clamped to 4 to 30 m/s (chosen: visible from 620 m without racing). At 4,000 ms of waiting the arrival line appears; at 25,000 ms the flight fails with `timeout` (chosen: about three times the slowest load seen today).

**Descent.**
- Step 1, 160 ms: log-height L3 to L2 × 1.06, smootherstep. Hold 4, 600 ms, creeping down to L2.
- Step 2, 160 ms: to L1 × 1.06 above the landing (L1 recomputed there, normally 8 m). Hold 5, 600 ms, creeping to L1.
- Step 3, 800 ms (chosen: reference 1's 1.90 s swing is for a car; on foot the arm is shorter): from overhead to the pose that `chase.place(destination.yaw, destination.pitch)` plus one snapped camera update gives, smootherstep on position, orientation and field of view.
With an instant load the flight takes 2,540 + 550 to 900 + 650 + 2,320 = 6,060 to 6,410 ms.

**Zoom blur and grade.** A post pass after the scene: radial blur toward the centre with strength s = min(0.06, 0.0024 × |d ln h / dt|) of the half-diagonal, 8 taps. At pull 2's peak d ln h / dt = ln(66.4 / 8) × 1.875 / 0.16 s = 24.8 /s, so s = 0.060; in holds it is below 0.003 and the pass may be skipped. Grade (chosen, our own look): saturation × 0.85 and a vignette multiplying the corners by 0.80, ramped in over pull 1 and out over step 3. The pass only darkens or desaturates.

**Clouds.** Three horizontal planes, 4,000 m square, centred on the camera's x and z, at 0.62, 0.72 and 0.82 × L3 (384, 446, 508 m at 620 m). Opacity α = 0.35 × smoothstep(1 − c − 0.08, 1 − c + 0.08, n), with n four-octave value noise at world (x, z) / 650 m plus wind offset, seed 4127, and coverage c = 0.30 + 0.35 × the atmosphere's cloudiness (0 to 1). Mean transmittance through all three is 0.72 clear and 0.46 overcast. Planes fade in as the camera rises from 0.45 to 0.55 × L3, so L1 and L2 views never show them. Lit colour: the atmosphere's `lowSky` mixed 50% toward #dfe6ee by (1 − twilight); underside 0.78 × that; lit relative luminance capped at Y_ref + 0.15.

**Veil.** A screen-facing layer of the same noise at 1.5× scale, drifting 0.07 screen widths per second in the pan direction, contrast ±8%, coloured like the clouds but capped at Y_ref + 0.08.

**No-flash rule.** Y_ref is the mean relative luminance of a 32×18 downsample of the frame, read back once at the end of hold 2 (below the clouds). For any two flight frames at most 500 ms apart, the later mean relative luminance is at most 0.10 above the earlier, and no frame has more than 2% of pixels at 0.90 or above. Worst cases: crossing the clouds overcast (1 − 0.46) × 0.15 = 0.081, clear 0.04; the veil 0.08.

**Fog, clip planes, shadows, particles.** Fog density during the flight is min(atmosphere density, 0.536 / h), h the camera height: at 620 m the fog factor is 0.25 straight down and 0.42 at the corners (856 m away), and the two densities meet at 213 m, so nothing jumps. Near plane clamp(0.004 × h, 0.052 m, 3 m); far plane max(1,250 m, 2.2 × h). The sun's shadow camera widens to max(extent, distance(camera, target) × √(1 + aspect²) × 0.72) with normal bias × √(radius / extent), the rule now in the `src/main.ts` draw callback. Rain and snow particles fade out between camera heights of 25 and 40 m and back in on the way down.

**Level of detail and streaming.** Every frame renders the normal scene with the normal renderer and lens; the flight never swaps in another scene or blends two renders. At departure it requests from world-streaming far detail of radius R_far around the start and the destination, mid detail of radius 2 × 1.085 × L2 (152 m at 16:9) around both, and near detail of radius 310 m (today's `travel()` radius) around the destination. It holds the start's requests until commit and releases them when step 3 ends. Level of detail follows the flight camera like any camera; every switch during the flight blends over at least 250 ms or covers under 0.05% of the screen.

**World and player.** The world keeps updating every frame. Input is cleared; the player stands still and cannot be targeted, damaged or pushed until step 3 ends.

**Audio** (Web Audio on the game's context and output, no files). Pull whoosh: white noise through a band-pass sweeping 300 to 1,800 Hz over the pull plus a 250 ms tail, peak −14 dBFS. Drop whoosh: the same, 1,800 to 300 Hz. Cloud bed: noise low-passed at 400 Hz at −24 dBFS while the camera is above 0.45 × L3, 300 ms fades. Ambience ducks 12 dB from departure and recovers over step 3. 

**Reduced motion.** With `prefers-reduced-motion: reduce` there are no pulls, pan or steps: the screen fades over 300 ms to the current frame's mean colour (luminance unchanged), waits for readiness as the flight does, commits and fades back over 300 ms at the destination.

## States and edge cases

**Phases:** `idle`, `pull1`, `hold1`, `pull2`, `hold2`, `pull3`, `hold3`, `pan`, `wait`, `step1`, `hold4`, `step2`, `hold5`, `step3`, `idle`; plus `return` after a failure and `fade` for reduced motion. `body.flying` is set from departure to the end of step 3 or the return, which keeps today's CSS hiding the HUD and crosshair and the plaza shortcut tests working.

**One press.** A click or tap on a place row, map pin or Depart runs the map's travel callback. If a travel guard refuses (detained, on a moving bus, carrying books, or a guard another item registered), the map shows its message and nothing else happens. Otherwise, in the same frame, the flight takes a new integer id, clears held input, closes the weather panel, starts the streaming requests, emits `travel:depart` and enters `pull1`. There is no cancel; further presses, Escape, M, P and pause do nothing until `idle`. Keys held through the flight do nothing after landing until pressed again. The destination becomes final at commit.

**Readiness**, checked in order from the start of the pan: (1) the destination's near and mid requests have resolved; (2) `landing(phys, x, z)` from `src/travel.ts` returns a point within 30 m of the requested point (chosen; the map already reports offsets in metres); (3) commit: today's `go(x, z, yaw, pitch)` runs once with that point, teleporting the player, resetting rooms and residents, leaving any car and placing a walked pet, and `travel:arrived` is emitted; (4) warm-up: one offscreen render and `renderer.compileAsync(scene, camera)`, as now. Step 1 starts when all four are done and `wait` has lasted 650 ms.

**Failures.** A rejected streaming request is retried once at once; a second rejection fails with `load`. No landing within 30 m fails with `landing`. 25 s of waiting fails with `timeout`. On failure before commit the veil closes over 350 ms, the camera moves to L3 over the start (still resident), the veil opens over 350 ms, the camera waits 650 ms and steps down to the player, who never moved, ending at their original follow pose. The map then opens with "Landing no longer clear · Choose another point" for `landing` or "Couldn't reach <label> · Try again" otherwise, and `travel:failed` is emitted. After commit only context loss can fail.

**Late results.** Every request carries the flight id. A result for any other id is ignored and its request released, so a load that finishes after a `timeout` cannot commit a landing.

**Interruptions.** Hidden tab: frames stop and resume where they were. Resize: levels and the running step retarget. WebGL context loss: the flight ends at once, the player stays at the start before commit or the destination after, the follow camera snaps and the HUD returns; `travel:failed` has reason `context`. A script error runs the same cleanup in a `finally`, then today's `fail()` path.

**Starts.** Indoors on any floor, pull 1 keeps its curve, but on the first frame the camera would come within 0.3 m of the ceiling above it (`phys.roof(x, z, y)`), it jumps to 0.5 m above the covering block's top and continues to L1 from there, with that frame blurred at pull 2's peak strength. The roof hides the player at L1, as in the footage; bridges and canopies work the same way. In a car, the car shows during the climb and commit leaves it parked at the start for the vehicle items. Swimming, heights are measured from the water surface. The first placement on load never flies.

**Destinations.** Always outdoor landings; one at the start still plays the full flight.

**Time, weather, season.** Clouds and veil take their colours from the atmosphere every frame, and at night Y_ref keeps them dark. Fog weather looks clearer from above because the flight takes the lower fog density. Snow raises Y_ref and the caps. Game time runs during the flight.

**Persistence.** The flight saves nothing; a reload mid-flight starts the game as any reload does.

**Other items.** The wanted-level item registers a guard to refuse travel while police search. Residents see the player stand still until commit, then vanish.

## Interfaces

**Provides**, from `src/things/fast-travel-sky-switch/index.ts`:
- `startFlight(destination: Destination, options: {pin: boolean}): Promise<{ok: true, x, z} | {ok: false, reason: 'load' | 'landing' | 'timeout' | 'context'}>`, called by `travel()` in `src/main.ts` in place of `Aerial.fly`; `travel()` keeps its guards, `go()` and map messages.
- `addTravelGuard(check: () => string | undefined)`, returning a refusal message or nothing.
- `flight.active`, `flight.phase`, `flight.id`, `flight.levels(): {L1, L2, L3}`.
- `CustomEvent`s on `document`: `travel:depart` {id, from: {x, z}, to: {x, z, label}}, `travel:arrived` {id, x, z}, `travel:landed` {id}, `travel:failed` {id, reason}.
- QA on `walk.flight` with `?qa`: `clock('manual' | 'real')`; `step(ms, {world})` advances the timeline and renders a frame; `hold(true | false)` freezes the timeline while frames keep rendering; `trace`, per frame {t, phase, x, y, z, yaw, pitch, Ymean}; `readiness(promise)` adds a promise the next flight must also wait for; `observe(pose | null)` renders from a fixed debug camera while the flight camera still drives streaming and level of detail; `clouds(bool)` shows or hides the cloud planes.

**Uses from third-person-camera** (no accepted spec; assumed from its wishlist line and `src/camera.ts`): the render camera `chase.camera`, `chase.place(yaw, pitch)`, its pose after one snapped update and its yaw. The flight overwrites the camera's pose, fov and clip planes after the world update and before drawing, restoring fov and clip planes at the end.

**Uses from world-streaming** (no accepted spec; assumed): `requestArea({x, z, radius, detail: 'near' | 'mid' | 'far'}): {ready: Promise<void>, release(): void}` and its guaranteed far radius R_far. Fallback: `terrain.loadStart(x, z, radius)` for near detail with no release, and R_far = 410 m.

**Uses from level-of-detail** (no accepted spec; assumed): selection by the active camera, and a switch log `lod.onSwitch(e => …)` with {id, from, to, blendMs, screenFraction} for the checks. Fallback: the still-camera captures in check 14 alone.

**Uses from full-map-screen** (no accepted spec; assumed from `src/hud.ts`): the `Destination` type {label, x, z, yaw, pitch}, the travel callback `(i, destination?)`, `hud.mark(x, z)` for pins and the panel elements `#pinTravel`, `#pinName`, `#pinMeta`, `#depart` for failure messages.

**Existing code**, and where each behaviour goes:
- `src/aerial.ts` (`Aerial`: painted ground texture, slab roofs, icosahedron crowns, `fly`, `animate`, `hold`) and `src/aerial-park.ts` (`paintPark`): no longer called after milestone 1, deleted in milestone 5. The timeline moves here; park markings, cleared crowns and the Silver Lake shoreline at altitude become the real scene's job through level of detail.
- `tests/aerial-trees.test.mjs`: deleted with `Aerial`; its rule that cleared crowns stay out of flights becomes part of check 14.
- `src/main.css` `.flying #game:after` haze with `--mist`, `--drift`, `--haze`, and `tests/aerial-haze.mjs`: deleted in milestone 2, replaced by the clouds and checks 5 to 8. The `.flying` rules hiding `#overlay`, `#place`, `#hud`, `#credit` and the crosshair stay.
- `src/main.ts`: the `Aerial` import, `let aerial`, the `fly` call and its draw callback (shadow widening moves here) give way to `startFlight`. `go()`, `hud.mark`, the guards, `closeWeather`, the reduced-motion branch and the "Landing no longer clear" panel stay; the panel now appears only after a return. The frame loop still skips its update while `travelling`, since the flight drives updates.
- `tests/play.mjs` travel section (holds `terrain.loadStart`, asserts camera y above 350 and `--mist` at most 0.5): rewritten in milestone 3 to hold `walk.flight.readiness`, assert phase `wait` with the camera within 2% of L3, then release and assert a landing within 20 m as before.
- `tests/plaza-shortcut*.mjs`: unchanged; they rely only on `body.flying`.

## Coverage

The flight covers every start the player can stand at and every destination the full map offers, across Waterloo and Kitchener as the map grows, with no per-place data and one flight at a time. Destinations are the map's ten named places (Arts Quad, University Shops Plaza, Engineering 7, Davis Centre, Student Life Centre, Laurel Creek, Waterloo Park, Warrior Field, Silver Lake, Perimeter Institute) and any pin. Variants: visible pan for trips up to D_v (465 m), such as Arts Quad to Laurel Creek (287 m) or Davis Centre to Laurel Creek (358 m); veiled pan beyond, such as Arts Quad to Erb and Caroline (1,400 m), Erb and Caroline to Laurel Creek (1,686 m) and today's longest, Warrior Field to Perimeter Institute (2,087 m). The veiled pan takes 900 ms at any distance, so a 25 km trip across both cities flies the same way. Starts outdoors, indoors, in a car or in water; six skies; day and night; desktop and phone. When King and Erb, Waterloo Public Square or Laurel Creek Conservation Area become playable, pins there need no change.

## Art direction

Nothing in the flight is a world object, so there is no Blender asset and no library material; only clouds, veil and post pass are new.

Clouds are our own soft, flat-bottomed, broken stratocumulus from value noise in a shader: irregular patches 200 to 800 m across with ground showing through the gaps, edges 0.16 noise units soft, undersides 22% darker, colours only from the atmosphere uniforms, no textures from any game, no text. The post pass is a radial blur and mild desaturating vignette with no tint, grain or bloom.

Budgets: clouds 3 draw calls and 6 triangles; veil 1 draw call and 2 triangles; post pass one full-screen draw of at most 1.0 ms at 1920×1080; at most one generated 256×256 single-channel noise texture (64 KiB). During the flight the scene stays within 1.2 × the draw calls and 1.15 × the triangles of the follow view at the Arts Quad in the same session (483 calls and 3.05 M triangles today).

Render beside it the follow-camera view at the Arts Quad (57.8 m east, 58.1 m south, yaw 1.438, pitch 0.084) at 10:00, Partly cloudy, next to the L1 and L2 frames of the same flight: roofs, trees and paths must keep their colours and shapes from ground to altitude.

## Milestones

```json
[
  {"title": "Flight timeline with three pulls, three steps and the swing-in", "goal": "Create src/things/fast-travel-sky-switch with the timeline and manual QA clock, trace, levels L1 to L3, the pull 1 swing, pulls 2 and 3, the 0.60 s holds, a plain visible pan, a 650 ms wait on the existing loadStart, steps 1 and 2 with holds and the 0.8 s swing into the follow camera. Render only the normal scene with the flight fog, clip plane and shadow rules, and switch travel() in src/main.ts from Aerial.fly to startFlight."},
  {"title": "Clouds, veil, zoom blur and the no-flash rule", "goal": "Add the three cloud planes with atmosphere colours and wind drift, the veiled pan beyond D_v, the brightness read-back with its luminance caps, the zoom blur and grade pass and the rain and snow particle fade. Delete the CSS haze overlay, its custom properties and tests/aerial-haze.mjs."},
  {"title": "Readiness, commit, failures and return home", "goal": "Use world-streaming requests at both ends, the ordered readiness checks with the 30 m landing rule, commit through go() with travel:arrived, one retry, the 25 s timeout, the return-home flight with map messages, flight ids that discard late results, the travel events and travel guards. Rewrite the travel section of tests/play.mjs."},
  {"title": "Indoor and covered starts, input and interruptions", "goal": "Add the roof jump and roof-based L1 for indoor and covered starts, water starts, the untargetable player with the world updating during the flight, cleared and ignored input, resize retargeting, hidden-tab behaviour, context-loss cleanup and the reduced-motion fade."},
  {"title": "Sound and proof of no level-of-detail pops", "goal": "Add the synthesised pull and drop whooshes and the cloud wind bed with ambience ducking, prove with the switch log and still-camera captures that nothing pops along the flight, meet the frame and draw-call budget, and delete src/aerial.ts, src/aerial-park.ts and tests/aerial-trees.test.mjs."},
  {"title": "Route matrix across the map, times and weather", "goal": "Run and record the route matrix: Arts Quad, Laurel Creek and Erb and Caroline in both directions, Warrior Field to Perimeter Institute, indoor starts in the Davis Centre, Mathematics & Computer and Student Life Centre, and all ten places from the Arts Quad, at 10:00 Partly cloudy, 22:30 Clear and 13:00 Rain, on desktop and phone, fixing every failure."}
]
```

## Acceptance checks

Shared setup unless a check says otherwise: open `/?qa` in Chrome at 1280×720 (desktop) or 430×820 with touch (phone), wait for `body.ready` and the loading screen at opacity 0, run `walk.waterloo.set({minute: 600, sky: 'Partly cloudy'})` (10:00) and `walk.flight.clock('manual')`, start flights with `walk.travel(i)` for place i or `walk.travel(-1, walk.hud.mark(1340, 620))` for Erb and Caroline, advance with `walk.flight.step(1000/60, {world: true})` and take page screenshots at the stated timeline times. Poses: A, Arts Quad, `await walk.go(57.8, 58.1, 1.438, .084)`; D, inside the Davis Centre, `const l = walk.plan.layouts.find(l => l.b.ref === 'DC'), d = l.doors[0]; await walk.go(d.x - Math.sin(d.yaw)*4, d.z - Math.cos(d.yaw)*4, d.yaw + Math.PI, .14)`, which puts the player at (−1.34, −311.95) on floor y 3.965 with `walk.rooms.active.l.b.ref === 'DC'`. The scripted flight camera ignores aim and is the recording camera; `observe` gives an independent one. Wait on the named events, never frame counts. Y is mean relative luminance from linearised sRGB with weights 0.2126, 0.7152, 0.0722.

1. Milestone 1, normal camera. Pose A, flight to place 5 (Laurel Creek, 287 m). In the trace, camera height above 5.207 is 7.55 ± 0.3 m at 420 ms, 8.0 ± 0.1 m at 1,020 ms, L2/1.06 ± 2% at 1,180 ms, L2 ± 1% at 1,780 ms and L3 ± 1% at 2,540 ms; `levels()` gives 8, 70.4 ± 1 and 620. Pitch is −90° ± 0.5° from 420 ms to step 3. The 1,000 ms screenshot shows the player from straight above at the centre, shoulders about 7% of frame height.
2. Milestone 1, wide view. Same flight. The 2,500 ms screenshot shows campus from 620 m with (57.8, 58.1) within 5% of the centre and ground, roofs and trees across the frame, no empty or single-colour area over 5% of it. After `travel:landed` the player is within 1 m of (−217, −25.8), the camera matches `chase.place(−1.76, .31)` within 0.05 m and 0.5°, and the HUD shows.
3. Milestone 1, edge case. Pose A, flight to place 0 (d = 0). The pan lasts 550 ± 17 ms, the wait 650 ± 17 ms and `travel:depart` to `travel:landed` 6,060 ± 34 ms. With `walk.flight.observe({x: 260, y: 420, z: 300, lookAt: [57.8, 300, 58.1]})` the camera marker climbs straight up over the player and comes down the same line. Between 420 ms and step 3 the camera is never below the player's head.
4. Milestone 1, performance. Pose A, real clock. Record frame times and `renderer.info.render` over a 6 s walk at pose A, then over a flight to Erb and Caroline. Flight p95 frame time is at most 1.15 × the walk's; at L3 draw calls are at most 1.2 × and triangles at most 1.15 × the walk's.
5. Milestone 2, normal camera. Pose A, flight to place 5. The 1,700 ms screenshot (70 m) is identical to the same frame with `walk.flight.clouds(false)`. The 2,500 ms screenshot shows cloud over 20% to 60% of the frame with ground visible through every gap.
6. Milestone 2, wide view and veil. Pose A, flight to Erb and Caroline (1,400 m). In screenshots every 50 ms from 2,540 to 3,440 ms, frames from 2,890 to 3,090 ms are veil (no ground features, contrast within ±8%) and at 3,440 ms (1340, 620) projects within 5% of the centre with streets and roofs showing. The camera's distance to the destination never increases.
7. Milestone 2, edge case, no flash. The flight of check 6 at 10:00 Partly cloudy, at 13:00 Overcast (`minute: 780, sky: 'Overcast'`) and at 22:30 Clear (`minute: 1350, sky: 'Clear'`). For every pair of frames at most 500 ms apart, the later Y exceeds the earlier by at most 0.10, and no frame has more than 2% of pixels at Y ≥ 0.90.
8. Milestone 2, edge case, weather. 13:00 Rain, pose A, flight to place 5. At 2,500 ms `walk.atmosphere.drops` is hidden or at opacity 0, no streaks show, and more of the frame is under cloud than in check 5. With `walk.flight.readiness(new Promise(() => {}))` and the real clock, a screenshot after 10 s of waiting shows the cloud pattern moved in the wind direction since the wait began.
9. Milestone 3, normal camera. Pose A, `walk.flight.readiness(new Promise(r => window.release = r))`, flight to Erb and Caroline, real clock. After 10 s the phase is `wait`, the camera is within 2% of L3 over (1340, 620), the arrival line shows and no ground-level frame has been drawn. After `release()`, `travel:arrived` fires within 500 ms, the descent plays and the player lands within 20 m of (1340, 620), not wet and not blocked; the end-of-hold-5 screenshot shows them from 8 m at the centre.
10. Milestone 3, edge case, failure. Pose A, `walk.flight.readiness(Promise.reject(Error('test')))` registered twice (try and retry), flight to place 5. `travel:failed` has reason `load`, the camera returns over the Arts Quad, steps down and ends within 0.05 m of the original follow pose, the player never moved and the map reads "Couldn't reach Laurel Creek · Try again". A second run with a never-resolving promise fails with `timeout` after 25 s of waiting, and resolving that promise afterwards does not move the player.
11. Milestone 3, wide view, landing. Pose A, flight to the pin `walk.hud.mark(1340, 620)`. On `travel:depart` replace `walk.phys.blocked` with `() => true` (verified to make `hud.mark` find no landing) and restore it on `travel:failed`. The reason is `landing`, the screenshot at the end of the return's wait shows campus from L3 over the Arts Quad, the player ends where they started and the map reads "Landing no longer clear · Choose another point".
12. Milestone 4, normal and wide view from indoors. Pose D, flight to place 5 (358 m). Pull times match check 1 within 17 ms; from 0 to 420 ms no frame shows a ceiling underside over 10% of the screen; `levels().L1` is 22.6 ± 0.1 m and the 1,000 ms screenshot shows the Davis Centre roof from 6 m with the player hidden. The 2,500 ms screenshot shows the Davis Centre and neighbours from 620 m with no interior geometry. The player lands outdoors with `walk.rooms.active` empty.
13. Milestone 4, edge cases. During a flight from pose A to place 5, Escape, M and W pressed at 1,500 ms do nothing, and W does not move the player after landing until pressed again. Resizing to 2560×1080 at 2,000 ms makes `levels().L3` 575 ± 2 m, reached by the end of hold 3. With reduced motion emulated the only phase is `fade`, Y moves by at most 0.02 in the fades and the player arrives.
14. Milestone 5, edge case, no pops. Pose A, flight to Erb and Caroline, `walk.flight.hold(true)` at 1,000, 1,700, 2,500 and 3,600 ms and mid hold 4 and hold 5, each for 2 s of real time with `step(0, {world: false})` every 16.7 ms. In screenshots 100 ms apart no 16×16-pixel block mean changes by more than 12 of 255. The switch log for the whole flight has no entry with `blendMs` under 250 and `screenFraction` over 0.0005. From pose A to a pin at (−260, −1190) (landable, offset 0), the L3 hold shows no crown at the cleared tree positions listed in `tests/aerial-trees.test.mjs` before its deletion.
15. Milestone 5, normal camera with sound. Sound on, audio recorded during a flight from pose A to place 5: rising sweeps start at 0, 1,020 and 1,780 ms (±20 ms), the cloud bed fades in from 1,870 ± 20 ms (camera passing 0.45 × L3) and out from 70 ± 20 ms after step 1 starts, three falling sweeps follow, peak −14 ± 1 dBFS. The end-of-hold-5 screenshot shows the player at the centre.
16. Milestone 5, performance and wide view. Check 4 again on desktop and phone and at 22:30 Clear; every budget holds and the 2,500 ms screenshot shows campus roofs in their real colours, not flat grey slabs.
17. Milestone 6, route matrix. Every route in Coverage at 10:00 Partly cloudy, 22:30 Clear and 13:00 Rain on desktop, plus Arts Quad to Erb and Caroline and pose D to Laurel Creek on phone: the flight completes, the player lands within 20 m of the destination not wet and not blocked, checks 1 and 7 pass, and the end-of-hold-5 (normal) and end-of-hold-3 (wide) screenshots are saved. Edge case: Warrior Field to Perimeter Institute (2,087 m) has the same 900 ms pan as Arts Quad to Erb and Caroline.

## Out of scope

- The map, its places, pins, labels and landing search: full-map-screen and `src/travel.ts`.
- Loading, unloading and memory of areas: world-streaming. Detail levels of buildings, trees, props and people and how they blend: level-of-detail.
- The follow camera's own behaviour: third-person-camera.
- Sky-dome clouds and ground weather: the atmosphere and weather items.
- Refusing travel while wanted: the wanted-level item, through `addTravelGuard`.
- Travelling into interiors, travelling with a vehicle, character switching and paid transport such as taxis: their own items.
- Saving after travel: the save item, through `travel:landed`.
