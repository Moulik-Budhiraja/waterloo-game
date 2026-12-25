# 1960s and 1970s walk-up apartment buildings

## Summary

This item builds the plain brick rental blocks of the 1960s and 1970s: three or four storeys, no elevator, a lowest floor half below the ground, steel balconies and a parking lot at the back. The main example is Erb Court at 201 Erb Street West in Waterloo, whose two blocks are both on the current map. The present game shows those blocks as two-storey boxes, because the map count leaves out the half-sunk floor. A planner turns a footprint, a storey count and a unit count into entrances, stairs, corridors, windows and balconies that agree inside and outside. The player can walk in from either side, use every stair and corridor and leave through every exit, while unit rooms are left to later interior items. Two smaller profiles cover the Kitchener blocks, which wait until that part of the city is loaded.

## References

Pages marked "opened" were read. Pages marked "search summary" refused direct reading, so only the search engine's summary was seen. All were checked on 24 December 2026.

1. [Erb Court manager page](https://www.williamsandmcdaniel.com/apartments/201-erb-street-west), opened. It lists one-, two- and four-bedroom suites, balconies, laundry, in-suite storage and one parking space.
2. [Erb Court on Zumper](https://www.zumper.com/apartment-buildings/p368238/erb-court-apartments-uptown-west-waterloo-on), opened. It lists assigned outdoor parking and balconies.
3. Erb Court on apartments.com, search summary: 47 units, three storeys, built 1965.
4. Erb Court photographs: [north end of the west block](https://assets.rentsync.com/williamsdanial/images/gallery/1152/1687875295768_Untitled-260.jpg), [courtyard side of the west block](https://assets.rentsync.com/williamsdanial/images/gallery/768/1687875299714_Untitled-261.jpg) and [parking side of the east block](https://assets.rentsync.com/williamsdanial/images/gallery/768/1617301930_img_1810_building_exterior.png), viewed. These are the main visual reference. Do not copy them into the project.
5. [Waterloo aerial, spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?layers=show:44&bbox=537606.12,4811925.43,537716.12,4812035.43&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&f=image), viewed. It shows flat roofs, balconies on both long sides, a chimney, stalls against the rear wall and hatched strips at the rear doors.
6. [Waterloo rooftop outlines](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3), objects 30505 and 11438. The outlines include the balcony roofs, which gives their size and position.
7. [Kitchener building outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), queried. It supplies footprints, storeys, units and years.
8. Statistics Canada 2021 profiles for [Kitchener](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1..1?format=csv) and [Waterloo](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530016.1..1?format=csv). They count 15,470 and 4,945 homes in apartment buildings under five storeys, of every age and type.
9. [20 Weichel Street](https://rentals.ca/kitchener/20-weichel-st), search summary: a three-storey walk-up with 15 two-bedroom units and private balconies.
10. 169 Lancaster Street West on apartments.com, search summary: 1960, four storeys, 20 units.
11. [25 Walton Avenue sale listing](https://www.sureshkangayam.com/multifamily-listings.html), opened: a 12-unit purpose-built walk-up with 12 surface spaces, coin laundry and lockers.
12. [National code article 9.8.8.3](https://codeindex.ca/article/9.8.8.3) gives a 1.07 m guard. [Article 3.3.1.9](https://codeindex.ca/article/3.3.1.9) gives a 1.10 m corridor and a 6 m limit on residential dead ends. These are modern rules, used here as safe limits and not as evidence of 1965 construction.
13. [Spacing on Toronto walk-ups](https://spacing.ca/toronto/2012/01/05/no-mean-city-step-up-toronto/), opened, for the wider type.
14. Project sources: `public/assets/campus.json`, `public/assets/ground.bin`, `src/city-facades.ts`, `src/city-entries.ts`, `src/height.ts`, and the four dependency specs.

**What makes it feel right.** The building is long, low and repetitive. The bottom windows sit just above the grass. The front door opens onto a small landing where you must go half a floor up or down. Balconies come in pairs beside each stair.

**What makes it feel wrong.** A door that leads to a full-height ground floor. A blank back wall. Balconies without doors. Windows cut by a floor or by soil. A grand lobby or an elevator.

**What is measured, inferred and missing.** Footprints, roof heights and balcony outlines are measured. Window positions come from my own perspective fit of one photograph, whose test point was predicted at 37.8 m against 37.7 m observed. Storey height, stairs, corridors and unit layout are inferred, because no floor plan was found. No street image of the two Kitchener profiles was checked. The four-bedroom listing at Erb Court is not explained by the plan, and is not represented.

## Player experience

The player walks up from Erb Street between two long tan-brick blocks. Steel balconies with grey panels hang beside each entrance. The lowest windows have their sills about 0.15 m above the grass.

The front door is glass in an aluminium frame. It is locked from outside unless the player has access, and it always opens from inside. Behind it is a landing 1.50 m deep. One flight goes up 11 steps and the other goes down 5. There is no elevator.

Each floor has one long corridor with unit doors on both sides. Walking along it takes about 17 s. Another stair is near the far end. On the lowest floor, five steps lead up to a rear door that opens directly beside the parking lot.

From an upper unit, once its interior exists, the player can step through a sliding door onto a balcony 1.50 m deep. The guard stops a walk or a normal jump. A running jump can clear it, and the fall then follows the normal health rules.

At night the entrances, stairs and corridors are lit, and unit windows follow the shared occupancy lighting. In winter, snow lies on the roofs, canopies and outer parts of balconies.

## Behaviour and numbers

All lengths are metres. `G` is the building datum. Heights such as +1.90 are measured from `G`. `s` runs along the front wall, and `a` runs inward from the inside face of the entrance wall.

### Datum and levels

`G` is the median finished grade 1.50 m outside every entrance, rounded to 0.10 m. The rounding is chosen, because the survey is not precise enough for more. For Erb Court:

| Block | Grades at entrances | Median | `G` |
|---|---|---:|---:|
| East, 144575012 | front 6.597 and 6.318, rear 6.578 and 6.537 | 6.558 | 6.60 |
| West, 144575023 | front 6.555 and 6.596, rear 6.596 and 6.560 | 6.578 | 6.60 |

Both surveyed roofs end at 14.19 m, which is 14.19 − 6.60 = 7.59 m above the datum.

| Part | Formula for storey `k`, starting at 0 | Three storeys | Four storeys |
|---|---|---:|---:|
| Floor | −0.80 + 2.70 × `k` | −0.80, +1.90, +4.60 | also +7.30 |
| Roof structure top | −0.80 + 2.70 × `n` | +7.30 | +10.00 |
| Fascia cap | roof top + 0.29 | +7.59 | +10.29 |

The 2.70 m storey is inferred. It is the value that fits the surveyed height, three rows of windows and a lowest floor 0.80 m down. With a 0.18 m slab, clear height is 2.70 − 0.18 = 2.52 m. The fascia is 0.45 m tall: the 0.29 m above the roof deck plus the 0.16 m deck edge. Two storeys are the minimum and four the maximum. A record outside that range is rejected.

At Erb Court the floors are at 5.80, 8.50 and 11.20 m, and the cap is at 14.19 m.

### Stair core

Each core is 3.00 m wide between unit walls and 2.60 m clear. It has two 1.20 m lanes and a 0.20 m gap. A riser is 2.70 / 16 = 0.16875 m, and a tread is 0.28 m.

- The entry landing is five risers above the lowest floor: −0.80 + 5 × 0.16875 = +0.044. It occupies `a` 0 to 1.50.
- Lane A climbs 11 risers and 10 treads to +1.90. It ends at `a` = 1.50 + 10 × 0.28 = 4.30.
- Lane B descends 5 risers and 4 treads to −0.80. It ends at `a` = 1.50 + 4 × 0.28 = 2.62.
- Each higher storey uses two flights of 8 risers and 7 treads. The first goes back from `a` 4.30 to 4.30 − 1.96 = 2.34. The middle landing fills `a` 0 to 2.34 at half height, which is +3.25 for the first repeat. The second returns to `a` 4.30.

Least headroom is about 2.35 m, near `a` 2.34 in lane A. The builder must reject any core with less than 2.05 m, a chosen limit that clears the 1.74 m player with room for the camera.

One front window lights the core from +4.10 to +6.20 and is 1.20 m wide. A fourth storey adds another 2.70 m higher.

### Corridor plan

Use this plan when units per floor equal four times the number of cores. The corridor is 1.50 m clear and centred. The width is chosen above the 1.10 m limit so that two people can pass.

- Unit depth = (building depth − 0.48 − 1.50 − 0.30) / 2.
- Least building depth = 2 × (4.30 + 0.60) + 1.50 + 0.48 = 11.78, rounded to 11.80 m.
- Greatest depth is 18.50 m, a chosen limit for daylight.
- The corridor passes each end core by 1.10 m, enough for a unit door. The space past its ends belongs to the end units.

For Erb Court:

| Value | East block | West block |
|---|---:|---:|
| Mapped length × depth | 54.48 × 13.32 | 53.30 × 13.59 |
| Core centres on `s` | 14.40, 42.80 | 14.10, 42.45 |
| Unit depth | 5.52 | 5.66 |
| First end unit width | 12.90 − 0.24 = 12.66 | 12.60 − 0.24 = 12.36 |
| Middle unit width | (25.40 − 0.20) / 2 = 12.60 | (25.35 − 0.20) / 2 = 12.58 |
| Last end unit width | 54.48 − 44.30 − 0.24 = 9.94 | 53.30 − 43.95 − 0.24 = 9.11 |
| Corridor on `s` | 11.80 to 45.40 | 11.50 to 45.05 |

East `s` runs from the west end. West `s` runs from the south end, so its short units face Erb Street. An east corridor is 33.60 m long, and 33.60 / 1.93 = 17.4 s to walk.

Each floor has eight units: two one-bedroom units at the short end and six two-bedroom units elsewhere. The bedroom split is inferred from the widths. The two blocks have 2 × 2 cores × 4 units × 3 floors = 48 positions. The listing has 47 units, so one position is a common room for laundry, boiler and lockers. The choice is the east block's lowest south-west unit, because the chimney stands there. That gives 47 units: 35 two-bedroom and 12 one-bedroom.

Behind each front core, a cross-hall leads to a rear core of the same width.

- The rear landing is 1.50 m deep at +0.044. Five risers in a 1.20 m lane descend to the lowest corridor.
- The first-floor cross-hall stops 2.34 m short of the rear wall behind a 1.07 m guard, so the rear landing has open space above it. Without this gap a player would hit the floor above.
- The second-floor hall reaches the rear wall.
- Rear windows 1.20 m wide run from +2.60 to +4.20 and from +5.45 to +6.60.

### Point plan

Use this plan for five units per floor and one front core. Two units are beside the core and three are across the back. The front zone is 4.30 + 1.50 = 5.80 m deep, including a short corridor. A 0.15 m wall separates it from the rear units.

The corridor passes the core on each side by `e` = front unit width − (rear unit width − 1.10). The 1.10 m is room for the rear unit's door.

| Value | `weichel` | `lancaster` |
|---|---:|---:|
| Source building | 20 Weichel Street | 169 Lancaster Street West |
| Length × depth, storeys, units | 26.8 × 13.0, 3, 15 | 34.8 × 12.2, 4, 20 |
| Rear unit width × depth | 8.64 × 6.57 = 56.8 m² | 11.31 × 5.77 = 65.2 m² |
| Front unit width | 11.66 | 15.66 |
| Corridor past core, `e` | 11.66 − 7.54 = 4.12 | 15.66 − 10.21 = 5.45 |
| Front unit area | 11.66 × 5.80 − 4.12 × 1.65 = 60.8 m² | 15.66 × 5.80 − 5.45 × 1.65 = 81.8 m² |

Reject the plan if `e` is over 6.00 m, a two-bedroom unit is under 55 m² or a one-bedroom unit is under 45 m². The areas are chosen from the listed sizes of small rentals. All `weichel` units have two bedrooms. The `lancaster` middle rear units have one, and its other units have two.

Both plans have one stair. This is inferred. If dated evidence shows a second exit, add it before marking the building `placed`.

### Windows and balcony doors

Offsets run from the core or party wall that a unit's balcony touches.

| Opening | Width × height | Sill above floor | Offset of centre |
|---|---|---:|---:|
| Patio door, upper floors | 1.80975 × 2.0193 | 0 | 1.30 |
| Small slider in that place, lowest floor | 1.65 × 1.10 | 0.95 | 1.30 |
| Three-part window, upper floors | 2.30 × 1.50 | 0.55 | 4.50 |
| Three-part window, lowest floor | 2.30 × 1.10 | 0.95 | 4.50 |
| Small slider | 1.65 × 1.10 | 0.95 | 7.90, 11.00, then every 3.10 |

Keep a small slider while offset + 0.825 + 0.20 is at most the unit's outside frontage. The least frontage for the full pattern is 7.90 + 1.025 = 8.925 m. Below that, use the door and small sliders at 4.10 and 6.90. Reject a frontage under 4.10 + 1.025 = 5.125 m.

An end unit whose upper-floor pattern has fewer than two small sliders gets, on every floor, a 0.95 × 1.10 m end-wall window at the same sill. In the corridor plan these are 0.95 m each side of the wall's centre, with white metal panels between floors. In the point plan the centre is 3.00 m from the unit's outside corner, a chosen position clear of the walls.

Every head is at 2.05 m above the floor except the patio door, whose head is 2.0193 m. The lowest sills are at −0.80 + 0.95 = +0.15, or 6.75 m at Erb Court.

| Count per building | Erb Court block | `weichel` | `lancaster` |
|---|---:|---:|---:|
| Unit windows, upper floors | 2 × 22 = 44 | 2 × 10 = 20 | 3 × 14 = 42 |
| Unit windows, lowest floor | 30 | 15 | 19 |
| End-wall windows | 6 | 6 | 8 |
| Core windows | 6 | 1 | 2 |
| **Windows** | **86** | **42** | **71** |
| Patio doors and balconies | 16 | 10 | 15 |
| Balcony canopies | 8 | 5 | 5 |

### Balconies

Each upper unit has one balcony, 3.50 m wide and 1.50 m deep, measured from the rooftop outline. It begins at the core wall or party wall. In the point plan, the left rear unit starts at its right party wall and the other two rear units start at their left ones.

- The deck is 0.05 m below the room floor, with a 0.12 m slab inside a 0.20 m dark steel channel and a white soffit. There are no posts, because the real balconies cantilever.
- The guard is 1.07 m high, in black steel with grey infill panels. The largest gap is 0.10 m.
- The first deck is at +1.85 and its underside at +1.65. The 1.74 m player cannot stand below it, so this ground is a planting bed and is excluded from routes. Its outer edge is a solid barrier up to +1.65.
- A thin flat canopy of the same plan covers each top balcony.
- A glazed or white-panelled strip fills the wall between the two balconies at each stair.

### Entrances and grade

Each front entrance has one 1.00 × 2.284 m glazed leaf and a 0.70 m sidelight. The total of 1.70 m is below the 1.80 m at which the door family uses a powered pair. A single `lobby` leaf still has the family's push plates, card reader and motor, and there is no manual setting. Pushing the leaf itself is manual, and pressing a plate or passing the reader uses the motor. Use it as it is, or first add a plain leaf to that family. Rear doors are 1.00 × 2.144 m steel service doors. Both lock from outside and always open from inside. Both are public doors in the door family, so they close themselves after a 2 s hold.

The outside landing is 1.50 m deep and 2.60 m wide, level with the entry landing. Let `R` be the landing height minus the grade at its outer edge.

| `R` | Treatment |
|---|---|
| Below −0.05 | Trim the grade down to 0.02 below the landing, sloping back at most 1:12 |
| −0.05 to 0.05 | Flush, with the grade feathered |
| Over 0.05 to 0.18 | Ramp at 1:12 |
| Over 0.18 | ceil(`R` / 0.18) equal steps with 0.28 treads |

At 0.18 exactly this gives a 2.16 m ramp. At 0.181 it gives two steps of 0.0905 m. At Erb Court the landing is at 6.644 m:

| Entrance | Grade | `R` | Result |
|---|---:|---:|---|
| East front 1 | 6.597 | 0.047 | Flush |
| East front 2 | 6.318 | 0.326 | Two steps of 0.163 |
| East rear 1 | 6.578 | 0.066 | 0.79 m ramp |
| East rear 2 | 6.537 | 0.107 | 1.28 m ramp |
| West front 1 | 6.555 | 0.089 | 1.07 m ramp |
| West front 2 | 6.596 | 0.048 | Flush |
| West rear 1 | 6.596 | 0.048 | Flush |
| West rear 2 | 6.560 | 0.084 | 1.01 m ramp |

Finished grade must stay at least 0.08 m below a lowest sill, a chosen margin against rain and snow. At Erb Court that means 6.67 m or lower. Two places on the west block fail. The front fails for `s` 0.25 to 7.25, with a greatest grade of 6.74 m. The north end wall fails from about 4.65 to 12.55 m inward from the front wall, with a greatest grade of 6.69 m, and the lowest end-wall windows are there. Trim both to 6.65 m for 1.0 m from the wall, then return to the surveyed grade at 1:12. If a trim would exceed 0.15 m, the plan needs a window well. The window family defines a well only for its 1,000 × 600 mm basement hopper, so reject the row to `review` until that family sizes one for these sliders. Neither Erb Court trim reaches 0.15 m.

At the east block's east end the ground falls. Measured 0.50 m out from the long walls it reaches 5.06 m on the front and 5.47 m on the rear. Closer in, 0.05 to 0.25 m from the wall at the corner, the lowest value is 4.83 m. The ground is below the 5.80 m floor from `s` 48.4 on the front and 53.0 on the rear. Continue the brick to 0.20 m above grade, show concrete below it, and take the foundation to 4.83 − 0.30 = 4.53 m. Do not raise the ground to hide this drop.

Elsewhere the present ground mesh passes at about 6.6 m, above the 5.80 m lowest floor. It must be cut out inside each block, or it will cover that floor. Interfaces says how.

### Rear parking

The mapped lot is `155037325`, with rows of 18, 6, 4 and 4 stalls, or 32 in all. The 18-stall row runs beside the east block's rear wall, from `s` 39.9 west to −9.7. Its near line is 0.65 to 1.4 m from the wall, and the strip between is mostly grass.

Keep a 3.00 × 5.40 m area clear in front of each east rear door, centred on it. Rear door 1's area, `s` 12.90 to 15.90, overlaps exactly two stalls, indices 8 and 9 from the row's origin. Hold both. Rear door 2's area, `s` 41.30 to 44.30, overlaps none, because the row ends first. No mapped car stands in either area today.

Paint yellow hatching only on the asphalt past each ramp:

| Door | Landing + ramp | Hatching from the wall | Length |
|---|---:|---|---:|
| Rear 1 | 1.50 + 0.79 | 2.29 to 5.40 | 3.11 |
| Rear 2 | 1.50 + 1.28 | 2.78 to 5.40 | 2.62 |

A mapped car can reach under a balcony, whose edge is 1.50 m from the wall. Three do today, at `s` 38.56, 19.30 and 10.92, by 0.08 to 0.21 m. Keep a strip 1.65 m deep clear under each rear balcony. Move a car that enters it outward along its stall, which is 0.23, 0.33 and 0.37 m for these three. All three stay inside their stalls. Omit a car that cannot be moved.

Put one wheel stop in each remaining wall-side stall whose centre lies on `s` 0 to 54.48. That is stalls 0 to 13 less the two held, or 12 stops. The face toward the car is 1.70 m from the wall and the back is 1.55 m, outside the 1.50 m bed. These distances are chosen. Measure the car models' front overhang before fixing them.

`surface-parking-lots` will own the stalls, lines and parked cars. It has no code today. This item sends it the clear areas and wheel stops. Until it exists, use the changes listed under Interfaces.

### Brick and roof

Use the palette's long profile, a 290 × 57 mm face on a 300 × 67 mm pitch with a 150 mm offset, and tint it to about `#B5A898`. The colour is estimated from photographs. About 0.4 bricks per m² project 20 mm and are darker, `#9C8B6B`. The density comes from about 40 counted on one end wall. Place them with FNV-1a on `walkup|ID|wall|course|unit`, so that load order cannot change them. Keep them 0.30 m from openings and corners.

Other buildings use the palette's `blend` brick unless dated evidence shows another one. Erb Court has white window frames, `#E4E3DE`. The default elsewhere is the window family's anodised grey.

Roofs are flat, with a white membrane on the west block and a dark one on the east. The east block has a 1.20 × 0.60 m brick chimney at its south-west corner, 1.60 m above the roof. Downpipes are red-brown, one at each end of both long walls.

## States and edge cases

- **Loading.** The present building stays until shell, windows, doors, stairs, balconies, grade and contact are ready. They swap in one step. If any part fails, release the new parts, keep the old building, emit one `failed` event and allow a retry.
- **Restart and late results.** Every stage has a revision. Dispose of a result from an older revision. Cancelling removes its reservations. Two requests for one building give one result and one `ready` event.
- **Unload.** Do not remove a floor under the player, a resident or a loose object. Keep that contact until the body leaves.
- **Page streaming.** World streaming adds a block's old walls again every time its page attaches, and also when it answers a query for an unpublished page. The swap state must therefore be asked at each of those places. Removing the walls once is not enough.
- **Missing table.** Report a missing or invalid runtime table once and keep every present building. The error must not escape feature `setup`. A throw there stops the feature host, which stops every feature and the map.
- **Entry while loading.** Doors stay closed until the stair and corridor behind them are ready. An opened entrance never shows an empty shell.
- **Unit doors.** They are closed and locked until an interior is supplied. Without `apartment-unit-types` a door says that nobody answers. It must not open onto a void.
- **Door conflicts.** No leaf pushes a body. When something enters the sweep of a closing leaf, a leaf under its motor reverses. A leaf closing by hand or by its closer stops and reports `blocked`. Once clear it holds 2 s and closes again. Rear service doors are always the second kind. The bodies it can meet are the player, the selected resident, cars and loose bodies in the family's accepted groups.
- **Residents.** City residents do not walk into buildings of this kind today, so nobody uses these stairs or doors except the player. A later resident route must send the person going down to wait on a landing, because two adults fit side by side in the corridor but not in a lane.
- **Actor leaves.** If a person using a door unloads during its stroke, the door finishes and closes.
- **Falls.** Stair guards and balcony guards stop walking and a normal 0.975 m jump. A running jump rises 1.264 m and can clear 1.07 m. Physics and health own the result. A guard is not a mantle ledge. `Bounds.box` makes one from any unowned box at least 0.65 m each way and 0.48 to 2.4 m high, so build guards as lines or give them an owner.
- **Landing in a planting bed.** The bed's barrier faces outward only at its front edge. A body that falls into it can walk out sideways, so nobody is trapped.
- **Vehicles.** Walls, balconies and wheel stops stop a car. The car takes damage under its own rules. The fixed part stays whole until `building-destruction-layers` supplies a broken state. A tall vehicle hits the balcony edge at +1.65, so report the edge as a vehicle barrier.
- **Rain.** A canopy or upper balcony shelters the one below. The environment service finds cover from triangles in the terrain, architecture and site groups, so the new geometry must be in one of them. The front landings are open to rain. Water does not enter a window or cross a threshold.
- **Snow.** Snow lies on roofs, canopies, steps and the outer 0.50 m of covered balconies, a chosen drift depth. Entrance landings and ramps are cleared 6 hours after snow ends, also chosen. Drifts against a wall stay 0.05 m below lowest sills.
- **Night.** Each entrance registers one light 2.45 m above its landing with gate `automatic`, which follows twilight. Stairs and corridors use gate `owner`, which stays on day and night. This item makes no other light. These buildings are not `Interiors` rooms, so without the `owner` lights a stair has only outdoor light, and none at night.
- **Destruction.** Brick, slab, steel balcony, guard panel, glass and fascia are separate named parts with separate materials, so a later item can break them.
- **Reload.** The plan is rebuilt from data. This item adds no saved value. The door family saves its own state under each door key, so keys must never change between versions. A test fixture is never saved and is gone after a reload.
- **Demolished or approved buildings.** Place only active, built records. Approved plans stay `unbuilt`.
- **Fixture and real building.** Loading a test fixture hides the real building with its contact, and clearing it restores both. Both may never be solid at once.

## Interfaces

### Provided

Put code in `src/things/low-rise-walkup-apartments/`, tools in `tools/things/low-rise-walkup-apartments/` and exports in `public/assets/things/low-rise-walkup-apartments/`. Service `low-rise-walkup-apartments` provides:

- `planWalkup(record, terrain, evidence)`: pure. Returns the plan, the reasons for each value and any rejected attempts.
- `stageWalkup(plan, signal)`: prepares all parts without changing the live world.
- `walkup(id)`: the ready building or nothing.
- `onWalkup(listener)`: reports `ready`, `changed`, `failed` and `removed` after the swap. Catch each listener's error separately.
- `walkupFloor(x, z, feet)`: the highest floor, stair, landing or balcony no more than 0.20 m above the feet, or nothing.
- `walkupCeiling(x, z, feet)`: the nearest underside above the feet.
- `units(id)`: key, storey, bedrooms, area, outline, unit door, windows and balcony.
- `commonRooms(id)`: outline, door and reserved use.
- `entryPoints(id)`: entrances with approach, landing, intercom wall, mailbox wall and number position.
- `balconies(id)`: standing area, furniture area, door and cover.
- `rearClearance(id)`: door areas, strips under balconies and wheel stops for the parking owner.
- `signMounts(id)`: a 2.40 × 0.80 m wall area and a lawn position for a site sign.

Keys use `walkup/ID/part/index`. A unit is `walkup/144575012/core/1/level/0/unit/2`. Several buildings may share a `site` key.

| Later item | Hook |
|---|---|
| `community-and-cooperative-housing` | `site`, `signMounts`, `commonRooms`, unit keys |
| `apartment-corridors-and-cores` | corridor and stair outlines, unit door openings |
| `apartment-lobbies-and-mailrooms` | `entryPoints` |
| `apartment-unit-types`, `interior-layout-generator` | `units` |
| `balconies-and-balcony-life` | `balconies` |
| `surface-parking-lots` | `rearClearance` |
| `housing-registry`, `building-occupancy-registry` | unit keys, bedrooms, areas |
| `building-destruction-layers` | part keys, materials and `changed` |
| `house-numbers-and-mailboxes` | number position, including the end-wall "201" |

### Used, with fallbacks

The wishlist entry has four dependencies: `building-shell-generator`, `facade-material-palettes`, `residential-window-family` and `exterior-door-family`. Only `exterior-door-family` has code. The calls named for the other three come from their specs. Of the further items below, `level-of-detail`, `night-light-rendering`, `physics-and-ragdoll`, `player-controller` and `environment-state` have code. `roof-kit`, `city-terrain-elevation`, `surface-parking-lots`, `apartment-corridors-and-cores` and `art-reference-set` have none.

- **`building-shell-generator`**: pass levels, walls and openings to `planShell`, then `stageShell` and `applyShellState`. Override its 3.00 m apartment storey with 2.70. It owns walls, slabs and foundation. The fallback builds the same planes under one owner and retires them when the shell arrives.
- **`facade-material-palettes`**: use `resolveFacade` and `bindFacade`. The fallback is the material library's brick with the same tint.
- **`residential-window-family`**: use `planWindow` and `stageWindow`. Declare 86 windows per Erb Court block. The fallback is a framed two-pane slider in the same opening.
- **`exterior-door-family`**: use `ExteriorDoors.bind(owner, revision, records)` for entrances, service doors and patio doors. It throws at once on an empty list, a bad record, a revision that does not increase or an opening that conflicts. It returns `ready` and `release`. `ready` rejects when loading fails. Handle both, and release it on unload.
- **`roof-kit`**: request a flat roof, fascia, chimney curb and drains. The fallback is a plain slab with the stated fascia.
- **`city-terrain-elevation`**: request the grade trims and landings. The fallback adds the trims to the fixed grade list, and one pit per block to the fixed pit list, both at load. Both lists are described below.
- **`level-of-detail`**: register building parts with the detail distances below.
- **`night-light-rendering`**: `register(owner)` returns a handle. Send lights with `replace(revision, fixtures)` and call `dispose()` on unload.
- **`apartment-corridors-and-cores`**: until it exists, use plain painted walls, a hard floor and simple closed unit doors.

### Changes to existing code

**Drawing**

- `src/buildings.ts`: put the skip inside `Architecture.make(l, near)`, which calls `citySkin`. `update` calls `make` again whenever the near state changes and drops distant models, so hiding a finished model would not last. Skip a building only when `walkup(id)` is ready. Skipping there also omits its old façade, `lobbyOpening`, `streetEntry` and door registration, so `src/city-entries.ts` needs no change. Add one call that rebuilds a single building for the swap and the restore.
- `src/city-skin.ts`: city blocks take their wall colour from `c.wall` in `campus.json`, not from the `b.id % 5` line in `buildings.ts`. No change is needed once `make` skips the block.
- `addressPlate`, `streetEntry` and `lobbyDoor` have other callers. Do not change them for every building.
- `CitySkyline` skips blocks under 12 m, so these two have no far outline today. The far detail level here supplies one.

**Walls and floors**

- `src/things/world-streaming/local.ts`: page attach and `query` both build a block's walls with `temp.shells([l])`. Make both leave out a ready building, and make the swap detach and restore the walls of a page already attached. `Bounds` has no remove method. The private `walls()` helper in that file returns an undo function, so extend it for this.
- `src/physics.ts`: `shells(layouts)` needs the same test for the path without streaming.
- Put vertical walls, guards and the bed barrier in the `Bounds` grids. The camera arm, `phys.blocked` and the harness read only those grids.
- Put slabs, treads, ramps and landings in `PhysicsService.registerBody` as `static` bodies. `floorAt` in `src/things/player-controller/support.ts` raises the player onto a body top, and loose bodies land on the same one. Do not use both systems for one surface. Registration fails when a new body overlaps another by more than 0.02 m.
- `src/physics.ts` `height(x, z)`: `floorAt` starts from this value and can only go up. The 5.80 m floor is below the present ground, so add a branch that calls `walkupFloor(x, z, this.walkY)`. The function has no feet argument.
- `src/physics.ts` `roof(x, z, height)`: return `walkupCeiling` inside a ready building. Leave the `soffit` field alone. `Interiors.enter` overwrites it for rooms, and `support.ts` already takes the lower of the two.
- `src/camera.ts`: only `physics.soffit` lowers the lens below a ceiling, and only rooms set it. Also limit the lens by `walkupCeiling` at that line, or the camera can rise through a slab. The camera arm is 4.85 m here, because no room is active.

**Ground**

- `src/layout.ts`: the `Plan` constructor calls `terrain.grade` once with a fixed list. That call replaces every grade, so a second call would erase the others. Add the trims to that list.
- `src/excavation.ts`: `pits` is a fixed list of convex rings that `Terrain.shape` cuts from the ground mesh. Add one ring inside each block's walls. The old building hides it if the new one fails. The planned `weichel` and `lancaster` fixtures fit inside the east block's ring.
- `src/height.ts`: `raw` is the surveyed grid and never includes a trim. `at` adds grades, and `finished` uses the compiled surface or `at`. Compare `at` and `finished` only.
- Grades and pits are set before any tile is built, so the swap rebuilds no tile. The trims therefore stay when a swap fails.

**Other**

- `src/sound.ts`: `floorType(terrain, x, z, room)` returns a hard floor only for a room and has no height. Add a feet argument at its callers: two in `sound.ts` and one in `src/things/ground-surfaces/thing.ts`.
- `src/things/environment-state/geometry.ts`: no change is needed if the new geometry joins the architecture group.
- `tools/city-map.mjs`: `classify()` keeps its result. The corrected storey count comes from this item's evidence table, so that other apartments do not change.
- `src/stalls.ts`: `populate` places the stall lines and cars, and the streaming pack stores its output as `marking:` and `parked:` rows. Apply `rearClearance` in `populate` and rebuild the pack, until `surface-parking-lots` owns the stalls. This change is permanent and does not depend on the swap.

Update `tests/city.test.mjs`, `tests/city-survey.test.mjs` and `tests/albert-392.test.mjs` only if they fail after the skip is added. The parking change also needs the world-streaming pack check run again. No source file or test names either Erb Court ID today. No cache format or saved data changes.

**Keep** the generic apartment drawing, the lot rows and the mapped outlines. **Replace** the façade, entrances, wall colour, storey count and wall contact of placed buildings. **Delete** no file.

## Coverage

The committed evidence table is `tools/things/low-rise-walkup-apartments/buildings.json`. Each row has a source ID, outline hash, storeys, units, year, sources, profile and one decision: `placed`, `rejected`, `review` or `unbuilt`. A `review` row keeps its present building and is a reported gap. The game never serves files from `tools`. The item's tool exports the `placed` rows to `public/assets/things/low-rise-walkup-apartments/buildings.json`, and the game loads that runtime table.

### Waterloo and the loaded map

The map has 104 rows in the `apartments` style: 1 of one level, 11 of two, 31 of three, 28 of four, 6 of five and 27 of six or more. The 11 + 31 + 28 = 70 rows of two to four levels all need a decision.

- **Place two:** 144575012 and 144575023 at Erb Court.
- **Reject** named residences and other known types with a stated reason. These include 113027056, 113045582, −1584007, 175813297, 627465175, 150152669, 150152670, 193324865 and 133952430.
- **Review** 255727203 and 255727204, a two-level pair farther along Erb Street West, first. They have flat roofs and front parking, but no confirmed address or date. Also review the hip-roofed 191 and 195 Erb Street West.
- **Review** every other row until a dated source or image supports a decision.

Lincoln Road and Weber Street are not in the loaded map. The larger buildings found at 125, 130 and 140 Lincoln Road are towers and belong to another item. Albert Street is partly loaded, but no 1960s walk-up there was confirmed. Possible buildings on Regina Street North and Austin Drive lie outside the map and have no confirmed age. Record them as `review`.

### Kitchener

The 24 December 2026 query found 2,068 active multiple-unit or apartment records. Of these, 1,437 have no unit count. There are 224 with at least six units and two to four storeys. Within those, 21 are dated 1955 to 1979 and have 506 units, and 42 have no year.

A footprint passes when its depth is 11.8 to 18.5 m, its length 18 to 65 m, its outline fills at least 85 per cent of its bounding rectangle, and it has 55 to 130 m² of floor per unit, including corridors.

| Dated record result | Buildings | Action |
|---|---:|---|
| Pass and match a profile: 20 Weichel, 169 Lancaster West | 2 | Ready to place when the map covers them, after an image check |
| Pass without a safe plan: 14 Centreville, 15 Mowat, 38 Country Hill | 3 | Review |
| Too thin | 5 | Review |
| Too deep or around a courtyard | 9 | Review |
| Too dense | 1 | Review |
| Outside the shape rule | 1 | Review |
| **Total** | **21** | |

The three without a safe plan fail for clear reasons. At 14 Centreville the front units would be only 7.46 × 5.80 = 43.3 m². At 15 Mowat and 38 Country Hill the one-stair corridor would have dead ends of about 8.2 and 8.6 m, over the 6 m limit. A dated image that shows an end exit could solve the last two.

All 42 records without a year stay in review. Fourteen pass the footprint rule, but many look recent.

Kitchener is not in the loaded map, so the two ready records are stored as `unbuilt` with reason `offmap`. The profiles can be seen only in a test fixture until then. The 506 dated units are a small part of Kitchener's 15,470 homes. The census figure includes all ages, conversions and stacked units, so it is not a target for this item. Report both numbers and the gap.

## Art direction

**Silhouette.** A long, low box with a dark straight fascia, broken only by shallow stacks of balconies and one chimney. The lowest windows almost touch the ground.

**Colour and material.** Pale tan brick, dark steel, white soffits and white or grey frames. Use the shared brick, metal, concrete and glass materials. Add no private texture. Grey balcony panels and black guards are plain painted metal.

**Wear.** Add rust stains below some balcony fixings, dark water marks under the fascia, salt on the lowest risers, and patched asphalt by the rear doors. Limit wear to 15 per cent of any surface, a chosen value that keeps the building cared for.

**Text.** Large "201" numerals on the west block's north end wall. Use plain lettering and copy no company logo.

**Inside.** Until the corridor item exists, use cream walls, brown hard flooring, black stair nosings and simple rails. Keep the space narrow and plain. Do not add a decorated lobby.

**Detail levels.** The table covers only geometry owned here: balconies, canopies, stairs, landings, projecting bricks, chimney and wall panels. Shells, windows, doors and roofs use their own budgets.

| Level | Expected range | Triangles per building | Draws |
|---|---|---:|---:|
| Full | Under 45 m | 18,000 | 6 |
| Middle | 45 to 80 m | 5,000 | 3 |
| Far | Over 80 m | 600 | 1 |

The full estimate is 16 balconies × 420 = 6,720, 8 canopies × 60 = 480, two front and rear core sets × 2,600 = 5,200, 4 landings × 300 = 1,200, 400 projecting bricks × 10 = 4,000 and 100 for the chimney. The total is 17,700. Middle detail merges guards into panels with correct coverage and removes projecting bricks but keeps their colour. Far detail keeps balcony depth, canopies and the chimney.

Two blocks are the worst case on the current map: 2 × 18,000 = 36,000 triangles and 2 × 6 = 12 draws. A limit of six visible buildings, chosen for future streets, gives 2 × 18,000 + 4 × 5,000 = 56,000 triangles and 2 × 6 + 4 × 3 = 24 draws. Draw stairs and corridors only through an open door or window, or from inside. Private texture memory is 0 MB. Shared textures use KTX2 and are counted by the shell and material owners.

All these limits are chosen or estimated. None was measured, and the present cost of these views is not known. Before milestone 1 changes anything, the builder must record triangles, draws and frame time at Rear wide and Far 45 on the reference Mac.

Render the building beside the approved brick window `bay` from `art-reference-set`, and compare it with the three Erb Court photographs. If approval is absent, say so in the report.

## Milestones

```json
[
  {
    "title": "Planner, evidence table and the two Erb Court shells",
    "goal": "Build planWalkup, the evidence table and test controls, and swap in both Erb Court blocks with three levels, correct brick, glazed window openings, roofs, chimney, ground pits and exposed east foundation, with entrances held closed."
  },
  {
    "title": "Entrances, half-level stairs and corridors",
    "goal": "Add working front and rear doors, outside landings with their steps, both stair cores, three lit corridors and closed unit doors, with matching floors, ceilings, camera limits, sound and exits."
  },
  {
    "title": "Sliding windows, balconies and canopies",
    "goal": "Add the full window set, patio doors, cantilevered balconies, guards, canopies and wall panels, with solid contact, shelter and planting beds below the first decks."
  },
  {
    "title": "Grade, rear parking, weather and night",
    "goal": "Finish grade trims and ramps, the rear hatching, held stalls and wheel stops, snow and rain behaviour, and entrance lights around both blocks."
  },
  {
    "title": "Point-plan profiles for Kitchener walk-ups",
    "goal": "Build the three-storey weichel and four-storey lancaster plans in a test fixture, with complete stairs, short corridors, windows, balconies and rejection rules."
  },
  {
    "title": "Map coverage, distance detail and performance",
    "goal": "Give every candidate in both cities a recorded decision, place all confirmed buildings on the loaded map, and finish reduced detail and the performance limits."
  }
]
```

## Acceptance checks

### Shared setup

No check has been run. Positions are metres east and south, and three numbers mean east, height and south. A yaw of `h` faces `−(sin h, cos h)`. Unless stated, use the capture harness on the local `?qa` build at 1,440 × 900, `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 37 and pitch 0.05.

Wait for `body.ready`, `walk.things.ready` and both `ready` events. Call `walk.freeze()`, `await walk.streaming.drain()`, `walk.controls.clear()`, `await walk.go(x, z, yaw, pitch)`, `walk.update(0, true)` and `walk.render()`. Under `?qa`, `walk.go` skips its arrival check, so a true result does not prove that the place is clear. Also read `walk.info()`: `blocked` must be false and x and z must match. Advance with `walk.advance()` in 60 Hz ticks. It exists only under the capture harness, where nothing moves until a tick is requested. Limits are 0.005 m for height and 0.03 m for position unless given. Walking speed is 1.93 m/s on flat ground.

Milestone 1 delivers `walk.walkupQA` with these calls:

- `plan(id)`, `counts(id)`, `events()` and `floor(x, z, feet)` read values.
- `stand(x, y, z, yaw)` places the player and also sets `phys.walkY`, which `walk.go` resets to 0. `camera(position, target)` frees the lens.
- `detail(level)` forces a detail level. `hide(on)` hides the new parts. `trees(on)` hides or restores mapped trees within 100 m.
- `restage(id)`, `hold(stage)`, `fail(stage)`, `release()` and `clear()` test loading.

It also registers an adapter through `registerCapture`. Milestone 2 adds `door(key, open)`, which uses the door family's `grant` and then a normal request, and `drop(x, y, z)`, which drops a loose 0.20 m box in group `solid` and returns a function that removes it. Milestone 5 adds `fixture(profile)`. None of this exists today.

| Name | Player start (x, z) | Yaw | Purpose |
|---|---|---:|---|
| A | (611.47, 1134.56) | −2.6133 | East front door 1, 5 m away |
| A2 | (635.99, 1120.25) | −2.6133 | East front door 2, 5 m away |
| B | (624.23, 1156.43) | 0.5283 | East rear door 1, 7 m away |
| C | (610.25, 1166.92) | −0.6695 | Match to the parking-side photograph |
| D | (605.97, 1159.66) | 1.3344 | Courtyard side of the west block, front at `s` 3.75 |
| E | (568.68, 1108.63) | 3.0981 | North end wall of the west block |
| F | (664.87, 1131.56) | 1.5587 | East-end drop |

| Camera | Position | Target |
|---|---|---|
| Courtyard wide | (607.73, 9.0, 1117.06) | (624.87, 10.0, 1132.53) |
| Rear wide | (624.86, 10.5, 1178.07) | (631.83, 10.0, 1143.90) |
| Far 45 | (654.51, 16.0, 1182.76) | (631.83, 10.0, 1143.90) |
| Far 80 | (672.15, 22.0, 1212.99) | (631.83, 10.0, 1143.90) |

Poses were calculated from the committed map, ground, stall and collision data in code. Nobody has seen them in the game. In that data every player start is clear, including A to F.

Far 45 is √(45² + 6²) = 45.4 m from its target, and Far 80 is √(80² + 12²) = 80.9 m. Both look over houses 243701374 and 243701361, whose tops are at 13.31 and 12.75 m. That needs a lens above 14.6 m for the first and 20.8 m for the second. Both cameras are above that.

Sixty mapped trees stand within 100 m. Several are close to the Courtyard wide sight line, and a 16.45 m tree at (640, 1158) can hide the east end from Rear wide. Call `trees(false)` for every wide, far and fixture view and `trees(true)` afterwards.

### Checks

1. Milestone 1, player camera. Go to C and wait 1 s. Expect three rows of openings, with the lowest sills at 6.75 m, the fascia cap at 14.19 m and the chimney top at 6.60 + 7.30 + 1.60 = 15.50 m. Compare it with the parking-side photograph. `plan(144575012)` reports floors at 5.80, 8.50 and 11.20 m.

2. Milestone 1, wide view. Use Courtyard wide, then Rear wide. Neither long side is blank. No old wall, door or roof remains. The two plans report 24 + 24 = 48 positions, 47 units and one common room, with 35 two-bedroom and 12 one-bedroom units.

3. Milestone 1, edge case. Go to F. The brick and concrete meet the falling ground with no gap. The foundation reaches 4.53 m, 0.30 m below the lowest ground at the corner. Then run the planner with depths of 11.79, 11.80, 18.50 and 18.51 m and otherwise valid data. It rejects the first and last and accepts the middle two. It rejects one and five storeys and accepts two and four.

4. Milestone 1, loading faults. At C call `hold('shell')` and `restage(144575012)`. Start a second restage and release the older one last. Expect one building and one `ready` event for the newest revision. Repeat with `fail('windows')`, the stage that fills the window openings. Expect one `failed` event and the complete old building, with its old walls solid. Then reload with the request for `/assets/things/low-rise-walkup-apartments/buildings.json` aborted. `walk.things.ready` still becomes true, one error is reported and both old buildings stay. Last, with both blocks ready, use `walk.go` to move far enough that their page is released, then return to C. No old wall comes back.

5. Milestone 2, player camera. At A hold W, and call `door` for front door 1 after 2.5 m. The door closes itself 2 s after opening, so an earlier call could shut it first. Keep W held until the player has walked 5.4 m, about 2.8 s in all, with acceleration not timed. The player passes the door without a jump and stands on the landing at 6.644 m. Close the door, return to A and repeat without the `door` call. Press E at the door. The door family reports a refusal with reason `locked`, and the leaf stops the player.

6. Milestone 2, stairs. Call `stand(614.189, 6.644, 1140.616, −2.6133)` and hold W. After 11 risers the floor is 8.50 m, reached 2.94 m ahead. That is about 1.5 s at flat walking speed, but the speed on these treads is not timed, so judge by distance. Keep holding W for up to 6 s. The player crosses the corridor and stops at the guard above the rear landing, 12.84 − 2.34 − 0.29 − 1.36 = 8.85 m from the start, within 0.08 m. Then stand on the same landing at `s` 15.10 and walk down. Five risers lead to 5.80 m.

7. Milestone 2, wide view. Use `camera` at (615.617, 10.1, 1145.642) looking at (643.599, 10.0, 1129.310). It shows the 1.50 m corridor, doors on both sides and both core openings. `counts` reports eight unit openings on each floor. Then use Rear wide and see two rear doors with no stair visible through a wall.

8. Milestone 2, edge case. Stand at (620.238, 6.644, 1149.516) with yaw −2.6133 and press E at the rear door. It opens from inside with no access. Step back out of its sweep and call `drop` to put a box in the sweep while it closes. The door stops, reports `blocked` and does not move the box. Remove the box. The door holds about 2 s and then closes. This door has no motor, so it does not reverse. Query headroom every 0.05 m along all stair lanes. No value is below 2.05 m. Repeat the walk in check 6 while calling `restage`. The floor stays below the player.

9. Milestone 3, player camera. Call `stand(618.308, 8.45, 1152.657, −2.6133)`. This is the first-floor balcony at the west side of rear core 1. Hold W for 1 s. The player stops 1.50 − 0.05 − 0.29 − 0.75 = 0.41 m ahead, within 0.03 m. Stop, press Space once, and hold W again. The normal jump does not clear the guard. The parking lot is visible above it.

10. Milestone 3, wide view. Use Courtyard wide and Rear wide. Each side has eight balconies in four stacks and four canopies. Go to E and see two window columns with white panels between floors. `counts` for each block reports 86 windows, 16 patio doors, 16 balconies and 8 canopies.

11. Milestone 3, edge case. Go to (609.47, 1136.31), yaw −2.6133, on the front side and 4.50 m from the wall below a first-floor balcony. A parked car blocks the same walk from B. Hold W for 2.5 s. The bed barrier stops the player after 4.50 − 1.50 − 0.29 = 2.71 m, before the balcony edge, whose underside is at +1.65. The camera does not enter the balcony. Call `drop` 1 m above the balcony in check 9. The box rests at 8.45 m. Run the planner with unit frontages of 5.12, 5.13, 8.92 and 8.93 m. It rejects the first, uses the short pattern for the next two, and uses the full pattern for the last.

12. Milestone 4, player camera. Go to A2, hold W, call `door` for front door 2 after 2.5 m, and walk 5.4 m in all. The player climbs two steps of 0.163 m to 6.644 m. Go to B and hold W until the player has walked 6.0 m, about 3.1 s. The ramp rises 0.066 m over 0.79 m to the outside landing, 1.0 m from the wall. No car or wheel stop blocks the way. Then call `door` for rear door 1 and walk in.

13. Milestone 4, wide view. Use Rear wide. Yellow hatching 3.00 m wide runs from 2.29 to 5.40 m from the wall at rear door 1 and from 2.78 to 5.40 m at rear door 2. No car overlaps either 3.00 × 5.40 m area. `rearClearance` lists two held stalls at door 1, indices 8 and 9, none at door 2, and 12 wheel stops. No car reaches the 1.65 m strips below the balconies. Go to D. The west front windows clear the trimmed ground by at least 0.08 m for `s` 0.25 to 7.25. Go to E. The lowest end-wall windows clear it by the same amount.

14. Milestone 4, weather and night edge case. Use Rear wide at `2027-01-15T21:00:00-05:00` with `sky` `Snow`, after 120 s of game time. Both east rear entrance lights are lit, 2.45 m above their landings. Repeat from Courtyard wide for the two front lights. Snow does not cross a sill or enter a door. Repeat Courtyard wide with `Rain`. The environment service reports `open` at a front landing and `covered` at the inner half of a first-floor balcony. The second result needs the balcony above to be in the architecture group. Query the finished grade every 0.25 m around both blocks, 0.50 m from the wall, including the west block's north end. No value is above 6.67 m beside a lowest window.

15. Milestone 5, player camera. Call `fixture('weichel')`. It hides the east block and the trees within 20 m, both with their contact, and centres the profile on `s` 27.24 of the east block's front line. It lays a flat pad at 6.60 m as a registered slab. It must not call `terrain.grade`, which would erase every other grade. The profile's lowest floor uses the east block's existing pit. Go to (622.56, 1128.09), yaw −2.6133, hold W, call `door` after 2.5 m and walk in. Then call `stand(625.282, 6.644, 1134.145, −2.6133)` and hold W for 3 s. The player climbs to 8.50 m and reaches the short corridor. Its five unit doors can all be approached.

16. Milestone 5, wide view. Use `camera` at (613.99, 10.0, 1113.41) looking at (625.08, 10.0, 1132.41), then Rear wide. `counts` for `weichel` reports 15 units, 42 windows, 10 balconies and 5 canopies. Repeat with `lancaster`. Expect 20 units, 71 windows, 15 balconies, 5 canopies and a fascia cap at 6.60 + 10.29 = 16.89 m.

17. Milestone 5, edge case. Run the planner for 15 Mowat and 38 Country Hill. Both are refused for dead ends over 6.00 m. Run it for 14 Centreville. It is refused for a front unit below 45 m². In the `lancaster` fixture climb all three upper storeys and return, then call `clear`. The east block and its trees return with their contact, and no fixture floor remains.

18. Milestone 6, player camera. Start the ordinary game with no fixture or override and go to C, then D. Both blocks are present once, with working fronts and rears. Repeat C at `detail` full and middle, and confirm that all balconies, canopies and windows keep their positions.

19. Milestone 6, wide view and coverage. Run the coverage tool on the committed snapshots. All 70 loaded-map rows and all 21 + 42 = 63 selected Kitchener rows have one decision. Exactly two loaded-map rows are `placed` unless new dated evidence is recorded. The report states 506 dated Kitchener units, 15,470 census homes and the review list. Capture each placed building from Courtyard wide and Rear wide.

20. Milestone 6, distance edge case. At Far 45 render full and middle detail with the same frame, light and weather. At Far 80 render middle and far detail. For each pair the mean colour difference over the building's pixels is at most 2/255, and at most 0.5 per cent of those pixels differ by more than 16/255. The outline moves by no more than one pixel. Move the camera from 40 to 50 m and back in 4 s. No part disappears for a frame.

21. Milestone 6, performance. On the reference Mac use Rear wide and Far 45 with shadows and the normal post-processing. Alternate `hide(true)` and `hide(false)` for 20 pairs. In each state render ten frames and finish with a one-pixel read. The two blocks add at most 1.0 ms at the median and 1.5 ms at the 95th percentile. These limits are chosen and not timed. Record the `hide(true)` baseline first, beside the figures taken before milestone 1. Geometry owned here stays below 36,000 triangles and 12 draws, with 0 MB of private texture. Load and clear both blocks ten times. Geometry, texture and listener counts return to their starting values.

## Out of scope

- `apartment-corridors-and-cores`: final corridor finishes, fire doors, laundry machines and lockers. This item supplies the spaces.
- `apartment-lobbies-and-mailrooms`: intercom, access rules and mailboxes.
- `apartment-unit-types` and `interior-layout-generator`: rooms, kitchens and furniture inside units.
- `balconies-and-balcony-life`: chairs, plants, laundry and people on balconies.
- `surface-parking-lots` and the parking light and snow-pile items: complete lots, vehicles and lamps.
- `waste-bins`, `commercial-building-services` and `building-access-panels`: bins, meters, vents and panels.
- `mid-rise-apartments` and `rental-slab-towers-1970s`: buildings with elevators or at least five storeys.
- `stacked-back-to-back-townhouses`: units with separate outside entrances.
- `community-and-cooperative-housing`: co-op sites, signs, common-room use and membership.
- `housing-registry` and `building-occupancy-registry`: rent, tenants and vacancies.
- `building-destruction-layers`: broken walls, balconies and glass.
- Underground parking, elevators and later accessibility changes, because none was confirmed at Erb Court.
