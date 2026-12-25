# Rain and drizzle

## Summary

Falling water changes character with the weather instead of only changing opacity. Drizzle is a slow, faint haze of short drops that leans well over in the wind, steady rain is a field of clean streaks, and a downpour adds long bright streaks and a moving veil 14 to 34 m away. Drops stop at roofs, canopies, bus shelters, parked and moving vehicles and, in part, at tree crowns. They splash on paving, roofs and benches, and they open spreading rings on lakes, ponds and any puddle another item supplies. At night the drops near a lamp are lit by that lamp and the rest almost disappear. The same rules run at every point of the map and add no saved data.

## References

The basis is feel, but this computer cannot play video, so no interval was timed from footage. Timings below come from published measurements or are marked chosen. The builder must not describe them as counted from a game.

- [GTA V storm clip, FiveM](https://media.tenor.com/7lpiG7aEvBkAAAAM/obs-walking-rain-storm.gif), 21 January 2022, 220 × 146 pixels, 72 frames of 100 ms. I decoded the file and looked at frames 1 to 9 and 31 to 39 as still pictures. Single streaks cannot be made out against the dark street. The falling rain shows as a warm cone under the street lamp and as sparse pale flecks close to the road, and the wet road carries the reflections. Take the lamp cone, the near-invisible night rain and the ground flecks. A frame of 100 ms cannot resolve a splash, so take no timing from it.
- [Lagarde, Water drop 1](https://seblagarde.wordpress.com/2012/12/10/observe-rainy-world/), 10 December 2012. Light rain is almost invisible unless it is lit from behind. Ripples form only where water has collected. Take both rules.
- [Lagarde, Water drop 2a](https://seblagarde.wordpress.com/2012/12/27/water-drop-2a-dynamic-rain-and-its-effects/), 27 December 2012. It describes layers of rain at several depths, a top-down depth map that stops rain under cover, and short splashes. Take the far layer, but not its camera-locked cylinder, for the reason given under Far veil.
- [Lagarde, Water drop 2b](https://seblagarde.wordpress.com/2013/01/03/water-drop-2b-dynamic-rain-and-its-effects/), 3 January 2013. Ring layers are added as the rain grows heavier. Take the idea that intensity adds rings instead of enlarging them.
- [Rain, Wikipedia](https://en.wikipedia.org/wiki/Rain), read 24 December 2026. Light rain is below 2.5 mm/h, moderate 2.5 to 7.6 mm/h, heavy above 7.6 mm/h and violent above 50 mm/h. A 0.5 mm drizzle drop lands at 2 m/s and a 5 mm drop at about 9 m/s.
- [Drizzle, Wikipedia](https://en.wikipedia.org/wiki/Drizzle), edited 13 July 2026. Drizzle drops are smaller than 0.5 mm.
- [Raindrop size distribution, Wikipedia](https://en.wikipedia.org/wiki/Raindrop_size_distribution), edited 9 December 2026. The Marshall-Palmer law is N(D) = 8000 · exp(−4.1 · R^−0.21 · D) drops per m³ per mm, with D in mm and R in mm/h.
- [Capillary wave, Wikipedia](https://en.wikipedia.org/wiki/Capillary_wave), edited 10 December 2026. The slowest surface waves on clean water travel at 0.23 m/s with a wavelength of 1.7 cm. Take the ring speed.
- [MIT News, droplets splashing into a pool](https://news.mit.edu/2025/high-speed-videos-show-what-happens-when-droplet-splashes-pool-0221), 21 February 2025. Drops of about 5 mm at about 5 m/s were filmed at up to 12,500 frames per second, and one pictured sequence spans about 29 ms. Take the order of events: impact, rising crown, thrown droplets, collapse.
- [University of Waterloo weather station](https://weather.uwaterloo.ca/info.html), the item's own reference. The weather-system spec already turns its records into rates.
- In-game sources, read 24 December 2026: `src/atmosphere.ts`, `src/shelter.ts`, `src/park-water.ts`, `src/things/wind-field/transport.ts`, `src/things/environment-state/` and `src/things/surface-weather-layer/`.

## Player experience

It starts to drizzle while I walk past Engineering 7. I notice a fine grey movement in the air close to me before I notice any drop. The specks are short, they fall slowly and they lean with the wind. The paving darkens, but nothing splashes. Half an hour later it is raining properly. The drops are now thin streaks, faster and more upright, and small crowns flick up from the paving around my feet.

I step into a bus shelter. No streak passes through its roof, the ground inside has no splashes, and I look out through the open front at rain falling a metre away. Under a leafy maple the rain thins but does not stop, and in January the bare maple hardly changes it. Inside a bus or a car I see rain through the windows and none in the cabin.

In a summer downpour the streaks are twice as long and a pale curtain drifts across the far side of the street. The road is alive with splashes. From the water's edge I see Silver Lake covered in small rings that open and fade, close enough together to break up the reflection. Further out they merge into a rougher surface. After dark I see rain mostly under the street lamps, as a warm cone.

A good version reads as a depth of falling water with a clear drizzle, rain and downpour. A bad version looks like scratches stuck to the lens, falls in step, brightens the night air everywhere, passes through a bus shelter roof, splashes on lawns, or draws the same ring pattern in rows. The player takes no action here, so the item adds no input, press or wait.

## Behaviour and numbers

### What decides how it looks

Read `rateMmH` and `precipitation` from `current()` of the environment-state service once per frame. That record has no gain. The gain is `presentation.gain` on the `Conditions` record that `main.ts` passes to `Atmosphere.set`, so take `c.presentation?.gain ?? 1` there and hand it to this item. Do not derive the look from `strength`. Strength reaches its cap at ((1 − 0.204) / 0.342)² = 5.417 mm/h, so it cannot tell steady rain from a cloudburst.

The kinds in the code are `none`, `drizzle`, `rain`, `freezingRain`, `snow`, `icePellets`, `hail` and `mixed`. A live report or a pin can name a wet kind with a rate of 0. The game then shows faint rain at a strength of 0.27, which is the strength of 0.0372 mm/h. So let R be the larger of `rateMmH` and 0.0372 for every wet kind, and define these values. All curves are chosen. Square roots are used because the eye separates light rates more finely than heavy ones, and the break points are the published 2.5 and 7.6 mm/h classes.

| Name | Rule | Meaning |
|---|---|---|
| m | 1 for rain, freezing rain, mixed and hail; clamp((R − 1) / 1.5, 0, 1) for drizzle | how much of the full rain look applies |
| n | m · min(1, 0.25 + 0.75 · √(R / 7.6)) | share of the rain slots drawn |
| f | (1 − m) · min(1, 0.4 + 0.6 · √(R / 0.5)) + 0.2 · m | share of the fine slots drawn |
| h | m · clamp((R − 2.5) / 9.5, 0, 1) | heaviness, full at 12 mm/h |
| v | m · S(2.5, 7.6, R) | share of the far veil drawn |
| s | m · min(1, 0.15 + 0.85 · √(R / 7.6)) | share of the splash slots drawn |
| q | min(1, 0.2 + 0.8 · √(R / 7.6)) | chance that a ring cell fires |
| A | g · min(1, 0.45 + 0.16 · √R) | opacity factor, with g the gain |

S(a, b, x) is t²(3 − 2t) with t = clamp((x − a) / (b − a), 0, 1). When `precipitation` is `none`, every value is 0. Snow and ice pellets take the flake branch and also give 0 here. `look` throws on any other kind, so a new kind cannot silently show nothing. Counts are the floor of share × slots. The gain only scales opacity and ring height, so the first drops fade in with the weather system's own onset.

| Case | n | f | h | v | s | q | A at g = 1 |
|---|---|---|---|---|---|---|---|
| Drizzle at the 0.0372 mm/h floor | 0 | 0.5637 | 0 | 0 | 0 | 0.2560 | 0.4809 |
| Rain at the 0.0372 mm/h floor | 0.3025 | 0.2 | 0 | 0 | 0.2095 | 0.2560 | 0.4809 |
| Drizzle, 0.630892 mm/h (fixture O at 15:30) | 0 | 1.0000 | 0 | 0 | 0 | 0.4305 | 0.5771 |
| Rain, 0.630892 mm/h (fixture O at 12:30) | 0.4661 | 0.2 | 0 | 0 | 0.3949 | 0.4305 | 0.5771 |
| Rain, 1.261784 mm/h (fixture O at 13:00) | 0.5556 | 0.2 | 0 | 0 | 0.4963 | 0.5260 | 0.6297 |
| Rain at 2.5 mm/h | 0.6802 | 0.2 | 0 | 0 | 0.6375 | 0.6588 | 0.7030 |
| Manual Rain, 3.6792175 mm/h | 0.7718 | 0.2 | 0.1241 | 0.1357 | 0.7414 | 0.7566 | 0.7569 |
| Rain at 7.6 mm/h | 1 | 0.2 | 0.5368 | 1 | 1 | 1 | 0.8911 |
| Rain at 12 mm/h and above, up to the 1,000 limit | 1 | 0.2 | 1 | 1 | 1 | 1 | 1 |

Drizzle labelled at 1 mm/h gives m = 0, and at 2.5 mm/h it gives m = 1 and matches rain exactly. This matters because the weather system labels the first and last half hour of every rain phase as drizzle (rain starts exactly on the half hour, drizzle returns exactly on it), including a thundershower whose rate is already high.

When the kind or the rate changes, n, f, h, v, s and q move towards their new values at no more than 1/8 per second of presentation time, so a full change takes 8 s (chosen, slow enough that no layer switches on). They snap at once on the first frame, after a player move of more than 43 m in one frame, after an environment instant jump of more than 60 s, and when the player picks a different sky by hand. The host runs feature updates only for a positive time step that is not a snap, so `walk.update(0,true)` does not reach this item. `snap()` must therefore write the settled values itself.

### Near streaks and drizzle

Keep the one instanced mesh in `particles()` with 18,600 slots on desktop and 8,300 on mobile, its seeds from `random(41210071)`, its volume and its draw order 6. Divide the slots by index.

| Class | Desktop slots | Mobile slots | Fall speed | Wrap volume | Fade in | Fade out |
|---|---|---|---|---|---|---|
| Rain | 0 to 12,599 | 0 to 5,599 | 11 + 4·id m/s | 43 × 23 × 43 m | 0.8 to 2 m | 14 to 21 m |
| Fine | 12,600 to 18,599 | 5,600 to 8,299 | 3 + id m/s | 26 × 23 × 26 m | 0.5 to 1.2 m | 9 to 12.5 m |

Here id is the fourth seed, from 0 to 1. The rain speeds are retained because the wind-field spec fixes them. They exceed the physical 9 m/s, which keeps rain energetic at 60 frames per second. The fine speeds are chosen between the 2 m/s of a 0.5 mm drop and the slowest rain class. Speeds belong to a slot and never change during rain, so a rate change can never make a drop jump. A slot is drawn when its index within its class is below the class count.

Marshall-Palmer gives about 41 drops per m³ larger than 1 mm at 1.26 mm/h, or about 1.7 million in the rain volume. The pool draws 7,000, so it stands for the largest and nearest drops only. Do not try to match the real count.

Horizontal speed stays 0.234 × the local wind from the wind field, integrated by `transport.ts`. The lean from vertical is atan(horizontal / fall speed). Walls and gusts change the local wind, so a drop near a building can lean differently from this table. An environment wind pin makes the field steady and gives these values exactly. Manual Rain blows at 5 m/s from 257°, which is +4.872 m/s east and −1.125 m/s south.

| Local wind | Rain lean, id 0 and 1 | Fine lean, id 0 and 1 |
|---|---|---|
| 0 m/s | 0° and 0° | 0° and 0° |
| 5 m/s (manual Rain) | 6.07° and 4.46° | 21.31° and 16.30° |
| 5.583333 m/s (fixture O) | 6.77° and 4.98° | 23.53° and 18.09° |
| 25 m/s, the field's cap | 28.00° and 21.31° | 62.85° and 55.64° |

Each streak is a quad aligned to its velocity on screen, with these sizes at distance d metres from the camera.

| | Half length | Half width | Opacity |
|---|---|---|---|
| Rain | (0.057 + 0.076·id) · (1 + h) m | (0.007 + 0.00048·d) · (1 + 0.25·h) m | (0.077 + 0.15·id) · A |
| Fine | 0.022 + 0.014·id m | 0.004 + 0.0004·d m | (0.10 + 0.06·id) · A |

At h = 0 the rain streak is 0.114 to 0.266 m long, which is 10.4 to 17.7 ms of travel, close to one frame at 60 frames per second. At h = 1 it doubles to 0.228 to 0.532 m. A fine drop is 0.044 to 0.072 m long, or 14.7 to 18 ms of travel. The rain values at h = 0 are the present ones, and the others are chosen to keep about one frame of blur.

If the full width would be under one pixel, draw it one pixel wide and multiply the opacity by the original width divided by the pixel width. This keeps the total brightness equal at every resolution and prevents flicker.

### Colour and lamps

The base colour is linear (0.834, 0.914, 0.977) × (1 − 0.72 · twilight). The present factor is 0.38. The larger one is chosen because rain away from lamps is almost invisible in the reference clip. Add the global `flash` uniform × 0.5 to the colour, so lightning shows the rain (chosen). That uniform is already 0 when the player prefers reduced motion.

Add lamp light from a small grid. It holds 24 × 6 × 24 = 3,456 cells of irradiance over a box of 48 × 24 × 48 m around the camera, laid out as six 24 × 24 layers in one 144 × 24 half-float target. Each cell is 2 × 4 × 2 m. One quad fills it with `nightIrradiance(p, n)`, called with a zero normal, which skips the direction term. (An average of n up and n down would give 0 for a lamp level with the drop.) This is GLSL text in `night-light-rendering/field.ts`, not a service call. The fill material gets it through `receiver(air, material, kind)` and compiles it only under `NIGHT_LIGHTS`; without that define it writes black. The light field follows the player to ±128 m, so a recording camera further away than that has no lamp light. Vertices blend the eight nearest cells. Add 0.35 × that irradiance to the colour and cap each channel at 1.2 (both chosen; see check 16 for the confirmation). Snap the grid to 2 m steps. Refill it when the grid moves or every 0.1 s while twilight is above 0.02, and clear it to black below that. Headlights that reach the moving pages of the light field appear in the grid without further work.

### Cover

A drop is tested straight up from where it is, not back along its slant. This is the rule the surface layer and environment use, so the edge of falling rain matches the edge of dry paving. The test has three parts, in this order.

1. **Solid cover.** Keep `Shelter` and `roofAt(xz)`. Hide a drop at or below `roofAt + 0.05 m`. This map covers 96 × 96 m, redraws after 13 m of movement and ignores single wires. It draws the terrain, building and site groups, so it already includes site furniture and the coaches parked at the terminal. It leaves out trees, traffic and transit. The browser script `tests/conditions.mjs` already checks all 23 bus shelters with `checkShelter`.
2. **Vehicles.** The shelter map does not include traffic, the player's car or trains. Supply up to eight oriented boxes, the nearest within 24 m of the camera, each with centre, yaw, half length, half width, floor and roof height. Hide a drop inside a box. The vehicle's roof then takes the splash. A ninth vehicle is ignored, because at that distance its cabin cannot be read.
3. **Tree crowns.** A drop below a crown's top is drawn only if its fixed hash is below the crown transmission. Use the surface layer's `transmission` and `ellipse` without change. A crown lets through 0.25 at its centre in full leaf and 1 at its rim, and overlapping crowns multiply. The rule already reads an optional `foliage` density from the crown record, and at 0 everything passes. Nothing in the game sets it today, so a maple in January still counts as full. Milestone 2 supplies it in this item's own copy of the crown record, from `cover` in `plant(key)` of the seasonal-phenology service, where 1 is a full crown and 0 a bare one. The key comes from `identify({type})`, because a tree row in `campus.json` holds only place, height and type. That gives `deciduous` or `evergreen`. Ground wetness keeps the full crown until surface-weather-layer reads the same value. The hash is fract(7.31 · id + 3.17 · first seed).

Store the crowns in a canopy map of 192 × 192 cells of 0.5 m, with the transmission in one channel and the top of the highest contributing crown in two. Use the same 96 m window as the shelter map. The surface layer's shader list stops at 64 crowns, while the busiest 96 m window on the map holds 142 trees (counted on a 16 m grid in `campus.json`). A map has no such limit.

### Splashes

A second map of the same 192 × 192 size, the impact map, records the ground class and height of each cell. The class comes from `Surfaces.surface(x, z)`, which returns nothing where no tile is loaded.

| Ground code | Class | Result |
|---|---|---|
| 3 concrete, 4 pavers, 5 asphalt | hard | crown splash |
| 1 and 7 vegetation, 2 soil | soft | no visible splash |
| 6 water | water | rings, plus small crowns when h is above 0 |
| 0 unknown, 8 void, or not yet filled | none | nothing |

If `roofAt` is more than 0.35 m above the stored ground height, the drop has struck a raised object, so the class is hard. That covers roofs, shelter tops, benches and walls.

Use 480 slots on desktop and 200 on mobile. Slot i repeats every 0.24 + 0.16 · hash(i) s. In each cycle it takes a new hashed position in a 24 × 24 m square that wraps around the camera and stays fixed to the world until the cycle ends. It fades out from 9 to 12 m. The height is `roofAt`, or the stored water level on water. Reject a position whose height differs by more than 0.25 m from any neighbour 0.25 m away, so nothing hangs on a roof edge. Apply the vehicle test, using the box roof as the height, and the crown test.

A splash lasts 0.12 s (chosen). The pictured real sequence spans about 29 ms, which is under two frames at 60 frames per second, and 0.12 s gives seven. With a from 0 to 1 over the life:

- Height is (0.035 + 0.035 · id) · (1 + 0.5·h) · 4a(1 − a) m. It is zero at both ends and peaks at 0.06 s at 0.035 to 0.070 m, or 0.105 m at h = 1.
- Width is (0.05 + 0.04 · id) · (0.4 + 0.6·a) m, from 0.020 m at the start to 0.090 m at most.
- Opacity is 0.38 · A · (1 − a²).
- On water both sizes are multiplied by 0.6, and only a share h of the slots is drawn.

At 1.261784 mm/h this draws 238 slots with a mean cycle of 0.32 s, so 744 splashes start per second over 576 m², or 1.29 per m² per second. At 12 mm/h it is 1,500 per second, or 2.60 per m² per second.

A splash or streak has no effect on any body. Drops striking the player, residents or vehicles give no push, and wetting belongs to the items named in Out of scope.

### Rings on standing water

Provide one shader function, `rainRings(p, time)`, that returns a surface slope in x and z. It adds two layers of square cells 0.60 m wide. The second layer is turned by 0.61 rad and offset by (0.27, 0.41) m, which hides the grid. In each cycle of 1.30 s a cell fires with probability q at a hashed point anywhere in the cell and with a hashed phase.

A ring grows at 0.23 m/s from the capillary limit, so its largest radius is 0.23 × 1.30 = 0.30 m, or half a cell. The four nearest cells of each layer therefore contain every ring that can reach a point, and eight evaluations are enough. For ring age t and distance r, let u = r − 0.23·t. The slope points outwards with size 0.10 · (1 − t/1.30)² · sin(2πu / 0.05) while |u| is below 0.05 m, faded by 1 − (u / 0.05)². The 5 cm wavelength is chosen over the real 1.7 cm so that a ring is readable at 1440 × 900. Multiply by g and, for drizzle, by 0.4 + 0.6 · m.

The rings vary in place, phase and firing for every cycle, so no repeat is visible. At the manual Rain rate the two layers hold 2 × 0.7566 / 0.36 = 4.20 rings per m². At q = 1 they hold 5.56.

Fade the rings out as one pixel grows from 0.0125 to 0.025 m on the water, because 0.025 m is the limit for a 0.05 m wave. Measure the longer side of the pixel's footprint. At 960 × 540 and 56° a pixel covers 0.00197 rad, so from an eye 3 m above the water rings fade between 4.4 and 6.2 m away. At 1440 × 900 the range is 5.6 to 8.0 m. Beyond that the lake only looks rougher. In the lake shader replace the present `.024 * wetness` with `.024 * q * g`. That term gives the roughness that remains at distance. The present term already falls to 0 when the rain stops, because the environment's `wetness` follows the rain gain and not the drying film. The change makes the roughness follow the rate through q, so that it matches the rings.

Multiply the slope by zero under solid cover and by the crown transmission. Outside the 96 m window treat water as open, since rings are already below one pixel there.

Wet paving without standing water shows splashes and no rings. A puddle gets rings by calling the same function.

### Far veil

Above 2.5 mm/h add cards that each hold ten streaks. There are 400 on desktop and 160 on mobile, 2.5 m wide and 5 m tall, in a volume of 72 × 30 × 72 m around the camera. They fall at 13 m/s and drift at 0.234 × the free mean wind. Turn them about the vertical to face the camera and lean them by atan(drift / 13). Fade in from 10 to 16 m and out from 28 to 34 m. Opacity is 0.10 · A per streak. Streak places come from a hash of card and column, with no texture. Test the solid cover for each fragment, since a card can span the edge of a roof. The shelter map redraws after 13 m and rounds its centre to a whole metre, so it always reaches 48 − 13 − 0.5 = 34.5 m from the camera. The 34 m limit stays inside it.

The cards are fixed to the world between wraps. A camera-locked cylinder would slide with the player and look painted on the lens.

At 3.6792175 mm/h, 54 desktop cards are drawn, and all 400 from 7.6 mm/h. Fog density and visibility do not change here.

## States and edge cases

- **Dry, snow or another kind.** When the environment reports no rain, all shares are 0 and the veil and splash meshes are hidden. When `snowpack` is above 0, every one of the 18,600 slots draws today's flakes at today's speeds and sizes, until snowfall-rendering replaces them. Hail, ice pellets and mixed precipitation keep whichever side the environment gives them now: hail and mixed use the rain look, and ice pellets use the snow branch.
- **Freezing rain** looks like rain. The glaze is not part of this item.
- **Change between snow and rain.** The kinds never draw together, because they share the slots. The transport does not reset on this change today: it keeps each slot's drift and changes only the drift rate and fall speed. Keep that. While snow falls, the fine slots use the 43 m wrap and the snow speeds like all others. The wrap width changes with the kind, so drops may appear in new places in the first frame of a new kind.
- **Rain stops.** Gain falls to 0 with the weather system's curve. Splashes in progress and rings fade with it. Wet ground stays with the surface layer.
- **Indoors.** Walls, floors and ceilings block sight in the normal way, and the drop test uses the roof above. Rain shows through windows, open doors and glass. Doors do not change cover, because cover is vertical. A stadium or atrium with a glass roof is covered.
- **Passages under buildings and bridges** are covered for the whole footprint. Slanted rain does not blow in under the edge. This is chosen so that falling rain and dry paving agree.
- **Pause and frozen time.** All motion uses the game's elapsed time, so everything stops. Redrawing the same time gives the same picture. The clock given to hashes wraps every 4,096 s, computed in double precision. At the wrap one frame may replace all splashes and rings.
- **Fast travel and teleport.** Shares snap and both maps clear. The transport does not reset for a move, because its wrapped volume places the same drops around the new position. It resets only when time runs backwards, or when the environment instant moves over 1,000 times the elapsed seconds plus 2 ms. The first frame has streaks and rings, and splashes return as cells fill.
- **Flight above the city.** Near streaks and the veil continue around the camera. Splashes disappear because the ground is more than 12 m away.
- **Two cameras.** Keep separate canopy and impact maps for the player's camera and for a recording camera, because two cameras 60 m apart would otherwise erase each other's cells. The shelter map stays a single shared target that each view redraws around itself. The transport replays its history for a second camera only in the capture harness, when `__take` exists. Keep that. Normal play has one camera.
- **Filling the maps.** On each 13 m redraw, reuse cells that remain in the window and fill the rest at 256 cells per frame, nearest first. A full map of 36,864 cells takes 144 frames and the inner 12 m, about 1,810 cells, takes 8. A 13 m step exposes 26 × 192 = 4,992 cells, or 20 frames. At 25 m/s that step takes 31 frames at 60 frames per second, so filling keeps up. Unfilled cells have no splashes and full crown transmission.
- **Ground changes.** `groundChanged(fn)` passes a revision and a list of part names, not places, so refill the whole window. It does not fire when a tile streams in. Keep every cell whose `surface()` returned nothing in a retry list and test it again once a second. Refill the canopy when the leaf density of either tree type changes by more than 0.02.
- **Late results.** Each fill job carries the window, camera key and ground revision. Discard a result when any of them has changed.
- **Setup or shader failure.** The host does not isolate features. An error thrown from any feature's `setup` stops every feature and the map, and one thrown from `update` releases that feature and all that depend on it. So this item must catch errors itself, around the start and the update of each of its four parts (near streaks, splashes, rings, veil with lamp grid). If one fails, dispose what it created, report it once and leave the others running. A shader that does not compile throws nothing, so compile each material during setup and catch the error through `renderer.debug.onShaderError`, as `exposure-and-tonemapping/gpu.ts` does. An error in a required feature still stops everything, and this item cannot prevent that. If near streaks fail, restore today's shader, so rain is never missing. If rings fail, restore the lake's present wetness term.
- **Lost graphics context.** Release targets on loss. On restore, rebuild them and mark every cell unfilled.
- **Stop and restart.** Disposal restores the original materials and lake shader and removes all listeners. A second start is identical to the first, because all seeds are fixed.
- **Reload.** Nothing is saved. The weather and time restore the same look.
- **Reduced motion.** Rain is unchanged. The `setScale` hook below lets photosensitivity-safeguards reduce it.

## Interfaces

Code lives in `src/things/rain-rendering/`, registered as the feature module `rain-rendering`. It requires `environment-state`, `wind-field`, `surface-weather-layer`, `ground-surfaces`, `night-light-rendering` and `seasonal-phenology`, all of which exist today. The folder, every service in the next table and `walk.rainQA` do not exist yet.

### What it provides

| Name | Contract | Used by |
|---|---|---|
| `look(kind, rateMmH, gain)` | pure function returning m, n, f, h, v, s, q and A; throws on an unknown kind | weather-transitions, tests |
| `current()` | frozen record of kind, rate, gain, eased shares and revision | all dependents |
| `subscribe(fn)` | called when kind changes or a share settles; returns an unsubscribe function. A listener that throws is reported and skipped. Listeners run inside the frame, so they must only queue work | thunderstorms-and-lightning, weather-audio |
| `probe(x, z)` | `{y, groundClass, transmission, covered, ready}` for the strike point of a vertical drop | puddles-and-pooling, weather-body-responses |
| `rainRings` and its uniforms | the shader text and the shared objects for q, gain, time and maps | puddles-and-pooling, water-surface-weather |
| `impact({x, y, z, normal, sizeM, water})` | queues one splash in a ring of 64 entries; the oldest is overwritten | runoff-and-drips, vehicle spray |
| `paneFlux(point, normal)` | rain reaching a vertical pane in mm/h: rate × max(0, −wind · normal) × 0.234 / 13, with the free mean wind (no gusts or walls), zero when covered | rain-on-glass |
| `rainLight` | the lamp grid and its sampling function | vehicle-headlight-lighting, snowfall-rendering |
| `cover(owner, read)` | registers a reader of moving boxes; returns a removal function | vehicle, transit and umbrella items |
| `setScale(owner, 0 to 1)` | scales every opacity; the lowest owner wins | photosensitivity-safeguards |
| `snap()` | ends the 8 s easing now | weather-transitions, capture harness |

At 5 m/s of wind straight onto a pane in 7.6 mm/h, `paneFlux` gives 7.6 × 5 × 0.234 / 13 = 0.684 mm/h. At the 25 m/s cap it gives 3.42 mm/h, so a pane never receives more than the ground.

The dependents divide the work as follows.

- **puddles-and-pooling** owns where puddles are, their volume and their reflections. It calls `rainRings`.
- **runoff-and-drips** owns drops falling from eaves and leaves, and calls `impact` where they land.
- **thunderstorms-and-lightning** reads `current()` and writes the existing `flash` uniform.
- **weather-transitions** decides the gain and may call `snap()`. It never sets the shares.
- None of these dependents is built. water-bodies-system is also only a spec, so `claim` does not exist yet and the lake patch must work without it.
- **water-surface-weather** will own the look of open water through `claim(id, owner, fields)` of water-bodies-system. Until it claims a body's `look`, this item applies rings to that body. From the claim on, that item calls `rainRings` in its own shader and this item removes its patch there. Exactly one of them draws rings.

### What it uses

- environment-state: `current()` for `rateMmH`, `precipitation`, instant and selection. The rate is always present, and the manual Rain sky's strength of 0.86 becomes (0.656 / 0.342)² = 3.679 mm/h there. The gain comes from the `Conditions` record, as stated above.
- wind-field: the `transport` reader and the free mean wind. Wind-field decides the horizontal velocity. This spec decides the fall speed of the fine slots, which its spec does not cover, and leaves the rain slots at 11 to 15 m/s as it requires.
- surface-weather-layer: `ellipse` and `transmission` from `film.ts`, with trees from the `Woods` grid. That layer decides ground wetness. This item never writes it.
- ground-surfaces: `surface`, `height` and `groundChanged`.
- night-light-rendering: the shader text of `nightIrradiance`, through `receiver`. On some machines its setup returns no service, and `ctx.get` then throws. Catch that and use a black grid.
- seasonal-phenology: `identify({type})` and `plant(key).cover`.
- Vehicles: no service gives floor and roof heights for all of them. Until vehicle-framework does, one adapter file reads what exists. For traffic, `navigationTraffic.get(ctx.people)` gives `Traffic.visible`, whose rows hold x, y, z, a, half, body, rx and rz. `Traffic.playerCar` is separate and must be added. `widths`, `lengths` and `roofs` in `src/road-contact.ts` give the size for each body. For trains, `links.get(ctx.city)` in `src/things/game-clock/live.ts` gives `transit`, whose `trains[].poses` and `cars[].half` place each car. Parked cars are in the grid `fleets.get(ctx.ground).map` of `Motors`, which surface-weather-layer already reads. The `physics.vehicles` list is not enough, because it holds only cars within 32 m of the player and is rebuilt every step. A vehicle without usable bounds is listed in `rainQA.state().missingCovers`.

### Existing code and callers

| Place | Change |
|---|---|
| `particles()` in `src/atmosphere.ts` | keep the mesh, seeds and flake branch; replace the rain branch |
| `Atmosphere.set` | keep `falling.wetness`, `falling.snowpack` and `drops.visible` exactly, because `check.mjs` of weather-system, environment-state and surface-weather-layer and `coverage.mjs` of wind-field, all in `tools/things/`, read the two uniforms, while `tests/conditions.mjs` and the check of sky-and-atmosphere read `drops.visible`; the new uniforms are separate |
| `Shelter` | unchanged; add a read of its centre for the two new maps |
| `falling(seeds)` in `transport.ts` | add an optional second argument with the first fine slot, fine speeds and fine wrap width; the default has no fine slots, so `tests/wind-field.test.mjs`, which builds only two slots, passes unchanged. `transport()` must pass the argument. Its live receipts cover only slots 0 and 37, which are rain slots and keep their values, so `rainQA.receipt(slot)` reads the fine ones |
| `checkDrops` in `tools/things/wind-field/coverage.mjs` | it recomputes each slot's position with 11 + 4·id and 43 m; change it to read the slot recipe from the mesh, and keep its count of 18,600 |
| Lake shader in `src/park-water.ts` | add the ring slope to N; change the rain term as stated |
| Water branch of the ground shader in `src/graphics.ts` | add the ring slope to x and z of the normal vector built from `wave`, which gives `reflected` where `water` is above 0.001 (other shaders in the file also have a `reflected`), so other mapped lakes and ponds get rings until water-bodies-system replaces them |
| `src/park-weir.ts` | unchanged; moving white water hides rings |
| Precipitation shader in `src/graphics.ts`, `sound.ts`, `Motors.weather` | unchanged |

`walk.rainQA` exists only on the `?qa` page at a local address. It offers `force({kind, rateMmH, gain})` and `force(null)`, `snap()`, `state()`, `probe(x, z)`, `ready()`, `step(seconds)`, `enabled(part, on)`, `fail(part)`, `restart()`, `dish({x, y, z, size})` for a flat square of still water, `covers(boxes)`, `lamp({x, y, z, irradiance})`, `detail('normal' or 'supersampled')`, `receipt(slot)`, `splash(slot)`, `foliage(density or null)` and `counters()`. Each milestone adds the calls for the parts it delivers. A feature cannot run the game loop, so `step(seconds)` calls the existing `window.walk.step(dt)` in steps of at most 1/60 s. That moves game time but not the date or the environment's instant. `restart()` wraps `walk.things.stop()` and `walk.things.restart()`. The item also registers a capture adapter called `rain-rendering`, whose fixture `{off: [parts]}` starts a case with parts disabled.

`force` changes only this item's input. The mesh is still shown or hidden by the environment, so a wet sky such as manual Rain must be selected first, and ground wetness follows that sky. `force`, `snap` and `ready` apply their own values, because no feature update runs while the game is frozen. `ready()` resolves when the maps are full, the shares have settled and the lamp grid is current.

## Coverage

Rain has no placed instances. It appears around every camera, on all 141 terrain tiles, whenever the environment reports rain. The weather-system plan expects 123.61 dates with liquid precipitation each year. From April to November it is 99.21 of 244 days, or 40.7 percent, summed from `liquidDays` in `climate.ts`. The variants are the look values above, so how often each appears follows from the plan's rates of 0.213768 to 12.146465 mm/h. This item draws no random weather.

- **Bus shelters:** 23, from posts of kind `shelter` in `campus.json`.
- **Trees:** 16,206 rows, all through the crown rule.
- **Water:** 54 mapped water areas. Silver Lake uses its own shader and the others use the ground shader.
- **Hard ground:** every cell with ground code 3, 4 or 5, and every raised solid in the shelter map.

There is no list of exceptions. The last milestone proves this by visiting every shelter, every water area and one point in each terrain tile.

## Art direction

**Silhouette.** A streak is a soft hairline that tapers at both ends, never a bar. A drizzle drop is a short fleck. A splash is a low, open cup with a ragged rim and three separate droplets above it, drawn by the fragment shader on an upright card. A ring is a thin double line, bright on the side that faces the sky. No shape has a hard edge or an outline.

**Material and colour.** Everything is clear water that shows as a slightly paler version of the sky. Splashes use the streak colour. Nothing is white in daylight or blue at night. No material from the library, text, marking or wear applies.

**Detail with distance.** Splashes end at 12 m, streaks at 21 m and veil cards at 34 m, each by fading. Rings become surface roughness before they fall below the pixel limit. All level-of-detail modes draw the same rain.

**Triangles and draws.** These are the worst cases for one view.

| Part | Desktop triangles | Mobile triangles | Draws |
|---|---|---|---|
| Near slots, all submitted | 37,200 | 16,600 | 1 |
| Veil, 400 and 160 cards | 800 | 320 | 1 |
| Splashes, 480 and 200 cards | 960 | 400 | 1 |
| Lamp grid | 2 | 2 | 1 |
| Total | 38,962 | 17,322 | 4 |

The desktop lake reflection draws the near slots, veil and splashes again, but the lamp grid is filled only once. That gives at most 2 × 38,960 + 2 = 77,922 triangles and 7 draws. The mobile lake has no reflection pass. The initial limits of performance-budget are 100,000 triangles, 32 draws, 1 ms and 32 MiB on a laptop and 50,000, 16, 2 ms and 16 MiB on a phone. Those limits are chosen, and nothing here was timed. Today's near slots already use 37,200 triangles and one draw of this. Before milestone 1 the builder must measure today's rain and transport cost, because each milestone's added time is counted from it.

**Memory.** The canopy and impact maps use 192 × 192 × 4 bytes each. Two maps for two cameras use 589,824 bytes. The lamp grid uses 144 × 24 × 8 = 27,648 bytes. The seeds and wind of 18,600 slots use 595,200 bytes. The total is 1,212,672 bytes, or 1.16 MiB. The maps are uncompressed RGBA8 and half-float data, because block compression would corrupt exact codes. There are no texture files, models or Blender sources.

**Reference asset.** Render beside the campus bench of the art-reference-set. Until that is approved, use the existing `campus-bench.glb` labelled provisional, as surface-weather-layer does. Its slats show the size of a splash.

## Milestones

```json
[
  {
    "title": "Drizzle, rain and heavy rain look different",
    "goal": "Install the module, drive the near slots from rate and kind with fine and rain classes, extend the wind transport, ease between looks and keep snow unchanged."
  },
  {
    "title": "Rain stops at shelters, vehicles and trees",
    "goal": "Keep the shelter map and add the canopy map and vehicle boxes, so rain stops under roofs, stays out of cabins and thins under crowns by their season's leaf density."
  },
  {
    "title": "Drops splash on hard ground",
    "goal": "Add the impact map and the splash slots, with crowns on paving and raised solids, none on lawns or soil, and the impact queue for other items."
  },
  {
    "title": "Rings spread on lakes and standing water",
    "goal": "Add the shared ring function to Silver Lake and all mapped water, and prove it on a still test dish ready for puddles."
  },
  {
    "title": "Downpour veil and rain in lamp light",
    "goal": "Add the far veil above 2.5 mm/h and the lamp grid, so a downpour has depth and night rain shows mainly near lights."
  },
  {
    "title": "Whole map, hooks and budget",
    "goal": "Finish every dependent hook and failure path, visit all shelters, water areas and terrain tiles, and meet the desktop and phone budgets."
  }
]
```

## Acceptance checks

**Shared setup.** I worked these checks out from code and data and have not run them. Use Ralph and headless Chrome with Metal, at 960 × 540, pixel ratio 1, a 56° vertical field of view, the `?qa` page, an empty `/conditions` report and seed 17. Positions are east, up and south in metres, and angles are radians. Unless a check says otherwise, run a capture-harness case with `when` 2026-10-06T13:00:00-04:00, `sky` Rain (3.6792175 mm/h, wind 18 km/h) and `seed` 17. Only `when` sets the date: `waterloo.set` changes the sky and the minute of the day, and replacing `Date.now` alone does not move the game's clock. Wait for page ready, fonts, terrain, `walk.streaming.drain()` and the published environment, call `walk.freeze()`, then `rainQA.snap()` and `await rainQA.ready()`. "Step" means `rainQA.step`. The 56° view belongs to the harness's fixed cameras, which do not follow the player's aim. The player camera keeps the game's own lens.

Today the harness, the skies, `walk.weatherQA`, `walk.surfaceWeatherQA` and `walk.phenologyQA` exist. Everything called `rainQA`, `probe`, `impact`, `paneFlux` or `state()` below is delivered by the milestone that the check names, so none of these checks can run before it.

The named poses are these.

- **Q:** player (46.24, 5.4864, 44.16), yaw 0.644, pitch 0.19. Wide camera (46.24, 11.4864, 53.16), yaw 0, downward pitch 0.5.
- **E:** player (165.0124, 6.002, −371.311), yaw 1.4, pitch 0.16. Wide camera (169.0124, 13.002, −366.311), yaw 0.59, downward pitch 0.47.
- **Stop:** player in the double bus shelter at (206.23, terrain, 174.11), yaw 4.339, pitch 0.186, looking out of its open front. The wide camera is 8 m in front at (213.678, terrain at the shelter + 3, 177.030), yaw 1.197, downward pitch 0.3.
- **Lake:** player on the quay at (1087.094, terrain, 376.925), yaw −2.774, pitch 0.10. The terrain data gives −4.870 there, and the laid quay may be slightly higher. **Lake shore** is the same pose moved 16.5 m forward to (1093.018, terrain, 392.320) with pitch 0.65. The terrain is −5.084 there and the bank falls to the water's edge 2.5 m ahead. The ring camera is over the water at (1097.864, −4.267, 404.925), 2.0 m above the level of −6.267, yaw −2.774, downward pitch 0.9, where a pixel at the centre covers at most 0.0064 m. The point is inside the mapped outline and 10.6 m from its edge. The wide camera is at (1087.094, 0.179, 376.925), yaw −2.774, downward pitch 0.25.
- **Field:** player (−705, 16.165, −654), yaw 0, pitch 0.26. Wide camera (−705, 38, −615), yaw 0, downward pitch 0.46.

1. **Milestone 1, player view.** At Q, force drizzle at 0.630892, rain at 1.261784 and rain at 12 mm/h, all at gain 1, and snap after each. `state()` reports rain and fine counts of 0 and 6,000, then floor(12,600 × 0.5556) = 7,000 and floor(6,000 × 0.2) = 1,200, then 12,600 and 1,200. In three pictures the first shows short flecks only, the second separate streaks, and the third streaks twice as long.
2. **Milestone 1, wide view.** At Q wide, run a case with the existing harness fixture `environment-state: {global: {wind: [5, 0]}}`. A wind pin makes the field steady and ignores walls and gusts, which would otherwise change the numbers. Step 1 s in 60 steps and read `rainQA.receipt`. For slots 0 and 37 the receipts show 0.234 × 5 = 1.17 m/s of drift. For the first fine slot, the ratio of drift to fall speed is 1.17 / (3 + id) within 0.001. Streaks lean in the direction of the wind in the picture. Repeat in a second case with `wind: [0, 0]`, where every lean is 0.
3. **Milestone 1, edge case.** At Q, force rain at 12 mm/h, snap, then force drizzle at 0.630892 mm/h without a snap. After 4 s of steps the rain share is 1 − 4/8 = 0.5 and after 8 s it is 0. No slot's position differs from its own fall and drift by more than 0.001 m at any step. Then force drizzle at 1.0 and 2.5 mm/h and snap. The values of m are 0 and 1.
4. **Milestone 1, snow kept.** At Q run the case twice with `sky` Snow, once normally and once with the fixture `rain-rendering: {off: ['near']}`, which leaves today's shader and transport in place. Use separate pages, because the drift of each slot builds up over the run. Stills at the same tick are identical in every pixel. `tests/wind-field.test.mjs` passes without edits, and the coverage tool passes with the slot recipe.
5. **Milestone 2, player view.** At Stop, record 2 s from the player's camera at 60 frames per second. No drop is drawn inside the shelter, and rain is visible through its open front. `probe(206.23, 174.11)` returns covered. The strike height is 2.27 to 2.93 m above the terrain, which is the range that `checkShelter` in `tests/conditions.mjs` uses today. The point 2.316 m in front at (208.386, 174.956) is open.
6. **Milestone 2, wide view.** At E wide, `probe` at (160.98249, −378.7517) under the bicycle canopy is covered with a strike height of 3.58 to 4.03 m above the ground, the range in the same script, and at (165.0124, −371.311) it is open. In 2 s of video no streak crosses below the canopy roof.
7. **Milestone 2, trees.** At E, call `rainQA.foliage(1)`, because the surface layer always assumes a full crown today. Take the centre of the canopy cell that holds (168.8102278, −369.2313186), 0.5 m west of tree row 16,018. The stored transmission T equals the `throughfall` that `walk.surfaceWeatherQA.probe` returns for the ground at that centre, within 1/255 + 0.0001. Of all 18,600 slots, the share whose hash passes is T within 3 × √(0.25 / 18,600) = 0.011. Then run a second case with `when` 2027-01-15T13:00:00-05:00, the same Rain sky and `foliage(null)`, which uses the season. `walk.phenologyQA.service.plant('deciduous').cover` is 0, so T is 1 and no drop is removed, while `throughfall` keeps its October value.
8. **Milestone 2, edge case.** At E give `covers` one box centred on the player, 4.6 m long, 1.8 m wide, from the ground to 1.5 m. Place a camera 1.1 m above the ground inside it. No drop is drawn inside the box, and rain is visible beyond it. Move the box 10 m east in one step. The next frame has rain at the old place. Supply nine boxes at 1 to 9 m. The eight nearest are used. `covers` supplies test boxes only, so also run a case with traffic in view: every car within 24 m that `Traffic.visible` lists has a box, or a row in `missingCovers`.
9. **Milestone 3, player view.** At Stop, move the player 4 m out of the shelter to (209.954, terrain, 175.570), keeping yaw 4.339. `state()` reports floor(480 × 0.7414) = 355 splash slots. Follow one splash on hard ground with `rainQA.splash(slot)` in 1/120 s steps. Its height is 0 at the start, greatest at 0.06 s and 0 at 0.12 s, each within 1/120 s. No splash appears inside the shelter.
10. **Milestone 3, wide view.** At Q wide, compare the class of 200 probe points, on a 20 × 10 grid at 1 m spacing centred on the player, with `Surfaces.surface` and the table above. In the shipped ground data these points are 118 pavers, 80 vegetation, 1 soil and 1 concrete. All agree, apart from points where a raised solid makes the class hard. Splashes appear on the paths and none on the lawn.
11. **Milestone 3, edge case.** At Field, `probe(−705, −654)` returns soft, and 5 s of steps draw no splash within 3 m of the player. Force 0.630892 mm/h drizzle at Stop. The splash count is 0. Call `impact` once at the player's feet. Exactly one splash is drawn and it ends after 0.12 s.
12. **Milestone 4, player view.** At Lake shore with fixed time, the reflection in the first 3 m of open water is broken by small rings. From the Lake pose itself the water starts 19 m away, where no ring is visible at this resolution. Turn the rings off with `enabled`. The rings vanish and the rest of the lake is unchanged.
13. **Milestone 4, wide and ring views.** From the ring camera take 28 pictures 0.1 s apart, which cover two cycles. Choose one ring that first appears after the first picture and before the fourteenth. While it can be made out, its radius grows by 0.023 m per picture within 0.008 m, and none of it is left 14 pictures after it first appears. Rings are not aligned in rows. From the wide camera no ring pattern, band or flicker is visible at distance.
14. **Milestone 4, edge case.** Place a 2 × 2 m `dish` at the player's feet in Stop's shelter and another 4 m in front. The covered dish has no rings and the open one has. Force kind none and snap. The open dish and the lake have zero ring slope, although the surface layer still reports wet paving, because `force` leaves the Rain sky in place.
15. **Milestone 4, detail comparison.** From the ring camera and the Lake wide camera, take the same frozen frame in `normal` and `supersampled` detail, where the second uses 16 samples per pixel and no fade. The mean difference is at most 2/255 per channel and 99.9 percent of pixels differ by at most 12/255. If this fails, change the fade, not the limits.
16. **Milestone 5, player view.** At Stop with `when` 2026-10-06T23:00:00-04:00, set `lamp` 3 m above the ground at (213.678, 177.030) with irradiance (1, 0.8, 0.5). It writes that value to the grid within 2 m and falls to 0 at 4 m, so it tests the grid without the light field. Cells within 2 m of it add 0.35 times their stored irradiance to the colour, with no channel above 1.2. Streaks within 3 m of the lamp are visibly brighter and warmer than those 10 m away. Remove the test lamp and repeat with the real street lights, which the existing light field supplies within 128 m of the player. The rain shows as a cone and does not grey the dark sky.
17. **Milestone 5, wide view.** At Field wide in daylight, force 2.5, 3.6792175 and 7.6 mm/h. The veil counts are 0, floor(400 × 0.1357) = 54 and 400. Move the camera 4 m sideways over 2 s. Near cards shift against far ones, and none slides with the camera.
18. **Milestone 5, edge case.** At E, force 12 mm/h and place a camera at (160.98249, terrain + 1.6, −378.7517) under the canopy, at yaw 1.4 and pitch 0. The veil is visible beyond the roof and no veil fragment is drawn in a covered column. For the dry jump, call `force(null)`, since a forced input cannot become dry. Bind fixture O as in check 19, set minute 900 (15:00, rain) and snap, so that 7,000 rain slots are drawn. Then set minute 961 (16:01) and step one frame. The instant moved by more than 60 s, so all counts are 0 without a call to `snap()`.
19. **Milestone 6, player view.** At Q, bind the weather-system fixture O with the existing `walk.weatherQA.bind({'*': {1: 0.2, 2: 0.2, 8: 0.6}})`, where every other draw is 0.5. It throws if a fixture is already bound, and `unbind()` restores the weather. Use `walk.waterloo.set({minute}, false)` with 719, 750, 780, 930 and 961, which are 11:59, 12:30, 13:00, 15:30 and 16:01 on 6 October. Leaving the sky out keeps the automatic weather. The kinds are none, rain, rain, drizzle and none, with rates 0, 0.630892, 1.261784, 0.630892 and 0 mm/h. The settled rain and fine counts are 0 and 0, 5,872 and 1,200, 7,000 and 1,200, 0 and 6,000, and 0 and 0. At 13:00 the wind is 5.583333 m/s towards the east, so `paneFlux` on an open pane facing west is 1.261784 × 5.583333 × 0.234 / 13 = 0.1268 mm/h.
20. **Milestone 6, wide view and map.** Visit all 23 shelters, all 54 water areas and the centre of each of the 141 terrain tiles, with a wide camera 15 m above and 20 m south of each at downward pitch 0.6. Move the player there and wait for `walk.streaming.drain()` before each picture. That camera is about 25 m from the water, too far to show rings, so at each water area add the ring camera's view: 2 m above the water at downward pitch 0.9, over a point inside the outline. Print one row for each. Every shelter is covered inside and open in front, every water area with visible open water has rings in the close view, and every tile has rain with no failed map. Water under a bridge or building is listed as covered.
21. **Milestone 6, failure and restart.** At Lake, call `fail` for each part in turn. It raises the error inside that part's own guard, since an error that reached the host would stop every feature. The other three keep running, one report appears, the map and all other features stay up, and failed near streaks show today's rain. Restart ten times with `rainQA.restart()`, which restarts all features. Listener, target, geometry and material counts equal those after the first start. Start a map fill at Stop and travel to Lake before it ends. No Stop cell appears in the Lake map.
22. **Milestone 6, performance.** In a page without a replaced clock, at Stop and Lake with 12 mm/h forced, record 60 s with the item enabled and 60 s with it disabled, in three alternating pairs. First record today's build in the same way as the baseline. "Disabled" means `{off}` for all four parts, which leaves today's rain running. The added 95th percentile frame time is at most 1 ms, with at most 77,922 triangles and 7 draws from this item. The limit belongs to performance-budget's reference laptop, an M1 MacBook Air. Ralph is not that machine, so report its result as indicative. In the phone layout it submits at most 17,322 triangles and 4 draws. A 2 ms phone time is reported as emulated until performance-budget has a real phone. `counters()` reports at most 1.16 MiB on desktop.

## Out of scope

- Weather choice, rates and onset belong to weather-system, and their blending to weather-transitions.
- Wetness, drying and film on surfaces belong to surface-weather-layer.
- Puddle places, depth, reflections and footsteps in them belong to puddles-and-pooling.
- Gutters, downspouts, drips and roof sheets belong to runoff-and-drips.
- Drops and trails on windows, windshields and shelter panels belong to rain-on-glass.
- Wind waves, leaves and ice on open water belong to water-surface-weather and lake-and-pond-ice.
- Snow belongs to snowfall-rendering, and hail to hail.
- Lightning, thunder and people running for cover belong to thunderstorms-and-lightning.
- Rain sound belongs to weather-audio.
- Wet hair and clothes and hunched walking belong to weather-body-responses.
- Headlight beams belong to vehicle-headlight-lighting, and tyre spray to vehicle-effects.
- Fog, cloud and visibility distance belong to fog-and-mist and clouds.
