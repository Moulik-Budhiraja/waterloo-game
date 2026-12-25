# Privet, boxwood, yew and other clipped hedges

## Summary

When this item is finished, every hedge in the game that is not cedar is a real hedge: clipped boxwood, yew or privet, burning bush, or a loose hedge that nobody cuts square. Each has its own height, width, taper, leaf and winter look, and is built from separate sprays of leaves on visible twigs. The two hedges on the Arts Quad, the two at South Campus Hall and the four yew beds in Victorian Gardens replace the green shapes that stand there now. Boxwood and yew stay green all winter, and boxwood bronzes a little. The others go bare and show their twigs. A hedge stops a walker, can be trimmed or broken open in 0.60 m pieces through functions that later items call, and remembers both after a reload.

## References

All pages and pictures were read on 24 December 2026 unless another date is given. "Search extract" means that only the search result text was seen, which is weaker evidence.

**Places**

- [City of Waterloo imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 43 (summer 2025) and layer 44 (spring 2026). Four places were viewed as crops in EPSG:26917.
  - Arts Quad, box 537044,4813021 to 537074,4813051, 0.0375 m per pixel. The long hedge is green in summer and bare red-brown twigs in spring, so it is deciduous. The species cannot be read. In the path frame of `src/arts-quad.ts` the brown spring band runs from about u = −5.05 to −3.3, or 1.75 m, and the foliage from about v = −1.7 to 18.9, or 20.6 m. A paler place shows near v = 7.0 to 7.8 in both seasons. Allow 0.2 m of error.
  - South Campus Hall patio, box 537137,4813008 to 537161,4813032, 0.03 m per pixel. An L-shaped line of six or seven rounded clumps with narrow necks, about 1.8 to 2.1 m wide, and a short second hedge beside the door. Both are bare and grey-brown in spring.
  - Victorian Gardens, box 538152,4812815 to 538182,4812845. Four flat-topped blocks, about 2.1 by 4.6 m, still dark green in spring 2026, which fits clipped yew.
  - Parkview Cemetery, box 540836,4814759 to 540916,4814839, 0.1 m per pixel. Parallel clipped rows about 31.5 m long and 0.9 to 1.0 m wide, with dead gaps. Some rows stay green in spring and others are bare.
- [OpenStreetMap](https://www.openstreetmap.org/) through [Overpass](https://overpass-api.de/), data time 24 December 2026 18:05 UTC, box 43.38, −80.60 to 43.53, −80.38. It returned 95 `barrier=hedge` ways, about 2,692 m in all, with no height or species. The box reaches slightly past both cities. The game already credits its ODbL licence.
- The Kitchener imagery server did not answer, so no Kitchener hedge was seen.
- Tatham Centre rack photograph, 21 April 2025, cited in `design/specs/vegetation-placement-rules.md`. It shows too little to place a hedge.

**Size, shape and care**

- [Toronto Master Gardeners, evergreens for hedging](https://www.torontomastergardeners.ca/gardeningguides/evergreens-suitable-for-hedging-a-toronto-master-gardeners-guide/), September 2021. Boxwood 'Green Velvet' 1 by 1 m, 'Green Mountain' 1.5 by 1 m, yew 'Hicksii' 2.5 by 1 m, 'Densiformis' 2 m. Boxwood stays green in winter. Dwarf formal hedges are planted at three a metre.
- [RHS, pruning hedges](https://www.rhs.org.uk/plants/types/hedges/pruning-hedges), undated. Box is cut two or three times in the growing season, yew twice, privet two or three times. The base is wider than the top.
- [Ontario Invasive Plant Council, winged euonymus guide](https://www.ontarioinvasiveplants.ca/wp-content/uploads/2024/11/OIPC_BMP_WingedEuonymus_November18_2024_D4_FINAL_WEB.pdf), November 2024. Burning bush is 1.5 to 4 m tall, with opposite leaves of 2–7 by 1–4 cm, square green young twigs with two to four corky wings, crimson autumn colour in sun and pale pink in shade, and red to purple fruit about 1 cm wide.
- [University of Illinois Extension, common privet](https://web.extension.illinois.edu/hortanswers/PlantDetail.cfm?PlantID=416&PlantTypeID=8), undated. Unclipped height is 12 to 15 ft, flowers are creamy white in late spring, and the autumn colour is listed as green.
- [NC State Extension, common privet](https://plants.ces.ncsu.edu/plants/ligustrum-vulgare/), search extract. Leaves are 2.5–6 by 0.5–1.5 cm.
- [Oregon State, common box](https://landscapeplants.oregonstate.edu/plants/buxus-sempervirens), search extract. Leaves are 12–25 mm long and about half as wide.
- [Ohio State, hybrid yew](https://hvp.osu.edu/pocketgardener/source/description/ta_media.html), search extract. Needles are about 1 in (25 mm) long.
- [University of Maryland Extension, boxwood problems](https://extension.umd.edu/resource/boxwood-identify-and-manage-common-problems), search extract. Winter burn bronzes the outer 2 to 6 in, foliage under the snow stays green, and spring growth covers it.
- [Invasive Species Centre, box tree moth](https://www.invasivespeciescentre.ca/invasive-species/meet-the-species/invasive-insects/box-tree-moth/), undated. It gives no status for Waterloo Region, so this item draws no moth damage.

**Rules on height**

- [City of Kitchener fence by-law, Chapter 630](https://img1.wsimg.com/blobby/go/5bc93c84-2ba4-43f8-b756-75e93dad5b00/downloads/City%20of%20Kitchener%20-%20Fence%20Bylaw.pdf?ver=1619470215583), December 2019. Section 630.1.8 excludes self-supported hedges from its height limits. Never clamp a Kitchener hedge to 0.91 m.
- [City of Waterloo fence by-law 2013-017, summary page](https://govanswers.org/ca/on/waterloo/fences/), 4 March 2013. It limits front fences to 0.9 m and has no hedge rule.

## Player experience

On the Pride path, the player has a waist-high green wall on the bike rack side. Its sides lean in slightly, its top is level, and it is made of small leafy shoots. A week after a cut the faces are crisp. A month later soft new shoots stand out.

In October the same hedge turns yellow. In January it is a fence of thin red-brown twigs, and the benches show through it. The yew blocks in Victorian Gardens stay dark green with snow on top. A boxwood hedge in January is bronze above and greener near the ground.

At South Campus Hall the hedge swells and narrows about every 1.8 m, and its top rises and falls with it.

Pushing into a hedge stops the player, and the nearest shoots bend and return. A car that hits a hedge hard opens a gap with broken stems and scattered shoots, and loses a little speed.

A good version reads as a clipped plant at every distance and in every month. A bad version is a green box, stretches its leaves, repeats a clump visibly, floats above the ground, looks solid when bare, turns an evergreen brown all over, or changes shape with distance.

## Behaviour and numbers

### Kinds

There are six drawn kinds. A run is one hedge from its first end to its last. All lengths are in metres.

Each line gives the default height, the default base width, the shape and the winter look. The allowed range is in brackets.

- `boxwood`: 0.55 (0.30–1.50), 0.50 (0.35–1.00), clipped, corner radius 0.04, green, part bronze
- `yew`: 1.12 (0.60–2.50), 0.90 (0.50–2.20), clipped, corner radius 0.05, dark green
- `privet`: 1.50 (0.90–2.40), 0.80 (0.50–1.40), clipped, corner radius 0.05, bare, grey-brown
- `burning-bush`: 1.40 (0.90–3.00), 1.10 (0.70–2.00), clipped soft, corner radius 0.18, bare, winged twigs
- `deciduous`: 1.00 (0.50–2.40), 1.00 (0.50–2.20), clipped, corner radius 0.06, bare, red-brown
- `loose`: 1.30 (0.80–3.00), 1.80 (1.00–2.60), clumps, never cut, bare, grey-brown

The upper limits for boxwood, yew and burning bush follow the references. The low boxwood default is chosen because the item asks for low edging. The yew default is the middle of the 1.061 to 1.177 m that the game already uses. The other defaults are chosen to match hedges a person can cut from the ground. A record's own measured size replaces the default. A nonfinite value, or one outside the allowed range, is refused with a `RangeError` naming the run.

`deciduous` is a clipped hedge that pictures show bare in winter but whose species is unrecorded. It carries `inferred: true`. Never show its species as fact.

### Section of a clipped hedge

The two sides together lean in by 0.16 m per metre of height (chosen to match the common advice of about 2 in per foot from a search extract). With w the base width and h the height, the top width is

`top = max(0.6 × w, w − 0.16 × h)`

At the default boxwood size this is 0.50 − 0.088 = 0.412 m. At the narrowest and tallest privet, w = 0.50 and h = 2.40, the limit gives 0.30 m, so the top never closes to a point. At the widest yew it is 2.20 − 0.40 = 1.80 m.

The base follows the finished ground under each station. The top is level along each 2.4 m of run and moves between levels over 0.6 m, because a cutter follows a line. The height at any point stays within 0.05 m of the record. Clipped faces wander by up to 0.015 m over a wavelength of 1.1 m (chosen).

### Section of a loose hedge

Clumps stand 1.8 m apart, which is three stations, with clump centres at stations 1, 4, 7 and so on, counting from 0. Let s be the distance to the nearest clump centre along the run, limited to 0.9 m, and c = cos²(π × s / 1.8).

- Width = w × (0.62 + 0.38 × c). It is w at a clump and 0.62 w at a neck. For w = 1.80 that is 1.80 and 1.116 m.
- Height = h × (0.80 + 0.20 × c). For h = 1.10 that is 1.10 and 0.88 m.
- The section is half an ellipse above 0.25 of the height and vertical below it.
- Each clump varies by a hash of its key, up to 8% in width and 6% in height, always downward.

The 22 stations of the longer South Campus Hall line give seven clumps, which agrees with the six or seven in the picture.

### Stations

Stations are the pieces that hold growth, collision, damage and trimming. They follow the 0.60 m formal proxy in `vegetation-placement-rules`. For a run of length L:

- The count is n = max(0, ceil(L / 0.60 − 0.5)).
- Station i starts at 0.60 × i. It ends at 0.60 × (i + 1), except the last, which ends at L.
- The last station is therefore longer than 0.30 m and at most 0.90 m. A run of 0.30 m or less has no stations and draws nothing.
- A gate or gap removes the stations whose planted circle it touches, as the placement spec says. It never renumbers the others.

A corner inside a station bends the hedge at that point. Station keys are `<run id>/<i>` and never depend on load order.

### Growth: sprays

A spray is one shoot, 0.16 m long, with two twig triangles and four leaf cards of two triangles, 10 in all. Leaf cards show several leaves at true size: box 12–25 mm, yew needles 25 mm, privet 25–60 mm, burning bush 20–70 mm and 30–50 mm for the two unknown kinds (chosen from common hedge shrubs). Never scale a spray by the size of the hedge. Vary its size only from 0.90 to 1.10.

Place sprays on the outer surface at 96 per square metre (chosen, because 0.16 × 0.16 × 96 gives 2.46 layers of cards, and at 55% leaf cover per card that is 1.35 layers of leaf). For a clipped station the count is

`N = round(96 × (length × (2 × side + top) + end))`

where side = √(h² + ((w − top) / 2)²), and end = h × (w + top) / 2 for the first and last station and 0 for the others. Count a loose station the same way from its own outline, measured with 24 strips.

Each line gives length×width×height, stations and sprays.

- `quad-long`: 19.400×1.40×1.00, 32, 6,300
- `quad-north`: 3.708×2.00×1.00, 6, 1,740
- `vg-1`: 4.556×1.858×1.12, 8, 2,096
- `vg-2`: 4.488×1.839×1.12, 7, 2,059
- `vg-3`: 4.669×1.656×1.12, 8, 2,003
- `vg-4`: 4.624×1.795×1.12, 8, 2,085
- Test boxwood: 6.000×0.50×0.55, 10, 918
- Test yew: 6.000×0.90×1.12, 10, 1,884
- Test privet: 6.000×0.80×1.50, 10, 2,256
- Test burning bush: 6.000×1.10×1.40, 10, 2,386

Positions come from `random` in `src/geo.ts`, seeded by a hash of the station key. Place them by stratified cells so that no bare hole wider than 0.12 m appears on a healthy clipped face. A spray points along the surface normal, tilted up by 25° on the sides and by a random 0 to 30° in any direction. A dark twig-coloured core sits 0.10 m inside the surface and has 10 triangles a station.

Yew sprays carry flat needles in two rows, and box sprays small opposite leaves close together. Privet leaves are narrow and opposite. Burning bush twigs are square with corky wings 3 mm high (chosen). The `deciduous` leaf is a plain oval that claims no species.

### Colours

All colours are sRGB, chosen by eye against the reference pictures. Each spray varies by up to 6% in brightness.

Each line gives full leaf, new shoots, autumn and twigs.

- boxwood: #4f7033, #86a344, winter bronze #8a6a35, #8b7d5a
- yew: #2f4a28, #6d8c3c, none, #6e4a35
- privet: #47652f, #7f9a48, #8a8f45, #8a8274
- burning-bush: #4c7034, #7fa04a, #b5203a in sun and #d9818c in shade, #6f7a4a with wings #8c7a62
- deciduous: #88a540, #b3c455, #c9b13c, #7a5a48
- loose: #5c7a38, #8ba64c, #b9a448, #84776a

The `deciduous` greens are two of the tones the game already uses for the Quad hedge. "Shade" for burning bush means its lowest 0.35 m.

### The year

Use `seasonal-phenology` for all leaf dates. Read `green`, `coloured` and `cover` from `plant(key, snapshot, condition)`. Boxwood and yew use the built-in evergreen profiles `boxwood` and `yew`.

The other profiles have these B, F, C, P and E dates.

- burning-bush, `burning-bush`: 25 Apr, 4 Jun, 1 Oct, 15 Oct, 20 Nov
- privet, `formal-hedges/clipped-privet`, base `privet`: 25 Apr, 4 Jun, 20 Oct, 10 Nov, 5 Dec
- deciduous and loose, `formal-hedges/clipped-deciduous`, base `privet`: 20 Apr, 25 May, 5 Oct, 20 Oct, 12 Nov

The keys must not be plain `privet` or `deciduous`. `resolveRecords` looks for a base among the item's own records first, so a `privet` record based on `privet` throws, and a throw in `setup` stops the whole map.

The burning bush dates are built in. The later privet dates are chosen because its leaves stay green late, and the dates for unknown kinds inside the range of the built-in shrubs. Retention `h` is 0 for every kind. The `clipped-deciduous` record has empty `flowers` and `release` lists and `nonfruiting: true`, because nobody knows the species. Each new record supplies all five provenance strings, and each says "chosen".

A deciduous spray shows 4 × cover leaf cards on average. Compare `cover` with four fixed random numbers per spray, so leaves come and go one card at a time. A remaining card is coloured when a second fixed random number is below coloured / cover, or green otherwise. When cover is 0, draw no leaf and skip the division. Growing leaves scale from 0.3 to 1 over the G ramp.

Cutting removes most privet buds, so show flower heads on 5% of privet sprays multiplied by the profile's `flower` value (chosen). Burning bush shows red fruit on 6% of sprays (chosen) from 1 October until E. Fallen leaves are offered through an event and not drawn here.

### Cutting

Each clipped station has a fuzz length, which is how far new shoots stand beyond the cut face:

`fuzz = 0.010 + 0.050 × min(1, d / 42)` metres

Here d is the number of whole growing days since the last cut. Growing days are 1 May to 15 September. Fuzz runs from 0.010 m on the day of a cut to 0.060 m. The New shoots colour covers the part of a spray beyond the cut face. Default cuts are at 09:00 on these dates, all chosen inside the RHS counts:

Each line gives the cuts, then d and fuzz in metres on 16 July 2026 and on 16 January 2027.

- boxwood: 15 Jun, 25 Aug; 31, 0.0469; 21, 0.0350
- yew: 5 Jul, 10 Sep; 11, 0.0231; 5, 0.0160
- privet: 5 Jun, 10 Jul, 20 Aug; 6, 0.0171; 26, 0.0410
- burning-bush: 10 Jul; 6, 0.0171; 67, 0.0600
- deciduous: 10 Jun, 20 Aug; 36, 0.0529; 26, 0.0410

These cuts happen on their dates when no landscaper item is present. A loose hedge has no cuts and a fixed fuzz of 0.060 m.

### Winter

**Bronze.** Boxwood sprays mix towards bronze by b. It rises in a straight line from 0 on 1 December to 0.35 on 15 February, stays there until 1 April and falls to 0 on 20 May. All these values are chosen, with a low peak because the named Ontario hybrids bronze little. On 16 January 2027 b = 0.35 × 46 / 76 = 0.2118. Foliage below 0.17 m stays green, where snow usually protects it, and the change is smooth up to 0.23 m.

**Snow.** Read `snowDepthM` from `environment-state.current()`, and call it S. The cap on the top of a hedge depends on leaf cover, which is 1 for evergreens:

`cap = min(S × (0.25 + 0.35 × cover), 0.04 + 0.08 × cover)`

With S = 0.10 m the cap is 0.060 m on yew and 0.025 m on a bare hedge. At S = 0 it is 0, and in very deep snow it stops at 0.12 m and 0.04 m. The values are chosen, because twigs let snow through. A bare hedge's cap is in pieces that cover 40% of the top. Ground snow hides the lowest S metres and does not move the hedge.

### Contact and strength

**Collision.** Each standing station has one barrier made by `physics.outdoor.line`. Let e be half the station length and k the solid half width, which is w / 2 − 0.10 m. For the four yew beds k is w / 2 − 0.0765 m, so the solid width stays as it is today. For a loose station use its narrowest width.

- If k ≥ e, the barrier runs across the hedge. Its radius is e and its ends lie k − e either side of the centre.
- Otherwise it runs along the hedge. Its radius is k and its ends lie e − k either side of the centre.
- The base is 0.30 m below the ground and the top is the hedge height. `camera` is false. That matches the Quad and yew barriers today. The South Campus Hall barriers block the camera today and will stop doing so.

`Physics.move` gives a walker a radius of 0.30 m, which exactly fills a 0.60 m gap. So shorten a standing station's solid part by 0.02 m at each end that faces a broken or absent station, and take e and the centre from what is left. One broken 0.60 m station then leaves a solid gap of 0.64 m.

For the long Quad hedge k = 0.60 m and e = 0.30 m, so the radius is 0.30 m and the ends lie 0.30 m either side. For test boxwood k = 0.15 m, so both are 0.15 m.

**Removing a barrier.** Setting `breached` is not enough. Sight and sun shadow in `perception/scene.ts`, ragdolls and props in `physics-and-ragdoll/world.ts`, `night-light-rendering/field.ts`, `interaction-arbitration/geometry.ts`, `navigation/rooms.ts` and `Walker.grab` all read `outdoor.grid` without testing it. `Bounds` has no remove method. Take the barrier's record out of every grid cell that holds it, as `Driving.unstore` in `src/driving.ts` does, and set `breached` for anyone still holding it. To restore it, put the same record back in the same cells and clear `breached`. Do this for the static old barriers (Quad and yew) and for this item's own. Streamed ones are switched as States describes.

**A person** stops at the barrier and loses nothing else. Sprays within 0.35 m of the body lean away by up to 0.04 m and return in 0.40 s (chosen). Residents do the same. Running never breaks a hedge.

**Breaking.** A station needs `300 × w × h` joules, limited to the range 50 to 800 J (chosen, so that low edging gives way easily and a tall yew costs a car noticeable speed). That is 82.5 J for test boxwood, 360 J for test privet and 420 J for the long Quad hedge. `strike(keys, energyJ, direction)` shares the energy equally among the stations struck. A share that meets what a station has left breaks it. A smaller share is stored as damage and absorbed in full. The function returns the absorbed energy, and the caller slows the vehicle by it.

Example: a 1,500 kg car at 5 m/s has 18,750 J. Three boxwood stations absorb 247.5 J, and the car continues at √(25 − 2 × 247.5 / 1500) = 4.967 m/s. At 1 m/s it has 750 J. Three Quad stations each receive 250 J, less than 420 J, so the car stops and each is 59.5% damaged. A kick gives one station 40 J (chosen), so boxwood breaks on the third kick.

A damaged station leans up to 0.10 m in the direction of the blow and loses up to 40% of its sprays, both in proportion to damage. A broken station shows three to five split stems 0.08 to 0.15 m tall and lays 30% of its sprays on the ground within 0.50 m. It has no barrier. It stays broken until `restore` is called.

### Wind

Pass the sprays through `plants(...)` in `src/things/wind-field/foliage.ts` with the owner `formal-hedges`. Its present shader cannot serve a hedge. It bends by the square of the vertex height inside the model, so a 0.16 m spray moves only millimetres. It inverts part of the instance matrix, which is nearly singular for a sideways spray. It also replaces the depth and distance materials, so shadows would keep leaves on a bare hedge.

Add an optional last argument to `plants`: vertex code that the colour, depth and distance materials use in place of `plantMotion`. This item's code hides absent leaf cards, then moves the vertex. With H the vertex height above the ground, taken from a height stored for each spray, the world displacement is `0.006 × H² × (1 + sin(phase)) × plantWind.xy` metres, times 0.1225 for a clipped hedge and 0.49 for a loose one (chosen, so that a clipped hedge looks stiff). Convert it to model space with the transposed instance rotation and scale matrix divided by scale squared, which is never singular. At 10 m/s a 0.55 m boxwood top moves at most 0.006 × 0.3025 × 2 × 10 × 0.1225 = 0.0044 m, and a 1.30 m loose top 0.006 × 1.69 × 2 × 10 × 0.49 = 0.099 m. Each spray mesh needs its own geometry, because `plants` stores wind on it. Milestone 2 has no wind, so there the item sets its own depth and distance materials with the card code.

## States and edge cases

**Run states.** A run is `pending` (known but not loaded), `ready` (drawn and solid), or `retired` (its record is gone). A station is `standing`, `damaged`, `broken` or `absent` (removed by a gate).

**Publication.** Build the meshes and barriers of a legacy run completely, then switch in one synchronous step: show the new meshes, add the new barriers, hide the old mesh and remove the old barriers. That also removes the climbing ledges of the old yew boxes. Never show both versions or neither.

**Streamed runs.** In normal play the two South Campus Hall hedges are streamed. `src/things/world-streaming/local.ts` publishes them as `streetSpan` pages through `railPage` and `CampusProps.streetSpan`, drawn into shared batches, and disposes of them when the page leaves. A page can arrive before or after this item's setup. Keep a module-level list of adopted spans, each with `show` (the page's `publish`) and `hide` (its `dispose`). A span is hidden while this item's run is ready and shown otherwise. When the page leaves, hide the span if it is shown, forget it, and keep the new run. Never take a streamed barrier out of the grid by hand: `dispose` removes it by `indexOf`, and if it is already gone that deletes the last barrier in the cell instead.

**Failure.** A throw that leaves `setup` stops every feature and the map, so catch every load and build error inside it and still return the instance. Remove everything new for the failed run and leave, or put back, the old version visible and solid. Report once with the run ID and try again on the next restart. Other runs continue. A failed run with no old version stays `pending`. A throw in `update` releases this feature and any that require it, so stop must work from there too.

**Late results.** Every load carries the `signal` from `setup`. A result that arrives after a stop or after a newer revision of the same run is disposed and never published.

**Stop and restart.** On stop, remove meshes, barriers, listeners, textures, phenology records and cost and capture registrations, and restore the old versions. A restart must give the same station keys, spray counts and saved states.

**Saved.** Save only stations that differ from the default: damage in joules, `broken`, and the instant of a cut made through `trim`. Use the feature's own `save()` with `version: 1` and an `accepts` check. An entry for an unknown run is kept unchanged, because its area may not be loaded. Staged test runs are the exception: `clear()` and stop drop their entries. Fuzz, leaves, bronze and snow are computed from the date and weather and are not saved.

**Record changes.** When a record changes size, rebuild only that run and keep damage by station index. A shorter run drops the saved entries beyond its end. When a gate removes a station, its saved entry waits and returns if the gate is removed.

**Time jumps.** A jump computes the final state directly, without playing missed cuts or leaf fall.

**Player inside.** If a barrier appears where a person stands, for example after `restore`, draw the station at once but wait until nobody is within 0.35 m before adding the barrier. A person who falls onto a hedge sinks through, and `adjust` pushes them out sideways. If they are still blocked after 1.0 s, take the barriers that hold them out of the grid until they leave.

**Climbing.** The old yew boxes create climbing ledges. The new barriers create none, because `outdoor.line` adds no ledge, so no hedge can be stood on. Vaulting is decided by `vault-and-hurdle` and the traversal markup. This item only supplies the solid and drawn depth. The long Quad hedge is 1.40 m deep, beyond their 1.20 m limit.

**Trees in the hedge.** Four young trees stand inside the long Quad hedge. Keep sprays 0.15 m from each trunk. The trees keep their own barriers.

**Night, rain and frost.** The shared finishes receive no weather in play, because only the material library's own QA calls `setEnvironment`. Read `wetness` (0 to 1) from `environment-state` here and darken leaves by up to 20% (chosen) at full wetness. The game has no frost value, so hedges show none. Hedges emit no light.

**Doors, walls and glass.** A new record that crosses a building outline, a door or a mapped walk is refused and reported. The eight runs under Coverage are exempt: they keep today's places, and some mapped garden and Quad walks touch them.

**Residents' sight.** `perception/scene.ts` treats each barrier as a wall that passes no sight, even when the hedge is bare. This item does not change that, and nothing calls `opacity` yet. Residents see through a gap only because its barrier has left the grid.

## Interfaces

Put TypeScript in `src/things/formal-hedges/`, Blender scripts and build tools in `tools/things/formal-hedges/`, and exports in `public/assets/things/formal-hedges/`. `thing.ts` there is found automatically. Its `requires` list is `feature-modules`, `game-clock`, `seasonal-phenology`, `environment-state`, `wind-field`, `asset-pipeline`, `performance-budget` and `capture-harness`. All of these are built. A missing required feature stops the whole map, so do not add `vegetation-placement-rules` until it is merged.

### Uses

- `vegetation-placement-rules` (specified, not built). Its `PlantingService` supplies runs, gaps, stations and lot IDs through `query(rect, signal)`, and `plantingChanged` reports edits. Until it exists, use a local adapter with the same row fields that holds the eight runs under Coverage. When it arrives, bind the same run IDs to its rows and remove the adapter. It decides where a hedge stands, and this item how it looks and behaves.
- `seasonal-phenology`. Call `register('formal-hedges', records)`, then `subscribe('formal-hedges', fn)`. The listener is not called at first, so apply `current()` once. Its errors are swallowed there, so catch and report them here.
- `environment-state`. Read `current().snowDepthM` and `wetness`, and call `subscribe('formal-hedges', fn)`.
- `asset-pipeline`. Load the spray models with `readAsset` and `loadLevel`. It does not load this item's atlas.
- `performance-budget`. Call `registerCost('formal-hedges', descriptor)` and run its cleanup on stop. `limits()` throws outside a calibrated session, so never call it in play.
- `capture-harness`. Import `registerCapture` from `src/things/capture-harness/thing.ts` and register `formal-hedges` with `prepare` and `ready` in milestone 1. Without it a wait on `formal-hedges/ready` throws.
- `material-library` and `level-of-detail` are not used. `plants` accepts only a `MeshLambertMaterial`, which library finishes cannot drive. `registerPart` chooses by projected pixels and proofs, and only while furniture is drawn. This item picks its own level by distance.

### Offers

The service is available as `ctx.get('formal-hedges')`.

- `query(rect)` returns runs with `id`, `kind`, `inferred`, `reason`, `lots`, `height`, `width`, `solidWidth` and the centre line.
- `station(key)` returns centre, direction, length, height, width, state, damage, fuzz, leaf cover and bronze.
- `trim(keys, instant)` sets the last cut. It ignores loose hedges and broken stations and returns the keys it changed.
- `strike(keys, energyJ, direction)` applies the rule above and returns `{absorbedJ, damaged, broken}`. Zero, negative or nonfinite energy throws a `RangeError`.
- `restore(keys)` makes stations new and clears their damage.
- `opacity(a, b)` returns how much of a sight line the hedges block. Each run crossed blocks 0.35 + 0.60 × cover, and two runs combine as 1 − (1 − p)(1 − q).
- `wrap(keys, on)` hides sprays and shows only the outline size to the caller, for burlap. Collision stays.
- Events: `hedgesChanged` with run IDs, `hedgeTrimmed` with the keys and the removed volume in cubic metres (surface × the drop in fuzz × 0.2), `hedgeDamaged` with keys, state, direction and energy, `hedgeTouched` with the key and speed, at most twice a second for each body, and `hedgeLeavesFell` with the run and the change in `cover`.

### Who will use them

- `job-landscaping`: `station`, `trim`, `hedgeTrimmed`.
- `yard-and-driveway-work`: `trim`, `restore`.
- `destructible-vegetation`, `vehicle-impacts-with-street-objects`: `strike`, `hedgeDamaged`.
- `vault-and-hurdle`: `height`, `width`, `solidWidth`.
- `hiding-spots`, `noise-and-visibility-profile`: `opacity`, `hedgeTouched`.
- `songbirds`, `insects-and-small-creatures`: `query`, `station`.
- `seasonal-machine-sounds`: `hedgeTrimmed`.
- `winter-plant-protection`: `wrap`, `station`.
- `waterloo-cemeteries`: the Parkview records and `query`.

Until a vehicle item calls `strike`, a vehicle stops at a hedge barrier as it does now. After that `strike` decides first, and the barrier stops the vehicle only at stations that still stand. This item is silent.

### Existing code to change

| Code | Change |
|---|---|
| `src/arts-quad.ts`, long hedge (80 shrubs in `shrubs`) and its colliders | Draw the 80 hedge shrubs in their own group and keep them as the fallback. Return the group and barriers so this item can retire them. Keep `export const hedge` unchanged. |
| `src/arts-quad.ts`, north court hedge (30 shrubs in `north`) and its collider | The same. The low plants in both arrays stay with `institutional-shrub-beds` and must not change. |
| `src/park-planting.ts`, `clippedShrubs` | Add an optional last argument, the number of random draws to skip. It makes three draws for each of 19 sprigs. Skip 80 × 57 = 4,560 for the long bed and 30 × 57 = 1,710 for the north court, so the remaining low shrubs keep their exact shapes. Its other callers, `src/site.ts` (392 Albert) and `src/west-villa-gardens.ts`, omit it and do not change. |
| `src/park-planting.ts`, `clippedYews` | Move its rosettes out of the shared `green` mesh into their own mesh. It has its own random stream, so nothing else moves. Keep the boxes for the fallback. |
| `src/things/world-streaming/local.ts`, `streetSpan:` branch, and `CampusProps.transport` in `src/site.ts` | Before publishing a `hedge` span, ask this item whether it adopts it. If so, hand over `show` and `hide` instead of publishing. `transport` draws spans directly only when streaming is off, so there build adopted ones with `railPage` too. A span carries no OSM ID, so match one whose middle lies within 0.10 m of an adopted line and whose `line.type` is `hedge`. Any other hedge line keeps the old shape until it has a record. |
| `src/things/wind-field/foliage.ts`, `plants` | Add the optional vertex code described under Wind. |
| `src/things/wind-field/thing.ts` and `tools/things/wind-field/coverage.mjs` | Add `formal-hedges` to `installed`. The coverage script expects 17 owners in its set and in its lengths. Both become 18. |
| `src/main.ts` | Add `get hedgeQA(){return hedgeQA(city)}` beside `phenologyQA`. |

These callers and tests keep working without change unless noted:

- `tests/arts-furniture.test.mjs` imports `hedge` and expects a block at v = 0, 5, 10 and 15. The fallback barriers still satisfy it. Add a test that makes the same checks at u = −4.35 on the new barriers.
- `tests/park-flora.test.mjs` walks every garden path between the yew beds. The solid width across each bed is unchanged. Add a test of the same walk against the new barriers.
- `tests/camera-stem.test.mjs` requires that hedges are not `slender`. Never set that flag.
- `tools/things/wind-field/check.mjs` and `coverage.mjs` expect `foundation-shrubs` for the `hedge` case at 392 Albert and `naturalized-meadows` for the garden. Both still hold.
- `tools/things/seasonal-phenology/readers.mjs` maps each item to one key, and `formal-hedges` to `boxwood`. Its temporary `formal-hedges/probe` record does not clash with this item's keys. Let the map hold a list, and add `yew`, `burning-bush` and this item's two keys.
- `tools/things/navigation/coverage.mjs`, `tools/city-access.mjs`, `tools/map.mjs`, `src/hud.ts` and `src/aerial.ts` read the map lines, which stay in `campus.json`.
- The `tatham-hedge` ground correction, the guide text about clipped hedges and the audit scripts in `tools/world/findings/` stay as they are.

No file is deleted. The new hedges do not use the 111 m visibility limit of `clippedShrubs`.

## Coverage

**Order of evidence.** Use the first that exists: a planting record with a species, a dated photograph or aerial, an OSM line, then an inferred record from `vegetation-placement-rules`. Cedar records belong to `cedar-hedges`. Never call or draw an unknown species as cedar.

**The eight runs in today's walkable map.** They hold 99 stations: 32 + 6 + 22 + 8 + 8 + 7 + 8 + 8. Positions are metres east and south.

- `quad-long`, deciduous: path frame u = −4.35, v −1.10 to 18.30. It replaces the long hedge.
- `quad-north`, deciduous: (12.44, 57.04) to (12.78, 60.73), the same place and size as today.
- `sch-patio`, loose: (101.51, 84.17), (99.43, 85.08), (104.45, 95.10), 13.48 m, OSM way 155070174, w 1.80, h 1.10.
- `sch-door`, loose: (105.87, 98.05) to (110.16, 96.19), 4.68 m, OSM way 155070171, w 1.80, h 1.10.
- `vg-1` to `vg-4`, yew: the four `beds` in `src/park-flora-plan.ts`, run along their depth, with w and length from `beds` and h 1.12.

The long Quad hedge is wider than today's 1.29 m but narrower than the 1.75 m in the picture, because of the benches. The nearest is centred at u = −3.30 and 0.584 m deep, so its back edge is at u = −3.592. With a centre of −4.35 and a width of 1.40 m the hedge ends at −3.65, which leaves 0.058 m. The run stays inside the bed's traced ends. Its height of 1.00 m is today's. Station 13, centred at v = −1.10 + 8.10 = 7.00, has 35% of the normal sprays, because the pictures show a pale thin place there.

The South Campus Hall heights are chosen, because the pictures show only a plan.

**Unresolved places.** Place no hedge along the glass at Tatham Centre or at 392 Albert until a dated ground photograph shows its line. Today's shrubs at 392 Albert and the single clipped balls at the west villa stay with `foundation-shrubs`.

**Boxwood, privet and burning bush.** No source places one of these in today's walkable map. They are tested on staged runs, and appear at real addresses only when a planting record asks for a hedge there.

**Inferred records.** When a planting record gives a hedge but no species, keep the species null in the record and pick a drawn kind from a hash of the run ID, with `inferred: true` and the reason. The shares are chosen, and they are 1.00 in each row:

| Place | boxwood | yew | privet | burning-bush | deciduous | loose |
|---|---:|---:|---:|---:|---:|---:|
| Front walk or bed edge, height unknown or up to 0.90 m | 0.60 | 0.25 | 0.05 | 0.00 | 0.10 | 0.00 |
| Lot boundary | 0.00 | 0.10 | 0.40 | 0.20 | 0.15 | 0.15 |
| Campus bed | 0.30 | 0.40 | 0.00 | 0.05 | 0.25 | 0.00 |

If a picture shows green in early spring, choose only between boxwood and yew, in their relative shares. If it shows bare twigs, choose only among the others. If the row then has no share left, use yew or `deciduous`.

**The two cities.** `tools/things/formal-hedges/inventory.mjs` reads a saved copy of the OSM extract and writes `inventory.json`. No copy is in the project today, so milestone 5 first saves one, `hedges-osm-<date>.json`, beside the script. The query of 24 December 2026 returned 95 lines:

- Parkview Cemetery, near (3850, −1650), mapped 20 June 2025: 43 lines, 1,155.0 m.
- South-west Kitchener, near (100, 8050), mostly mapped in 2021: 31 lines, 1,011.0 m.
- South Kitchener: 7 lines, 213.2 m. Elsewhere: 12 lines, 295.3 m.
- Today's walkable map: 2 lines, 18.1 m.

`campus.json` also holds three hedge lines, `/streets/3198`, `/streets/3231` and `/streets/4058`, whose points lie 1,370 to 1,434 m from the centre, outside the 1,300 m walkable radius. They remain `pending`. Every line outside the walkable map is stored now and published when `world-streaming` makes its ground available, with no code change here. Lines outside both city limits are stored and marked `outside`. Convert positions with x = (lon + 80.542) × 80,920 and z = (43.47 − lat) × 111,110. The `w` value of 1 on mapped lines is a tool default, not a measured width.

For Parkview rows use a width of 0.95 m from the picture and a height of 1.00 m (chosen). Average the spring 2026 picture along the row's middle 0.5 m. If green exceeds red the row is `yew`, inferred. Otherwise it is `deciduous`. Dead gaps in the picture have absent stations.

## Art direction

**Silhouette.** A clipped hedge has straight leaning sides, a level top, tight corners and a fuzzy edge 1 to 6 cm deep. Burning bush is softer. A loose hedge is a chain of domes. A bare hedge keeps its outline in see-through twigs.

**Models.** One reproducible Blender script, `tools/things/formal-hedges/build.py`, writes `public/assets/things/formal-hedges/sprays/` with a manifest and 14 variants: two shoots each for the six kinds, one bare winged twig and one split stem. The asset pipeline demands exactly three levels, `<variant>-l0.glb` to `-l2.glb`. L0 has 10 triangles. L1 and L2 are the same 2-triangle card baked from L0. The budget class is `small` (up to 0.5 m). The models carry no textures, because that class caps them at 512 pixels. No full hedge is exported.

**Materials.** Leaves, twigs and core use this item's own `MeshLambertMaterial`. It has no roughness or light transmission, so add a term that lights the back of a leaf with 30% of the sun on its far side for box and yew and 45% for the others (chosen). Boxwood gets a faint sheen, 0.10 of the sun's colour at most (chosen), and the others none.

**Texture atlas.** One 2,048 × 2,048 atlas has a 4 × 4 grid of 512-pixel cells: 6 leaf cells, 6 twig cells, 1 winged twig, 1 bronzed box, 1 flower and fruit and 1 split wood, 16 in all. Each cell keeps an 8-pixel border and 496 usable pixels, or 3,100 pixels per metre for a 0.16 m spray. The three maps are colour with cutout, normal, and sheen with light transmission. In BC7 with mipmaps each is 5.592 MB, so the set is 16.777 MB, under the laptop limit of 32 MiB. The game has no general KTX2 loader and no ASTC support. Write a small loader here on the pattern of `material-library/resources.ts`, which reads BC7 and unpacks it to RGBA when `EXT_texture_compression_bptc` is missing. Encode in BC7 mode 6, the only mode its decoder reads. Unpacked maps are four times larger, so without BC7 a laptop uses the 1,024 set (16.777 MB) and a phone a 512 set (about 4.194 MB). A phone with BC7 uses the 1,024 set, about 4.194 MB, with a 4-pixel border.

**Detail by distance.** The level is chosen for each station.

- Near, up to 12 m on a laptop and 5 m on a phone: sprays of 10 triangles and the core.
- Middle, to 60 m: the same sprays, positions and seeds as baked 2-triangle cards, and the core.
- Far, beyond 60 m: the core moved out to the outer surface, 10 triangles a station.

The far shell takes the mean colour, cover, snow and bronze of the station, and cuts its edge with noise that has the same fuzz. For a bare hedge it is cut out to the same see-through share. Stations cross over with a per-spray dither across 1.0 m. At 12 m a spray covers about 0.16 × 508 / 12 = 6.8 pixels in the harness's fixed camera, and at 60 m about 1.4.

**Budget.** The initial caps in `design/specs/performance-budget.md` are 1 ms, 32 draw calls, 100,000 triangles and 32 MiB on a laptop, and 2 ms, 16 calls, 50,000 triangles and 16 MiB on a phone. No hedge has been timed. The triangle figures below are calculated. Shadows use the middle cards and the core at every distance.

On a laptop the worst views have every spray near. The Quad's 8,040 sprays need 80,400 triangles, with 380 for cores and 16,460 for shadows, or 97,240. The gardens' 8,243 need 82,430 + 310 + 16,796 = 99,536.

On a phone, shadows use only the far shell, and near sprays that face away from the camera use their middle cards. At the long Quad hedge about 10 m of run is near: 33,000 near triangles, 6,000 middle, 3,480 for the north hedge and 760 for cores and shadows, or 43,240. Between yew beds 1 and 2 all 4,155 of their sprays can be near, and about 80% (3,324) face the player: 33,240 near triangles, 9,838 middle and 620 for cores and shadows, or 43,698.

Both South Campus Hall hedges need less than 7,730 sprays and 77,300 near triangles, even as full boxes. The Quad and the gardens are over 1 km apart and never near together. Draw calls are at most three near, one middle, one far, one core and one snow, plus the same six without snow for shadows, or 13. Spray records use 32 bytes, so all four places need less than 24,020 × 32 = 0.77 MB.

Parkview does not fit this budget when it streams in. At the middle level it would need about 1,155 × 96 × 2.8 × 2 = 621,000 triangles, and as far shells 1,155 / 0.60 × 10 = 19,250. `waterloo-cemeteries` must agree an allowance with `performance-budget` before that ground opens.

**Reference asset.** Render each kind beside the approved Arts Quad bench, `public/assets/campus-bench.glb`. The hedge must match its crispness of edge, depth of shadow and range of tone.

## Milestones

```json
[
  {"title":"Clipped boxwood and yew","goal":"Build the spray models, the clipped section, stations, colours, barriers and publication rule. Replace the four Victorian Gardens yew beds, and show boxwood on staged runs through hedgeQA."},
  {"title":"Privet, burning bush and the Quad hedges through the year","goal":"Add the three clipped deciduous kinds with their phenology records, leaf growth, colour and fall, and replace the long and north Quad hedges while the low shrubs around them stay the same."},
  {"title":"Loose hedges and winter","goal":"Add the clumped loose section and replace both South Campus Hall hedges. Add boxwood bronze, snow caps, bare winter twigs and the wind response for every kind."},
  {"title":"Cutting, breaking and saving","goal":"Add growth after a cut, trim, strike, restore, opacity, wrap, their events and saved state, with spray response to people and gaps that a walker can pass."},
  {"title":"All distances and the whole map","goal":"Add the middle and far levels, meet the budgets, build the inventory of all mapped hedges, and connect planting records so every known hedge appears when its ground is available."}
]
```

## Acceptance checks

### Shared setup

Nothing in this section has been run. The expected values come from the project's code, map and terrain files and the rules above.

Use the capture setup on Ralph: headless Chrome, 960 × 540 pixels, seed 17, and no player input unless a check gives some. Set the time with the case field `when`, for example `2026-07-16T13:00:00-04:00`. Unless a check says otherwise the time is 13:00 local, `sky` is Clear, and the fixtures are `seasonal-phenology: {march: 0, september: 0}` and `environment-state: {global: {wind: [0, 0], snowDepthM: 0}}`. Wait for `game`, `fonts`, `terrain`, `pose`, `environment-state/published` and this item's `formal-hedges/ready`, which means every run in the walkable map is published or has failed.

Checks with several steps use the harness functions `prime`, `settle`, `boundary` and `draw`, and move the clock with `walk.clockQA.pin(instant, sky)`. `draw` returns a picture only for a fixed camera. To restart, call `walk.things.stop()`, await `walk.things.restart()`, then call `capture.prepare(fixtures, 17)`, pin the clock, stage the same records again and await `capture.ready(wait)` and `__take.drain()`.

None of the `hedgeQA` controls exists today. Milestone 1 adds `walk.hedgeQA`, available only on this computer's own address with `?qa`. It has `stage(records)`, `clear()`, `observe(key)`, `totals()`, `legacy(run, on)` to switch one run to its old version, and `fault(run, step)`, where step is `load` or `build`. A fault is held outside the feature instance and survives one restart. Staged runs end with a restart or reload. Milestone 2 adds `cover(value)`, milestone 3 `forceBronze(value)`, and milestone 5 `level(name)`, which forces one level of detail, and `device(name)`. Milestone 4 checks call the service itself.

Yaw 0 looks north and positive yaw turns west. "Up" is a negative pitch in the case file.

| Place | Player feet (x, y, z), yaw, pitch | Wide camera (x, y, z), yaw, pitch |
|---|---|---|
| Garden | (1121.11, −4.104, 286.815), 0.3687, level | (1121.11, 12, 306), 0, down 0.675 |
| Quad | (17.5, 5.715, 67.67), −2.98147, 0.29 for `go` | (21, 28, 90), 0.1489, down 0.839 |
| Patio | (96.5, 6.735, 91.5), −1.3172, level | (91, 19, 99), −0.9828, down 0.629 |
| Field, open grass | (−707, 15.610, −600), 0, level | (−707, 33.69, −584), 0, down 0.45 |

At Field each staged run is 6.00 m long, from x = −710 to −704. Boxwood stands at z = −606, yew at −610 and privet or burning bush at −614. The ground is 15.62 to 15.74 m high there.

### Checks

1. **Milestone 1, player and wide views, yew.** At Garden on 16 July 2026 expect four yew blocks with 8, 7, 8 and 8 stations, 31 in all, and 2,096 + 2,059 + 2,003 + 2,085 = 8,243 sprays. Block 1 is 1.858 m wide at the base and 1.858 − 0.16 × 1.12 = 1.679 m at the top. Every height is within 0.05 m of 1.12 m. The player view faces block 1 at 8.52 m and shows separate shoots with dark gaps, sides that lean in and a level top. The wide view shows four crisp blocks and clear gravel paths. No old rosette is drawn.

2. **Milestone 1, player and wide views, boxwood.** At Field stage one boxwood run and one yew run at default size. Expect 10 stations each, 918 and 1,884 sprays, and boxwood 0.55 m tall, 0.50 m wide at the base and 0.412 m at the top, each within 0.05 m. Place a fixed camera at (−707, 16.06, −604.75), yaw 0, level, which is 1 m from the boxwood face. Box leaves measure 12 to 25 mm and yew needles about 25 mm, and none looks stretched. Render the Arts Quad bench beside the boxwood and compare them by the Art direction rule.

3. **Milestone 1, edge case, lengths and refusals.** Stage boxwood runs of 0.30, 0.31, 0.90, 0.91 and 6.00 m. By ceil(L / 0.60 − 0.5) expect 0, 1, 1, 2 and 10 stations. The last station of the 0.91 m run is 0.31 m long. Compute lengths in whole millimetres, so that rounding cannot move a boundary value. A 6 m run with a height of 1.51 m, or of `NaN`, throws a `RangeError` and changes nothing.

4. **Milestone 1, edge case, collision and failure.** Run the garden walk of `tests/park-flora.test.mjs` against the new barriers. Every path point is free and every tested bed edge is blocked. A walker who jumps at a yew block from the north cannot stand on it. No cell of `physics.outdoor.grid` still holds an old yew barrier. Then call `fault('vg-2', 'load')` and restart. Beds 1, 3 and 4 are new, and bed 2 shows its old rosettes and its old box, with its ledge. The other features and the map keep running. One error names `vg-2`. Restart again and expect all four new, with the same spray counts as in check 1.

5. **Milestone 2, player and wide views, the Quad in summer.** At Quad on 16 July expect 32 and 6 stations with 6,300 and 1,740 sprays before the thin place and the trunk clearance are applied. Station 13 draws round(0.35 × 187) = 65 sprays. No spray centre lies within 0.15 m of a trunk's surface. The hedge is yellow-green and its nearest face is at u = −3.65, clear of the bench edge at −3.592. The wide view shows a continuous strip with one thin place near the middle. Call `legacy` for both runs on and off, and compare the low shrubs in both pictures. Their instance matrices are equal.

6. **Milestone 2, the year.** Stage privet and burning bush at Field, use `observe` at Quad, and pin these instants at 13:00 local. A time of 13:00 is 1/24 day after the noon points of the profiles. Each value must be within 0.002.

   | Date | burning-bush | privet | deciduous |
   |---|---|---|---|
   | 15 May 2026, cover | 20.0417 / 40 = 0.501 | 0.501 | 25.0417 / 35 = 0.715 |
   | 16 July 2026, cover | 1 | 1 | 1 |
   | 2 November 2026, cover | 1 − 18.0417 / 36 = 0.499 | 1 | 1 − 13.0417 / 23 = 0.433 |
   | 2 November 2026, coloured | 0.499 | 13.0417 / 21 = 0.621 | 0.433 |
   | 16 January 2027, cover | 0 | 0 | 0 |

   Take the Field player and wide views at each date. On 15 October burning bush is crimson, and paler in the lowest 0.35 m. In November privet is mostly leafy and burning bush half bare. In January no leaf remains on either, and burning bush twigs show their wings from a camera 1 m away.

7. **Milestone 2, edge case, leaf cover.** Force cover to 0, 0.25, 0.5, 0.75 and 1 on the staged privet. The mean number of leaf cards for each spray over all 2,256 sprays is within 0.10 of 0, 1, 2, 3 and 4. A card present at 0.25 is also present at every higher value. There is no `NaN` in any colour at 0. Then force the clock back to 16 July and compare with check 5. The pictures are identical.

8. **Milestone 2, edge case, the old tests.** Run `tests/arts-furniture.test.mjs`, `tests/park-flora.test.mjs` and `tests/camera-stem.test.mjs`. All pass. The item's own test finds the new long hedge solid at u = −4.35 and v = 0, 5, 10 and 15 for a walker of radius 0.30 m.

9. **Milestone 3, player and wide views, the loose hedge.** At Patio on 16 July expect `sch-patio` with 22 stations and seven clumps centred at stations 1, 4, 7, 10, 13, 16 and 19, and `sch-door` with 8 stations and three clumps at 1, 4 and 7. Clumps are 1.656 to 1.80 m wide and 1.034 to 1.10 m tall. The wide view shows rounded clumps with narrow necks, and no old green box or straight clipped edge. The door and patio remain reachable on foot. Then move the player to Field, wait until the page leaves, and return. The new hedges are still there, no old box or barrier has come back, and every other barrier near the patio is still in the grid.

10. **Milestone 3, player and wide views, winter.** Set 16 January 2027 with `snowDepthM: 0.10`. Take player and wide views at Garden, Quad and Patio. The yew is dark green with a cap of 0.10 × 0.60 = 0.060 m. The Quad and patio hedges are bare, with broken caps of 0.10 × 0.25 = 0.025 m, each within 0.005 m. At Quad the benches show through the twigs. With 0.50 m of snow the caps are 0.12 and 0.04 m, and the hedges do not rise with it.

11. **Milestone 3, edge case, boxwood bronze.** At Field stage boxwood on 16 January 2027 with no snow. `observe` returns bronze 0.2118 within 0.002. Foliage below 0.17 m keeps its summer colour. On 1 March 2027 bronze is 0.35, and on 20 May 2027 after noon it is 0. The staged yew reports 0 on every date.

12. **Milestone 3, wind.** At Field stage boxwood, and a 6 m loose run at z = −610, and set the wind fixture to `[10, 0]`. Record 10 s from a fixed camera at (−707, 16.6, −603), yaw 0, level. No tip moves farther than the Wind rule gives for the `plantWind` value at its spray, which at 10 m/s is 0.0044 m for boxwood and 0.099 m for the loose run. The bases do not move. Pin 16 January 2027 and record again. The shadow of the loose run shows twigs and no leaves.

13. **Milestone 4, growth and cutting.** At Field stage all five clipped kinds on 16 July 2026. `observe` returns fuzz of 0.0469, 0.0231, 0.0171, 0.0171 and 0.0529 m for boxwood, yew, privet, burning bush and deciduous, within 0.0005 m. Call `trim` on boxwood stations 0 to 4. They become 0.0100 m and one `hedgeTrimmed` event lists five keys. In the player and wide views the cut half is crisper and darker than the uncut half. On 27 August, two days after the 25 August cut, all ten stations read 0.0124 m.

14. **Milestone 4, breaking.** At Field stage boxwood and call `strike` on stations 4, 5 and 6 with 18,750 J towards the north. It returns 3 × 82.5 = 247.5 J absorbed and three broken. Take the player and wide views: a gap 1.80 m wide shows split stems and loose shoots, with 7 standing stations. Then strike Quad stations 20, 21 and 22 with 750 J. They absorb 750 J, none breaks, and each is 250 / 420 = 59.5% damaged. A second equal strike breaks all three and absorbs 3 × 170 = 510 J.

15. **Milestone 4, edge case, one gap and saving.** On fresh staged boxwood strike station 5 with 40 J three times. It breaks on the third strike, because 80 J is below 82.5 J. Its drawn gap runs from x = −707.0 to −706.4, and its solid gap from −707.02 to −706.38, which is 0.64 m for a walker 0.60 m wide. Place the player at (−706.7, 15.69, −604), yaw 0, and hold forward for 2 s. The player passes through without turning. Repeat from x = −708.5, and the hedge stops the player with the near shoots leaning by at most 0.04 m. Call `restore` with the player standing in the gap: the station appears, its barrier waits, and the player can walk out. Then break Quad station 25, save and restart. It is still broken, its neighbours are not, and the save holds no staged key.

16. **Milestone 4, sight lines.** `opacity` across the staged privet from (−707, 16.6, −612) to (−707, 16.6, −616) is 0.95 on 16 July and 0.35 on 16 January. With only boxwood and privet staged, the line from (−707, 16.0, −604) to (−707, 16.0, −616) crosses both, and in full leaf it is 1 − 0.05² = 0.9975. A line above every hedge returns 0. This tests only the function, because no resident reads it yet.

17. **Milestone 5, reduced and full detail.** Use fixed cameras at 12 m and 60 m from the long face of the staged yew, privet and boxwood, and at the same distances from the Quad hedge. Take each at 16 July, 2 November and 16 January with 0.10 m of snow. At 12 m capture the near and middle levels from the same pose, and at 60 m the middle and far levels, with `level`. Repeat near against middle at 5 m with `device` set to phone. Inside the hedge's mask, grown by 2 pixels, the mean absolute difference in each colour channel is at most 2 of 255, at most 0.5% of pixels differ by more than 16, and the outline moves by at most 1 pixel. Then move a camera steadily from 4 m to 80 m over 20 s. No station changes visibly in one frame.

18. **Milestone 5, performance.** In the Quad and Garden player and wide views on 16 July, record 600 frames after `settle` with this item on, and again with all runs switched to `legacy`. Take the time from the tools in `tools/things/performance-budget/`, because the capture harness replaces `performance.now` with a stepped clock. The item stays within 1 ms, 13 draw calls, 100,000 triangles including shadows and 32 MiB in the laptop case, and 2 ms, 13 calls, 50,000 triangles and 16 MiB in the phone case. `totals()` must agree with the renderer's own counts within 1%. The placement spec quotes 360 calls and 3,113,678 triangles in the Quad player view on 19 December 2026. Measure the baseline again on the day.

19. **Milestone 5, coverage, player and wide views.** Run `node tools/things/formal-hedges/inventory.mjs` on the extract that this milestone saves. For the 24 December 2026 data expect 43 + 31 + 7 + 12 + 2 = 95 lines and about 2,692 m, with every line either published, pending or marked outside. In the walkable map expect 8 runs and 99 stations. No old hedge shape is drawn in the player and wide views at Garden, Quad and Patio. If a newer extract is saved, list each difference by its OSM ID.

20. **Milestone 5, edge case, records.** Give the local adapter, or `PlantingService` if it is merged, a 6.00 m hedge with a null species on a lot boundary. The record keeps the null, and the drawn kind is one of the five allowed for that place, marked inferred and the same after a restart. Give it a 1.20 m gate at the middle. Exactly 8 stations remain, with their old keys. Widen the gate by 0.01 m at each edge, and 6 remain. Restore the first gate, and the same 8 keys return. A record with the species `cedar` is not drawn by this item. Over 10,000 test IDs on lot boundaries each kind's share is within 0.02 of the table.

## Out of scope

- Cedar hedges of every kind belong to `cedar-hedges`.
- Single clipped shrubs and foundation planting belong to `foundation-shrubs`, low mass planting in campus beds to `institutional-shrub-beds`, and flowers to `perennial-flower-beds`.
- Deciding which yards have a hedge, and its line and gates, belongs to `vegetation-placement-rules` and `residential-lot-layout`.
- The trimming job, tools and pay belong to `job-landscaping`, trimmer sound to `seasonal-machine-sounds`, and the sound of brushed leaves to `noise-and-visibility-profile`.
- Vehicle speed and body damage belong to `vehicle-impacts-with-street-objects`, and fire and general plant breakage to `destructible-vegetation`.
- Vaulting belongs to `vault-and-hurdle`, and hiding rules to `hiding-spots`.
- Burlap and stakes belong to `winter-plant-protection`, and the rest of Parkview Cemetery to `waterloo-cemeteries`.
- Box tree moth damage is left out.
