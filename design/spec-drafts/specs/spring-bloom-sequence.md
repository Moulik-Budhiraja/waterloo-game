# Spring flowering sequence

## Summary

Every identified flowering tree in Waterloo and Kitchener opens, peaks and sheds its blossom on its own dates. White serviceberry comes first in late April. Magnolia, pear, cherry and plum, pink redbud and crabapple follow through May, lilac flowers at the end of May, and Ivory Silk tree lilac and linden flower in late June and July. Each kind has its own flower size, cluster shape, colour and position on the branch, so a player can tell a redbud from a crabapple without a label. Fallen petals build up under the crowns on sidewalks, lawns, gutters and parked cars, turn brown, wash away in rain and are gone within five days of landing. Sweeping removes them, and a car that drives away sheds them and leaves a clean rectangle behind. All of this follows from the date and the weather, so a skipped week or a reload shows the same city as waiting would.

## References

All web pages and data services were read on 24 December 2026. No video was timed, because this item has no player action whose timing comes from a reference game.

**Order and dates**

- [Seasonal phenology spec](seasonal-phenology.md), and the built catalogue in `src/things/seasonal-phenology/catalogue.ts`. They own every flowering date. The windows quoted below were printed by running that catalogue. Take the dates, intensity and petal counters from it and do not store a second calendar here.
- [iNaturalist observations marked as flowering, Waterloo Region box](https://api.inaturalist.org/v1/observations?taxon_id=49230&nelat=43.62&nelng=-80.30&swlat=43.30&swlng=-80.75&term_id=12&term_value_id=13), with a wider southern Ontario box (42.8 to 43.9 N, 81.3 to 79.0 W). These pool several years, so use them for the order and not for exact dates. Take the photographs as colour and shape references.

Median dates of the flowering records, with the number of records in brackets. Compare them with the catalogue peaks under Dates:

- Serviceberry: Ontario 2 May (200), Region 6 May (29).
- Magnolia: Ontario 7 May (74).
- Pear: Ontario 11 May (51).
- Redbud: Ontario 17 May (200), Region 19 May (24).
- Crabapple and apple: Ontario 18 May (136), Region 21 May (12).
- Common lilac: Ontario 25 May (65), Region 26 May (3).
- Tree lilac: Ontario 24 June (12).
- Linden and basswood: Ontario 1 July (30), Region 27 June (3).

- [Royal Botanical Gardens, What's in Bloom](https://www.rbg.ca/visit/whats-in-bloom/) and [What Blooms in May](https://www.rbg.ca/what-blooms-in-may/), current pages from Burlington, Ontario, about 60 km away. They put magnolia in late April to mid May, then redbud and crabapple, and the lilac peak in mid to late May, with a peak photograph dated 23 May 2025. Take the overlap between neighbouring kinds.

**Where the trees are**

- [City of Waterloo Street Tree Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026, and [City of Kitchener Tree Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. They give the position, species and trunk diameter of each public tree.
- `tools/world/findings/spec-seasonal-phenology/groups.ndjson`, the frozen species counts used for the city totals under Coverage.

**Flower sizes.** The figures below came from search-result summaries of these pages. The pages themselves were not opened, so the builder must open them before modelling and correct the recipe if a figure differs.

- [Missouri Botanical Garden, Ivory Silk tree lilac](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=f810): plumes up to 0.30 m long, in flower for about two weeks.
- [Missouri Botanical Garden, Chanticleer pear](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=a720): flowers up to 19 mm in dense flat clusters.
- Virginia Tech and North Carolina State plant pages for redbud: flowers about 13 mm in clusters of four to ten, held directly on the bark.
- Purdue and Oregon State plant pages for little-leaf linden: five to seven flowers in a hanging cluster 50 to 75 mm wide, on a pale strap-shaped bract 38 to 89 mm long and 10 to 19 mm wide.

**The game today.** `public/assets/campus.json`, dated 13 December 2026, holds 16,206 tree rows with a position, height and coarse type but no species. No tree in `src/trees.ts` flowers. The fast-travel overview in `src/aerial.ts` is a separate scene with its own crown shapes, a painted ground picture and painted cars, and none of it knows about blossom. `src/things/surface-weather-layer/` already wets and whitens the ground and cars. The flower beds in `src/park-planting.ts` and the decoration in `src/vietnam.ts` stay as they are.

## Player experience

In the last week of April most trees are still bare, and the small serviceberries stand out as loose white clouds with grey twigs showing through. A week later magnolias carry large pink and white cups at the branch tips, among leaves that are only about a quarter grown. By mid May the redbuds look as if the branches themselves had been painted pink, because the flowers sit on the wood while the leaves are only starting to open. Crabapples then turn into dense white, pale pink or deep pink domes. Lilac plumes follow. Then the city is plain green for most of June, until creamy plumes appear on the outside of the tree lilacs and small pale yellow clusters hang under the linden leaves.

Walking under a crabapple a few days after its peak, the player crosses a scatter of petals. It is thickest near the trunk side of the crown, thins out about 2 m beyond the branch tips, is brighter on concrete than in grass, and gathers along the curb. Older petals are tan. A car parked under the tree has petals on its roof and hood and a line of them at the base of the windshield. When it drives off they blow away within seconds, the windshield line last, and the asphalt where it stood has far fewer petals than the asphalt around it.

A good version has these qualities:

- Two trees of the same kind are not in step. One may be full while its neighbour is still opening.
- Flowers have a constant real size. A bigger tree has more flowers, not bigger ones.
- The tree thins as the ground below it fills.
- Nothing changes as the player approaches, turns or flies over.

A bad version has these faults, and the builder must avoid them:

- The leaf texture is tinted pink or white.
- Every tree in the city switches on the same day.
- A round petal sticker lies on the ground with a visible edge, repeats, or continues under a porch, through a wall or across a creek.
- Petals on a car slide over the paint, float above it or appear on its sides.
- White dots shimmer in the distance.

There is no prompt, marker or message. The player does nothing to trigger blossom.

## Behaviour and numbers

Values without a named source are chosen, and the reason is given beside them or at the head of their table.

### Dates

Read `plant(key, snapshot, condition)` from `seasonal-phenology`. It throws an error on a key that is not registered, so catch that for each tree, show no blossom on it and report the key once. Its `flower` value F rises linearly from 0 at the start to 1 at the peak and falls linearly to 0 at the end. Its petal counter rises from 0 at the peak to 1 at the end, so after the peak F equals 1 minus the counter. The service moves the windows by up to 4 days in an early or late spring. With no departure the start, peak and end, each at 12:00 Toronto time, are:

- Red and Freeman maple: 5, 12 and 19 April.
- Serviceberry: 22 April, 29 April, 6 May.
- Magnolia: 28 April, 5 May, 12 May.
- Pear: 2, 9 and 16 May.
- Cherry, plum and chokecherry: 4, 11 and 18 May.
- Redbud: 8, 15 and 22 May.
- Crabapple: 11, 18 and 25 May.
- Lilac: 19 May, 26 May, 2 June.
- Dogwood: 30 May, 6 June, 13 June.
- Tulip tree: 6, 13 and 20 June.
- Catalpa: 12, 19 and 26 June.
- Tree lilac: 18 June, 25 June, 2 July.
- Linden and basswood: 27 June, 4 July, 11 July.
- Rose of Sharon: 3, 10 and 17 August.
- Witch-hazel: 21 October, 28 October, 4 November.

If the catalogue changes a date, this item follows it. The Region's iNaturalist median for chokecherry is 20 May, nine days after the catalogue peak. Only the owner of `seasonal-phenology` may correct that.

### Each tree's own offset

Give each tree a cohort of −2, −1, 0, 1 or 2 days. Compute it as the unsigned 32-bit FNV-1a hash of the UTF-8 text `city/ID`, a zero byte and `bloom`, modulo 5, minus 2. For example, `waterloo/10398580` gives 1. Two days is chosen because it is visible on a street but smaller than the shortest gap between want-line kinds, 3 days from redbud to crabapple. Single trees may swap, but the middle date of each kind keeps the order.

Evaluate a tree with cohort c at the instant t − c days. Use the same shifted time for flowers, ground petals and car petals. Call `at(instant)` once for each of the five shifted instants when the effective hour changes and keep the five frozen results. Do not call it per tree, because the service remembers only one historical snapshot.

The shift moves a tree's own window, so its petals land c days later than the catalogue says. Rain, sweeping, car arrivals and car departures are real instants and are never shifted. Compare them with the shifted landing time.

### Flowers on the tree

Each tree has 288 flower sprays, one at each leaf-cluster position of the broadleaf model in `tree-framework`. A recipe says what share S of those positions can flower. The visible state comes from F.

- The fraction of flowering positions that are showing is V = min(1, F / 0.7).
- The fraction of flowers present inside each showing spray is q = F / V, or 0.7 when F is 0.
- The product V × q always equals F, so flowers lost from the tree match petals released.

At F = 0, 0.35, 0.7, 0.85 and 1 the pair (V, q) is (0, 0.7), (0.5, 0.7), (1, 0.7), (1, 0.85) and (1, 1). The value 0.7 is chosen so that a tree looks fully in flower for 4.2 days (0.3 × 7 days on each side of the peak) and not for only an instant.

Show floor(288 × S × V) sprays, and scale the next one by the remainder. Choose the order with the cluster order defined by `tree-framework`, so no spray jumps when the count changes. Inside a spray, remove flowers in a fixed order from the recipe's own mask.

**Buds.** Before the peak, show closed buds on the flowering positions that are not yet open. Their amount rises linearly from 0 five days before the start to 1 at the start, and is then multiplied by (1 − F). It is therefore 0 at the peak.

**Spent plumes.** Lilac and tree lilac keep brown plumes. After the peak, turn the lost share of each plume brown instead of removing it, up to 1 at the end date. Then fade the brown plumes linearly to 0 over the next 14 days. All other kinds drop their flowers cleanly.

**Changes in view.** The game clock follows real time, and it jumps only on a wait, a rest or a chosen time. At normal clock speed, update a tree once per clock hour. At the steepest part this changes 288 / (0.7 × 168 h) = 2.45 sprays per hour. Spread each change over 60 seconds. After a time skip, a load or a fast travel, show the final state at once.

### Recipes

Flower counts are per square metre of crown seen from above. They and the shares are chosen so that the crown looks as dense as the flowering photographs, because no source gives them. Colours are sRGB and chosen from the same photographs. Piece area is one fallen petal, or one whole flower where the flower falls whole. Petal cover K is flowers × pieces × piece area, in square metres of petal per square metre of crown.

| Recipe | Flower or cluster on the tree | S | Open colour | Bud colour | Flowers per m² | Pieces each | Piece size, area | K |
|---|---|---|---|---|---|---|---|---|
| Serviceberry | loose upright clusters 60 mm long, strap petals | 0.80 | #f7f6f1 | #e9d9d5 | 1,200 | 5 | 12 × 4 mm, 0.4 cm² | 0.24 |
| Magnolia | single upright cups 120 mm wide on branch tips | 0.35 | #f3e3e6, base #c9718f | #8f7f72 | 12 | 9 | 80 × 40 mm, 25 cm² | 0.27 |
| Pear | flat clusters 75 mm wide, 19 mm flowers | 1.00 | #fbfaf4 | #e4ead2 | 2,000 | 5 | 9 × 7 mm, 0.5 cm² | 0.50 |
| Cherry and plum | clusters or short spikes 60 to 100 mm | 0.85 | #faf4f2 | #ecc9cf | 1,500 | 5 | 10 × 8 mm, 0.6 cm² | 0.45 |
| Kwanzan cherry | hanging double pompoms 50 mm wide | 0.90 | #eba9bd | #d0607f | 600 | 25 | 14 × 11 mm, 1.2 cm² | 1.80 |
| Redbud | tight bunches of 13 mm flowers on arms, laterals and shoots | 1.00 | #cf6fa3 | #a8326f | 3,000 | 1 | 11 × 8 mm, 0.7 cm² | 0.21 |
| Crabapple | dense clusters 80 mm wide, 38 mm flowers | 0.95 | see below | #c8476f | 2,000 | 5 | 14 × 11 mm, 1.2 cm² | 1.20 |
| Lilac | cone plumes 150 mm long | 0.40 | #a98bc9 | #6f4a94 | 2,000 falling | 1 | 10 × 8 mm, 0.6 cm² | 0.12 |
| Dogwood | flat clusters 60 mm wide; four white bracts for kousa and flowering | 0.60 | #f4f3e6 | #cfd6a5 | 80 | 4 | 30 × 20 mm, 4.5 cm² | 0.144 |
| Tulip tree | single cups 50 mm wide, green with an orange band | 0.10 | #cfd68a, band #e58a3c | #8fa35c | 6 | 6 | 50 × 25 mm, 9 cm² | 0.0324 |
| Catalpa | upright plumes 200 mm long, 40 mm flowers | 0.35 | #f8f5ee, throat #d9a441 | #dfe3cf | 120 | 1 | 40 × 35 mm, 10 cm² | 0.12 |
| Tree lilac | broad plumes 300 mm long on the outer crown | 0.45 | #f3ecd2 | #dfe2b8 | 12,000 | 1 | 6 × 5 mm, 0.2 cm² | 0.24 |
| Linden | hanging clusters 60 mm wide with a pale bract 65 × 14 mm | 0.60 | #ece1a0, bract #cbd69a | #b9c98a | 3,000 | 5 | 5 × 3 mm, 0.1 cm² | 0.15 |
| Maple | red tufts 15 mm wide on bare twigs | 0.90 | #b23a2e | #8a2f2a | 2,500 | 1 | 6 × 4 mm, 0.15 cm² | 0.0375 |
| Witch-hazel | crumpled yellow ribbons 15 mm long on twigs | 0.70 | #e3b93c | #8c7a4a | 400 | 4 | 14 × 1.5 mm, 0.15 cm² | 0.024 |
| Rose of Sharon | single flowers 80 mm wide | 0.50 | #d9b6d6, eye #8f2350 | #9fae7a | 8 | 1 | 45 × 14 mm rolled, 6 cm² | 0.0048 |

Map a profile to a recipe through a table in `recipes.ts`. Exact cultivar rows win over species rows. If a deciduous profile is marked showy but has no recipe, report its key and use the nearest relative in the same genus. If there is none, show no blossom. Today `forsythia`, `ninebark`, `spirea` and `hydrangea` are in that position. Neither city inventory holds one, and `foundation-shrubs` owns them. Ignore every profile whose form is not `deciduous`, such as bulbs and meadow plants.

**Crabapple colour.** `harvest-gold` is white and `prairifire` is deep pink. For unnamed crabapples, take the same hash with the word `tone`, divided by 4,294,967,296. Below 0.45 is white #faf5f3, below 0.75 is pale pink #f0c3cf, and the rest is deep pink #cf5a83. The shares are chosen, because the cities record most crabapples only as "Crabapple var".

**Leaves.** Leaf timing belongs to `seasonal-phenology`. The catalogue starts most deciduous leaves on 25 April and finishes them on 4 June, so leaves and flowers share the crown. I ran it for the peak day of each kind. The leaf growth value G is 0 for red maple, 0.05 for redbud, 0.17 for serviceberry, 0.275 for magnolia, 0.375 for pear, 0.425 for cherry, 0.60 for crabapple and 0.80 for lilac. Do not hide these young leaves. If magnolias should flower bare, `seasonal-phenology` must change.

### Petals on the ground

Petal cover at a point is worked out from the date, not accumulated frame by frame. The load L is the area of petals per unit area of ground. The visible covered fraction is 1 − e^(−L).

    L = K × N × w × surface × J

**Spread.** R is the crown radius in metres published by `tree-framework`. For an oval crown R is the square root of the product of its two radii. Let p be the distance from the stem as a fraction of the crown radius in that direction, and p1 = 1 + 2 m / R. The weight w is 1 for p up to 0.8, falls linearly to 0 at p1, and stays 0 beyond it. The 2 m spill is chosen for petals drifting in light air. The factor N = 3 / (0.64 + 0.8 × p1 + p1²) keeps the total equal to what the tree dropped. For R = 1, 2.5, 5 and 8.36 m, N is 0.249, 0.564, 0.807 and 0.947. It never exceeds 1 because p1 is always above 1.

**Time.** Pieces land evenly between the peak and the end of the tree's window, which is 7 days. A piece of age a days has a surviving share max(0, 1 − a / 5). The five-day life is chosen because thin petals dry and crumble within a week. J is the sum of the surviving shares over all landing times, divided by the window length.

| Days after the peak | 0 | 1 | 2.5 | 5 | 7 | 8 | 9.5 | 12 |
|---|---|---|---|---|---|---|---|---|
| J without rain | 0 | 0.129 | 0.268 | 0.357 | 0.357 | 0.229 | 0.089 | 0 |

**Rain.** Every 5 mm of rain ages the petals already lying there by one extra day (chosen, so a 25 mm storm clears them). Read rain as `weather-system.totals(from, through).liquidMm` in 6-hour steps over the last 12 days. That is at most 48 steps, shared by the whole city. Do not use `effectiveTotals`. It applies the sky chosen now to the whole interval, so choosing Rain would wash away 12 days of petals at once. A manually chosen Rain sky therefore wets the petals but does not wash them away.

**Surface factor**, chosen from how each surface holds and shows petals:

- Sidewalk, path, plaza, driveway, parking stall, steps: 1.
- Lawn, bed, wood floor, gravel: 0.5, because blades and stones hide half.
- Asphalt within 0.4 m of a curb: 2, because petals gather in the gutter.
- Parking aisle: 0.5.
- Traffic lane more than 0.4 m from a curb: 0.25, because tyres and moving air clear it.
- Water, rail bed, indoors, below any roof or canopy: 0.

Work out the surface from these existing sources, in this order:

1. `at({x, y, z}).exposure` from `environment-state`. `inside` or `covered` gives 0.
2. `plan.terrain.surface(x, z)`, whose codes are 1 lawn, 2 wood floor and planted ground, 3 concrete walk, 4 other paving, 5 asphalt, 6 water, 7 pitch and 8 garden. Pitch counts as lawn. Code 0 means no known surface and counts as lawn.
3. Code 5 covers roads, aisles, driveways and stalls alike, so split it with the street rows in `campus.json`. A point within half the width `w` of a `road` row is a traffic lane, and within half the width of an `aisle` or `service` row it is a parking aisle. Any other asphalt is a stall or driveway. A point within half the width of a `rail` row is rail bed.
4. The curb distance is measured to the polylines in `streetPlan.curbs`, and it overrides the asphalt rows above.

A lane loses 0.75 of its petals. For a 3.5 m lane that is 2.6 lane-metres, and the gutter gains only 0.4, so the gutter never holds more than the lane lost. Add the loads of overlapping trees and stop at 1, which covers 63 percent. The largest single case is a Kwanzan cherry with R = 8.36 m on a sidewalk, at 1.8 × 0.947 × 0.357 = 0.61.

**Look.** Draw separate petals of the recipe's size, not a wash of colour. Mix the fresh colour toward brown #a98a63 by clamp((mean age in days − 1) / 4, 0, 1). At five days after the peak the mean age is 1.67 days and the mix is 0.17. On wet ground, petals lie flat and darken with the ground through the existing wetness stage. Snow covers petals and does not remove them.

### Petals on cars

A parked car collects petals only while it stands there. Use the same formula with a surface factor of 1, but count only landing times after the car arrived. For a car that has always been parked, choose the arrival as 0 to 72 hours before now from the hash of its parking key and the current local date. The 72 hours are chosen as the longest common stay.

- Evaluate the load at the four upper corners of the body and at its centre, and blend between the five points, so one end of a car can be covered while the other is clean.
- The recipe that supplies the largest share of the load sets the petal colour and size for the whole car.
- Identify a car by its `parking.key`. `vehicles.ts` keys its records by the `matrix` object, and `src/world-streaming/local.ts` makes a new matrix each time an area loads again. Cars on raised parking decks have no key. Hash their position instead, and never save them.
- Show petals only on glass and paint whose rest normal has an upward part of at least 0.5. Doors and bumpers stay clean.
- The base of the windshield and the rear window ledge, a strip 0.08 m wide, hold twice the load up to 1.
- While the car moves at speed v in m/s, the load decays at max(0, (v − 3) / 8) per second. That is 0 at walking pace, 1 per second at 11 m/s and 3.4 at 30 m/s. Multiply the rate by 0.25 when the car is wet, because petals stick. A car counts as wet when `environment-state` gives `at(point).wetness` of at least 0.5 at its centre (chosen as the middle of the 0 to 1 range).
- The windshield strip decays at one twentieth of that rate.
- A car wash, rain at the ground rate, or five days removes them.
- After the car stops, landing starts again from the new arrival time. Petals still on it continue to age.

**The clean rectangle.** While a car stands, no petals land under it. When it leaves, record its footprint with its arrival and departure times. The ground formula skips landings inside that rectangle and period.

### Sweeping

`clear(shape, instant, owner)` removes all petals that landed in the shape earlier, and later ones still fall. A clean car rectangle and a sweep use the same record type, a rectangle or polygon with a from time and a through time. A sweep starts at minus infinity, stored as `null` because JSON has no infinity.

## States and edge cases

**Tree states** are dormant, budding, opening, full, falling, spent and over. They name ranges of the date values, are never stored, and can follow in any order when time is skipped.

- **Dead, removed or felled trees** have no flowers and release nothing. Petals already on the ground stay until they age out, so remember a felled tree's drop until 12 days after its peak.
- **A cut or broken limb** loses its sprays with its positions. Lower K in proportion to the positions left.
- **A tree of unknown species** shows no blossom. Do not guess one from its shape.
- **Autumn and summer kinds**, such as witch-hazel and rose of Sharon, use the same rules. No window in the catalogue crosses 31 December.
- **A late spring snowfall** covers the ground and car petals. They are visible again when it melts, if they are younger than five days.
- **Frost damage to open flowers** is not modelled, because `seasonal-phenology` publishes no such signal.
- **Night** changes only the lighting. Flowers do not glow.
- **Wind** moves the sprays with their branches. It does not move petals already lying down in this item.

**Skips, reloads and visits.** Everything on trees and on the ground is computed from the date, the rain record and the list of cleared shapes. Skipping from 1 May to 20 May shows 20 May without playing the days between, and going back shows the earlier date.

**Saved values.** Save only the cleared shapes and moved cars, under the feature's own descriptor at version 1.

- Keep at most 512 shapes, dropping the oldest first. When a new shape is added, also drop every shape that ended more than 12 days before the new one. Never drop shapes by age while loading or saving, because the clock shows the real date until a check pins another. A rectangle takes about 120 bytes and a 32-point polygon about 500 (both estimated), so 512 shapes take 61 to 256 KB.
- Keep the parking key, position, arrival time, last departure time, five loads and strip load for at most 64 cars that have moved or that `arrive` has set.
- The game does not save where a car was driven. `src/world-streaming/local.ts` remembers moved cars only until the page closes, so after a browser reload a driven car is back in its home stall. When a car's record loads, compare its saved position with where the car stands. Within 0.1 m, keep the record. Otherwise replace the record with loads of 0 and an arrival at the later of the current time and the car's last saved departure. The clean rectangles are kept in both cases.
- The value arrives as `ctx.saved` during `setup`. If it is corrupt or was written by a newer version, `src/things/save-state/store.ts` starts this item empty with one warning, leaves the stored bytes unchanged and does not store later changes. Other items are not affected.

**Loading and failure.**

- An error thrown from any `setup` stops every feature and the map from starting, and one thrown from `update` shuts down this feature and every feature that requires it. Load the spray file, petal table and `bindings.json` after `setup` returns, and catch every load or build error inside this item.
- If the spray file or petal table fails to load, the trees stay in leaf without blossom, the ground stays clean and the rest of the game continues. Retry once after 10 seconds, then on the next area load.
- The feature host stops and starts all features together, so provide `bloomQA.enable(false | true)` for this one. Off restores every material and releases this item's textures, instances and subscriptions. On rebuilds them from the date. The host's release uses the same code.
- Each start has a number. A result that arrives from an earlier start or for an area already unloaded is thrown away and its memory freed.
- If rain history is missing, use zero rain and report it once.

**Contact.** Petals have no collision. Feet, wheels and bodies pass over them, and neither side reacts. Footstep sounds stay those of the surface. Walls, floors and roofs stop petals because the surface factor is 0 there, even with a door open.

**Which rule decides.** `seasonal-phenology` decides dates, `tree-framework` decides crown shape, branch positions and wind, and this item decides flower appearance and the petals lying on the ground and cars. The existing 4.8 percent random autumn crown in `src/trees.ts` belongs to `tree-framework` and `fall-colour`.

## Interfaces

Put the code in `src/things/spring-bloom-sequence/`, Blender scripts and the binding tool in `tools/things/spring-bloom-sequence/`, and exports in `public/assets/things/spring-bloom-sequence/`. `thing.ts` exports the feature with id `spring-bloom-sequence`.

### Provided

| Call | Result |
|---|---|
| `state(treeId)` | recipe, cohort, F, V, q, buds, spent and window dates, or `null` with a reason |
| `load(point)` | petal load, covered fraction, mean age, surface factor and contributing trees |
| `release(bounds, from, through)` | per tree: recipe, colour, piece size, number of pieces and flower socket IDs, for a time interval |
| `carLoad(carId)` | four corner loads, centre load, strip load and arrival time, where `carId` is the `parking.key` |
| `clear(shape, instant, owner)` | removes petals already lying in a rectangle or polygon of up to 32 points. It throws an error on an unknown shape kind, more than 32 points or a number that is not finite |
| `washCar(carId, fraction)` | removes that share from 0 to 1 |
| `subscribe(owner, fn)` | `peakReached`, `petalsCleared` and `petalsShed`, the last with car, count and position |

`release` is a pure query. The number of pieces is flowers × pieces × crown area × the change in the petal counter. A crabapple with R = 2.268 m has a crown of 16.16 m², so it releases 2,000 × 5 × 16.16 = 161,600 petals over 168 hours, or about 962 per hour. It throws no events for skipped time. A listener that fails is caught and reported, and the others still run.

### Used, with fallbacks

- **`seasonal-phenology`** is built. Use `current`, `at`, `identify`, `plant`, `between` and `subscribe`. Redraw when its revision changes.
- **`tree-framework`** has a spec but no code today. It is a required dependency, so all of its milestones must be finished before this item starts. They deliver `treeQA` with row selection and profile overrides (its milestone 1), `cut` (2), and full and automatic detail and the flight recorder (3). Use `setSeason(id, revision, channels)` with the blossom channel, `sockets(id, 'flower')`, `tree(id)`, `within`, its crown outline, its changed receipts and its cluster order. Send V × S in the blossom channel and never write the leaf or tint channels. Its spec does not promise custom spray models or a shareable wind function. If they are missing, draw the sprays in this item's own instanced batch at the flower sockets and export its wind shader code from there. Do not write a second wind formula.
- **`city-tree-inventory`** has a spec but is not a declared dependency. When it is present, use its species key and ID. Until then use `bindings.json`, described under Coverage. Retire the file when the inventory is installed. The cohort uses the municipal ID in both cases, so no tree changes its offset.
- **`surface-weather-layer`** is built. Its `contribute` call accepts only wetness, snow, ice and frost, so do not send petals through it. Add one petal stage to `SurfaceStage` in `src/things/surface-weather-layer/shader.ts`, before the wetness and snow steps, for the material roles `fields`, `built`, `bound`, `motor`, `window` and `flight`. With no petals the stage must return the base colour unchanged. Grass blades (role `grass`) get no petals and stand in front of those on the lawn. The stage exists only while the binding of `surface-weather-layer` is mounted, and that layer reports shader hook errors without throwing them. If the stage is missing, draw no ground or car petals and report it once.
- **Car petals need their own per-instance attribute**, an index into the car texture. Write it each time a car takes a slot in `Motors.receivers`. The existing `swRide` attribute cannot carry it, because its three values are in use and it is updated only while something is wet, icy or snowy.
- **`weather-system`** (use `totals` only) and **`environment-state`** (use `at(point)` for `exposure` and `wetness`) are built.
- **`level-of-detail`** is built. `registerPart` needs a level 0 and a `proof` for every level. Its listeners are not isolated from each other, so this item's listener must catch its own errors.
- **`world-streaming`**, **`material-library`**, **`asset-pipeline`**, **`save-state`**, **`capture-harness`** and **`performance-budget`** are built and are used through their existing calls.
- **Services that may be absent.** `ctx.get` returns only services named in the feature's `requires`. Look up an optional one, such as `city-tree-inventory`, with the `installed(id)` pattern in `src/things/seasonal-phenology/thing.ts`.
- **`vehicle-framework`** has only a spec. Use its `read(id)` when present. Until then read pose and speed from the game's cars through `src/motors.ts`.

### Existing code this touches

This item deletes and moves nothing. It adds one stage to `SurfaceStage`, one `bloomQA` getter to the `walk` object in `src/main.ts` beside `phenologyQA`, and possibly the wind export. The random draws and row order in `src/trees.ts` and `src/stalls.ts` must not change, because tests and streaming offsets depend on them. These tests must pass without edits: in `tests/`, `trees`, `aerial-trees`, `streets-trees`, `hazel-trees`, `world-streaming`, `surface-fit`, `weather` and `weather-system`; in `src/things/surface-weather-layer/`, `film`, `service`, `shader` and `winter`; and in `src/things/level-of-detail/`, `policy` and `street`. Each name ends in `.test.mjs`. There is no canopy test or capture test today.

`SurfaceStage` ends its shader cache key with `-surface-2-` and the role. Change the number when the petal stage is added, so a cached program without it is never reused.

**Capture harness.** Its `draw()` saves and restores the instance arrays of the woods, so that one capture cannot disturb the next. Give this item's spray batch the same treatment.

**Fast travel.** The overview is the separate `Aerial` scene in `src/aerial.ts`. It draws each tree as one instanced crown, a painted ground with the material role `flight`, and painted cars unrelated to the real ones. It starts to fade in at a height of 160 m and is complete between 180 and 315 m. Milestone 5 supplies blossom to its trees by row number in `data.treeRows`, through the compact flight records of `tree-framework`, and draws the far petal masks on its ground. The seeded draws for each row must stay the same. As a known limit, its painted cars carry no petals. Check 17 records the difference.

### Items that will use this one

No wishlist entry lists this item as a dependency. These items have a related job:

- **`airborne-seeds-and-petals`** owns petals in the air, including drift and linden bracts. It takes `release` and `petalsShed` and must not add ground petals. Until it is built, petals appear on the ground without being seen to fall.
- **`fallen-branches-and-tree-litter`** owns seeds, fruit, bracts and twigs on the ground. This item owns petals and whole fallen flowers.
- **`street-cleaning-and-litter`**, **`municipal-service-fleet`** and **`tools-and-yard-equipment`** call `clear` for sweepers and leaf blowers.
- **`car-washes`**, **`job-car-wash`** and **`vehicle-condition-and-wear`** call `washCar` or read `carLoad`.
- **`parked-vehicles`** supplies real arrival times, which replace the hashed one.
- **`insects-and-small-creatures`** can read `state` to find trees in flower.
- **Tree species items** may replace a recipe's model in `recipes.ts` under the same key, keeping the piece values.

### Test controls

Neither `bloomQA` nor `treeQA` exists today. `phenologyQA`, `clockQA` and `environmentQA` do. Milestone 1 adds `walk.bloomQA`, present only with `?qa` on localhost, and the same controls through `registerCapture('spring-bloom-sequence', …)`, which the capture harness reaches through `window.__take`. Later milestones add the controls that their checks name. `walk.things.restart` does nothing while the features are running, so call `walk.things.stop` first, and then read `walk.bloomQA` again.

- `reset()` clears shapes, bindings, forced values and moved cars.
- `cohort(value)` forces one cohort for every tree, and `cohort(null)` restores the real ones.
- `bind({row, key})` treats one legacy tree row as a named species until `reset`. It also passes the species to the `treeQA` profile override, so the leaves and crown match. An unknown key is passed on to `plant()`, whose error this item catches.
- `enable(false | true)` releases or rebuilds this item only.
- `state`, `load`, `carLoad`, `release` and `clear` as above.
- `rain([{from, through, mm}])` replaces the rain history for this item only.
- `arrive(carKey, instant)`, and `drive(carKey, {path, speed})`, which moves one parked car along a path at a fixed speed without a driver.
- `detail('full' | 'auto')` and `stats()`.
- `fault('spray' | 'mask' | 'storage' | null)`. Keep the choice in `sessionStorage`, so it still applies after a reload in the same tab. `null` clears it.
- `save()` calls `walk.things.flush()`, which writes at once. Loading is tested with a page reload.
- `ready`, a promise resolved when every visible spray, petal mask and car value has been uploaded. It must not wait for the frame loop, because `walk.freeze()` stops that loop. While frozen, draw the waiting masks directly instead of one per frame.

`cohort`, `rain` and `bind` do not survive a reload. A check that reloads must set them again.

## Coverage

The item covers every identified flowering tree on the whole map in both cities. The frozen inventories hold 14,727 such trees in Waterloo and 20,085 in Kitchener, 34,812 in total. These are the kinds named in the wishlist, with cultivars grouped:

- Serviceberry: Waterloo 2,172, Kitchener 2,449.
- Magnolia: 54 and 34.
- Redbud: 481 and 206.
- Crabapple: 473 and 1,076.
- Pear: 1,003 and 1,430.
- Lilac (shrub form): 62 and 65.
- Tree lilac: 1,281 and 4,028.
- Linden and basswood: 3,432 and 7,072.

The rest are maples, cherries and plums, dogwoods, tulip trees, catalpas, witch-hazels and rose of Sharon.

**In the current map.** The map has no Kitchener trees yet. I fetched the 4,868 municipal rows that fall inside its tree bounds and ran them through the phenology catalogue. Of these, 1,182 are flowering kinds, and 789 of those lie exactly on an existing tree row.

Each line gives the inventory rows and how many of them are on a map tree:

- Red and Freeman maple: 376, 295.
- Linden and basswood: 227, 144.
- Serviceberry: 187, 113.
- Crabapple: 75, 55.
- Pear: 79, 48.
- Tree lilac: 82, 30.
- Dogwood: 40, 29.
- Cherry and plum: 28, 26.
- Tulip tree: 40, 23.
- Redbud: 40, 22.
- Catalpa: 4, 3.
- Lilac: 1, 1.
- Magnolia: 3, 0.

`tools/things/spring-bloom-sequence/bind.mjs` writes `bindings.json`. It fetches both city layers, converts longitude and latitude with x = (lon + 80.542) × 80,920 and z = (43.47 − lat) × 111,110, and joins a record to a tree row only when they are within 0.02 m. Each entry holds the row number, city, municipal ID, species text and map date. If the date of `campus.json` differs from the file, use no bindings and report it. The 393 unmatched records and the other 15,417 rows show no blossom until `city-tree-inventory` supplies them. When Kitchener is added to the map, its trees need no change here.

Yard lilacs and other garden shrubs without a municipal record are placed by `foundation-shrubs`. It can call the same recipes.

Hawthorn, mountain ash, horse chestnut, yellowwood and black locust also flower, but the phenology catalogue does not mark them as showy. `stats()` lists them until their species items register a showy window.

## Art direction

**Silhouette.** Serviceberry is airy with sky showing through. Pear is a dense white egg shape. Crabapple is a low full dome. Redbud is a set of pink lines that follow the branches. Magnolia has separate large cups that point up. Lilac and tree lilac carry cones on the outside of a leafy crown. Linden flowers hang below the leaves and are best seen from underneath.

**Models.** Build one spray per recipe in Blender from a reproducible script and export GLB files. Model real cupped petals at the sizes in the recipe table, then bake them to cards. Keep every flower at its physical size on every tree, and vary only the number shown. Use the `vegetation` family of the material library with its normal and roughness maps, and let light through thin petals in the same way as leaves. Give petals small tears and brown edges as they age. There is no text or marking.

**Spray textures.** Use one shared pair of 2,048 × 2,048 atlases, one for colour with cutout and one for normal, roughness and light transmission. A 4 × 4 grid gives 16 cells of 512 pixels for the 16 recipes. A 16-pixel border on each side leaves 480 pixels. The longest cluster is the 0.30 m tree lilac plume, so it has 480 / 300 = 1.6 pixels per millimetre. Store them as BC7 or ASTC 4 × 4. Each is 5.59 MB with mipmaps, so the pair is 11.18 MB. Buds, open and spent looks share a cell through masks and tint.

**Ground petals.** The ground shader scatters single petals from a seeded pattern in world space, using a mask for how many to draw and in what colour. The pattern has no tile and never repeats visibly. When petals become smaller than a pixel, the shader uses the exact average of the same pattern. Petals are part of the ground surface, so they cannot float or clip.

- Near masks are 32 m squares of 256 × 256, or 0.125 m per texel, out to 80 m. At most 6 × 6 = 36 are live.
- Far masks are 128 m squares of 128 × 128, or 1 m per texel. Straight down from the flight's 545 m peak with a 56 degree view, the screen covers 580 × 1,030 m, so at most 6 × 10 = 60 squares are visible. Allow 64.
- Each mask holds premultiplied colour and load (4 bytes), petal length and width (2 bytes) and the fixed surface factor (1 byte). With mipmaps this is 0.612 MB for a near square and 0.153 MB for a far one.
- In total this is 36 × 0.612 + 64 × 0.153 = 31.8 MB. These are uncompressed because the graphics card draws them. Redraw at most one per frame, and only when the hour, a cleared shape or the area changes.

**Car petals.** Use the same petal pattern in the car's own rest coordinates. Store two half-float texels of 8 bytes per car, holding the four corner loads, centre load, strip load, mean age and recipe number. For the 6,663 cars that the map places today this is 0.11 MB.

**Triangles.** These are for the sprays only and are separate from the tree's own budget.

| Level | Triangles per spray | Per tree (288 sprays) | Worst number at once | Total |
|---|---|---|---|---|
| Near | 40 | 11,520 | 11 | 126,720 |
| Middle | 8 | 2,304 | 37 | 85,248 |
| Far | 2 | 576 | 100 | 57,600 |

The total is 269,568, and the limit is 300,000 in the camera view. The counts come from the bound trees. The densest group is 11 serviceberries within 20 m of (−937.53, 825.97). At most 30 trees of one window lie within 80 m of any of them, and at most 148 within 400 m, both for maples. The 37 middle trees leave room for overlapping windows.

**Draw calls and memory.** Add at most 3 draws to the camera view, 3 to the shadow pass and 1 for a mask update. Ground and car petals add none. Texture memory is 11.18 + 31.8 + 0.11 = 43.1 MB, and the limit is 45 MB. The added time is at most 1.0 ms at the median (chosen as 6 percent of a 60 Hz frame).

**Distance.** Register the sprays and masks with `level-of-detail`. Follow its rule that a reduced version may differ from full detail by at most 1 of 255 in any colour channel at any pixel. A tree never loses its blossom with distance.

**Reference to render beside it.** Use the approved upright broadleaf from `tree-framework` in its Summer view, with the same light and camera. If `art-reference-set` has an approved flowering tree when this is built, use that as well.

## Milestones

```json
[
  {"title":"Early and mid spring trees flower in order","goal":"The service, tree bindings, cohorts, buds and test controls work, and serviceberry, magnolia, pear, cherry and plum, redbud and crabapple open, peak and thin on their catalogue dates with their own sprays."},
  {"title":"The remaining kinds flower and fade","goal":"Maple, lilac, dogwood, tulip tree, catalpa, tree lilac, linden, rose of Sharon and witch-hazel flower on their dates, lilac plumes turn brown, and cut, dead or unidentified trees behave as specified."},
  {"title":"Petals collect on the ground","goal":"Petals build up, brown, wash away and can be swept on sidewalks, lawns, gutters and roads, with none on water, indoors or under roofs, and the same result after a reload or a time skip."},
  {"title":"Petals collect on cars","goal":"Parked cars gather petals on upward surfaces, shed them when driven, and leave a clean rectangle on the ground. After a reload the rectangles remain, cars that have not moved keep their petals, and a driven car starts clean in its home stall."},
  {"title":"Whole map at every distance within budget","goal":"Every bound flowering tree on the map is covered, reduced detail matches full detail while walking and in the fast-travel flight, and the frame and memory budgets hold."}
]
```

## Acceptance checks

These checks were worked out from code and map data. **None has been run.** The ground heights, surfaces, clear standing room and full camera arm at each player position came from running the game's terrain, collision and car placement code outside the browser. Nobody has looked at the views.

**Common setup.** East is x and south is z, in metres. Yaw 0 looks north, and positive pitch looks down. Use 960 × 540 at scale 1. The player view is the normal following camera, and fixed cameras have a 56 degree vertical view. All dates are in 2027 at 12:00 Toronto time, which is 16:00 UTC. Load with `?qa` and wait until `walk.things.ready` is true. Then set these in order:

1. `walk.freeze()`, then `environmentQA.replacePins('spring-bloom-sequence', {global: {wind: [0, 0]}})`.
2. `phenologyQA.setDepartures(0, 0)` and `clockQA.pin(epoch, 'Clear')`. Without the sky name, `pin` brings back the live weather report.
3. `bloomQA.reset()`, `bloomQA.cohort(0)` and `bloomQA.rain([])`.
4. `await walk.go(x, z, yaw, pitch)`, then `await bloomQA.ready`.

In the capture harness, use the case fields `when` (for example `2027-05-18T12:00:00-04:00`), `seed` 17, `sky` `Clear`, `pose` [x, z, yaw, pitch], `fixtures` and `cameras`. Replacing `Date.now` does not set the game's date. Every date in these checks, 28 October included, has the offset −04:00.

Use random seed 17. No key is pressed unless the check says so. The fixed camera does not follow the player's aim.

**Places**

| Name | Player x, z, ground | Yaw, pitch | Fixed camera x, height above sea datum, z | Yaw, pitch |
|---|---|---|---|---|
| Grove | −1224.5, 458, 17.07 | 0, 0.10 | −1224.5, 35.07, 474 | 0, 0.55 |
| Crab | 296, 440, −2.08 | 3.142, 0.05 | 296, 17.92, 425 | 3.142, 0.50 |
| Walk | 349.7, 707, −2.16 | −0.647, 0.20 | 349, 11.84, 716 | −0.60, 0.60 |
| Ivory | 418.5, 653.5, −3.09 | 2.486, 0.20 | 422, 10.9, 645 | 2.61, 0.65 |
| Lot | 350, 1139, 8.51 | −2.172, 0.25 | 354, 20.7, 1128 | 3.142, 0.65 |

The Grove is a mixed planting with seven redbuds (rows 3100, 3101, 3106, 3129, 3139, 3140, 3143), two serviceberries (2904, 3116), nine dogwoods and one linden (2980). Crab has twelve crabapples within 80 m. Walk has pears 2670 at (361.04, 695.75) and 2707 at (356.31, 702.71) between a concrete sidewalk and the road. Ivory has tree lilac 2619 at (413.51, 659.99) beside a sidewalk.

1. **Milestone 1, player view, order.** At Grove, capture 29 April, 15 May and 24 May. On 29 April serviceberries read F = 1 and redbuds 0. On 15 May redbuds read 1 and serviceberries 0, because their window ended on 6 May. On 24 May both read 0. Redbud flowers must follow the bare arms and shoots, and no other tree in view may be pink.
2. **Milestone 1, wide view, crabapples.** At Crab, use the fixed camera on 11, 14, 18 and 23 May. F is 0, 3/7 = 0.429, 1 and 1 − 5/7 = 0.286. V is 0, 0.612, 1 and 0.408. With S = 0.95 the visible sprays per tree are 0, floor(273.6 × 0.6122) = 167, floor(273.6) = 273 and floor(273.6 × 0.4082) = 111. All twelve crabapples flower and none of the other trees does. The bud amount on 11 May is 1, in the bud colour.
3. **Milestone 1, edge case, cohorts.** At Grove on 10 May call `cohort(null)`. Row 3106 has cohort −2 and reads F = 4/7 = 0.571. Rows 3100 and 3143 have −1 and read 3/7 = 0.429. Rows 3101 and 3139 have 1 and read 1/7 = 0.143. Rows 3129 and 3140 have 2 and read 0. Reload and repeat. The values must be identical.
4. **Milestone 1, magnolia, pear and cherry.** No magnolia in the current map lies on a tree row, so call `bind({row: 1676, key: 'magnolia'})` at Crab on 5 May. That tree stands at (297.43, 448.82), 8.9 m in front of the player. Expect F = 1, separate cups about 120 mm wide at the branch tips, and a leaf growth of 0.275 from `plant`. Then bind it to `ornamental-pear` on 9 May and `cherry` on 11 May, and expect F = 1 and the matching recipe each time. After `reset()` it is a crabapple again.
5. **Milestone 2, player view, tree lilac.** At Ivory on 25 June, row 2619 reads F = 1 and shows floor(288 × 0.45) = 129 cream plumes above green leaves. On 2 July F is 0 and all plumes are brown. On 9 July half the brown amount remains, because 7 of 14 days have passed. On 16 July none remains.
6. **Milestone 2, wide view, early summer.** At Grove, use the fixed camera on 6 June and 4 July. On 6 June the nine dogwoods read 1 and the linden 0. On 4 July the linden reads 1 and shows floor(288 × 0.6) = 172 hanging clusters, and the dogwoods read 0.
7. **Milestone 2, edge cases.** At Crab, bind row 1676 in turn to `red-maple` on 12 April, `common-lilac` on 26 May, `tulip-tree` on 13 June, `catalpa` on 19 June, `rose-of-sharon` on 10 August and `witch-hazel` on 28 October. Each reads F = 1 with its own recipe. Then bind it to `crabapple` on 18 May and use `treeQA.cut` to remove primary arm 0, which carries 24 of 288 positions. Expect floor(264 × 0.95) = 250 sprays and none in the air. Bind it to an unknown key. `plant()` throws, this item catches the error, and the result is no blossom, one reported reason and a game that keeps running.
8. **Milestone 3, player view, sidewalk.** At Walk on 14 May, five days after the pear peak, query `load` at (358.04, 695.75). This is concrete 3.0 m west of tree 2670. With H = 8.78 m the fallback crown gives R = 0.28 × 8.78 = 2.458 m, p1 = 1.8135, N = 0.5577 and w = 0.5853. Expect L = 0.5 × 0.5577 × 0.5853 × 0.3571 = 0.0583 and a covered fraction of 0.0566, each within 0.002. At 0.5 cm² each this is about 1,170 petals per square metre. If the pear species item has changed R, repeat the formula with the published value. Single white petals must be visible on the concrete near the player.
9. **Milestone 3, wide view, surfaces.** At Walk on 14 May use the fixed camera. Also query the verge at (361.04, 697.25), where p = 0.610, w = 1 and the grass factor is 0.5. Expect 0.5 × 0.5577 × 0.3571 × 0.5 = 0.0498. The planted ground at (356.5, 695.75), surface code 2, is 4.54 m away, beyond the 4.458 m edge, so expect 0. The road at (364.04, 695.75) is a traffic lane, so expect 0.0583 × 0.25 = 0.0146. The view must show a soft falloff, a brighter line along the curb and no circle or square edge.
10. **Milestone 3, edge case, rain and sweeping.** At Walk on 14 May set `rain` to 10 mm from 11:00 to 12:00 that day. This ages the petals by 2 days, J becomes 0.9 / 7 = 0.1286, and the sidewalk point reads 0.0210 within 0.002. Remove the rain, call `clear` on a 2 × 2 m square centred on the point, and expect 0. Move to 15 May. Only one day of petals has landed since, so J is again 0.9 / 7 and the point reads 0.0210, while outside the square J is 0.3571. Call `save()` and reload in the same browser profile. Repeat the setup for 15 May without `reset()`, and set `cohort(0)` and `rain([])` again. Expect the same values and an image within 1 of 255 per channel.
11. **Milestone 3, time skip and limits.** At Walk pin 1 May, then 14 May directly, and compare with stepping one day at a time. All loads must agree within 0.001. On 21 May the load is 0, because 12 days have passed since the peak. Query a point inside any building beside a bound tree, a point below a canopy and a point on water. All read 0. Take these three points from `stats()`, which lists one of each, and report any type that does not exist near a bound tree.
12. **Milestone 4, player view, parked car.** At Lot, bind row 11427 at (354, 1144) to `crabapple`, which has H = 8.1 m and R = 2.268 m. Set 23 May, five days after the peak. Call `arrive` for the car with key `353.67/1141.52/2` at 12:00 on 20 May. The car's centre is 2.50 m from the stem, so w = 0.7204 and N = 0.5275. Three days of petals give J = (3 − 0.9) / 7 = 0.3. The centre load that `carLoad` returns is 1.2 × 0.5275 × 0.7204 × 0.3 = 0.137, a covered fraction of 0.128, each within 0.005. Petals lie on the roof, hood and glass and none on the doors.
13. **Milestone 4, wide view, driving away.** Continue from check 12 with the fixed camera. Leave the clock pinned. Call `drive` for the car at 11 m/s from (353.67, 1141.52) to (428.3, 1188.2), which is 88.0 m, and advance it with 480 calls of `walk.step(1/60)`, which is 8 s. In the map data this line passes no building within 1.5 m and no tree within 1.4 m. The control ignores other parked cars. The body load falls to e^(−8) = 0.0003 of its start and the windshield strip to e^(−0.4) = 0.67 of its start. At the point where the car's centre stood, only petals from before its arrival remain, so J is 0.4 / 7 = 0.0571 and L is 0.0261. Just outside the rectangle at the same distance from the tree, L is 0.1629. The clean rectangle is visible and measures 1.76 × 4.29 m.
14. **Milestone 4, edge cases.** Before each part, call `reset()` and repeat the setup of check 12, including `bind` and `arrive`. First, repeat the drive of check 13 at 2.9 m/s for 8 s, which is 23.2 m, and expect no loss. Second, repeat it at 11 m/s with `replacePins('spring-bloom-sequence', {global: {wind: [0, 0], wetness: 1}})` and expect e^(−2) = 0.135 of the start on the body. Third, call `washCar` with 1 and expect 0 everywhere. Fourth, without driving, call `save()`, reload, and repeat the setup with `bind` but without `reset()` or `arrive`. Expect the same car values as before the reload. Fifth, drive the car as in check 13, call `save()`, reload in the same way, and expect the car in its home stall with every load at 0 and the same clean rectangle, with L = 0.0261 at its centre.
15. **Milestone 5, coverage.** Run `bind.mjs` twice and expect identical files. With today's `campus.json` expect 789 entries with the counts listed under Coverage. If the city data has changed, report the difference by municipal ID. Visit every streamed area in order and then in reverse. Each bound tree must have exactly one recipe and one blossom state. If `city-tree-inventory` is present, compare its flowering records with `stats()` and expect no missing ID.
16. **Milestone 5, player view, reduced against full detail.** At Crab on 18 May and Walk on 14 May, capture the player and fixed views with `detail('full')` and `detail('auto')` from the same frozen state. Every pixel must agree within 1 of 255 per channel. Then move the fixed camera at Walk backward from 5 m to 200 m along its view line in 60 even steps. The difference between the two versions may change by at most 1 of 255 from one step to the next.
17. **Milestone 5, wide view, flight.** On 18 May travel from Crab to Grove with the normal fast travel, and record the camera with the `treeQA` flight recorder. The distance is 1,520.6 m, so the peak height is min(545, 370 + 0.16 × 1,520.6) = 545 m. The upper part of the flight shows the overview scene, to which this milestone supplies blossom and far petal masks. Replay the recorded poses with full and automatic detail and require the limit from check 16. Leave out the pixels of parked cars while the two scenes fade into each other, because the overview's painted cars carry no petals, and report the largest difference on those pixels. Crabapples and the petals below them must be visible from the first pull until the clouds, with no pop.
18. **Milestone 5, performance.** At Crab on 18 May use the settled player view. Also use a player at (−937.5, 842), ground 7.60, yaw 0, pitch 0.05 on 29 April, which faces the densest serviceberry group. In each, time 30 renders after 5 warm ones, each ending with a one-pixel `readPixels`. Alternate three runs after `enable(false)` with three after `enable(true)` and `ready`, and compare the middle results. No time for either view has been measured yet, so the builder must first record both with the item off. Expect at most 1.0 ms more at the median, 7 more draws including shadows and 300,000 more camera triangles. `stats()` must report at most 45 MB of textures.
19. **Milestone 5, edge case, failure and restart.** At Crab on 18 May use `fault('spray')`, reload and repeat the setup. `walk.things.ready` must become true, the trees keep their leaves, the map and every other feature work, and one warning appears. Call `fault(null)` and `enable(false)`, and note the texture memory. Then call `enable(true)`, `enable(false)` and `enable(true)` without waiting between them. Only the last start may publish. After `ready`, the view must match check 16. After one more `enable(false)`, texture memory must equal the noted value. Finally call `enable(true)`, `walk.things.stop()` and `await walk.things.restart()`, read `walk.bloomQA` again, repeat the setup and expect the same view.

## Out of scope

- Flowering dates and the response to an early or late spring belong to `seasonal-phenology`.
- Tree shape, branches, leaves, wind bending and collision belong to `tree-framework`, and new tree placement belongs to `city-tree-inventory` and `private-and-woodlot-trees`.
- Petals, bracts and seeds in the air belong to `airborne-seeds-and-petals`.
- Seeds, fruit, twigs and bracts on the ground belong to `fallen-branches-and-tree-litter`, and autumn leaves to `fallen-leaves`.
- Yard shrubs, flower beds, bulbs and meadows belong to `foundation-shrubs`, `perennial-flower-beds`, `spring-bulbs` and `naturalized-meadows`.
- Sweeping crews, leaf blowers and car washes belong to their own items, which call the hooks above.
- Bees and other insects on the flowers belong to `insects-and-small-creatures`.
- Petals floating on creeks and ponds, petals resting on roofs and picking flowers are not included.
