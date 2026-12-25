# Worn grass and desire lines

## Summary

Lawns in Waterloo and Kitchener show where people really walk. Bare dirt lines cross the grass at the corners that students cut on campus, traced from the April 2026 aerial photographs, and each line has a soft, ragged edge where the grass thins out. Lawn under swings and beside some bus stops is worn to soil, and the loose fill under playground swings has scuffed hollows. After rain the bare soil turns to mud and holds small puddles, and in winter that water freezes into ice. Lawn that is walked on hundreds of times slowly wears to dirt, and it recovers over the growing season when people stop. The item also corrects 21 mapped grass paths that the game now paints as asphalt.

## References

Aerial positions in this spec were read from pixels and are accurate to about 0.3 m unless a line says otherwise. Coordinates are metres east (x) and south (z) of the map origin.

| Source | Date | What it shows | What to take |
|---|---|---|---|
| [Region of Waterloo imagery, Imagery_2026](https://gis.regionofwaterloo.ca/waimagery/rest/services/Imagery_2026/ImageServer) | Collected 11 to 22 April 2026, 10 cm pixels, four bands | Both cities, before the trees leaf out. The University Avenue line is clearly bare, with two people walking on it. A reddish worn line runs behind the houses beside Victoria Park in Kitchener | The main source for every line and patch in both cities. Export with `exportImage`, spatial reference 26917 and `bandIds=0,1,2` |
| [City of Waterloo imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) | Layer 44 is spring 2026, layer 43 is summer 2025, both 10 cm | The same campus lines in two seasons | The summer 2025 layer shows which lines last through the growing season. Its Kitchener area can be blank, so use the Region service there |
| [The Freedom of Desire Paths](https://iwarrior.uwaterloo.ca/2024/02/13/51186/the-freedom-of-desire-paths/), The Iron Warrior | 13 February 2024 | A student describes a "muddied path" that students carved on University Avenue West past the ion rails towards Farah Foods | The line is real and muddy in February. Matching it to `university` below is an inference from its position, 56 m from Farah Foods |
| [Trampling study by Cole and Bayfield](https://www.umt.edu/media/leopold/pubs/238.pdf), Biological Conservation 63, 209 to 215 | 1993 | Sedge turf in 0.5 m wide lanes lost half its cover after about 650 passes. A year later, cover had recovered to 86% | The wear and recovery rates. The turf was not a mown city lawn, so using it here is an approximation |
| [Soil drying time](https://ilystics.com/soil-drying-time), Ilystics | Undated, read December 2026 | Loam dries in about 1.5 days and clay in about 3 days. The page says the "same 1-inch rain that costs one day in summer can cost three in late fall" | The threefold difference between summer and late fall drying |
| [OpenStreetMap](https://www.openstreetmap.org/#map=17/43.4710/-80.5420), through `public/assets/campus.json` | Map build 13 December 2026 | 69 informal ways tagged `dirt`, `ground`, `grass` or `unpaved`, 5,350 m in total | Candidate lines. A tag alone does not prove that a line is bare |

## Player experience

The player walks along University Avenue West near the ION rails. A pale strip of packed soil leaves the sidewalk in a wide fan, bends between the lawn and a clump of evergreens and comes out at the parking lot. The middle is smooth and bare. Toward the edge, blades appear singly, then in tufts, then as full lawn. From across the road the strip shows at the same width and colour.

Similar shortcuts appear where people really cut the corner: two beside the Student Life Centre, one near East Engineering, one near St. Jerome's and a narrow one by the Laurel Trail. Most lawns are unbroken.

At a playground, the wood chips below each swing are scooped out and a little darker. Where a backyard swing hangs over grass, there is an oval of bare soil below the seat. Where a bus stop pole stands in grass, the turf is worn through. At a stop with a concrete pad, only a thin strip along the pad looks tired.

When it rains, the dirt darkens within minutes. After a few hours it is brown, shiny mud with puddles along the middle, and it stays muddy into the next day after the road has dried. In July it is dusty a day later, and in November it takes three. On a January night after a thaw, the line becomes a run of grey ice between white lawns.

If a player walks the same line across a lawn again and again, nothing happens at first. After a few hundred passes the grass is visibly thinner, and after a couple of thousand there is a dirt path. The mud never slows the player.

A good version and a bad version differ in these ways:

- A good line sits where the photograph shows it. A bad version scatters dirt paths over every lawn corner by rule.
- A good edge is a gradual loss of grass. A bad edge is a clean curve, a blurred stripe or full-height grass growing out of bare soil.
- A good line keeps its width and colour with distance. A bad line shimmers, vanishes or changes width.
- Good mud is darker and smoother than dry soil. Bad mud is the same texture with a gloss.
- Good bus stops are mostly paved. A bad version puts a brown circle under every pole.

## Behaviour and numbers

### How bare the ground is

Every line and patch gives a bare fraction B from 0 (full lawn) to 1 (no grass). Let `d` be the distance from the line's centre polyline, `h` the half-width there and `N` a value noise from −1 to 1.

- `e = d − h + 0.12·N`, in metres.
- `B = Bcore · (1 − S((e + 0.25) / 0.5))`, where `S(u) = u²·(3 − 2u)` and `u` is clamped to 0 to 1.

| e (m) | −0.25 | −0.125 | 0 | 0.125 | 0.25 |
|---|---|---|---|---|---|
| B / Bcore | 1 | 0.844 | 0.5 | 0.156 | 0 |

The fade is 0.5 m wide and the wander is 0.12 m (both chosen: these match the ragged margin seen in the 10 cm aerials). `N` is the sum of two octaves of value noise with cells of 0.8 m and 0.27 m and weights 0.7 and 0.3, seeded by the line's ID (chosen: footprint-sized detail that does not repeat). For a patch, `d − h` is the signed distance to its outline, negative inside.

- Width is stored per vertex and interpolated linearly, so a line can flare. The smallest full width is 0.5 m (chosen: the narrowest line traced is about 0.6 m). At that width the centre has `e` of at most −0.13, so B stays at or above 0.855 of Bcore.
- Where a line meets hard paving, B keeps its core value up to the paving edge, and the 0.04 m grit join from `ground-surfaces` covers the seam. The line never paints over paving.
- Where several lines or patches overlap, the largest B applies. Where another turf owner also reports a bare fraction, the larger value applies, as `residential-lawns` and `campus-and-park-turf` state.

Bcore depends on what the photographs show. The four classes are chosen, because the photographs separate them by eye and no source gives a measured cover.

| Class | Bcore | Use |
|---|---|---|
| Worn | 1.00 | Continuous bare soil in the newest spring aerial |
| Partly worn | 0.70 | Soil and grass mixed along the line |
| Thin | 0.50 | Bare in only one of the two years |
| Faint | 0.25 | Mapped as a path, but the grass is only flattened or thin |

### Grass on the edge

Each grass clump already has a stable position. Hash that position to a number from 0 to 1 and draw the clump only when the number is at least B, and never when B is 1. A remaining clump has height `1 − 0.5·B` of its normal height (chosen: trampled edge grass is short). The far lawn colour is mixed with soil by the same B, so the mean colour agrees with the near clumps.

Today `lawnAt` in `src/grass.ts` rejects a clump when the cover code is not lawn at the point or 0.28 m to either side, when a face that is not lawn lies within 0.152 m, or when `onWorn` is true. Those tests would leave the whole soft edge without blades, so change them as follows:

- The item registers a reader of B with `src/grass.ts`. The reader is null until the item starts, and the old tests then apply unchanged.
- Inside an area this item owns, lawn (code 1) and soil (code 2) both pass the cover and root tests, `onWorn` is not applied, and the hash against B decides. Paving still rejects a clump.
- `lawnAt` still returns true or false, because `src/things/ground-surfaces/thing.ts` and many tests call it. The height factor is applied where the clump's instance matrix is made.
- The meadow is rebuilt only when the player enters another 3 m cell or `surfaces.revision` changes. Add the item's wear revision to that test. Blades reach 15 m from the player, or 9 m on mobile.

### Soil appearance

- Dry soil has the linear colour (0.36, 0.272, 0.182) that `src/graphics.ts` already uses for the trodden ground beside South Campus Hall. It is multiplied by the detail of the existing `earth.webp`, normalised to a mean of 1. Its roughness is 0.95 (chosen: dusty soil has almost no highlight).
- The line looks hollowed by 0.03 m at the centre, by tilting the shading normal with the slope of `−0.03·B` (chosen: a shallow path hollow). The walking surface does not move, so feet, wheels and collision are unchanged.
- Fine grit and small stones come from the existing soil texture. No meshes are added.

### Surveyed campus lines

These lines were traced from the aerials for this spec. Widths are full bare widths. Use them as the starting data, and re-trace any vertex that is more than 0.3 m from the bare strip in the Region's 2026 image.

| ID | Points (x, z) | Length | Widths | Bcore |
|---|---|---|---|---|
| `university` | (323.60, −153.90) (327.02, −150.13) (330.43, −145.11) (331.96, −140.09) (332.57, −136.96) | 19.6 m | 2.3, 2.3, 2.4, 3.4, 5.0 m | 1.00 |
| `slc-north` | (−255.26, −133.19) (−251.01, −133.17) (−248.01, −133.75) (−242.50, −134.57) | 12.9 m | 1.0 m | 1.00 |
| `slc-south` | (−249.79, −127.41) (−246.54, −127.99) (−243.78, −129.57) | 6.5 m | 1.7 m | 1.00 |
| `east-engineering` | (−496.25, −203.55) (−493.00, −201.78) (−489.50, −202.01) (−485.51, −199.99) (−482.01, −198.97) | 15.3 m | 1.1 m | 1.00 |
| `st-jeromes` | (−261.26, 143.97) (−259.14, 156.23) (−257.01, 167.63) (−255.31, 175.51) (−254.93, 186.02) | 42.6 m | 1.0 m | 0.70 |
| `st-jeromes-south` | (−260.64, 189.49) (−260.69, 199.12) | 9.6 m | 1.0 m | 0.70 |
| `laurel-trail` | (−200.97, −827.78) (−197.99, −824.51) (−196.00, −822.50) (−192.26, −819.23) (−189.52, −817.21) | 15.6 m | 0.6 m | 1.00 |
| `seagram-corner` | (293.54, 129.04) (293.46, 143.05) | 14.0 m | 1.0 m | 0.70 |
| `chemistry-strip` | (−35.77, −225.25) (−33.65, −228.39) | 3.8 m | 0.5 m (0.4 m measured, raised to the minimum) | 0.70 |
| `grad-house-stem` | (55.73, 47.85) (55.40, 39.97) (56.37, 34.72) (58.28, 29.10) (62.80, 25.75) | 24.8 m | 2.0, 3.75, 3.75, 2.6, 2.6 m | 0.50 |
| `grad-house-east` | (58.22, 38.86) (61.98, 37.00) (65.76, 32.90) (69.14, 32.54) | 13.2 m | 0.8 m | 0.50 |
| `grad-house-south` | (58.21, 40.17) (60.09, 40.18) (63.11, 37.38) | 6.0 m | 0.8 m | 0.50 |

- `university` also has an oval patch beside its north end, 2.6 m by 1.4 m, centred at (328.0, −151.3), with Bcore 0.70.
- `university`, `slc-north` and `slc-south` are bare in both summer 2025 and spring 2026.
- The Graduate House lines are bare in spring 2026 and almost fully grass in summer 2025, possibly from construction traffic. They stay, at the thin class.
- The strip from (−238.5, −136.7) to (−231.1, −120.4) beside the Student Life Centre is mapped as gravel and belongs to `unpaved-ground`.

### Swings

- A swing seat over lawn wears an oval 1.6 m along the direction of travel by 0.8 m across, centred below the hanging seat, with Bcore 1.00 (chosen: feet drag through roughly the middle third of a swing's arc). The soil hollow there is 0.05 m deep in shading.
- A swing seat over loose fill (wood chips, sand or gravel) gets the same oval as a scuff. The fill keeps its own texture, its colour is multiplied by `1 − 0.18·B`, and the shading hollow is 0.05 m deep (both chosen: the spring aerials show slightly darker hollows under the seats). No grass or soil appears.
- A swing over rubber, tile or paving gets nothing.
- The ground's base type decides. On lawn, B means soil. On loose fill, B means scuff.

The current map has five bays with ten seats, all over loose fill. The west seats are at (643.95, 509.91) and (645.57, 509.01). The east seats are at (940.07, 255.29), (940.83, 256.98), (941.74, 258.99), (942.50, 260.68), (943.72, 263.36), (944.48, 265.05), (945.39, 267.06) and (946.15, 268.75).

### Bus stops

The aerials of six stops show mostly paved pads with thin turf at the edges. Each stop gets one of four treatments, and paving never gets a patch.

| Treatment | When | Result |
|---|---|---|
| Traced | The 2026 aerial shows bare soil near the waiting area | The traced outline, Bcore 0.85 |
| Pole in grass | No pad, and lawn covers at least 50% of the test box | An oval 1.6 m along the curb by 1.0 m, centred on the waiting position nearest the pole, Bcore 0.70, labelled inferred |
| Pad edge | A pad or sidewalk with lawn covering more than 0% and less than 50% of the box, or a pad visible in the aerial at any share | A strip 0.5 m wide along the lawn side of the waiting area, up to 3 m long, Bcore 0.25, labelled inferred |
| Paved | No lawn in the box, a planting bed, or an aerial that shows unbroken turf | Nothing |

The test box is 6 by 6 cover samples, 0.5 m apart, centred on the stop. The sizes and Bcore values are chosen from the look of the six stops viewed. A traced treatment takes priority over the rules.

One traced patch is known: an oval 3.3 m by 3.9 m centred at (569.99, 116.81), 7.5 m from the stop at (563.22, 120.07). What wore it is not known.

### Mud, puddles, frost and ice

Each 256 m map tile that holds worn ground keeps five numbers, stepped once per game hour from the hourly weather. A tile with no surveyed ground gets its numbers when its first pass is counted. Rain is `liquidMm`, which includes freezing rain. New snow is `newSnowCm`, whose number equals its water in mm in `weather-system`. All rates are chosen unless a source is named.

| Value | Range | Meaning |
|---|---|---|
| M | 0 to 12 mm | Water in the top layer of soil |
| L | 0 to 4 mm | Water standing on the line |
| F | 0 to 1 | How frozen the ground is |
| I | 0 to 6 mm | Ice on the line, as water |
| N | 0 mm or more | Water held in the snow on the line |

For each hour, with mean air temperature T in °C, rules run in this order:

1. **Frost.** Below 0 °C, F rises by `−T/24`. Above 0 °C, F falls by `T/24`. At −4 °C the ground freezes in 6 hours.
2. **Snow.** New snow adds its water to N. Above 0 °C, `min(N, 0.15·T)` mm melts and counts as liquid. N becomes 0 whenever the weather layer reports no snow at the place.
3. **Ice.** Below 0 °C, `min(L, −0.1·T)` mm moves from L to I. Above 0 °C, `min(I, 0.1·T)` mm moves from I to L.
4. **Water in.** Liquid is rain plus snow melt. If F is below 0.5, it fills M to 12 mm and the rest goes to L. If F is 0.5 or more, all of it goes to L. L above 4 mm runs off and is lost. I above 6 mm is not added.
5. **Drying.** This happens only in an hour with no liquid. If L is above 0 and F is below 0.5 and T is above 0 °C, L falls by 0.25 mm and M does not change. If L is 0, M falls by `clamp(0.125 + 0.01·(T − 7), 0.055, 0.375)` mm, or by 0.01 mm if F is 0.5 or more.

The drying rate comes from the source's one day in summer and three days in late fall. Soil at 12 mm falls to 3 mm in 24 hours at 32 °C (0.375 mm per hour) and in 72 hours at 7 °C (0.125 mm per hour). The limits are reached at 0 °C and 32 °C.

| M | State | Seen as |
|---|---|---|
| Below 3 mm | Dry | Pale, matte soil |
| 3 to below 5 mm | Damp | Darker soil |
| 5 to below 8 mm | Mud | Dark, smooth and shiny |
| 8 mm or more | Sloppy | Darkest, with puddles once L is above 0 |

- Mud weight is `w = S((M − 3)/5)`. It is 0 at 3 mm, 0.352 at 5 mm, 0.648 at 6 mm, 0.896 at 7 mm and 1 from 8 mm.
- Soil colour is multiplied by `1 − 0.55·max(w, film)`, where `film` is the 0 to 1 `wetness` field that `sample(hit)` in `surface-weather-layer` returns. Full mud therefore has 0.45 of the dry colour. The weather layer's own darkening is not applied again to the bare fraction: its factor `swK` is multiplied by `1 − B`.
- Roughness is `0.95 − 0.60·max(w, film)`, so it runs from 0.95 to 0.35. Soil has no finish of its own today (`city.wear` is 0), so the item sets `city.wear` and `city.rough` where it draws soil.
- Puddles cover `P = 0.35·S(L/3)` of the core, where the core is the area with B at least 0.8 of Bcore. They fill the lowest parts of a fixed low-frequency noise with 0.6 m cells, so the same puddles return after each rain. The weather layer has no puddle look, only a water film. This item draws a puddle by calling its shader function `swWeights(W, I, frost, depth, grain)` with W = 1 inside the puddle.
- Ice covers `C = 0.8·S(I/3)` of the core, in the same low places first. This item draws it with `swWeights` and I = 1 inside the ice. The layer's `contribute` does not draw it, because its drawn edits are limited to 24 cells of 0.5 m.
- Frozen ground with no ice (F at least 0.5) keeps its mud colour and its roughness rises to at least 0.70, because frozen mud loses its shine.
- Lying snow covers the line as it covers the lawn. On a line, the drawn depth is 0.4 of the lawn's depth, because people pack it down (chosen).

For example, soil at 9 mm and 12 °C loses 0.175 mm per hour. It stops being mud after (9 − 5)/0.175 = 22.9 hours and is dry after (9 − 3)/0.175 = 34.3 hours. At a steady −4 °C with L at 4 mm, I is 2.4 mm after 6 hours, so C is 0.8·S(0.8) = 0.717. At +5 °C, 4 mm of ice melts in 8 hours and the frost leaves in 24/5 = 4.8 hours.

### Slow wear from walking

- Each 0.5 m lawn cell counts passes `n`. A pass adds to every cell whose centre is within 0.25 m of the walked path, once per pass. A foot pass counts 1, a bicycle pass counts 1 and a car wheel pass counts 10. A pass while the soil is mud counts three times as much. The weights are chosen: the source found that a person's weight and shoes made no substantial difference, wheels carry far more load, and wet turf tears.
- The worn fraction is `1 − 2^(−n/650)`, from the source's 650 passes for half the cover. It gives 0.50 at 650, 0.75 at 1,300, 0.88 at 2,000 and 0.999 at 6,500 passes, so it never exceeds 1.
- The count decays by `n·exp(−days/88.6)`, counting only days from 15 April to 31 October inclusive. That season has 200 days, so 650 passes fall to 68.0 in a year and the worn fraction falls from 0.50 to 0.07. This matches the source's 86% recovery.
- The worn fraction is interpolated between cell centres and combined with the surveyed lines by taking the larger value.
- Surveyed lines do not heal, because the real walkers who keep them bare are not all simulated.
- Only passes near the player count, meaning those of the player and of residents and vehicles that are drawn. Residents simulated off-screen add nothing, because the survey already contains the effect of ordinary daily traffic.

## States and edge cases

- **Loading.** A tile's lines come with the tile. Until the mask pages for a place are ready, the shader uses the next coarser level, and below that the tile's built ground, which contains the lines with Bcore of at least 0.5 as hard-edged soil. Those lines are therefore never missing. When a page becomes ready, fade it in over 0.3 s (chosen), so the soft edge does not appear suddenly.
- **Missing or damaged data.** If the line file for a tile fails to load or fails validation, that tile draws its built ground alone. The game logs one warning, retries once after 10 s of update time and then stays on the built ground until the tile reloads. Load line files after setup and catch their errors inside the item. An error that escapes from any feature's `setup` in `src/things/feature-modules/index.ts` stops every feature and the game's startup. One that escapes from `update` releases this item and every feature that requires it.
- **Startup order.** List in `requires` only features that exist: `ground-surfaces`, `material-library`, `ambient-light-and-occlusion`, `surface-weather-layer`, `weather-system`, `environment-state`, `game-clock` and `world-streaming`. A missing or circular requirement also stops the game's startup.
- **Late results.** Each page request carries the tile generation, the data revision and the wear revision. A page that finishes after any of these changed is discarded and queued again.
- **Stop and restart.** Teardown releases the array texture, the page queue, the grass reader, the weather subscription, the ice contribution and the sites added by other items. The game cannot restart one feature alone: `walk.things.stop()` and `walk.things.restart()` act on the whole host. After a restart the picture and the counts are the same, and each owner of a site adds it again in its own setup.
- **Reload.** The item saves through the feature storage in `src/things/feature-modules/storage.ts`, under the key `waterloo.thing.1.worn-grass-and-desire-lines`, as plain JSON with a version. It holds sparse wear cells with n of at least 20, one common decay date, the cleared areas, and `{M, F, L, I, N, at}` for each tile. At save time every count is first decayed to the common date. A cell is then 6 bytes: a 32-bit cell index and a 16-bit count in eighths of a pass, which stops at 8,191.875 passes. The save keeps at most 8,000 cells and drops the lowest counts first, so the cells take at most 48,000 bytes, or 64,000 characters in base64. Cells below 20 passes have an invisible worn fraction below 0.022.
- **Damaged or newer save.** The storage never overwrites a record it cannot accept. The item then starts with no wear cells and rebuilt weather, and that session's progress is not saved.
- **First visit or a long absence.** The five weather numbers are rebuilt by running the last 240 hours of weather, starting from M = 6 mm and zero for the rest. When a save exists and is less than 240 hours old, the run starts from the saved numbers. The rebuild takes at most 240 steps for each tile. A rebuild always uses the natural weather, from `totals(from, through)` and `at(t)`. It must not use `effectiveTotals`, which applies the weather selected now to the whole interval.
- **Time skips.** Compare the hour of `environment-state`'s `current().instant` with the last stepped hour in every update. Do not rely on clock events alone, because `pin()` in `game-clock` moves the displayed time without one. Sleeping or a jump forward runs the skipped hours, up to 240, and applies the wear decay for the skipped days. A clock moved backward rebuilds from the 240 hours before the new time and leaves the wear counts unchanged.
- **Forced weather.** Hours that pass during play or in a skip use `effectiveTotals(from, through, snapshot)` and `effectiveAt(t, snapshot)` with the snapshot from `snapshotOverrides()`, so weather that the player or a test selects counts. A save less than 240 hours old keeps that result after a reload. An older one is rebuilt from natural weather.
- **Seasons.** Lines have the same shape all year. Grass around them follows the lawn's own colour and dormancy.
- **Snow.** Under deep snow, B still exists but is not visible. When the snow melts, its water goes into the line, so spring lines are muddy.
- **Interrupted walking.** A pass is added in 0.5 m steps as the walker moves, so stopping half way wears only the part that was walked. Jumping over a cell adds nothing. Standing still adds nothing.
- **Teleports.** A move of more than 3 m in one update adds no wear.
- **Indoors and other levels.** Only an actor whose support is ground-level lawn adds wear. People on bridges, floors above ground and in basements do not.
- **Repairs.** If another item lays new sod or repaves over a line, its owner calls `clear(area)`. The surveyed line is then hidden inside that area, and the save records the area.
- **Destruction.** Craters and dug ground belong to their own items, and their cover wins over the worn line inside their area.
- **Reduced motion.** Nothing here moves, so nothing changes.

## Interfaces

### What this item provides

The service is `worn-grass-and-desire-lines`, in `src/things/worn-grass-and-desire-lines/thing.ts`.

- `at(x, z)` returns `{bare, kind, owner, source, revision}`. `kind` is `soil`, `scuff` or `none`. `bare` is the final B.
- `soil(x, z)` returns `{moisture, state, softness, water, ice, frost}`. `moisture` is M/12, `state` is `dry`, `damp`, `mud` or `sloppy`, and `water` and `ice` are L and I in mm. `softness` is the mud weight `w` while F is below 0.5, and 0 otherwise.
- `region(rect)` returns the lines, patches and worn cells that cross a rectangle, for tools and other items.
- `routes()` returns each surveyed line as a walkable polyline with its width, its end points and the paths it joins, so pedestrian routing can send people along it.
- `puddles(rect)` returns stable puddle rows with an ID, an outline, a depth in mm and the owner.
- `addSite({id, kind, x, z, yaw, support, source})` and `removeSite(id)` add a swing seat or a stop. Adding the same ID twice replaces it.
- `clear(area)` hides wear where the ground was replaced.
- `changed(listener)` fires after a commit with the changed rectangle and the reason, which is `data`, `wear`, `weather` or `site`. Weather changes fire only when a tile's state name changes or when puddles or ice appear or disappear.
- `ready(rect)` resolves when the pages for a rectangle are drawn.

`mud-and-dust` depends on this item. It should use `soil`, `region` and `changed` to decide where dirt sticks to shoes, clothes and vehicles. `wading-and-mud` should use `softness` and `state` for slipping and sinking. Neither has a spec yet. The specs of `ice-and-black-ice`, `snow-cover-accumulation` and `backyard-features` do not mention this item, so `puddles`, `routes` and `addSite` are offers that their builders must adopt. Nothing here waits for them.

`addSite` throws an error for a kind other than `swing` or `stop`. A listener of `changed` that throws is logged and does not stop the others. All changes in one update are sent as one call.

### What this item uses

| Item | What is used | If it is not built yet |
|---|---|---|
| `ground-surfaces` | The cover map, `groundAt`, `groundReady`, `groundChanged` and the grit join | Built. Its `stageGround` accepts only curb changes, so static lines go through the build step `tools/things/ground-surfaces/corrections.mjs`, as `languages-worn` does now |
| `lawn-grass-system` | `stageTurf(owner, revision, patches)` for bare coverage, and the `grassPass` event for wear | Not built. The item thins clumps through the reader in `src/grass.ts` described above. It samples the positions of the player, of the drawn residents in `walk.crowd.selected` and of the drawn vehicles in `walk.traffic.visible`, every 0.5 m moved on lawn. Bodies made by activities are in neither list and add no wear |
| `surface-weather-layer` | `sample(hit)` for `wetness` and `snowDepthM`, and `contribute(owner, 'ice', reader)` so that its samples report this item's ice | Built. Each channel takes one contributor, and the reader runs only when a point is sampled. If `ice` is already taken, this item does not register |
| `weather-system` | `totals` and `at` for rebuilt hours, and `effectiveTotals`, `effectiveAt` and `snapshotOverrides` for hours that pass in play | Built |
| `environment-state` | `current().instant` for the displayed time | Built |
| `ground-material-behaviour` | `refine(owner, priority, reader)` to report `dirt` where B is at least 0.5, and `mud` where the state is mud or sloppy | Not built. `floorType` in `src/sound.ts` gives the grass step for both lawn and soil, so a bare line keeps the grass sound until then |
| `ice-and-black-ice` | It decides every ice amount and slip once it exists. It can read `puddles()` | This item contributes the `ice` channel for its own areas, and unregisters when that service exists |
| `snow-cover-accumulation` | It owns packed walking routes in snow once it exists. Its `trampledLawn` row already covers mapped `grass`, `ground` and `dirt` paths. It can read `routes()` for the unmapped lines | This item uses the 0.4 depth factor, and drops it when that service exists |
| `playground-equipment`, `backyard-features` | They call `addSite('swing')` for each seat | The ten existing seats are read from `src/park-play.ts` |
| `bus-stop-signs` | `nearby(bounds)`, `marker` and `waitSlots` | The `bus` props in the map are used |
| `residential-lawns`, `campus-and-park-turf` | Their own bare fraction | The larger value applies |

When `grassPass` arrives, position sampling stops, so no pass is counted twice. Passes are identified by pass ID and segment.

### Existing code to move or keep

- **`tools/surfaces.mjs`.** The `surface(k, s)` function has no case for a `foot` row tagged `grass`, so it returns the asphalt colour. Add a `grass` case that returns the lawn colour. In the current `cover.bin`, 2,215 of 2,274 samples along the 21 rows are asphalt, 44 are lawn, 9 are soil and 6 are concrete. The samples are taken at each whole metre from the start of each row. Row 4545, from (11.24, −208) to (20.98, −187.84), is paved in the aerial. Give it an explicit paved override so that it does not become lawn.
- **`src/languages-patio.ts`.** Keep `onWorn`, `groundSurvey.worn` and the shader text in `patioPaving`. `src/grass.ts` line 56, `corrections.mjs` lines 50 and 51 and `tests/racks.test.mjs` all use them. Register the same outline as a surveyed patch with ID `languages-worn`, and let the new mask draw the final edge. The outline is still the owner of position. Where the mask's green channel is set, the mask wins over the shader's older trodden colour, so the two do not draw twice.
- **`src/graphics.ts`, South Campus Hall.** The box from x 108.5 to 124.6 and z 112.4 to 131.6, also limited by `p.y<p.x+9.4`, only selects the soil colour. The visible soil is the `gravel` polygon of `southCourt` in `tools/surfaces.mjs` minus its later `grass` polygon, a band at most about 1.3 m wide along the two eastern sides. Make that band a surveyed patch with ID `south-campus-hall`, at Bcore 1.00, with the same colour, and delete the box from the shader. Keep `southCourt`, because `tools/world/findings/fix-model-campus-table-1/repaint.mjs` also uses it.
- **`src/graphics.ts`, `wornSoil`.** This is used only by the ground test view. Leave it.
- **`src/park-play.ts`.** Delete the three flat soil strips under each of the eight east seats, near lines 204 to 207. The two west seats have none. The scuff replaces the strips and is added at all ten seats. `tests/park.test.mjs` tests only the swing contacts.
- **`src/things/ambient-light-and-occlusion/shader.ts`.** It finds `texture2D(earthTex,` as text. Keep that exact text wherever `earthTex` is sampled.
- **`src/things/surface-weather-layer/shader.ts`.** It replaces the ground colour stage. Insert the soil colour before that stage and pass it the bare fraction, so its darkening factor becomes 1 on bare soil. It and the material library find their places in the ground shader as text. Keep `float outside=street`, `texture2D(roadTex,roadP).rgb`, `vec2 roadP=p*.216;` and everything from `float exposure=max(wetness,snowpack)` to `diffuseColor.rgb=coat` unchanged.
- **`src/grass.ts`.** `lawnAt` is called by the ground probe in `src/things/ground-surfaces/thing.ts`, by `ground.test.mjs` and `map.test.mjs` in that folder, and by 15 files in `tests/`, which a search for `lawnAt` lists. They run with no reader registered, so their results must not change unless the rebuilt cover changed at the tested point.
- **Cover map.** The mapped foot rows are now painted 1.16 to 3.2 m wide, mostly 2.25 m. The aisle and service rows are 5.6 m wide. Inside an area this item owns, the shader replaces old soil or asphalt with `mix(lawn, soil, B)`, so the old wide stroke does not show around the narrower line. Rebuild the cover map, terrain tiles and `land` masks with the existing build so distant views and `groundAt` agree. The new cut uses this item's outline, not the old row width.
- **Routing.** The rows in `campus.streets` stay in the file with their positions, because pedestrian routing reads them. Only the paint changes.

## Coverage

### Current map

This count comes from `public/assets/campus.json` and `public/assets/cover.bin` in the current source.

| Rows | Count | Length |
|---|---|---|
| `foot`, `dirt` | 30 | 1,421 m |
| `foot`, `ground` | 14 | 1,444 m |
| `foot`, `grass` | 21 | 2,263 m |
| `foot`, `unpaved` | 2 | 165 m |
| `aisle`, `dirt` | 1 | 25 m |
| `service`, `unpaved` | 1 | 32 m |
| Total | 69 | 5,350 m |

The survey step gives every row exactly one result, with the evidence and its date:

- **Lawn line.** It crosses mown grass, so this item draws it with the traced shape and a class. A mapped `grass` row with no visible bare strip is drawn as faint, 0.9 m wide (chosen).
- **Woodland or trail.** More than half of its length is under woods or on a park trail. It goes to `unpaved-ground` or `multi-use-trails`, and its paint does not change here, except that a `grass` row still loses its asphalt.
- **Vehicle surface.** The aisle and service rows go to `unpaved-ground`.
- **Not visible.** The place is open, but nothing shows in the aerial. It becomes faint. This applies to row 428, from (−186.18, 190.66) to (−140.08, 263.05).

Rows 3800, 1399 and 4573 are under trees on campus and show no clear line in the aerials. Treat them as woodland unless a dated ground-level photo shows a line.

The map has 67 `bus` props. With the test box above, lawn covers 0% at 7 stops, more than 0% and less than 25% at 21, 25% to less than 50% at 27, and 50% or more at 12. By rule alone that gives 7 paved, 48 pad-edge and 12 pole-in-grass stops. Aerial evidence then overrides the rule. The stop at (−461.28, −768.76), for example, gets nothing.

### Lines that nobody has mapped

`slc-south` and the Graduate House lines have no map row, so mapped rows are not enough. `tools/things/worn-grass-and-desire-lines/survey.mjs` finds more in five steps:

1. List every pair of path points, doors, stops, parking lot exits and crossings 5 to 60 m apart whose straight chord crosses at least 4 m of lawn and is at least 15% shorter than the paved route (chosen: worthwhile shortcuts).
2. Fetch the Region's 2026 image along each chord, 6 m to each side. Compute a soil score: the mean of `(R − G)/(R + G + B)` on the best continuous strip near the chord, minus the mean 2 to 4 m to each side.
3. Set the acceptance score to the lowest score among the lines in the table above that are classed as worn. This calibrates the tool on lines that are known to be bare.
4. Save a crop of every candidate that reaches the score. An agent keeps it only if a continuous strip is visible for at least 70% of its length and is not a shadow, garden bed, sports field, ditch or construction, and traces it to 0.3 m.
5. Give the class by the table in Behaviour and numbers. In the City of Waterloo, compare summer 2025. In Kitchener, compare the Region's Imagery_2025 service.

Results go in `public/assets/things/worn-grass-and-desire-lines/`, one compact file per 256 m tile, and the evidence list goes in `tools/things/worn-grass-and-desire-lines/evidence.json`. Every entry has its ID, points, widths, class, image service, image date, and `traced` or `inferred`. Do not copy the aerial images into the game.

### Kitchener and new tiles

Kitchener uses the same tool and the same Region image service. One line is already visible: it runs behind the houses on the east side of Victoria Park, through about (3536, 2730), (3543, 2715), (3547, 2702) and (3550, 2685), accurate to about 1.5 m. Re-trace it before use. The current map does not reach that place, so its data is compiled now and appears when the tile exists.

The `bus-stop-signs` spec counts 1,535 stops, 521 in Waterloo and 1,014 in Kitchener. The `playground-equipment` wishlist entry counts 83 playgrounds in Waterloo and 340 in Kitchener. Each stop and swing gets a treatment by the rules above. The number of lines outside campus is not known, so the tool reports it.

## Art direction

- **Shape.** Lines bend, flare at both ends and have no parallel ruler edges. Traced points are joined with rounded corners.
- **Material.** Use the existing `earth.webp` soil, already 100 KB, with the colour, roughness and hollow above. No new image textures are shipped.
- **Wear.** The middle is smooth. Loose crumbs and dead grass colour (linear 0.30, 0.25, 0.13, chosen to sit between the soil and dormant lawn) appear where B is between 0.3 and 0.7, at a strength of 0.4.
- **Text.** There is none.
- **Reference.** Render the result beside the existing soil at South Campus Hall and the ground reference views in the `ground-surfaces` spec.

### How the mask is drawn

The bare fraction is stored in one array texture, format RG8, sampled by the ground shader. Red is B. Green says how strongly this item replaces the old cover paint. Each layer is 164 × 164 texels: 160 texels of content and a 2-texel border on each side for clean filtering.

| Level | Page size | Texel | Used to |
|---|---|---|---|
| 0 | 8 m | 5 cm | 52 m |
| 1 | 16 m | 10 cm | 104 m |
| 2 | 32 m | 20 cm | 208 m |
| 3 | 64 m | 40 cm | 520 m |
| Built ground | the tile's ground code and `land` mask | 50 cm | beyond 520 m, and wherever no page is ready |

The ground shader does not sample `cover.bin`. It colours the ground from the ground code of each terrain facet and the tile's `land/*.png` mask, so the built fallback is soil with a hard edge and no B. The build must therefore cut every line and patch with Bcore of at least 0.5 into the ground plan as code 2, to the outline where `d = h`. Those with a lower Bcore stay lawn there, because hard soil would overstate them. `src/things/ground-surfaces/flight.ts` paints the long flight view from the same plan, so the lines appear there too. Terrain tiles load when their nearest point is within 410 m, so the far part of a loaded tile can lie beyond 520 m.

- Neighbouring levels cross-fade over the last 10% of each distance, so no step is visible. Each coarser texel is the area average of the finer mask.
- Layer 0 of the array is the lookup table from place to page. It uses exact texel reads. The other 255 layers are pages.
- Pages exist only where there is worn ground. In the current map, the worst counts within each distance are 58, 49, 40 and 62, a total of 209. The four worst cases are at different places, and the worst single place needs 167. These counts cover all 67 props, the Graduate House lines and the informal foot rows, on a 10 m search grid. They fit in 255.
- If more pages are needed after the full coverage, the farthest pages at the finest unneeded level are dropped first and the next coarser level is used there.
- Make at most one page per frame, in at most 1.5 ms of main-thread time on Ralph (chosen: under a tenth of a 60 Hz frame). No page has been timed, so measure one first and split the work over several frames if it takes longer. Upload only the changed layer. `package.json` pins three.js 0.180.0, but no code in the game uses `addLayerUpdate` yet, so confirm that function in the installed copy first.

### Budgets

| Resource | Budget | Worst case |
|---|---|---|
| Added triangles | 0 | 0 |
| Added draw calls | 0 | 0 |
| Mask texture | 164 × 164 × 2 bytes × 256 layers = 13,770,752 bytes | 13.1 MiB, one copy for the whole game |
| New compressed textures | none | 0 MB. The mask is not compressed because it changes during play |
| Download | 300 KB compressed for both cities, loaded by tile (chosen) | At most 12 KB for one tile (chosen) |
| Frame time | +1.0 ms median and +2.0 ms at the 95th percentile (chosen: half of the `ground-surfaces` allowance) | Measured in check 6 |
| Weather steps | 0.2 ms per game hour for all loaded tiles (chosen) | 141 tiles |

None of these budgets has been measured. Milestone 1 first records the unchanged frame time in the pose of check 6.

The ground shader is at or near the limit of 16 texture samplers. The source shows 14 ground samplers plus at least one shadow map, and a comment in `src/things/ambient-light-and-occlusion/shader.ts` says that all 16 are taken. `materialQA`'s `samplers` value is the device limit, not the number in use. First count the active sampler uniforms of the linked ground program with shadows on, as `tools/things/ambient-light-and-occlusion/check.mjs` lines 201 to 206 do. If the mask would pass the limit, pack `paverTex` and `walkTex`, which are both 1024 × 1024 with the same settings, into one two-layer array built like `substrates()` in the ambient-light shader. Change their sample text in `src/graphics.ts` (near lines 1121, 1130, 1241 and 1256) and `src/commons-paving.ts` line 28 in the same commit. `earthTex` cannot be packed with `wearTex`: it is already in the 512 × 512 `ambientSoil` array, and `wear.webp` is 1536 × 1536.

On a mobile device, level 0 is not used and level 1 starts at the camera. At arm's length its 10 cm texels still resolve the 0.5 m fade.

## Milestones

```json
[
  {"title": "Surveyed campus lines with soft edges at every distance", "goal": "Draw the traced campus lines and patches from tile data through the bare-fraction mask, thin the grass by the same mask, remove asphalt from mapped grass paths, move the South Campus Hall and Languages worn ground into the data, and provide the wornQA controls."},
  {"title": "Worn ground at swings and bus stops", "goal": "Add the site rules for swing seats and bus stops, replace the flat strips under the existing swings with scuffed hollows, and give each of the 67 current stops a recorded treatment."},
  {"title": "Mud, puddles, frost and ice", "goal": "Step soil water, standing water, frost and ice each game hour from the weather, draw the result on bare soil, and save and rebuild it across reloads and time skips."},
  {"title": "Slow wear and recovery from walking", "goal": "Count passes on lawn cells, wear the grass at the sourced rate, let it recover in the growing season, and keep the result in the save within its size limit."},
  {"title": "Both cities surveyed and covered", "goal": "Run the survey tool over all of Waterloo and Kitchener, give all 69 mapped rows a recorded result, trace the unmapped shortcuts, compile every tile and confirm the page, download and frame budgets on the full map."}
]
```

## Acceptance checks

None of these checks has been run. No part of `wornQA` exists today. Milestone 1 delivers `walk.wornQA` beside the existing test controls in `src/main.ts`, and a capture adapter through `registerCapture` with the gate `worn-grass-and-desire-lines/settled`. Its functions arrive with the milestone that needs them.

- Milestone 1: `reset()`, `enable(on)`, `probe(x, z)`, `settled()`, `level(n or null)`, `overlay(mode)`, `stats()`, `fault(name or null)` and `reload()`. `overlay` takes `off`, `mask` or `soil`, where `mask` draws B, puddles and ice as red, green and blue, and `soil` draws the item's unlit linear soil colour. `reload` drops the line files and pages of the loaded tiles and fetches them again.
- Milestone 2: `site(id)` and `sites()`, and `addSite` and `removeSite` passed through from the service.
- Milestone 3: `force({M, L, F, I, N})`, which also holds `film` at 0 until `reset()`, and `run(hours)`, where `hours` is a list of `{T, liquidMm, snowCm}` that replaces the live weather.
- Milestone 4: `passes({from, to, kind, count, muddy})`, which adds straight passes without moving an actor, `cells({x, z, columns, rows, count})`, which writes a block of cells directly without testing for lawn, `counts(rect)`, which returns the stored passes, and `age(from, to)`, which applies decay between two dates.
- Milestone 5: `survey()`, which returns the recorded result of each row and site.

Unless a check says otherwise, use a 1440 × 900 view at scale 1, the game's own 56° field of view, and the capture harness case fields `when: "2026-07-15T13:00:00-04:00"`, `sky: "Clear"` and `seed: 713`. A script that calls `walk` directly opens the page with the harness's `prime` function from `src/things/capture-harness/browser.mjs` and the same three fields. Replacing `Date.now` alone does not set the game's date. Set `walk.crowd.group.visible` and `walk.motors.group.visible` to false, and call `force({M:0, L:0, F:0, I:0, N:0})` once milestone 3 exists.

Run the setup in this order: wait until `document.body` has the class `ready` and `walk.things.ready` is true, call `walk.freeze()`, `await walk.go(x, z, yaw, pitch)`, `await walk.streaming.drain()`, `walk.update(0, true)`, `await wornQA.settled()` and then `walk.render()`. Features do not receive an update of zero seconds, so `settled()` must do the item's waiting work itself, including pages, fades and weather steps.

Yaw and pitch are in radians. Yaw 0 faces north, and a positive pitch looks down. The normal player camera has its default 4.85 m arm. A fixed camera is given by its eye and target as (x, height, z), and is set after `walk.update` and just before `walk.render`. The player stands under its target unless the check says otherwise, because terrain loads around the player. A camera that looks straight down has north at the top of the picture. Colour differences are measured per channel on a 0 to 255 scale.

1. **Milestone 1, player camera.** Go to (331.9, −140.1), yaw 0.4528, pitch 0. A bare soil line runs ahead between lawn and evergreens and reaches the parking lot. At the midpoint of its third segment, (331.195, −142.60), the width is (2.4 + 3.4)/2 = 2.9 m, so the half-width is 1.45 m. `probe(331.20, −142.60)` gives B = 1. `probe(332.20, −142.91)` is 1.05 m from the centre, so e is at most −0.40 + 0.12 = −0.28 and B = 1. `probe(332.97, −143.14)` is 1.85 m out, so e is at least 0.40 − 0.12 = 0.28 and B = 0. Each result is within 0.01.
2. **Milestone 1, wide view.** Put a fixed camera at eye (327, 30, −130), looking at (327, 5.3, −147). The whole `university` line, its flare at the sidewalk and the oval patch at its north end are visible. Compare with the Region's 2026 image of the same place. With `overlay('mask')`, each drawn centre vertex is within 0.3 m of the centre of the bare strip in the image. The oval at (328.0, −151.3) is visible.
3. **Milestone 1, unmapped line.** Go to (−242.5, −130.2), yaw 2.0738, pitch 0. The `slc-south` line crosses the lawn from pavers to pavers. `probe(−246.54, −127.99)` gives B = 1, although the old cover map has lawn there. There is no gap or lawn sliver between the soil and the pavers.
4. **Milestone 1, edge case for asphalt paths.** Read the rebuilt `cover.bin` with a script at each whole metre from the start of each of the 21 `foot` rows tagged `grass`. No sample is asphalt except where the row crosses a mapped road, service road or parking lot, and row 4545 is paved. List each remaining asphalt sample with the road that explains it. The unchanged map gives 2,215 asphalt samples out of 2,274. Then go to (−259.1, 150), yaw −3.02, pitch 0. The St. Jerome's line is a mix of soil and grass, and `probe(−257.01, 167.63)` gives B = 0.70 within 0.01.
5. **Milestone 1, reduced detail.** Use the camera from check 2, then a second one at eye (327, 60, −90) with the same target. At each, render once with normal levels and once with `level(0)` for all pages in view. No more than 0.1% of pixels differ by more than 4 of 255 in any channel. Then move the first eye from z = −130 to z = −90 at height 30, and the second from z = −90 to z = −50 at height 60, in 0.5 m steps. The distance to (331.2, 5.2, −142.6) grows from 28.1 to 58.3 m and from 76.1 to 107.7 m, which crosses the 52 m and 104 m limits. Between neighbouring steps, the mean colour of a 5 × 5 pixel area at the projected point (331.2, 5.2, −142.6) changes by no more than 4 of 255.
6. **Milestone 1, performance.** Use the pose in check 1. After 20 warm draws, time 60 draws, each as `walk.render()` followed by a one-pixel `gl.readPixels` at (720, 450). Do this with `enable(false)` and `enable(true)`, alternating three times, in the same browser session on Ralph. The median of the three median differences is at most 1.0 ms, and the median of the three 95th percentile differences is at most 2.0 ms. `stats()` reports 0 added triangles, 0 added draw calls, 256 layers or fewer and 13,770,752 texture bytes or fewer.
7. **Milestone 1, failure and restart.** Use the pose of check 1. Call `fault('tile')` to make the line file for the `university` tile fail, then `reload()`. The line still shows as hard-edged soil from the built ground, exactly one warning is logged, and the rest of the game keeps running. Call `walk.step(1/60)` 660 times, which is 11 s. There is exactly one retry and no second warning. Call `fault(null)` and `reload()`. Checks 1 and 2 pass again. Then call `walk.things.stop()` and `await walk.things.restart()`, which stop and start every feature, and settle again. `stats()` gives the same page count as before and one texture.
8. **Milestone 1, migrated ground.** Run `tests/racks.test.mjs` without changing its assertions about `onWorn` and `patioPaving`, and it passes. Put a fixed camera 25 m above (116.5, 122), looking straight down, and capture it from the unchanged source and again after the change. Where the gravel band left by `southCourt` is at least 0.5 m wide, the line where B is 0.5 stays within 0.20 m of the old edge between soil and grass: 0.12 m of wander plus 0.08 m for the 5 cm texels. The mean colour where B is 1 differs by at most 4 of 255.
9. **Milestone 2, player camera at a swing.** Go to (937.72, 257.37), yaw −1.146, pitch 0.30. An oval, darker hollow lies in the loose fill below each of the two nearest seats. `probe(940.07, 255.29)` and `probe(940.83, 256.98)` give kind `scuff` and B = 1. No hard-edged strips remain below any of the eight east seats, which are the only seats that have them now. `tests/park.test.mjs` passes.
10. **Milestone 2, bus patch.** Go to (566.0, 119.9), yaw −0.912, pitch 0.15. The worn oval is visible in the grass. `probe(569.99, 116.81)` gives kind `soil` and B = 0.85 within 0.01.
11. **Milestone 2, wide view of stops.** Put a fixed camera 60 m above (563.22, 120.07), looking straight down, and capture it. Then print `sites()`. It lists 67 stops, each with one treatment and its evidence. Before aerial overrides the rules give 7 paved, 48 pad-edge and 12 pole-in-grass. The report lists each override with its reason. No stop has B above 0 on a paved cover code.
12. **Milestone 2, edge case for lawn and loose fill.** Call `wornQA.addSite` for a swing seat at (−18, −10), which is lawn, with yaw 0. `probe(−18, −10)` gives `soil` and B = 1. Call it again with the same ID at (−24, −10). The first place returns to B = 0 and the second gives B = 1. Remove the site, and both give B = 0. The same call at (−242.5, −130.2), which is pavers, is accepted and gives B = 0.
13. **Milestone 3, mud after rain.** Use the pose from check 1. Force M = 1, then run 4 hours of 12 °C with 2 mm of rain each. M is 3, 5, 7 and 9 mm after each hour, and the state is `sloppy`. Capture it. The mean linear colour of the core at (331.2, −142.6) with `overlay('soil')` is 0.45 of the dry value, within 0.02. Continue with dry hours at 12 °C. After 22 hours M is 9 − 3.85 = 5.15 mm and the state is `mud`. After 23 hours M is 4.975 mm and the state is `damp`. After 34 hours it is 3.05 mm, and after 35 hours it is 2.875 mm and `dry`.
14. **Milestone 3, puddles.** Force M = 11 and L = 0, then run 2 hours of 12 °C with 3 mm of rain each. M is 12 and L is 2 mm, then L is limited to 4 mm. Puddles cover 0.35 of the core of the `university` line, within 0.03, measured on the mask. Reset and run the same hours again, and the puddle outlines are identical.
15. **Milestone 3, ice in winter.** Use `when: "2026-01-15T13:00:00-05:00"` and the pose from check 1. Force M = 12, L = 4 and F = 0, then run dry hours at −4 °C. After 6 hours F is 1, I is 2.4 mm and ice covers 0.717 of the core, within 0.03. After 10 hours I is 4 mm, L is 0 and ice covers 0.80. Then run hours at +5 °C. After 5 hours F is 0. After 8 hours I is 0. Measure the cover with `overlay('mask')`, because natural January snow may hide the line. If `ice-and-black-ice` is running, record only I, L and F, because that item decides the drawn cover.
16. **Milestone 3, wide view in both states.** Use the fixed camera from check 2. Capture the state after 4 hours in check 13 and the state after 10 hours in check 15. Use the July date for both, forcing I = 4, L = 0 and F = 1 for the ice, so that no snow covers it. The mud and the ice are visible along the line. Repeat the pixel comparison of check 5 at the first camera in both states, and it meets the same limits.
17. **Milestone 3, edge case for reload and time skips.** Force M = 7.3, L = 1.2, F = 0.4 and I = 0.5, call `await walk.things.flush()`, and reload the page with the same `when`, keeping its storage and without calling `force` again. All four return within 0.01, because no hour has passed. Then select `Rain` as the live weather, delete this item's save and reload. The 240-hour rebuild gives the same five numbers as a reload under `Clear`, because it uses natural weather only. Next, force M = 9 and the other four values to 0, and jump the clock 10 dry hours forward at 12 °C, using `run`. M is 9 − 1.75 = 7.25 mm. The same 10 hours run one at a time give the same number.
18. **Milestone 4, player camera.** Go to (−30, −10.25), yaw −1.5708, pitch 0.20, on the open lawn. Add 650 foot passes from (−28.25, −10.25) to (−8.25, −10.25). `probe(−18.25, −10.25)` gives B = 1 − 2^(−1) = 0.50 within 0.01, and the grass is visibly thinner along a narrow line. Add 1,350 more, for 2,000 in total. B is 1 − 2^(−2000/650) = 0.881 within 0.01, and the line reads as a dirt path.
19. **Milestone 4, recovery and wide view.** Reset and add 650 passes as in check 18, dated 31 October 2025, then call `age` from that date to 31 October 2026. The 200 growing days leave 650·exp(−200/88.6) = 68.0 passes, so B is 0.070 within 0.01. Capture both states from a fixed camera at eye (−18, 25, 5), looking at (−18, 5, −10.25). The first shows a faint line, and the second is not distinguishable from lawn without a test overlay.
20. **Milestone 4, real walking.** Reset. Place the player at (−28.25, −10.25), yaw −1.5708. With the game frozen, hold W and call `walk.step(1/60)` until x in `walk.info()` reaches −8.25, then release W and step until the player stops. `counts` shows 1 pass in each cell along the walked path. Step 600 more times, which is 10 s of standing still, and the counts do not change. Jump on the spot three times, and no other cell changes. Call `walk.go` to (30, 0), which is also lawn, and no cell between the two places changes.
21. **Milestone 4, edge case for the save limit.** Use `cells` to write 20 passes in a block of 100 by 90 cells, which is 9,000 cells, and 100 passes in a separate block of 10 by 10. Call `await walk.things.flush()` and reload with the same `when`, so nothing decays. Exactly 8,000 cells return: all 100 of the higher cells and 7,900 of the others. The base64 text of the cells is 64,000 characters, from 8,000 × 6 × 4/3.
22. **Milestone 5, survey record.** Print `survey()`. All 69 mapped rows have one of the four results, a source and an image date. Every surveyed line in this spec appears. Every accepted line outside the table has a saved crop in the evidence folder outside the shipped assets. The report gives the number of traced and inferred entries for Waterloo and for Kitchener, and the Victoria Park line is included.
23. **Milestone 5, player camera away from campus.** From the survey, sort the accepted lines in the current map that are more than 600 m from the origin by ID and take the first, middle and last. For each, stand 3 m outside one end, facing along the line, at pitch 0. Each line is visible, joins what it should join and matches its crop within 0.3 m. If fewer than three exist, check all of them and report the number.
24. **Milestone 5, wide view and reduced detail in flight.** Stand the player at (30, 0). Place a fixed camera 300 m above (0, 0), looking straight down, and capture normal levels and `level(0)`. The picture covers 2 × 300 × tan 28° = 319 m by 510 m, which lies inside the 410 m of loaded terrain. For the forced render, draw the view as 4 by 4 tiles and join them. One tile is 80 by 128 m, which touches at most 11 by 17 = 187 pages of 8 m, so the pages fit. No more than 0.1% of pixels differ by more than 4 of 255. Repeat with the player at (−246.54, −127.99) and the camera 300 m above (−250, −130).
25. **Milestone 5, edge case for the full budget.** Step through the current map on a 100 m grid at ground level and read `stats()` at each point after `settled()`. Skip and list a point where `walk.info()` reports `blocked` or `wet`. No point uses more than 255 pages. If a point needed more, `stats()` names the dropped pages, and none of them is within 52 m at level 0. Total line data is at most 300 KB compressed for both cities and at most 12 KB for any tile. Repeat check 6 at the point with the most pages, facing north, and the same limits hold.

## Out of scope

Each of these belongs to the item named after it.

- Grass blades, mowing, growth and short-lived footprints in grass: `lawn-grass-system`.
- Gravel, crushed stone, woodland trails and unpaved service roads: `unpaved-ground` and `multi-use-trails`.
- Paved campus paths: `campus-walkways`.
- Goalmouths, diamonds and other sport wear: `campus-and-park-turf`.
- Dog runs, weeds and care of house lawns: `residential-lawns`.
- Salt damage and tire ruts on verges: `boulevards-and-verges`.
- Places where people cross roads away from crossings: `crosswalks`.
- Footprints and tire tracks in mud or snow: `footprints-and-tracks`.
- Dirt on shoes, clothes and vehicles: `mud-and-dust`. Slipping and sinking in mud: `wading-and-mud`.
- Slipping on ice, salting and breaking puddle ice: `ice-and-black-ice`. Snow depth and packed snow routes: `snow-cover-accumulation`.
- Swing frames, seats and safety surfaces: `playground-equipment` and `backyard-features`. Swinging: `playground-play`.
- Bus stop poles, pads and shelters: `bus-stop-signs` and the street furniture items.
