# Meadows, prairie and naturalized fields

## Summary

Tall grass and wildflowers stand wherever Waterloo and Kitchener leave ground unmown: beside Laurel Creek on campus, around stormwater ponds, under power lines, in parks and natural areas, and on the Grand River floodplain. Goldenrod, asters, milkweed, Queen Anne's lace, chicory, bergamot, big bluestem and tall meadow grass each have their own shape, height and flowering dates. A meadow is green in June, blue, white and lavender in July, gold and purple in September, and brown stalks above the snow in January. Stems lean with the shared wind, part around anyone who walks through and rise slowly behind them. They never slow, trip or trap the player. A field reads as the same field from inside it, from the path and from the fast-travel flight.

## References

I read these pages and images in December 2026. I did not visit the sites, run the game or time any video for this spec. All motion timings below are therefore chosen values or come from the named dependency specs.

**Places**

- [OpenStreetMap](https://www.openstreetmap.org/way/812581480), extract dated 24 December 2026. It gives 80 `landuse=meadow`, 555 `natural=grassland` and 132 `natural=scrub` features in the two cities and their edge. Use it for outlines only. The images below show that its tags do not prove what grows there.
- [Creek meadow, summer 2025 city aerial](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer). Layer 43 is summer 2025 and layer 44 is spring 2026. OSM way 812581480 shows rough tall growth with scattered shrubs beside Laurel Creek. The same layer shows a rough ring around the North Campus stormwater pond (relation 11175864). It shows bare and stubbly ground in way 813263015, which OSM calls a meadow. It shows an evenly worked field over the part I viewed of the Grand River Conservation Floodplain (relation 11190997), with a rough green strip along its west edge.
- [Kitchener open data imagery page](https://open-kitchenergis.opendata.arcgis.com/maps/RMW::wms-imagery-connections). It is listed as offering Region of Waterloo imagery up to 2024. I know this from a search listing and did not open the service. The Waterloo archive returned a blank image at Pioneer Tower, so Kitchener stands need this source.
- [Kitchener stormwater facilities](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Storm_Facilities/FeatureServer/0), 169 polygons, edited 9 December 2026, and Kitchener `Parks` from the same service, 541 polygons, edited 24 July 2026.
- [Waterloo stormwater ponds](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Stormwater_Ponds/FeatureServer/0), 83 polygons, edited 22 September 2026, and Waterloo `Parks` from the same service, 310 polygons, edited 6 March 2024.
- [University of Waterloo grounds](https://uwaterloo.ca/sustainability/operations/grounds), undated. The Environmental Reserve is 109 acres of sports fields, forests, meadows and Columbia Lake. Take from it that campus meadows sit beside mown fields.
- [Bee City Kitchener](https://beecitycanada.org/bee-cities/kitchener/), undated. Eight hectares of meadow were restored at Huron Natural Area in 2018, with pollinator meadows at Lakeside Park in 2016 and Gzowski Park in 2017. These are the evidence for the prairie mix.
- [Bee City Waterloo](https://beecitycanada.org/bee-cities/waterloo/), undated. Sunview and Hemlock Parks received a meadow and rain garden seed mix, and about 800 wildflower plugs went in during 2024.
- [Ontario Nature on the Waterloo Region](https://ontarionature.org/creating-habitat-in-the-waterloo-region-blog/), about a 2024 planting on Fischer-Hallman Road. A naturalized roadside is mown every two or three years instead of about four times a year.

**Plants**

- Minnesota Wildflowers, undated, gives heights, flowering months and flower sizes for [goldenrod](https://www.minnesotawildflowers.info/flower/canada-goldenrod) (2–5 ft, July to October), [New England aster](https://www.minnesotawildflowers.info/flower/new-england-aster) (3–7 ft, August to October), [common milkweed](https://www.minnesotawildflowers.info/flower/common-milkweed) (2–5 ft, June to August), [Queen Anne's lace](https://www.minnesotawildflowers.info/flower/queen-annes-lace) (12–40 in, June to September), [wild bergamot](https://www.minnesotawildflowers.info/flower/wild-bergamot) (2–4 ft, June to August), [chicory](https://www.minnesotawildflowers.info/flower/chicory) (1–6 ft, June to October) and [big bluestem](https://www.minnesotawildflowers.info/grass-sedge-rush/big-bluestem) (2–7 ft, July to August).
- [Ontario Native Plants, big bluestem](https://onplants.ca/shop/andropogon-gerardii/), undated. It reaches 7 ft and turns burgundy in fall.
- [Goldenrods in winter](https://owensholes.com/2021/01/31/goldenrods-in-winter/), 31 January 2021. Dead stalks are brown or pewter grey. Many bend under heavy snow while others stay upright, and they are among the tallest things in a winter field.

**Craft**

- [Procedural grass in Ghost of Tsushima](https://gdcvault.com/play/1027033/Advanced-Graphics-Summit-Procedural-Grass), GDC 2021, Eric Wohllaib. I read the session page and did not watch the talk. Take the aim it states: individual blades that together look like a natural field.
- The [lawn grass spec](lawn-grass-system.md) holds the player walking arithmetic, the volume-with-distance precedent and the capture setup reused here. Its author counted its footage. This spec adds no footage counts of its own.

## Player experience

On the campus bike path in September, the mown edge ends and the meadow starts at about knee height. Within a metre it stands above the waist. Gold plumes cluster in one drift and purple asters show between them. Tan grass fills the gaps, and a few big stalks stand over everything. There are no rows, no repeated tufts and no single flat height.

A gust crosses the lawn and then the meadow. The tops lean together a moment later than the near ones, following the shared wind field. When the player steps in, stems in front of the shins tilt away and slide past on both sides. Behind, they rise over about a second and leave a faint parted line. Walking speed, jumping and stamina stay the same. The player's camera never fills with a leaf.

In January the same roots carry bare stalks. Shallow snow leaves flattened flower heads and stiff stems above a white surface, and deep snow leaves only the tallest or none. In June there is not one flower on the listed species, only green growth of different textures.

A good version has clear species shapes at 2 m, coloured drifts at 30 m and a soft uneven canopy at 200 m. A bad version has crossed cards visible at the player's feet, an even confetti of flowers, stems growing through asphalt or water, a visible ring where detail changes, or a meadow placed on a farm field because a map tag said so.

## Behaviour and numbers

### Notation

S(x) is x²(3 − 2x) after clamping x to 0–1. Heights are metres above the drawn ground. Dates are Toronto calendar dates. Between listed dates, values change in a straight line.

### Roots and species

Each stand is divided into world-aligned 0.5 m cells, with one clump in each eligible cell. That is 4 clumps per square metre. A clump has 10 stems, so full ground carries 40 stems per square metre. Both are chosen, because 40 stems hide the soil from standing eye height without exceeding the triangle budget. The only published density I found was a search excerpt of 12–89 goldenrod stems per square metre, whose source I could not open, so it is not used as proof.

The clump root is the cell centre plus a jitter of up to 0.20 m on each axis. Yaw is free over 360°. Draw every random value from the first draw of `random(seed)` in `src/geo.ts`. The seed is the unsigned 32-bit FNV-1a hash of the UTF-8 text `naturalized-meadows/1`, level, signed cell column, signed cell row and purpose, separated by null bytes, as `src/things/material-library/catalog.ts` hashes its IDs. The game has no saved run seed, and the capture harness seed only replaces `Math.random`, so neither may enter this hash. The same cell gives the same plant after any reload, tile order, harness seed or detail change.

There are 8 species with 3 clump models each, 24 models in total. This table gives the share of clumps in percent. The shares are chosen from the habits in the references, with goldenrod leading in old fields and bluestem leading in prairie plantings.

| Community | Goldenrod | Aster | Milkweed | Queen Anne's lace | Chicory | Bergamot | Big bluestem | Meadow grass |
|---|---|---|---|---|---|---|---|---|
| Old field | 34 | 14 | 5 | 8 | 3 | 2 | 0 | 34 |
| Prairie | 10 | 8 | 4 | 2 | 0 | 14 | 38 | 24 |
| Floodplain | 28 | 16 | 6 | 3 | 1 | 2 | 3 | 41 |
| Corridor | 16 | 6 | 8 | 18 | 12 | 2 | 0 | 38 |
| Pond bank | 22 | 16 | 8 | 8 | 4 | 6 | 4 | 32 |

Every row sums to 100. To form drifts, multiply each species share by 0.35 + 1.3n and then divide by the new row sum. Here n is a separate smooth noise for that species, from 0 to 1, with a 6 m wavelength. The multiplier is 0.35, 1 and 1.65 at n = 0, 0.5 and 1. It never reaches zero, so a drift is never pure and the row sum is never zero.

### Height

| Species | Full height Hs (m) | Share of dead stems left standing |
|---|---|---|
| Goldenrod | 1.20 | 0.80 |
| Aster | 1.10 | 0.50 |
| Milkweed | 1.10 | 0.70 |
| Queen Anne's lace | 0.85 | 0.60 |
| Chicory | 0.80 | 0.50 |
| Bergamot | 0.95 | 0.70 |
| Big bluestem | 1.80 | 0.90 |
| Meadow grass | 0.80 | 0.35 |

The heights are chosen near the middle of the sourced ranges. Meadow grass and the standing shares are chosen so that woody stalks outlast soft leaves. Each clump multiplies Hs by 0.85 + 0.30u for a random u from 0 to 1. The tallest possible bluestem is 1.80 × 1.15 = 2.07 m, inside the sourced 2.13 m (7 ft).

Near a stand edge multiply height by 0.55 + 0.45S(e/1.2), where e is metres inside the edge. At 0, 0.6 and 1.2 m this gives 0.55, 0.775 and 1. This is chosen so that the edge does not look like a cut wall. At each hard surface the same taper applies.

Living growth V is 0 on 15 April, 0.25 on 15 May, 0.55 on 15 June, 0.80 on 15 July and 1 from 20 August to 5 November. Dead stalk height K is 1 on 5 November, 0.90 on 15 January, 0.70 on 15 April and 0 on 1 June. Living stems use Hs × V. Dead stems use Hs × K and exist only when the clump's fixed stem rank is below the standing share. From 15 April to 1 June both appear, with new growth hiding the falling old stalks. On 5 November each living stem changes to its dead form at the same height, so nothing jumps. Dates before September move by the `spring` days of the seasonal phenology snapshot and later dates by its `autumn` days. The service limits each to 4 days either way. The V date of 20 August moves with spring, so no two dates can cross.

### Flowers

Register these windows with seasonal phenology under this item's own keys. The built-in goldenrod window ends on 1 September and would leave September without gold. The service moves a whole window by the departure for its peak month. Goldenrod and aster peak in September, so all three of their dates move with `autumn`, including the August starts. The other four move with `spring`. The windows are chosen inside the sourced flowering months, with peaks set so the wishlist's June and September colours hold.

| Species | Start | Peak | End |
|---|---|---|---|
| Milkweed | 18 June | 8 July | 5 August |
| Queen Anne's lace | 25 June | 25 July | 25 September |
| Chicory | 25 June | 25 July | 5 October |
| Bergamot | 1 July | 22 July | 25 August |
| Goldenrod | 5 August | 8 September | 5 October |
| Aster | 25 August | 20 September | 20 October |

A clump is in bloom when its fixed flower rank, from 0 to 1, is below the service's `flower` value. With zero departures at noon the values are as follows.

| Date | Goldenrod | Aster | Milkweed | Queen Anne's lace | Chicory | Bergamot |
|---|---|---|---|---|---|---|
| 15 June | 0 | 0 | 0 | 0 | 0 | 0 |
| 20 July | 0 | 0 | 0.571 | 0.833 | 0.833 | 0.905 |
| 20 August | 0.441 | 0 | 0 | 0.581 | 0.639 | 0.147 |
| 15 September | 0.741 | 0.808 | 0 | 0.161 | 0.278 | 0 |
| 30 September | 0.185 | 0.667 | 0 | 0 | 0.069 | 0 |

As an example, goldenrod on 15 September is 7 days into a 27-day fall, so 1 − 7/27 = 0.741. Big bluestem carries seed heads from 20 July and keeps them through winter. Milkweed carries pods from 10 August. With rank r, flower heads draw at a scale of min(1, (flower − r)/0.05), and at 0 when flower is not above r. This is 0 at the threshold and 1 once flower is 0.05 above it, so heads open and shrink without popping. The 0.05 is chosen. It spans 1.0 day on milkweed's 20-day rise and 3.6 days on chicory's 72-day fall, the shortest and longest cases.

Chicory opens when the sun rises above 5° and closes from 14:00 to 14:30. The reference says it opens in the morning and closes later in the day. The exact times are chosen. A closed head shows a green bud 8 mm wide.

### Colour

These sRGB base colours are chosen from the described flower colours and must be checked beside the reference asset. Goldenrod is #d9b21f. Aster rays are #7b4fa3 with a #e0b13a disk. Milkweed is #b9819a, Queen Anne's lace #f1efe6, chicory #6f8fd6 and bergamot #a986bd. Bluestem seed heads are #7a4a5a. Living stems are #5f7a3a. Dead stalks are #8a6b47 on 5 November and fade to #8c8479 by 15 April. Winter bluestem is #a8673d. Each clump varies lightness by up to 8 percent. Living stems blend toward the dead colour by max(K, S). Here K is not the stalk height above but the `K` share returned by `plant` for that species, which rises from 0 on 10 September to 1 on 5 October in the service's meadow form. S is the drought share returned by `ground`, from 0 to 1. Do not use `plant().dry`: the service allows it only for deciduous plants, so it is always 0 here. Flower colours do not blend. The lawn drawn today does not read phenology, so there is no lawn behaviour to copy.

### Wind

Read the shared field through `reader` in `src/things/wind-field/motion.ts`. With R = min(1, speed/10 m/s), a stem leans downwind by 26° × R, bending progressively from root to tip. Add a fixed resting lean of 0–4° in a random direction and a flutter of 1.5° × R at 1.6 Hz with a random phase. At 0, 5, 10 and 25 m/s the wind lean is 0, 13, 26 and 26°. Dead stalks use 0.6 of these angles because they are stiff. All angles are chosen. With reduced motion on, flutter is zero and lean remains. The game has no motion setting of its own, so read `matchMedia('(prefers-reduced-motion: reduce)')` and listen for its changes. Do not add a private gust. The field already rises in 0.5 s and releases in 1.7 s.

### Parting around bodies

Let q be the horizontal distance in metres from a stem root to the body's vertical axis. The weight is w = 1 − S((q − 0.15)/0.30), which is 1, 0.5 and 0 at 0.15, 0.30 and 0.45 m. The player capsule is 0.29 m in radius, so the reach is chosen to pass just beyond it. The stem leans 62° × w directly away from the axis. When q is under 0.02 m, use the body's heading instead.

The lean rises with S(t/0.12 s) and, after the body leaves, falls with 1 − S(t/1.20 s). Each distinct pass also adds 0.25w to a residual F, which is capped at 0.85 and falls by 0.005 per second. The resting lean after contact is 62° × F. The drawn lean is the larger of the fast lean and the residual lean. One full pass disappears after 0.25/0.005 = 50 s and the cap after 0.85/0.005 = 170 s. These are chosen to be slower than lawn, whose short blades spring back in 0.40 s.

A vehicle uses its swept body outline in place of the axis distance: stems under the outline take 82° and F = 0.85 at once, and stems within 0.30 m of it fall off with 1 − S(distance/0.30). Bicycles use a 0.30 m half-width. Ragdolls and lying bodies use each capsule and the vehicle angle. Combine wind, resting and contact lean by vector addition and limit the total to 85°, so a stem never enters the ground.

The stem is the only body that changes. A person, animal, bicycle, car or ragdoll keeps its speed, grip, stamina, path and collision. Stems have no collider. Bullets, thrown objects and line-of-sight rays pass through. A concealment value is provided below for later use. Perception does not read it today, so residents see through a meadow until perception adds that.

### Snow

Let h be stalk height after K, and d the snow depth in metres at that root. The height showing above the snow is max(0, h(1 − 0.4 min(1, d/0.8)) − d). For January goldenrod, h = 1.20 × 0.90 = 1.08 m. At d = 0, 0.2, 0.4, 0.6 and 0.8 m the result is 1.08, 0.772, 0.464, 0.156 and 0 m. The 0.4 crush is chosen because the winter reference shows many stalks bending under heavy snow. The lawn rule that hides grass at a snow cover of 0.56 does not apply to this item.

Snow is only painted on the ground today. The surface is never raised, and it is fully white from 0.05 m of depth. So draw each stem on the existing ground at its showing height, with the hidden part removed from the bottom and flower or seed heads kept on top. If snow-cover-accumulation later raises the drawn surface by some height, lift the shown stem by that height too. Never subtract the depth twice.

### Clearances and the camera

Roots stay 0.25 m from curbs, walks, roads, walls and rails and 0.5 m from tree trunks. No root stands in water, on a structure or inside a building. A resting stem may overhang a hard surface by at most 0.15 m. Turn or shorten a clump that would exceed that. These are chosen from the width of a clump base.

For the player's own camera only, shrink stems within 0.6 m of the eye to nothing, with a 0.3 m fade outside that. Also lower any stem within 0.35 m of the line from the eye to the player's chest, up to 2.5 m from the eye, until it is below that line. Shadows keep the full stem. Independent recording cameras turn this rule off.

## States and edge cases

- **Absent.** The stand's tile is not loaded or its records are not ready. The old ground remains and nothing is drawn.
- **Preparing.** Records, models and textures are being fetched. Lawn exclusion is staged and not applied, so existing turf stays.
- **Ready.** Stems and lawn exclusion commit in the same frame. There is never a bare frame or a frame with both. The lawn normally rebuilds only when the player crosses a 3 m cell or the surface revision changes, so the commit must force that rebuild itself, as described under What it uses.
- **Failed.** A missing model, bad record or lost buffer cancels the staged exclusion, keeps the turf, reports `meadowFailed` once and retries after 8 s, then after a further 8 s. Later retries happen only when the tile is next entered. An error thrown from a feature's `setup` stops every feature and the game's startup. So `setup` must only register the service and start the loads, without waiting for them. Catch every load and record error inside this item. An error thrown from `update` releases this feature and everything that requires it, so catch errors per stand there too.
- **Stopped or restarted.** Stopping releases buffers, subscriptions, timers and exclusions and restores the turf in that same call. The wind field has no way to remove a reader, so keep one reader for each graphics object, make it return an empty binding while stopped, and reuse it on the next start. Today `walk.things.stop()` and `walk.things.restart()` act on every feature together. Each start has a generation number. A result from an older generation is discarded and its memory released. Starting twice is the same as starting once.
- **Reload.** Species, position and flower rank return exactly, because they are computed. Season and snow come from their owners. Contact lean and F are not saved and return as zero. A 170 s mark is not worth space in the save.
- **Time jump.** Growth, flowers and snow are evaluated directly for the new instant. Contact decay runs on the feature frame's `elapsed` seconds, which a calendar jump does not move. When the published instant differs from the expected one by more than 1 s, also age contact by that difference. Any jump over 170 s, forward or back, clears it.
- **Paused.** Wind and contact stop with world time. The host does not call `update` when the frame time is zero.
- **Fast movement.** The host calls `update` once per drawn frame, after all physics steps in it. Contact uses the swept path from the last frame's position to this one, so a car or a fast player cannot skip stems. A teleport creates no sweep.
- **Many bodies.** Keep at most 32,768 contact records, which is 819 m² of full stems. When full, drop the smallest weight, then the oldest. This cap affects only parted stems far from new contact and never player movement.
- **Levels and walls.** Contact applies only when the body's feet are within 1.0 m above or 0.3 m below the root. A bridge, deck or floor between them blocks it. A body behind glass, a fence or a wall bends only stems on its own side.
- **Rain and night.** Rain darkens stems through the shared wetness value. No extra droop is added. Colour at night comes only from scene light.
- **Mown stands.** A record may carry `management: annual-cut` when evidence shows it. Those stands are cut to 0.15 m on 1 November and follow new growth from 15 April. All others are uncut. Players and residents have no cutting action in this item.
- **Bad input.** A non-finite position, unknown community or empty polygon rejects that record alone and names it in the error. An unknown body kind in `contact` is rejected the same way and is never silently ignored.

## Interfaces

### What this item provides

Put item code in `src/things/naturalized-meadows/`, Blender sources in `tools/things/naturalized-meadows/` and exports in `public/assets/things/naturalized-meadows/`. The service is registered under `naturalized-meadows`.

- `at(x,z,level)` returns null or stand key, community, species, height, flower state and shown height above snow.
- `region(rect,level)` returns stand keys, polygons and revision.
- `coverAt(x,z,y)` returns 0–1 visual concealment at that height. It is min(1, 0.7 × max(0, 1 − y/shown height)). It is 0.7 at the ground, 0.35 at half height and 0 at the top, so it never exceeds 0.7. The 0.7 is chosen because gaps always remain. Nothing reads it today.
- `ready(keys,revision)` resolves after the commit frame.
- `contact(batch)` accepts body ID, swept outline, level, time and a kind of `person`, `animal`, `bicycle`, `vehicle` or `ragdoll`.
- `stageStand(owner,revision,patches)` returns `commit` and `cancel`. Another item uses it to add a stand or clear one, for example for a garden or an excavation.
- `subscribe(listener)` delivers `meadowChanged`, `meadowPass` (body, stand, species, speed, dry or green) and `meadowFailed`. Events are sent after the commit. A listener that throws is reported and skipped, and it never undoes or delays the commit.
- `walk.meadowQA`, on localhost only, offers `pinDraws`, `community`, `fixture`, `contact`, `counts`, `roots`, `fullStems`, `fail`, `hold`, `tile`, `enable` and `reset`. `enable(false)` removes every stand and restores the turf without stopping other features, and `enable(true)` puts them back. `pinDraws` fixes the noise and random values. `fixture` builds a detached flat stand of a given community, size, species and lawn border on its own level, away from the city. It can add a glass pane or a deck, and has its own clock. `contact` sends made-up swept bodies to a real or detached stand. `roots` lists the root positions of a stand. `hold` keeps a load waiting until it is released. `tile` adds or removes a made-up test tile. Add the entry to the `walk` object in `src/main.ts`, which is written out by hand.
- `registerCapture('naturalized-meadows', …)` with `prepare`, `ready`, `observe` and `dispose`, and the wait name `naturalized-meadows/ready`. Fixtures do not survive a reload, so `prepare` builds them each time.

These hooks serve the dependents as follows. Hobby foraging reads `at` and the phenology keys. University ecology gardens, Laurel Creek Natural Area, Huron Natural Area vegetation, Grand River valley woodlands, Kitchener woodlots and wetlands, and utility and rail corridor vegetation call `stageStand` with their own polygons and may choose a community. Wildlife population and habitat reads `region`, `coverAt` and `meadowChanged`.

### What it uses

List only features that are already built in `requires`, because a missing ID there stops the whole game at startup. `ctx.get` works only for IDs in that list. Never list `lawn-grass-system` until its folder exists in `src/things`.

- **lawn-grass-system.** Its spec has `stageTurf(owner,revision,patches)`, but the item is not built. Until it is, add an exclusion hook to `src/grass.ts`, found by the game's `Physics` object in the way the existing `beds` map is. The hook holds this item's refusal test and a function that forces a rebuild. The clump loop of `meadow(phys,gfx,mobile)` applies the test immediately after `lawnAt`. This item forces the rebuild when it commits, cancels or stops. Do not change `lawnAt`, because other systems and tests read it as ground type. When lawn is built, remove the hook and use `stageTurf`. In every case the tall stand wins over turf.
- **seasonal-phenology.** Call `register('naturalized-meadows', records)` with the windows above, read through `plant` and `subscribe`, and call the function it returns on stopping. Records become `naturalized-meadows/goldenrod` and so on. Give each its own `name` and an empty `aliases` list. A repeated alias would make plant identification fail for the built-in record. Phenology decides dates and dryness. This item decides which clump shows them.
- **wind-field.** Use `reader` for drawing. Its binding fills this item's flow values from the service's `batch` and returns a receipt with owner, revision, point, wind and count. A pinned wind is uniform, with no gust or shelter.
- **surface-weather-layer.** Use `snowDepthM` from `sample`, or `environment-state` `at` when a sample is absent. `sample` returns null without a ground face or a surface normal. Register this item's materials with the `plant` role in the exported `roles` map. Otherwise they are treated as generic surfaces.
- **Scene.** Add the item's group directly to `ctx.scene`. Meshes under the terrain, building or site groups are indexed as roofs by `src/things/environment-state/geometry.ts`, so stems there would count as shelter from rain.
- **placement-data.** Register family `stands`. Each record holds a polygon and the attributes `community`, `management`, `cover` and `heightScale`, plus evidence and confidence. Release each handle that `query` returns.
- **level-of-detail.** Register each 32 m block with `registerPart`, with full detail as level 0. Draw level 0 until a level is applied, because selection does not run while the arts furniture pools are empty.
- **performance-budget.** Call `registerCost` with this item's cases, peak, resources, batches and its `active`, `control` and `replay` functions. It takes no limits. Those come from the calibrated session.
- **Bodies.** No shared swept feed exists. In `update`, compare each body's position with the last frame's. The player comes from `ctx.player`, residents from `ctx.people.selected`, traffic from the `traffic.visible` list in `src/things/resident-model/bodies.ts`, the driven car from `ctx.city.drive.car` and ragdolls from `ctx.physics.bodies?.falls`. When lawn publishes its feed, use that. Residents drawn at once are limited to 43 on desktop and 26 on phones.
- **Fast travel.** The flight between two places is drawn by the separate scene in `src/aerial.ts`, painted from `campus.json`. Nothing added to the city appears in it. Milestone 3 adds a hook after its `paintPark` call that paints `tall` stands in the far form's colours and adds the 8 m canopy as one mesh. With reduced motion on there is no flight.

### Existing code to keep or change

| Existing code | Decision |
|---|---|
| `meadow` in `src/grass.ts` | Keep it as lawn. Add the exclusion hook and forced rebuild above. Leave `lawnAt` and its tests unchanged. |
| `walk` in `src/main.ts` | Add the `meadowQA` entry beside the other QA entries. |
| `src/aerial.ts` and its test `aerial-park.test.mjs` | Add the flight hook in milestone 3 and extend the test. |
| `draw` in `src/things/capture-harness/browser.mjs` | For a camera far from the player it hides only terrain, buildings, site and lawn. Hide this item's group there too. |
| `flowerGroup` in `src/park-planting.ts`, line 172 | Keep these cultivated beds and their wind reader label `naturalized-meadows`. They belong to vegetation-placement-rules. |
| `tools/things/wind-field/coverage.mjs`, line 164 | It expects a receipt with that label at the garden. Readers are held in a set, so this item adds its own reader with the same name and the garden receipt still exists. Do not remove either. The line passes on either receipt, so it does not prove this item's reader works. Check 3 does. |
| `meadow` in `src/park-promenade.ts` | Keep. It is a planted median ribbon with its own owner. |
| `tools/things/seasonal-phenology/readers.mjs`, line 25 | Keep the mapping to `goldenrod`. `ground.test.mjs` uses it without this feature, so this item's key would not exist there. Test the item's own keys separately. |
| `src/things/level-of-detail/street.ts`, line 138 | Keep. It binds the lawn mesh. |

No saved value, asset or existing export is deleted.

## Coverage

### Candidates

I ran a script on the OSM extract and the game's cover file. Areas were counted on a 4 m grid and each feature was assigned to the city holding most of it.

```text
meadow     Waterloo 35   878,000 m2     Kitchener 14  1,022,688 m2
grassland  Waterloo 123  2,859,360 m2   Kitchener 283 8,174,528 m2
union      Waterloo 3,600,240 m2        Kitchener 9,247,440 m2
in terrain grassland 24 (222,880 m2), meadow 4 (96,752 m2)
```

That is 455 candidates over 12,847,680 m². Twenty-eight of them, covering 319,632 m², lie on terrain that exists today. All Kitchener and Grand River candidates lie outside it. Scrub belongs to woodlots and understory and is not a candidate here.

### Turning a candidate into a stand

An OSM tag is only an outline. For each candidate, compare the newest summer and spring aerials and record one cover class: `tall`, `mown`, `crop`, `bare`, `woody` or `water`. Split a polygon when its parts differ. Plant only `tall`. Store the image date with the record.

Then add rough margins that OSM misses. Check a 15 m band around each of the 252 stormwater polygons (169 + 83), each park with a visibly unmown part, and each overhead power line corridor. Draw the tall part from the aerial.

If no image can be read for a candidate, infer `tall` for a `meadow` or `grassland` outline outside farm land and sports pitches. Give it `confidence: 'inferred'`, evidence labelled `inferred-from-tag`, and a `generated` object holding the rule name, its seed and the fields it filled. The family schema accepts only `observed`, `interpreted` or `inferred` as confidence. Otherwise leave it as ground. This keeps the map filled without calling a guess a survey. Report the number of inferred stands.

These sites already have a result from my viewing. Build them this way.

| Site | Area | Result |
|---|---|---|
| Creek meadow, way 812581480 | 6,884 m² | `tall`, old field |
| Pond ring, relation 11175864 | 17,564 m² | `tall`, pond bank |
| North Campus field, way 813263015 | 67,397 m² | `bare`, no stand |
| Grand River Conservation Floodplain, relation 11190997 | 255,392 m² | Split: viewed west strip `tall`, viewed interior `crop`, remainder unclassified |
| Pioneer Tower Natural Area, way 815436675 | 460,784 m² | Unclassified, needs Region imagery |
| Hydro corridors, relation 11190823 and way 1536993563 | 26,816 and 14,304 m² | Unclassified |

### Choosing a community

Use the first rule that matches. The distances are chosen to follow the visible planting bands.

1. A stand within 40 m of a stormwater pond is pond bank.
2. A stand within 25 m of an overhead transmission line is corridor.
3. A stand recorded as a prairie or pollinator planting is prairie. This includes Huron Natural Area's restored 8 ha, Lakeside, Gzowski, Sunview and Hemlock Parks, inside the planted outline only.
4. A stand within 300 m of the Grand River centreline and no more than 4 m above its water is floodplain.
5. All others are old field.

Stands on terrain not yet in the game stay as records and install when their tile arrives, without new code. Coverage is `surveyed` where an image was classified, `partial` where any part was inferred, and `unsurveyed` where nobody looked.

## Art direction

### Silhouettes

- **Goldenrod:** one leafy stem with a leaning pyramid of arching plumes in the top quarter.
- **Aster:** a branched, bushy top with flowers 25–38 mm wide.
- **Milkweed:** a thick single stem, paired leaves 200 × 75 mm, and in autumn 2–4 pods 125 mm long that split and stand open in winter.
- **Queen Anne's lace:** thin stems and flat white heads 50–125 mm wide, curling into cups when dead.
- **Chicory:** sparse, stiff zigzag branches with few leaves and blue flowers 25–50 mm wide.
- **Bergamot:** square stems with shaggy lavender heads 25–50 mm wide.
- **Big bluestem:** a tall narrow fan of grass with three-part seed heads 50–100 mm long.
- **Meadow grass:** arching blades with thin feathery tops that fill the space below the flowers.

Build all 24 clumps from Blender scripts, using the foliage and dry-stem entries of the material library. Leaves have thickness, a fold and translucency. Give a few leaves holes, brown margins and tears. There is no text in this item.

### Distance recipe

This recipe is part of full detail on every device, as in the lawn spec. It is not a quality reduction.

- **Near:** separate stems, fading out from 14 to 18 m.
- **Middle:** clumps of 12 triangles on 1 m cells, fading in over 14–18 m and out over 56–72 m.
- **Far:** a raised canopy surface with side skirts and height noise, fading in over 56–72 m. It uses 2 m squares to 300 m and 8 m squares beyond, wherever a terrain tile is loaded. Tiles load within 410 m of the player, so the canopy ends there with the ground. Only the fast-travel scene shows stands farther away.

Every fade uses the same stable per-root threshold. A root is drawn in one form only, never two. Each form takes colour, flower share, height and snow from the same cell values.

### Budgets

| Part | Worst case | Triangles |
|---|---|---|
| Near | up to 260 per clump, hard limit on submitted total | 600,000 |
| Middle | 16,607 clumps × 12 | 199,284 |
| Far, within 300 m | 70,686 squares × 2 | 141,372 |
| Far, all other candidates | 200,745 squares × 2 | 401,490 |
| Shadow stand-ins | 4,233 clumps × 24 | 101,592 |
| Total | | 1,443,738 |

The near disk with a cell margin is π × 18.354² / 0.25 = 4,233 clumps, or 1,100,580 triangles if every one were submitted. Culling must keep it below 600,000, which is 2,307 clumps or 54 percent of the disk. A level 16:9 view with a 56° vertical field spans 87°, or 24 percent of the disk. Exceeding the limit is a reported failure and stems are never silently removed. The row for all other candidates is an upper limit, because only loaded tiles draw a far canopy in the city. The flight mesh uses that row's 8 m squares in its own scene.

The total is 36 percent of the whole scene limit of 4,000,000 on phones and 29 percent of 5,000,000 on laptops. It is not known to fit beside the city. University Shops Plaza already uses about 3.3 million triangles on touch and 3.6 million on desktop, and performance-budget also limits each case to 1.2 times its baseline. Before building the models, measure Creek wide and Pond wide without this item. If the total does not fit, reduce this recipe. Never raise the scene limit. These counts are computed and no time or memory has been measured.

Use at most 27 draw calls: 24 clump models, one middle batch, one far batch and one shadow batch. The flight scene adds one separate draw. Use two 2048 × 2048 textures, compressed as BC7 on desktop and ASTC 4×4 on phones, both one byte per pixel. With mips that is 2 × 4 × 4/3 = 10.7 MiB. Each texture has 64 tiles of 256 pixels. The 24 clumps use at most 5 tiles each, so 120 of 128 tiles are used. All private memory, including buffers, stays within 16 MiB.

Render beside the approved provisional reference, `campus-bench.glb`, from the [art reference set](art-reference-set.md), in the same light. Stem edges, leaf thickness and material response must hold up beside the bench at 2 m.

## Milestones

```json
[
  {
    "title": "The creek meadow through the seasons",
    "goal": "Build all eight species, their growth, flowers, winter stalks and wind, and plant the confirmed campus meadow beside Laurel Creek with turf excluded cleanly through the lawn hook, plus the QA and capture tools the checks need."
  },
  {
    "title": "Walking, driving, snow and distance at the pond",
    "goal": "Plant the confirmed North Campus pond ring, make stems part and recover around every body, stand above or under real snow depth, stop at water, and match full stems from every distance within budget."
  },
  {
    "title": "Every meadow in Waterloo and Kitchener",
    "goal": "Classify every candidate from aerials, assign the five communities, install all stands on present terrain, show them in the fast-travel flight, hold the rest ready for their tiles and serve dependents."
  }
]
```

## Acceptance checks

None of these checks has been run. The positions and heights were computed from the ground file and map data, which do not include local grading. A builder with the running game must confirm them.

**What exists now.** The city, player, wind, season, weather, detail and capture services exist. `walk.meadowQA`, the fixtures, the stands, the lawn hook and the wait name `naturalized-meadows/ready` do not. Milestone 1 delivers them, with the pane, deck and contact options of `fixture` following in milestone 2 and the tile control and flight hook in milestone 3.

**Common setup.** Use empty headless Chrome on Ralph with Metal, 960 × 540 at scale 1 and reduced motion on through `page.emulateMedia`. Write each case with the harness's own fields, such as `when: '2026-09-15T12:00:00-04:00'` and `seed: 17`. The harness seed only repeats `Math.random` and must not change any plant. Use the capture harness's prime, settle and draw sequence. Wait for `walk.things.ready`, `body.ready`, fonts, `walk.go`, `environment-state/published`, ground and material readiness, and `naturalized-meadows/ready`. The harness replaces the page's timers and `performance.now`, so run the timing in checks 5, 10 and 12 on a page with its native timers. Pin time with `walk.clockQA.pin(instant,undefined)`. Pin conditions with `walk.environmentQA.replacePins('meadow-check', …)`: clear, wind [5,0] m/s, and `snowDepthM` 0 unless stated. Set `walk.phenologyQA.setDepartures(0,0)` and `setWater(20)`. Noon is 16:00 UTC in summer and 17:00 UTC in January. All dates are in 2026 except 15 January 2027. Positions are metres east (x), up (y) and south (z). Yaw 0 looks north and positive yaw turns west. Pitch is downward, both in radians. Fixed cameras have a 56° vertical field and turn off the camera-clearing rule. Position tolerance is 0.001 m.

**Poses.**

| Name | Position | Aim |
|---|---|---|
| Creek player | feet (−795, 1.105, 31) | normal follow camera, yaw 0 |
| Creek wide | eye (−800, 4.510, 44) | yaw 0.242, pitch 0.08 |
| Creek high | eye (−770, 63.920, 70) | yaw 0.554, pitch 0.71 |
| Pond player | feet (−1009.39, 9.792, −756) | normal follow camera, yaw 0 |
| Pond wide | eye (−1000, 11.520, −735) | yaw 0.061, pitch 0.04 |
| Pond flight | eye (−1007, 164.5, −600) | yaw 0, pitch 0.555 |

1. **Milestone 1, seasons from the player camera.** At Creek player capture noon on 15 June, 20 July, 15 September and 15 January. Expect no flowers in June and unshifted roots in all four. In a detached old-field fixture with 10,000 clumps and patch noise forced to 0.5, expect zero blooming clumps on 15 June. On 15 September expect 10,000 × 0.34 × 0.7407 = 2,518 gold clumps within 130, and 10,000 × 0.14 × 0.8077 = 1,131 purple clumps within 95. The margins are three standard deviations. With u = 0.5 away from an edge, goldenrod height is 1.20 × 0.55 = 0.66 m in June, 1.20 m in September and 1.20 × 0.90 = 1.08 m in January.

2. **Milestone 1, wide view.** At Creek wide and Creek high on 15 September, expect visible drifts, uneven tops and no rows or repeated block. The meadow has 27,518 half-metre cells, of which 22,772 are on grass cover, so expect at most 22,772 clumps. Compare the root list with map data. Require zero roots in water, on the bike path, within 0.25 m of a hard edge or within 0.5 m of any of the 10 trees `campus.json` places in it. Require zero lawn clumps inside the committed stand.

3. **Milestone 1, wind.** In a detached stand, force wind to [0,0], [5,0], [10,0] and [25,0] m/s at 0, 2, 4 and 6 s, with resting lean and random draws at zero and the shared pulse off. Expect living stems to lean 0, 13, 26 and 26° east with fixed roots. Expect dead stalks to lean 0, 7.8, 15.6 and 15.6°. Turn reduced motion off with `page.emulateMedia` for a second take and require flutter within 1.5° of those values. Then, at Creek wide with wind [5,0], require a receipt from this item's own reader whose point lies in the creek stand and whose wind matches `walk.windQA.sample` there.

4. **Milestone 1, failure and late results, the edge case.** Hold back one clump model at Creek player with `walk.meadowQA.hold`. Require the old turf and no stems. Fail the load with `fail` and require one `meadowFailed`, unchanged turf, every other feature still running, and retries at 8 and 16 s. In the harness these fire at ticks 480 and 960 of `__take.advance`. Hold the second load, call `walk.things.stop()` and then `walk.things.restart()`, which act on every feature, and release the old result. Require one live generation, one set of stems no buffer or listener from the old one, and still one wind reader for the graphics object. Pin 15 September at 13:59, 14:15 and 14:30 Toronto. In-bloom chicory must be open, half closed and closed.

5. **Milestone 1, cost and detail.** At Creek wide on 15 September, use the same warm page with the item on and off through `walk.meadowQA.enable`. Draw 5 warm frames, then time 30 draws each, ending each draw with a one-pixel `gl.readPixels` at (480,270). Report sorted samples 15 and 29. The item may add at most 3 ms to the first and 5 ms to the second, chosen to leave the 20 ms laptop limit mostly for the city. Neither has been measured. Record the draws and triangles without the item first, and require the scene with it to stay inside the performance-budget limits. Require at most 27 added draws. Compare automatic detail with level 0, forced by `courtDetail.full = true` on a `?qa` page, and require every channel within 1 of 255 and identical coverage.

6. **Milestone 2, walking.** On 15 September put the player at (−795, 0.985, 26), yaw 0. Record from a fixed camera at (−790, 2.5, 20) aimed at (−795, 0.8, 20). Hold W from 0 to 5 s, release and record to 5.5 s. Using the lawn spec's walking arithmetic, travel is 1.777075 + 4 × 1.93 = 9.497075 m at release and 9.596444 m after coasting. Expect z = 16.502925 and then 16.403556, with x unchanged. Take the same walk with `enable(false)` and require the same positions and stamina, within the position tolerance. If the computed figures above differ from the take with the item off, that take is right. The edge is at z = 23.57, crossed at 1 + (2.43 − 1.777075)/1.93 = 1.338 s. Require stems to part ahead of the shins, close behind and leave a faint line. In the normal follow camera, require the player's upper body to stay visible throughout.

7. **Milestone 2, contact arithmetic.** In a detached windless stand, place stems at q = 0.15, 0.30 and 0.45 m with zero resting lean. Begin contact at 0 s and hold it to 1 s. At 0.06 s expect 31, 15.5 and 0°. At 0.12 s expect 62, 31 and 0°. Release at 1 s. At 1.6 s, for q = 0.30, the fast lean is 15.5°, the residual is 62 × (0.125 − 0.003) = 7.564°, and the drawn lean is 15.5°. At 2.2 s expect 62 × (0.125 − 0.006) = 7.378°. Expect zero at 1 + 25 = 26 s for q = 0.30 and 1 + 50 = 51 s for q = 0.15. Then sweep a car outline across in one step and require 82° for every stem beneath it, no skipped stem and no change to the car's speed. Repeat with the fixture's pane between body and stems, and with the body on its deck 3 m above. Both must give zero contact. Finally add wind at 26° in the same direction as an 82° contact and require exactly 85°.

8. **Milestone 2, snow and water, the edge case.** At Pond player on 15 January pin `snowDepthM` to 0, 0.2, 0.4, 0.6 and 0.8, waiting for publication each time. A goldenrod with u = 0.5 away from an edge must show 1.08, 0.772, 0.464, 0.156 and 0 m. Require brown stalks through the snow at 0.2 m and no stem floating or poking through at 0.8 m. The bank's crest hides the water from Pond player, so check the shore from the root list, not the picture. Along x = −1009.39 the mapped stand runs from z = −759.25 to about −776.75, and `phys.wet` is true from z = −777 in 1 m samples. On 15 September test every listed root with `phys.wet`. Require none in the water and none south of the stand edge. From Pond wide require no stem standing in water where the pond is visible.

9. **Milestone 2, distance against full stems.** Use `fullStems` on a detached 30 × 30 m old-field stand on 15 September and 15 January. Full stems everywhere are 30 × 30 × 4 × 260 = 936,000 triangles. From an eye 1.65 m high and again 40 m high, at 20, 64, 120, 200 and 320 m from its centre, compare the recipe with full stems. Average both images over 8 × 8 pixel blocks and require every block channel within 3 of 255 and outlines within 1 pixel. Move the camera from 80 to 10 m at 5 m/s and require no block to change by more than 3 of 255 beyond the change in the full-stem take. Also compare automatic detail with forced level 0 at Pond wide, within 1 of 255 per channel. If a block fails, change the recipe and never the limit.

10. **Milestone 2, cost.** Repeat check 5's timing at Pond wide with 60 made-up swept bodies sent through `walk.meadowQA.contact`, because the game draws at most 43 residents, and the contact store at 32,768 records. Use the same 3 ms and 5 ms limits. Require at most 600,000 near triangles, 1,443,738 in total and 16 MiB of private memory.

11. **Milestone 3, communities from the player camera.** Stand at the south edge of a detached 30 × 30 m fixture for each of the five communities on 15 June, 15 September and 15 January, with the normal follow camera facing north. In a 10,000-clump prairie fixture with noise at 0.5, require 3,800 bluestem clumps within 146, three standard deviations. In the corridor fixture require 1,800 Queen Anne's lace within 116. Require prairie to read tall and rust-coloured in winter and the five to be distinguishable in September. Then install the pond bank record at Pond player and require its community to be `pond bank`.

12. **Milestone 3, coverage and the flight.** Rerun the candidate script on the recorded extract and require 455 candidates and 28 on present terrain, or print each change with the newer extract's date. Every candidate must have a city and a cover class, with an image date or `inferred-from-tag`. Every `tall` one must have a community. Print counts by city, class and community. From the fixed Pond flight camera, with the player at Pond player, on 15 September and 15 January, compare automatic detail with level 0 within 1 of 255 per channel. Require no planted tall stand to appear as flat lawn and no added call above 27. Repeat check 5's timing here with the same limits. Then turn reduced motion off, reload and make a real fast trip from Pond player to Creek player. The distance is about 816 m and the flight height is 370 + 0.16 × 816 = 500.6 m. In the flight's own scene require the pond ring and creek meadow to show as rough tall ground in the season's colours, with one added draw. With reduced motion on, require the trip to arrive without a flight.

13. **Milestone 3, places that must stay clear, the edge case.** Query `at(−535,−1323,0)` in the bare North Campus field and require null. Build a detached record for the Grand River floodplain and require stems only in parts classed `tall`. Load a Kitchener record with no terrain and require a waiting record, no draw and no error. Add a test tile for it with `walk.meadowQA.tile` and require one installation without a restart. Remove the tile during loading and require turf and memory to return to their starting values. None of the six vegetation dependents listed above is needed for this check. Call `stageStand` with each one's ID as owner from the test, commit, then cancel a second revision, and require the first revision to remain.

14. **Milestone 3, existing planting.** Run `node tools/things/wind-field/check.mjs OUTDIR garden`, which calls `coverage.mjs`, and `node tools/things/seasonal-phenology/check.mjs OUTDIR`. Give each a new output folder outside the source folder. Require both to pass, including the garden's `naturalized-meadows` wind receipt and the unchanged `goldenrod` mapping. In separate tests, require this item's own wind receipt from check 3, a flower value of 0.741 on 15 September from `naturalized-meadows/goldenrod`, and the built-in `goldenrod` still found by name. Capture the Victorian Gardens beds and the planted median before and after, from the same pose, and require identical images.

## Out of scope

- Mown lawns, sports turf and short verges belong to lawn-grass-system.
- Cattails and marsh plants belong to wetland-vegetation, and stream-edge plants to riparian-creek-vegetation.
- Shrubs, scrub and forest floor belong to woodlots-and-understory. Weeds in cracks belong to weeds-and-volunteer-plants.
- Pond basins, pipes and water belong to stormwater-ponds. The Grand River bank belongs to grand-river-edge.
- Crops and hay belong to farm-fields-at-city-edge. Rough vacant lots belong to vacant-lots-and-fields, which may call `stageStand`.
- Cultivated beds belong to vegetation-placement-rules and the prairie garden beside Environment 1 to uw-ecology-gardens.
- Butterflies, bees and crickets belong to insects-and-small-creatures. Drifting milkweed seed belongs to airborne-seeds-and-petals.
- Snow depth and wetness belong to snow-cover-accumulation and surface-weather-layer. Prints belong to footprints-and-tracks, and permanent paths to worn-grass-and-desire-lines.
- The brushing sound belongs to surface-footstep-foley, which hears `meadowPass`. Burning belongs to fire-ignition-and-spread.
- Picking flowers and pods belongs to hobby-foraging.
