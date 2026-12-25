# Cedar hedges

## Summary

A clipped white cedar hedge is a green wall between two yards. This item builds those walls for Waterloo and Kitchener from surveyed rows, one plant station at a time, so that a crisp hedge, a shaggy one, a brown one and one with a missing plant are the same object in different states. In winter the plants catch snow and lean apart, some faces turn brown by spring, and some owners stake burlap around them. People can brush along a hedge, hide behind it, squeeze through a real gap and trim it. The hedge stays fixed, collides, blocks sight and is drawn within a fixed budget. No hedge is placed where the survey has not found one.

## References

I checked these on 24 December 2026. "Chosen" marks every value in this spec that has no source.

- Waterloo's [imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layers 43 (summer 2025) and 44 (spring 2026), at 10 cm. I viewed the row between 252 Shakespeare Drive and the next house west in both. Its straight, flat top is green on both dates, so it is evergreen. Cedar is inferred, because the species cannot be read from above. The edges I read were 4.8 m wide and 15.4 m long in summer, and 5.0 m by 15.9 m in spring.
- The same two layers near 43.48985, −80.5483 show a broad, loose evergreen row between two houses. Use it for the overgrown outline. The row beside a pool near 43.48748, −80.5536 (OpenStreetMap way 848062306) is brown in spring and green in summer. It is the example to reject.
- [OpenStreetMap](https://www.openstreetmap.org/copyright), Overpass extract of 24 December 2026: 64 hedge ways in the search area that covers both cities. Of these, 43 stand in one cemetery cluster and 21 elsewhere. None names a species. OpenStreetMap therefore gives leads and cannot give coverage.
- Connon Nurseries, [Wrapping Cedars](https://connon.ca/wp-content/uploads/2024/10/RW-Wrapping-Cedars-1.pdf), October 2024. Stakes are taller than the plants, 6 inches to 1 foot away and at most 6 feet apart. Burlap is stapled outside the stakes and tied at the top, middle and bottom. It goes up in late fall before heavy snow and comes off in early spring. The sheet also describes winter burn, salt damage and branches bent, split or broken by snow.
- Toronto Master Gardeners, [Evergreens Suitable for Hedging](https://www.torontomastergardeners.ca/wp-content/uploads/2019/02/Evergreens-Suitable-for-Hedging.pdf), January 2012. Trim in June and keep the bottom slightly wider than the top. 'Nigra' reaches 5 m.
- [Cedar hedge trimming in Ontario](https://northcedar.ca/learning/cedar-hedge-trimming-ontario/) gives a late June to early August window and warns that old interior wood does not reliably regrow. A [Kitchener trimming service](https://www.k-wtreeexpert.ca/hedge-trimming-kitchener/) offers two to three cuts between May and September.
- A [cultivar comparison](https://northcedar.ca/learning/emerald-black-white-cedar-comparison/) says that white cedar may bronze in winter, black cedar stays dark and Emerald stays bright. A [Toronto-area tree service](https://www.fivestartreecare.ca/blog/cedar-hedge-snow-winter-burn-gta/) describes wet snow pushing stems apart, late-winter browning on south and west sides and new growth by late May or June.
- The [species page](https://en.wikipedia.org/wiki/Thuja_occidentalis) gives flat sprays, scale leaves 3–5 mm long, peeling red-brown bark and cones 9–14 mm long. The [North Carolina plant record](https://plants.ces.ncsu.edu/plants/thuja-occidentalis/) adds bronze winter foliage and grey-brown to red-brown bark.
- Kitchener's [2024 imagery service](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2024_Aerial_Imagery/MapServer) is licensed CC BY-NC-ND. Use it only for comparison and ship none of it.
- Project contracts: [trees](tree-framework.md), [planting survey](vegetation-placement-rules.md), [seasons](seasonal-phenology.md), [lots](residential-lot-layout.md), [upkeep](property-condition-and-wear.md), [snow](snow-cover-accumulation.md), [wind](wind-field.md), [yard tools](tools-and-yard-equipment.md), [hiding spots](hiding-spots.md), [damage](damage-model.md) and [detail levels](level-of-detail.md).

I found no published count of cedar hedges in either city, or of how many are in each condition. All shares below are therefore chosen.

## Player experience

Walking up a side yard, I have a flat green wall beside me that is taller than I am. Up close it is made of small flat sprays, with darker hollows between them, and the top is a little narrower than the base. If I walk along it with my shoulder in the foliage, the sprays rustle and move but the hedge does not let me through. I cannot see the neighbour's yard.

The next hedge belongs to someone who has given up on it. Long shoots stick out of the top, there are rust-brown patches, and one plant is gone. I can look through that opening and walk through it sideways to the other yard.

After a wet snowfall the tall hedge carries a white cap and its stems lean out over the driveway. When I push against it, snow drops off and the stems rise again over the next few hours. A few houses have burlap stretched between wooden stakes around their young cedars. By March the south-west faces of the unwrapped hedges are bronze and brown. In June fresh light-green tips cover the ones that survived. In July I can trim one and see the flat face I leave behind.

## Behaviour and numbers

### Which rows are cedar

This item reads only cedar runs from `query` in the planting survey. It supplies the evidence rule that the survey uses for them. Call a row `eastern-white-cedar` with confidence `inferred` when all of these hold: it is green in both spring leaf-off and summer imagery, it is continuous for at least 3 m, it is at least 1.2 m high, and its plan is a strip with a trimmed or once-trimmed edge. A dated ground photograph that shows flat cedar sprays makes it `identified`. The 3 m length and 1.2 m height are chosen, to leave out single shrubs and low edging.

The survey accepts identified cedar only. This item therefore asks its adapter to accept `inferred` as a separate, visible confidence. If the survey owner refuses, inferred rows stay with the formal hedge proxy, and only identified rows are drawn here.

A row that is brown in spring is rejected. A row in unsurveyed ground produces no hedge and is reported as a gap. Never create a hedge from a lot line, a fence or a house age. Existing data has five hedge records totalling 109.75 m, and none names a species.

### Size and shape

Use a measured height first. Next use the surface raster minus the ground raster, taking the 90th percentile inside the outline, which is chosen to ignore single shoots. If neither exists, take the tall class for a row at least 2.5 m wide and the standard class otherwise, use the class midpoint and store `estimated`. The midpoints are 3.0 m and 2.1 m. The 2.5 m limit is chosen, because a wide row has usually gone uncut for longer.

| Class | Height, m |
|---|---:|
| young | 1.2 to under 1.8 |
| standard | 1.8 to under 2.4 |
| tall | 2.4 to under 3.6 |
| overgrown | 3.6 to 6.0 |

The classes are chosen around the 1.74 m player and the 5 m 'Nigra' limit. A row above 6.0 m goes to the freestanding cedar owner. A row under 1.2 m goes to `formal-hedges`.

Use the surveyed width. Without one, width in metres is `W = clamp(0.9 + 0.1 × (h − 1.8), 0.7, 1.6)`, which is chosen. At 1.2 m this gives 0.84 m, at 2.2 m it gives 0.94 m and at 6.0 m it gives 1.32 m. Each side leans in by `s = min(0.08, (W − 0.35) / (2h))` metres per metre, so the base is wider, as the gardeners advise. The top is `W − 2sh`. For h 2.2 and W 1.2 it is 0.848 m. For h 6.0 and W 1.32 it is 0.36 m, so the top never closes.

Use the survey's station rule: spacing 0.90 m, centres at `(i + 0.5) × 0.90`, and a 0.45 m envelope that must fit inside the run. That gives `floor(L/0.90)` stations, so 0.89 m gives 0, 0.90 m gives 1 and 15.61 m gives 17. The last station's foliage extends by under 0.90 m to meet the recorded end. A zero count draws nothing and reports the run as too short. The survey also tests the envelope across the row, so it refuses every generated centre in a row narrower than 0.90 m. Ask its owner to accept half the surveyed width as the measured envelope across a hedge. Until then, report such rows as withheld.

Each station has two to four upright stems, chosen by its seed. Base diameter is `20 + 22h` mm, which gives 68.4 mm at 2.2 m and 152 mm at 6.0 m. This is chosen to look right for clipped plants. The live foliage is a shell 0.30 m deep. Inside it are brown twigs and bare stems. A cut that goes deeper than the shell shows this interior, and it does not green up again.

The mix without evidence is chosen: 50% plain species, 35% Emerald and 15% 'Nigra'. Every hedge of 3.6 m or more is the plain species. Use one cultivar for a whole run.

### Condition

Each station stores density `D` from 0 to 1, brown fraction `B` from 0 to 1, shag length, gap and bend. A dated survey wins over the rule below.

Let `r` be a fixed random number from 0 to 1 for the run. With the upkeep service, quality is `q = clamp(care − 20 + 40r, 0, 100)`. Without it, `q = 100r`. Care 55 with r 0.5 gives 55. Care 0 with r 0 gives 0, and care 100 with r 1 gives 100. A shared run uses the mean care of both lots. Each long face follows the trimming habit of the lot it faces.

| State | q | Fallback share | D | B | Trimming |
|---|---:|---:|---:|---:|---|
| crisp | 75 or more | 25% | 0.95–1.00 | 0–0.02 | 20 June and 25 August |
| soft | 40 to under 75 | 35% | 0.85–0.95 | 0–0.08 | 10 July |
| overgrown | 25 to under 40 | 15% | 0.80–0.95 | 0–0.15 | none |
| browned | 10 to under 25 | 15% | 0.60–0.85 | 0.30–0.70 | none |
| gappy | under 10 | 10% | 0.30–0.70 | 0.20–0.60 | none |

All rows of this table are chosen. The trimming dates sit inside the sourced June to September window. In a gappy run, `round(n/6)` stations are missing, with at most two next to each other. A run with 17 stations loses 3, and one with 2 loses none.

Density changes by at most 0.01 a day, so a change of care never pops. A lost station does not return by itself. A replacement is a new survey or gameplay record of class `young`.

### Growth and colour

Growth uses the seasonal profile `eastern-white-cedar`, with budburst B on 25 April and full leaf F on 4 June. Untrimmed length for a year is 0.30 m on top and 0.15 m on each side. Search summaries give 30–50 cm of height a year, so I chose the low end for clipped plants. The part of the year's growth completed by a day is `0.7G + 0.3 × clamp((day − F)/88, 0, 1)`, where 88 days runs from 4 June to 31 August.

Shag is the growth since the last trim, limited to 0.45 m. A hedge cut on 20 June has a top shag on 1 August of 0.30 × (0.8977 − 0.7545) = 0.043 m. Just before the 20 June cut, growth since 25 August is 0.30 × (0.0205 + 0.7545) = 0.23 m. An overgrown hedge reaches the 0.45 m limit in its second summer. Its recorded height includes shag, so the outline never grows past the surveyed top.

Base colours are chosen: fresh tips `#8fae4a`, dead foliage `#8a5a34` when new and `#7d6a52` after one year. Fresh tips fade into the cultivar's green over 45 days after they grow. In winter, colour moves towards bronze `#6b6238` by up to 0.6 for the plain species and 0.15 for 'Nigra'. Emerald gets 0. The seasonal service has no bronze value: its evergreen form always reports green 1. This item therefore owns the bronze curve. It rises linearly from 0 on 1 November to 1 on 15 December, holds until B and falls to 0 at F. The first two dates are chosen.

The seasonal service moves B and F by up to four days in a given year. Every date and length in this spec uses an offset of 0.

### Winter burn

Burn appears linearly between 1 February and 15 April, a span of 73 days. For each face, `burn = severity × min(1, 0.5 × max(0, n · southwest) + 0.5 × salt)`. Here `n` is the horizontal outward direction. `salt` is 1 on the lowest 1.2 m of a face within 4 m of a salted street or walk, and 0 elsewhere. Severity for a winter is 0.6 to 1.2, from a fixed seed for the city and year. The final value is limited to 1. These numbers are chosen to follow the sources' south, west and salt pattern.

The west face of the Shakespeare row has a dot product of 0.679, so at severity 1 it reaches 0.34. Its south end reaches 0.37 and its east face 0. A salted west face would reach 0.84. Burn below 0.40 clears between F and 30 June. Burn of 0.40 or more joins `B` and stays. A face behind burlap gets none.

### Snow

Each station carries a snow load `ℓ` in millimetres of water, from 0 to 12. Every hour, add caught snow and subtract losses:

- Catch 0.6 of new snow when the air is below −1 °C and 0.9 when it is −1 °C or warmer.
- Remove the melt that the snow service's `totals` reports for that hour at the open lawn.
- In dry snow, remove a quarter of the load in an hour whose mean wind is 5 m/s or more. Wet snow stays. Wind field reports gusts only for the present, so a past hour can be rebuilt only from the mean wind in weather system's `at`.
- Remove 0.02 mm an hour for slow evaporation, so a load cannot last all winter.

The snow service counts 1 cm of new snow as 1 mm of water. A full load therefore needs 12 / 0.9 = 13.3 cm of wet snow or 12 / 0.6 = 20 cm of dry snow. The cap of snow on top is `min(0.15, ℓ/density)` metres deep. At 12 mm and 100 kg/m³ it is 0.12 m. All these rates are chosen.

The stems lean out at their free ends. Lean in degrees is `θ = 35 × (ℓ/12)^1.5 × k`, with `k = clamp((h − 1.2)/2.4, 0.2, 1)`. The bending length is half the height. This is chosen so that low clipped hedges barely move and tall ones open clearly.

| Height, m | Load, mm | Lean, degrees | Sideways, m | Drop, m |
|---:|---:|---:|---:|---:|
| 1.2 | 12 | 7.0 | 0.07 | 0.004 |
| 2.2 | 0 | 0 | 0 | 0 |
| 2.2 | 6 | 5.2 | 0.10 | 0.004 |
| 2.2 | 12 | 14.6 | 0.28 | 0.035 |
| 6.0 | 6 | 12.4 | 0.64 | 0.07 |
| 6.0 | 12 | 35.0 | 1.72 | 0.54 |

Half the stems in a station lean to each side, so the top opens in the middle. A stem that would enter a wall, vehicle or burlap stops 0.05 m short of it. Lean rises with the load at once. When the load falls, 90% of the difference recovers in 6 hours. The last tenth of the winter's largest lean fades evenly until 1 May.

If lean goes above 30°, each station has a 3% chance per storm that one stem stays splayed at 25°. A storm ends after 12 hours without new snow. Splay is saved until someone ties or cuts it.

### Burlap

This item builds burlap for hedges, because the item text names it. `winter-plant-protection` owns every other plant and can add hedge records through the hook below. Burlap goes up on one day from 10 to 30 November and comes down on one day from 1 to 20 April, fixed per lot. The days are chosen within the nursery's late fall and early spring.

- A **screen** protects one long face. A **wrap** covers both faces and both ends and leaves the top open.
- Stakes are 38 × 38 mm softwood, `h + 0.15` m tall above ground. Stand them 0.20 m from the foliage, within the sourced 0.15–0.30 m.
- Each side has `ceil(L/1.8) + 1` stakes. Six feet is 1.83 m, so 1.8 m stays inside the advice. The 15.61 m row gets 9 + 1 = 10 stakes at 1.73 m.
- Tie twine at 0.15h, 0.50h and 0.85h. At 2.2 m that is 0.33, 1.10 and 1.87 m.
- Use wraps for 30% of young runs and 12% of crisp or soft runs of up to 2.4 m. Use a screen on 25% of salt-facing runs. A run taller than 2.4 m gets none. These shares are chosen, and a dated winter photograph overrides them.
- Leave out any panel that would block a door, walk, driveway, gate swing or meter.

### Touch, sight and cover

The solid core is `max(0.54, W − 0.30)` m wide, so a hand or shoulder sinks up to 0.15 m into each side. The 0.54 m floor matches today's hedge collider, a line of radius 0.27 m. The player stops against the core and slides along it.

Build the core from `outdoor.line` colliders. These are capsules, so each round end reaches one radius past its end point. In each unbroken stretch, join neighbouring station centres with lines of radius `min(0.45, core/2)`, and end the stretch one radius inside its outer cell edges. The round caps then finish flush with a gap and never narrow it. A core over 0.90 m wide needs `ceil((core − 0.90)/0.80) + 1` parallel lines with the outer two flush with the core faces. The 4.0 m row has a 3.70 m core and needs 5. Each line runs from 0.8 m below the ground to the hedge height above it. Give all lines of a stretch one shared `partition` of its length and core width, so that perception counts them as one barrier. Do not use `Bounds.box`: it is four thin lines and becomes a climbable ledge at many hedge sizes. The hedge does not move as a body, and the player loses no health. Sprays within 0.35 m bend up to 0.12 m away and return in 0.6 s, which is chosen.

A missing station leaves an opening of 0.90 m. The player is 0.58 m wide, so 0.32 m remains. Perception treats every outdoor barrier as a wall: it blocks sight fully and takes 16 m from hearing range, whatever its foliage. A barrier no larger than 1 m either way counts as a post and takes 2 m, so a lone station does too. Its table has a `leaves` material that passes 0.6 of the light and costs no hearing, but the live scene never uses it. Milestone 2 adds an optional `foliage` mark to a barrier and makes `src/things/perception/scene.ts` report marked ones as `leaves`. Put stations with D below 0.5 in their own marked stretch. Stations with D of at least 0.5 stay walls. A missing station has no barrier.

### Trimming

Yard tools call this item with the swept shape of the blades. The hedge trimmer covers 0.60 m at 0.5 m/s, which is 0.30 m² a second. One 15.61 × 2.2 m face is 34.3 m² and takes 114 s of cutting. A cut within the shag gives a flat face and sets shag to 0 there. A cut up to 0.30 m past the trimmed face leaves short stubs with D reduced by 0.15. A deeper cut exposes the brown interior for good.

The trimmer refuses stems over 25 mm. Pruners take stems up to 20 mm and loppers up to 45 mm, as the tool spec says. Those limits cover side shoots only, because the thinnest upright stem is 46.4 mm at 1.2 m. Upright stems need one of that spec's saws. Cutting all the stems in a station removes it. Record the finished face in cells of 0.30 m, with the plane, date and actor.

## States and edge cases

- **Unloaded or jumped time.** Everything except edits is computed from the date, the run and the weather totals. After a jump, replay every hour since 1 September, when the snow service starts from bare ground. A shorter replay would be wrong, because 12 mm of dry snow takes 600 hours, or 25 days, to evaporate, and the remaining lean depends on the whole winter. One load series for the weather serves every hedge, and touch and flattening are kept per station. Split the replay across frames. Its cost is not timed, so measure a full winter before setting a limit. Arriving on 1 February must give the same hedge as waiting for it.
- **Missing services.** The feature host has no optional requirement. A required feature that is absent, or any error in `setup`, stops every feature and the map, and `ctx.get` throws for a service that is not listed in `requires`. So build `requires` in a getter that adds an unbuilt service only when `catalogue()` holds it, as `src/things/seasonal-phenology/thing.ts` does. Without snow, load is 0. Without upkeep, use `100r`. Without yard tools or hiding spots, their hooks stay unused. Log each absent service once. The seasonal, weather and wind services exist, so require them.
- **Bad data at startup.** Catch an unreadable asset or record in `setup`, report it and publish no hedges. Never let it reject.
- **Weather change.** Rain above 1 °C turns dry snow wet at once. A load over 12 mm falls off as a small drop and is not stored.
- **Touching snow.** Contact sheds half the load of a touched station, at most once every 2 s. The snow falls on the player as a visual effect.
- **Burlap and snow.** A wrapped station can lean only 0.15 m before the cloth holds it. Burlap still carries the snow cap.
- **Trim while snowy or wrapped.** Refuse the cut and give a reason. The tool shows its own message.
- **Removed plant during a hide.** Validate the hiding spot again. If it no longer fits, its owner makes the player leave through the nearest valid side.
- **Vehicle contact.** Until `destructible-vegetation` exists, the vehicle stops against the core and takes its normal damage, and the hedge is unchanged. Afterwards that item may set `flatten` from 0 to 1 per station and remove the core above 0.7.
- **Gates and gaps.** Recorded gaps stay clear at all times of year. Trim shag and lean back to the gap edge, with at least 0.90 m of clear width at a gate.
- **Slope.** Each station follows its own ground height. The top follows a smooth line through the station tops, limited to 0.10 m of step between neighbours. This is chosen from how a clipped top looks on a slope.
- **Overlaps.** A run that crosses a building, street or another accepted hedge is rejected whole and reported. Never bend a run around an obstacle.
- **Late or failed loading.** Keep the old hedge until the new one has its mesh and collider. Publish both in one step. If either fails, roll back both. Discard a result whose survey revision is no longer current.
- **Save.** Save trims, cuts, removed stations, splays, flattening and burlap overrides, keyed by run and station. Use the feature's own save: `version` 1, plain JSON rows sorted by key, an `accepts` guard that refuses unknown fields and numbers that are not finite, and `ctx.checkpoint()` after each accepted edit. Keep the last 256 trim receipts, which is chosen. If a survey revision moves the run by over 0.45 m, keep edits by nearest station within 0.45 m and report the rest.
- **Restart.** Loading a save while a run is staging cancels the staging and starts again from the saved revision.

## Interfaces

Put runtime code in `src/things/cedar-hedges/`, Blender scripts in `tools/things/cedar-hedges/` and assets in `public/assets/things/cedar-hedges/`. Follow the feature module contract for installation and disposal.

**Uses, built today**

- `plant('eastern-white-cedar', snapshot, condition)` from `seasonal-phenology`, for B, F and growth.
- `at(t)` and `totals(from, through)` from `weather-system`, for hourly temperature, mean wind, new snow and rain. `batch(points, out)` from `wind-field`, for moving sprays only.
- `registerPart` from `level-of-detail`, `registerCost` from `performance-budget` and `registerCapture` from `capture-harness`.
- The damage model has no plant kind or material, so register no hedge part there. Cuts and flattening are this item's own state.

**Uses, with a spec but no code today**

- Declared dependencies, which must be built first: the planting survey, residential lots and trees.
- Survey: `query(rect, signal)` promises a handle. Call `slots('cedar-hedges')` on the handle and `release()` it when the area unloads. `plantingChanged` is an event. Lots: `lotsIn(rect, signal)` also promises a handle to release, and `lotChanged` takes a listener.
- Trees: `registerSpecies` with key `eastern-white-cedar-hedge` and no botanical alias, because the freestanding cedar owns the botanical name. Each station is one `stageTree` record. Each hedge end is a further record with no stems. That spec installs a circle collider for every stem, which would stick out of the core and stay in a gap. Ask its owner for an option that leaves collision to the caller, and use only the core here.
- Optional: `get`, `siteOf` and `onChange` from upkeep, `totals` from snow, `begin`, `sample` and `finish` from yard tools, and `register(owner, spots)` from hiding spots.

**Provides**

```ts
run(id): {id, revision, lots, axis, height, width, cultivar, state, stations}
within(rect): run ids
quality(id): {flatnessMm, meanShagM, browned, missing, lastTrim}
trim(id, receipt, sweep, tool): {accepted, reason?, areaM2, exposedM2}
setProtection(id, {kind: 'none' | 'screen' | 'wrap', face?, from, to}, owner)
setFlatten(id, station, amount, owner)
tie(id, station, owner)
habitat(id): {lengthM, heightM, density}
subscribe(owner, fn): disposer
```

A repeated trim receipt returns its first result and changes nothing. An unknown run, station, tool or protection kind throws a named error. `subscribe` queues notices and delivers them in this item's next update, so a slow listener cannot delay an edit. Every owner's overrides end when that owner is disposed, except saved edits.

**Hooks for later items**

- `job-landscaping` calls `trim` and reads `quality`. A good job is flatness of at most 25 mm and mean shag of at most 0.03 m, which is chosen.
- `winter-plant-protection` calls `setProtection` and may reuse the stake, burlap and twine parts.
- `destructible-vegetation` and `vehicle-impacts-with-street-objects` call `setFlatten`.
- `yard-and-driveway-work` lets residents trim through the same `trim` call on the dates above.
- `songbirds` reads `habitat` for sparrow shelter. `snow-on-objects` leaves cedar snow to this item.
- `hiding-spots` gets a `hedge` spot along each side of a station that is at least 1.80 m high and 1.00 m thick at the base with D of at least 0.5. The spot is withdrawn when any of these fails.

**Existing code**

Today `streetSpan` in `src/site.ts` draws a mapped hedge as boxes of up to 9 m, each with a line collider. All five records have width 1, so they are 1 m high. In the running game these spans are streamed: `tools/things/world-streaming/pack.mjs` writes `streetSpan` rows, and `src/things/world-streaming/local.ts` attaches each one with its mesh and collider and returns its `dispose`. `transport` in `src/site.ts` draws them only when streaming is off.

A span does not say which record it came from. Milestone 1 adds the record's type and two end points to `StreetSpan`, rebuilds the pages, and adds one filter that both paths ask. Spans of an adopted run then draw and collide zero times. Adoption disposes any that are loaded, and a rollback attaches them again. Keep the boxes for all five records until each has an accepted species. The Shakespeare row is not one of the five, so nothing old is drawn there. `clippedShrubs` in `src/park-planting.ts` and its three callers stay unchanged, because those plants are formal shrubs.

Keep the hedge type in the map data. Its other readers are `src/aerial.ts`, `src/hud.ts`, `tools/map.mjs`, `tools/city-access.mjs`, `tools/things/navigation/coverage.mjs`, which expects five hedges, and `tools/things/seasonal-phenology/readers.mjs`. New runs live in the planting survey, so these counts do not change. `tools/surfaces.mjs`, `tools/park-lake.mjs` and the test `terminal` match only words such as `pathEdges`. The tests `arts-furniture`, `camera-stem` and `park-flora` cover planted shrubs in code and slender stems, not map hedges. Run them with `world-streaming`, which covers the changed pages.

Navigation tests `phys.outdoor` when it checks a position, so it sees a published core. It does not replan a route already given out. When a core is added or removed, report the affected edges through navigation's `change(owner, revision, patch)`.

**Test controls**

None of these exists today. Milestone 1 provides `registerCapture('cedar-hedges', adapter)`, whose adapter has `prepare(params, seed)`, `ready`, `target`, `observe` and `dispose`, and `walk.hedgeQA`, which needs a getter in `src/main.ts` beside `windQA`. Both work on the local test page only. The calls are `prepare`, `run`, `condition`, `date`, `load`, `wind`, `protect`, `level`, `touch`, `trim`, `flatten`, `adopt`, `fail`, `cycle`, `counts` and `restore`.

- `prepare('shakespeare', {height, width})` puts a hedge of the given size on the recorded axis for one take and restores the real record afterwards. It uses its own copy of the axis, so it works before the survey accepts the row.
- `date` moves only this item's date, including its replay. It does not move the game clock or the light.
- `adopt(record, on)` runs the old-box filter on one map record. `fail(stage)` makes the next mesh or collider build fail. `cycle(n)` loads and releases the prepared run `n` times.
- `counts` reports stations, triangles, draws, colliders, textures, subscriptions, shag, burn, lean and `D`.

Later milestones fill in the calls for their own states. A call that is not built yet throws an error that names its milestone.

## Coverage

Survey both cities, tile by tile: every residential lot, plus schools, churches, apartments and pools with a hedge beside them. The current map has 2,391 buildings, of which 866 are kind `house`, in 52 of its 141 tiles of 256 m. Begin with those 52, then cover the remaining 89. Add new tiles as the map grows, including Kitchener.

For each tile, record rows accepted, rows rejected with a reason, and ground hidden by crowns or shadow. A tile is finished when every lot has one of these results. Hidden ground stays a listed gap.

Known starting rows are:

| Row | Position | Treatment |
|---|---|---|
| Shakespeare Drive | (−498.0, 713.8) to (−498.6, 729.4), 4.0 m wide after clearing the wall | inferred, tall by estimate, 17 stations |
| Pool hedge, way 1341051036 | (−1033.49, 925.51) to (−1070.05, 954.99), 49.48 m | likely evergreen, needs a height and photo, just outside the walkable circle |
| Loose row near 43.48985, −80.5483 | about 2.2 km north | inferred, waits for the map to reach it |
| Pool hedge, way 848062306 | near 43.48748, −80.5536 | rejected, brown in spring |
| Other four hedge records | 60.27 m together | no species, leave as they are |

The cemetery cluster stays with the cemetery and formal owners unless a photograph shows cedar. In Kitchener, take positions from open data or a site photograph and use the restricted imagery only for comparison.

Print by city and tile: runs, metres, stations, missing stations, height source, confidence, state, cultivar, burlap and gaps in the survey. The number of drawn stations must equal the accepted stations minus the missing ones. A tile with no hedges prints zero and its reason.

## Art direction

The hedge must read as a mass of plants and never as a green box. The silhouette carries the state: a ruled top with small irregularities for crisp, soft waves for soft, spikes for overgrown and notches for gappy.

Build in Blender from scripts, exported as GLB: 12 spray clusters, six shag shoots, four stem sets, dead interior twigs, cut stubs, a snow cap set, stakes, burlap panels with sag and folds, twine and staples. Sprays are flat and fan-shaped, 60–120 mm across, and stand at mixed vertical angles. Show the scale leaves in the normal and colour maps. Add a few brown cones on untrimmed plants only.

Bark is grey-brown to red-brown in thin vertical strips. Dead foliage keeps its shape at first and then thins. Burlap is a loose tan weave, darker when wet, with light passing through it. It moves with the wind by up to 0.05 m between ties. Snow sits in lumps on the top and on outer sprays, with green showing between.

For sound, use a dry brush for foliage, a snap for twigs, a soft thump for falling snow and a flap for burlap above 6 m/s of wind. Record or license them through the sound pipeline.

### Geometry and budget

For each station, foliage area is `A = 2 × 0.9 × h + 0.9 × top width`. Use `ceil(100A)` spray clusters and 0.4 of that count, rounded up, for shag. Each has 4 triangles. Stems and interior take 608 triangles.

| Height × width, m | Sprays | Shag | Triangles |
|---|---:|---:|---:|
| 1.2 × 0.7 | 262 | 105 | 2,076 |
| 2.2 × 1.2 | 473 | 190 | 3,260 |
| 3.0 × 4.0 | 857 | 343 | 5,408 |
| 6.0 × 4.0 | 1,354 | 542 | 8,192 |

The largest accepted size is therefore 6.0 × 4.0 m at the tree framework's limit of 8,192. A wider row uses two parallel lines of stations. An end face uses the same density on its own area, limited to 8,192 triangles. A 2.2 × 1.2 m end needs 1,268. Where the limit applies, enlarge the sprays so that the covered area stays the same.

Use the tree framework's three levels of 8,192, 2,048 and 8 triangles. Detail levels returns a whole batch to full detail when its parts choose different levels. So register each run as one part with its own batch key, and split a run of more than 17 stations into parts of at most 17. A part of 17 stations and two ends is 19 pieces. Allow at most two parts at full detail and four at the middle level. The worst planned view has 12 parts, or 228 pieces. That is 38 × 8,192 + 76 × 2,048 + 114 × 8 = 467,856 triangles, under a limit of 500,000 per pass. The other 32,144 are for snow and burlap. If more pieces need full detail to look the same, report the shortfall. Never lower the visible quality to meet the count.

Draw at most 16 batches per pass: 12 parts, each with foliage and wood in one material, and four shared batches for snow and burlap, which have one level. Textures are three 1,024-pixel maps at about 1.4 MB each and one smaller burlap set, with a limit of 6 MB in video memory. Extra frame time must be at most 1.5 ms at the 95th percentile on Ralph. These limits are chosen as a small part of the shared budget, and none has been measured. Before building the middle level, measure one 17-station hedge at full detail on Ralph and report its frame time.

## Milestones

```json
[
  {"title":"A solid cedar hedge on Shakespeare Drive","goal":"Build the cedar station parts, size and end rules, collider, the old-box filter for streamed and built spans, rollback, and the test controls, and show the Shakespeare Drive row in summer."},
  {"title":"Crisp, soft, overgrown, browned and gappy hedges","goal":"Add station condition, upkeep, yearly growth, trimming dates, cultivar colours, openings a player can see and walk through, and sight through thin foliage in perception."},
  {"title":"Snow load, lean and winter burn","goal":"Add snow catch, shedding, lean, recovery, splayed stems, winter bronze and brown faces from the shared weather and season services."},
  {"title":"Burlap screens and wraps","goal":"Add stakes, burlap, twine, seasonal dates, clear access and the protection hook for hedges."},
  {"title":"Trimming, brushing and hiding","goal":"Accept cuts from yard tools, save them, add foliage contact and falling snow, and register hiding, landscaping, habitat and flattening hooks."},
  {"title":"Matching detail levels within budget","goal":"Add middle and far detail that match full detail in every state, and prove the triangle, draw, memory and frame-time limits."},
  {"title":"Cedar hedges surveyed across both cities","goal":"Survey every current map tile in Waterloo and Kitchener, publish all accepted rows, retire adopted old boxes and report every gap."}
]
```

## Acceptance checks

The expected values below come from the data and formulas in this spec. None has been run in the game. No hedge fixture, control or capture case exists today, so each check needs its milestone's controls. Unless a check says otherwise, use a capture harness case at 960 × 540 with fixed cameras, which have a 56 degree vertical field, `when` set to `2026-07-16T13:00:00-04:00`, sky Clear and seed 12345. A date in January to early March or from November uses −05:00. Set `wind(0)` and `walk.phenologyQA.setDepartures(0, 0)`. Replacing `Date.now` does not set the game date. Positions are (east, south) metres, and camera positions are (east, height, south). Angles are yaw then pitch in radians, with west and down positive.

In every case the player stands at (−497.5, 738), outside both views. The **front view** is a fixed camera at (−496, 8.29, 734), angles 0.3 and 0, which is 1.62 m above the ground. The **wide view** is a fixed camera at (−497.5, 28, 730), angles 0.0950 and 1.1624, almost above the south end. An 11.93 m tree stands at (−502, 738), so do not look at the hedge from further south: its crown could be in the way. The **fixture** is `prepare('shakespeare', {height: 2.2, width: 1.2})`.

1. **Milestone 1, front view.** Prepare the fixture. The south end stands on ground at 7.219 m. Expect its base from x 320 to 423 at y 371 to 380, and its top from x 334 to 407 at y 156 to 162, each within 16 pixels for spray edges. The east face runs back to about x 599 at the north end. The top must be narrower than the base. No box edge, floating spray or view through the row may show.
2. **Milestone 1, wide view.** With the same fixture, expect 17 stations, because floor(15.61/0.90) = floor(17.35) = 17. The first centre is (−498.02, 714.25) and the last (−498.57, 728.64). The middle of the top runs from about pixel (450, 467) at the south end to (503, 97) at the north end. It stays between the two houses and touches neither.
3. **Milestone 1, collision edge.** From (−496.0, 721.4) walk west for 3 s. The core is max(0.54, 1.2 − 0.3) = 0.90 m wide, so the player's centre must stop about 0.45 + 0.29 = 0.74 m from the axis, near x −497.55, within 0.03 m. Release the fixture, call `fail('collider')` and prepare it again. The published counts must stay at zero, with no orphan mesh or collider. Then call `adopt` on the 13.48 m hedge record. Its streamed boxes and line colliders must go to zero, and come back when it is turned off or its new collider fails.
4. **Milestone 1, real size.** Prepare the real size, 4.0 m wide and estimated at 3.0 m high. In the front view the end's base must run from about x 218 to 566, and its top edge from about (234, 100) to (539, 56), within 20 pixels. In the wide view the top's corners are near (395, 459), (502, 474), (464, 80) and (544, 88). Compare the outline from above with layers 43 and 44. The ends must match within 0.5 m.
5. **Milestone 2, front view of each state.** Set the five states in turn. Expect the density and brown ranges in the condition table and five clearly different silhouettes. With q at 75, 40, 25 and 10, expect crisp, soft, overgrown and browned. With 74.9, 39.9, 24.9 and 9.9, expect soft, overgrown, browned and gappy.
6. **Milestone 2, growth over dates.** Use a crisp fixture. Just before the trim on 20 June expect a top shag of 0.23 m, just after it 0, and on 1 August 0.043 m, each within 0.005 m. Look from the wide view on all three dates. The recorded top height must not rise.
7. **Milestone 2, gap edge.** Set the gappy state and force station 8, centred at (−498.29, 721.44), to be missing. The run must report round(17/6) = 3 missing and 14 drawn. From (−496, 721.44) with yaw π/2, the house to the west must be visible through the opening. Walk west. The player must pass, because 0.90 − 0.58 = 0.32 m is left. Repeat from (−496, 719.65) at station 6 while it is present. The player must stop. Then use the existing `walk.perception.probe` in live mode, from an observer at (−496, 721.44) to a point at (−500, 721.44), both 1.58 m above the ground. Its ray list must show no outdoor layer through the gap, a `wall` with station 8 restored at D 0.5, and `leaves` at D 0.49.
8. **Milestone 3, snow in the front view.** With `when` on 15 January 2027 at 13:00, use `load` to set 0, 6 and 12 mm. This check does not need the snow service. When that service exists, compare a hedge replayed to 1 February with one stepped there hour by hour. They must match exactly. For height 2.2 m expect leans of 0, 5.2 and 14.6 degrees and sideways movement of 0, 0.10 and 0.28 m, within 0.02 m. At 12 mm expect a cap 0.12 m deep at 100 kg/m³.
9. **Milestone 3, tall hedge from the wide view.** Prepare height 6.0 and width 1.32 with 12 mm. Expect 35 degrees, 1.72 m sideways and a drop of 0.54 m before obstacle limits. No stem may enter either house. Clear the load, then use `date` to move 6 hours on. Expect 3.5 degrees, within 0.5, which is the last tenth. On 1 May expect 0 unless a stem is splayed.
10. **Milestone 3, burn edge.** At severity 1 on 15 April 2027 expect burn of 0.34 on the west face, 0.37 on the south end and 0 on the east face, within 0.01, read from `counts`, because the west face is hidden in the front view. Move `date` to 30 June. All must be clear. Force salt on the west face. Expect 0.84 on its lowest 1.2 m, still brown on 30 June. Run a second case whose `when` is 15 April. The state must match one stepped there from 1 February exactly.
11. **Milestone 4, burlap in the front and wide views.** On 1 December 2026 set a wrap on the fixture. Expect 10 stakes on each long side at a spacing of 1.73 m, each 2.35 m tall, with twine at 0.33, 1.10 and 1.87 m. The top is open. Leaves must not pass through the cloth. With 12 mm of snow the plants lean no more than 0.15 m.
12. **Milestone 4, date and access edge.** Set the lot's dates to 15 November and 10 April. Expect no burlap on 14 November and 10 April and burlap on 15 November and 9 April. Add a test gate 0.90 m wide on the east side. No stake, panel or twine may enter its swing.
13. **Milestone 5, trim in a normal view.** On 1 July on an overgrown fixture, call `trim` with the swept shape of a 0.60 m trimmer, because yard tools have no code today. Sweep it once along 6 m of the east face. Expect 3.6 m² accepted after 12 s, shag of 0 there and unchanged foliage elsewhere. Send the same receipt again and expect no change. Reload the save and expect the same face. See it from the wide view too.
14. **Milestone 5, cut and contact edges.** A cut 0.31 m past the trimmed face must expose brown wood that is still brown after `date` moves on one year. A 26 mm side shoot must be refused by the hedge trimmer and accepted by loppers. Loppers must refuse a 68.4 mm upright stem. With 8 mm of snow, touch one station. Expect 4 mm left there and 8 mm on its neighbours. Touch again after 1 s and expect 4 mm.
15. **Milestone 5, hooks.** The 2.2 × 1.2 m fixture must produce valid hedge spot records, and must register them if hiding spots has been built. At 1.79 m high, or 0.99 m thick, it must produce none. Set flattening of 0.71 on one station. Its core must be gone and the others must remain. Dispose of the caller and expect the core back.
16. **Milestone 6, reduced against full detail.** In the front view, the wide view and at the distance of each switch, capture full and automatic detail in the same frame state. Do this for crisp, gappy, overgrown, 12 mm of snow and burlap. Require zero changed coverage pixels and a difference of at most 1 of 255 in any channel. Also walk from (−497.5, 738) to (−497.5, 760) and back. No switch may be visible.
17. **Milestone 6, performance.** Today the budget runner accepts only the cases `budget-quad` and `budget-shops`, listed in `tools/things/performance-budget/cases.mjs`. This milestone writes a capture block named `cedar-street`, adds it there and gives it its own expected start values. The scene has 12 copies of a 6.0 × 4.0 m, 17-station hedge, each with two ends. On Ralph, alternate runs with and without the hedges. Require at most 500,000 triangles per pass (planned 467,856 before snow and burlap), 16 draws per pass, 6 MB of textures and 1.5 ms of added frame time at the 95th percentile. Repeat with snow and burlap, using the same limits.
18. **Milestone 6, release edge.** Call `cycle(20)` to load and release the Shakespeare run 20 times. Mesh, collider, texture and subscription counts must return to their first values each time.
19. **Milestone 7, coverage report.** Every one of the 141 current tiles must have a finished result, starting with the 52 that hold houses. Accepted stations must equal drawn plus missing stations. The spring-brown way 848062306 must appear as rejected if its tile is present. Unseen ground must be listed as a gap and have no hedge.
20. **Milestone 7, normal and wide views.** From the report, visit one accepted run in each class and city that has one. Stand 5 m from it at eye height, then use a camera 20 m up and 30 m back. Compare position, ends and gaps with the dated evidence, to 0.5 m. Record any class or city with none.
21. **Milestone 7, old boxes edge.** For every adopted old hedge record, expect zero old boxes and zero old line colliders. The other old records keep both. The hedge count in the map data must stay at 5, and the navigation coverage tool and the tests `arts-furniture`, `camera-stem`, `park-flora`, `terminal` and `world-streaming` must pass. If no old record has an accepted species, expect all five to keep their boxes, and use `adopt` for the zero case.

## Out of scope

- Freestanding white cedars and rows above 6.0 m belong to `tree-eastern-white-cedar`.
- Boxwood, yew, privet, burning bush and all hedges of unknown species belong to `formal-hedges`.
- Burlap on other plants belongs to `winter-plant-protection`, and flattening by vehicles to `destructible-vegetation`.
- Ladders, trimmer handling, landscaping jobs and pay belong to their own items.
- Fences and gates beside or inside a hedge belong to `yard-fences-and-gates`.
- This item does not simulate pests, watering or disease.
