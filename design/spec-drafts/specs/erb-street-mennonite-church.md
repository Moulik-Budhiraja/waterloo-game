# Erb Street Mennonite Church

## Summary

Replace the plain block at 131 Erb Street West with the real church: a buff-brick nave of 1902 behind a square front tower, a side porch, a two-storey link and a lower east wing. The player can read its sign, climb the front steps, enter during Sunday services and sit in the sanctuary among oak pews, tall paired windows and the wide arch behind the pulpit.

The church already exists in the game as a generic box, `campus.json` block 43250537. It is the wrong shape, its door is on the wrong wing and its hours come from another church. This item owns the building, its front grounds, its public rooms and its service data. The general [places-of-worship spec](places-of-worship.md) leaves this church to this item.

The whole site is inside the walkable world. Its farthest corner is 1,322.4 m from the world centre. The plain circle ends at 1,300 m, but `edgeRadius` in `src/geo.ts` extends to 1,350.8 m in that direction.

## References

All pages were read on 24 December 2026. No photograph listed here is licensed for use as a texture. Use them only as evidence.

**Seen or read directly**

- The [church home page](https://erbstchurch.ca/) gives the address, a 9:35 prelude and 9:45 service on Sunday, a 12:30 Sunday service in Kinyamulenge, and office hours of 9:30 to 14:30 Tuesday to Thursday and 9:30 to 12:30 Friday.
- The [worship page](http://erbstchurch.ca/church-life/worship) describes a nursery, small tables for older children at the back of the sanctuary, hearing and translation headsets, story circle, and coffee downstairs in the Fellowship Hall followed by Christian Education. It also names four-part singing with piano or organ.
- The [rental page](https://erbstchurch.ca/facility-rentals) gives 200 seats in the sanctuary. The hall is below it, about 10 by 20 m, with up to 15 round tables of 8. It lists a kitchen, two meeting rooms, the David Eby boardroom for about 16 and a lounge.
- The church's [history page](https://erbstchurch.ca/about-us/our-history) dates the building to 1902, on land given by Samuel S. and Elizabeth Snider. Work completed in 2002 added a foyer, kitchen, library and classrooms. The sanctuary was refreshed in 2025.
- [Historic Waterloo](https://www.historicwaterloo.ca/buildings/131erbstreetwest) names John Letter as builder, gives additions in 1949 and 1977, and has the exterior photograph used below. That photograph is undated. It shows the solar panels, so it was taken after their approval in March 2012.
- The [Mennonite Archives of Ontario](https://uwaterloo.ca/mennonite-archives-ontario/congregations/erb-street-mennonite-church-waterloo) lists building programs in 1902, 1950 and 1980.
- The church's [activities page](https://erbstchurch.ca/activities) records approval of the solar panels in March 2012.
- The [Mennonite Church Canada article](https://www.mennonitechurch.ca/article/46038-emissions-reduction-grant-erb-st-mennonite-church) of 25 March 2026 gives a congregation of 200, new windows in 2015, LED lights and fresh paint in the recent refresh, and solar income of about $20,000 a year at $0.80 a kWh. It describes an "Act Now" sign at the front reading "Join communities for climate justice."
- Two photographs on the church website show the refreshed sanctuary during a service and the front steps during story circle.
- [OpenStreetMap way 43250537](https://www.openstreetmap.org/way/43250537), version 7, supplies the outline through the project's saved copy. Credit OpenStreetMap contributors.

**Known only from search summaries**

The church's own building page returned 404. Search summaries of it say that the main section was about 35 by 60 feet, the pulpit platform stood on the south wall, washrooms and a kitchen came in 1949 to 1951, and in 1978 to 1980 the church bought the triplex next door and joined it with a link. Treat these as leads until another copy is read.

**Disagreements**

- Dates of 1949, 1950 and 1951 describe one mid-century program. Dates of 1977, 1978 and 1980 describe one later program. Use "about 1950" and "about 1980" and print no exact year in the game.
- 35 feet is 10.67 m, but the mapped nave is 14.45 m wide. Two measurements support the map. The fitted roof ridge lies 8.0 to 8.1 m from the west wall, near the centre of 14.45 ÷ 2 = 7.225 m. In the sanctuary photograph, an exit sign 40 pixels wide, taken as 0.30 m, gives 133 pixels a metre. The front wall is then about 2 × 880 ÷ 133 = 13.2 m wide. The sign size is an assumption, so this second test is weak. Use the map.
- 60 feet is 18.29 m. The camera fit gives 18.7 to 18.8 m for the older brickwork. These agree.
- The sanctuary photograph seems to show side walls 0.3 to 0.5 m taller than the fitted outside eave allows. Milestone 1 must fit that photograph too. Until then, the eave governs, because the inner wall cannot rise through the roof.

**How the exterior was measured**

I fitted a camera to the 678 by 400 pixel exterior photograph from corners of the mapped outline, then read positions and heights from it. One fit used five corners and had a 1.45 pixel average error. Another left out a corner hidden by trees. Values below are chosen from the range between the two fits, with the range shown. They are derived, not surveyed. Milestone 1 repeats the fit as a saved command.

## Player experience

From the north sidewalk the player sees a pale brick church set back behind four street trees. A square tower with a low pyramid roof stands before a steep brown roof covered on its west side by blue solar panels. A blue sign on a stone base gives the name and number. The building is recognisable without reading it.

Four concrete steps with pale metal rails cut through a low stone wall that holds up the front lawn. A walk leads to dark double doors at the foot of the tower. Above them, a tall window's white bars form a cross.

On a Sunday morning the doors open at 9:15. The player passes a small vestibule and enters a bright room with off-white walls and pale grey-green trim. Orange-brown oak pews face a raised platform under a broad plaster arch. Outside service hours the doors are locked and the notice beside them gives the times.

The player can walk the aisles, sit in a pew, pick up a hymn book, climb the platform steps and see daylight through the obscured glass of the side windows. Other doors stay closed because nobody has found evidence of the rooms behind them.

There is no special event for entering. A resident in the room may notice a theft or damage through the game's `perception` service. That service exists, but no crime system does yet, so noticing is all that this item promises.

## Behaviour and numbers

### Local measurements

Use a local frame from the north-west outline corner P1 at (931.41, 902.31). `e` runs east along the front. `s` runs away from Erb Street into the site.

- World x = 931.41 + 0.86648e + 0.49922s
- World z = 902.31 − 0.49922e + 0.86648s
- Facing the church from the street is yaw −2.6189 radians.

Heights are above G, the terrain height at the front west corner. `Ground.raw` gives 2.746 m there from `public/assets/ground.bin`. The block's stored base is 3.1 m, so do not use it. The terrain is a 2 m grid and rises towards the back:

| Point, e and s | Terrain, m | Above G, m |
|---|---|---|
| Sidewalk edge, 5.6 and −11.4 | 1.560 | −1.186 |
| Main door, 7.7 and 0 | 2.798 | 0.052 |
| West drive door, 0 and 19.6 | 3.400 | 0.654 |
| Rear west corner, 0 and 28 | 3.506 | 0.760 |

Recompute G and these four values if the terrain file changes. The stored block height of 8.02 m has no laser record behind it, and house 220492114 has the same value, so it is not evidence.

### Massing

| Part | e, m | s, m | Height, m | Basis |
|---|---|---|---|---|
| Nave | 0 to 14.45 | 4.40 to 23.20 | Eave 4.05, ridge 10.40 | Map; fitted eave 3.80 to 4.20 and ridge 10.60 to 10.95 |
| Front block | 0 to 14.45 | 0 to 4.40 | Sloping roof from 4.45 to 7.60 | Map and fit |
| Flat porch | 0 to 2.10 | 0 to 4.40 | Parapet 3.85 | Fitted 3.65 to 4.00 |
| Tower | 5.80 to 9.60 | 0 to 3.80 | Wall 8.90, peak 10.50 | Fitted wall 8.54 to 9.25, peak 10.08 to 10.84 |
| Rear annex | 0 to 14.45 | 23.20 to 27.94 | Flat roof 4.20 | Map; height chosen to meet the nave eave as photographed |
| Link | 14.45 to 25.15 | 0 to 15.90 | Eave 4.50, ridge 7.35 | Map; fitted 4.20 to 4.83 and 7.15 to 7.53 |
| East wing | 25.15 to 34.80 | −3.54 to 15.90 | Eave 5.60, ridge 8.90 | Map; heights chosen from a view mostly hidden by trees |

The ridge is set below its fitted range so that both slopes have the same angle and meet the measured eaves. The nave slope is atan(6.35 ÷ 7.225) = 41.3°. The two visible rake points give 39° to 41°. The slope length is √(7.225² + 6.35²) = 9.62 m.

Tower depth equals its width by choice, because the photograph shows a square plan but not the back edge. The porch roof is flat. The front block roof falls from the tower towards the porch.

The front is one outline from e = 0 to 25.15. The east wing stands 3.54 m nearer the street. The total footprint is 760.08 m².

### Openings and fittings

| Feature | Position and size | Basis |
|---|---|---|
| Main doors | Centre e 7.70, s 0; 1.80 × 2.284 m pair | Photograph; fitted centre 7.6 to 8.2. Size is the nearest installed lobby stock |
| Tower window | Centre e 7.70; 1.90 m wide, from 3.40 to 6.60 m | Fitted head 6.33 to 6.86 and sill 3.27 to 3.58 |
| Porch door | Centre e 1.05; 1.00 × 2.144 m | Fitted 0.82 to 0.90 m wide; nearest service stock |
| Front windows | Centre e 4.00; one above another, 1.10 m wide | Photograph |
| West window pairs | s 6.25, 10.10 and 13.80 | Fitted, about 3.8 m apart |
| West single windows | s 17.15 and 22.15 | Fitted |
| West drive door | Centre s 19.60; 1.80 × 2.284 m glazed pair | Fitted centre 19.3 to 19.9 |
| Chimney | Centre e 3.60, s 22.00; 0.60 × 0.60 m; top 9.90 m | Fitted top 9.44 to 10.54; plan size chosen |

Each narrow window is 0.55 m wide, with its sill at 1.50 m and arched head at 3.50 m. The fitted glass head is 3.10 to 3.42 m, and the pale arch above it was measured separately. Windows in a pair have centres 1.00 m apart. Inside, each has a round-headed sash in a square pale frame, with obscured glass. Outside, a pale arched panel fills the space above each paired window.

The west roof has a grid of 4 rows of 18 solar panels, less the two that the chimney passes through, so 70 panels. Each is 1.65 by 0.99 m, a common size chosen because no equipment record was found. The grid is 17.82 m long, from s 4.60 to 22.42. It is 6.60 m up the slope, starting 1.50 m above the eave edge, so it fits inside 18.80 by 9.62 m. The chimney spans s 21.70 to 22.30 and 4.39 to 5.19 m up the slope. The second and third rows meet at 1.50 + 2 × 1.65 = 4.80 m, so it cuts one panel in each, both in the last column, s 21.43 to 22.42. Milestone 1 counts the visible grid again and may change the count without changing the array edges.

The link and wing have small dark windows in two rows. Their exact spacing is hidden by branches. Place one pair of upper windows and one pair of lower windows per 3.5 m, chosen from the three visible link bays. Mark every wing opening inferred.

The sanctuary photograph shows two window pairs on the wall left of the pulpit. If the pulpit is at the south end, that is the east nave wall. Place them at s 17.40 and 20.60, both on the part left clear by the link, which ends at s 15.90. The second pair then ends at 20.60 + 0.50 + 0.275 = 21.375, in front of the arch wall at 21.70. The west single window at s 22.15 falls behind that wall, so it is seen only from outside. No exterior photograph of the rear or east walls was found. Use plain matching brick, the outline and no invented doors there. Milestone 1 seeks a dated view first.

### Grounds

- The mapped sidewalk is 11.4 to 12.9 m in front of the building. Keep its line.
- The low stone wall runs from e −3.0 to 34.0 at s −10.5, with a 2.40 m opening centred at e 5.60. The opening is chosen to miss the mapped tree at (e 3.24, s −9.31), which leaves 1.16 m from the trunk centre to the opening edge. The wall has two rough courses and flat capstones. Its top is 0.55 m above the sidewalk side, chosen from the photograph.
- The terrain file rises only 0.13 m across the steps, because its 2 m grid has no retained bank. Raise the lawn behind the wall to the wall top. The raised part is at most 0.45 m deep and meets the present ground 2.4 to 4.0 m behind the wall. It raises the ground at the four trees by 0.25 to 0.34 m, so seat their trunks on the new level.
- Four risers fill the opening from s −11.10 to −10.20, with three 0.30 m treads. They climb from 1.594 to 1.560 + 0.55 = 2.110 m, or 0.129 m each. Rails are 0.90 m high.
- The walk is 1.80 m wide and runs from (e 5.60, s −10.20) to (e 7.70, s −2.70). It is 7.79 m long and rises 0.476 m, a slope of 6.1 percent.
- At the main door, five risers climb from 2.586 m at s −2.70 to the landing at G + 0.55 = 3.296 m, or 0.142 m each. Four treads are 0.30 m deep. The landing is 2.40 by 1.50 m.
- Deliver the lawn, steps and landing as one `Grade` in the list that `src/layout.ts` passes to `terrain.grade`. `stepGrade` in `src/arts-steps.ts` is the pattern. The player and residents then stand on the same ground. Draw the stones as models over it.
- The sign stands at e 0.2, s −8.0 and faces Erb Street. Its blue panel is 1.90 × 0.80 × 0.15 m on a stone base 2.50 m long and 0.46 m high, with a stone pier at its west end. Its exact place and angle are inferred from one oblique view. It reads "Erb Street Mennonite Church" and "131". The smallest line and white mark cannot be read. Leave the line out and draw a simple original mark.
- One 0.60 by 0.45 m "Act Now" lawn sign stands at e 21, s −8.5. The article gives its words but not its exact place.
- Four mapped trees at s −9.2 to −9.6 already match the photograph. Keep them. Do not plant duplicates.
- The present approach from (955.45, 884.38) leads to the wrong door. It is `streets` row 5770 in `campus.json`, type `approach`, 1.982 m wide. It is also baked into `public/assets/things/ground-surfaces/3_3.bin` as `line-5770`, so no runtime hook can remove it. Milestone 3 rewrites that row in place with the new walk, because deleting it would renumber later rows. It then rebuilds the ground page and manifest with `tools/things/ground-surfaces/build.mjs`, and the packs that read approaches in `tools/things/navigation`, `tools/things/junction-control-and-signal-timing` and `tools/things/world-streaming`.

The west drive and rear car park already exist in `campus.json`. Leave their surfaces and parking spaces alone.

### Interior

The two photographs support the sanctuary. They do not support offices, classrooms, the kitchen or the hall.

The clear sanctuary runs from e 0.30 to 14.15 and s 4.70 to 22.90, or 13.85 by 18.20 m. Walls are 0.30 m thick, chosen for brick with an inner finish. The floor is 0.55 m above G. This places the window sills 0.95 m above it, just over the photographed panelling.

The floor is therefore at 3.296 m, but the terrain passes through it. Along the west wall the ground is above the floor from about s 14, by up to 0.15 m at s 23. Milestone 5 lowers the terrain to 3.196 m inside the inner wall faces with a second `Grade`, and leaves the ground outside alone.

- Ten rows of pews stand on each side of a 1.524 m centre aisle. Row spacing is 0.914 m and the block is 9.14 m deep. Those two sizes come from the places-of-worship spec.
- Each pew has 10 places at 0.508 m, so it is 5.08 m long. The room has 10 × 2 × 10 = 200 seats, matching the church's figure.
- Side aisles are (13.85 − 1.524 − 10.16) ÷ 2 = 1.083 m wide.
- From the rear wall, allow 2.40 m for two children's tables and circulation, then 9.14 m of pews and 2.50 m of open carpet.
- Four carpeted steps with oak nosings rise to the platform. Four risers were counted. Each is 0.15 m by choice, for a 0.60 m platform. Three 0.30 m treads use 0.90 m.
- The platform is 3.26 m deep, from s 19.64 to 22.90. The arch wall stands at s 21.70, which leaves 2.06 m in front and a 1.20 m recess behind. Both stay under the nave roof, because the annex roof at 4.20 m is lower than the arch top at 5.20 + 0.55 = 5.75 m above G. The arch is 8.70 m wide, from 2 × 578 pixels ÷ 133 pixels a metre. Its ends rest on small moulded brackets 2.10 m above the floor. The top is outside the photograph, so choose 5.20 m, above the visible 4.6 m. It rises 3.10 m over a half width of 4.35 m, so it is a flattened curve and not a half circle.
- No ceiling was visible. Use a flat centre at 5.80 m above the floor and mark it inferred. It clears the arch. Near the side walls, slope it at the roof angle down to 3.50 m above the floor, or 3.50 + 0.55 = 4.05 m above G at the eave. The slope is 2.30 ÷ 0.8789 = 2.62 m wide on each side.
- Put the oak pulpit on the platform centre line at (e 7.225, s 20.40), chosen. Put the communion table on the carpet before it. The front of the table carries carved letters that begin "IN REMEMBRANCE".
- Put a black grand piano on the left of the steps as seen from the pews. A panelled screen 1.10 m high separates it from the side door.
- A plain wooden cross, about 1.55 m high, hangs between the side door and the arch. A white exit sign with red letters is above the door.
- A projector hangs at the top of the arch. Its screen is 2.80 by 2.10 m and stays off unless a service is active. The service image is a plain original title, not a copy of a church slide.
- Dark grey padded chairs fill four pew gaps and three platform places.
- Each pew back has book racks and small oak cup holders. Give each pair of seats one dark blue hymn book and one dark Bible, or 100 of each. Do not copy their cover artwork.

The vestibule fills the tower base from s 0.30 to 4.40. It is 3.20 m wide and has dark doors outside and plain pale inner doors. Its contents are unseen, so include only a mat, a notice and a light.

The west drive door sits at outside grade. The terrain there is 3.400 m, or 0.10 m above the sanctuary floor, although a 2 m grid cannot settle so small a difference. Inside, that part of the wall is beside the platform steps, so what it opens into is unknown. Keep it closed until that route is documented. Until then, no step-free route for a wheelchair is modelled. State this in the evidence report.

### Hours

| Service | Published start | Assumed end | Outside doors open | Outside doors lock |
|---|---|---|---|---|
| Sunday English service | 9:45, prelude 9:35 | 10:45 | 9:15 | 11:30 |
| Sunday Kinyamulenge service | 12:30 | 13:30 | 12:00 | 14:15 |

No duration was published on the pages read. Use the 60-minute default and the opening rule from places-of-worship: 30 minutes before the start until 45 minutes after the end. The weekly Sunday value is `[[555,690],[720,855]]` and all other days are empty.

Print office hours on the notice only. The office is an unseen room, so they do not open the sanctuary. The church lists a Christmas Eve service without a time on the pages read. Do not invent one.

Doors always open from the inside.

### Materials

| Surface | Material | Colour |
|---|---|---|
| Tower, front, porch | Buff brick with narrow pale joints | `#C2AE84` |
| Older west nave wall | Buff brick with scattered dark units | `#B99F7B`, with 8 percent darker units |
| Roofs | Brown asphalt shingles | `#66483F` |
| Doors and eaves | Dark brown paint and metal | `#35251F` |
| Tower upper corners | White vertical panels | `#E5E5DF` |
| Sanctuary walls | Matte paint | `#E9E6DC` |
| Interior trim and panels | Satin paint | `#B9B7A7` |
| Pews, pulpit, nosings | Varnished oak | `#A3642F` |
| Carpet | Grey fleck | `#96928A` |
| Sign | Painted metal | `#164DA8` |

The colours are chosen by eye from photographs under different light. Compare them under the project's neutral review light before approval. The 8 percent value describes sparse dark brick and is checked by count in the west wall photograph.

### Cost

| View | Triangles, full / middle / low | Draw calls |
|---|---|---|
| Exterior and grounds | 72,000 / 18,000 / 4,500 | 18 / 9 / 4 |
| Interior | 120,000 / 30,000 / 7,500 | 40 / 16 / 6 |

These limits are chosen, not measured. They are below the worship standard of 96,000 and 160,000 because this church has one simple tower and no stained-glass scenes. Before milestone 2, measure the present block and scene from views A and C, so later figures have a baseline.

Use shared materials for brick, shingles, paint, oak, carpet and glass. Item-only artwork is one set of three 1,024 pixel maps in BC7 on desktop and ASTC 4×4 on phones, or 4.194384 MB with all smaller copies. No raw texture may ship. `loadLevel` in `src/things/asset-pipeline/index.ts` cannot read compressed textures today. Only `src/things/material-library/resources.ts` loads BC7, for its own files. Milestone 6 must add a shared compressed loader or use one that has landed by then. Until it does, report the texture figure as not met.

Repeat pews, books, chairs, windows and solar panels as instances. At most two nearby room lights cast shadows, and all others use the shared light limits.

## States and edge cases

- **Loading:** request the room at 74 m and have it ready by 60 m, as set by the interior standard. Today `src/interiors.ts` starts most rooms at 42 m, or 32 m on phones. Only its `glazed` list uses 74 m, or 60 m on phones, and milestone 5 adds this church to it. On phones, request it at 60 m and have it ready by 48 m, chosen. The outside doors stay shut until every wall, floor, seat and collision shape is ready.
- **Failed exterior load:** keep the plain block and its collision. Retry after 10 seconds. Never show both buildings or a gap. From milestone 3 the walk and steps are part of the ground, so they stay as built and lead to a blank part of the plain block.
- **Startup:** an error thrown in `setup`, or a missing ID in `requires`, stops every feature and the map. Load models and rooms after `setup` returns, catch each failure there and use the two fallbacks here.
- **Failed room load:** keep the finished exterior and locked doors. A late result from an old request adds nothing.
- **Closed:** the outside handle refuses and the notice gives the next service. A person already inside can leave. Nobody is moved outside at closing time.
- **Fast clock change:** recalculate access from the new time. Do not replay missed door sounds.
- **Player inside during unload:** keep the room and its floor loaded while any player, resident or moving item is inside.
- **Page reload:** `damage-model` restores broken windows and `inventory-and-ownership` restores taken books, once this item registers the same IDs again. No service saves a moved chair, so this item saves chair positions in its own `save` record. The game does not restore the player's position after a reload, and this item does not add that. Save only changes, using stable part IDs.
- **Standing contact:** brick, closed doors, unbroken glass, pews and the platform sides stop the player. The movement body has a radius of 0.30 m, and `blocked` tests 0.29 m by default. Steps carry it up. The player never slides through a pew to reach a seat.
- **Two bodies:** if the player and a resident meet in an aisle, both keep separate bodies and use normal navigation to pass. In a run or fall, the shared physics applies impulses to both. The church item adds no pushing rule.
- **Vehicle impact:** the stone wall and brick building stay fixed. The vehicle stops or rebounds. In `src/driving.ts` a blocked car above 2 m/s reverses at 18 percent of its speed. The physics car controller takes over when it is active. The blue sign, rails and lawn sign are separate damage parts.
- **Broken glass:** only the hit pane opens. Its remaining frame and sill still block the body. Light and sound use the new opening.
- **Fire or structural damage:** use the shared damage state. If the main doors are blocked by damage, close the public route.
- **Snow and rain:** roofs, steps, sign and walk use the surface weather layer. No rain or snow appears in the sanctuary while its shell is intact.
- **Power failure:** electric lights and projector stop. Window light and exit remain usable. The game has no power system today, so milestone 6 adds a `power(on)` test switch for this item only. A later power system may call the same function.
- **Missing evidence:** a door to an unseen room stays closed. It does not lead to a generic church hall.

## Interfaces

Put runtime code in `src/things/erb-street-mennonite-church/`, evidence and commands in `tools/things/erb-street-mennonite-church/`, and generated files in `public/assets/things/erb-street-mennonite-church/`. Keep the interior plan at `tools/things/erb-street-mennonite-church/interior/plan.json`.

`thing.ts` uses the normal setup and cleanup contract. Require only installed items. At the time of reading, `landmark-interior-standard`, `places-of-worship`, `building-shell-generator` and `roof-kit` have no runtime item. Naming any of them in `requires` stops all features and the map. Milestones 1 to 4 work without them. Milestone 5 starts after `landmark-interior-standard` is installed.

### Block replacement

Block 43250537 is drawn through the `live` map of `Architecture` in `src/buildings.ts` and `citySkin` in `src/city-skin.ts`. It is not in `CitySkyline`, which skips blocks under 12 m. `shells()` in `src/physics.ts` adds its outline walls, which reach 8.02 + 1.7 = 9.72 m above the block's base. `physics-and-ragdoll/world.ts` reads those grids for rigid bodies.

No present function hides one block from all of these. `replaceWorld(id)` in `physics-and-ragdoll/service.ts` masks one rigid body only. Use the replacement hook from places-of-worship if it has landed. Otherwise deliver `replaceBlock(id, readyModel)` as a small shared hook. It must:

1. Wait for the new drawing and collision.
2. Change drawing, player walls and rigid collision in one frame.
3. Return one release function that restores all three.
4. Reject a second active owner for the same block, and an ID that is not in the plan.
5. Work inside `Architecture.update`, which rebuilds blocks when they pass between near and far detail at 114 and 137 m and when they load again. A model removed only once would come back.
6. Last through a world-streaming page load, which adds the page's walls again in `world-streaming/local.ts`.
7. Apply to every `Architecture`, because the capture harness's second region builds its own.
8. Give the new shell to the camera, because `viewCast` in `src/buildings.ts` reads the same `live` map.

Do not delete the `campus.json` row. `citySkin` draws the generated door through `src/city-entries.ts`, so hiding the block's model also removes that door. `src/city-homes.ts` serves only house styles and does not touch this `civic` block. The old path is baked ground, handled under Grounds. The register, map and address search also use the stable block ID.

### Making the room enterable

Nobody can enter this block today. `scan()` in `src/interiors.ts` enters a room only when its block has `visit`, which this one lacks, and `src/layout.ts` clears `visit` when a layout has no doors. `buildInterior` has no branch for it and would build a generic academic room. Milestone 5 delivers a layout with one door at the real main entrance, `visit`, the 74 m reach and the prepared branch from the interior standard. It also supplies the room's light map in `gfx.lights.maps`, under block ID and level. Without that map, `perception` reads indoor light as 0 and nobody can see anything in the room.

### Other owners

- **landmark-register:** correct the row in its offline files, then rebuild. The current row has no mapped entrance and uses a rear corner at (945.44, 926.47). Set the main entrance to longitude −80.5304073, latitude 43.4619137, or (938.08, 898.47). In `tools/things/landmark-register/city.mjs`, `policy()` gives all worship places Sunday 9:00 to 11:00. Add a sourced-hours field that wins over this default. Do not put it in the OpenStreetMap tags, because that map did not supply it. Make this change once with places-of-worship. The photograph gives the entrance no OpenStreetMap node, and `index.ts` rejects such an entrance unless it is marked `inferred`. `expand()` does not pass that mark on for listed entrances, so change it to do so. Rebuild the source, inputs and published files together with `import.mjs`, because `city.test.mjs` compares them all. `status(id, service, t)` returns only open or closed.
- **Zones:** the row makes the entire ground floor both public and staff. Replace this with `sanctuary` and `vestibule` as public zones and `closed` for the rest. Put the zone holding the main portal first, because `basic()` uses the first public zone. Give all three their own outlines. A `closed` zone marked `wholeFloor` would overlap the public ones. Milestone 1 takes the outlines from the measurements above, and milestone 5 replaces them with the compiled plan's. Register level 0 is game level 1.
- **asset-pipeline:** use its normal recipe, node names and levels. It has no compressed loader yet, as Cost explains. A review with no approved reference must still return code 2. Calibration mode accepts only the two court benches, so use the `check` command for technical checks and report visual approval as pending.
- **material-library:** bind brick, shingles, metal, painted wood, oak, glass and fabric through `bind`. Register the speckled brick with `registerFinish`. An override cannot carry a pattern, so its dark bricks are part of this item's artwork.
- **level-of-detail:** register each exterior and interior part and each window and door opening. A lower level must pass the matching-view check before use.
- **exterior-door-family:** use lobby stock for the main and drive doors and service stock for the porch. It rejects other sizes. Its `authorize(actor, side)` callback refuses the closed outside and always permits the inside. Lobby stock is always a frame with a glass pane, because `insert` works only on house entry doors. None of the five `paints` in `fit.ts` is the photographed dark brown. Milestone 4 therefore adds one opaque lobby insert and one `#35251F` finish to that item, not a new door mechanism.
- **sign-face-generator:** its owner list has no fixed church-name sign. Draw the fixed face in this item. The separate `church-and-school-letter-boards` item covers changing boards and does not own this sign.
- **interaction-arbitration:** E opens, sits, reads or picks up. A left click still uses the held item or fists.
- **Seats, books and chairs:** no shared service offers a public pew seat, a book to pick up or a chair to move. Milestone 5 adds these as this item's own `interaction-arbitration` provider, or uses the pew provider from places-of-worship if it has landed.
- **perception:** a `take` in the inventory records a theft but tells nobody. After it, this item calls `emit` once with the actor, the action and the book's position. Only residents in the room can notice it. Gossip does not carry it.
- **Damage, inventory, lights and saves:** use `damage-model`, `inventory-and-ownership`, `night-light-rendering` and `save-state` through stable IDs. Register them again after every load. The brass-coloured porch lamp is the only photographed outside light.

### Hook for congregations

`worship-and-congregations` is the only wishlist item that names this one. Expose read-only functions. Milestone 1 delivers `services`, and milestone 6 the rest:

- `services(from, to)` returns the two dated Sunday services, language, access times and source. For 24 December it returns one service with the time marked unknown, which the register cannot express.
- `seats()` returns 200 stable places with position and facing.
- `stations()` returns the pulpit, piano, eight story-circle floor places and three platform chairs.
- `routes()` returns the main door, aisles and sidewalk.
- `gatherings()` returns ten standing places beside the walk, at least 0.90 m apart and clear of the door.

Attendance, singing, reactions and conversation belong to that later item. Its worshippers must be city residents with a numeric ID, because the player can talk only to people in `crowd.selected`. Until it exists, an open service has a lit room but no pretend congregation. When it exists, people may leave through the closed basement-stair door for coffee. They leave the visible scene there, and the player is told only that the hall is closed.

### Test controls

Milestone 1 adds `node tools/things/erb-street-mennonite-church/church.mjs evidence|check|build`. With `?qa`, provide `walk.erbChurch`, added to the fixed `walk` object in `src/main.ts`. Milestone 1 gives it `state()` and `services(from,to)`. Milestone 2 adds `load()`, `release()`, `failNext(stage)`, `holdNext(stage)` and `parts()`. Stages are `exterior`, `collision` and, from milestone 5, `room`. Milestone 5 adds `seatWitness(residentId, seat)`, and milestone 6 adds `power(on)`.

Register one capture adapter with the ID `erb-street-mennonite-church`, because `registerCapture` refuses an ID with a slash. Cases wait for `erb-street-mennonite-church/exterior` or `erb-street-mennonite-church/room`. The harness always places the player on outdoor terrain first, then applies `level`, then runs the adapter's `prepare`. For room cases, omit `level`. The fixture `{"room":true}` makes `prepare` load the room, call `rooms.enter` and place the player on its floor at the same x and z.

## Coverage

This item covers one building, three modelled exterior doors, the front grounds, one vestibule, one sanctuary and two weekly services.

| Area | Result |
|---|---|
| Nave, tower, porch, link, wing and rear annex | Whole exterior |
| Main doors, vestibule, sanctuary | Open during services |
| Porch and west drive doors | Modelled, closed |
| Fellowship Hall, kitchen, foyer, library, classrooms, offices, lounge | Named in evidence, closed |
| Existing drive, parking and street trees | Reused |
| Erb Street Mennonite Cemetery | Separate wishlist item at another site |

A future dated plan or room photograph can open another zone through a new plan revision. It must not change the IDs of existing pews, windows or doors.

## Art direction

This is a practical building changed over more than a century. Keep the differences. The front brick is smooth and even. The older side wall is speckled. The link looks like a later addition, and the wing still looks partly domestic. Do not blend them into one clean historic church.

The first landmarks in silhouette are the low square tower, the long roof and the dark chimney. Do not add a steeple, bell, stained-glass scene or large exterior cross. The cross formed by the tower window bars is real and should stay subtle.

The sanctuary is light and plain. Warm oak provides most of the colour. Window glass is bright but not clear. Wood pew ends are thick, rounded and carved with one small shape. Nosings, racks, brackets and frames need visible thickness.

Wear belongs where hands and feet touch: door pulls, step edges, pew tops and centre carpet. The 2025 paint is clean. Use clean material on new sanctuary paint, used material on pews and exterior brick, and worn material only at contact edges.

Compare exterior brick and roof with the approved entries in `art-reference-set`, and pew oak with its approved interior wood entry. If an entry is absent, the visual review stays pending.

The church is a present-day congregation, not a period display. Do not dress people as Old Order Mennonites by default. The two service languages and all ages belong here.

## Milestones

```json
[
  {
    "title": "Confirm the church evidence and correct its public record",
    "goal": "Save the outline, photograph fit, source conflicts and closed-room list, correct the entrance, zones and Sunday hours, and show a plain measured model in the capture stage."
  },
  {
    "title": "Replace the plain block with the finished exterior",
    "goal": "Build the tower, nave, porch, link, wing, roofs, windows, chimney and solar panels, then swap drawing and collision together with safe rollback."
  },
  {
    "title": "Finish the front grounds, sign and lights",
    "goal": "Fit the stone wall, steps, rails, walk, name sign and lawn sign to the graded terrain, replace the wrong approach in the map data and rebuild the packs that use it, and add the lamp and weather response."
  },
  {
    "title": "Install the church doors and service notice",
    "goal": "Bind the three measured doors, add the opaque insert and dark finish they need, connect the posted Sunday times and exits, and keep every entrance safely closed until its room is ready."
  },
  {
    "title": "Open the vestibule and sanctuary",
    "goal": "Compile the evidence-backed plan, make the block enterable with its own light map, and deliver 200 pew seats, platform, arch, piano, books, lighting, collision and reliable loading through the landmark interior standard."
  },
  {
    "title": "Verify detail, cost and congregation hooks",
    "goal": "Prove matching reduced detail, stay within the triangle, draw and texture limits, preserve changes after reload, and publish the services, seats and routes for congregations."
  }
]
```

## Acceptance checks

I worked these checks out from the code, map data and photographs. None has been run.

**Common setup.** Use the capture harness in Chrome at 1,280 by 720, pixel ratio 1, sky `Clear` and seed 131. Wait for `game`, `fonts`, `terrain`, `pose` and the relevant church adapter. Unless stated otherwise, `when` is Wednesday `2026-04-22T15:30:00-04:00`. This spring date is chosen because the exterior photograph has bare trees and green grass. Fixed cameras use a 56° vertical field.

The harness replaces `performance.now`, so measure time and frame rate in ordinary `?qa` play.

| View | Player or camera x, z | Yaw | Use |
|---|---|---|---|
| A, player | 934.59, 892.40 | −2.6189 | On the front lawn, 7 m from the main doors and clear of the raised part |
| B, player | 905.79, 881.87 | −2.0873 | Across Erb Street, close to the photograph's angle |
| C, wide fixed camera | 890.38, 875.17, at G + 18 | −2.0672, pitch 0.2256 | Whole church, 61.06 m from its target |
| D, player | 966.01, 934.31 | 0.7582 | Rear car park, 1.9 m east of the marked bays and 25.71 m from its target |
| E, player | 942.17, 906.50 | −2.6189 | Centre aisle, 4.30 m from the rear wall, facing the platform |
| F, player | 949.37, 915.05 | 0.5227 | Platform, beside the pulpit, facing the pews |

Player views use pitch 0.18. View C's pitch is atan(14 ÷ 61.06), looking from 18 m to 4 m. The room camera follows up to 3.35 m behind the player, so E leaves space for it and F's camera shortens at the recess wall. All six places are inside `insideWorld`. View D has the largest radius, 1,343.9 m, with the edge at 1,349.0 m. Views E and F need the milestone 5 room fixture. Before that, the same points stand on open terrain inside the plain block.

1. Milestone 1 runs `church.mjs evidence` twice. Require identical output, a 760.08 m² outline and all source disagreements. Require the nave width test 14.45 − 0.60 = 13.85 m. The report must list the 10.67 m search-summary width as rejected and explain why. It must also show the fitted sanctuary wall height beside the 4.05 m eave. Every opening must be marked observed, derived or inferred.
2. Milestone 1 reads the rebuilt register. The main entrance must be within 0.25 m of (938.08, 898.47). It is 28.95 m from the old rear-corner point and 22.36 m from the block's old `front`. Require no public zone over the wing or basement.
3. Milestone 1 queries `status` on Sunday 4 October 2026. Expect closed at 09:14, open at 09:15 and 11:29, closed at 11:30 and 11:59, open at 12:00 and 14:14, and closed at 14:15. Here 555 = 9 × 60 + 15 and 855 = 14 × 60 + 15. On Tuesday 6 October at 10:00 the notice shows office hours but the sanctuary is closed. The notice data comes from `church.mjs evidence`, because the notice itself arrives in milestone 4. On 24 December, `walk.erbChurch.services` marks the time as unknown, while `status` stays closed. `status` takes an instant, so this check does not move the game clock.
4. Milestone 1 shows the measured plain model in views A, B and C. As the edge case, remove the hidden P3 corner from the photo fit. Require the program to report both fits and keep each selected value's error visible. It must not claim survey accuracy.
5. Milestone 2 captures A, B, C and D. Beside the Historic Waterloo photograph, B must show the tower left of the long roof, the lower porch at its right, three pairs of narrow windows, the drive door, dark chimney and west solar array. Require no steeple and no wall gap where the nave, link and wing meet. Mark D's unphotographed walls as inferred in the report.
6. Milestone 2 counts 4 × 18 − 2 = 70 panels, or the count recorded by milestone 1. Require every panel inside the 18.80 by 9.62 m west slope and none touching the chimney. From C, no panel may float more than 0.15 m above the shingles.
7. Milestone 2 holds the exterior load, then fails collision once. In A and C the old block must remain complete. After the retry, drawing, player walls and rigid collision change in one frame. Then move from 100 m to 150 m and back, so the block passes 114 and 137 m, and past 485 m and back, so it unloads. The old block must not return. Release the item and require all old parts to return. A second owner for block 43250537 must be refused.
8. Milestone 2 walks into the nave, tower, link and wing from A and D with the normal player body. Require solid contact. `parts()` must list no wall owned by the old layout, whose walls reached 9.72 m above its base. Drive a car from the west drive into the west wall at about 5 m/s, in ordinary `?qa` play. No control sets a car's speed today, so use the pedals and record the speed. The wall stays fixed and the car stops or rebounds. If the simple controller handles it, the rebound is 5 × 0.18 = 0.90 m/s.
9. Milestone 3 captures A, B and C in clear weather and repeats C with sky `Snow` and the settled depth reported by `environment-state` above zero. The sign must read "Erb Street Mennonite Church" and "131" from B. The wall opening, steps, walk and main door must form one path. No wall or tread may float or sink more than 0.02 m from the graded terrain. The tree at (e 3.24, s −9.31) must stand clear of the steps and walk.
10. Milestone 3 walks from the sidewalk to the closed door and back, then sends one resident along the same route. It climbs four risers of 0.129 m and five of 0.142 m. Recalculate them if the terrain changes, and keep every riser from 0.125 to 0.180 m, below the player's 0.20 m step limit. If a slope needs fewer than three steps, lengthen the walk instead of making a high riser. The old path from (955.45, 884.38) must be absent from the drawn ground, the ground page and the navigation pack, and every later `streets` row must keep its number. Hit the sign with a car and require only the sign parts and car to change.
11. Milestone 4 captures all three doors from A, C and D, using a close player view at (937.06, 922.14), yaw −1.0481, for the west drive door. Widths must be 1.80, 1.00 and 1.80 m. Compare the dark finish with the photograph. The next-service notice must match check 3.
12. Milestone 4 tests the main outside handle in cases with `when` at 09:14:00 and 11:30:00 on 4 October, because the harness accepts whole minutes only. Both attempts are refused. With no room installed, it also refuses at 09:15:00 and says the church interior is unavailable. The door's `authorize` must return true for the inside at all three times. Milestone 5 repeats this with a player who walks out from the vestibule, since no inside exists before then. Reload during a door movement and require one door set, not two.
13. Milestone 5 uses `when` `2026-10-04T10:00:00-04:00` and captures E, F and an overhead fixed view 14 m above the sanctuary floor with the ceiling and roof hidden by the fixture. At 14 m the view covers 2 × 14 × tan 28° = 14.89 m by 26.47 m, enough for 13.85 by 18.20 m. No terrain may show through the floor. Compare E with the service photograph. Require the broad arch, platform, oak pulpit, piano, screen, plain cross and two pale window pairs on the left. The report must identify the inferred ceiling.
14. Milestone 5 counts 10 rows × 2 sides × 10 places = 200 seats and requires no overlap. Clear side aisles must be 1.083 m and the centre aisle 1.524 m, both above the 0.601 m movement minimum. The depth sum is 2.40 + 9.14 + 2.50 + 0.90 + 3.26 = 18.20 m. Walk both aisles, sit at each block corner, climb the four platform steps and leave.
15. Milestone 5 starts outside 74 m, at (900.71, 834.60). That point has house 243696969 between it and the church, so use it for distance, not for a visual comparison. Run it in ordinary `?qa` play. Require one room request at 74 m and a complete room by 60 m at normal running speed. Today's loader would start at 42 m, so this needs milestone 5's reach change and stepped loading. Hold loading, fail it once and then finish it. The door stays shut until one full room exists. An older result adds zero parts.
16. Milestone 5 breaks one window, takes one hymn book and moves one chair. Require only those three IDs to change. Reload the page after closing time and enter again with the room fixture. The three changes remain, and the main door opens from inside. The game does not restore the player's position after a reload, so do not require it. Then use `seatWitness` to put one city resident in a pew 3 m from a second book, facing it, during the 10:00 service. Take that book. Require the unit to list a theft, one `perception` event from this item and one notice for that resident. Repeat with the light map removed and require no sighting. No gossip or police response is expected.
17. Milestone 6 compares full and reduced detail at A, B, C and D, then at 30 m, 74 m and 160 m along clear views. Repeat E and F for interior levels. Hold light, weather, camera and exposure fixed. Require identical visible coverage and a difference of at most 1 out of 255 in every colour channel. If a level fails, keep the higher level.
18. Milestone 6 measures a frozen view from E with the exterior loaded. Item work must be at most 72,000 + 120,000 = 192,000 triangles and 18 + 40 = 58 draws. Item textures must be at most 4.194384 MB in BC7 or ASTC 4×4. The complete scene must remain under 5,000,000 triangles and 1,500 draws on a laptop, and 4,000,000 and 1,200 on a phone, the hard limits in `tools/things/performance-budget/ledger.mjs`. Compare with the baseline taken before milestone 2. The texture figure needs the compressed loader. Preparing the room may use at most 4 ms in any frame, a chosen limit that has not been timed. Measure it in ordinary `?qa` play.
19. Milestone 6 captures C at `2026-10-04T20:30:00-04:00` with lights on and off. Only the lamp, visible windows and lit surfaces may change. A closed church has no fully lit sanctuary by default. In a second case at 10:00 that day, `power(false)` must turn off the lamp, room lights and projector together, and `power(true)` must restore the state that the hour calls for.
20. Milestone 6 calls the congregation hooks. Require two services for that Sunday, 200 different seats, valid routes and ten clear gathering places. Restart the features with `walk.things.restart` and then release the item. Its interaction, light, damage and capture registrations must each exist once after the restart and be gone after release. With `worship-and-congregations` absent, the church still works and creates no substitute crowd.

Record one continuous video from B to E during the open service in milestone 6. Review it for a gap at the door, sudden changes and incorrect contact with steps. This file does not claim that such footage exists.

## Out of scope

- The Erb Street Mennonite Cemetery and its community garden, which are on another site.
- Attendance, preaching, singing, coffee and Christian Education. The congregation and event items own them.
- Rooms with no plan or photograph, including the Fellowship Hall and 2002 foyer.
- Exact copies of hymn covers, worship slides, the church mark or website photographs.
- The building's appearance before 2012.
- A new general church kit, door system, crowd system or damage system.
- Changes to Erb Street, the drive, the car park or neighbouring houses.
