# Perennial beds

## Summary

Yard and campus flower beds hold nine recognisable perennials: hosta, daylily, black-eyed Susan, coneflower, peony, sedum, feather reed grass, lavender and bearded iris. Each comes up in April, flowers in its own real weeks, turns in autumn and leaves its own winter remains. A player who knows gardens can tell the month from a bed.

The game now has two generic flower plants. `src/park-planting.ts` draws one leaf rosette with violet, cream, pink or blue heads. `src/west-gardens.ts` draws a five-leaf tuft with flat square petals. Neither names a species. The first keeps its foliage all year. It shows flowers when the `snowpack` uniform is below 0.26 and either the month is April to October or the vertical part of the sun direction is above 0.49. Its whole garden is hidden when the player is 129 m or more away to the east, west, north or south. The second never changes. This item replaces both in the beds listed under Interfaces.

[Vegetation placement rules](vegetation-placement-rules.md) will decide where beds and clumps are. It is a spec only today: there is no `src/things/vegetation-placement-rules`. [Seasonal phenology](seasonal-phenology.md) decides growth and dates. This item chooses the kind of plant where no survey names it, and owns the models, the flower heads, the winter remains, the autumn and spring cuts and the way plants bend when touched.

A good version shows clumps in drifts of one kind, flower heads opening and fading one by one, and brown cones standing in snow beside bare mulch where the hostas were. A bad version scatters mixed plants like confetti, switches a whole bed on in one frame, or shows a July border in January.

## References

All pages were read on 24 December 2026, some only as search extracts, which are marked. No page gives a dated survey of one Waterloo bed, so the choice of plants in any particular bed is inferred.

