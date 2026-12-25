# Residential lawns and their care levels

## Summary

Every house lawn in Waterloo and Kitchener belongs to a household and shows how that household looks after it. A front lawn is striped, tidy, dandelion-spotted, clover-filled, shaggy or replaced by a garden, and children's play and dry weather leave their marks on top of those six looks. Grass height comes from dated cuts and daily growth, so a lawn looks different after a mow, after a dry week and after rain. This item decides those facts and sends them to `lawn-grass-system`, which draws the blades. It adds its own weeds, lawn edges, bare patches and garden beds. A house keeps its habits through travel, time skips and reloads.

## References

All pages were checked on 24 December 2026. Where only a search summary was read, the entry says so.

**Rules and care**

- [City of Waterloo yard maintenance rules](https://www.waterloo.ca/home-and-property/trees-weeds-and-yards/follow-yard-maintenance-rules/), undated. Grass or weeds over 20 cm must be cut. Take 200 mm as the line between a long lawn and a violation.
- [City of Waterloo Lot Maintenance Bylaw](https://www.waterloo.ca/en/living/lot-maintenance-bylaw.aspx), undated. A naturalized area needs a buffer strip at least 30 cm wide and at most 20 cm high. Take the grass strip around front gardens.
- [Kitchener's "Your city rules"](https://heeleyinspections.com/wp-content/uploads/2014/01/Kitchener-Your-City-Rules.pdf), 2014 upload, search summary only. Kitchener uses the same 20 cm limit.
- [Region of Waterloo outdoor water use](https://www.regionofwaterloo.ca/programs-and-services/water-and-wastewater/conserving-water/outdoor-water-use-and-restrictions/), undated. From 31 May to 30 September lawns may be watered once a week by the last digit of the address, from 5:30 to 10:00 or 19:00 to 23:00. One inch a week is enough. Dormant grass survives four to six weeks. Take the weekday table and the hours.
- [Ontario lawn maintenance](https://www.ontario.ca/page/lawn-maintenance), search summary only because the page refused the request. Remove at most one third of the blade, and expect green growth 7 to 10 days after rain.
- [Scag on lawn striping](https://www.scag.com/pro-tip/lawn-striping-and-lawn-patterns/), undated. Stripes come from blades bent in different directions. Grass bent away from the viewer is lighter, and the same stripe is dark from the other side. Longer cuts stripe more strongly. The page gives no duration.

**How common each lawn is**

- [Statistics Canada table 38-10-0282-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=3810028201), 2023 survey, downloaded as CSV. For Kitchener-Cambridge-Waterloo, 65% of households had a lawn and 38% watered it the previous summer. Of those who watered, 57% used a sprinkler or sprinkler system. Take 38% and 57%.
- [Residential lawn alternatives, a study of Guelph](https://www.sciencedirect.com/science/article/abs/pii/S016920469800084X), 1995 survey of 19,901 front yards, search summary only. About 1.5% of front yards were lawn alternatives, meaning grass covered under 20% of the yard, and a later survey found several times more. Guelph is about 25 km from Kitchener. Take the 20% definition.

**Plants and pictures**

- [SARE on dandelion](https://www.sare.org/publications/manage-weeds-on-your-farm/dandelion/), undated. Leaves are 2 to 15.5 inches long in a flat rosette, and flower heads are 1 to 2 inches wide.
- [New Mexico State University on white clover](https://plantclinic.nmsu.edu/documents/white-clover-w-19.pdf), search summary only. Leaflets are 0.2 to 1.0 inch long and flower heads 0.5 to 1.0 inch wide.
- [City of Waterloo aerial at 128 Iroquois Place](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536820,4812510,536900,4812590&bboxSR=26917&imageSR=26917&size=800,800&layers=show:44&format=jpg&f=image) and [Kitchener's 2026 aerial at 11 Hermie Place](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer/export?bbox=541635,4811545,541715,4811625&bboxSR=26917&imageSR=26917&size=800,800&format=jpg&f=image). Use them only to compare lawn extent and patchiness, and copy no pixels.

**Project specs**

- [lawn-grass-system](lawn-grass-system.md), [seasonal-phenology](seasonal-phenology.md), [residential-lot-layout](residential-lot-layout.md), [property-condition-and-wear](property-condition-and-wear.md) and [tools-and-yard-equipment](tools-and-yard-equipment.md).

## Player experience

I walk down Iroquois Place in the middle of May and can tell three neighbours apart by their grass alone. The first lawn is clover, darker and softer than grass. The second is ordinary: green, a little uneven and dotted with yellow dandelions. The third has pale and dark stripes and a clean dark line where the grass meets the drive. When I cross the street and look back, the pale stripes have become the dark ones.

On the second lawn the grass is thin in one oval where the children play. I come back after the owner has mowed. The yellow is gone, the grass is short and even, and by the end of the week the dandelions are back. In a dry spell most of the street turns straw-coloured. One lawn keeps a green rectangle with brown corners, because the sprinkler does not reach them. One to two weeks after the rain returns the street is green again.

I can walk on any of these lawns. If I push a mower over one, only the strip I covered gets shorter. Nothing on screen scores it.

**A good version** has neighbours who differ for reasons that hold up next week. Weeds grow in uneven patches with bare grass between them. A shaggy lawn is tall right up to the drive and leans over its edge.

**A bad version** gives a whole street the same lawn, or random tints with no change in height. Dandelions sit on a visible grid or survive a mow. A lawn drops from long to short with nobody mowing it. Brown grass stops at a lot line as if painted. Weeds pop in as the player walks.

## Behaviour and numbers

### One record per lawn owner

A lawn record belongs to one site from `lotsIn`. It covers every turf polygon the lot spec offers on that site, split into `front`, `back` and `side` zones. Paving, beds, exclusions, decks, pools and buildings are already removed. The strip between the sidewalk and the road belongs to `boulevards-and-verges`. A row house with its own lot has its own record. Apartment and residence grounds are outside this item unless the lot row marks a private yard.

All seeded choices use `seed(key, site)`. It is `hash('residential-lawns', key, site)` from `src/things/material-library/catalog.ts`, passed through this 32-bit finalizer:

```text
h ^= h >>> 16; h = imul(h, 0x85ebca6b); h ^= h >>> 13
h = imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0
```

`unit(key, site)` is that value divided by 4,294,967,296, so it runs from 0 to just under 1. In these seeds, `site` is the full `building-classification` ID of the site's main building, such as `building-classification/footprints/campus-222365345`, so a lawn keeps its habits when lot rows are rebuilt. Use the lot's site key only if it has no such building. The finalizer is required, because without it neighbouring IDs get nearly equal values.

### Care

Care is a whole number from 0 to 100. Read it from `property-condition-and-wear` with `get(site)` when that item is installed. That item is not built, so until then use a fallback labelled inferred. The fallback borrows the 5.8%, 58.6% and 35.6% split which that spec reports for its `upkeep` level. Upkeep is a different number from care, so the shares are chosen, not measured. With r = `unit('care', site)`:

- r below 0.058: `floor(20 + 25 × r / 0.058)`, giving 20 to 44.
- r from 0.058 to below 0.644: `floor(45 + 25 × (r − 0.058) / 0.586)`, giving 45 to 69.
- r of 0.644 or more: `floor(70 + 31 × (r − 0.644) / 0.356)`, giving 70 to 100.

Looks use care and never upkeep, because a poor roof should not make a lawn shaggy. When the real care values arrive the street changes. That spec's care formula, ignoring vacancy, gives an estimated 26% of homes below 45 and 6% striped. Milestone 6 must count the real shares.

### The six looks

Take the first row whose condition is true.

| Look | Condition | Cut height | Dandelion cover | Clover cover |
| --- | --- | --- | --- | --- |
| Garden | `unit('garden')` below 0.05, front zone only | 65 mm strip | 0 | 0 |
| Shaggy | Care below 45 | 50 mm | 20% | 30% |
| Striped | Care 85 or more and `unit('style')` below 0.60 | 75 mm | 0 | 0 |
| Tidy | Care 70 or more | 65 mm, or 75 mm from care 85 | 0 | 0 |
| Clover | `unit('style')` below 0.15 | 65 mm | 3% | 40% |
| Spotted | Everything else | 65 mm | 7% | 3% |

The 65 mm cut comes from `property-condition-and-wear`. The 0%, 10% and 50% weed totals are its bands for upkeep, applied here to care by choice. The clover look exceeds its 10% because that household grows clover on purpose. These are chosen: the split between dandelion and clover, the 75 mm cut because longer blades stripe better, the 50 mm cut because an owner who mows rarely cuts low, and the 0.60 and 0.15 thresholds so that stripes stay a minority and clover appears on most streets. The 5% garden share is chosen above Guelph's 1.5% in 1995 because that share later grew. A garden house uses the other rows for its back and side zones.

### Growth and height

Height in millimetres is the height left by the last cut plus growth, limited to 300 mm. Growth is added at 04:00 local time for the calendar day that just ended:

`growth = monthly rate × (1 − S)`

S is the dry stress, field `S`, that `ground('turf', snapshot, water)` returns for noon of that day, from 0 to 1. The snapshot comes from `at(instant)`. The third argument is not a site. It is an optional object that may hold only `liquidMm`, `irrigationMm` and `inundated`, and any other key throws. The monthly rates are those of `property-condition-and-wear`: April 2.0 mm, May and June 5.0, July 2.5, August 2.0, September 3.0, October 1.5, and 0 from November to March. The rates already contain the season, so never multiply by vigour V as well.

Send the unscaled height to `stageTurf`. `lawn-grass-system` applies its own seasonal scale for drawing, which shows wilting and does not change the stored height.

### When a household mows

The interval in days is `round(7 + 0.35 × (100 − care))`, taken from `property-condition-and-wear`. It gives 7 days at care 100, 22 at care 56, 35 at care 20 and 42 at care 0.

1. The first cut of a year falls on 15 April plus `seed('spring', site) mod 14` days, so from 15 to 28 April.
2. Each later cut is due one interval after the last one, up to 31 October. There are no cuts from 1 November to 14 April.
3. If S on the front lawn is 0.5 or more on the due day, the household waits for the first day it is below 0.5. The rule is chosen because dormant grass does not need cutting.
4. The cut happens at minute `600 + seed('hour', site) mod 540`, from 10:00 to 18:59. The range is chosen to fall inside the 09:00 to 21:00 Sunday tool hours.
5. An empty property with care below 30 is not cut by its owner.

This is a function of the date, the site, the rain record and any recorded cuts. Evaluate the current year and the last cut of the year before, and never step through frames. A recorded cut replaces the next due cut if it came earlier, and restarts the interval from its own day.

These peaks were computed in Node for block 222365345, whose first cut is on 24 April 2027. The dry columns are the range over 150 random `weather-system` seeds:

| Care | Interval | Cuts, S always 0 | Tallest, S always 0 | Cuts, seeded rain | Tallest, seeded rain |
| --- | --- | --- | --- | --- | --- |
| 0 | 42 days | 5 | 239 mm | 4 to 5 | 237 to 239 mm |
| 20 | 35 days | 6 | 220 mm | 5 to 6 | 204 to 230 mm |
| 45 | 26 days | 8 | 195 mm | 7 to 8 | 174 to 209 mm |
| 70 | 18 days | 11 | 155 mm | 9 to 11 | 155 to 167 mm |
| 100 | 7 days | 28 | 124 mm | 21 to 28 | 122.5 to 131.5 mm |

Shaggy lawns pass the 200 mm limit in most years. A lawn just above care 45 can pass it when a dry spell delays its cut, so bylaw checks must read the height and never the look.

### What a cut does

A cut is applied as swept strips or as a whole lawn.

- **Swept strips** come from a visible mower, either the player's or a resident's. A player's cut height is the mower's own setting, 32 to 95 mm with a default of 60 mm in `tools-and-yard-equipment`, and not the look's height. Each accepted segment lowers grass within its effective width to the deck height, if the grass was taller. Store coverage on the 0.25 m grid of `lawn-grass-system`. When 95% of the lawn's area has been cut within 24 hours, record one whole cut and drop the grid. The 95% is chosen because corners by fences are out of a deck's reach.
- **Whole cuts** happen when nobody is watching. Hold a whole cut while any part of the lawn is within 120 m and inside the frustum of the player's camera, `walk.chase.camera`, or the player is within 65 m. Recording cameras do not count. The held state is kept in memory only. Apply it at the first moment neither is true. The 120 m matches the prepared radius below, and 65 m is the distance at which `yard-life` shows its residents. A held cut keeps its scheduled date, so the height comes out the same.

After any cut:

- Dandelion and clover stems taller than the new height are cut off. The share of flowers that has regrown is `clamp(days since cut / 4)`, so 0 at the cut, 0.5 after two days and 1 after four. Four days is chosen so yellow returns within one mowing interval.
- If more than one third of the height was removed, tint the lawn toward #9a9a62 with strength 0.5, falling linearly to 0 over 7 days. The pale stubble follows the one-third rule, and the colour, strength and days are chosen.

### Stripes and edges

Stripes are 0.53 m wide, the walk-behind deck width in `tools-and-yard-equipment`. For a scheduled cut the pass number is `floor(u / 0.53)`, where u is metres across the passes. Even passes lay the grass one way along the pass and odd passes lay it the opposite way. Send the lay vector and stripe mask through `stageTurf`. Each pass must be lighter or darker according to the view direction, never from a fixed tint. The `lawn-grass-system` spec accepts both layers but does not promise that shading. Milestone 2 must therefore add one term to that system's ground and blade material, agreed with its owner: linear colour × (1 + 0.07 × strength × d), where d is the horizontal lay direction dotted with the horizontal direction from the eye to the grass. Blades bent away from the viewer give d above 0 and look lighter. If the term is not accepted, draw the mask with no light and dark difference, and check 4 stays open.

- The pattern is `(seed('stripe', site) + cut number in the year, from 0) mod 3`. Pattern 0 runs parallel to the front edge, 1 runs at right angles to it and 2 runs at 45°.
- Strength is `base × clamp(1 − days / 7) × (1 − S)`. Base is 1.0 for striped lawns and 0.3 for all others except shaggy, which gets 0. At full strength the light and dark passes differ from the mean by 7% in linear light. All these values are chosen.
- Swept strips use the mower's real path and direction in place of the pattern.

Hard edges are where the lawn meets a drive, walk or sidewalk.

- **Striped lawns** are edged. Show a dark soil line 30 mm wide and 20 mm deep, with no blades over the paving.
- **Tidy lawns** have a clean edge with no soil line.
- **Spotted and clover lawns** lean 40 mm over the paving.
- **Shaggy lawns** lean 80 mm over it, broken into tufts 60 to 200 mm long.

These sizes are chosen. The lean does not change the walking surface.

### Weeds

A dandelion rosette is 200 mm across, inside the span the SARE leaf lengths give, and covers 0.0314 m². Plants per square metre are cover divided by 0.0314: 2.23 for spotted lawns, 0.95 for clover lawns and 6.37 for shaggy lawns. A clover tuft fills one 0.25 m cell of 0.0625 m², giving 0.48, 6.4 and 4.8 tufts per square metre at 3%, 40% and 30%.

Place both from stable candidate points. Dandelions use a Poisson-disc pattern with 0.18 m minimum spacing. Clover fills cells where a noise field with a 1.8 m wavelength is above the threshold that gives the wanted cover, so it forms patches 1 to 3 m wide. The spacing and wavelength are chosen to avoid a visible grid. Give every candidate a permanent rank from 0 to 1. A change in cover adds or removes the highest ranks and never moves a plant.

- Each dandelion has `1 + seed('heads', plant) mod 3` heads, a mean of 2. A head shows when its rank is below flower intensity × regrown share. Intensity is that of the `dandelion` key in `seasonal-phenology`: it rises from 3 May to its peak on 10 May and ends on 17 May. Clocks use its release window from 17 to 31 May.
- Stem height is the grass height plus 20 mm, from 40 to 300 mm. The 20 mm is chosen so heads sit just above the grass.
- Clover flowers use the `clover` key, which peaks on 10 July. Leaves sit at 0.9 × grass height, at most 120 mm.
- Rosettes and clover shrink with turf vigour V and are absent at V = 0. Clover stays green until S = 0.7, and dandelion leaves stay green at every S. This is chosen because both root deeper than lawn grass, so weeds stand out green in a brown lawn.

Remove grass blades under rosettes with the coverage layer of the turf patch.

### Dry weeks and watering

`seasonal-phenology` decides S from the rain of the last 14 days: S = (20 − water in mm) / 15, limited to 0 to 1, and always 0 outside its summer season. In the game that rain comes from `weather-system`, which is installed and passes its `totals` through `supplyHistory`. Its rain follows a random seed made for each new save and stored there, so every save has its own dry spells, and they repeat after a reload. A sky chosen by the player does not change these totals.

In a Node run of 150 seeds for summer 2027, S reached 0.5 in 147 summers and stayed there for 17 days on average. It reached 1 in 107. A lawn recovers when 20 mm has fallen in 14 days, so light rain can take longer than the 7 to 10 days in the Ontario summary.

The inferred 14-day spell in `ground.ts` is used only when no rain provider exists, so the game never shows it.

**One table of S for all lawns.** S depends on the lawn only through watering, so build one shared table with a value for each day from 1 June to 14 September. In Node, not in the game, a 14-day `totals` call took a median of 17 ms and a worst case of 27 ms. A 24-hour call took 1.7 and 13 ms. So:

1. Call `ground('turf', at(noon))` for the first day in season and read `source`.
2. If it is `weather-system`, ask for one noon-to-noon total per day, at most one per frame, and keep a sliding 14-day sum. Pass that sum as `liquidMm`, with the lawn's `irrigationMm` when it has any.
3. If it is anything else, call `ground` once per day without `liquidMm`, because a supplied `liquidMm` replaces the test value from `setWater`.
4. Rebuild when the rain source, a test override or the year changes. Until the table is ready, publish no lawn.

A builder must first time step 2 in the game.

Shaggy households never water. Of the others, `unit('water')` below 0.38 waters, and among those `unit('sprinkler')` below 0.57 uses a sprinkler and the rest use a hose. Watering covers the front lawn only and happens once a week from 31 May to 30 September. The last digit of the civic number sets the day: 0 or 1 Monday, 2 or 3 Tuesday, 4 or 5 Wednesday, 6 or 7 Thursday, 8 or 9 Friday. Use `seed('digit', site) mod 10` if the number is unknown. The start is 05:30 plus `seed('water-time') mod 240` minutes for even seeds and 19:00 plus `mod 210` minutes for odd seeds, for 30 minutes.

| Watering | Each week | In 14 days | S with no rain | Where |
| --- | --- | --- | --- | --- |
| Sprinkler | 25 mm | 50 mm, counted as 20 | 0 | A 9 × 7 m rectangle centred on the largest front turf polygon |
| Hose | 7 mm | 14 mm | (20 − 14) / 15 = 0.4 | The whole front lawn |
| None | 0 | 0 | 1 | Nowhere |

The 25 mm is the Region's one inch. The 7 mm is chosen so that a hand-watered lawn fades but does not turn brown. The sprinkler rectangle fades over its outer 1.0 m, and its size is chosen for one oscillating sprinkler. Pass these amounts as the irrigation layer and as `irrigationMm`, never as a tint. `ground` counts at most 20 mm of irrigation. Back lawns are not watered.

### Children's wear

A house has children's wear when its household in `resident-model` has a member aged 4 to 13. Match the legacy building number to `household.home`, then read each member's optional `age`. If the household or the ages are unknown, use `unit('kids')` below 0.30 and label it inferred. The 0.30 is chosen because no local count was available.

Choose the marks by `seed('play', site) mod 3`, in the largest back turf polygon, or in the front one if the back is under 60 m²:

1. A goal mouth, an oval 1.8 × 1.0 m, with a second one 8 m away if there is room.
2. A ball diamond with four bare spots 0.6 m across, 7 m apart.
3. A path 0.35 m wide from the back door to the gate or the play set.

Centre marks 1 and 2 on the point of the polygon farthest from its edges, and report that point in `state()`. If the mark does not fit, use the path. If there is no door or gate record, use one 1.2 m oval at the polygon's centre. All sizes are chosen for children's play in a small yard.

The bare fraction at the middle is 0.3 on 1 May, rises linearly to 0.7 on 30 June, stays there to 15 September and falls linearly to 0.3 on 31 October, where it stays until 1 May. It fades to 0 across the outer 0.25 m. The values are chosen so the mark is always visible and never fully mud. Play gear from `backyard-features` supplies its own worn patch. Where two patches meet, the larger bare fraction applies.

### Front gardens in place of lawn

A garden house replaces its front lawn with beds that cover 85% of the front free polygon, which leaves grass under Guelph's 20% line. A mowed grass strip at least 0.30 m wide and at most 200 mm high runs along the sidewalk and side lot lines, as the Waterloo bylaw requires.

`seed('layout', site) mod 5` picks the layout: one full bed, two beds with a 0.9 m mulch path, a central oval, a bed with three boulders, or a shrub border with low cover. If the front polygon is narrower than 3 m, use the full bed. Beds hold 4 plants per square metre at 0.35 to 0.6 m spacing in drifts of 3 to 9 of a kind. All these values are chosen. Plants keep 0.6 m clear of doors and walks and stay under 0.9 m tall within 3 m of a drive, chosen so drivers can see over them.

`perennial-flower-beds` supplies the plants once it is installed. Until then use this item's five plants: coneflower, black-eyed Susan, sedum, ornamental grass and hosta. Each takes its season from the matching key in `seasonal-phenology`.

## States and edge cases

**Loading.** Prepare lawns within 120 m of the player and hold them until 150 m. Prepare at most one lawn per frame. A lawn is published only with its height, cut, water, wear and weeds together. Until then the previous picture stays.

Lawns farther away still need the right colour, because the player sees them from hills, tall buildings and the fast-travel flight. For every lawn in a loaded lot page beyond 120 m, publish one compact patch with height, tint, stress, wear and garden ground, and draw no separate plants. Refresh these patches once per game day, at most eight lawns per frame.

**Which time.** Draw every lawn from `phenology.current().instant`, the time shown on screen, which a preview or a test pin can move. Date recorded cuts from `game-clock.now()`, the committed time. When the two fall on different lawn days, keep a new cut in memory with the shown date and save nothing.

**Daily change.** `subscribe` in `seasonal-phenology` calls its listener whenever the time changes, so every frame while the clock runs. The listener must return at once unless the lawn day, which starts at 04:00, or the rain source has changed. At 04:00 publish the new height, stress and wear for prepared lawns. A daily step is at most 5 mm. Blend it over one game hour so it is never seen as a jump.

**Time skips and travel.** Evaluate the lawn at the arrival time and publish it before the first picture. The result must equal the result of staying, except for a cut the player watched or made, which is recorded only because it was seen. A skip backward for a preview reads the dated function and writes nothing.

**A mower stops part way.** The strips already cut stay cut and the rest keeps its height. If 95% is not reached within 24 hours, keep the grid until the next whole cut. Reject a repeated segment serial and a segment more than 0.5 m from the lawn's support.

**Yard-life residents.** Four houses already have a visible mower in `src/yard-life.ts`: 219955608, 220675430, 221151708 and 219956324. The fifth yard, 219956329, washes a car. A mower is drawn only within 65 m of the player, while `choreTime` is true and after its model has loaded. `YardLife` does not say when that happens, because its `actors` map is private. Milestone 2 adds one optional callback to it, `mowing(home, x, z)`, called on each frame that draws a mower. Feed those points into the swept-strip rule with a 0.53 m width.

After one whole loop of 17.1 s has been seen, record a cut for that day, once per yard and day. `property-condition-and-wear` plans a `mowed(home)` callback with the same rule, so the two must share one. When the 40-minute window closes, cut the rest of the lawn under the not-watched rule. The interval restarts from that cut. If less than one loop was seen, drop the strips at the next whole cut and keep the ordinary schedule.

**Dormancy, snow and leaves.** In winter growth is 0, weeds and flowers are absent and the height stays under the snow. Snow cover hides the lawn through its own owner. Fallen leaves lie over it and do not change it. A lawn that was long in November is still long at the thaw.

**Rain and wind.** Rain changes only S. Weeds bend with the shared wind field and with contact pressure from `pressureAt(x, z, level)`.

**Feet, bikes and cars.** Every lawn uses the existing ground collision. Weeds, stripes and edges have no colliders, so the player and residents walk through them, and `lawn-grass-system` presses them down. Garden plants below 0.5 m have no collider either. Boulders and shrubs above 0.5 m stop a walker and a vehicle, and take damage through `damage-model`.

**Ownership changes.** When a household moves, water, children's wear and looks follow the new household from the next daily update. Grass height does not change. Garden beds stay with the house.

**Rebuilt or split lots.** On `lotChanged`, retire the old site's patches and evaluate the new site. Keep recorded cuts only if the lot row names the new site as successor.

**Save.** Save only recorded cuts, partly mowed grids and player changes, under `waterloo.thing.1.residential-lawns`. A recorded cut holds site, day, height and pattern in at most 48 bytes. Drop cuts from before the previous calendar year. A partial grid of 700 m² has 700 × 16 = 11,200 cells and is run-length encoded in at most 1,400 bytes. Keep at most 256 cuts and 8 grids, dropping the oldest unattended record first, so the entry stays under 24 KB: 256 × 48 + 8 × 1,400 = 23,488 bytes. The feature exports `version` 1 and `accepts`, and `setup` returns `save()`, because the store in `src/things/save-state/store.ts` needs all three. That store leaves a newer or damaged record untouched, and the session then runs on dated state.

**Failures.** If a weed or garden asset fails, retry once after 2 seconds, then draw the grass without that asset and record one fault. If `stageTurf` rejects a patch, keep the previous one and try again with the current revision. If the lot page is missing, that lawn keeps today's plain grass from `src/grass.ts` and is listed as not covered. A failed lawn never blocks travel.

One feature cannot fail alone at startup. In `src/things/feature-modules/index.ts` a `setup` that throws stops every feature and the map, and an `update` that throws releases this item and everything that needs it. So `setup` must only register listeners and return, without loading lot pages, grass or models. Load those later and record every error there as a fault. `walk.things.ready` is then true whether or not a lawn has loaded.

**Stop and restart.** On stop, cancel uncommitted patches, remove listeners, release lot handles and free this item's buffers. A result that arrives after stop, or from an earlier generation, frees itself and changes nothing. Stopping twice is safe.

**Quality levels.** Every quality level shows the same lawn state. Only the distance at which a drawn plant becomes ground colour may differ, under the pixel limits in check 17.

## Interfaces

Code goes in `src/things/residential-lawns/`. Of the project specs named in References, only `seasonal-phenology` is built today. The other four have no code.

`requires` lists `game-clock`, `seasonal-phenology`, `material-library`, `lawn-grass-system` and `residential-lot-layout`. A missing required ID stops the whole host, and every folder with a `thing.ts` is registered automatically. So do not add `thing.ts` until the last two are installed.

The other items are optional, but `ctx.get(id)` throws for any ID that is not in `requires`. Make `requires` a getter that adds an ID when `catalogue()` contains it, as `src/things/seasonal-phenology/thing.ts` does. Do this for `weather-system`, `resident-model`, `property-condition-and-wear`, `tools-and-yard-equipment`, `decks-patios-and-pergolas`, `backyard-features`, `perennial-flower-beds` and `damage-model`. Use the fallbacks named here when one is absent.

### Uses

The first two services are promised by specs and not built, so confirm these names when they are.

- `lotsIn(rect, signal)` from `residential-lot-layout`. It resolves to a handle with `rows`, `get(id)`, `revision` and `release()`. Rows give yard and free polygons, walks, drives, front edge, exclusions and the main building's ID. `lotChanged(listener)` reports edits. Take the building ID for `seed` from the row, because `building-classification.get(id)` answers only for loaded pages.
- `stageTurf('residential-lawns', revision, patches)`, `region(rect, level)`, `grassReady(keys, revision)`, `pressureAt(x, z, level)` and `grassChanged` from `lawn-grass-system`. `stageTurf` returns `commit` and `cancel`, and nothing shows until `commit`. Each patch needs a stable ID, support, level, rings, priority evidence, profile, source, and a date or inferred status. It carries height, cut ceiling, lay vector, stripe mask, tint, coverage, irrigation, wear and exclusion.
- `current`, `at`, `subscribe`, `ground('turf', snapshot, water)` and `plant(key, snapshot, condition)` from `seasonal-phenology`.
- `totals(from, through)` from `weather-system`, which returns `waterMm`, `liquidMm`, `freezingLiquidMm` and `newSnowCm`.
- `now()` and time conversion from `game-clock`.
- `get`, `complete` and `onChange` from `property-condition-and-wear`, when installed.
- Mowing segments from `tools-and-yard-equipment`, when installed, with operation, actor, start, end, width, height and sequence.
- The platform mask from `decks-patios-and-pergolas` and gear footprints from `backyard-features`, when installed.

This item does not need the `weeds` layer that `property-condition-and-wear` asks `lawn-grass-system` to add. It draws its own weeds and sends only coverage and mean tint.

### Who decides

- **Height and cuts.** Once installed, this item alone stages household lawn height. The mowing timetable and lawn patch of `property-condition-and-wear` stop, as its spec says. After each whole cut, call `complete({serial, site, parts: ['lawn'], day, by})`. That item's own height ignores dry weeks, so it can read higher than this one. The drawn lawn and bylaw checks follow this item.
- **Care** is decided by `property-condition-and-wear`.
- **Bare ground.** `worn-grass-and-desire-lines` owns real soil change from traffic. The larger bare fraction applies.
- **City contractor cuts** are decided by `property-condition-and-wear` or `bylaw-enforcement`, and enter through `cut`. The first orders a cut after 28 days in a row above 200 mm, and must count those days from `lawn()`, not from its own height.
- **A player's cut** always beats the schedule.

### Provides

- `lawn(site, instant?)` returns look, care and its source, height by zone, S by zone, last and next cut, pattern, stripe strength, weed cover, watering, wear, days above 200 mm and revision. It returns null for an unknown site.
- `lawnAt(x, z)` returns the site, zone, height, S, clover cover and bare fraction, or null. It is a new method on this service and does not replace `lawnAt` in `src/grass.ts`.
- `lawnsIn(rect, signal)` returns a releasable list of the same records.
- `cut({serial, site, day, by, height, segment?})` returns `accepted`, `duplicate` or `rejected` with a reason. An unknown site, field or `by` value is `rejected`, never ignored. Without `segment` it is a whole cut.
- `due(site, instant)` returns the next cut and next watering, with start time and duration.
- `cover({owner, site, rings, kind})` places a cover over the lawn and returns a remover. `kind` is `dropping`, `hollow`, `mound` or `bed`, and any other value throws. Covers are not saved, so each owner must place its own again after a reload.
- `lawnChanged` fires once per committed change with sites, bounds, reason and revision. The daily update sends one event per frame's batch, not one per lawn. Listeners should only mark work to do later, and an error in one is caught and recorded.

### Hooks for dependent items

None of these items has a spec file yet, so their use may change.

| Item | Hook |
| --- | --- |
| `summer-heat-and-drought` | S by zone, and `due` for running sprinklers |
| `canada-geese` | `lawnsIn` with height, and `cover` for droppings |
| `rabbits` | `lawnAt` clover cover, and `cover` for nest hollows |
| `yard-and-driveway-work` | `due`, `cut` with segments, and the watering rectangle |
| `animal-signs-and-nests` | `cover` for mounds and mole hills |
| `landscaping-and-snow-contractor-rigs` | `lawn`, `due` and `cut` with a contractor as `by` |

`job-landscaping` reads the stored lay and uncut area and owns quality and pay. The `lawn/mow` action in `smart-object-actions` reports its fraction through `cut`.

### Existing code

Change no line of `src/grass.ts` or `src/height.ts`. `lawn-grass-system` keeps `grass.ts` as its fallback. In `src/yard-life.ts` add only the optional `mowing` callback on `YardLife`, unset by default, and call it beside the existing `pass` line. This feature sets it from `setup` and clears it on stop. Keep `yards`, `choreTime` and `pass` as they are.

The file is used or named by `src/main.ts`, `src/things/exposure-and-tonemapping/qa.ts`, `src/things/character-animation/owners.ts`, `tests/yard-life.test.mjs`, `tests/environment-state.test.mjs` and `tests/resident-model.test.mjs`. An optional callback leaves all of them valid. Delete no files.

### Test controls

`walk.residentialLawnsQA` is delivered in milestone 1 and grows with each milestone. It has:

- `force(block, values)` for look, care, lastCut, cutHeight, pattern, water, kids, layout and empty. It resolves a legacy block number to its site, and throws for an unknown block or key. Forced values live in memory only, so a check that reloads must force them again.
- `cut(block, isoDate)` and `segment(block, from, to, width, height)`.
- `state(block)`, `stats()`, `audit()` and `settled()`. `settled()` waits for grass, weeds and beds.
- `detail('auto' | 'full')`, `failAsset(name)`, `present(false)` and `clear()`.

`registerCapture('residential-lawns', adapter)` gives the capture harness the fixture `{pins, steps}`, where `pins` are `force` values by block and each step is a tick, a method name and its arguments. It also gives the readiness gate `residential-lawns/settled`.

## Coverage

The lot rows place every lawn. On the current map this query ran on 24 December 2026 over `public/assets/things/building-classification/placements/footprints/`, `campus.json` and `cover.bin`:

```text
homes 1216 { 'detached Waterloo': 1068, 'row Waterloo': 126, 'semi Waterloo': 22 }
m2 p0,10,50,90,100  20  238  478  824  4162
none 0   sum 623187
most homes in 120 m: 61 at (843.07, 1031.95)
```

The pages hold 1,386 home rows, because 162 homes appear on two or more pages. Count each ID once. The areas count lawn-coded cells within 12 m of a house and nearest to it, sampled every metre. They include some boulevard, so treat them as an upper estimate until lot rows exist. All 1,216 homes have lawn.

The rules above, run on those 1,216 homes with fallback care, give:

| Look or overlay | Homes | Share |
| --- | --- | --- |
| Spotted | 554 | 45.6% |
| Tidy | 280 | 23.0% |
| Striped | 145 | 11.9% |
| Clover | 104 | 8.6% |
| Shaggy | 71 | 5.8% |
| Garden front | 62 | 5.1% |
| Watered by sprinkler | 273 | 22.5% |
| Watered by hose | 176 | 14.5% |
| Children's wear | 355 | 29.2% |

`property-condition-and-wear` plans for 146,852 occupied homes: 47,040 in Waterloo and 99,812 in Kitchener. That count includes flats, so there are fewer lawns, and nobody has counted them yet. The same rules cover them as their lot pages arrive. Kitchener has no detached, row or semi-detached home on the present map.

Variety comes from the looks, care, patterns, marks, watering, layouts, cut dates and lawn shapes. No two neighbours share the same weed positions.

## Art direction

**Silhouette.** A 65 mm lawn is a flat surface, and a 220 mm lawn hides a shoe and breaks the line of the drive.

**Colour.** Green, dry and dormant colours belong to `lawn-grass-system` and `seasonal-phenology`. This item adds these chosen colours: dandelion leaf #55752f, flower #e8b916, clock #d9d8cf, clover leaf #4c7038 with a paler #7d9a62 chevron, clover flower #e2dccb, mulch #4b382b and edge soil #3f3327. Leaves use the `vegetation` finish of `material-library`. Differences between neighbours should look like plants and not like filters.

**Detail and wear.** Dandelion leaves are toothed and lie flat, with one or two yellowed. Clover has three round leaflets. Bare patches show trodden soil with surviving tufts at the edge.

**Assets.** Build all plants in Blender from scripts in `tools/things/residential-lawns/` with fixed seeds and export GLB to `public/assets/things/residential-lawns/`. Make 4 rosettes, 4 clover tufts, 3 heads (flower, clock and clover flower) and 5 garden plants. That is 16 pictures, which fill one 1024 × 1024 atlas as 4 × 4 tiles of 256 pixels.

**Distance.** Rosettes, tufts and heads fade between 8 and 12 m from the eye, together with the grass blades. Past that, their cover and mean colour go into the turf patch tint. Yellow heads and clocks continue from 8 to 40 m as flat 40 mm points. At 40 m a 40 mm head is about 0.04 / 40 × 935 = 0.94 pixel on a 1080-line picture with a 60° view, so it can fade there. Garden plants use a 60-triangle form to 25 m and a 16-triangle form to 120 m, with the same silhouette and mean colour, blended from 20 to 25 m.

**Budgets.** The worst case is a shaggy lawn filling the whole 12 m circle, 452 m². It holds 452 × 6.37 = 2,880 rosettes and 452 × 4.8 = 2,170 tufts. The clover look holds 2,893 tufts and 432 rosettes, so buffers are sized at 2,900 of each.

| Part | Most visible | Triangles each | Total | Draws |
| --- | --- | --- | --- | --- |
| Rosettes | 2,880 | 24 | 69,120 | 1 |
| Heads near | 2,880 | 16 | 46,080 | 1 |
| Clover tufts | 2,170 | 40 | 86,800 | 1 |
| Heads far | 6,000 | 2 | 12,000 | 1 |
| Garden plants near | 1,100 | 60 | 66,000 | 1 |
| Garden plants far | 2,200 | 16 | 35,200 | 1 |
| Mulch beds | 4 homes | 1,088 | 4,352 | 1 |
| Lawn edges within 25 m | 6 lawns | 160 | 960 | 1 |
| Garden shadows | 1,100 | 60 | 66,000 | 1 |
| Total | | | 386,512 | 9 |

These limits come from arithmetic, and nothing was drawn or timed. The 6,000 far heads are chosen. A 40 m circle of nothing but spotted lawn would need about 11,000, so milestone 3 must count what Street really needs before fixing the buffer.

When plants have more than one open head, merge them into one 16-triangle cluster. The near garden count is two homes at 160 m² × 0.85 × 4 = 544 plants. The far count is the four garden homes near the densest street. The total is 24% of the 1,615,414 triangles `residential-lot-layout` measured at the House view. The grass budget of 120,000 blades stays with `lawn-grass-system`.

Texture memory is one 1024² colour and alpha atlas and one 512² normal map in KTX2, transcoded to ASTC 4×4 or BC7 at 1 byte per pixel. With mips that is (1.05 + 0.26) × 4/3 = 1.75 MB.

**Reference asset.** Render lawns beside the Arts Quad bench, `campus-bench.glb`, the reference `lawn-grass-system` uses.

## Milestones

```json
[
  {"title": "Household lawns with dated cuts and growth", "goal": "Give every lot on the map a repeatable care value, look, cut schedule and height that respond to season and dry weeks, and send the height to the grass renderer."},
  {"title": "Mowing, stripes and edges", "goal": "Apply mower strips and unwatched whole cuts, show view-dependent stripes, stubble and the four kinds of lawn edge, and save recorded cuts."},
  {"title": "Dandelions and clover", "goal": "Draw seeded dandelions and clover patches that follow household care, flower by date, lose their heads to a mow and grow back."},
  {"title": "Dry lawns, watering and children's wear", "goal": "Brown unwatered lawns in a dry spell, keep sprinkler areas green, bring lawns back after rain and show seasonal bare patches where children play."},
  {"title": "Front gardens in place of lawns", "goal": "Replace the front lawn of garden households with five bed layouts, a legal grass strip and seasonal plants."},
  {"title": "Every house lawn across the map", "goal": "Cover every residential lot in the loaded city data, prove the counts, fallbacks and distant views, and meet the performance budget on the densest street."}
]
```

## Acceptance checks

None of these checks has been run. `lawn-grass-system`, `residential-lot-layout` and this item have no code today, so no check can be set up until the first two are installed and the named milestone is delivered. The phenology, weather, clock and environment controls below exist now. Milestone 1 delivers `force`, `cut`, `state`, `stats`, `audit`, `settled` and `clear`, milestone 2 `segment`, and milestone 3 `failAsset`, `detail` and `present`.

**Common setup.** Use one capture-harness case for each date, on Ralph at 1440 × 900 with empty storage, `when` set to the date and time in the check, `sky` `Clear`, `seed` 713, neutral input and `wait` holding `game`, `terrain`, `pose` and `residential-lawns/settled`. Times are Toronto local. The harness pins the clock, so waiting never moves the game date, and it drives frames of 1/60 second. Its `seed` does not choose the rain. This item's fixture makes these calls before its pins:

- `walk.residentialLawnsQA.clear()`, `walk.phenologyQA.clearOverrides()` and `walk.phenologyQA.setDepartures(0, 0)`.
- `walk.phenologyQA.setWater(28)`, which gives S = 0 on every date, unless the check says **forced rain**.
- `walk.environmentQA.replacePins('residential-lawns', {wind: [0, 0], celsius: 20, humidityPct: 60, sky: 'Clear', precipitation: 'none', rateMmH: 0, cloud: 0, storm: false})`.

Allow two ticks after each change. Unless told otherwise, force house 222365345 to care 56, spotted, no water, no children.

**Plain page.** A harness case cannot reload, move a fixed camera or measure time, because it replaces `performance.now`. A check marked plain page opens `localhost` with `?qa` in one browser context. An init script replaces the whole `Date` object before the game loads, and `?qa` then pins the game clock at that time. Poll until `walk.things.ready` is true, make the calls above, then call `walk.freeze()` and `walk.go(x, z, yaw, pitch)` and step with `walk.step(1/60)`. Move the date with `walk.clockQA.pin(epochMs, 'Clear')`. For a picture set `walk.chase.camera` to the pose, call `walk.render()` and take the shot.

**Forced rain.** Leave `setWater` unset and call `walk.weatherQA.bind(draws)`, or use the `weather-system` harness fixture with the same `draws`. The row for `'*'` is `{1: 0.1, 4: 0.1, 8: 0}`, which gives light rain every day, about 1.8 mm in July and 1.5 mm in August, finished before noon. A dated row `{1: 0.9, 4: 0.1, 8: 0}` makes the day after it dry. So a dry spell from day A to day B needs dated rows from A − 1 to B − 1. The S values below were computed in Node from the game's own code with these rows.

Views, in metres east and south. Yaw −1.571 looks east, yaw 1.571 looks west and a positive pitch looks down. Fixed harness cameras use a 56° vertical field. Positions were checked in the map data, and nobody has seen these views in the game:

- **Near:** `walk.go(-204,566,-1.571,0.10)`, with the player's own view and a fixed camera in the same pose for stills. This is the sidewalk of 128 Iroquois Place, looking east at the front lawn. The samples N (−201, 566) and L (−198, 564) are lawn.
- **Wide:** the player stands at Near, and a fixed camera is at (−214, 47, 585), 42 m above the ground, with yaw −0.967 and pitch 0.885, which points at (−185, 4, 565). It covers houses 222365344, 222365345 and 222365346.
- **Mower:** `walk.go(635,-543,1.571,0.10)`, looking west at the yard of house 219955608. The cover data reads lawn there.
- **Street:** the player at (866, 1033) on Roslin Avenue South, yaw 1.571, pitch 0.05, looking west at house 243697048. A street tree at (855.88, 1024.32) stands clear of the middle of the view. The wide camera is at (890, 46.7, 1032), 45 m above the terrain, with yaw 1.571 and pitch 0.772, which points at (843, 1, 1032).

1. **Milestone 1, normal view.** In Near, on 28 June 2027 at 10:00, with the unforced seeds and care 56, the interval is 7 + 0.35 × 44 = 22.4, rounded to 22 days. The first cut is 15 April + 9 = 24 April, then 16 May, 7 June and 29 June. Expect height 65 + 21 days × 5 = 170 mm at L. Force lastCut to 28 June and capture again. Expect 65 mm and visibly shorter grass beside the same drive.

2. **Milestone 1, wide view.** In Wide, on 15 May 2027 at 13:00 with no forced values, expect these fallback records: 222365344 care 46 and clover, 222365345 care 56 and spotted, 222365346 care 90 and striped. If `property-condition-and-wear` is installed, force those care values. Expect the three staged heights to equal `state()` and no height change across the sidewalk or drive.

3. **Milestone 1, edge case: a dry fortnight.** Plain page, forced rain, dry from 10 to 23 July 2027, so the dated rows run from 9 to 22 July. Force a last cut on 1 July. On 23 July at 13:00 expect the following. S is 0 at noon up to 11 July. From 12 to 22 July it is 0.029, 0.135, 0.240, 0.362, 0.483, 0.605, 0.726, 0.848, 0.969, 1 and 1. The sum of 1 − S over the 22 days from 1 to 22 July is 15.6, which adds 15.6 × 2.5 = 39.0 mm. The height is 104.0 mm, within 0.5. The cut due on 23 July waits, because S is 1. With `setWater(28)` and the draws unbound, the height just before that cut is 65 + 22 × 2.5 = 120 mm. Reach the date once by pinning each day in turn and once with a single pin, and expect equal records. Then, with `setWater(28)`, force care 20 with cuts on 29 May and 3 July. Just before the July cut expect 50 + 3 × 5 + 30 × 5 + 2 × 2.5 = 220 mm.

4. **Milestone 2, normal view: stripes.** In Near, on 17 June 2027 at 13:00, force striped, care 94, pattern 1 and lastCut 17 June. Expect 75 mm, passes 0.53 m wide, 20 passes across 10.6 m and strength 1. Capture from Near, and from a fixed camera at (−193, 6.2, 566), 1.7 m above the ground and 2 m in front of the house wall, with yaw 1.571 and pitch 0.21, looking west at N. This check needs the shading term that milestone 2 adds to `lawn-grass-system`. Pattern 1 runs toward the house, along both views. The passes that were light in one view must be dark in the other. On 20 June expect strength 1 − 3/7 = 0.571, and on 24 June expect 0. The striped lawn has a dark 30 mm soil line at the walk.

5. **Milestone 2, wide view: nobody sees a jump.** Plain page, with `Date` set to 15:10 on 29 June 2027, the player at Near and the seeded cut due at minute 916, which is 15:16. Take the Wide picture, then put `walk.chase.camera` back to the player's view. Pin 15:20 and step two ticks. Expect no change to the lawn and a held cut in `state()`. Call `walk.go(0,0,0,0)`, which is 601 m away on open lawn, step until `settled()`, then return to Near and take Wide again. Expect 65 mm and a cut dated 29 June at 15:16.

6. **Milestone 2, edge case: a partial mow.** Plain page in Near, with `Date` set to 28 June 2027 at 10:00 and 170 mm of grass. The committed and shown days are then equal, so the cut is saved. Send one segment from (−201, 562) to (−201, 570), width 0.53 m and height 60 mm. Expect 60 mm along the strip, 170 mm at L and an area of 8 × 0.53 = 4.24 m² within one 0.25 m cell along its border. Send the same serial again and expect `duplicate`. Call `walk.things.flush()`, reload in the same context, force the same values and expect the same strip. Make `localStorage.setItem` throw and send another segment. It must show for the session and leave the saved bytes unchanged.

7. **Milestone 2, the existing resident.** Plain page in Mower, with `Date` set to 09:42 on 5 June 2027, a Saturday. `choreTime` opens at 09:41 and closes at 10:21 when it is at least 10 °C and dry, which the environment pins above provide. Force house 219955608 to lastCut 30 May and care 98, so the interval is 8 days and the next cut is not due until 7 June. The grass is 75 + 2 × 5 + 4 × 5 = 105 mm. Step until the mower model has loaded and is drawn, then step 1,027 more ticks, which is 17.1 s or one full loop. Expect a cut ring of 13.854 × 0.53 = 7.34 m², within 10% because the grid cells are 0.25 m, and uncut grass inside and outside it. Pin 10:22, move to (0, 0) and return. Expect the whole lawn cut on 5 June. Repeat with only 300 ticks of the loop seen, and expect no recorded cut and the next one still due on 7 June.

8. **Milestone 3, normal view: a mow removes the yellow.** Plain page in Near, on 10 May 2027 at 12:00, with lastCut forced to 24 April. Flower intensity is 1. For each 100 m² of spotted lawn expect 7 / 0.0314 = 223 plants, within 5%, and about 446 heads. Apply a whole cut with the player at (0, 0) and return. Expect 0 heads and the same rosettes. On 12 May at 12:00 expect a head share of intensity 5/7 × regrown 2/4 = 0.357, so about 159 heads per 100 m², within 10%.

9. **Milestone 3, wide view.** In Wide, on 10 May 2027 at 12:00, expect clover patches on 222365344, yellow points on 222365345 and none on 222365346. No regular grid may show in the plant positions. The minimum rosette spacing in `state()` is at least 0.18 m.

10. **Milestone 3, edge cases.** Force shaggy and expect dandelions at 6.37 per m² with every spotted-look plant still in place. On 15 January expect zero plants. For the failure, use a plain page whose init script makes requests for the dandelion model fail, because `failAsset` cannot be called before the features have started. Expect one retry after 2 seconds, one fault, normal grass and `walk.things.ready` true. Then call `failAsset('dandelion')` followed by `clear()` on a working page, and expect the same single retry and fault.

11. **Milestone 4, normal view: August.** Forced rain, dry from 3 to 16 August 2028, so the dated rows run from 2 to 15 August. In Near, on 16 August at 12:00, the last 14 days hold 0 mm and S = 1. Force water to sprinkler with last digit 8, whose Fridays in the window are 4 and 11 August. Expect S = 0 at the centre of the 9 × 7 m rectangle, S = 1 more than 1 m outside it and a soft edge between. With hose watering expect 14 mm and S = 0.4 across the front. With no watering expect S = 1. Back lawns read S = 1 in all three.

12. **Milestone 4, wide view: recovery.** In Wide, with the same forced rain and no watering on all three houses, capture 16, 24 and 30 August 2028 at 12:00, as three cases. Rain of 1.5 mm a day returns on 17 August. The windows hold 0, 12 and 21 mm, so expect S = 1, then (20 − 12) / 15 = 0.533, then 0. Colour must return gradually. No brown edge may follow a lot line between two unwatered lawns.

13. **Milestone 4, edge case: children's wear.** Force children and the goal mouth in the back yard of 222365345. Read the mark's middle from `state()` and place the player 4 m east of it, yaw 1.571 and pitch 0.3, so the mark is in view. On the present map the back yard is open lawn from about x = −174 to −163 at z = 570. The bare fraction at the middle is 0.3 on 1 May, 0.5 halfway to 30 June, 0.7 on 15 August and 0.3 on 31 October 2027. Overlap it with a second patch of 0.9 and expect 0.9, not a sum. Force no children and expect it gone at the next daily update.

14. **Milestone 5, normal and wide views.** In Near and Wide, on 25 July 2027 at 13:00, force garden on 222365345 and step through layouts 0 to 4. Each covers 85% of the front free polygon, within 2 points. A grass strip of at least 0.30 m borders the sidewalk. No plant stands within 0.6 m of a door or walk. Coneflowers are in full flower, because their peak is 25 July.

15. **Milestone 5, edge case.** Force garden on a front polygon clipped to 2.5 m wide and expect the full-bed layout. On 15 January expect dry stalks or bare mulch and no leaves. Walk through a sedum and expect no stop. Walk into a boulder and expect to stop. Clear the force and expect the original lawn, with no bed, collider or shadow left behind.

16. **Milestone 6, coverage.** Run `node tools/things/residential-lawns/check.mjs coverage`. Every residential row from `readLots()` with turf has exactly one record. `readLots()` and this script do not exist yet: `residential-lot-layout` delivers the first and this milestone the second. On the present map compare with the 1,216 classified homes and list every difference with its reason. With fallback care on those homes, expect 554 spotted, 280 tidy, 145 striped, 104 clover, 71 shaggy and 62 garden. Expect zero patches over paving, buildings or water. Repeat the audit with one lot page withheld. Expect its homes to be listed as not covered and the game to run on plain grass there.

17. **Milestone 6, reduced and full detail.** On 10 May 2027 at 12:00, capture Near, Wide and both Street views with `detail('auto')` and `detail('full')`. After a 3 × 3 pixel average, no 8-bit channel may differ by more than 2. No single pixel may differ by more than 8, which is chosen because plants near 40 m are about one pixel wide. The rest needs a plain page, because harness fixed cameras cannot move. Set `walk.chase.camera` to 121 poses spaced evenly from Near to Wide, render each one in both modes with the scene frozen, and expect the same limits at every pose. Then call `setWater(0)` on 1 August 2027 at 12:00. With the camera held at Wide, use `walk.go` to move the player from Near to (−380, 566), which is open ground more than 160 m from all three houses, and step until `settled()`. The three lawns change from prepared to distant patches. Each must keep the same mean colour, within 2 of 255 per channel.

18. **Milestone 6, performance, in the normal, wide and edge views.** Plain page on 10 May 2027 at 12:00, in both Street views and in Near with all three houses forced shaggy. The lawns within 120 m of (843.07, 1031.95) are 29 spotted, 11 tidy, 8 striped, 5 shaggy, 4 clover and 4 garden, which is 61. Warm up with 5 draws, then time 30 draws with `performance.now` around `walk.render()` and a `gl.readPixels`. Compare against `present(false)` in the same frozen scene. The median may rise by at most 2 ms and the 29th sorted sample by at most 4 ms, the allowance `lawn-grass-system` uses. From `renderer.info`, expect at most 386,512 added triangles and 9 added draws. Preparing one lawn takes at most 4 ms, chosen to fit in one 16.7 ms frame. Also time the shared S table with `setWater` unset. No frame may spend more than 4 ms on it, and if one `weather-system` day costs more, the table must be built in smaller parts before this check can pass. None of these limits has been measured. Call `walk.things.stop()` last. After stop, expect zero lot handles, listeners and buffers of this item.

## Out of scope

- Drawing blades, wind, footprints and the dry and dormant colours: `lawn-grass-system` and `seasonal-phenology`.
- Lot lines, yards and drives: `residential-lot-layout`. The strip by the road: `boulevards-and-verges`.
- Care values, owners and other signs of neglect: `property-condition-and-wear`. Fines and orders: `bylaw-enforcement`.
- Mowers, trimmers, hoses and their sounds: `tools-and-yard-equipment`. Residents doing yard work and the visible sprinkler: `yard-and-driveway-work`. Mowing as a paid job: `job-landscaping`.
- Weeds in cracks and along fences: `weeds-and-volunteer-plants`. Tall meadow yards: `naturalized-meadows`.
- The full plant range for beds: `perennial-flower-beds`, `foundation-shrubs` and `vegetable-and-community-gardens`.
- Lasting paths worn by traffic: `worn-grass-and-desire-lines`. Play sets, pools and backyard gear: `backyard-features`.
- Animals, droppings and burrows: `canada-geese`, `rabbits` and `animal-signs-and-nests`. Leaves on lawns: `fallen-leaves`.
