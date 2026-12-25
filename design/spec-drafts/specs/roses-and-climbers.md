# Roses, vines and climbers

## Summary

Boston ivy and Virginia creeper grow over the walls of older Waterloo buildings and through fences, each vine rooted in the ground and spreading around windows, doors, lights and signs. The leaves open in late spring, turn from the top down in fall, drop a few at a time, and leave a bare network of stems all winter. Shrub roses stand in front yards, climbing roses rise on trellises beside front doors, and clematis on small trellises frames the wall mailbox. Every plant follows the shared seasonal calendar, moves in the wind, takes snow and rain, and can be flattened, cut or burnt. Real dated plants come first, and a repeatable rule fills the other homes and fences with rows labelled as inferred. The item covers all of Waterloo and Kitchener as their buildings exist in the game.

## References

All web sources and data were read on 24 December 2026. The iNaturalist photos are mostly CC BY-NC, so ship none of their pixels. An observation shows a plant on that date and gives no count. Photo colours were read by eye. The projection is x east = (longitude + 80.542) × 80,920 m and z south = (43.47 − latitude) × 111,110 m.

### Wall and fence vines

- [iNaturalist 323717950](https://www.inaturalist.org/observations/323717950), 28 October 2025, ±13 m at (−83.6, −349.9). Boston ivy on dark brown brick is still mostly green with yellow and red margins and a sparse growing edge. The inferred host is the General Services Complex, building 350394201.
- [iNaturalist 325201613](https://www.inaturalist.org/observations/325201613), 6 November 2025, ±53 m at (48.7, −26.9). Dense crimson leaves cover pale buff brick, with bare stems at the foot. [iNaturalist 403114179](https://www.inaturalist.org/observations/403114179), 24 September 2026, ±39 m at (69.4, −43.3), shows green leaves with purple blotches. The inferred host of both is Physics, building 43250631.
- [iNaturalist 296486229](https://www.inaturalist.org/observations/296486229), 9 July 2025, ±23 m at (−648.3, −113.5). Solid green cover grows on red-brown brick around a yellow sign. The inferred host is South 1, building 141712447.
- [iNaturalist 402865596](https://www.inaturalist.org/observations/402865596), 23 September 2026, ±16 m at (−363.2, −58.3). The label says Boston ivy, but the photo shows five-leaflet Virginia creeper on board-marked grey concrete, about 15% red, trailing onto the ground. The inferred host is Health Services, building 43250611.
- [iNaturalist 248270772](https://www.inaturalist.org/observations/248270772), 19 October 2024, ±3 m at (3692.0, 417.2), beside Breithaupt Centre in Kitchener. Ivy covers a tall wall to its coping. About half the leaves have turned and the top is redder than the bottom.
- [iNaturalist 252013921](https://www.inaturalist.org/observations/252013921), 16 November 2024, ±22 m at (4161.3, 1340.7), CC0, Breithaupt Street. Sparse runners on black-painted block carry a few small peach and yellow leaves.
- [iNaturalist 305415505](https://www.inaturalist.org/observations/305415505), 10 August 2025, ±12 m at (1632.4, 614.9), King Street South. Green runners with small fruit clusters grow on salmon-painted block.
- [iNaturalist 405878957](https://www.inaturalist.org/observations/405878957), 4 October 2026, ±4 m at (−1997.6, 1824.6), Paradise Crescent. Boston ivy is still green on a weathered board fence.
- [Missouri Botanical Garden, Boston ivy](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=c267), undated page. It gives a height of 30 to 50 ft, three-lobed leaves 4 to 8 in wide and adhesive holdfasts.
- [Wikipedia, Virginia creeper](https://en.wikipedia.org/wiki/Parthenocissus_quinquefolia), undated page. It gives five leaflets 3 to 20 cm long, 5 mm pads and berries 5 to 7 mm across.

### Roses and clematis

- [iNaturalist 27468411](https://www.inaturalist.org/observations/27468411), 22 June 2019, Duchess Avenue, Kitchener. A violet-blue Jackmanii-type clematis is in full flower against grey siding.
- [iNaturalist 218907566](https://www.inaturalist.org/observations/218907566), 25 May 2024, at (−616.6, 876.1). An early large-flowered pink clematis with a darker stripe grows beside a white railing.
- [iNaturalist 188810986](https://www.inaturalist.org/observations/188810986), 18 September 2023, shows a second violet flush. [iNaturalist 33893069](https://www.inaturalist.org/observations/33893069), 3 October 2019, records sweet autumn clematis in Waterloo Park.
- [Clematis Jackmanii Superba, Missouri Botanical Garden](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?taxonid=264641&isprofile=1&basic=Clematis+%27Jackmanii+Superba%27), undated page. It gives a height of 8 to 12 ft, a spread of 3 to 4 ft, flowers 4 to 6 in wide in June and July, and pruning to 12 to 18 in before spring growth.
- [Agriculture Canada, Explorer roses](https://publications.gc.ca/collections/collection_2015/aac-aafc/A53-1891-1993-eng.pdf), 1993, and the [Canadian Rose Society Explorer list](https://canadianrosesociety.org/wp-content/uploads/2022/11/Explorer1.pdf), 2022 upload. John Cabot climbs 8 to 10 ft with deep pink flowers. William Baffin has canes 2.5 to 3.0 m long and blooms repeatedly.
- [Wikipedia, Knock Out rose](https://en.wikipedia.org/wiki/Rosa_'Knock_Out'), undated page. It gives a height of 0.60 to 1.21 m, a spread of 0.9 to 1.2 m, and flowers 5 to 7 cm wide with 5 to 13 petals.
- [CBC, community mailbox conversion](https://www.cbc.ca/news/canada/kitchener-waterloo/kitchener-community-mailboxes-mail-door-delivery-replaced-2027-9.7232908), 12 June 2026. Door delivery continues in autumn 2026, so a local house has its mailbox on the front wall.

### Game data

- `public/assets/campus.json`, dated 13 December 2026, holds 2,391 blocks. The counts in this spec come from a script that read this file.
- `public/assets/things/kitchener-heritage-districts/0.json` to `2.json` hold 1,359 rows. Of these, 520 have `YEAR_BUILT` and 497 are earlier than 1946.
- The [placement rules](vegetation-placement-rules.md), [seasonal calendar](seasonal-phenology.md) and [building shell](building-shell-generator.md) specs define the interfaces used below.

## Player experience

The player walks along the south side of South 1 in July. Ivy rises from two thick stems, fans out over the brick and stops short of the window frames. At the General Services Complex, a low band of ivy fills the wall under the long windows. Up close, each three-lobed leaf is a separate shape. Leaves overlap like shingles, tips down, and cast small shadows on the wall. A gust ripples across them while the stems stay fixed.

On 6 November the ground floor of the Physics wall is crimson from side to side. Ten days later more than half its leaves are gone. In January only the stems remain, thick at the base and dividing into hair-thin runners, exactly where the leafy vine was. After a storm snow lies on the thickest stems and trellis rails and nowhere on the flat brick.

On a residential street in late June, a clematis with violet flowers as wide as a hand frames a black wall mailbox, whose lid, slot and house number stay clear. A pink climbing rose arches on a white trellis at another door, and shrub roses stand in a row under a third house's window. In October the roses carry a few last flowers beside orange hips. In winter their thorny canes are bare.

The player can brush through ivy, creeper and shrub roses, whose leaves and thin canes bend away and return. A trellis blocks the player like a thin panel. A car that hits a trellis breaks it, and the plant falls with it. No prompt or button is added, and vines cannot be climbed.

A good version reads as one plant from its foot to its last runner, keeps the same stems in every season, and has a different outline on every wall. In a bad version, leaves cover windows, float off the brick or repeat in tiles, the whole wall changes colour at once, or the winter stems do not match the summer cover. A bad rose is a green ball with dots, and a bad clematis hides the mail slot.

## Behaviour and numbers

### Repeatable values

Make every random value from a string key, with no shared random stream. Hash the UTF-8 key with 32-bit FNV-1a, then apply `h^=h>>>16; h*=2246822507; h^=h>>>13; h*=3266489909; h^=h>>>16` in unsigned 32-bit arithmetic and divide by 2^32. The result, `hash(key)`, is at least 0 and less than 1. The key for a building plant is `campus/ID/ROLE`, for example `campus/222365343/clematis`. Extra values append another part, such as `/lag`, `/cover` or `/variant`.

### Placement rules

Use a dated evidence row first. Where a `PlantingService` survey covers a place, its rows replace this item's inferred rows. Otherwise apply the rules below. All rates are chosen to keep each plant occasional, because no local count exists. The candidates come to (246 + 112 + 68 + 56) / 1,471 homes = 0.33 per home.

- **Homes** are blocks with `city.style` equal to `home`, a `front`, and a kind other than shed or garage. Call `homeEntries` and `clearSpans` in `src/city-homes.ts` for doors and clear wall. Left and right are measured facing the wall from outside.
- `clearSpans` removes only doors, each with 0.319 m on both sides. Windows still lie inside its spans, so every trellis must also pass the opening mask below.
- **Clematis** grows when the `clematis` hash is below 0.09, the clear span left of the main door is at least 1.25 m, and the trellis fits with 0.10 m to the wall corner. Its trellis centre is 1.309 m left of the door centre.
- **Climbing rose** grows when the `climbing-rose` hash is below 0.05 and the clear span to the right of the main door is at least 1.45 m. Move the 0.90 m trellis away from the door in 0.04 m steps, starting with its near edge at the start of that span. Use the first place where it touches no closed cell and keeps 0.10 m to the wall corner. When no place passes, the row is rejected as `opening`.
- **Shrub roses** grow when the `shrub-rose` hash is below 0.16 and the longer clear span beside the door is at least 1.00 m. The wanted count is 2 + floor(4 × hash of `shrub-count`), so 2 to 5. The span holds at most floor((span − 1.00 m) / 1.20 m) + 1. Plant the smaller number at the placement spec's 1.20 m pitch, centred in the span, with each foot 0.75 m from the wall.
- **Boston ivy on a home** grows when the `boston-ivy` hash is below 0.04. It uses the longer of the two edges next to the front edge, which must be at least 5.00 m long.
- **Boston ivy on an older institution** grows when the same hash is below 0.25 and the block's kind is church or school, or its style is `old` or `co-op`. It uses the longest edge. The building classification layer cannot supply age, because 2,840 of its 2,841 rows are inferred as 1961 to 1980.
- **Virginia creeper on chain-link** uses segments drawn by `Netting.run` in `src/park-fence.ts` that are at least 3.00 m long and at most 2.30 m high. Divide each segment into whole 3.00 m bays from its start. Its key is `fence/X/Z/creeper`, where X and Z are 10 times the bay centre coordinates in metres, rounded to integers. It grows when the hash is below 0.06.

In areas added later, use the building's construction year when it is known. Boston ivy rates are 0.12 before 1946, 0.08 from 1946 to 1960, 0.04 from 1961 to 1980 and 0.01 from 1981 onward. An unknown year uses 0.04. These rates are chosen, and the others stay the same.

Reject a chosen row and record one reason when any of these is true, testing in this order: `host-missing`, `paved` when the foot is on a road, walk, parking or indoor surface, `blocked` when another collider lies within 0.30 m of the foot, `adjoining` when less than 1.50 m is clear in front of the wall, `opening` when a trellis touches a closed cell between 0.35 m above ground and its top, `no-wall` when less than 2.0 m² can be covered, and `overlap` when the foot is within 0.60 m of an accepted plant from this item. Accept evidence rows first, then trellises, wall vines, shrubs and fence vines, each in key order. A rejection never moves the plant to a new place. The mailbox does not count as closed for a clematis trellis, because the arch has its own clearances. Evidence rows skip the `paved` test. The `life-centre` foot stands on the raised bed at y = 4.914 m, not on the terrain at 3.07 m.

### Evidence rows

Store these rows in `evidence.json` with source link, date, stated accuracy and `hostConfidence`. Wall ends are from `campus.json`. Patch sizes are chosen to fit the clear wall that the game draws today, and cover is chosen from the photos. A Node trace built each host with `Architecture.make` and measured the reachable cells. No wall has been viewed in the running game.

| Row | Host wall | Species | Patch | Cover | Fall lag |
|---|---|---|---|---:|---:|
| `gsc` | 350394201 edge 1, (−110.61, −347.86) to (−42.00, −382.07), base 4.73 m, height 6.86 m | Boston ivy | 21 to 29 m along the edge, 0 to 0.7 m high, 5.6 m² | 0.95 | 14 days |
| `physics` | 43250631 edge 25, (65.38, −54.25) to (78.74, −60.92), base 3.435 m | Boston ivy | the 14.93 m edge, 0 to 3.7 m high, 55.2 m², of which 54.2 m² is reachable | 0.95 | 0 days |
| `south-1` | 141712447 edge 13, (−653.96, −116.48) to (−647.43, −119.58), base 8.395 m | Boston ivy | the 7.23 m edge, 0 to 6.6 m high, 47.7 m², of which about 36 m² is reachable | 0.95 | 0 days |
| `health` | 43250611 edge 29, (−351.50, −68.56) to (−336.23, −63.27), base 0.382 m | Virginia creeper | 1.0 to 6.6 m along the edge, 0 to 2.7 m high, 15.1 m² | 0.70 | 0 days |
| `life-centre` | the south corner of the marble bed at world (−314.740, −204.942) | Boston ivy, chosen because the existing fan clings to a flat wall | 2.75 m and 2.40 m along its two faces, 0 to 3.5 m high | 0.55 | 7 days |

Two rows do not use the nearest wall, because the game draws it mostly as glass. These are Physics edge 23 and Health Services edge 33. Physics edge 25 is plain to 3.7 m and lies 11.7 m from the 2026 photo point and 32.0 m from the 2025 point. Health Services edge 29 is plain concrete to 2.7 m and lies 15.6 m from its photo point. All are inside the stated accuracies. The General Services Complex draws window ribbons from 0.8 m upward, so its ivy is a low band. If a later facade leaves brick between its windows, the patch may grow to 6.0 m high with cover 0.60. Label all three as inferred.

Breithaupt Centre at (3692.0, 417.2), Breithaupt Street at (4161.3, 1340.7), King Street South at (1632.4, 614.9) and the board fence at (−1997.6, 1824.6) are also stored. Each stays `host-missing` until a wall or fence exists within its stated accuracy. The nearest eligible wall then becomes its host.

### Growth of wall and fence vines

Write one pure function, `grow(row, mask)`, that runs in a worker and always returns the same plant for the same input.

1. Divide the patch into 0.10 m square cells. A closed cell cannot hold a stem or leaf.
2. Place one foot per 4.0 m of width, rounded up, at `(i + 0.25 + 0.5 × hash) × spacing`. Move each to the nearest open cell in the bottom row, which is the row at the foot height.
3. Give each open cell a random weight from 0.70 to 1.30. The cost of entering it is that weight times 1.00 going up, 1.35 sideways or 2.50 down. Diagonal steps multiply the average of their two directions by 1.414.
4. Accept the cheapest reachable cells from the feet until the accepted count is the cover fraction times the reachable count, rounded up. The least-cost path from each cell back to its foot is its stem, so the plant can never contain a loose piece.
5. Merge paths into tapered tubes. Stem radius is 1.5 mm × tips^0.42, limited to 17.5 mm. One tip gives 1.5 mm and 100 tips give 10.4 mm.
6. Offset each cell's path point by up to 0.035 m so that the grid does not show. Add runners 0.10 to 0.40 m long past the accepted edge, one per 0.5 m of edge, on open cells only.

Use 300 leaves per covered square metre for Boston ivy. The mean leaf is 0.13 m wide with an area of 0.0101 m², which gives 300 × 0.0101 = 3.0 layers. Leaf width runs from 0.07 m at the tips to 0.20 m at the base. Use 110 five-part leaves per square metre for Virginia creeper, each 0.16 to 0.26 m across. Shrink a leaf to as little as 0.07 m wide, or leave it out, when its outline at rest or at full wind swing would cross a closed cell. Leaves sit 0.04 to 0.15 m from the wall, droop 25 to 60 degrees and vary by up to 20 degrees in turn. Pads 5 mm wide sit at every stem node within 0.5 m of a tip. Values without a source here are chosen to match the July 2025 photo.

A home patch is min(edge length − 1.0 m, 7.2 m) wide and min(wall height − 0.3 m, 5.0 m) high, so it is never above 36.0 m². An institution patch is at most 14.4 m wide and 6.6 m high, or 95.0 m². Cover is 0.35 + 0.45 × hash, so 0.35 to 0.80. A fence patch is one 3.0 m bay to the top rail with cover 0.60. Its stems pass through the mesh and leaves show on both sides. Health Services also has runners reaching 0.60 m over the ground.

### Keeping openings clear

`tools/things/roses-and-climbers/masks.mjs` loads `plan` from `tests/world.mjs` and calls `new Architecture(plan, {walls, glass, windows, poster:{sign(){}}}).make(layout, true)` from `src/buildings.ts`, as `tests/health.test.mjs` does. It casts rays on the 0.10 m grid from 1.0 m outside the wall. The wall plane is the most common outward depth on the patch, because Health Services concrete stands 0.11 m outside its map line. Close each cell that hits:

- a surface more than 0.06 m from that plane, such as a frame, sill, light, sign or vent
- the `glazing` material or `surface` kind `GLASS` (3)
- a painted home window, which is `surface` kind 90 to 98, where the UV fraction falls inside the opening listed for that kind in `src/city-windows.ts`
- a door leaf from the layout's doors or `homeEntries`

Then widen closed areas by 0.12 m. Store one bit per cell and a signature of the host triangles. The build fails with the row name when a signature is stale. When the `shell(id)` service exists, use its openings and attachments with the same margin.

### Leaf seasons

Register the profiles below with `register('roses-and-climbers', records)`. The service adds the owner to each key, so query `roses-and-climbers/boston-ivy` and so on. Leave the shared plain `boston-ivy`, `virginia-creeper`, `rose` and `clematis` profiles unchanged. Each record needs provenance text for growth, colour, shedding, flowers and release. All leafy profiles use form `deciduous` with dry-leaf value 0, because the existing bed form never reports fallen leaves. Turn dates are fitted to the photos. Dates without a photo are chosen from the shared `herb`, `rose` and `clematis` calendars.

| Profile | Leaves start | Full leaf | Turn starts | All turned | Bare |
|---|---|---|---|---|---|
| `boston-ivy` | 1 May | 5 June | 1 October | 5 November | 25 November |
| `virginia-creeper` | 28 April | 1 June | 18 September | 12 October | 5 November |
| `rose` | 20 April | 1 June | 10 October | 25 October | 15 November |
| `clematis` | 20 April | 1 June | 25 September | 15 October | 1 November |

G, K and D are the calendar's growth, colour and drop progress from 0 to 1. A wall's `lag` is 0 to 14 whole days, `floor(15 × hash)`, unless the evidence table fixes it. Query the profile at the current instant minus the lag for the turn and drop only. Use zero lag for growth. Shift the interval given to `between` by the same lag.

Each leaf has a unique rank r from 0 to 1. Sort leaves by 0.45 × (1 − height fraction) + 0.25 × shade + 0.30 × hash, where shade is 0 for an outer leaf and 1 for the deepest. Rank is (sorted position + 0.5) / leaf count, so upper outer leaves turn and fall first.

- Colour blend is `clamp((1.1 × K − r) / 0.10, 0, 1)`. At K = 0 every leaf is green, and at K = 1 every leaf has turned.
- The mean blend is 1.1 × K − 0.05 whenever K is between 0.091 and 0.909.
- A leaf is attached while G is greater than 0 and r is greater than D. The test on G is needed because the calendar resets D to 0 at the new year.
- Leaf scale is `clamp(1.3 × G − 0.3 × r, 0, 1)`.

The dates fit the photos. On 19 October K is 0.51, matching the half-turned Breithaupt wall. On 28 October the 14-day lag gives 0.37 at the General Services Complex, still mostly green. For creeper on 23 September the mean blend is 0.18, close to the 15% in its photo.

Summer ivy is sRGB `#3F6B2A`, with leaves varying by up to 8% in brightness. Turned Boston ivy uses crimson `#B0304A` for 45%, dark crimson `#8C2A3C` for 25%, orange `#C8502F` for 20% and yellow-green `#8FA03A` for 10%. Turned leaves in the lowest and most shaded 15% use peach `#E08A5A`. Virginia creeper uses the two crimsons for 80% and orange for 20%. Rose leaves turn dull yellow `#B79A45` for 70% and bronze `#8A5A3A` for 30%. Clematis leaves turn brown `#7A5F42`.

Ivy and creeper carry blue-black berries 6 mm wide from 10 August, in clusters of 8 to 15 at four clusters per covered square metre. They disappear one cluster at a time from 1 November to 31 January. The start follows the August photo, and the rest is chosen.

### Roses

A shrub rose is 0.60 to 1.20 m tall and 0.90 to 1.20 m wide with 7 to 11 main canes. Flowers are 50 to 70 mm wide, with 40 at the largest flush. A climbing rose has 5 to 8 canes fanned over its trellis and reaching 2.4 to 2.8 m, with 70 flowers. Flower counts are chosen so that blooms cover roughly 10% to 15% of the plant. Colours are chosen. Shrubs are red 35%, pink 35%, white 12%, yellow 10% and apricot 8%. Climbers use deep pink 70%, red 20% and white 10%.

The calendar's `flower` value has no strength, so each flush with its own strength needs its own profile. Use three flower profiles with one window each: 8 June, 22 June and 18 July at strength 1.0; 18 July, 8 August and 28 August at strength 0.6; and 28 August, 18 September and 20 October at strength 0.5. The dates are start, peak and end. The number of open flowers is the largest flower count times the greatest strength × intensity of the three, rounded. Each flower site has a rank, and sites open in rank order.

Up to 25% of flower sites ripen to orange-red hips 12 mm long between 1 September and 15 October. Hips stay until 1 March. Canes are bare after 15 November. On 15 April shrubs are pruned to 0.30 to 0.45 m and regrow with G. Climbing canes keep their length. These dates and sizes are chosen.

### Clematis and trellises

| Clematis | Share | Flower colour and width | Start, peak, end |
|---|---:|---|---|
| Jackmanii type | 55% | violet `#5B3A96`, 100 to 150 mm | 12 June, 28 June, 25 July, then 5, 18 September and 5 October at strength 0.2 |
| Early large-flowered | 30% | pink `#D98BB4` with a darker stripe, 120 to 160 mm | 20 May, 5 June, 25 June |
| Sweet autumn | 15% | white `#F2F0E6`, 25 to 30 mm | 25 August, 12 September, 5 October |

The second Jackmanii flush is a separate profile, `jackmanii-second`, with one window. The number of open flowers uses the same rule as the roses. The shares are chosen. At its peak a trellis has 60 large flowers or 300 small ones. Silky seed heads replace 30% of finished flowers and stay until 1 March. The Jackmanii and autumn types stand as dry stems in winter, are cut to 0.40 m on 1 April and regrow to full height as G goes from 0 to 1. The early type keeps its stems.

A clematis trellis is 0.45 m wide and 1.80 m tall. A rose trellis is 0.90 m wide and 2.40 m tall. Laths are 20 mm wide and 12 mm thick at 0.15 m centres, held 0.05 m from the wall with the lowest lath 0.10 m above ground. White wood is used for 45%, cedar for 30% and black steel for 25%. All sizes are chosen.

The trellis collider is an upright panel as wide and high as the trellis and 0.10 m thick, centred 0.14 m from the wall line. The house wall's own collider has a radius of 0.105 m and would hide a collider at the laths.

The legacy mailbox centre is 0.838 m left of a 1.148 m wide door, and the lid top is at 1.314 m. The trellis stands on its far side, from 1.084 to 1.534 m left of the door. Three to five clematis stems leave it between 1.45 and 1.75 m high and arch over the lid until 0.70 m left of the door. No leaf or flower may come within 0.06 m of the box, within 0.15 m in front of its slot, or in front of the number plate or lamp. The legacy box is drawn only at the near detail level, and its heights rise with the ground at the door. When the house numbers and mailboxes item exists, use the box from its `mailbox(key)`.

### Movement, wetness and snow

Take one `wind-field` sample per square metre of wall and one per rose or trellis, with one `batch(points, out)` call per frame. Points are x, y, z triples and results are east and south pairs, capped at 25 m/s. A pinned wind returns exactly the pinned value, with no gust and no shelter. Leaf swing is min(12°, 1.5° × wind speed in m/s). Each leaf lags its neighbour by its distance along the wind divided by the wind speed, so a gust travels. Use zero lag below 0.1 m/s. Wall stems do not move. Free runners and rose canes bend by at most 0.06 m at the tip. These values are chosen to keep leaves off the brick.

When the player, a resident or an animal enters a shrub or fence vine, leaves and canes within 0.35 m of the body bend up to 0.15 m away. They return in 0.6 s after the body leaves. The body keeps its speed and takes no damage. Read the player from `ctx.player`, residents drawn nearby from `ctx.people.selected`, and other bodies from the physics service's `overlap`. It includes the animal bodies that `src/things/damage-model/animals.ts` registers.

Wet leaves use the shared surface weather layer. Snow lies on stems at least 8 mm in radius, rose canes, hips, dry seed heads and the top edge of trellis laths, up to the smaller of the shared snow depth and 30 mm. It never lies on a vertical wall face or on leaves steeper than 60 degrees.

## States and edge cases

### Loading and publishing

A row moves through `waiting`, `growing`, `ready`, `rejected` and `removed`. A row stays invisible until its stems, leaves, collider and textures are all ready, and then everything appears together before its cell is shown. Growth jobs carry the host revision and an abort signal. Leaving the cell aborts the job, and a late result with an old revision is discarded. If a job fails, retry it once, then mark the row `rejected` with `grow-failed` and print one console error. The rest of the cell keeps loading.

An error thrown from any feature's `setup` stops every feature and the map, and a rejected `stage` in `world-streaming` fails the whole area change. This item therefore catches a missing asset, mask, evidence file or worker itself. It prints one console error, publishes no plants and keeps the old Life Centre ivy.

Teardown removes listeners, workers, instance buffers, solver bodies and phenology registrations. `Bounds` in `src/physics.ts` has no way to remove a line, so set `breached = true` on each trellis line and call the physics service's `replaceWorld`. A later start reuses the same line objects and sets `breached` back to false, so a restart never adds a second collider.

### Season and time jumps

Leaf state depends only on the date, so jumping from July to January and back gives the same July plant. During normal play, leaves detach when the calendar reaches their rank, and the `between` interval reports them to the leaf litter owner. A jump of more than 24 hours spawns no falling leaves. Leap days and the change from 31 December to 1 January use the shared calendar. Pruning happens at 00:00 local time on its date and is never animated.

### Damage

Each foot, 48 m² wall chunk, shrub and trellis has one of the states `intact`, `flattened`, `cut`, `burnt` or `removed`. This item owns and saves these states. `damage-model` has different ones (sound, marked, damaged, failing and broken) and is used only for the trellis.

- A vehicle or a fall flattens a shrub. Shrubs have no solid collider, so find the body each frame with the physics service's `overlap`. The vehicle keeps its speed until its own spec assigns a drag to shrubs. The canes return over 20 s unless `destructible-vegetation` later sets another time.
- An impact of dose 6 or more breaks a trellis into 3 to 6 lath pieces, and the plant drops to the ground over 0.7 s. `damage-model` gives no dose below 0.75 m/s, and otherwise floor(speed × √(mass / 60)), with speed in m/s up to 40, mass in kg up to 4,000 and dose up to 200. A person at 80 kg and 1.4 m/s gives floor(1.62) = 1. A 1,500 kg car at 5 km/h gives floor(1.389 × 5) = 6. The limit is chosen between them.
- At dose 6 `damage-model` alone would take only 6 of 100 condition points from wood and 1 from steel. This item therefore subscribes to `resolved` events for the trellis part and breaks it itself.
- Impacts are reported only for solver bodies, so each trellis needs a fixed body from `registerBody` as well as its `Bounds` line. Pass the body's handle and part to `damage-model` `registerPart`. Use only the profiles `wood` and `steel`, because an unknown name becomes masonry. Contact between a person and a fixed body is ignored there. Test in Milestone 5 that cars reach the body, because the trace did not settle it for traffic.
- A cut foot stops feeding its cells. Their leaves turn brown over 3 game days and stay until a 15 m/s gust or the normal drop. The stems remain.
- Burning removes the leaves of a part in 8 s and leaves blackened stems. Fire spread belongs to the fire items, and until one exists only `force` sets this state.
- When a host wall part is destroyed, vine cells on it are removed at once. Cells left without a path to a foot follow the cut rule.

Damage persists across a reload by part key and state. The feature module declares `version`, `accepts` and `save`, reads `ctx.saved` in setup and calls `ctx.checkpoint()` after each state change. `flattened` is saved as `intact`, because it recovers in 20 s. Season, bend and wind are not saved. Removed evidence does not make another plant appear.

### Other cases

A host that changes revision keeps its old plant until the new mask and plant are ready, then swaps in one frame. A new sign or light closes its cells in the same way. If the house has no legacy mailbox, or a door swings through the arch, the clematis has no arch. Two plants cannot share a trellis. At night, leaves receive the same lights and shadows as the wall and never glow. A player indoors sees no ivy through a wall or across a window. Fence climbing stays allowed through a creeper bay, and the vine adds no grip or height.

## Interfaces

Put runtime code in `src/things/roses-and-climbers/`, tools in `tools/things/roses-and-climbers/` and assets in `public/assets/things/roses-and-climbers/`. Register with a feature-module `thing.ts`.

### Provided

- `climbers.query(rect, signal)` returns immutable rows with key, species, role, host ID, patch, foot, lag, confidence, source, state and rejection reason.
- `climbers.read(id)` returns leaf, turned, attached, flower and stem counts, damage state and level of detail.
- `climbers.onChange(listener)` reports `ready`, `rejected`, `damaged` and `removed`, once per committed change. Each listener runs in its own error handler and should only store the event for its next update.
- `leafDrop {row, from, through, count, palette, ground line}` is for `fallen-leaves`. Until that item exists, no litter is drawn.
- `foliageBrushed {row, body, speed}` is for later foliage sounds. This item plays no sound.
- `registerAttachment(owner, support)` lets porch posts, pergolas, noise walls, ornamental fences and post mailboxes offer a surface or line with a foot, height, width, normals and closed areas. The accepted roles are `wall`, `panel`, `post` and `mesh`. The offering item supplies its own evidence for a plant. An unknown role, species or variant throws an error that names it, here and in `stage`.

No wishlist item depends on this one. Likely users are `noise-walls`, `destructible-vegetation`, `winter-plant-protection`, `rockway-gardens-and-centre` and `decks-patios-and-pergolas`.

### Used

`vegetation-placement-rules`, `building-shell-generator`, `tree-framework` and `house-numbers-and-mailboxes` have specs but no code today. `fallen-leaves`, `destructible-vegetation` and `winter-plant-protection` are wishlist entries without a spec. Never list an unbuilt feature in `requires`. List every built feature used below there, because `ctx.get` returns only required features.

- From `vegetation-placement-rules`: `PlantingService.query`, `coverage`, `fit`, `slots` and `plantingChanged`, plus the rose and climber pitch of 1.20 m. Until the service exists, use the inferred rules here and terrain ground height for the foot.
- From `seasonal-phenology`: `register`, `plant`, `at`, `between` and `subscribe`.
- From `building-shell-generator`: `shell(id)`, `onShell` and `applyShellState`. Until it exists, use `campus.json` rings, `homeEntries`, `clearSpans` and the stored masks.
- From other built features: `wind-field` `batch`, `level-of-detail` `registerPart` and `changePart`, `damage-model` `registerPart`, `readPart` and `subscribe`, `physics-and-ragdoll` `registerBody`, `overlap` and `replaceWorld`, `performance-budget` `registerCost`, `material-library` `bind`, `asset-pipeline` `loadLevel` and `partsFor`, `world-streaming` `register`, `placement-data` `register` and `capture-harness` `registerCapture`.
- `physics.outdoor.line(a, b, r, base, top)` supplies the trellis collider for walking. Its `r` is a radius, so use 0.05 m with both ends 0.14 m from the wall line. Set `base` to the ground height and `top` to the ground height plus the trellis height.

### Existing code

| Existing thing | Decision |
|---|---|
| Ivy loop at the marble bed in `src/life-court.ts`, `for(let j=0;j<31;j++)` | Replace it with the `life-centre` row in Milestone 3. The 31 strands are drawn in the same mesh batch as the bed today, so first move them into their own named mesh. Hide that mesh only when the new row is `ready`, and show it again if the feature is torn down. The loop is the last user of `rnd=random(64125)`, so nothing else in the court changes. Keep the bed and its ground cover. |
| `courtSteps` and `marketCourt`, imported by `src/gathering.ts` | Unchanged. `tests/life-centre.test.mjs`, `tests/life-centre-photos.test.mjs` and `tests/life-pac.test.mjs` do not mention the ivy and must still pass. |
| `trellis` in `src/plaza-patio.ts` and `src/vietnam.ts`, and the porch trellis in `src/west-villa-facade.ts` | Keep. They receive a plant only from dated evidence. |
| `src/park-fence.ts` wire and colliders | Keep. No list of drawn segments exists, so Milestone 3 adds a read-only one to `Netting.run`. Its importers are `bike-cage`, `park-ballparks`, `park-choice`, `park-cricket`, `park-dogs`, `park-sports`, `park-stadium`, `park-tennis` and `rail-bed`, and none needs a change. |
| `homeDoor` mailbox in `src/city-homes.ts` | Keep. Publish its box centre and size without moving it. |

The host building decides its openings, `PlantingService` decides whether a surveyed plant exists, and this item decides its shape. Phenology decides dates, but damage overrides season for a cut, burnt or removed part.

### Test control

Milestone 1 delivers the global `window.climberQA`. Set it in setup on a loopback address with `?qa` and delete it on cleanup, as `src/things/sign-face-generator/thing.ts` does with `faceQA`. The `walk` object is created after features start, so setup cannot attach to it. Later milestones extend the control. Register its waits with `registerCapture`.

- `ready()` resolves when every row in the loaded area is `ready` or `rejected`.
- `rows()` and `read(id)` return the data above. `evidence()` lists the evidence rows.
- `visible(bool)` hides or shows this item only. `level(0, 1, 2 or undefined)` forces a detail level or returns to automatic.
- `stage(role, {host, x, z, yaw, length, height, variant, seed, lag, draw})` places one test plant and returns its ID, which depends only on these arguments, so saved damage finds it again after a reload. `read(id)` also returns its damage `partKey`. Lag is 0 unless given. A published row on the same host wall is hidden meanwhile. A staged plant passes the same rejection tests as a real one.
- `enabled(bool)` tears down or rebuilds only this item, because `walk.things.stop` and `restart` act on every feature.
- `choose({year, draw})` returns whether the later-area ivy rule grows a plant, without placing it.
- `cost()` returns this item's main and shadow triangles and calls, texture bytes, leaf bytes, and the longest worker and main-thread growth times.
- `grow(row, mask)` runs the growth worker on supplied data, with an optional abort signal.
- `reset()` removes staged plants and forced states.
- `force(id, state)` sets a damage state. `body(id, x, z)` places a test body for bending.

## Coverage

The current Waterloo map gives these candidates before rejection. The query over `campus.json` printed `{"homes":1471,"noDoor":0,"shrubHomes":246,"shrubs":679,"clem":112,"clemNoRoom":18,"rose":68,"roseNoRoom":16,"ivy":56,"ivyShort":3,"inst":38,"instIvy":12}`. The fence query found 247 runs, 1,594 segments of at least 3 m, 6,265 m of fence, 2,006 bays and 125 chosen bays.

- 679 shrub roses at 246 homes, in 5 colours on 4 base plants
- 112 clematis of 3 types and 68 climbing roses in 3 colours, on 3 trellis finishes
- 56 home and 12 institution ivy walls and 125 creeper fence bays, each grown for its place
- 5 evidence rows with a current host

The trace of the drawn facades rejects 33 clematis and 45 climbing roses as `opening`, which leaves at most 79 and 23. All 68 ivy walls have at least 2.0 m² that a vine can reach. Ground class and nearby colliders were not traced for every row.

An inferred row on an edge that already has an evidence row is rejected as `overlap`. The tool prints the candidate count, the published count and the count of each rejection reason, and they must add up.

Kitchener and the rest of Waterloo have no buildings in `campus.json` yet. The same tool runs over every `world-streaming` cell that supplies buildings, using the later-area rates. It reads the 520 heritage rows with a known year by address or outline before it uses an unknown year. Until those buildings exist, the coverage report lists the area as `waiting for buildings`, not as finished.

## Art direction

Render each plant beside `public/assets/campus-bench.glb` and beside the upright broadleaf in summer from `tree-framework`. The bench checks scale and material response, and the tree checks leaf green, gloss and light through leaves. Until `tree-framework` is built, use the nearest broadleaf tree the game already draws.

### Shape

The ivy outline is irregular, with thin fingers at its edge, denser cover near the foot and bare gaps around openings. Close leaves are cut shapes, slightly folded at the main vein. Boston ivy has three pointed lobes, a notched base and a gloss roughness of 0.45. Virginia creeper has five separate toothed leaflets with roughness 0.60. Older stems are grey-brown with flaking bark, and runners are red-brown. Rose canes are green, browner at the base, with thorns 6 to 9 mm long. Roses are cupped, with overlapping petals. Clematis flowers are flat, with 4 to 6 broad parts and a pale centre.

Leaves transmit 25% of sunlight, which is chosen. A dark contact shadow falls on the wall behind dense cover. Painted trellises are chipped at joints, cedar is silver on its upper faces and steel rusts at its ground screws.

Model the leaves, flowers, fruit, canes, four shrub bases, three climbing rose bases, three clematis bases and trellis parts in Blender with a repeatable script and export GLB files. Wall and fence growth uses those leaf and pad meshes.

### Textures

Every texture pair has colour with opacity in the first map and normal, roughness and light transmission packed in the second.

- The leaf atlas is 2048 × 2048 in a 4 × 4 grid of 512-pixel cells. It holds 4 Boston ivy leaves, 3 creeper leaves, 2 rose leaves, 2 clematis leaves, 1 clematis flower, 2 rose flowers, 1 fruit cluster and 1 seed head, which makes 16.
- The cluster atlas is 1024 × 1024 in a 4 × 4 grid of 256-pixel cells. It holds 4 ivy clusters, 2 ivy edges, 3 creeper clusters, 3 bare stem networks, 2 shrub roses, 1 clematis and 1 climbing rose, which makes 16.

Store both as KTX2 UASTC, transcoded to BC7 or ASTC 4 × 4 at 8 bits per pixel. The leaf pair is 2 × 4 MiB × 1.333 = 10.67 MiB with smaller levels. The cluster pair is 2 × 1 MiB × 1.333 = 2.67 MiB. The total is 13.33 MiB and the limit is 14 MiB. A cell has an 8-pixel border. Colour is a tint multiplied in the shader, so seasons need no extra textures. The `asset-pipeline` `loadLevel` cannot read KTX2, so ship the atlases as separate files. Milestone 1 adds their loader, following the compressed-texture decoder in `material-library`. Bark, wood and steel come from the material library.

### Detail and budgets

| Plant | Full | Middle | Far |
|---|---:|---:|---:|
| Shrub rose | 4,000 | 1,200 | 240 |
| Climbing rose with trellis | 9,000 | 2,700 | 500 |
| Clematis with trellis | 7,000 | 2,100 | 400 |
| Wall or fence vine, per m² | 1,200 | 300 | 40 |
| Stems of one 48 m² chunk | 3,000 | 1,000 | 200 |

Numbers are triangles. A full ivy leaf uses 4 triangles, so 300 leaves make 1,200. Use the asset class `section` for every plant, because the climbing rose, the middle clematis and the 2048-pixel atlas exceed the limits of class `prop`. Aim for full detail to 40 m, middle to 120 m and far to 300 m. These are aims, because `level-of-detail` chooses by size on screen and by recorded proof. Where a level fails the comparison in the checks, keep the finer level and report the extra triangles. Beyond 300 m, use the far level until its host building is itself reduced.

A script placed every candidate and evidence row, then summed these costs around each plant and at 10 m steps out to 40 m from it. It ignored view direction, walls in the way and rejections, so its results are above any real view. The highest total was 324,059 triangles at (−329.15, 1097.68), where three institution ivy walls stand within 40 m. An ordinary dense street at (−341.8, 1265.1) gave 207,505. The limit is 360,000 triangles in the main view, which leaves 35,941 for damage pieces and berries.

The Physics wall at full detail is 55.2 × 1,200 + 2 × 3,000 = 72,240 triangles. Shadows always use the middle shape for every plant within 40 m, so a detail change never alters a shadow. The highest shadow total was 71,021 triangles at (−884.18, 1021.63), and the limit is 120,000.

The draw limits are 40 calls in the main view and 20 in the shadow pass. Join all loaded plants by material and level in one draw batch each, and cull each plant inside it. Give each plant its own `batch` key in `level-of-detail`, because parts that share a key all return to full detail when their levels differ. Five materials (leaf, cluster, stem, trellis and flower) at three levels need at most 15 main calls. Leaf data uses 16 bytes per leaf, so a 36 m² wall with full cover uses 10,800 × 16 = 172,800 bytes. The limit for all loaded leaf data is 12 MiB. Growing one 48 m² chunk may take 40 ms in the worker and at most 1 ms on the main thread per frame. These limits are chosen and none has been measured. In Milestone 1, measure draws, memory and growth time for the Physics wall on Ralph before building the other plants.

## Milestones

```json
[
  {"title":"Wall ivy that grows around openings","goal":"Build the ivy leaf and stem assets, atlas loader, growth worker, exterior mask tool, evidence rows and climberQA with its enabled control. Show continuous July ivy on the General Services Complex, Physics and South 1 with every opening clear."},
  {"title":"Fall colour, leaf drop and bare winter network","goal":"Connect wall ivy to the seasonal calendar, fall lag, wind, rain and snow. The same stems must carry green, turning, thinning and bare states."},
  {"title":"Virginia creeper on walls and fences","goal":"Add five-leaflet creeper to Health Services and chain-link bays with a list of drawn fence segments. Split the hand-made Life Centre ivy into its own mesh, then replace it with a grown vine."},
  {"title":"Roses, clematis and trellises","goal":"Build shrub and climbing roses, three clematis types, trellises and the clematis arch that leaves the wall mailbox, number and lamp clear, with flowers, hips, pruning and winter canes."},
  {"title":"Damage, distance detail and cost","goal":"Add bending, trellis solver bodies, the dose rule, this item's own saved damage states and an isolated comparison view, prove the reduced levels match full detail, and meet the triangle, draw, memory and growth limits."},
  {"title":"Coverage across Waterloo and Kitchener","goal":"Run evidence and inferred placement over every available building and chain-link fence, account for each candidate, and add later Waterloo and Kitchener cells as their buildings load."}
]
```

## Acceptance checks

### Common setup

Use a clean save, a 960 × 540 window at pixel ratio 1, Chrome on Ralph with Metal, and the America/Toronto time zone. Coordinates are metres east and south. Yaw and pitch are radians. Wait for `walk.things.ready`, `body.ready` and zero loading opacity. Pin the date with `clockQA.pin` at 12:00 local time, which is 16:00 UTC for check dates from 31 March to 31 October and 17:00 UTC for the other check dates. Use 2026 for every date. Call `phenologyQA.clearOverrides()` first and then `phenologyQA.setDepartures(0,0)`. Unless a check says otherwise, pin the weather with `environmentQA.replacePins('climbers-check', {wind:[0,0], celsius:15, humidityPct:60, sky:'Clear', precipitation:'none', rateMmH:0, cloud:0, storm:false})`. Use `await walk.go(x,z,yaw,pitch)` and `walk.update(0,true)`, then wait for `groundQA.settled()` and `climberQA.ready()`.

Player views use the normal following camera at that pose. Wide and close captures use a fixed capture-harness camera at the stated x, y and z, where y is absolute height. Its vertical field of view is 56 degrees, and it does not move when the player turns. Pitch is 0 unless stated, and positive pitch looks down. The camera looks along (−sin yaw, −cos yaw). Every numbered check starts with `climberQA.reset()`. Positions were traced as standable and clear in the map and collider data, but no check has been run in the game.

### Milestone 1

1. **Milestone 1, normal view of the General Services Complex.** Pin 15 July. Go to (−84.670, −351.855), yaw 0.462, pitch −0.08. A band of ivy up to 0.7 m high is visible under the windows straight ahead, 8 m away. `read('gsc')` reports K = 0, D = 0 and all leaves attached. The plant has ceil(8.0 / 4.0) = 2 feet, and every stem segment connects to one of them.
2. **Milestone 1, wide view of Physics.** Pin 15 July. Put the capture camera at (78.316, 6.037, −45.058), yaw 0.463, pitch 0, which is 14 m from the wall. Ivy extends across the 14.93 m wall with an uneven top, from ceil(14.93 / 4.0) = 4 feet. Hide and show it with `visible`. Changed pixels appear only on the vine and its shadow.
3. **Milestone 1, openings.** For `gsc`, `physics` and `south-1`, project every leaf and stem at rest onto the wall. None overlaps a closed cell. Repeat with a test mask closed in a 1.0 × 1.0 m square, whose widened area is 1.24 × 1.24 m. No part enters that area, and no cell is separated from its foot.
4. **Milestone 1, edge cases and repeatability.** Call `grow` twice with the same South 1 row and compare the bytes, which must be equal. Supply a completely closed mask and expect `rejected` with `no-wall`. Abort a growth job, start it again and expect one ready row and no second set of instance buffers. Wall ivy has no collider. Change one host triangle and expect the mask tool to exit with an error naming the row.
5. **Milestone 1, close view.** Pin 15 July. Put the capture camera at (−649.986, 9.939, −113.939), yaw 0.443, pitch 0, which is 4 m from the South 1 wall. Leaves are separate three-lobed shapes with overlap and shadows. All leaf widths are 0.07 to 0.20 m. No leaf crosses the brick surface.

### Milestone 2

6. **Milestone 2, fall colour in the normal view.** Go to (74.742, −52.215), yaw 0.463, pitch −0.08. Capture 24 September, 19 October, 6 November and 16 November. Physics has lag 0. The expected values are K = 0; K = 18/35 = 0.514 and mean blend 1.1 × 0.514 − 0.05 = 0.516; K = 1 and D = 1/20 = 0.05; and K = 1 and D = 11/20 = 0.55. Reported means are within 0.01 of these values, and attached counts are within one leaf of 100%, 100%, 95% and 45%.
7. **Milestone 2, later wall.** Capture the General Services Complex from check 1 on 28 October. With its lag of 14 days, K is 13/35 = 0.371 and the mean blend is 0.359, within 0.01. The mean height of turned leaves is greater than that of green leaves.
8. **Milestone 2, wide winter view.** Pin 15 January and use the camera from check 2. No leaf is attached, because G = 0. The stems are visible, and their positions are byte-for-byte equal to those from 15 July.
9. **Milestone 2, wind and snow edge case.** On 15 July at the pose in check 5, set steady wind to 0, 4 and 20 m/s. The largest leaf swing is 0°, 6° and 12°, within 0.1°. No leaf enters the wall and wall stems do not move. On 15 January add `snowDepthM:.10` and `celsius:-5` to the weather pin. Snow on stems of 8 mm radius or more is at most 30 mm deep, and vertical brick has none.
10. **Milestone 2, date jump.** At the pose in check 6, record 15 July, jump to 15 January, then return to 15 July. The two July leaf states are identical, and neither jump emits falling leaves. A pinned clock does not advance, so move the pin from 6 November 12:00 to 7 November 12:00 in 24 steps of one hour, with one update after each. `leafDrop` totals equal the decrease in attached leaves.

### Milestone 3

11. **Milestone 3, normal view of Health Services.** Pin 23 September and go to (−349.216, −63.539), yaw −0.333, pitch −0.08, which is 4 m from the wall. Five-leaflet creeper is visible on the concrete. K is 5/24 = 0.208 and the mean blend is 0.179, within 0.01. Runners reach no more than 0.60 m over the ground.
12. **Milestone 3, wide fence view.** Pin 12 October. Call `stage('fence-creeper', {x:76.35, z:-334.88, yaw:-0.9554, seed:1})`. Put the capture camera at (60.019, 6.131, −323.334), yaw −0.955, pitch 0. The fence is 1.289 m high, and one 3.0 m bay is crimson because K = 1. Leaves appear on both sides. The adjacent bays still show clean wire.
13. **Milestone 3, Life Centre replacement.** Pin 15 July and go to (−310.474, −197.017), yaw 0.494, pitch −0.08. The new vine wraps both faces of the corner, and the old ivy mesh is hidden. The rim of the bed may hide the lowest leaves. Call `enabled(false)` and the old mesh returns. Call `enabled(true)` and only the new vine shows. The three Life Centre tests pass.
14. **Milestone 3, fence edge case.** Use the `length` and `height` options of `stage` to offer a fence segment 2.99 m long and one 2.31 m high. Both are rejected by the placement rule. A segment 3.00 m long and 2.30 m high is accepted. The wire collider count is unchanged in all three cases.

### Milestone 4

15. **Milestone 4, clematis at the mailbox.** Pin 28 June. Call `stage('clematis', {host:222365343, variant:'jackmanii', seed:1})`. Go to (−241.450, 554.954), yaw −0.625, pitch −0.08. Sixty violet flowers are open. The lid, slot, number and lamp are visible. Clearance is at least 0.06 m around the box and 0.15 m in front of the slot.
16. **Milestone 4, wide view of roses.** Pin 22 June. Stage four red shrub roses with seed 1 at house 760113252. Put the capture camera at (−282.829, 8.100, 578.632), yaw 1.031, pitch 0. Each shrub has 40 open flowers. Their feet are 1.20 m apart, and heights are 0.60 to 1.20 m.
17. **Milestone 4, climbing rose through the year.** Stage a deep pink climbing rose with seed 1 at house 1176821715, whose trellis foot is at (−390.49, 1210.33). Go to (−387.360, 1207.830), yaw 2.245, pitch −0.08, which is 4 m from the foot. On 22 June it has 70 open flowers, on 8 August 70 × 0.6 = 42, and on 18 September 70 × 0.5 = 35. On 15 January it has no leaves or open flowers, but its canes, hips and trellis remain.
18. **Milestone 4, pruning edge case.** Pin noon on 14 April, 15 April and 16 April with the shrubs in check 16. Their height is unchanged on the first date and 0.30 to 0.45 m on the next two. Repeat 31 March and 1 April with the clematis in check 15. Its height goes from its winter height to 0.40 m. The early clematis type does not change.

### Milestone 5

19. **Milestone 5, reduced and full detail.** On 15 July, 6 November and 15 January, capture the Physics wall from (78.316, 6.037, −45.058), yaw 0.463, with levels 0 and 1. Set wind to zero. Stage one shrub, one climbing rose and one clematis at the hosts above and capture each at 20 m and at every distance where automatic selection changes level, with level n and level n − 1. Move the camera along the outward line from the plant, which is clear for 30 m at the climbing rose. Where a building blocks the line, use the isolated comparison view that Milestone 5 delivers. It draws one plant alone at the same distance and lighting, and the capture harness has no such view today. A level is allowed at that distance only when every pixel differs by at most 1 of 255 in each colour channel and coverage is identical. Failed levels are disabled there and listed.
20. **Milestone 5, normal view of bending and collision.** Use the four shrubs from check 16. Start at (−289.690, 574.517), yaw 1.031, pitch −0.08, and hold forward at walking pace for 5.0 s, then release. The player passes into the plants without a speed change caused by them until the house wall stops the body. Leaves bend by no more than 0.15 m and return within 0.6 s of `body` being moved 2 m away. Then stage the rose of check 17, start at that check's pose and hold forward for 5.0 s. The body centre stops about 0.19 + 0.29 = 0.48 m from the wall line, against 0.395 m without the trellis. The trellis remains intact.
21. **Milestone 5, damage edge case.** Call `walk.city.damage.contact(partKey, 'environment', 'explicit', {dose:5})` on the trellis from check 17, then use dose 6 in a reset scene. The first leaves it intact and the second breaks it. Use `force` to set one Physics foot to `cut`. Only cells whose path uses that foot turn brown while the clock pin moves forward 3 days in steps of one hour. Reload without calling `reset()`, stage the same rose again and confirm both saved states. Force the trellis to `removed` and confirm that its line has `breached` set to true, its solver body is gone and it casts no shadow.
22. **Milestone 5, wide performance check.** Pin 15 July and use the camera from check 2. Render once with `visible(false)` and once with `visible(true)`, reading `walk.info()` immediately after `walk.render()`. That function adds the main and shadow passes together, so the increase is at most 480,000 triangles and 60 calls. `climberQA.cost()` gives the separate counts, which are at most 360,000 main triangles, 120,000 shadow triangles, 40 main calls and 20 shadow calls. Add candidates in their rule positions with `stage`, because Milestone 6 has not placed them yet. Repeat in the normal view at (−321.1, 1097.7) and (−341.8, 1265.1) for yaws 0, 1.571, 3.142 and −1.571. The first place has 322,199 triangles by the script, because the highest-total point is inside a building. From `cost()`, textures are at most 14 MiB, leaf data at most 12 MiB, growth at most 40 ms per 48 m² chunk in the worker and main-thread work at most 1 ms per frame. Pass the item's `performance-budget` limits as well, in a harness session with its budget meter calibrated.

### Milestone 6

23. **Milestone 6, complete count.** Load every Waterloo cell and run the placement tool on the same `campus.json`. For the 13 December 2026 file, the candidates are those listed under Coverage. For each kind, published rows plus rejected rows equal the candidates, and every rejected row has one reason. At most 79 clematis and 23 climbing roses are published. For a newer file, use the counts from an independent query with the same rules.
24. **Milestone 6, normal street view.** Pin 22 June and go to (−341.8, 1265.1), yaw 3.110, pitch −0.08. Three shrub rose candidates stand 7 to 9 m ahead. Query a 40 m radius. The candidates are 10 shrub roses, 2 clematis, 1 climbing rose and 1 ivy wall. Every published row stands on soil at its host, and every missing one has a rejection reason. Use a second capture camera 4 m outward from each published foot to confirm that no door, path or address is blocked. No vine or trellis covers a window, but shrub roses may stand below one.
25. **Milestone 6, wide view.** Pin 6 November and put the capture camera at (−568.6, 29.887, 936.4), about 25 m above ground, yaw 0, pitch 0.35. Compare it with `visible(false)`. Every changed area belongs to a published row or its shadow. Plants in view keep the same positions after leaving by 600 m, returning and waiting for `ready()`.
26. **Milestone 6, Kitchener edge case.** Request the four evidence rows with no current host. Each reports `host-missing` until its building or fence is loaded, and nothing floats at its coordinates. Call `choose({year, draw:0.05})` for 1930, 1955, 1970, 1990 and an unknown year. Ivy is chosen for 1930 and 1955 only, because 0.05 is below 0.12 and 0.08 but not below 0.04, 0.01 or 0.04. The report lists real Kitchener cells without buildings as `waiting for buildings`.

## Out of scope

- English ivy and other plants grown as ground cover belong to `ground-cover-and-mulch`. Poison ivy belongs to `poison-ivy-and-nettles`.
- Other foundation planting belongs to `foundation-shrubs`. Public rose beds belong to `rockway-gardens-and-centre` and `victoria-park-kitchener`.
- Leaves on the ground belong to `fallen-leaves`, and fence climbing to `fence-climbing`.
- Fire spread, crushing sounds and regrowth over many days belong to `destructible-vegetation` and the fire items.
- Burlap wraps and rose cones belong to `winter-plant-protection`. Pruning by residents belongs to `yard-and-driveway-work`.
- The mailbox itself belongs to `house-numbers-and-mailboxes` and `mailboxes-and-parcel-lockers`. Fences belong to their fence items.
- Woodland vines belong to `woodlots-and-understory`.