1. [Royal Botanical Gardens, Peony](https://www.rbg.ca/gardens-trails/by-experience/whats-in-bloom/peony/), Hamilton. Peak weeks were 4 June 2024, 12 June 2023 and 8 June 2022, and the page says dates vary greatly between years. This supports the peony peak of 10 June.
2. [Urbanicity on the RBG iris and peonies](https://urbanicity.com/hamilton/city/2021/06/stunning-iris-and-peonies-are-now-in-full-bloom-at-royal-botanical-gardens), June 2021, search extract. Irises flower over several weeks from late May to mid-June.
3. [Grobe's Nursery, Spring to fall perennial colour](https://www.grobenursery.com/spring_to_fall_perennial_colour), Breslau, beside Kitchener. Bearded iris and peony flower May to June, and daylily in July and August.
4. [Simcoe County Master Gardeners, Colour from spring to fall](https://simcoecountymg.ca/colour-from-spring-to-fall/). It gives the same order for iris, peony and daylily.
5. [Kitchener Horticultural Society, August garden tour](https://www.kitchenerhs.ca/wp-content/uploads/2023/08/aug-garden-tour.pdf), 2023. The front yard at 145 Shanley Street has daylilies and hostas in place of grass, and 163 Louisa Street has very large hostas in front. One owner describes earlier beds with "little in them and lots of red mulch".
6. [Toronto Master Gardeners, Putting the garden to bed](https://www.torontomastergardeners.ca/gardeningguides/putting-the-garden-to-bed-a-toronto-master-gardeners-guide/). Ornamental grasses, sedum, black-eyed Susan and purple coneflower stay up for winter. Hosta and daylily leaves are removed once frost has blackened them.
7. [University of Wisconsin Extension, Feather reed grass 'Karl Foerster'](https://hort.extension.wisc.edu/articles/feather-reed-grass-calamagrostis-x-acutiflora-karl-foerster). Leaves reach 2 to 3 feet (0.61 to 0.91 m) and flower stalks 5 to 6 feet (1.52 to 1.83 m). Plumes go from green through rosy pink to golden tan, stand all winter and are cut in late winter or very early spring.
8. Missouri Botanical Garden, search extracts: [coneflower](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=c580) is 0.61 to 1.52 m tall and its dead stems and blackened cones stand well into winter. [Black-eyed Susan 'Goldsturm'](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=i780) is 0.61 to 0.91 m with heads 76 to 102 mm wide. [Sedum 'Autumn Joy'](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=f560) is 0.46 to 0.61 m, with flat heads 76 to 152 mm wide that go from pink through rose-red to rust and last into winter.
9. Missouri Botanical Garden, search extracts: [hosta 'Francee'](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?taxonid=248653) makes a mound 0.53 m tall and 0.91 m wide with pale lavender flowers. [Peony 'Sarah Bernhardt'](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=q400) is 0.76 to 0.91 m tall and wide and dies to the ground after frost. [Bearded iris](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=f471) is 0.61 to 0.91 m. [Daylily 'Stella de Oro'](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=d160) has yellow flowers 70 mm wide.
10. [Walters Gardens, lavender 'Hidcote'](https://www.waltersgardens.com/variety.php?ID=LAVHI), search extract. The wider search gave 0.30 to 0.45 m tall, 0.45 to 0.60 m wide, grey-green evergreen leaves and flowering from June for three to four weeks.
11. [University of Waterloo, Grounds](https://uwaterloo.ca/sustainability/operations/grounds). Campus beds are weeded by hand and with hot water, without pesticides. The page names gardens but lists no species, so campus plant choice stays inferred.

## Player experience

In late April the player passes a front bed and sees mostly mulch, with red peony shoots and rolled hosta tips. By the first week of June irises stand open and the first peonies have split. In mid-July the hostas carry pale bells, the daylilies are full, and a few coneflowers have opened. In August black-eyed Susans turn a whole drift yellow. In September they thin out while sedum turns rose.

In late October hosta leaves are yellow and then flat. By January a campus bed shows tan grass, black cones on stalks and rusty sedum heads above the snow, with bare gaps between them. In early April the stalks are gone, cut to stubs before the new shoots.

The player can walk through a bed. Leaves part around the legs and rise again. No prompt, marker or control is added. Wind moves flowers and grass, and heavy rain bows the peonies.

## Behaviour and numbers

### Dates

Register nine records with the installed service, owner `perennial-flower-beds`. Prefix every key with `bed-`. A record that reuses its base's key, for example key `iris` with base `iris`, is rejected as a cyclic base by the current `resolveRecords`. I resolved the nine records below against the current catalogue in Node and all nine passed its validation.

The service stores each record as `owner/key`. Read the first row with `plant('perennial-flower-beds/bed-iris')` and `ground('perennial-flower-beds/bed-iris')`. The bare name `bed-iris` throws. The tables below use the short names.

Peaks are those of [seasonal phenology](seasonal-phenology.md). The built-in windows run only 7 days each side of the peak, so this item supplies longer ones with its own `provenance` text, so that they are not reported as the base record's evidence. Starts and ends are chosen to match the months in references 2, 3, 7, 8, 9 and 10, shortened at the early end because Waterloo is colder than St. Louis.

| Key | Base | Flowers start | Peak | End |
| --- | --- | --- | --- | --- |
| `bed-iris` | `iris` | 22 May | 1 June | 15 June |
| `bed-peony` | `peony` | 30 May | 10 June | 24 June |
| `bed-lavender` | `lavender` | 18 June | 5 July | 1 August |
| `bed-daylily` | `daylily` | 25 June | 15 July | 25 August |
| `bed-hosta` | `hosta` | 1 July | 15 July | 15 August |
| `bed-coneflower` | `coneflower` | 1 July | 25 July | 5 September |
| `bed-black-eyed-susan` | `black-eyed-susan` | 15 July | 8 August | 25 September |
| `bed-sedum` | `sedum` | 20 August | 10 September | 10 October |
| `bed-feather-reed-grass` | `ornamental-grass` | 10 June | 1 July | 20 July |

Eight records keep the base bed dates: new growth 20 April (B), full 1 June (F), first yellow 25 September (C), all yellow 15 October (P) and leaf loss complete 1 November (E). Feather reed grass starts early, so its own chosen dates are 10 April, 10 June, 20 September, 30 October and 15 November. The service moves each date by up to 4 days for a warm or cold year.

Read `G` (growth), `K` (yellowing), `D` (leaf loss) and `flower` (0 to 1) from `plant(key)`. Leaf height is the full height × G^0.7, chosen because these plants gain height early. It gives 0 at G = 0, 0.62 at G = 0.5 and 1 at G = 1.

The service works by calendar year. G, K and D are all 0 from 1 January until B, and all 1 from E to 31 December. A plant that used the raw values would lose its winter form at New Year. Before B, therefore, use the previous year's finished growth, with G = K = D = 1, together with the cuts below. New leaves start at B, after every spring cut. Two kinds differ:

- Lavender is evergreen. Its leaves stay at full height all year and ignore G and D.
- Grass leaves ignore D. They stay upright and tan until the spring cut.

Flower stems rise over the 14 days before the flower start, chosen as a common time for scapes to extend. Stem height is the flower height × clamp((position − start + 14 days) / 14 days).

### Heads

A clump has H flower heads. Head h, from 0 to H − 1, has the fixed rank r = (h + u) / H, where u is the clump's seeded number in [0, 1). Its opening is

`open = clamp((flower × 1.04 − r) / 0.04)`.

At flower 0 every head gives 0. At flower 1 every head gives 1, because r is below 1. Between them the number of heads at least half open is H × (flower × 1.04 − 0.02), rounded down or up. The 0.04 is chosen so that one head takes hours to open and none pops. Before the peak an unopened head is a bud. After the peak it is spent.

### Plants

Sizes are for a mature clump and are chosen within or close to the cited ranges. Hosta, peony and iris are slightly smaller or narrower than their cited garden sizes to suit 0.60 m spacing. The daylily height is chosen for a common taller kind than 'Stella de Oro'. Head counts are chosen for a clump that reads as full at 3 m. Each clump scales by 0.88 to 1.08 from its seed, chosen to break up repeats.

| Plant | Leaf height, m | Flower height, m | Width, m | Heads | Flower colour |
| --- | --- | --- | --- | --- | --- |
| Hosta | 0.45 | 0.70 | 0.70 | 5 scapes | pale lavender #b9a9d0, white in 1 drift of 4 |
| Daylily | 0.50 | 0.75 | 0.60 | 8 | gold #f0b323, tawny #d8722a in 1 drift of 3 |
| Black-eyed Susan | 0.45 | 0.70 | 0.50 | 14, 80 mm | #f2b51d with cone #3a2418 |
| Coneflower | 0.55 | 0.95 | 0.50 | 10, 90 mm | #c2659b with cone #8f4a22 |
| Peony | 0.70 | 0.80 | 0.80 | 8, 130 mm | #e7a3b8, white or crimson by drift |
| Sedum | 0.45 | 0.50 | 0.50 | 10, 110 mm | bud #a9b98a, open #c9788a, spent #8c3f35 |
| Feather reed grass | 0.80 | 1.50 | 0.60 | 24 plumes, 220 mm | #a77f7c, spent #c9a868 |
| Lavender | 0.30 | 0.45 | 0.50 | 40 spikes, 50 mm | #6b5aa5 over leaf #8f9c86 |
| Bearded iris | 0.60 | 0.80 | 0.35 | 4 | #6a4b9c, yellow or white by drift |

Leaves may overlap a neighbouring clump. Scale down a clump whose leaves would pass more than 0.10 m beyond the bed edge, chosen so plants soften an edge without filling a walk. Keep flower height under 0.90 m within 3 m of a driveway, matching the height rule in the [residential lawns](residential-lawns.md) spec. At the sizes above this rules out coneflower and feather reed grass there.

### Which plant goes where

Use a species named by the placement evidence without change. For an unnamed slot, choose as follows and mark the choice inferred.

1. A bed is shaded when at least half its slots lie under a standing tree crown or within 3 m of a north-facing wall. The limits are chosen.
2. Draw a palette of `clamp(ceil(slots / 12), 1, 5)` kinds without replacement from the table below. The seed is the 32-bit FNV-1a hash of the bed's stable key passed to `random` in `src/geo.ts`.
3. Sort slots by south then east coordinate. From the first empty slot, fill a drift with it and its nearest empty neighbours, 3 to 9 clumps, `3 + floor(7 × random)`. Give the drift one kind from the palette, different from the previous drift when the palette has two or more. A remainder below 3 joins the previous drift.
4. A kind with flowers above 0.80 m needs every clump at least 0.90 m from a walk. If it fails, take the next palette kind, and finally the shortest.

| Bed | Weights, total 100 |
| --- | --- |
| Yard, sun | daylily 20, black-eyed Susan 15, coneflower 15, peony 15, sedum 10, grass 8, lavender 7, hosta 5, iris 5 |
| Yard, shade | hosta 80, daylily 20 |
| Campus or institution, sun | daylily 25, grass 25, black-eyed Susan 15, sedum 15, coneflower 10, lavender 5, iris 3, peony 2 |
| Campus or institution, shade | hosta 75, daylily 25 |

The weights are chosen. Peony and iris are higher in yards because households keep old plants. Grass and daylily are higher on campus because large mown sites favour plants that need one cut a year.

### Autumn, winter and spring

During K, leaves go from green to the winter colour in the Art direction table. During D, hosta, daylily, peony and iris leaves sink to a flat mat 0.04 m high, by `height × (1 − D)`. Standing stems do not sink.

| Plant | Left over winter |
| --- | --- |
| Coneflower, black-eyed Susan | Dry stems with dark cones and no petals |
| Sedum | Dry stems with rust-brown flat heads |
| Feather reed grass | Tan leaves and plumes, upright |
| Lavender | Grey-green cushion with a few bare spikes |
| Peony | Eight cut stalks 0.05 m high |
| Iris | Leaf fan cut to 0.15 m |
| Hosta, daylily | Nothing above the mulch once cleaned up |

- **Autumn cleanup.** Flat leaves are removed and peony and iris cut on 5 November plus `floor(15 × seed)` days, so 5 to 19 November. The dates are chosen to follow the latest possible E of 5 November. One yard bed in four is left uncleaned and keeps its flat brown mat until spring. One in four cleaned yard beds also cuts its standing stems to 0.10 m. Campus beds always keep standing stems. The shares are chosen for variety.
- **Standing height.** Dry stems lose 20% of their height in a straight line over 160 days from E, then hold. The amount is chosen for snow and wind damage. On 15 January, 75 days after 1 November, the factor is 1 − 0.2 × 75 / 160 = 0.906, so a 0.95 m coneflower is 0.86 m tall. Grass has its own E of 15 November, so its factor that day is 1 − 0.2 × 61 / 160 = 0.924.
- **Spring cut.** Grass is cut to 0.15 m, as in reference 7, on 20 March to 3 April. The earliest possible B is 6 April. Other stems, lavender's bare spikes and old mats are cleared on 1 to 14 April, before their earliest B of 16 April. The lavender cushion is not cut.
- **Seeing a cut.** A due cut waits until the bed is outside the camera view or at least 60 m from the camera. It then applies to the whole bed. If the bed stays in view, the cut stays pending. Loading, travelling and skipping time apply all due cuts at once. A skip is any clock change that is not an ordinary `tick`, which includes `clockQA.pin`. The test parameter `hold` makes pins count as ordinary time, so that waiting can be tested. If the plants must reach B with a cut still pending, apply the cut then: old and new growth never overlap.

### Weather, water and contact

- **Wind** uses the shared plant motion, which grows with height squared, so models must be in metres.
- **Snow** has no thickness in the game today. `surface-weather-layer` only colours the ground and other materials, so nothing covers the foot of a stalk. This item hides model parts lower than the sampled `snowDepthM` above the root. Sample once per bed. For white tops, set the clump material's role to `plant` in the exported `roles` map of `surface-weather-layer/shader.ts`, which already whitens faces by their upward slope. Without a role the material is treated as `generic`. Do not add a second white layer. Grass leans by up to 12 degrees at 0.15 m or more, which is chosen.
- **Rain** bows open peony heads by up to 35 degrees in proportion to wetness, and they rise as it dries. This is chosen from their heavy double flowers.
- **Dry weeks.** Read stress S from `ground(key)` with the full key. A watered slot passes its own `irrigationMm` in the third argument. Stems and leaves droop by 25 × S degrees, and leaf colour moves 40% × S towards #a59a62. Sedum, lavender and grass take one quarter of that. With 20 mm of water S is 0, and with 5 mm or less it is 1 in high summer.
- **Contact.** Plants have no solid collider, so a person's body, speed and footing do not change. Parts within 0.35 m of a leg bend away by up to 60 degrees and recover with a time constant of 0.5 s, so 5% remains after 1.5 s. Use the nearest 8 people or animals. A vehicle wheel presses clumps to 0.10 m high. They recover after 6 game hours unless `destructible-vegetation`, which is not built, records lasting damage. The wheel receives no force. All these strengths are chosen. Pressed clumps are not saved, so a reload stands them up.
- **Where contact positions come from.** The feature context gives `player` and `people`. Use `people.selected`, the residents drawn now, at most 43 or 26 on a phone. It is only a list of positions here and needs no conversation. The context has no traffic or pets. `worlds` in `src/things/resident-model/bodies.ts` maps the crowd to `traffic`, whose `cars` and `playerCar` have a centre and heading but no wheel positions, and to the dog walk's state, which has no position. Milestone 3 must therefore add a small `contacts` hook in `src/main.ts`, stored in a WeakMap by crowd before `host.start()`. It returns the walked dog from `pets.at(pets.s.t)` while a walk is active, and four wheel points for each nearby car, worked out from its centre, heading and body size. Other animals join when their owners supply positions.

## States and edge cases

| State | Expected result |
| --- | --- |
| Loading | Start the model load in `setup` but do not await it there: a rejected `setup` stops every feature and the game does not start. Keep the old bed plants visible until every model needed by that bed is ready, then swap plants in one frame. |
| A model or texture fails | Catch the error inside this item. Keep that bed's old plants. Record one error with the bed key. Retry once on the next area load. Never mix old and new plants in a bed. |
| A bed gets no clumps, or is a raised pot or planter | Keep its old plants. |
| No support for one slot | Leave out that clump, count it as unavailable and draw the rest. Never float or bury it. |
| Placement data absent | Use only the adapted existing beds. Do not scatter plants elsewhere. |
| Phenology absent or failed | It is required, and it is installed today. If its folder were removed, the feature host would report a missing dependency and the game would not start, so there is no fallback to old plants for this case. |
| This item's `update` throws while running | The host stops this item and anything that requires it. Cleanup restores the old plants. |
| Time skip or date change backwards | Recalculate from the target date. There is no replay and no stored bloom state. |
| New Year | Standing height counts from the previous year's E. Read it once with `at(epoch)` for the previous December and keep the number, because the service caches only one past date. Height, colour and cuts must not jump on 1 January. |
| Bed changed by `plantingChanged` | Rebuild that bed only. Unchanged slot keys keep their kind, scale and ranks. |
| Area unloads while loading | Cancel by signal. A late result is disposed and never attached. |
| Feature stops | Restore every old draw, unregister records and listeners and release all GPU memory. Starting again gives the same plants. |
| Bed with 1 or 2 slots | One drift of that size. |
| Two owners claim a bed | The placement recipient wins. A reserved bed draws nothing here. |
| Player crouches in a bed | Leaves bend and plants never hide the whole camera view. Fade parts within 0.25 m of the camera with a dither. |

There is nothing to save. Kind, rank and cut dates come from stable keys and the date. An owner that digs, plants or waters a bed keeps its own save data and supplies it again through `override`.

## Interfaces

Put code in `src/things/perennial-flower-beds/` with `index.ts` and `thing.ts`, Blender scripts and tools in `tools/things/perennial-flower-beds/`, and GLB and KTX2 files in `public/assets/things/perennial-flower-beds/`.

### What this item reads

- `seasonal-phenology`, which exists: `register`, `plant`, `ground`, `at` and `subscribe`. Its listeners run one after another inside the clock update, for every new instant, and their errors are swallowed. Return early unless the position moved by 1/24 day or the year, offsets or registered records changed. Otherwise only mark the beds as changed, and do the work in this item's own `update`.
- `vegetation-placement-rules`, which is not built. Its spec offers `query(rect, signal)`, which resolves to a handle. The handle, not the service, has `revision`, `slots('perennial-flower-beds')` and `release()`. Copy what is needed and release it. The service has `fit(slot, level)` and `plantingChanged`. After a change, query again instead of using slots from an old revision. Clumps are 0.60 m apart with a 0.25 m root envelope, and grass masses 0.90 m and 0.40 m. This item sizes leaves beyond the envelope but never moves a slot.
- `wind-field` through `plants` in `foliage.ts`. It takes a `MeshLambertMaterial` and puts a `plantWind` attribute on each instanced mesh's geometry, which it disposes on release. Give every instanced mesh its own geometry. For a mesh that casts shadows it also installs its own depth material, which knows nothing of hidden parts. See Shadows under Art direction.
- `environment-state` for wetness, `surface-weather-layer` for snow depth, `level-of-detail`, `world-streaming`, `asset-pipeline` and `material-library`.

Make `requires` a getter, as in `src/things/seasonal-phenology/thing.ts`. It always lists `seasonal-phenology`. It adds `vegetation-placement-rules` and each other service only when `catalogue()` contains it. A missing required ID stops every feature and the map, and `ctx.get` throws for an ID that is not listed.

### What this item offers

None of the callers named here is built today, and most have no spec yet. Each function must reject an unknown slot key, plant kind or field with an error, never ignore it.

- `beds(rect)` returns bed key, slots, kinds, confidence and season state.
- `state(slotKey)` returns kind, leaf and flower height in metres, open and spent head counts, winter form and stress. `insects-and-small-creatures` uses open heads to place bees and butterflies.
- `override(owner, slotKey, {kind, empty, cutAt, irrigationMm})` returns a remover. One owner may hold a slot at a time, and a second gets an error. `hobby-gardening`, `yard-and-driveway-work` and `job-landscaping` use it to plant, clear, cut and water.
- `press(slotKeys, instant)` lays clumps flat. `destructible-vegetation` calls it and owns permanent damage.
- `plants(kind)` gives models and materials without placement. `residential-lawns` uses it in place of its five stand-in plants. `rockway-gardens`, `waterloo-park-gardens` and `seagram-lofts-and-barrel-warehouse-park` can use it in their own layouts.
- `brushed` fires at most 4 times a second with kind, position and speed, for a sound owner. Send it after the plants are updated, and catch each listener's errors. This item plays no sound.

### Existing beds and callers

| Source | Callers | Change |
| --- | --- | --- |
| `planterBeds` in `src/park-planting.ts` | `west-luther-garden.ts` (Atrium garden), `west-luther-sun.ts` (Sunshine Centre flower beds), `west-villa-court.ts` (Garden Court), `west-villa-gardens.ts` (Front gardens) | Each call draws a whole garden as one group with one random sequence. Keep that. Record which instances belong to each bed. To retire a bed, give its instances zero-scale matrices in the leaf, bloom and stem meshes, and write the saved matrices back to restore it. |
| `planting` in `src/west-gardens.ts` | `arts-quad.ts`, `west-grebel-site.ts`, `west-health-site.ts`, `west-jerome-site.ts`, `west-renison-ramp.ts`, `west-renison-site.ts`, `west-united-site.ts` and `villageGardens` in the same file | It draws through `site.add` into merged 56 m cells. Use `site.addOwned`, which already exists and returns a remover, and keep the draw function. The remover retires one bed. Calling `addOwned` again with the same function restores it with the same seeded shapes. |
| `planting` in `src/park-planting.ts` | `src/park-flora.ts` | No change. `waterloo-park-gardens` owns the Victorian and Butterfly Gardens, and `tests/park-flora.test.mjs` checks their group names and child order. |
| `bankFoliage`, `clippedShrubs`, yews and arbour vines | Several | No change. They are not perennials. |

Do not hide an old `planterBeds` group by setting `group.visible` from outside. `flowerGroup` sets it again on every frame.

`addOwned`'s remover throws away the whole cell mesh, including benches and lamps in it, and the cell is rebuilt only at the next site refresh, up to 0.133 s later. The retire function must call `site.updateCells` with the player's position in the same step, or the cell blinks. Retire all beds of one cell together, because every rebuild redraws the whole cell. Its cost was not timed.

**Reaching the beds.** The feature context has no `site`. `CampusProps` is built in `src/main.ts` before the features start, so keep a list there: `src/things/perennial-flower-beds/sources.ts` exports a WeakMap by `Physics`, the pattern `parkDogs` uses in `src/things/damage-model/animals.ts`. `planterBeds` and `planting` add `{key, ring, place, level, planter, retire, restore}` to it. The item reads it through `ctx.physics`. This file must import nothing from `thing.ts`.

The adapter lays a 0.60 m square grid over a ring in its source coordinates, starting 0.30 m inside the smallest coordinates, and keeps points inside the ring and at least 0.25 m from its edge. Its keys look like `sunshine-centre/2/17`. Source coordinates are the plan's own, before `vPoint` or another transform turns them into world metres. `planterBeds` receives world rings today, and the same grid on those gives 68, 56, 222, 172, 19 and 106 clumps at the Sunshine Centre instead of the counts below. Callers must therefore pass the source ring and its transform (`place`) as well. When the placement service returns the same physical bed, use that record, and map old keys once.

**Planters stay as they are.** They are out of scope and some are too small. The 2.769 × 0.433 m Atrium planter gets 0 clumps. The Garden Court pots, 0.577 × 0.575 and 0.623 × 0.633 m, would get 1 each, high on lamp posts. The caller sets `planter` for these, for the raised Atrium beds and for the framed boxes in the Front gardens. For any other bed the adapter keeps a level supplied by the caller.

`tests/west-luther.test.mjs`, `tests/west-villas.test.mjs` and `tools/west-villas.mjs` cover these sites, and `tools/west-luther.mjs` paints soil from `sunBeds`. `tests/world.mjs` builds the real `CampusProps`, so the list must work without a running feature. Keep all exports and colliders. `tools/things/seasonal-phenology/readers.mjs` probes this item with `hosta`, so keep the base key working.

### Test control

Milestone 1 adds all of this except `stress`, `cleanup` and `hold`, which come with the milestone that uses them. Nothing here exists today. Under loopback with `?qa`, expose `walk.perennialsQA`, which needs a getter in the `walk` object in `src/main.ts` like `phenologyQA`. When `__take` is in `window`, register a capture fixture `perennial-flower-beds` with parameters `{layout, stress, cleanup, hold}` through `registerCapture`. An unknown parameter or value is an error. Layout `planted` uses normal choice. Layout `nine` fills Sunshine Centre bed 2 with nine equal blocks in table order: hosta, daylily, black-eyed Susan, coneflower, peony, sedum, grass, lavender, iris. Its readiness gate is `perennial-flower-beds/beds`. It opens when models are resident, kinds are set and the plants of the current date are drawn. Wait in the adapter's `ready`, not in `prepare`: the harness prepares fixtures in name order, so this one is prepared before `seasonal-phenology` sets its dates, and `ready` runs after all of them. `count(bed)` returns clumps and heads by kind and state for the whole bed, in view or not. `full(true)` forces full detail. `enable(false)` runs this item's own cleanup, including restoring the old plants, and `enable(true)` sets it up again. It is needed because the feature host can only stop and restart all features together. The checks below mean this when they stop, restart or turn off the feature.

## Coverage

Cover every slot in both cities whose recipient is `perennial-flower-beds`, in front, side and back yards, campuses, institutions, churches and commercial beds. Plant nothing where the placement rules show no bed. This needs `vegetation-placement-rules`. Until it is built, coverage is the beds of the callers above and nothing else. A slot on land whose terrain is not loaded, which includes any part of Kitchener without ground pages, is reported as unavailable.

`public/assets/campus.json` has 69 areas of type `garden`, with 12,182 m² in total. Fourteen are named and belong mostly to other owners, such as the Ecology Lab gardens. Three unnamed ones are 1,893.6, 1,024.4 and 1,469.3 m², too large to assume that they are flower beds. The other 52 would hold 6,490 clumps on the adapter's grid. That is a size estimate for budgets and not a planting list. The placement rules decide each one.

The first complete example is the Sunshine Centre at Luther Village, whose six rings are `sunBeds` in `src/west-luther-plan.ts`, in village coordinates that `vPoint` turns into world metres. On the village coordinates the adapter gives 70, 60, 234, 171, 23 and 103 clumps, 661 in total. With keys `sunshine-centre/0` to `sunshine-centre/5` and the institution sun weights, their palettes are:

| Bed | Clumps | Palette |
| --- | --- | --- |
| 0 | 70 | daylily, lavender, grass, coneflower, black-eyed Susan |
| 1 | 60 | black-eyed Susan, daylily, grass, sedum, lavender |
| 2 | 234 | grass, daylily, sedum, black-eyed Susan, iris |
| 3 | 171 | daylily, black-eyed Susan, coneflower, grass, sedum |
| 4 | 23 | daylily, coneflower |
| 5 | 103 | grass, daylily, sedum, iris, black-eyed Susan |

I calculated these with the project's own `random`, `inRing` and `segments` in Node.

## Art direction

**Silhouette.** Each kind must be readable without colour at 6 m. Hosta is a low mound of broad ribbed leaves. Daylily is a fountain of straps. Black-eyed Susan is a level field of discs. Coneflower has separate tall stems with drooping petals. Peony is a round bush with globes. Sedum is a dome of flat plates. Grass is a narrow upright sheaf. Lavender is a cushion with fine spikes. Iris is a flat fan of swords.

**Colour.** Flower colours are in the plant table. Leaves and remains use these chosen colours.

| Plant | Summer leaf | Autumn | Winter |
| --- | --- | --- | --- |
| Hosta | #4f7a4a, cream edge in 1 drift of 3 | #d3b545 | mat #6b5a3e |
| Daylily | #5f8a3c | #c4a850 | mat #9a8558 |
| Black-eyed Susan | #4d6b35 | #5d4a2e | cone #2b211b |
| Coneflower | #55713d | #6f5a35 | cone #2f241d |
| Peony | #3f6238, shoots #8a3b3f | #a65a35 | stub #75604a |
| Sedum | #8aa583 | #b3a262 | head #5f3a2b |
| Grass | #5f8040 | #c3a765 | #c9b07a |
| Lavender | #8f9c86 | #8f9c86 | #838a7c |
| Iris | #6f9080 | #b09a5c | fan #8d7c55 |

**Detail and wear.** Model holes in a few hosta leaves, one or two yellow daylily straps in summer, bent stems and missing cone scales. Keep mulch visible between young plants. `ground-cover-and-mulch` owns the mulch. Until it exists, the present soil surface stays.

**Assets.** Make three clump shapes for each kind in Blender from fixed-seed scripts and export GLB. Leaves, stems with heads and winter remains share one mesh, with a rank and part number on each vertex. A shader hides, bends and colours the parts. The CPU updates a few values for each kind and never rewrites clumps as time passes. Instanced meshes draw one shape per call, so three shapes of nine kinds need 27 calls. Use all three shapes in the full and middle levels, and one shape for each kind in the low level and in shadows.

**Shadows.** The game has one sun shadow map, covering 42 m each side, or 28 m on a phone. Shadows use separate simpler meshes. Three.js has no shadow-only object: such a mesh is also submitted in the main view, with colour and depth writes off, so each counts twice below. Do not pass these meshes to `plants` in `foliage.ts`, whose depth material would show summer leaves in a January shadow. Give them a depth material that uses the same part-hiding code and the same wind values.

**Textures.** Use one 2,048 × 2,048 colour and alpha atlas with 64 tiles of 256 pixels. Nine kinds × 4 tiles for leaf, flower, spent head and stalk use 36. Nine kinds × 3 distant pictures for green, flowering and winter use 27. That fills 63 of 64. A second atlas of the same size holds normals and roughness. In KTX2 transcoded to BC7 or ASTC 4×4 at 1 byte per pixel, two atlases with mips use 2 × 4.194 × 4/3 = 11.2 MB.

**Distance.** The camera has a 56 degree vertical view, so at 900 pixels high a 0.60 m clump is about 0.60 × 846 / distance pixels: 63 at 8 m, 17 at 30 m, 3.9 at 130 m and 2.0 at 250 m. Use those as switch sizes with a dithered change over 10% of the distance. Mean colour, open-head share and height must match across levels. Past 250 m the clump fades into the bed's average colour.

**Budget.** On the adapter grid the 52 mapped campus gardens put at most 477 clumps within 8 m of the centre of a garden's bounding box, 863 within 30 m and 3,390 within 130 m. The buffers below allow for dense garden streets. A full 8 m circle is 201 m², or 558 clumps at 0.36 m² each, so 600 covers any bed.

| Level | Buffer | Triangles each | Total | Largest draws |
| --- | --- | --- | --- | --- |
| Full, to 8 m | 600 | 360 | 216,000 | 27 |
| Middle, to 30 m | 1,500 | 96 | 144,000 | 27 |
| Low, to 130 m | 6,000 | 20 | 120,000 | 9 |
| Far, to 250 m | 6,000 | 4 | 24,000 | 1 |
| Shadows, near with middle meshes, two passes | 600 | 96 | 115,200 | 18 |
| Shadows, middle with low meshes, two passes | 1,500 | 20 | 60,000 | 18 |
| Total | | | 679,200 | 100 |

The campus count is far smaller: 477 × 360 + 386 × 96 + 2,527 × 20 = 259,316 triangles without shadows. Distances are from the camera, which stands about 4.85 m behind the player. Total GPU memory, including meshes and instances, must stay under 20 MB, which is chosen. These limits come from arithmetic and nothing was timed or measured in the game. Milestone 1 must measure 100 draws on a computer and a phone before the other models are built. If they cost too much, use one shape for each kind in the middle level, which saves 18.

If a buffer would overflow, use the next level for the farthest clumps and record it. Never drop clumps.

**Reference asset.** Judge scale, edge quality and light beside the Arts Quad bench, `campus-bench.glb`.

## Milestones

```json
[
  {"title": "Nine perennial plants through the summer", "goal": "Build the nine plants and show them in the Sunshine Centre beds, with drifts, dated growth and flower heads that open and fade in their real weeks. From the autumn yellowing until spring growth, show the old plants there until the next milestone."},
  {"title": "Autumn, winter remains and cutting back", "goal": "Turn and drop leaves by date, leave the right stalks, cones and grass standing through winter, and make the autumn and spring cuts out of the player's sight."},
  {"title": "Wind, rain, drought and footsteps", "goal": "Make beds respond to wind, wet weather, snow, dry weeks, people and wheels, and offer planting, cutting and watering to other features."},
  {"title": "Perennials in every yard and campus bed", "goal": "Replace the generic plants at every listed caller, fill every bed the placement rules assign in both cities, and meet the detail and performance limits."}
]
```

Milestones 1 to 3 need only `seasonal-phenology` and the adapter. In milestone 1 a bed returns to its old plants at C, the first yellow of its earliest kind, and changes back at the last B, so sedum and black-eyed Susan are cut short in late September for that milestone only. Milestone 4 has two parts. The listed callers can be finished with the adapter. Yard beds and the complete map need `vegetation-placement-rules` to be built first, so do not close milestone 4 without it.

## Acceptance checks

None of these checks has been run in the game. Expected counts come from the formulas above and the current calendar code. The computer used for this draft could not load terrain, so ground heights and clear sightlines at the poses must be confirmed first.

**Common setup.** Use the capture harness on loopback at 1,440 × 900, pixel ratio 1. In the case set `when` to noon on the date with the Toronto offset, for example `2026-07-15T12:00:00-04:00` or `2027-01-15T12:00:00-05:00`, `sky` to `Clear` and `seed` to 713. Set `wait` to `game`, `fonts`, `terrain`, `pose` and `perennial-flower-beds/beds`. The harness sets the page date and the game minute from `when`. Replacing `Date.now` alone does not. Add the fixture `seasonal-phenology` with `{march: 0, september: 0, liquidMm: 20}`, which exists today, and `perennial-flower-beds` with the layout in the check. For later dates in one page, use `walk.clockQA.pin(epoch,'Clear')` with 16:00 UTC from April to October and 17:00 UTC from November to March.

Pin weather with the `global` values of the existing `environment-state` fixture, or with `walk.environmentQA.replacePins` in a page: 20 °C, or −5 °C from November to March, 60% humidity, and no cloud, wind, precipitation, wetness, ice or snow depth, unless a check says otherwise. Hide `walk.crowd.group` and the cars for pictures only. Draw one frame before recording.

**Near** is the normal player camera at pose `[618.97, 736.96, 2.395, 0.20]`, between beds 2 and 3, facing bed 2. The point is outside every bed ring, 3.53 m from bed 2 and 1.05 m from bed 3. The nearest clump centre is 3.82 m from the player and the farthest 11.03 m. The camera stands about 4.85 m behind the player, so its distances are 8.4 to 15.4 m and every clump uses the middle level. Two of the 234 clump centres fall just outside the left or right edge of the picture. **Wide** is a fixed harness camera, which needs `at` and `angles` and has no look-at target. Put it at east 612.86, south 726.63, 9 m above the ground there. Work out `angles` to face ground level at (614.22, 742.09), 15.52 m away on the map, about 30 degrees down on level ground. The map lists no tree within 22 m of bed 2. If a wall or shrub blocks either view, move it by up to 2 m and record the new pose.

In layout `nine`, bed 2 has 234 = 9 × 26 clumps. A head counts as open at 0.5 or more.

1. **Milestone 1, Near, 15 July 2026, layout nine.** Expect 26 clumps of each kind. Flower values are hosta 1, daylily 1, coneflower 14/24 = 0.583, lavender 17/27 = 0.630, grass 5/19 = 0.263, and 0 for the others. Expect all 26 × 5 = 130 hosta scapes and 26 × 8 = 208 daylily heads open. Coneflower gives 10 × (0.583 × 1.04 − 0.02) = 5.87, so 5 or 6 a clump and 130 to 156 in all. Lavender gives 25.4 a clump, so 650 to 676. Grass gives 6.1, so 156 to 182. A reviewer must name all nine kinds from a picture with colour removed.
2. **Milestone 1, Wide, layout nine, four dates.** On 25 April G = 5/42 = 0.119 for every kind but grass, so leaves are 0.119^0.7 = 0.225 of full height, except on lavender, which is evergreen and at full height. Grass has G = 15/61 = 0.246 and stands at 0.375. Nothing flowers. On 5 June iris is 10/14 = 0.714, with 52 to 78 open heads, and peony is 6/11 = 0.545, with 104 to 130. On 8 August all 26 × 14 = 364 black-eyed Susan heads are open and coneflower has 156 to 182. On 15 September sedum is 25/30 = 0.833, with 208 to 234 open heads, and black-eyed Susan is 10/48 = 0.208, with 52 to 78.
3. **Milestone 1, edge case, layout planted.** Expect 70, 60, 234, 171, 23 and 103 clumps and the six palettes in Coverage. Every drift has 3 to 9 clumps, plus at most 2 joined from a remainder, and neighbours in sequence differ unless the walk rule forces the shortest kind. Stop and restart the feature, and reverse the source order. All kinds, scales and ranks stay the same. On the detached `walk.phenologyQA.attach(walk.clockQA.live()).service`, registering key `iris` with base `iris` throws, and `bed-iris` succeeds. `plant('bed-iris')` throws and `plant('perennial-flower-beds/bed-iris')` returns a value. With the feature stopped, all six old beds are drawn again.
4. **Milestone 1, continuous bloom, Near.** Step from 1 to 31 July by pinning one game hour later each time. Count open coneflower heads after each step. The count rises from 0 to 25 July and never falls before it. In any hour the opening value of one head changes by at most 1.04 / 0.04 / (24 × 24) = 0.045.
5. **Milestone 2, Near, 15 January 2027, layout nine, cleaned, snow depth 0.** Expect 104 standing dry clumps, 26 each of coneflower, black-eyed Susan, sedum and grass. Before the seeded scale their heights are 0.861, 0.634 and 0.453 m at 0.906 of full height, and 1.386 m for grass at 0.924, each within 0.01 m. Expect 26 lavender cushions, 26 × 8 = 208 peony stubs and 26 iris fans. Expect no hosta or daylily above the mulch, no petals and no green leaf except lavender. The lavender cushions are at full leaf height. Compare noon on 31 December and 1 January: every count and winter form is the same, although the service's own G, K and D fall from 1 to 0, and height changes by at most 0.002 of full height.
6. **Milestone 2, Wide, 20 October 2026, layout nine.** Bed plants have K = 1 and D = 5/17 = 0.294. Hosta leaves are yellow and at 1 − 0.294 = 0.706 of full height. Coneflower stems are at full height. Grass has K = 30/40 = 0.75 and D = 0. The bed reads as autumn, with no summer green outside lavender and the last quarter of the grass.
7. **Milestone 2, edge case, cuts.** Layout nine. Set `cleanup` to 10 November and `hold` to true, so that pins count as ordinary time. Pin noon on 9, 10 and 11 November in Near. The flat leaves must stay while in view. Add π to `walk.chase.yaw` for one drawn frame and take it away again. The leaves must be gone in one change. Start a new page with `when` on 11 November, the same cleanup date and `hold` false, and expect the cut state at once. In a third page with `hold` false, pin 9 and then 11 November in view. This is a skip, so the cut applies at once. With departures set to give B its earliest date, check 1,000 seeds: every grass cut is by 3 April, before 6 April, and every other cut is by 14 April, before 16 April.
8. **Milestone 3, Near, contact, 15 July.** Hold forward at walking speed. The straight line from Near enters bed 2 after 3.75 m, by the map data. Stop 2 m inside, 5.75 m from the start, then walk back out. Speed matches the same walk with the feature stopped within 1%. No stem crosses the leg centre lines. The largest bend is at most 60 degrees, and 1.5 s after contact ends it is at most 60 × e^−3 = 3.0 degrees. Then give the contact code nine test positions inside the bed through `walk.perennialsQA.contacts(points)`, which this milestone adds, because nine residents cannot be placed there on demand. Only the nearest 8 bend plants and nothing fails. Remove them and use a real walked dog and one car to confirm that the `src/main.ts` hook supplies both.
9. **Milestone 3, Wide, water and weather, layout nine, 15 July.** Set water with `walk.phenologyQA.setWater`. At 20 mm water S = 0 and droop is 0. At 12.5 mm S = 0.5, so hosta droops 12.5 degrees and sedum 3.1. At 5 mm S = 1 and hosta droops 25 degrees. On 10 June with full wetness, open peony heads bow 35 degrees and return to 0 when dry. On 15 January with `snowDepthM` pinned to 0.10, no part of a plant below 0.10 m above its root is drawn, the 0.05 m peony stubs are gone, and cones are whitened once by the weather layer. With depth 0 the stubs return.
10. **Milestone 3, edge case, overrides.** Empty slot 0, plant sedum in slot 1 and add 20 mm irrigation to slot 2 while the city has 5 mm. Only those three change, and slot 2 has S = 0. Call `override` directly, because no feature that plants or waters exists yet. A second owner for slot 1 gets an error, and so do an unknown slot key and an unknown kind. Remove all three and expect the first state exactly. Call `press` with ten slot keys: they are 0.10 m high, and at full height 6 game hours later.
11. **Milestone 4, normal player camera.** Visit one bed from each caller in the first two rows of the Existing beds table, on 15 July and 15 January. Each bed that gets clumps has the new plants and none of its old plants. Planters keep their old plants. Existing hedges, shrubs, benches, lamps and colliders are unchanged, and no neighbouring prop blinks when a bed changes. Once `vegetation-placement-rules` is built, add one yard bed that it returns. Then load an ordinary page, not a harness case, which stops on any failed asset, and block one GLB file at the Sunshine Centre. The game still starts. Affected beds show complete old plants, with no gap or overlap, and one error for each bed.
12. **Milestone 4, wide view and detail.** From 60 m above the densest yard block found by query, or above the Sunshine Centre until the placement service exists, compare reduced with full detail at noon on 15 July and 15 January. At each switch distance at most 0.5% of pixels may differ by more than 16 of 255 in any channel, and mean bed colour by at most 3 of 255. Move steadily from 140 to 5 m and expect no visible step, chosen as no single-frame change above 0.5% of pixels beyond the full-detail recording.
13. **Milestone 4, edge case, complete map.** This check cannot be set up until `vegetation-placement-rules` is built. Enumerate all placement slots with this recipient twice, by area and by shuffled area order, releasing each query handle. Every slot is drawn once or listed as unavailable with a reason, such as terrain that is not loaded in Kitchener, and the totals and key hashes match. No clump lies outside its bed, on a walk or in a reserved bed. The two park gardens keep their old group names and `tests/park-flora.test.mjs` passes. Unload and reload 20 areas during loading, and expect no leftover meshes, listeners or textures.
14. **Milestone 4, performance.** On an ordinary loopback page with `?qa`, at Near and at the densest yard block once the placement service exists, compare new plants with old plants on 15 July. Take 5 warm-up draws, then 30 timed draws, each ended by `gl.readPixels`. The median may rise by at most 2 ms and the 29th sorted sample by at most 4 ms. These limits are chosen and no time was measured today. Expect at most 100 draws, 679,200 triangles and 20 MB from this item. With a still camera and paused date the feature allocates nothing per frame.

## Out of scope

- Bed outlines, soil, mulch and edging, which belong to the placement, ground and mulch items.
- Spring bulbs, annual displays, planters, shrubs, roses, hedges, vines and vegetables.
- Layout and species of the Victorian, Butterfly, Rockway and Ecology Lab gardens.
- Digging, watering and cutting animations, garden tools, jobs and rewards.
- Insects, birds feeding on seed heads, and sound.
- Lasting damage, fire and debris.
- Weeds, disease, slow spread over years and scent.
