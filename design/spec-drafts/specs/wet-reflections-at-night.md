# Wet streets reflecting lights at night

## Summary

On a rainy night every lit thing beside a street draws a long coloured streak across the wet ground towards the player. Pole lamps leave tall amber streaks, signals leave red, amber or green ones that change with the lens, and shop windows leave broad pale ones. The streaks slide over the asphalt as the player walks, break up on brick joints and rough patches, and disappear as the ground dries. They are calculated from the registered lights, with no copied scene and no extra draw call. They cover every wet outdoor ground surface in Waterloo and Kitchener, near and far, on foot, in a car and during fast travel.

## References

[Natalya Tatarchuk, "Artist-Directable Real-Time Rain Rendering in City Environments"](https://advances.realtimerendering.com/s2006/Chapter3-Artist-Directable_Real-Time_Rain_Rendering_in_City_Environments.pdf), SIGGRAPH 2006, section 3.5.1, is the main visual reference. It names stretched reflections of street lamps, car lamps and store signs as one of the strongest cues of a rainy night. It says that they stretch towards the viewer, stay saturated, lose the outline of the source and dim in step with it. Its Figure 16 is a photograph of Central Square in Cambridge, Massachusetts. Copy those four properties. Its method, with proxy objects and a blurred quarter-size buffer, is not used here.

[Sébastien Lagarde, "Observe rainy world"](https://seblagarde.wordpress.com/2012/12/10/observe-rainy-world/), 10 December 2012, shows that the stretch grows at low viewing angles and that rougher ground gives dimmer, wider highlights. [His "Water drop 4a"](https://seblagarde.wordpress.com/2013/09/08/water-drop-4a-reflecting-wet-world/), 8 September 2013, relates the length of the glitter path to the slope of the surface. Both support a microfacet highlight evaluated with the true eye position, which stretches by itself.

[Adrian Courrèges, "GTA V Graphics Study, part 2"](https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study-part-2/), 2 November 2015, shows the benchmark drawing each light from depth, normal and gloss. Its environment cube leaves out cars, so headlight reflections come from the light pass. Follow that division: the local probe reflects buildings and sky, and this item reflects lights.

The [Dialight circular LED signal brochure](https://signalcontrol.com/products/dialight/Dialight_ITE_Compliant_Circular_LED_Modules.pdf), July 2015, lists minimum maintained peak intensities for 12 inch lenses of 365 cd red, 910 cd amber and 475 cd green. I could not open the standard's table of intensity against angle, so the angular falloff below is chosen.

This is a feel item with no player or resident action, so it has no action timing to take from footage. I could not play video on this computer and claim no timing from any. The dependency specs are [surface weather](surface-weather-layer.md), [night light](night-light-rendering.md) and [ambient light and reflections](ambient-light-and-occlusion.md). All three have code in `src/things/`, which I read for this spec. I worked the numbers out from code and `campus.json` dated 13 December 2026. I have not run the game.

## Player experience

It is eleven at night on Ring Road and it has rained for a few minutes. An amber streak lies on the road between me and the nearest lamp. It starts a few steps ahead, is brightest in the middle and fades before it reaches the pole. When I walk sideways it slides with me and always points at the lamp. When I turn the camera without moving, it stays where it is on the road.

At University Avenue and Phillip Street the signal lays red down the lane. When the lens turns green the red streak is gone in the same frame and the green one is there. A car goes past and its body cuts the streaks behind it. Its tail lights drag two short red ones along. The shop windows leave wide soft patches near the kerb.

On the brick path in the Arts Quad the streaks are wider, dimmer and rougher at the edges. Under a covered walk the ground is dry and shows no streak. As the rain stops the streaks blur and fade with the water film. There is no prompt, sound, score or setting.

## Behaviour and numbers

All positions are metres east, up and south. Colour is linear sRGB before exposure. One renderer unit is 20 lux on a white matte surface, as in the night-light spec. Values with no source are chosen, each with its reason.

### Reflected light from one source

For a ground point p, eye e and light centre l:

- V and L are unit vectors from p to e and l. d is the distance from p to the light in metres. n is the shading normal. H is the normalised sum of V and L.
- nv = max(n·V, 0.001) and nl = max(n·L, 0.001). A light or eye below the surface plane gives zero.
- I is reflected intensity in candela. a_h and a_v are the full width and full height of the lit face in metres. A disc of radius r uses r√π for both, which keeps its area.
- α is the microfacet slope width, without unit, from the next section.

Calculate in this order:

1. F = 0.02 + 0.98(1 − H·V)⁵. The 0.02 is the reflectance of water at normal incidence.
2. g = [nl √(α² + (1 − α²)nv²) + nv √(α² + (1 − α²)nl²)] / (2 nl). This is the usual height-correlated masking term, rearranged. It stops the streak growing without limit near the horizon.
3. B = I π/(20 a_h a_v), the brightness of the lit face in renderer units. An 84.0338 cd window of 3 × 2.2 m gives 2.0 units, the brightness of a lit pane in the night-light spec.
4. w_v = 2√π α d and w_h = w_v g, in metres. K = a_h/√(a_h² + w_h²) × a_v/√(a_v² + w_v²).
5. t is the tangent of the angle between H and n. For a face larger than 0.5 m in either direction, first move l to the point of the face closest to the mirrored view ray. The 0.5 m limit is chosen because smaller faces are narrower than the blur at any normal distance. q = [α²(1 + t²)/(t² + α²)]².
6. X = F B K q A C O, with the angular weight A, the coat weight C and the visibility O defined below.

For a small source X becomes F I q/(80 α² d² g), which is the standard GGX highlight. For a very large source K tends to 1 and X stays below F B. For t = 0, q = 1. For t = α = 0.09, q = 0.254. For t = 1, q = 0.00026. d is at least 0.05 m, chosen to avoid division by zero at a touching lamp.

Worked values, all on level ground with the eye 2 m up, α = 0.09 and A, C and O equal to 1:

| Source | Ground point, metres from the eye | X | After the shoulder |
|---|---|---|---|
| 357.51832 cd lamp, 0.30 m square, 5 m up, 21 m away | 4 | 0.1180 | 0.1138 |
| same lamp | 6, the mirror point | 1.1017 | 0.7963 |
| same lamp | 10 | 0.4437 | 0.3875 |
| same lamp | 14 | 0.0731 | 0.0714 |
| same lamp | 6, and 0.2 to the side | 0.4302 | 0.3772 |
| same lamp | 6, and 1 to the side | 0.0049 | 0 after the cut-off |
| 365 cd red signal, 0.2659 m square, 5 m up, 35 m away | 10 | 1.3896 | 0.9287 |
| 475 cd green signal, same place | 10 | 1.8083 | 1.0833 |
| 910 cd amber signal, same place | 10 | 3.4644 | 1.4164 |
| 84.0338 cd window, 3 × 2.2 m, centre 2 m up, 20 m away | 10 | 0.3808 | 0.3388 |
| same window | 10, and 0.5 to the side | 0.3810 | 0.3390 |
| same window | 10, and 1 to the side | 0.0458 | 0.0452 |

The lamp streak is long and thin because its height falls off over metres and its width over 0.2 m. The window keeps full strength until the mirrored ray leaves its edge.

### Cut-off, sum and shoulder

Multiply X, before O, by smoothstep(0.005, 0.010, X). The cut-off is chosen at under 1% of the 1.1017 peak in the table. The smooth start leaves no visible edge, and a light below 0.005 can be skipped exactly. Use the same cut-off in the full reference.

Fade each source by distance: 1 to d = 240 m, a smoothstep to 0 at 320 m. A pole lamp 360 m away still gives about 0.23 units at its peak for a standing player, but the patch is only a few pixels tall, so 320 m is chosen as the end. Fade receivers by horizontal distance from the eye from 1 at 1,000 m to 0 at 1,200 m, chosen to end before the 1,250 m far plane that every game camera uses.

Add tint × X over all sources to get the RGB sum S. Let m be its largest channel. Output S × 1.6(1 − e^(−m/1.6))/m, or zero if m = 0. The 1.6 limit is chosen below the 2 units of a lit lamp face, so a reflection never outshines its lamp. The largest channel becomes 0.0100 at m = 0.01, 0.7436 at 1, 1.0114 at 1.6, 1.3546 at 3 and 1.6000 at 100. Hue is preserved. Two equal lamps at 1.1017 give 1.1963, not 1.5926.

Add the result to outgoing light before fog, exposure and bloom. Exposure and bloom belong to [exposure-and-tonemapping](exposure-and-tonemapping.md) and need no change.

### Water, roughness and coat weight

Read the committed surface-weather layer x = water, y = glaze, z = frost scatter, s = snow. Water, glaze and snow run from 0 to 1. Frost scatter is already weighted: `swWeights` stores 0.45 × frost × (0.8 + 0.4 × grain), so it never passes 0.54. The installed `swReflect` is R = [1 − (1 − 0.32x)(1 − 0.52y)](1 − z)(1 − s). Set C = min(1, R/0.32). Full water gives 1, half water 0.5, glaze alone 1 and dry ground or full snow 0. Full water under full frost gives 0.55 at middle grain, and 0.46 to 0.64 over the grain. When C = 0, skip all other work.

α_c, the slope width of the covered part, has three parts. α_c² is their sum:

- Film: the installed film roughness is 0.18 for water and 0.06 for glaze, so their slope widths are 0.0324 and 0.0036. Use mix(0.0324, 0.0036, y), squared.
- Texture: 0.084 on asphalt, 0.110 on brick and other unit paving, 0.130 on concrete, all squared before adding. These are chosen so the total is 0.090, 0.115 and 0.134, and the three grounds can be told apart. Paint and kerbs use the value of the ground they lie on. Multiply the value by 1 − y/2 before squaring, because ice fills the small gaps.
- Filtering: [(δ/2)(1 + r/d)]², where δ is the angle of one pixel in radians and r the distance from eye to point in metres. This is the change of H across a pixel, limited to 0.2² to stay finite.

Water does not cover the ground evenly while it dries. Let k = 1 − (1 − x)(1 − y) be the share covered by water or ice. Use α² = 0.35²(1 − k) + α_c² k, where 0.35 is chosen for damp stone. Without glaze, at x = 1, 0.5 and 0 on asphalt α is 0.090, 0.256 and 0.350. The table lamp's mirror point then gives 1.1017, 0.0571 and 0 with C included. So a half-dry street has already lost its streaks and shows only a dull sheen. With full glaze and no water k is 1, α is 0.0422 and X is 4.8432, or 1.5225 after the shoulder.

Uneven ground breaks the streak. Tilt the normal with two octaves of value noise on world coordinates. Cells are 0.55 m and 0.11 m wide with peak tilts of 0.012 and 0.020 rad on each horizontal axis. The sizes are chosen to match worn wheel paths and coarse aggregate. Use the existing hash helpers with seed 17. Fade an octave from 1 to 0 as its pixel footprint grows from one quarter to one half of its cell, and add the lost variance, (1 − fade²) × tilt²/3 for each axis, to α². Brick joints keep the existing material normal.

While regular precipitation falls as rain, add a fine tilt of up to 0.010 × min(1, rate/4) rad, with the rate in mm/h, on the 0.11 m cells. Interpolate it between new hash values every 0.25 s of game time. At 0, 2, 4 and 50 mm/h the peak is 0, 0.005, 0.010 and 0.010 rad. The rate and interval are chosen to give a shiver, not a flicker. Pausing or reduced motion holds the current value.

### Sources

Use every record that night-light-rendering publishes, with its own tint, gate, dimmer and enabled state. Never infer a second light from a mesh. Reflected intensity differs from the pool's intensity for some faces, since a lamp's lens can be seen outside its pool.

| Face | I in candela, before dimmer and gate | Angular weight A |
|---|---|---|
| Lamp, bulb | The record's candela | 1 in all directions the housing leaves open |
| Window, sign, neon | The record's candela and rectangle | cosine at the face, zero behind |
| Signal | 365 red, 910 amber, 475 green, from the Dialight brochure | signal weight below |
| Headlight | 125 chosen for the lens seen off axis, plus the record's 800 cd cone | 1 in front, zero behind |
| Tail and brake | 60, chosen so that braking stands out from running lights through the dimmer | 1 behind the vehicle, zero in front |
| Indicator | 200, chosen between tail and headlight | 1 on its own side |
| Bicycle lamp | 60, chosen as a small lamp | 1 on its facing side |
| Stage, spray and any new face | The record's candela | the record's cone |

For a signal A = 0.05 + 0.95 exp(−½[(h/20)² + (v/15)²]), with h and v the horizontal and vertical angles from the lens axis in degrees. Behind the lens plane it is 0. This is chosen to favour the approach lane while leaving a trace at the side. At 0°, h = 20° and h = 60° it gives 1, 0.626 and 0.061. Every signal lens in the game stands for a 12 inch one, so no other size is needed. The light record itself holds only 12 cd over 4 m, which is right for its pool but not for the lens. Use the table above and the distance fade below for the reflection.

Point and spot records hold no lit size. Use these widths and heights by face, all chosen except where noted. A record without a face, as every pole lamp is, counts as a lamp.

| Face | Width × height, metres |
|---|---|
| Lamp | 0.30 × 0.30 |
| Bulb | 0.10 × 0.10 |
| Signal | 0.2659 × 0.2659, a 0.30 m disc. The drawn lenses are 0.27 to 0.30 m across |
| Headlight | 0.20 × 0.14 |
| Tail and brake | 0.20 × 0.14 |
| Indicator | 0.12 × 0.10 |
| Bicycle lamp | 0.06 × 0.06 |
| Window, sign and any other rectangle | The record's own width and height |
| Any other point or spot | 0.10 × 0.10 |

A source change is visible in the same frame as its lens. A red lens that goes off contributes exactly zero in that frame. Signals and cars keep their own gates, so they also reflect on a wet day. Lamps and windows follow twilight and give zero at noon.

Windows, signs, bulbs and vehicles load near the player. Fade them from 1 at 96 m to 0 at 112 m of horizontal distance from the player. The loader collects them within 144 m of a position rounded to 64 m, so 144 − 32 = 112 m is always present on each axis. Pole lamps and signals are always loaded and use only the 240 to 320 m fade. During flight use the physical view anchor in place of the player for this fade.

### Visibility

O is the product along the segment from p to l. Walls, roofs, floors, bridge decks, closed doors, vehicle bodies and people give 0. An open doorway gives 1. Clear glass gives 0.8 and tinted glass 0.5, as in the night-light spec, so both together give 0.4. The source's own housing is ignored. Start 0.02 m above p so that the ground does not block itself.

Use the existing segment tests against static and moving barriers, but not the existing barrier lists. Today `pack` links a barrier to a lamp only within that lamp's `rangeM`, which is 4 m for a signal, while a streak can lie 320 m away. Milestone 1 therefore links static barriers to each source out to 320 m, or to the far end of its fade if that is nearer.

The live barrier set also has gaps. It holds no terrain and no bridge decks, and no live barrier uses the tinted value. Milestone 1 adds the bridge decks. Terrain stays a stated gap: a hill between a lamp and a point does not cut the streak. Tinted glass takes effect when an owner publishes it. Moving barriers are the vehicles, coach, closures and parcels near the player, the player, and only the residents in `people.selected`. Other residents do not cut a streak.

Do not test visibility from p to the eye, because the depth buffer already does that. Nothing here creates a collision or affects a body.

### Avoiding double light

The installed code already adds broad highlights that would count the same lamps twice. On a bound receiver:

- Multiply the specular part of `nightLocal` by 1 − C. Its diffuse pool stays unchanged.
- Multiply the three `probeNight` emission terms and the kind 3 emission term in `probeTrace` and `probeLeaf` by 1 − C. Reflections of walls, trees and sky stay unchanged.
- Leave the old `glints` function in `src/graphics.ts` alone. Surface weather already removes both of its calls from the ground programs it binds, so it runs only when that layer is detached. Test that no bound program calls it.

At C = 0 the first two equal the present result. At C = 1 only this item supplies the lamp highlight. For C between, the parts always sum to one share.

### Finding the lights for a pixel

Evaluating every light at every pixel is the full reference and is too slow to ship. Build one table per view:

- Centre a polar grid on an anchor at the eye. Use 128 equal azimuth sectors of 2.8125° and 16 rings. The first ring ends at 1.5 m and each later edge is 1.5657 times the previous, so the last ends at the 1,250 m far plane. These sizes are chosen to follow the shape of a streak, which is narrow in azimuth and long in distance.
- For each source and cell, calculate an upper bound of X from the smallest d, the largest F, the smallest α and the smallest t possible in that cell for any eye position within the reuse distance. Store the source if the bound reaches 0.005. A cell may hold extra sources but may never miss one. There is no limit on the number per cell.
- Reuse the static table while the eye is within max(2 m, 0.1 × its height above ground in metres) of the anchor. This gives 2 m on foot and 40 m at 400 m. Start the next build at half that distance and finish it in slices. If the limit is reached first, finish at once before drawing.
- Rebuild the moving list, with vehicles and other moving sockets, every frame.
- For each source store its static barriers once. Run the exact visibility test only where the cut-off weight is above zero.

Put the table and one extra texel per source in the existing `nightData` float texture, after the whole block of rows reserved for the moving page. That page is rounded up to 64 rows and rewritten often, so rows placed directly after its used part would be overwritten. When either page grows, the texture is allocated again and the table must be uploaded again before the next draw. The materials already use all 16 texture slots, so add no sampler. Only indices and bounds are stored, never a colour result.

## States and edge cases

- **Dry, covered and indoor ground.** C is 0 under a canopy, in a tunnel, garage or room, so nothing is added. The edge of the streak follows the dry edge of the weather layer.
- **Drying.** The weather layer dries in 120 to 600 s. The streak widens and dims through the formulas above. It has no timer of its own.
- **Snow and frost.** Full snow removes the streak. Full frost on wet ground dims it to about half and does not remove it. Partial cover scales it. Wheel tracks cleared to wet asphalt show it again.
- **Blackout or broken lamp.** The light owner changes its record and the streak goes in the same frame.
- **Rain starts by day.** Signals and vehicle lamps reflect. Lamps fade in with their own gate at dusk.
- **Camera below or level with the ground.** nv is limited to 0.001 and g grows, so the result stays finite.
- **Player above the light.** From a roof or in flight the streak shortens to a glint below the lamp. From 40 m over a 5 m lamp the peak is 0.4263 units.
- **Bridges.** A lamp under the deck cannot reflect on top of it, and the reverse.
- **Clock or weather jump.** Lights, film and table commit together before the first draw. A jump never shows old streaks.
- **Late or failed work.** Tag each static build with the static staging version, the static barrier version, the view and the generation. Drop a result if any differs. Do not use the night-light revision as the tag: it is one number for static, moving and twilight changes, so any passing car raises it and no static build would ever finish. Milestone 1 adds the two versions in `renderer.ts`. The barrier version must also rise when streaming refreshes the barriers, which gives no notice today. On a failed build keep the last complete table if its versions still match. Otherwise fall back.
- **Fallback.** List surface weather, night light and ambient light in `requires`. All three are always installed, and one feature whose setup throws stops every feature and the map. So setup must catch its own shader and table errors and return a service with `ready` false and a `reason`. An exception in `update` releases this feature, so catch build and upload errors there too. Use the fallback after a failed table, upload or shader, after a lost context, and when night light is detached or returns its empty service. The fallback is the picture the game draws today: `nightLocal` and the probe emission at full weight. Never mix fallback and bound results in one view.
- **Stop and restart.** Stopping releases the added rows, the hooks and the cost registration once, even if called twice. Restarting makes a new generation. Night light detaches its renderer when the graphics context is lost and attaches a new one when it returns. Build the table again from the CPU copy on that new renderer.
- **Saves.** Nothing is saved. A reload rebuilds from current lights and weather. Old saves need no change.
- **Gameplay.** Resident sight, police detection and brightness readings ignore this item.
- **Pause and reduced motion.** The rain shiver stops. Streaks still follow the camera and the signals.

## Interfaces

Put the descriptor in `src/things/wet-reflections-at-night/thing.ts`, with the shader text, table builder and CPU copy of the formula beside it. Put the checks in `tools/things/wet-reflections-at-night/` and a unit test in `tests/wet-reflections-at-night.test.mjs`. Add no asset.

Expose `ctx.get('wet-reflections-at-night')` with these operations:

- `ready` is true when a table matching the current versions has been uploaded. `reason` says why it is false.
- `at(hit, eye)` returns the linear RGB, m, C, α and an array of contributions with source id, X, A and O. It uses the CPU copy without a table and changes no state.
- `stats(view)` returns sources, table entries, the largest cell, bytes, builds, dropped results and the last build time in milliseconds.
- `subscribe(owner, fn)` reports each committed table and returns a disposer that is safe to call twice. Call listeners after the commit, each in its own try block, and drop one that throws. Listeners must only record the change and do their work later.

Make these shared changes and no others:

- **`night-light-rendering/renderer.ts`:** add `stageStreaks(view, writer)`, called by the private `publish` after the static and moving pages. It reserves rows, uploads only changed rows and returns the offset. It must also run again after a reallocation, after `control()` ends and after `suspend`. Keep the 256 texel width and the 16,384 row limit. If the limit would be exceeded, leave out the streak rows, report it and use the fallback, so that the lights themselves are never lost. Add the static and barrier versions and the 320 m barrier links here.
- **`night-light-rendering/material.ts`:** extend `receiver` for kinds `surface` and `flight`, so their fragments call the streak function after `nightLocal`. Kind `surface` is also used on walls and rooms, so test the up component of the normal and C first. Add the streak uniforms to the shared set and one suffix to the program key. Other kinds are unchanged.
- **`night-light-rendering/field.ts`:** multiply the specular part of `nightLocal` by a shader variable that is 1 by default. The ground receiver sets it to 1 − C.
- **`night-light-rendering/photometry.ts` and `surfaces.ts`:** let a `Fixture` carry an optional facing axis for a lens and a lens diameter in metres, and let `signalHead` accept and store them. `trafficSignal` in `src/streets.ts` passes the facing of each head, which it already knows. Existing readers ignore the new fields.
- **`ambient-light-and-occlusion/radiance.ts` and `receivers.ts`:** add a shader variable `probeEmit`, 1 by default, on the emission terms listed above. The ground code in `receivers.ts` sets it to 1 − C before it calls `probeIncident`.
- **`night-light-rendering/view.ts` and `src/aerial.ts`:** Milestone 3 needs a ground class on the flight sheet. The sheet is one painted picture today, so asphalt, brick, roofs and grass cannot be told apart, and its alpha is already used for shade. Paint a class mask from the same surface plan, in 1.5 m cells with two bits each for none, asphalt, brick and concrete. Packed twelve cells to a float, the widest sheet, 2,160 m across, needs 1,440 × 1,440 cells, 169 rows and 0.66 MiB. Keep it in the `nightData` rows. The cell size is chosen to hold a narrow path. `drawNight` also gives the `flight` receiver to the trees and the skyline. Bind the streak only to the land sheet.

Do not change `src/graphics.ts`. Other modules match the exact text of its `glints` calls when they patch the shader.

Use `sample`, `ready` and `subscribe` from surface-weather-layer, and `current`, `query` and `subscribe` from night-light-rendering. Use `wetAt(hit)` from the ambient service in tests to confirm the film and the environment part. New light owners such as signs, holiday lights or emergency lights need no code here, since registering a light is enough.

Milestone 1 delivers `wetReflectionQA` on the page and a capture adapter with these controls. `source(records)` replaces all lights by an isolated list. `film({water, glaze, frost, snow, rate})` pins the coat. `sheet(true)` provides a level detached receiver of a chosen material with explicit eye and its own list of barriers, each with a rectangle and a transmission. The `barriers` key of the night-light adapter is one value for the whole scene, so it cannot stand in for this. `noise(false)` turns off both tilts. `only(true)` draws the streak term alone in linear values. `table(false)` selects the full reference. `fail('build')` and `fail('upload')` fail that stage once. `hold(true)` delays a build result. `reset()` restores everything. Every control throws on an unknown field, face, material or stage. The adapter supports `prepare`, `ready`, `observe` and `dispose` like its neighbours.

Milestone 2 adds `phase(signalId, colour)` and `socket(id, transform)`. The junction's test controls can pin a moment but not a colour. So `phase` writes the head's value in `gfx.junctionLens` after the junction has updated, while the game is frozen, and puts it back on `reset()`. A signal without a junction slot follows the shared 66 s cycle, so `phase` pins that time instead. `socket` uses the `vehicle` and `transforms` keys of the night-light adapter. Milestone 3 adds `inventory()`, which lists receivers and sources by terrain tile.

Register the cost under this item with [performance-budget](../../src/things/performance-budget/index.ts) `registerCost`. It needs all of `cases`, `peak`, `resources`, `batches`, `active()`, `control()` and `replay()`, and it throws on a second registration of the same owner. Give it cases for Ring Road, the junction, and night-rain copies of `budget-quad` and `budget-shops`. Those two run in daylight today, at 13:00 Clear and 16:00 Rain. Its `control()` disables the streak term and table and restores them. Charge nothing for the shared `nightData` page except the added rows.

## Coverage

Apply the effect to every outdoor ground surface that faces up and that the weather layer can wet, in both cities. This includes asphalt roads, service roads, aisles, parking lots, driveways, cycle tracks, brick and stone paths, concrete walks, kerbs, steps, plazas, bridge decks, rail crossings and painted markings. An up-facing surface has a normal with an up component of at least 0.7, chosen to include ramps and leave out walls. Grass, soil and roofs keep their present wet look. Cars, glass and open water keep the reflections of their owners.

The map dated 13 December 2026 has 7,344 street records and 141 terrain tiles. Of the records, 153 are not wet ground: 68 fences, 5 hedges, 5 retaining walls, 27 streams, 33 rail lines and 15 enclosed bridges. That leaves 7,191 eligible records. Tiles `-7_-1` and `6_-1` have none, so 139 tiles do. Rail crossings belong to the streets that cross the rails. The records include 628 asphalt road records of 56,432 m, 224 asphalt service records of 20,624 m, 302 asphalt aisles of 25,422 m, 261 paving-stone paths of 7,863 m and 1,007 concrete footways of 68,175 m. It has 71 signals, 126 shops, 974 parking rows and 41 drives. The night-light inventory reported 2,931 static lamp positions. Count again on the build revision and explain any difference. Records without a surface tag use the material they are drawn with. Tiles without a loaded Kitchener page have no receiver yet. They gain the effect when their page loads, with no list of streets to maintain. No place needs a hand-placed streak.

## Art direction

The benchmark is a wet street in GTA V at night. Aim for tall, soft, saturated streaks on nearly black asphalt. They need a clear core, a feathered edge and small breaks. They must point at the viewer and never look like a painted strip or a mirrored picture of the pole. Keep the ground between them dark. If the whole road glows, the roughness is wrong. Brick should look wider, dimmer and more broken than asphalt under the same lamp.

Use the approved [campus-lamp.glb](../../public/assets/campus-lamp.glb) as the scale and colour reference. Its amber tint in linear RGB is (1, 0.695, 0.392). Judge the streak beside its lens in the same frame. The lens must stay the brighter of the two.

This item adds 0 triangles, 0 draw calls, 0 samplers and 0 MB of image textures. The added table rows may use at most 4 MiB over all live views on either profile. They are uncompressed RGBA32F because the shader reads exact indices. The CPU copy may use a further 4 MiB. The 95th percentile frame interval may rise by at most 1.5 ms on the laptop profile and 2.5 ms on the phone profile, compared with the control pass. The game has no GPU timer, so do not call this GPU time. The static table build may take at most 2 ms of any frame, except the forced finish after a jump. These limits are chosen to leave most of the 20 and 35 ms frame budgets to other work. None has been timed. In Milestone 1 the builder must first measure two control passes against each other, the build time and the rows the lights already use. If two control passes differ by more than the limit, raise the number of frames before judging.

Reduced detail uses the same formula and the same lights. Only the table separates it from the full reference, so there is no visible switch.

## Milestones

```json
[
  {
    "title": "Lamp streaks on wet asphalt along Ring Road",
    "goal": "Pole and campus lamps leave long, correctly shaped amber streaks on wet asphalt on Ring Road, with the light table, visibility, drying, fallback, test controls and a full reference working. The duplicate lamp highlights are gone where the effect is bound. Barriers are linked to each lamp out to 320 m and include bridge decks."
  },
  {
    "title": "Signals, vehicles, storefronts and brick",
    "goal": "Traffic signals, headlights, tail lights, indicators, windows and signs reflect with their own colour and state on asphalt, brick and concrete. University Avenue at Phillip Street and the Arts Quad brick paths show the finished rainy-night look."
  },
  {
    "title": "Every street in both cities, in flight and within budget",
    "goal": "Every wet outdoor ground surface on every loaded tile of Waterloo and Kitchener shows the effect on foot, from above and through fast travel. The flight sheet knows its ground materials. Reduced detail matches the full reference and the cost stays within its limits."
  }
]
```

## Acceptance checks

Run each check with `node tools/things/wet-reflections-at-night/check.mjs --case N --out DIR`, delivered by Milestone 1 and extended by later ones. Run on Ralph in Chrome with Metal, at 1280 × 720 on desktop and 844 × 390 at pixel ratio 1 on emulated touch. Use en-CA, America/Toronto, empty storage, reduced motion and quad seed 17 unless a check says otherwise. Use `prime`, `settle`, `boundary` and `draw` from the capture harness. Set the date, clock and weather through the capture case fields: `when` is `2026-06-21T23:00:00-04:00`, where twilight is 1, `sky` is `Rain` and `seed` is 17. That sky gives 3.6792175370199374 mm/h and water 1. Replacing `Date.now` alone does not set them. Pin no wind and cloud 1 through `walk.environmentQA`. `settle` freezes residents, traffic and signals. Hold no keys. Add this item's gate to the case's `wait` list, and wait for `ready` after every change.

None of these checks can be set up before its milestone, because `check.mjs`, `wetReflectionQA` and the sheet do not exist yet. The capture harness, the surface-weather, night-light and ambient adapters and the places exist now.

"Sheet" means the detached level receiver at height 0 with the eye at (0, 2, 0), looking north, noise off. Positions are (east, up, south), so 6 m north is south −6. The ground is asphalt unless named. Compare the CPU copy with the numbers here within 0.0005 units, which covers their rounding. Compare measured linear pixels with the CPU copy within 0.005 units. Rotations are in radians, with positive yaw to the left and positive pitch down. Fixed cameras use a 56° vertical field. The player camera outdoors starts from 55° and widens for running and for tall screens, so read its field from the frame record. All numbers below come from the formulas and map data, not from a run.

Three cameras repeat on Ring Road. C is the normal chase view of a player at (280.32, −101.35) with yaw 0.67 and pitch 0.16, giving an eye at (283.293313, 5.101293, −97.597021). W is a fixed camera at (293, 20, −86) with yaw 0.68 and pitch 0.53. H is a fixed camera at (280.32, 202, −101.35) with yaw 0 and pitch π/2.

1. Milestone 1, formula. On the sheet put one white 357.51832 cd lamp, 0.30 m square, at (0, 5, −21). Read the points 4, 6, 10 and 14 m north. Expect 0.1138, 0.7963, 0.3875 and 0.0714 units. At 6 m north and 0.2 m east expect 0.3772, and at 1 m east expect 0 because X = 0.0049 is below the cut-off. The mirror point is 21 × 2/(2 + 5) = 6 m. Add a second identical lamp at the same place and expect 1.6(1 − e^(−2.2034/1.6)) = 1.1963 at 6 m. Set the tint to (1, 0.695, 0.392) with one lamp and expect (0.7963, 0.5534, 0.3122).

2. Milestone 1, normal view. In C keep only the nearest lamp at (277.75, 7.76765, −114.83). The numbers here assume level ground at 3.1 m. The map heights along the streak are 2.97 to 3.05 m. The lamp is 18.10 m from the eye, measured along the ground. The streak should peak at 5.90 m from the eye with 0.867 units in the red channel. The unshouldered value is above half its peak from 4.67 to 7.86 m and over a width of 0.34 m. On screen that is 8.9° tall and 3.2° wide. With noise off expect the peak near pixel (883, 488) on desktop and (554, 264) on touch, within 25 pixels to allow for the road's slope. Restore noise and all lights and inspect the frame. The streak must point at the lamp, look broken but continuous and be dimmer than the lens. Turn the camera to yaw 0.40 while pinning the eye. The streak's place on the road must not move by more than 0.05 m.

3. Milestone 1, wide view. From W with all lights on, each unblocked lamp in view must have a streak or glint on the wet road along the line from the camera to the lamp. For one reading use a second fixed camera at (296, 20, −83) with noise off. On ground at 3.1 m the mirror point of the nearest lamp is 28.75 m from the camera along the ground and 7.94 m from the lamp, where the red channel should be 0.50 units within 0.03. Switch that lamp off by its id. Its streak must vanish in the next drawn frame, with no other streak changed.

4. Milestone 1, water states. On the sheet with the lamp of check 1, read the 6 m point. With water 1, 0.5 and 0 expect 0.7963, 0.0561 and 0. The middle value uses α = √(0.35² × 0.5 + 0.09² × 0.5) = 0.2555 and C = 0.5. With glaze 1 and water 0 expect 1.5225. With water 1 and snow 1 expect 0. With water 1 and full frost at middle grain, which is a stored scatter of 0.45, expect 0.5044. In C repeat the case with `sky` set to `Clear` and to `Snow`. For Snow also pin snow 1 with `film`, since a June case may not hold full cover. Expect zero streak pixels and an image equal to the bound-off image. Stand at (165.0124, −371.311) with yaw 1.4 and pitch 0.16 in rain. The sheltered dry ground must have no streak while the open wet ground beside it can.

5. Milestone 1, visibility and double light. On the sheet with the check 1 lamp, put in turn an open doorway, clear glass, tinted glass, both panes and a wall across the segment from the 6 m point to the lamp. Expect X times 1, 0.8, 0.5, 0.4 and 0. After the shoulder these are 0.7963, 0.6777, 0.4660, 0.3852 and 0. Then draw C with water 1 and log the parts of the highlight. The `nightLocal` specular part and the probe emission part must both be 0 on fully wet asphalt, and the bound ground program must hold no call to `glints`. Then put a bridge deck between a lamp and a point on the sheet and expect 0. Put a signal 5 m up, a point 150 m from it and the eye 2 m up and 60 m beyond the point. Require a streak there, then put a wall on the line 100 m from the signal and expect 0. That proves that the barrier links reach past the signal's 4 m range. The diffuse pool must equal its value with the item off within 0.001 units.

6. Milestone 1, failure and restart. In C fail one build, then fail one upload, then hold a result, change the lamp revision and release it. Expect the complete fallback for the failures, one dropped result and no old streak. Move one car for 5 s and require that no static build is dropped because of it. Stop twice and restart. Then, in a separate script `recover.mjs` that Milestone 1 adds beside the check, lose and restore the graphics context and reload the page. The capture runner cannot do this, because it stops on a lost context and on a second page load. Follow `recover.mjs` in `tools/things/night-light-rendering/`. After each recovery the frame must match the first within 1 of 255 per channel. Storage must have no new key. Jump from 23:00 to 13:24, where twilight is 0. The first drawn frame must have no lamp streak. Start the game with this item's shader made to fail and require that the map and every other feature still load.

7. Milestone 2, signals. Put the player at (477, −239.5), where the ground is 9.945 m, with yaw 1.994 and pitch 0.16. The chase eye is at (481.366, 12.098, −241.466). This is on University Avenue asphalt, looking west at the Phillip Street heads. Keep only the pole head at (448.862, 12.923, −231.270), facing (0.898, −0.440). Pin it red, amber and green in turn. With noise off and level ground at 9.79 m, expect peaks of about 1.27, 1.59 and 1.55 units in the largest channel at 16.4, 17.6 and 18.9 m from the eye, within 0.08 units and 1.5 m to allow for the slope. The green lens is the lowest, so its streak lies farthest away. On each change the old colour must be zero in the same frame as the lens change. Restore both upper heads and all lights, then view from a fixed camera at (485, 24, −243) with yaw 1.994 and pitch 0.45 and check that the streaks lead towards their own heads. On the sheet at 10 m from the eye, with each lens 5 m up and 35 m away and facing the eye with A forced to 1, expect 0.9287 red, 1.4164 amber and 1.0833 green.

8. Milestone 2, windows and vehicles. On the sheet put a white 84.0338 cd window, 3 × 2.2 m, at (0, 2, −20), facing the eye with A forced to 1. At 10 m north expect 0.3388 at the centre, 0.3390 at 0.5 m to the side and 0.0452 at 1 m. Behind the window plane expect 0. At the junction use the pose of check 7 and turn off and on the windows of two shops that face the eye. Tandoori Zaika's front starts at (425.47, −232.27), and the front of Popeye's Supplements runs from (431.8, −235.43) to (438.63, −238.83). Only streaks that belong to those ids may change. Pin a car on the sheet facing away, 15 m north, with one 60 cd tail lamp 1 m up, 0.20 × 0.14 m, dimmer 1. Expect 1.5296 at 10 m. Move the car 2 m and require the submitted lamp and its streak to move in the same frame. Put the car body between a pole lamp and the ground point and expect 0.

9. Milestone 2, brick. Stand at (46.24, 44.16) in the Arts Quad at ground 5.4864 m, with yaw 0.644 and pitch 0.19. Lamps at (37.1, 36.7) and (29.45, 26.7) are ahead. Their streaks must lie on the paving-stone path and look wider and more broken than those in check 2. On the sheet, repeat the 6 m point of check 1 on brick with α = 0.115 and concrete with α = 0.134. Expect 0.5445 and 0.4166 against 0.7963 on asphalt. Then use ordinary motion with rain at 3.679 mm/h for 2 s. The fine tilt may reach 0.010 × 3.679/4 = 0.0092 rad. The streak must shiver without jumping, and must hold still when the game is paused or reduced motion is on. View the same place from (46.24, 40, 60) with yaw 0.4 and pitch 0.9 for the wide frame.

10. Milestone 3, every street. Use `inventory()` to list every street record, tile and drawn ground material. Expect 7,344 records, 7,191 of them eligible, on 139 tiles for the 13 December 2026 map, or the recounted figures. List tiles `-7_-1` and `6_-1` as having no street. Every up-facing wet material must be bound or listed under an exclusion named in Coverage. On each of the 139 tiles add the check 1 lamp 5 m above the centre of the first eligible record, with the eye 40 m above the ground straight over it. With noise off, water 1, level ground and α = 0.09, expect 1.6(1 − e^(−0.4263/1.6)) = 0.374 units below the lamp within 0.03. Expect 0.244 on brick and 0.185 on concrete. Repeat at (4207.84, 2222.2) in Kitchener once its page has loaded. Remove each lamp and expect zero test sources.

11. Milestone 3, fast travel. In rain travel from C to the Arts Quad pose of check 9, 275.6 m away, with a peak height of 414.1 m. Capture every presented frame. The three steps up, the clouds and the three steps down must keep their timing. Streaks must shorten to glints with height and return on the way down, without a flash, a gap or a frame where all of them vanish. Delay the destination until the cloud hold, then release it. Repeat with a cancel before the commit. No table from the abandoned trip may be used. Run H at rest and require lit glints on the road. On the flight sheet require no streak on trees, roofs or grass, and a wider one on brick than on asphalt.

12. Milestone 3, reduced against full. At C, W, H, the poses of checks 7 and 9 and every flight hold, draw the shipped table and then the full reference with `table(false)` from the same frozen state. Require an absolute difference of at most 1 of 255 per sRGB channel at every pixel, with noise on and off. Then use a fixed camera that starts at the eye of C and moves 10 m north in 0.25 m steps, which crosses the 2 m reuse limit at least four times, and require the same at each step. Also require a nonempty streak mask, so that two black frames cannot pass. Compare every stored cell with the unbinned list and require zero missing sources.

13. Milestone 3, cost. At C, at the pose of check 7 and in the night-rain copies of the `budget-quad` and `budget-shops` cases that this milestone adds, run three paired passes of 120 frames with the item on and with its `control()`. Use both layouts and ordinary traffic. Take the frame interval at rank ceil(0.95 × 120) = 114. Use the timing passes in `tools/things/performance-budget/passes.mjs`, which keep the real clock as `realNow`. Under `prime` the harness replaces `performance.now`, so times read from it are not real. Require the median of the three paired differences to be at most 1.5 ms on the laptop profile and 2.5 ms on the phone profile, 0 added draw calls and triangles and at most 4 MiB of added table rows. The whole game must stay within 20 ms at rank 114 and 50 ms maximum on the laptop profile and 35 and 70 ms on the phone profile. Report separately any excess that is also present in the control pass. Results on Ralph are local readings and do not certify other hardware. Run the unit tests of the three dependencies, the junction checks and the typecheck.

## Out of scope

Surface-weather-layer owns where water, ice and snow lie and how they dry. Night-light-rendering owns the lights, their pools and their switches. Ambient-light-and-occlusion owns reflections of buildings, trees and sky. Rain-rendering owns drops, splashes and spray, and rain-on-glass owns windows. Exposure-and-tonemapping owns bloom and adaptation. Reflections on car bodies, glass and lakes stay with their owners. Puddle shapes, new light fixtures, a mirrored image of people or cars in the road, wet sounds and any effect on driving grip are not part of this item.
