# Basement apartments, coach houses and garden suites

## Summary

When this item is finished, some ordinary house lots hold a second home that the player can find, enter and live beside. Most are basement apartments with their own door down a side or rear stair and larger windows in wells. One is the real home over the four-car garage at 145 Albert Street, and a few are small homes in back yards or a converted garage. Each has its own household, lock, unit sign and lights. The part of the shipped map that the player can walk gets 20 to 31 such lots with 21 to 32 extra homes. Another 30 basement candidates beyond the walkable edge, and 38 recorded backyard homes in Kitchener, follow when that ground opens. Every home rests on a licence, permit, plan or city outline, apart from three labelled inferred lots set by a measured rate.

## References

All web sources were read on 23 December 2026. No street photo, aerial or video was measured, so every value that needs one is surveyed in milestone 1 or marked chosen.

- [Kitchener guide to additional dwelling units](https://www.kitchener.ca/media/jxzar2i0/dsd_plan_hhme-owners-adu-guide-april-2026-reduced-file-size.pdf), dated March 2026, linked from [the city's page](https://www.kitchener.ca/ADUs). Take the walkway, stairs to a basement entrance 0.5 m from the side lot line, and the address sign for a home that does not face the street.
- [Kitchener Zoning By-law 2019-051, Section 4](https://app2.kitchener.ca/appdocs/Zonebylaw2019/PublishedCurrentText/SECTION%204%20-%20General%20Regulations/Section%204.pdf), current text with By-laws 2024-074 and 2026-024. Take the size, height, setback and walkway limits in the tables below.
- [Waterloo Additional Residential Units Guide](https://www.waterloo.ca/media/ghehnugv/additional-residential-units-guide.pdf), 2025. Take the unit, height and setback limits below.
- [Waterloo Zoning By-law 2018-050](https://www.waterloo.ca/media/ybpnbhdm/zoning-bylaw.pdf), consolidated copy, the legal source behind that guide.
- [Kitchener building permits](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Permits/FeatureServer/0), live layer. Since 2016 it holds 4,082 duplex permits, of which 2,891 mention the basement. Of those, 368 mention a below-grade or exterior stair, 62 in a side yard and 79 in a rear yard. Detached homes start in 2021, with 110 live permits, 119 units and 108 addresses, 22 of them conversions of a garage, shed or other accessory building. The median area of 86 new builds is 795 square feet, or 73.9 m². Never request or store the owner and applicant names it holds.
- [Kitchener building outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0). The subcategory `ADU` returned 39 rows, of which 38 are active, with areas from 36.6 to 124.5 m². Take locations, outlines and storeys.
- [Waterloo issued rental licences](https://gis.waterloo.ca/maps/rest/services/Public/Public_Amanda/MapServer/3). It returned 3,499 licences. In the address text 88 name a basement, 241 more say lower and 3 say rear or back. Take the location and wording of each. The layer changes daily.
- [MacGregor-Albert Heritage Conservation District Plan](https://www.waterloo.ca/media/3o0pxs5e/macgregor-albert-heritage-district-plan.pdf). PDF page 83 describes 145 Albert Street as a ground-floor four-car garage with a dwelling over it, behind 143 Albert Street and matching it. Page 82 describes 143 as a two-storey Tudor Revival apartment house.
- [Summary of Ontario Building Code window rules for basement bedrooms](https://buildoreno.ca/blog/basement-apartment-legal-requirements-ontario/), a contractor's page, so secondary. Take an escape opening of at least 0.35 m² with no side under 380 mm, 550 mm of clear space in a window well and a 1.95 m ceiling.
- The game's own `public/assets/campus.json`, with 2,391 blocks, of which 1,429 are homes with a fitted form. The scripts behind the counts here are not in the repository.

## Player experience

The player passes an ordinary bungalow on Keats Way Place. A narrow walk runs down one side, with a small sign that reads B and an arrow. It leads to the back yard, where a railed concrete stair drops to a door below the ground. Beside it two wide windows sit in grated wells. In the evening the front room is lit while the basement is dark.

Behind Albert Street stands a Tudor garage with four doors in a row and a lit window above them. A side door leads up a plain stair to a small home. Elsewhere a one-storey house stands in a back yard, with its own path, door, sign and porch light. Each door answers to its own key.

In a good version the walk, sign, stair and windows show that a second household lives there before anyone appears. The stair reaches the real basement floor, and each home's lights follow its household.

In a bad version every house has a basement door pasted on, the stair ends at a painted leaf, the backyard home is a shed with curtains, and the whole lot lights up together. Most lots must still have one home.

## Behaviour and numbers

### Which lots qualify

Use the first evidence that applies, and store its source, date and wording.

| Order | Evidence | Result |
|---|---|---|
| 1 | A dated plan, listing or observation of that lot | the unit it describes, confirmed |
| 2 | A licence or permit whose text names a basement, or a detached unit | that unit, confirmed |
| 3 | A licence that says lower, on a one-storey house | basement apartment, confirmed |
| 4 | A licence that says lower, on a house of two or more storeys | survey first, since it can mean the ground floor |
| 5 | A Kitchener outline with subcategory `ADU` | backyard home, confirmed |
| 6 | The inferred rate below | detached unit only, labelled inferred |

Match the words basement, basment, bsmt and lower as whole words, so a street such as Foamflower does not count. A licence that says rear or back is a survey case, because it can mean the rear half of a house. Never infer a basement apartment from a rate or a large house.

A survey of an order 4 house ends in one of three ways: basement apartment here, a split above ground that goes to duplex-triplex-conversions, or no evidence, which keeps the original house.

**The walkable edge.** The player cannot leave `insideWorld` in `src/geo.ts`, and travel to a point outside it is refused. Adopt a lot only when every corner of its house, new building, stair and walk passes `insideWorld(x, z, 1)`. The 1 m margin is chosen. Every other lot keeps its original house and is listed as `awaiting-map`.

**The inferred rate.** Waterloo publishes no count of detached units. Kitchener has 108 addresses against 56,075 single, semi and duplex outlines, which is 0.193 percent. Applied to 1,429 shipped homes this gives 2.75, rounded to 3 lots. Conversions are 22 / 108 of them, or 0.61, rounded to 1. So the shipped map gets two new backyard homes and one converted garage. All three go inside the walkable edge, a chosen placement, though its 933 homes alone would give 1.80.

A new backyard home needs an unlicensed house where an 8.0 by 6.5 m home fits 4.0 m behind the rear wall, at least 5 m from any other building, 3 m from any tree point and 6 m from a street edge, three chosen distances. The rear is the side opposite the wall that holds `city.front`. Do not take it from `city.form.yaw`, which points at the front on only about a quarter of these homes. An offline test found 384 such homes, 230 of them inside the walkable edge. Order those by the 32-bit FNV-1a hash of `additional-residential-units/rear/BLOCK`, with offset 2,166,136,261 and prime 16,777,619, lowest first. A converted garage needs a mapped garage of 46.4 to 80 m² that stands 1 to 15 m from an unlicensed home, ordered by the hash of `additional-residential-units/garage/BLOCK`. There are 16, of which 9 are inside the edge. The two-unit home takes the first later lot in the rear order where 10.0 by 8.0 m passes the same distances. When the lot service rejects a lot, take the next.

| Lot | Unit | Why it is first |
|---|---|---|
| 1182761765 | one-bedroom backyard home | first in the rear order, hash 121984949 |
| 555301845 | backyard home with two units | hash 270507259. The larger form fails on 219957248 (tree at 2.28 m), 1182761770 (building at 4.36 m) and 1182761768 (tree at 2.26 m) |
| 1176821717, beside house 1176821718 | converted garage | first in the garage order, hash 592155373 |

At the measured 9 two-unit permits in 110, three lots would hold 0.25. One is chosen to show both permitted forms.

### Limits from the two cities

| Rule | Kitchener | Waterloo |
|---|---|---|
| Units on a lot, including the main home | 4 | 4 |
| Detached building | 1 building, 1 or 2 units | 1 building, 1 or 2 units |
| Footprint of a detached unit | at most 80 m² | use 80 m², chosen because no equal figure was read |
| Height | 4.5 m to the middle of a sloped roof, 3.0 m for a flat roof. If the main house is at least 9.1 m high, 6.0 m and 4.5 m | 6.0 m, applied here to the roof peak, a chosen strict reading |
| Side setback | 0.6 m, or 0.9 m when higher than 4.5 m | 1.2 m |
| Rear setback | 0.6 m, or 0.9 m when higher than 4.5 m, and 0.6 m at a lane | 0.67 m, or 1.2 m when higher than 4.5 m |
| Place | not in the front yard, and at least 4.0 m behind the main house | not in the front yard, with the same 4.0 m chosen |

Apply these limits to any unit without an observed outline. An observed building keeps its real size and place. Test each limit with no rounding: 80.0 m² passes and 80.1 m² fails, and in Kitchener a side setback of 0.60 m passes and 0.59 m fails.

### The walk to the door

Every unit door that does not face the street needs a walk, which residential-lot-layout reports. Use Kitchener's rule in both cities, a chosen reading.

| Property | Pass | Fail |
|---|---|---|
| Clear width | 1.10 m and above | 1.09 m |
| Clear height | 2.10 m and above | 2.09 m |
| Slope along the walk | 8 percent and below | 8.1 percent |
| Slope across the walk | 4 percent and below | 4.1 percent |
| Length from the street to the main door of the unit | 30.0 m and below | 30.1 m, unless the most remote room is within 60 m |

The walk starts at the sidewalk or road and never from the rear lot line. Meters and downspouts may project 0.20 m into it. An open window well, parked car, bin or air conditioner may not. A flush grated well may be part of it. If a confirmed unit fails the rule, keep it, draw the walk at its real width of at least 0.80 m, a chosen width that the 0.60 m wide walker can pass, and record the shortfall. If an inferred unit fails, choose another lot.

### Rooms

Use the clear rectangles of [interior-layout-generator](interior-layout-generator.md). This item only chooses the programme.

| Room | Studio | One bedroom | Two bedrooms | Three bedrooms |
|---|---|---|---|---|
| Living, 3.00 by 3.20 m | with a bed zone, 3.00 by 5.40 m | 1 | 1 | 1 |
| Double bedroom, 3.00 by 3.40 m | 0 | 1 | 1 | 1 |
| Single bedroom, 2.50 by 3.00 m | 0 | 0 | 1 | 2 |
| Dining, 2.00 by 2.00 m | 0 | 1 | 1 | 1 |
| Kitchen, 2.40 by 2.00 m | 1 | 1 | 1 | 1 |
| Full bath, 1.60 by 2.20 m | 1 | 1 | 1 | 1 |
| Service bay, 1.50 by 1.50 m | 1 | 1 | 1 | 1 |
| Sum of rectangles | 26.77 m² | 34.37 m² | 41.87 m² | 49.37 m² |
| Gross area needed, sum × 1.35 | 36.1 m² | 46.4 m² | 56.5 m² | 66.7 m² |

The factor 1.35 is chosen for walls and halls and matches [student-lodging-houses](student-lodging-houses.md). The layout generator decides the final fit.

Take the bedroom count from the licence or permit. The one for the basement at 130 Keats Way Place says one bedroom. Without a count, use one bedroom, a chosen default, where at least 46.4 m² is free and a studio from 36.1 to 46.3 m². Below 36.1 m² the unit fails and the original house stays.

### Basement apartments

The suite uses part of the basement floor. The upstairs home keeps the rest for its furnace, laundry and storage, reached by its own inside stair. A solid wall 0.20 m thick separates them, with no door unless a dated plan shows one.

**Entrance.** Try these in order, unless evidence names one.

1. A below-grade stair in the side yard or along the rear wall. When both fit, take the hash of `additional-residential-units/entry/BLOCK` and its remainder on division by 141. Results 0 to 61 use the side and 62 to 140 the rear, which repeats the 62 and 79 permits that name a yard.
2. An existing side or rear door at ground level, with an inside stair that serves only the suite.
3. Keep the original house and record the reason.

**The stair.** The storey is 2.70 m high from the basement floor to the ground floor, and the ground floor stands 0.15 m above grade. Both are building generator defaults that a measured value replaces. The drop is 2.70 − 0.15 = 2.55 m. The number of rises is the drop divided by 0.18, rounded up, so 2.55 gives 15 rises of 0.170 m and a drop of exactly 2.52 m gives 14 of 0.180 m. Each going is 0.28 m. A drop above 2.88 m needs more than 16 rises, so add a 1.00 m landing halfway.

| Part | Size |
|---|---|
| Clear stair width | 1.10 m, to match the walk |
| Run of 15 rises, 14 × 0.28 | 3.92 m |
| Bottom landing | 1.10 by 1.10 m, 0.02 m below the door sill, with a floor drain 0.15 m wide |
| Retaining wall | 0.20 m thick, chosen to match the generator's party wall |
| Length along the house, 3.92 + 1.10 + 0.20 | 5.22 m |
| Depth out from the house, 1.10 + 0.20 | 1.30 m |
| Guard on the open sides | 1.07 m high, gaps at most 0.10 m, chosen |
| Handrail | 0.92 m above the nosings, chosen |

A side stair needs 1.30 + 0.50 = 1.80 m between the house and the lot line. 1.79 m fails. The top step meets the walk, so nobody has to pass the open stair to reach it. Where both do not fit in a side yard, the walk stays and the stair moves to the rear.

**Windows.** Give each bedroom and the living room one enlarged window: a horizontal slider 1.20 m wide and 0.90 m high, with its sill 1.40 m above the basement floor. The size is chosen to pass the escape rule with room to spare. The clear half is (1.20 − 0.10) / 2 = 0.55 m wide and 0.90 − 0.10 = 0.80 m high, so it opens 0.44 m², above 0.35 m², and both sides exceed 0.38 m. The top is at 2.30 m, below the 2.52 m ceiling. Other basement rooms keep the small hopper of [residential-window-family](residential-window-family.md).

The well is 1.40 m wide and 0.80 m deep from the wall, which exceeds the 0.55 m needed. Its gravel lies 0.20 m below the sill. With the floor 2.55 m below grade, the sill is 1.15 m below grade and the gravel is 1.35 m below. Cover every well deeper than 0.40 m, a chosen limit, with a flush steel grate that carries a walking person and lifts from inside without a key. This replaces the window family's default rim 0.10 m above grade, so pass it as an explicit option. Set wells at least 0.30 m from the stair.

**The test house, 130 Keats Way Place, block 554696339.** Its 163 m² footprint less a garage of about 4.73 by 6.0 m, whose depth is chosen, leaves about 134 m² below, against 46.4 m² needed. Half of each side gap, 2.84 and 2.97 m, is 1.42 and 1.49 m, which holds the 1.10 m walk but not a 1.80 m side stair. So the stair goes on the rear wall, 14.65 m long and facing west. Its first nosing is 1.10 m from the south corner and the stair descends north for 5.22 m. That leaves 14.65 − 1.10 − 5.22 = 8.33 m of wall for two windows whose wells need 2 × 1.40 + 3 × 0.30 = 3.70 m. The walk runs along the south side.

### Homes over garages

**145 Albert Street, block 1442890209.** The mapped building is 12.71 by 8.25 m and 7.07 m high with a hip roof that rises 2.95 m, so the walls are 4.12 m high. Until milestone 1 has surveyed the door side and the stair door, use the following.

- Four garage doors face the north-west long side, 2.60 m wide each. That is 10.40 m, and the remaining 2.31 m gives five piers of 0.46 m.
- The upper floor is 2.50 m above the garage floor, chosen because a car needs less height than a room. The wall upstairs then stands 4.12 − 2.50 = 1.62 m high. The roof slopes 2.95 / 4.125 = 0.715, so headroom reaches 2.00 m at 0.38 / 0.715 = 0.53 m from the wall.
- The clear area with 2.00 m of headroom is (12.71 − 0.48 − 1.06) × (8.25 − 0.48 − 1.06) = 11.17 × 6.71 = 74.9 m². Low space behind it is closed storage.
- The stair stands inside, 0.53 m from the south-east long wall, reached by a door in the north-east end wall. It has 14 rises of 0.1786 m, a run of 13 × 0.28 = 3.64 m and a 1.00 m landing. It uses 1.00 × 4.64 = 4.6 m² upstairs. That leaves 70.3 m², which holds two bedrooms at 56.5 m².
- Cars keep 7.77 − 0.53 − 1.00 − 0.10 = 6.14 m of depth, more than a 5.5 m stall.

Its 7.07 m height exceeds today's 6 m limit. The observed building wins.

**A new one** has a 2.70 m garage storey and a 2.741 m upper storey, so the walls take 5.441 m and the roof may rise at most 6.0 − 5.441 = 0.559 m in Waterloo. In Kitchener it is allowed only where the main house is at least 9.1 m high. None is added to the shipped map without evidence.

The garage storey, its doors and the cars belong to detached-garages. The garage gives no way into the home.

### Backyard homes

| Type | Footprint | Area | Need |
|---|---|---|---|
| One bedroom | 8.0 by 6.5 m | 52.0 m² | 46.4 m² |
| Two bedrooms | 10.0 by 7.4 m | 74.0 m², beside a measured median of 73.9 | 56.5 m² |
| Two units | 10.0 by 8.0 m on the ground floor, and the same below | 80.0 m² each | 56.5 m² for two bedrooms |

The one-storey form has walls to 0.15 + 2.741 = 2.891 m and a gable roof at a slope of 4 in 12, which is chosen. Over a 6.5 m span it rises 1.083 m. The peak is 3.97 m and the middle of the slope 3.43 m, inside both cities' limits. Over 8.0 m it rises 1.333 m, giving 4.22 and 3.56 m. The two-unit form puts the second unit in a basement with its own below-grade stair and enlarged windows. Only observed buildings have two storeys above ground.

This one-bedroom plan fits the 8.0 by 6.5 m form, whose clear inside is 7.52 by 6.02 m. A left strip 3.40 m wide has the bedroom, 3.00 m deep, a 0.10 m wall, and then 2.92 m of depth for the bath, 1.60 m wide, beside a passage 1.32 m deep and a service bay 1.70 by 1.50 m. The right strip is 7.52 − 3.40 − 0.10 = 4.02 m wide. It holds the living room, 3.20 m deep, then the kitchen and dining side by side, 2.00 + 2.00 = 4.00 m wide and 2.40 m deep, in all 5.60 of 6.02 m.

The door faces the main house or the walk. A porch light, a unit sign and one step of 0.15 m mark it. One service feeds the lot, and house-exterior-services draws one electric meter for each unit.

By an offline test, the 10.0 by 8.0 m home at lot 555301845 is centred at east −509.90, south 985.91, 4.00 m behind the house and 8.99 m from the nearest other building. The 8.0 by 6.5 m home at 1182761765 is centred at east −1140.57, south 639.85, 6.44 m from the nearest other building.

### Converted garages

Keep the footprint, roof and walls. Replace the vehicle door with a framed wall set back a chosen 0.05 m, so the old opening still reads, and put the unit door and one window in it. Add windows to each bedroom and the living room. Block 1176821717 measures 55.5 m² with walls 3.65 − 1.10 = 2.55 m high, so it passes the 46.4 m² test for one bedroom. Its fitted form is 8.19 by 6.82 m, so its clear inside, 7.71 by 6.34 m, holds the 7.52 by 6.02 m plan above. Another garage stands 1.30 m away, so put the bedroom and living windows on the other sides. The drive in front stays as parking.

### Households, locks and signs

- Register one dwelling for each unit. The main home keeps its ID, and the added units take the suffixes B, C and D in the order basement, attached, detached ground floor, detached other floor. Use the letter on the licence when there is one.
- Each unit admits one household. The occupancy registry sets the size: two people for each bedroom, and two for a basement suite with no bedroom count.
- Until population-synthesis assigns people, use this chosen order for an unassigned lot: a family upstairs and, in the extra unit, a student, a grandparent of that family, or a couple. Take the remainder of the hash of `additional-residential-units/household/BLOCK/UNIT` on division by 100. Results 0 to 49 give a student, 50 to 74 a grandparent and 75 to 99 a couple. A licensed unit is rented, so it takes the couple instead of the grandparent.
- Each outside door has its own lock and key. Only one family living in both units can hold both keys.
- The unit sign is 0.20 m wide and 0.15 m high with a letter 0.10 m high, centred 1.50 m above the walk. Put one at the unit door, and one with an arrow at the street end of the walk for a door that does not face the street. The sizes are chosen. Show the street number only where the map records one.
- Give each unit its own lights. Until household routines exist, take H, the hash of `additional-residential-units/light/BLOCK/UNIT`. The living room light goes on at minute 1,140 + (H mod 180) and off at minute 1,380 + (floor(H / 180) mod 120). For block 554696339 unit B this gives on at 1,260 and off at 1,425. Vacant units stay dark. The hours are chosen.

**Using a unit door.** The built exterior-door-family and door-handling already run this. The hand touches the lever at 0.30 s, when the lock decides once. A free door then opens in 0.48 s. A refused try rattles, twitches for 0.12 s and leaves the door shut. The "Locked" notice covers only door-handling's own doors today. So listen for `refusal` with `ExteriorDoors.subscribe(key, fn)` and show the same localized notice through `ctx.city.notify` for 1.5 s. A release before 0.30 s is a tap and does not cancel. Losing window focus or unloading the door before then cancels without a decision.

From outside, a locked door refuses even its key holder, who must first aim at the lock and press to turn it, then press the lever. The lock stays open until someone turns it again. From inside the lever always works and leaves the door unlocked. A unit door has no closer. A second press on the lever closes it in 0.64 s.

### Contact and collision

Walls, floors, stairs, guards, retaining walls and grates are solid to people and objects. The player walks on the generator's treads. The guard stops a walking person at the edge and neither body is moved. A leaf that meets a person stops at contact, as door-handling decides, and the person stays standing. Glass and doors break through the damage model. A broken window opens only its clear half. If a grate is removed or broken, the well is a pit 1.35 m deep, so place an invisible barrier around its rim until the grate is repaired. The barrier is chosen because `Walker.grab` climbs ledges up to 1.84 m only where there is room.

## States and edge cases

- **Unadopted.** The original house or garage stays with its drawing, collision and map record.
- **Staging.** New parts and access records are prepared while the original stays visible. Nothing can be entered.
- **Ready.** All parts swap in one update. The old drawing, wall barriers and fixed front door stop together. Terrain opens for the stair and wells in the same update. Send `ready` once.
- **Failed.** A missing part, bad plan, refused excavation or a timeout after 45 active seconds discards the staged parts and keeps the original, with the ground closed. Report the block, stage and reason. A later visit can retry. Catch every error inside this item. One that escapes `setup` stops every feature and the map, and one that escapes `update` removes this feature and those that need it.
- **Bad data file.** `setup` returns a working service with no adopted lots and the error in `audit`.
- **Cancelled or late.** Each run has a generation number. A result from an older generation is released and ignored.
- **Detached unit fails.** The main house and yard stay as they were.
- **Player inside or on the stair during a change.** Wait until nobody is within the walls, stair or doorway.
- **Unloading.** Release parts and listeners once. An untouched lot adds nothing to the save. exterior-door-family saves a door only after it has been used or damaged.
- **Outside the walkable edge.** The lot is `awaiting-map` and keeps its original house. When the edge moves, the next audit offers it for adoption.
- **Vacant unit.** The door is locked, the lights are off and the sign stays.
- **Upstairs moves out.** The extra unit keeps its household, key and lights. The by-law forbids splitting the lot.
- **Licence lapses.** The rooms and door stay. housing-registry reports the status.
- **Rain and snow.** The weather owner supplies them. The landing drain keeps standing water at zero depth unless a flood owner sets a level. Snow covers grates.
- **Power failure.** The lot has one service, so every unit's lights go out. Locks use keys and keep working.
- **Fire.** The unit door and one window in each bedroom always open from inside without a key.
- **Damage.** Breaking a wall between two units makes a hole but joins no leases or rights.
- **Four units already.** The lot refuses a fifth. An observed lot with more keeps them and is listed in the audit.
- **Reload.** Block, unit, door and sign IDs never change or get reused.

## Interfaces

Put the code in `src/things/additional-residential-units/`, the data and Blender tools in `tools/things/additional-residential-units/` and the exports in `public/assets/things/additional-residential-units/`. Start through the feature host in `src/things/feature-modules/` with `setup(ctx)`, stop work on `ctx.signal` and register each removal with `ctx.onCleanup`. The host stops the game when `requires` names an unregistered feature, so list only features in the build. When a later one lands, add its ID and delete the matching fallback in the same change.

### What this item provides

- `AddedUnits.get(block)` returns the lot's added units, evidence, stage and revision, or null.
- `AddedUnits.unit(id)` returns the kind (`basement`, `over-garage`, `backyard` or `garage-conversion`), bedrooms, floor, outside door, walk, windows, sign, light source and occupancy unit ID.
- `AddedUnits.inArea(rect)` returns sorted block IDs.
- `AddedUnits.anchors(block, kind)` returns stable places with a position, facing and clear size. Kinds are `unit-door`, `stair-top`, `stair-bottom`, `walk-start`, `sign`, `mailbox`, `meter`, `yard`, `bedroom` and `living`. A known kind that the lot lacks returns an empty list. An unknown kind or block throws an error that names it.
- `AddedUnits.on(listener)` sends `ready`, `changed`, `failed`, `cancelled` and `removed` with the block, generation and revision, and returns a function that unsubscribes. An error in one listener does not stop the others.
- `AddedUnits.audit(city)` returns counts, evidence, inferred lots, shortfalls and failures.
- `window.addedUnitsQA` exists only when `ctx.controls.capture` is set, which needs `?qa` on localhost. Milestone 1 delivers `overlay(on)`, `audit` and `rule(fixture)`, which tests one synthetic lot. Milestone 2 adds `stage(block)`, `fail(block, stage)`, `late(block)`, `release(block)`, `hide(on)`, `open(door)` and `pose(block, anchor)`, which returns a clear standing pose facing the anchor. Milestone 5 adds `grant(person, key)`, `revoke(person)`, `obstruct(body)`, `vacate(unit)` and `sheet(counts)`. Unknown names throw. A capture case cannot call a method while it runs, so `registerCapture('additional-residential-units', …)` takes the same actions as a timed list in the case's `fixtures`. It stages in `prepare`, applies later actions in `observe(tick)` and reports gates through `ready(name)`. No game update or timer runs during `prepare`, so staging there must rest on promises alone. Fixtures last for one page load and are never saved.

`open(door)` sends door-handling's `request` in the `contact` phase from the inside, side −1, with the door's current revision and a new serial. A lock never refuses that side.

No wishlist item lists this one as a dependency. Its hooks serve population-synthesis, player-home, house-numbers-and-mailboxes, house-exterior-services and window-light-at-night.

### What this item uses

On 23 December 2026 level-of-detail, door-handling, exterior-door-family, sign-face-generator, material-library, damage-model, night-light-rendering and capture-harness have code. The other items below are only specs or wishlist entries. The four listed dependencies must land before milestone 2.

- **[building-shell-generator](building-shell-generator.md)**: `planShell` and `shell.mjs build` offline, then `stageShell`, `shell`, `applyShellState` and `onShell`. Send separate unit, entrance, party wall, basement and addition records, and an explicit excavation for each stair and well. It owns the geometry. The game cannot dig at run time today: `pits` in `src/excavation.ts` is a fixed list for two campus buildings, and `Physics.height` returns the ground unless a known interior supplies a floor. Milestone 2 must therefore deliver a reversible opening in the drawn ground with a matching floor height, from the generator or as a shared hook added here.
- **[interior-layout-generator](interior-layout-generator.md)**: `LayoutService.prepare`, `publish`, `release`, `windowRoom`, `routeBatch` and `validate`. Send each unit as a full dwelling with a separate approach.
- **[residential-lot-layout](residential-lot-layout.md)**: `LotService.lotsIn(rect, signal)` for side yards, rear depth, walks and grades, and `fits` on its handle. An added unit adds no site.
- **[building-occupancy-registry](building-occupancy-registry.md)**: `Occupancy.register(source, revision, batch)` for the units, and `unit`, `occupants`, `access` and `subscribe` for reads. Revisions of one source must rise by exactly one, so send all lots through one queue that reads the current revision before each batch. Moving in or out goes through `commit`, never a second `register`.
- **[residential-window-family](residential-window-family.md)**: `planWindow` and `stageWindow` for the slider, wells and grates.
- **[facade-material-palettes](facade-material-palettes.md)**: `resolveFacade` and `bindFacade`. A backyard home inherits its main house's palette in half of the inferred cases and otherwise uses the newest palette, a chosen split by hash remainder 0 to 49 of `additional-residential-units/palette/BLOCK` on division by 100.
- **[building-access-and-locks](building-access-and-locks.md)** and **[property-access-and-keys](property-access-and-keys.md)** for locks and rights.
- **exterior-door-family**, which is built: `ExteriorDoors.bind(owner, revision, records)` for every unit door. It returns `ready` and `release` and binds door-handling itself. Do not call `DoorHandling.bind` for these doors. Each record gives city, building, unit, a whole-number level, opening, frame, width, height, trim, `role`, `stock`, `hand`, `locked` and `authorize(actor, side)`. A single leaf must be 0.9204 by 2.044 m within 0.001 m, with at least 0.045 m of trim. Set `storm: false`. The revision must rise on every new bind. Loading may take up to 18 s with its one retry.
- **[level-of-detail](level-of-detail.md)**: `registerPart`, `registerOpening` and `changePart`.
- **sign-face-generator** for sign letters and **material-library** for every surface.
- **night-light-rendering**: `NightLights.register(owner)` for the porch and room lights. House windows glow today from a random pattern in the `city-windows.ts` shader, which knows no household, so an adopted lot draws its own lit windows instead.

### Fallbacks while other items are missing

- Without residential-window-family, use the generator's rectangular opening with a fixed pane and the same well and grate, and mark escape as not delivered.
- Without the lock owners, milestones 2 to 4 bind each unit door with `locked: false`. Milestone 5 binds it again at a higher revision with `locked: true` and an `authorize` that checks this item's own list of keys for that door. Do not use `DoorHandling.access(read)`: it holds one reader and is not asked about these doors. When building-access-and-locks lands, it takes over these bindings, and no door is ever bound twice.
- Without detached-garages, which has no spec yet, build the four doors at 145 Albert as closed leaves in the shell. duplex-triplex-conversions has no spec either, so houses that belong to it stay as they are and are listed.
- Without facade-material-palettes, use the map block's `wall` and `roof` colours on material-library surfaces.
- Without room-furnishing-generator, place one plain bed for each person, a sofa, table, counter, sink, range, refrigerator, toilet, basin and tub.
- Without art-reference-set, compare with the generator's test bungalow and record that no approved entry exists.

### Which rule wins

1. A dated observation of a lot wins over every rule here.
2. The layout generator's refusal wins over an inferred bedroom count.
3. The lot owner decides whether a walk or stair fits. This item decides whether the unit is allowed.
4. Where [student-lodging-houses](student-lodging-houses.md) adopts the same block, it stages the one shell and this item only supplies the basement unit's record. This is so for 17 of the 57 basement candidates, 11 of them inside the walkable edge.
5. A house split above ground belongs to duplex-triplex-conversions.
6. The lock owner decides whether a door opens. This item never opens one.

### Existing code and what happens to it

- Keep every export of `src/city-homes.ts`: `homes`, `homeEntries`, `clearSpans` and `homeFacade`. Users are `src/city-skin.ts`, `tools/city-access.mjs`, `tools/city-address.mjs`, `tools/city-profiles.mjs`, `tools/world/band.mjs`, `tools/world/restore-bays.mjs`, the audits in `tools/world/findings/`, and the tests `city-survey.test.mjs`, `city.test.mjs` and `west-villas.test.mjs`.
- `Architecture` draws each house as one group and `Physics.shells` adds its walls. Neither can skip one block today. Use the reversible hook for each block from the shell generator or student-lodging-houses, or add it in milestone 2 if neither has landed.
- Remove the `fixed` door mount that `homeDoor` makes through `src/things/door-handling/mounts.ts` with the old house, and restore it on rollback. Keep the number from `addressPlate` in `city-entries.ts`.
- Keep `city-windows.ts`, `city-roofs.ts`, `buildings.ts` and `city-skyline.ts`. The skyline skips buildings under 12 m, and all of these are lower.
- Draw adopted lots within 440 m of the player and remove them beyond 485 m, like today's houses.
- Keep `household.ts`, `home-life.ts`, `neighbours.ts` and `student-rooms.ts`. `population.json` has homes only at blocks 219956329 and 565144326, neither used here.
- Keep the saves `waterloo.households.v1` and `waterloo.city.1`. This item adds no save key and deletes nothing. Used doors are saved by exterior-door-family, and households by the occupancy registry.

## Coverage

Store a frozen, dated copy of each source in the tools folder, without personal names. The build reads only those. Request points with `outSR=4326`. Convert with east = (longitude + 80.542) × 80,920 + 0.30 and south = (43.47 − latitude) × 111,110 + 0.945, in metres. Attach a licence to the footprint that holds it, or to the nearest within 3 m. Settle the rest by address and lot.

### Shipped map

Offline scripts gave these counts on 23 December 2026. A newer copy can differ.

| Group | Count |
|---|---|
| Licences that name a basement, inside the shipped rectangle | 16 |
| Further licences that say lower, inside it | 78 |
| Blocks matched within 3 m | 59 |
| Of these, blocks with a fitted house form | 57 |
| Basement named | 9 |
| Lower, on one storey | 30 |
| Lower, on two or more storeys, to survey | 18 |
| Matched but with no form, blocks 193324157 and 220798621, to survey | 2 |

The groups add up: 9 + 30 + 18 = 57 and 57 + 2 = 59. So text confirms 39 basement apartments.

Only 27 of the 57 lie wholly inside the walkable edge: 3 named, 13 lower on one storey and 11 lower on two or more, so text confirms 3 + 13 = 16. The other 30 are `awaiting-map`. Of the two blocks with no form, only 193324157 is inside.

The nine named blocks are 216497208, 220492104, 232085404, 239780411, 554696339, 740024334, 763981775, 1176821709 and 1183834425. Of these, 220492104, 239780411 and 554696339 are inside the edge. Totals inside the edge:

| Kind | Lots | Units | Evidence |
|---|---|---|---|
| Basement apartments | 16 to 27 | 16 to 27 | licences |
| Home over a garage, 145 Albert | 1 | 1 | heritage plan |
| Backyard homes | 2 | 3 | inferred rate |
| Converted garage | 1 | 1 | inferred rate |
| Total | 20 to 31 | 21 to 32 | |

Also survey 260 Albert Street Unit B, block 219962461, whose licence says rear, and the buff brick coach house that the heritage plan names at 49 Albert Street. Each becomes a unit only if a dated source shows a dwelling.

### Beyond the shipped map

All 38 active Kitchener outlines lie outside the shipped rectangle, such as 2170078 at 48 Harber Avenue with 57.4 m² and 2176091 at 72 Sandra Avenue with 98.8 m² on two storeys. Keep each observed area even above 80 m². The one permit-only row, 711 Westmount Road West, waits until the city marks it active. The other Waterloo licences, 88 − 16 = 72 basement and 241 − 78 = 163 lower, are outside too.

Kitchener basement units come from issued or completed permits that name a basement, matched by address. Until map pages exist, `audit` lists all of these as `awaiting-map`, neither built nor failed. Do not use the inferred rate in Kitchener, whose outlines record real units.

## Art direction

**Silhouette.** A basement apartment keeps its house's outline and shows only at ground level, by its walk, guard, grated wells and sign. A backyard home is a small box with a plain gable. The garage at 145 Albert has a long low hip roof over four doors and matches the Tudor brick, stucco and timber of 143.

**Materials.** Use material-library surfaces through facade-material-palettes: cast concrete for stairs, retaining walls and wells, galvanised steel for grates, black steel for guards, and vinyl, fibre board or batten for backyard homes. New openings in old brick show a clean cut edge and a concrete sill. Keep frames, glass, leaves, locks, guards, grates and signs as separate breakable parts.

**Wear.** Chosen: damp staining on the lowest 0.30 m of the stair wall, leaves at the drain and rust at grate corners. The only text is unit letters, arrows and mapped numbers.

**Detail with distance.** Level 0 has treads, rails, grate bars and frames. Level 1 merges the bars into masked strips. Level 2 keeps the outline, openings, glass and colour. Change only where the two cannot be told apart.

**Budget.** One instance is one lot's new parts: the whole restaged house for a basement apartment, or the detached building.

| Level | Triangles | Draws | Most visible | Triangles | Draws |
|---|---|---|---|---|---|
| 0 | 24,000 | 10 | 4 | 96,000 | 40 |
| 1 | 6,000 | 5 | 6 | 36,000 | 30 |
| 2 | 1,500 | 2 | 13 | 19,500 | 26 |
| Total | | | 23 | 151,500 | 96 |

The limits are chosen and nothing has been measured. Before milestone 2 replaces anything, record the calls and triangles of the original buildings in KR, CW and R as the baseline. An offline scan of every candidate found at most 4 within 32 m, 6 within 60 m and 13 within 180 m of any one lot, including it. The 31 lots inside the walkable edge reach only 3, 3 and 6. Adding the three counts is a safe upper bound, because wider rings count near lots again.

Private texture memory is 0 MB. Use the shared facade arrays, planned at 6.991040 MB in KTX2 as BC7 or ASTC 4 by 4 and counted once by their owner. Letters use the shared sign atlas.

**Reference.** Render the test house's rear wall and the backyard home's front beside the approved entry `referenceFor('facade-material-palettes','bay')` with `compareReference`. Both functions belong to [art-reference-set](art-reference-set.md) and do not exist yet, so use the fallback above until then.

## Milestones

```json
[
  {
    "title": "Find every added unit and show the evidence",
    "goal": "Deliver the frozen licence, permit and outline copies, the evidence order, the surveys, the city limits and walk tests, the AddedUnits read API, the audit command and a map overlay of all shipped lots in the test build."
  },
  {
    "title": "Open a basement apartment at 130 Keats Way Place",
    "goal": "Replace block 554696339 with a house that has a side walk, a rear below-grade stair, enlarged windows in grated wells and an enterable one-bedroom suite below a separate main home, with a proven opening in the ground, unlocked doors and full rollback."
  },
  {
    "title": "Build the home over the garage at 145 Albert Street",
    "goal": "Deliver block 1442890209 as a four-car garage with an inside stair and an enterable two-bedroom home under the mapped hip roof, matching 143 Albert Street."
  },
  {
    "title": "Put homes in back yards and in one old garage",
    "goal": "Deliver the one-bedroom backyard home, the two-unit backyard home and the converted garage on their three lots, with walks, signs and steps and no change to the main houses."
  },
  {
    "title": "Give every unit its own household, key and lights",
    "goal": "Deliver separate occupancy, locks, signs and night lights for all test lots, with refused, blocked and vacant cases, and finish reduced detail within the measured family budget."
  },
  {
    "title": "Finish every recorded unit in both cities",
    "goal": "Adopt every confirmed and surveyed lot inside the walkable edge, list the rest as awaiting-map, process the Kitchener outlines and permits and the remaining Waterloo licences for every map page that exists, and report a complete audit."
  }
]
```

## Acceptance checks

### Common setup

These checks were traced in code and data, not run. Confirm each view on the original buildings before changing them. If a tree or parked car hides a subject, move the camera to the nearest clear point and record it.

Milestone 1 supplies `node tools/things/additional-residential-units/check.mjs --case N --out DIR`. It writes a case for the built [capture harness](capture-harness.md) and runs it with `tools/things/capture-harness/run.mjs record`. Use Chrome on Ralph at 1,440 by 900 pixels, scale 1, with empty saves, `seed` 37 and a Clear sky. Set `when` to `2026-10-06T13:00:00-04:00`, which is minute 13 × 60 = 780. Night cases use `2026-10-06T22:00:00-04:00`, minute 1,320. Give the player's place as the case's `pose`, which must be unblocked and land within 0.1 m. Times count in ticks of 1/60 s from the `ready` of the lot named. Wide views are `fixed` cameras with `at` as east, absolute height and south, and `angles` as yaw and downward pitch in radians, with a 56 degree vertical field. All positions are metres east and south. Forward is (−sin yaw, −cos yaw).

A case holds one pose, one date and one sky, so another view, minute or before-and-after image is another case. Actions listed at a time are timed entries in `fixtures`. Staging waits on `additional-residential-units/ready`. Every case starts in a fresh browser and a reload aborts it, so the reload steps in checks 13, 19 and 21 run in a Playwright script, `reload.mjs`, that milestone 5 adds beside `check.mjs`.

| View | Player pose or recording camera |
|---|---|
| KF, 130 Keats Way Place front | `walk.go(-433.8, 1005.69, 1.5708, 0)`, 13 m from the front |
| KR, its rear wall | `walk.go(-468.5, 1008.5, -1.0594, 0)`, 11.24 m from the point it faces |
| KW, wide | `at` [−480, 17.90, 1022], angles [−0.9462, 0.4420], 14 m above the base of 3.90 |
| CA, 145 Albert north-west side | `walk.go(1031.4, -104.8, -2.6059, 0)`, 9.01 m |
| CB, its south-east side | `walk.go(1044.6, -82.6, 0.5473, 0)`, 8.99 m |
| CW, wide | `at` [1022, 21.27, −120], angles [−2.5984, 0.4771], 16 m above the base of 5.27 |
| BP, backyard home behind 1182761765 | `walk.go(-1145.32, 648.65, -0.4949, 0)`, 10 m from its centre |
| BW, wide | `at` [−1112.44, 25.24, 655.11], angles [1.0736, 0.4383], 32 m away |
| TP, two-unit home behind 555301845 | `walk.go(-505.85, 975.36, 2.7753, 0)`, 11.30 m from its centre |
| TW, wide | `at` [−486.54, 19.44, 967.08], angles [2.2492, 0.4636], 30 m away |
| GP, converted garage 1176821717 | `walk.go(-372.91, 1228.26, 2.2415, 0)`, 9 m from its front |
| GW, wide | `at` [−358.09, 21.14, 1216.49], angles [2.2415, 0.4383], 32 m away |
| R, the densest street view | `walk.go(1193.42, 52.48, 0.70, 0)`, on the Albert Street sidewalk |

BW, TW and GW stand 15 m above the bases 10.24, 4.44 and 6.14. By an offline scan, every pose is inside the walkable edge and outside every building, and no other building blocks the line to the subject. R is the exception: its 90 degree cone holds four candidate lots within 150 m, 193324875, 243698237, 220798633 and 220798636, and other houses hide part of them. A tree 15.92 m tall near east −438, south 1004 stands within 2.5 m of the line of KF.

1. Milestone 1. Run the audit twice on the frozen copies, once with the rows reversed. Expect identical output with 59 matched blocks, 57 with a form, and 9 + 30 + 18 = 57 by wording, when the copy holds the 23 December licences. Expect 27 of the 57 inside the walkable edge and 30 `awaiting-map`. Expect three inferred lots, 1182761765, 555301845 and 1176821717, unless the lot service rejects one, in which case the audit names the reason and the next lot. Expect no owner or applicant name in any stored file. For a newer copy, list each changed licence and require the new totals to equal the old ones plus the changes.

2. Milestone 1. Turn on `addedUnitsQA.overlay` and capture KF, KW, CA and R. In KF one outline surrounds block 554696339 and reads basement, one bedroom, confirmed. In CA the outline reads over garage, observed. In R the script lists the four lots in the cone, and each visible one has an outline on its own footprint. Turn the overlay off and require the first image back with a maximum difference of 0 out of 255.

3. Milestone 1, edge case. Send synthetic lots through `rule`. Walk widths of 1.09, 1.10 and 1.11 m give fail, pass, pass. Heights of 2.09 and 2.10 m give fail and pass. Side yards of 1.79 and 1.80 m give a rear stair and a possible side stair. Footprints of 80.0 and 80.1 m² give pass and fail. A fifth unit is refused. The words "Lower" on one storey, "Lower" on two storeys and "Foamflower" give confirmed, survey and nothing. Entry remainders 0, 61, 62 and 140 give side, side, rear, rear. Then capture KF and KW and require no change to either image.

4. Milestone 2. Capture KF, KR and KW with the original house, then again in cases that stage block 554696339 and wait for `ready`. In KF the outline and roof stay in place. A clear walk at least 1.10 m wide runs along the south side, and one sign with an arrow stands at its street end. KR shows the guard, two grated wells and two sliders 1.20 by 0.90 m. The audit gives a stair of 15 rises of 0.170 m, since 15 × 0.170 = 2.55 m, and a length of 3.92 + 1.10 + 0.20 = 5.22 m, all within 0.01 m unless a survey replaced the drop.

5. Milestone 2. From `pose(554696339, 'walk-start')`, drive the player along the scripted route to the stair, down it, through the door opened with `open`, and to the bedroom, then back. Record from behind at 3 m and again in KW. The walker descends 2.55 m within 0.05 m, never leaves the treads and never enters the main home. `routeBatch` finds no inside route between the two homes. The suite has one bedroom, one bath, one kitchen, one living room and one dining space. Headroom is at least 2.00 m at every sample. Each bedroom and living window opens at least 0.55 × 0.80 = 0.44 m².

6. Milestone 2, edge case. Walk the player straight at the guard from the yard for 3 s and across both grates. The player stops at the guard and does not sink into a well, with a change in height of at most 0.02 m. Use `fail` to force a missing part, a refused excavation and a 45 second timeout in three runs. The timeout run starts staging at tick 0 of the recording and lasts at least 2,760 ticks, since 45 × 60 = 2,700. Each gives one `failed` and no `ready`, and KR and KW match the first images to within 0 out of 255, with no hole in the ground. Use `late` to deliver an old result last and expect one house, one `cancelled` and one `ready`. Load once with an invalid data file and require the game to start with the original house.

7. Milestone 3. Capture CA, CB and CW before and after adoption. The walls stand 4.12 m and the peak 7.07 m above the base, within 0.05 m. Four garage doors 2.60 m wide stand on the surveyed side, with piers of 0.46 m if the survey confirms the default. At least one lit or glazed opening shows a home above. Beside block 193324878, the brick, stucco and trim use the same palette entry.

8. Milestone 3. From the unit door, drive the player up 14 rises of 0.1786 m, which make 2.50 m, to the living room and both bedrooms. Record from a fixed camera at the top landing. The area with at least 2.00 m of headroom is 11.17 × 6.71 = 74.9 m² within 2 percent, unless the survey changed the floor height. The walker's 1.74 m clearance is met at every sample. No route leads from the garage into the home.

9. Milestone 3, edge case. Set the floor-to-floor height to 2.90 m in a fixture. The upstairs wall is then 1.22 m, headroom begins 0.78 / 0.715 = 1.09 m from the wall, and the area is (12.23 − 2.18) × (7.77 − 2.18) = 56.2 m², below the 56.5 m² needed for two bedrooms. Expect one bedroom and a recorded reduction. Release the block twice and expect one `removed`, and CA and CW as they were at first.

10. Milestone 4. Adopt the three detached lots and capture BP, BW, TP, TW, GP and GW. The home behind 1182761765 measures 8.0 by 6.5 m with its peak 3.97 m above grade, and stands 4.0 m behind the house. The home behind 555301845 measures 10.0 by 8.0 m with its peak at 4.22 m and a second door at the foot of a stair. The garage keeps its outline and roof, and the old vehicle opening can be seen as a 0.05 m recess. All values are within 0.05 m. The main houses match their first images outside the new building and its shadow.

11. Milestone 4. In each of the four units, drive the player from the street to the door and to every room. Every door that does not face the street has a walk of at least 1.10 m, with 2.10 m overhead, a slope of at most 8 percent and a length of at most 30 m, or the measured remote-room route is at most 60 m. The audit lists each length. Lot 1182761765 must use the 60 m rule, because its front wall is 20.4 m from the nearest road edge and the house is 15.25 m deep, already 35.65 m. Record one route from BP and one from TW. Every bedroom and living room has an outside window, and no yard fence, tree or shed stands in the walk.

12. Milestone 4, edge case. Make a fixture report a 1.09 m walk for 1182761765. That home is not built, BP and BW show the original yard, and the audit takes the next lot in the hash order, 219957248 with hash 123797428, or states why it also failed. Give the two-unit home a main house 9.0 m high and ask for two storeys in Kitchener. It is refused, and at 9.1 m it is allowed up to 6.0 m.

13. Milestone 5. On block 554696339 run four cases, one for each pairing of the main key and the key of unit B with the two outside doors. The player stands outside and both locks are set. That gives 2 openings and 4 − 2 = 2 refusals. In each case press the lever at tick 0 and release at tick 30. The single decision comes at tick 18 and refuses even the right key. Then aim at the lock, which offers "Turn lock" only with the right key. Press it at tick 120 and the lever at tick 240, and the leaf opens. With the wrong key the second lever press is refused too, shows "Locked" and only twitches the leaf. Repeat on 555301845 with three homes and three keys and expect 3 openings and 9 − 3 = 6 refusals. Capture KR and TW during one try. With `reload.mjs`, reload and require the same unit IDs.

14. Milestone 5. Capture KF, KR and KW at minutes 1,259, 1,261, 1,424 and 1,426, which are 20:59, 21:01, 23:44 and 23:46. That is 3 × 4 = 12 cases, each with its own `when`. The basement living window is dark, lit, lit and dark, because the hash gives 1,260 and 1,425. The upstairs windows follow their own household and do not change at those minutes unless their own schedule says so. Vacate unit B. Its windows stay dark, its door stays locked, and the family upstairs is unchanged.

15. Milestone 5, edge case. Open the basement door with `open`, then use `obstruct` to stand a body with a 0.29 m radius in its path and press the lever again to close it, since the leaf has no closer. The leaf stops at contact, the body moves at most 0.01 m and no overlap exceeds 0.001 m. Remove all rights from a person inside the suite. The door and the bedroom window still open from inside. Break the wall between the homes. The audit still reports two units and two sets of rights. Capture the door from `pose(554696339, 'stair-bottom')` and the lot in KW.

16. Milestone 5. At KF, KR, KW, CW, BW, TW and R, capture automatic detail and forced level 0, with `courtDetail.full = true`, from the same tick, by day and at minute 1,320. The largest difference in any colour channel at any pixel is 1 out of 255. A deliberate change of 2 must fail. Automatic detail uses fewer triangles than level 0 in R.

17. Milestone 5, performance. In KR, CW and R, read `walk.info().calls` and `walk.info().triangles` right after `walk.render()` with this family shown and hidden. The difference is at most 151,500 triangles and 96 draws in the main view, with shadow passes reported apart. Use `sheet` to draw 4, 6 and 13 copies at levels 0, 1 and 2 and require the same limits, from 96,000 + 36,000 + 19,500 and 40 + 30 + 26. Private texture memory is 0 bytes. Measure frame time on a second page without the harness, in Chrome with `--disable-frame-rate-limit` and `--disable-gpu-vsync`. Stand at R, warm up for 10 s, then alternate five 20 s runs of the original buildings with five of this family. The median of the run medians rises by at most 1.0 ms, a chosen limit.

18. Milestone 6. Run the audit after every shipped page. Each of the 59 matched blocks, 145 Albert and three inferred lots, 59 + 1 + 3 = 63 records, is ready, handed to a named owner item, or kept as the original with a reason. With today's edge, 30 + 1 = 31 of them are `awaiting-map`, the 1 being block 220798621. No order 4 house inside the edge remains marked survey. Ready lots number 20 to 31, less any that failed with a reason and plus any formless block or survey case that was confirmed, each listed. On the 11 shared blocks inside the edge there is one shell and one set of walls. There are no duplicate unit, door or sign IDs.

19. Milestone 6. Capture R and a high fixed camera at [1150, 304, 10] with angles [0, 1.57], about 300 m above the ground, with the player at R. The harness refuses a pitch above π / 2. Every ready lot in view has its sign and entrance in the audit. Then start at R with yaw 0.57 and hold W for 1,900 ticks, which is 1.93 × 31.7 = 61 m along the mapped sidewalk. Use a `follow` camera with offset [3.24, 3, 5.05], 6 m behind and 3 m above. No house, stair or well appears, disappears or changes shape in view. Repeat after a reload with `reload.mjs`.

20. Milestone 6, edge case. Process a test page that holds the 39 Kitchener `ADU` rows. Expect 38 backyard homes and one waiting permit. The 98.8 m² home at 72 Sandra Avenue keeps its area and two storeys. If the real pages exist, take a street view 13 m from the front of 48 Harber Avenue and a wide view 34 m away. If not, require `awaiting-map` for all 38 and never report them as built.

21. Milestone 6. Run `node tests/world.mjs` and the city, city-survey, west-villas, albert-392 and verges tests. All pass. Load a save made before adoption and require the same money, homes and residents. An untouched visit adds 0 bytes to the save. A visit that opens one door may add only exterior-door-family's record of that door.

## Out of scope

- Houses split above ground belong to duplex-triplex-conversions. Rooms rented one by one belong to student-lodging-houses and rooming-houses.
- The garage storey, its doors and plain garages belong to detached-garages. Sheds belong to garden-sheds-and-outbuildings.
- Licences, rent and inspections belong to housing-registry. Residents and routines belong to population-synthesis and the household items. Choosing the player's home belongs to player-home.
- Wall meters, vents and pipes belong to house-exterior-services, mailboxes and street numbers to house-numbers-and-mailboxes, parking pads to residential-driveways, and fences and planting to their yard items.
- Basement flooding belongs to the weather and water items.
- Building a unit during play, construction sites and tiny homes on wheels are not included.
