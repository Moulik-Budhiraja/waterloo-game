# Public swimming pools

## Summary

The painted, solid pool pads in the PAC and in the Swimplex at the Waterloo Memorial Recreation Complex (WMRC) become real recessed basins with walls, sloping floors, lane marks and a water surface that the swimming and diving mechanics can read. Both halls gain correct lane ropes, flags, blocks, boards, lifeguard chairs, depth markings, rescue gear and change room fittings, while their surveyed layout, signs and colours stay. The air is warm and humid, cold outside glass fogs, the deck near the water is wet, and sounds carry a long echo. The five Kitchener indoor pools (Breithaupt Centre, Cameron Heights, Cowan Recreation Centre, Forest Heights and the Lyle Hallman pool) are built as complete halls from the same kit and are placed as soon as the map reaches their buildings. Each pool publishes its basins, exits, boards, lanes, chairs and air, so that other items need no special case for any building.

## References

All web pages were read on 24 December 2026 unless a line says otherwise. No video was timed.

**Places**

- [CW Swimming facilities page](https://www.cwswimming.ca/page/about/facilities), updated 2 November 2026: the PAC pool has six lanes, is 25 yards long and was built in 1968.
- [University of Waterloo facility record for the PAC pool](https://warrior.uwaterloo.ca/Facility/GetFacility?facilityId=5d72208a-069d-4931-aaa6-9527346efc6f), undated: 11,520 square feet (1,070 m²) and the building hours used below.
- [KW Swim page for the PAC](https://kwswim.ca/pools/uw-pac/), undated, known only from its search summary: 1.6 m deep throughout and a separate diving well.
- [Waterloo Athletics closure notice](https://athletics.uwaterloo.ca/sports/2026/11/16/pac-pool-closed-due-to-mechanical-issues.aspx), 16 November 2026, cited by `design/specs/movement-test-courses.md` and not read directly: mechanical closures happen.
- [City of Waterloo page for the WMRC](https://www.waterloo.ca/recreation-and-sports/find-a-community-or-rec-centre/waterloo-memorial-recreation-complex-wmrc/), undated: swirl pool at 32 to 33 °C, change rooms and hours.
- [Places2Swim listing for the Swimplex](https://www.places2swim.com/locations/swimplex-in-waterloo-ontario-canada/813a979d-a636-4ff3-b769-170574e58115), updated 31 October 2026: a 30 m by 22 m tank, eight lanes, a bulkhead at 20 m, an unstriped 10 m by 22 m shallow section, 27 to 28 °C water, three 1 m boards, two 3 m boards and one 5 m platform.
- [KW Diving Club](https://kwdivingclub.org/372-2/), undated: agrees with the Swimplex board count.
- [City of Waterloo pool and splash pad list](https://www.waterloo.ca/parks-and-trails/explore-our-parks/find-a-splash-pad-or-pool/), undated: the WMRC is the only indoor pool the city runs and closes each September. Moses Springer is outdoor.
- [City of Kitchener pools page](https://www.kitchener.ca/pools-and-swimming/pools/), undated: sizes and features of the five Kitchener pools.
- [Places2Swim listing for Breithaupt](https://www.places2swim.com/locations/breithaupt-centre-pool-in-kitchener-ontario-canada/dc09935d-964d-4617-9f76-952b1c045c86), undated, with search summaries of its sister listings: Kitchener lane counts and water temperatures.
- [Cowan indoor amenities](https://www.kitchener.ca/parks-and-trails/parks/rbj-schlegel-park/indoor-amenities/), undated: pool sizes, lanes, stainless steel and viewing areas.
- [Cowan project page](https://www.kitchener.ca/strategic-plans-and-projects/projects/cowan-recreation-centre-at-rbj-schlegel-park/), April and August 2026: deck tile, glass railings and a 95 m² mosaic by Jackie Traverse.
- [Cowan opening notice](https://www.kitchener.ca/news/posts/cowan-recreation-centre-at-rbj-schlegel-park-opens-november-14-expanding-sport-recreation-and-active-living-access-for-a-community-in-motion/), November 2026: ramp access to both pools, guiding floor textures and accessible viewing.

**Rules and dimensions**

- [Ontario Regulation 565, Public Pools](https://www.simcoemuskokahealth.org/docs/default-source/jfy-businesses/Public_Pool_Regulation.pdf?sfvrsn=0), health unit copy, undated: guard chairs, depth figures, notices, rescue gear, guard numbers and locked high platforms.
- [Swimming Canada Facility Rules](https://www.swimming.ca/wp-content/uploads/2024/10/Swimming-Canada-FACILITY-RULES-1sep2024.pdf), 1 September 2024: ropes, floats, lane marks, flags, blocks and bulkheads.
- [World Aquatics diving pool certification](https://resources.fina.org/fina/document/2025/11/04/7ee77cae-64bc-48b6-83d8-63b38cf87e5b/WA-Pool-Certification-Diving.pdf), 4 November 2025: water depth, overhang and clear space for each board height.
- [ASHRAE Applications Handbook, chapter 6](https://handbook.ashrae.org/Handbooks/A23/IP/A23_Ch06/A23_Ch06_ip.aspx), 2023: 50 to 60% relative humidity, and air 1.1 to 2.2 °C above the water up to 30 °C.
- [Aquatics International on natatorium noise](https://www.aquaticsintl.com/facilities/maintenance/reduce-natatorium-noise_o) and [Acoustical Solutions on indoor pools](https://acousticalsolutions.com/soundproofing-an-indoor-pool), undated: untreated halls ring for 3 to 5 s or longer, and treated halls aim for 1.5 to 2 s.

**In the project**

- `src/aquatics.ts` and `src/city-wmrc-pool.ts` hold the surveyed layouts. `water-bodies-system` and `surface-swimming` have no spec yet, so their wishlist entries were used.

## Player experience

**Arriving.** The player walks down the hall at the PAC and pushes through the pool doors, which this item adds to an opening that has no door today. Voices and footsteps blur into a long ring. Light comes off the moving water onto the beams above. The water lies 0.15 m below the deck, and the black lane lines on the floor bend as the surface moves.

**At the edge.** The deck is small square tile, dark and shiny where it is wet beside the pool. Depth figures are set into the edge. Walking off the edge drops the player into the water. In the shallow section of the Swimplex the player wades. In the main tank the floor falls away toward the boards.

**In the water.** Lane ropes bob, and give a little when a swimmer pushes through them. Any low pool edge, ladder or set of steps leads back out.

**Around the hall.** Lifeguard chairs overlook the water, blocks carry lane numbers, flags hang across the lanes, and rescue gear hangs on the wall. The player can climb to a diving board, walk out along it and look down into deep water. The 5 m tower has a closed gate unless diving is on. The gallery overlooks the full tank through its rail.

**On a cold day.** Outside windows are fogged from inside, thickest at the bottom. Glass facing a heated corridor stays clear.

**When closed.** The doors do not open from outside, the lights are dim, the water is almost flat and a small notice hangs on the door.

A good version reads as a deep volume of water in a loud, warm room. A bad version is a blue sheet with a pattern on it, a pool the player bounces off, ropes that hover above the surface, or fog that hides the far wall. No floating label or marker is added.

## Behaviour and numbers

### Coordinates and datums

`(u,v)` are room coordinates in metres, as used by `Room`. World positions are metres east and south. The PAC room uses origin (-329.126, -266.221) and yaw 1.2796. The WMRC room uses the origin `local(780.371,685.457,.53294,-79.67,-136.9)` and yaw 0.53294.

|Hall|Drawn deck height|Water below deck|Water surface, world Y|
|---|---:|---:|---:|
|PAC|1.485 + 0.023 = 1.508 m|0.150 m, chosen because the present coping and gutter suit an older pool with a recessed gutter|1.358 m|
|WMRC main and shallow|-3.297 + 0.012 = -3.285 m|0.030 m, chosen because the present slatted gutter lies flush with the deck|-3.315 m|
|WMRC swirl pool|raised rim|surface 0.513 m above the room floor, as drawn today|-2.784 m|
|Breithaupt, Cameron Heights, Forest Heights, Hallman|local 0|0.150 m, chosen to match the PAC's age group|local -0.150 m|
|Cowan|local 0|0.020 m, chosen for a new deck-level pool|local -0.020 m|

The room floor `r.y` is 1.485 m at the PAC and -3.322 + 0.025 = -3.297 m at the WMRC. The physical surface is flat. Drawn waves never change the height that physics reads, and the ±0.032 m bob in `Player.swimSurface` stays at Silver Lake only.

### Basins in the two existing halls

No owner publishes depths for the WMRC, the PAC well or any Kitchener pool. An "inferred" depth is the smallest that satisfies the cited rule, and is stored with `basis:'inferred'`.

**PAC lap tank.** It spans u 27.686 to 50.546 and v -7.801 to 4.739, which is 22.86 m by 12.54 m, or 286.7 m². The depth is 1.60 m everywhere (KW Swim). Its floor is at world Y -0.242. It has six lanes with a 2.09 m pitch.

**PAC diving well.** It spans u 39.110 to 50.887 and v -15.768 to -8.898, which is 11.777 m by 6.87 m, or 80.9 m². The depth is 3.50 m everywhere, inferred from the 3.50 m needed under a 1 m board. Its floor is at world Y -2.142. The deck between the tanks is 1.097 m wide and stays walkable.

**WMRC main tank.** It spans u 58.726 to 78.928 and v 41.578 to 62.902, or 430.8 m². The depth depends on u only:

- From u 58.726 to 66.800 the depth is 3.80 m, inferred from the need under the 3 m boards and the 5 m platform. The platform tip is at u 60.68, and 6.00 m ahead of it, at u 66.68, 3.60 m is required.
- From u 66.800 to 76.000 the depth is `3.80 - 2.30 * (u - 66.800) / 9.200`, which falls to 1.50 m. The slope is 1 in 4, chosen because it is gentle enough to stand on.
- From u 76.000 to 78.928 the depth is 1.50 m, chosen to exceed the 1.35 m needed for block starts.

**WMRC bulkhead.** It fills u 78.928 to 79.630 across the full width. It rises 0.30 m above the water and reaches the floor. It is solid and walkable, and carries a 0.70 m wide grating.

**WMRC shallow section.** It spans u 79.630 to 90.166 over the same v range, or 224.7 m². The depth is `1.20 - 0.30 * (u - 79.630) / 10.536`, from 1.20 m to 0.90 m, chosen so that an adult can stand everywhere in it.

**WMRC leisure basins.** The mushroom pool keeps its present outline and is recessed to 0.45 m deep with its surface 0.03 m below the deck, chosen for small children. The slide splash basin keeps its outline, its open westward lip at u 92.012 and the present dismount at (93.280, 35.995). The slide ends at room floor height, so a level shelf at that height fills the basin from v 35.237 to 37.000, under the dismount and its route west. It is 0.018 m above the water, so it stays drained. From v 37.000 to 40.600 a ramp falls 0.918 m, about 1 in 3.9, to a bed 0.90 m under the surface. The swirl pool keeps its raised rim and has its floor at -0.400 m, so it is 0.913 m deep, with a seat 0.45 m below the surface and 0.40 m wide along its straight side.

### Kitchener halls

Lengths and lane counts come from the city and listing pages. A value in brackets is inferred, and the reason follows the table.

|Site id|Main basin, length x width|Lanes|Second basin|Boards|Water, main / second|Features|
|---|---|---|---|---|---|---|
|`breithaupt`|22.86 x 10.97 m|5 at 2.194 m|exercise pool (10.0 x 6.0 m, 1.20 m deep)|one 1 m|28.5 / (33.0) °C|small slide|
|`cameron-heights`|25.00 x 10.80 m|6 at 1.80 m|none|one 1 m|28.0 °C|school crest wall left plain|
|`cowan`|25.00 x 21.00 m|8 at 2.50 m, 0.50 m margin each side|leisure pool 25.00 x 14.00 m|none|(27.5) / (30.0) °C|16 blocks, 20 m inflatable course, ramps in both pools|
|`forest-heights`|25.00 x (12.60) m|6 at (2.10) m|warm pool (12.0 x 7.0 m, 1.10 m deep)|one 1 m|29.0 / (33.0) °C|sauna door, family change room|
|`lyle-hallman`|25.00 x (12.50) m|3 at (2.10) m along one long side|swirl pool (5.0 m across, 0.90 m deep)|none|29.0 / (33.0) °C|waterslide, palms, skylights, large windows|

- The second-basin sizes at Breithaupt, Forest Heights and Hallman, and the widths at Forest Heights and Hallman, are chosen because no source states them.
- Breithaupt, Cameron Heights and Forest Heights share one depth profile along the length `s` in metres from the deep wall, inferred from the 1 m board. From 0 to 6.60 m the depth is 3.50 m. From 6.60 to 15.00 m it is `3.50 - 2.10 * (s - 6.60) / 8.40`. From 15.00 m to the shallow wall at length `L` it is `1.40 - 0.30 * (s - 15.00) / (L - 15.00)`.
- The board tip lies 1.50 m from the deep wall. At 5.00 m ahead of it, 3.30 m is required.
- The Hallman main basin slopes evenly from 1.80 m to 0.90 m, chosen because it has no board.
- The Cowan competition pool is 2.00 m deep everywhere, chosen for block starts at both ends. Its leisure pool slopes evenly from 0 m at one short end to 1.30 m at the other.
- Each hall is a rectangle with its basins laid side by side along the length, 3.50 m of deck on every side and between basins, and a flat ceiling 7.00 m above the deck (Cowan 9.00 m). These are chosen for the fixture. A building item with better plans replaces only the hall outline and transform.
- The Cowan mosaic wall is a 19.0 x 5.0 m field (95 m²) with an original abstract gradient of blue, green and amber glass, not a copy of the real artwork.

### Water rule shared with swimming

`poolAt(x,y,z)` returns the basin whose ring contains the point and whose storey contains the height, together with `surface`, `bed`, `depth = surface - bed` and zero flow. It returns nothing on the deck, on the bulkhead or outside the hall.

`Physics.wet(x,z)` and `Physics.swimmable(x,z)` read map water, take no height and today accept only Silver Lake for swimming. Pools stay out of `physics.streams`, because `sweep.ts` stops a walker at any water that is wet but not swimmable, which would block wading. Instead `swimmable` gains the body's height and storey and the depth thresholds below.

`surface-swimming` owns when swimming starts and how it feels. Until it exists, this item supplies this fallback:

- Swimming starts when the feet are over a depth of at least 1.30 m, and wading resumes at a depth of 1.20 m or less. Both are chosen as chest height, with a gap that prevents flicker on a slope.
- While swimming, the body origin is `max(bed, surface - 1.29)`. The 1.29 m comes from `Player.swimSurface`. In the PAC lap tank the origin is 1.358 - 1.29 = 0.068 m, 0.31 m above the floor.
- While wading, the feet follow the bed. Walking speed is multiplied by `1 - 0.5 * min(depth, 1.20) / 1.20`, chosen, which falls from 1.00 to 0.50.
- A drop into the water uses no fall damage when the depth at that point is at least `0.5 * drop height`, up to a depth of 3.50 m. Otherwise the existing landing rule decides against the bed. The factor is chosen. `diving-board-jumps` replaces this rule for dives.
- A swimmer leaves the water at any registered exit. When the body is within 0.45 m of an edge exit and the movement input points within 60° of straight out, the body rises to the deck over 0.80 s and stops 0.45 m inside the edge. All are chosen to match a short pull-up. The controller has no such motion today, so milestone 1 adds it as a scripted move inside `Walker.tick`, which moves swimmers. `water-entry-and-exit` replaces the animation and the timing.

Every edge with a freeboard of 0.30 m or less is an exit, except where a starting block, a turning pad, a board stand, a wall or the bulkhead end covers it.

### Racing gear

|Part|Dimensions and placement|
|---|---|
|Lane ropes|Floats are 0.104 m across at the PAC and 0.10 m elsewhere (rule: 0.10 to 0.15 m). The pitch is about 0.26 m: 87 floats per PAC rope as today, 78 per WMRC rope, 97 per 25 m rope. The float centre is at the water surface.|
|Rope count|A rope runs along every boundary between lanes, plus both outer edges at the PAC as today. That gives 7 at the PAC, 7 at WMRC, 4 at Breithaupt, 5 at Cameron Heights, 9 at Cowan, 5 at Forest Heights and 3 at Hallman.|
|Rope colours|The floats within 5.0 m of each end use the end colour, which is 19 floats per end at the PAC (5.0 / 0.2628 = 19.0). One float at 15 m from each end uses that same colour. The PAC end colour stays yellow. All other pools use red.|
|Lane marks|Dark lines 0.25 m wide, centred in each lane, stop 2.0 m from the wall (1.54 m at the PAC, as today) with a 1.0 m cross line. Wall targets have a 0.5 m cross line 0.30 m below the surface.|
|Flags|Two lines, 5.0 m from the end walls. The PAC keeps 4.57 m. The lowest point of the cord is 1.80 m above the water. Flags are 0.20 m wide, 0.40 m long and 0.25 m apart.|
|Blocks|Six at the PAC west end, eight at each WMRC end, eight at each Cowan end. The PAC top drops from 0.665 to 0.620 m above the room floor, so it is 0.747 m above the water and within the 0.50 to 0.75 m rule. WMRC tops stay at 0.681 m, which is 0.699 m above the water. Lane numbers appear on four sides. The eight blocks at the WMRC shallow end stand over only 0.90 m of water (rule: 1.35 m), so they carry a no-diving mark and `lanes` offers no block start there.|
|Rope reel|One per hall with ropes: a drum 1.20 m long and 0.90 m across on four castors, placed at least 1.0 m from any edge.|

Hallman has two boundaries plus the line beside open water. Cowan has seven boundaries plus two outer lines.

A rope never blocks a body. A swimmer who touches one pushes the nearest floats aside by up to 0.25 m, and they return with a 0.6 s half-life. The swimmer's speed is multiplied by 0.6 while the body overlaps the rope. All three are chosen so that ropes are felt but never trap anyone. A diver passing at least 0.30 m under a rope does not touch it.

### Diving boards and tower

- All board tops sit exactly 1.00, 3.00 or 5.00 m above the water. In room coordinates this is 0.873 m at the PAC, and 0.982, 2.982 and 4.982 m at WMRC.
- The PAC keeps two boards at v -10.736 and -13.932, 3.974 m long and 0.577 m wide. Their tips are at u 40.80, 1.69 m past the wall, and 10.09 m of water lies ahead. They are 1.84 m from the side walls (rule: 2.50 m), so the record sets `certified:false`.
- WMRC keeps its 1 m boards at v 44.677 and 56.979, its 3 m boards at v 47.264 and 54.243, and its tower at (56.917, 50.956). A third 1 m board is added at v 59.300, because both listings give three. It is 2.32 m from its neighbour (rule: 2.00 m) and 3.60 m from the side wall (rule: 2.50 m). The boards are 5.179 m long and their tips are 1.62 m past the wall.
- The tower platform is 6.16 m by 2.32 m, and its tip is 1.96 m past the wall. The arch is about 6.4 m above it, against a required 3.25 m. Its west end at u 54.524 overhangs the ladder at u 54.833, so a notch 0.90 m wide is cut back to u 54.90 to let a climber through.
- Kitchener boards are 4.88 m long and 0.50 m wide on the basin's long axis.
- Boards 3 m and higher have rails 1.0 m high on both sides back from the water's edge.
- PAC boards are reached by five risers of 0.85 / 5 = 0.17 m from the deck at 0.023 m to 0.873 m. Four risers of 0.2125 m would exceed the walker's 0.20 m step limit. The four existing treads keep their positions, 0.257 m apart, with tops at 0.193, 0.363, 0.533 and 0.703 m, and the board is the fifth step. Kitchener boards use the same steps. WMRC 1 m boards get four rungs, 3 m boards twelve rungs, and the tower twenty rungs of 0.249 m.
- The controller has no ladder motion today. This item adds one in milestone 4: holding forward at a ladder foot moves the body up at 0.90 m/s, holding back moves it down, and letting go holds position. The speed is chosen. The 3 m ladder takes 2.97 / 0.90 = 3.3 s. A ladder-climbing item replaces it.
- Boards are solid to walk on. This item keeps them still. `diving-board-jumps` moves them through `setDeflection`, limited to -0.90 to +0.60 m at the tip.
- The 5 m gate is a 0.90 m wide, 1.80 m high steel gate at the ladder foot. It is locked except while a caller holds a `diving` lease.

### Lifeguard chairs and safety gear

The regulation needs one control station for a Class A pool of 150 to 230 m² and at least two above 230 m². Seat platforms stand 1.90 m above the water, chosen as 0.10 m over the 1.80 m minimum. Chairs are 0.85 m wide and 1.20 m deep, have a ladder on the back and stand with their front 0.35 m from the edge.

|Site|Chairs|Positions|
|---|---:|---|
|PAC|2|(39.116, 5.70) facing north over the lap tank, and (51.84, -10.30) facing west over the well|
|WMRC|3|(65.00, 63.85), (79.29, 63.85) and (84.90, 63.85), facing north over the deep end, the bulkhead and the shallow section. These clear the ladders and both deck routes|
|Breithaupt, Cameron Heights, Forest Heights, Hallman|2 each|the middle of each long side of the main basin|
|Cowan|4|the middle of each long side of both pools, chosen to give each pool its own pair|

The total is 2 + 3 + 4 x 2 + 4 = 17 chairs. The three present WMRC benches stay as furniture.

Each hall also has the following, from the regulation:

- Depth figures 0.10 m high in metres on the deck edge at every end, at every change of slope and at most 7.5 m apart (spacing chosen), with "DEEP AREA" and "SHALLOW AREA" where both exist.
- "CAUTION – AVOID DEEP DIVES" in 0.15 m letters where the greatest depth of a basin is under 2.50 m. "SHALLOW WATER – NO DIVING" is used on basins that are 1.20 m or less everywhere.
- A black disc 0.15 m across on a white square at the deepest point of each main basin.
- One reaching pole 3.65 m long, one spine board, one emergency telephone and one first aid cabinet per hall.
- Two ring buoys per hall, each with a 6 mm rope as long as half the basin width plus 3 m. That is 9.27 m at the PAC and 13.66 m at WMRC.
- A pool lift with a 1.0 m seat arm at each main basin, chosen for older pools without a ramp. Cowan has ramps 1.20 m wide at 1 in 12 instead.

### Bleachers and change rooms

- **PAC.** The two gallery rows, 22.331 m long, stay and hold 49 people each at 0.45 m. The change room zones in `src/pac-rooms.ts` stay with `physical-activities-complex`.
- **WMRC.** The gallery stays at 195 seats, and the record also stores the published "up to 300". The universal change room at (111.279, 60.756) gains the fittings below.
- **Kitchener.** Each hall has one two-row bleacher, 10.0 m long and holding 44 people. Cowan has four rows of 20.0 m for 176 people, behind a 1.10 m glass rail and at least 1.80 m from the water. Each hall has one change room module of 8.0 by 6.0 m, and Cowan and Forest Heights have two, the second marked universal or family.
- **Change room fittings.** Each module has 24 lockers, two benches of 2.4 m, four private shower stalls of 0.90 by 0.90 m, one swimsuit spinner, two hair dryers at 1.50 m, a baby change table and floor drains. A shower turned on by the player runs for 30 s and stops. The time is chosen from common push-button valves.

### Opening, guards and lights

- The PAC pool follows its building hours: Monday to Friday 06:00 to 00:30, and weekends 09:00 to 23:59. WMRC is open 06:00 to 23:00 and closed 1 to 30 September, chosen because the city names only the month. Kitchener halls are open 06:00 to 22:00, chosen.
- `business-hours-and-staffing` or `warriors-athletics-schedule` replaces these times when it publishes a record for the pool.
- While a pool is open, one seated guard is placed at the PAC and at each Kitchener hall, and two at WMRC, whose 655.5 m² of water exceeds the 500 m² that calls for an extra guard. Cowan has two for the same reason. This item places the guards on the chairs as patrons through `r.patron`. The game pushes patrons only when a room is built, so this item must also add a way to show and hide them with the state. Bathers come from `sport-swimming-lanes`, and until then the water has no bathers.
- For callers that add bathers, `guardsFor(n, area)` returns 1 for 0 to 30 bathers, 2 for 31 to 125, 3 for 126 to 250, 4 for 251 to 400 and one more for each further 150 or part of it. It adds 1 when the area exceeds 500 m².
- Hall lights run at 100% when open and 35% when closed. The change takes 2.0 s. Both are chosen.

### Humid air

- Air temperature is `min(30, water + 1.5)` °C. The 1.5 °C is chosen inside the ASHRAE range of 1.1 to 2.2 °C.
- Relative humidity is 55%, the middle of the ASHRAE range. In a change room it is 60% and the air is 25 °C, both chosen.

|Hall|Water °C|Air °C|Dew point °C|Glass fogs when outside is below|
|---|---:|---:|---:|---:|
|PAC|27.0 (chosen)|28.5|18.6|1.3 °C|
|WMRC|27.5|29.0|19.0|1.7 °C|
|Breithaupt|28.5|30.0|20.0|2.5 °C|
|Cameron Heights|28.0|29.5|19.5|2.1 °C|
|Forest Heights, Hallman|29.0|30.0|20.0|2.5 °C|
|Cowan|27.5|29.0|19.0|1.7 °C|

- The dew point uses `g = ln(RH) + 17.625 T / (243.04 + T)` and `dew = 243.04 g / (17.625 - g)`, with RH as a fraction.
- The inner surface of outside glass is `air - 0.364 * (air - outside)`. The 0.364 is chosen for ordinary double glazing (2.8 W/m²K and an inner film of 0.13 m²K/W).
- Fog cover is `0.70 * clamp((dew - glass) / 6, 0, 1)`, which is 0 at WMRC at 1.7 °C outside or warmer.
- Fog builds and clears with a 120 s time constant. It is 1.0 times the cover at the sill and 0.6 times at the head of the pane.
- Glass facing a heated room never fogs.
- Haze has an extinction of 0.0015 per metre, chosen to be barely visible: 4.4% of contrast over 30 m. It takes the colour of the hall's light.
- The deck is fully wet within 0.60 m of the water and dries linearly to 0 at 2.00 m. Wet tile has a roughness of 0.12, against 0.55 dry. Both distances and both values are chosen. A closed pool fades to dry over 45 min of game time.

### Echo and sound

All profile values fit the limits of `audio-system`. Decay follows the cited range, and delay and wet share are chosen from hall size.

|Space|Delay|Decay|Wet|Priority|
|---|---:|---:|---:|---:|
|PAC hall|0.030 s|3.2 s|0.42|20|
|WMRC hall|0.040 s|3.5 s|0.45|20|
|Kitchener halls except Cowan|0.028 s|3.0 s|0.40|20|
|Cowan, with acoustic panels|0.035 s|2.0 s|0.34|20|
|Change rooms|0.012 s|1.2 s|0.30|21|

Four sound sources play in an open hall: gutter wash along the longest edge (gain 0.18), ventilation at ceiling height (0.14), a filter hum at the plant room door (0.08), and small water laps at the nearest edge (0.10). A closed hall keeps ventilation at 0.07 and the hum at 0.08 and stops the other two. All gains are chosen. Sounds are original.

### Water surface

- Open water has slow waves up to 4 mm high and 0.6 to 1.8 m long. Each person in the water adds a ring that starts at 25 mm and falls by half every 0.7 s. At most eight rings are active, and the oldest is dropped first. A closed pool falls to 1 mm waves over 90 s. All are chosen.
- The tint is the present WMRC water colour, sRGB (103, 191, 213). Light through the water falls by `exp(-k * path)`, with k 0.30, 0.055 and 0.030 per metre for red, green and blue, chosen near pure water. At 3.80 m, red keeps 32%.
- The surface refracts with an index of 1.333, and reflection follows Fresnel. It comes from one static 256-pixel hall cube corrected to the hall box, plus a 24-step screen-space ray for people and gear.
- Moving light patterns fall on the basin floor and, at 25% strength, on walls and beams within 6 m above the water.

## States and edge cases

**Pool state.** Each site is `unloaded`, `loading`, `open`, `closing`, `closed`, `maintenance` or `failed`.

|From|Event|To|What happens|
|---|---|---|---|
|`unloaded`|the building's interior starts loading|`loading`|Assets load. The basin void and its safety cover are created together.|
|`loading`|assets, collision and basins are ready|`open` or `closed`|The water registers and the cover is removed in the same tick. `pool:ready` fires.|
|`open`|15 min before closing time|`closing`|A guard whistles once and new entries through the doors are refused.|
|`closing`|closing time|`closed`|Doors lock from outside and the edge fence deploys once nobody is in the water.|
|`closed`|opening time|`open`|The fence is removed, then the doors unlock.|
|any loaded state|September at WMRC, or `status` of `landmark-register` reports the pool closed by a closure change|`maintenance`|This is the same as `closed`, and the notice reads "Pool closed for maintenance".|
|`loading`|an asset fails twice|`failed`|The cover stays and the doors stay locked. The rest of the building works.|

**Doors.** The PAC pool entrance is an open 1.55 m gap in a divider, centred at local (23.785, 3.877), and the three WMRC entrances are open passages near (80.151, 70.184), (78.731, 79.735) and (104.851, 58.982). None has a door leaf today. Milestone 5 adds outward-opening leaves to all four and registers them through the `bind` method of `door-handling`, which owns locking and motion. Before milestone 5, only the fence and cover keep people out.

**Containing a failure.** A rejected `setup` stops every feature and the map, and an `update` that throws releases this feature. So `setup` only registers services and never loads a pool asset. Each load starts when its building loads, catches its own errors and ends in `failed`.

**Safety cover.** This plain blue, flat solid lies at deck height over the basin void whenever the void exists and the water is not registered.

**Edge fence.** This is a removable mesh fence 1.10 m high and 0.04 m thick, on posts, standing 0.50 m outside the water's edge. It passes 0.30 m behind blocks, board stands and lifeguard chairs, and is left out where a wall stands within 0.50 m. Its solid extends to 2.20 m and refuses mantling. While a player, resident or loose object is inside its line, it waits and checks again every 1.0 s.

**Player inside at closing.** Doors always open outward for them.

**Late or cancelled loads.** Each load has a number, and a result with an old number is disposed. Leaving the building during loading cancels the load and releases the basins, sounds, profiles, materials and patrons.

**Water unregistered under a swimmer.** If the building unloads or the item stops, the body is first placed 0.45 m inside the nearest exit, or at the hall's entry door if there is none.

**Contacts.**

|Contact|First body|Second body|
|---|---|---|
|Person and water|Wades or swims by depth|Adds a ring|
|Person and basin wall or floor|Stops|Fixed|
|Swimmer and lane rope|Slows to 0.6 of its speed|Floats move up to 0.25 m|
|Person and board from below|Stops|Fixed|
|Person falling on a board|Lands by the normal landing rule|Still until `diving-board-jumps` moves it|
|Loose object and water|Floats below 1,000 kg/m³, otherwise sinks at 0.6 m/s (chosen) to the bed|Adds one ring|
|Person and chair, reel or bleacher|Stops|Fixed, except a reel moved by `physics-and-ragdoll`|

A sunk object stays on the bed, and its owner saves its position. A ragdoll in water uses the same float rule with a density of 985 kg/m³ and recovers into swimming when the depth is at least 1.30 m.

**Falling into the well.** `floorAt` casts for solid tops only 1.8 m under the player, but its plan height reads `Room.decks` at any depth, so the bed function is what lets the player fall 3.5 m. Landing code must still ask `poolAt` first, so that the water and not the bed ends the fall.

**Walls, doors and floors.** A basin applies only on its own storey of its own room, so nobody on the gallery level or outside is in the water. Sound, haze and air stop at the hall's walls. Through an open door they blend over 1.0 m on each side of the frame.

**Time, weather and season.** Only opening hours, September maintenance, daylight and outside temperature affect the hall.

**Breakage.** Windows, clocks and lights follow the breakable-material owners. A broken pane has no fog. Basins cannot be destroyed.

**Reload.** Water, ropes, fog and wet floors are not saved. A player saved while swimming returns to the same spot if the pool is ready and otherwise to its nearest exit. The saved record holds only the site id and exit id.

## Interfaces

### Provided

The item lives in `src/things/public-swimming-pools/` and is reached with `ctx.get('public-swimming-pools')`.

```ts
type PoolSite={id:string; landmark:string; state:PoolState; basins:Basin[]; halls:Hall[]}
type Basin={id:string; ring:Ring; surface:number; bed:(u:number,v:number)=>number;
  basis:'published'|'inferred'|'chosen'; celsius:number; kind:'lap'|'dive'|'shallow'|'leisure'|'swirl'}
pools.sites(): PoolSite[]
pools.poolAt(x,y,z): {site,basin,surface,bed,depth,flow:[0,0]}|undefined
pools.lanes(site): {id,number,start,end,width,speed?:'slow'|'medium'|'fast',signSocket,timingSockets}[]
pools.entries(site); pools.exits(site)          // id, line, freeboard, kind edge|ladder|steps|ramp
pools.barrier(id): {id,closed:boolean,solid:boolean}
pools.boards(site): {id,height,tip,fulcrum,width,depthAtPlummet,clearAhead,clearVolume,certified}[]
pools.setDeflection(boardId,metres); pools.claim(boardId,actor): Release|undefined
pools.chairs(site): {id,seat,ladderFoot,whistleSocket,zone:Ring}[]
pools.air(point): {celsius,humidityPct,dewPoint}|undefined
pools.guardsFor(bathers,area): number
pools.recordBoard(site): {id,surface}|undefined
pools.registerSite(record): Release
pools.lease(site,'diving'|'program',owner): Release
```

Events are `pool:ready`, `pool:failed`, `pool:state`, `pool:enter`, `pool:exit`, `pool:splash` (site, basin, point, vertical speed in m/s, mass in kg) and `pool:barrier`. `pool:enter` fires on the tick when the feet pass the surface, before the swim state starts. `pool:exit` fires when both feet are supported on the deck.

Hooks for the items that depend on this one:

- **`sport-swimming-lanes`** gets `lanes` with its sockets, `guardsFor`, `lease` and the PAC record board.
- **`diving-board-jumps`** gets `boards`, `claim`, `setDeflection`, `pool:splash` and the depth at the entry point. `claim` allows one person on a board and returns nothing when it is taken.
- **The items that own other pools and water parks**, listed under Out of scope, get `registerSite` and every kit part. A record may set `outdoor:true`, which turns off the hall profile, indoor air, haze and glass fog. Those items own their slides and wave machines.
- **`job-lifeguard` and `job-swim-instructor`** get `chairs` with zones and whistle sockets, exits and events.
- **`movement-test-courses`** gets `entries`, `exits` and `barrier`. This item registers `pac-lane4-entry` at local (50.546, 0.300), the exit `pac-lane4-exit` on the same line, and the barrier `pac-lane4-fence`.

### Used

|Dependency|What is used|State today and fallback|
|---|---|---|
|`water-bodies-system`|One hook that its entry does not promise: register a basin with ring, storey, level, bed function, zero flow, open state and exits.|Not built. `pools.poolAt` is the local registry until the hook exists, and then forwards to it.|
|`asset-pipeline`|`asset.mjs build`, `check` and `review`, `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor`, `costFor`|Installed.|
|`material-library`|`registerFinish`, `bind`, `openMaterials`, `surfaceAt`, `setEnvironment`. It has no ceramic or water family.|This item registers `pool-deck-mosaic`, `pool-wall-tile` and `pool-coping` as finishes of concrete with their own maps. Its water material stays local to the item.|
|`audio-system`|`register`, `profile`, `surface`|Installed.|
|`audio-mix-and-priorities`|`Mix.water(owner, sample)` with the local surface|`Mix.water` does not exist; only `Mix.sample(facts, ear)` does. This item changes `submerged(swimming, ear)`, the one line that reads `silverLevel`, to take the local surface, and its caller in that item's `thing.ts:25`.|
|`environment-state`, `temperature-and-comfort`|Outside temperature, and an enclosure override for indoor air|`pools.air` always decides inside a pool hall.|
|`level-of-detail`, `performance-budget`|`registerPart`, `prepareViews`, `select`, `registerCost`|Level 0 is drawn everywhere.|
|`placement-data`, `landmark-register`|Building transforms for the Kitchener sites|A site without a transform stays unplaced and is listed by `poolQA.report()`.|
|`business-hours-and-staffing`, `warriors-athletics-schedule`|Opening state|Neither has code yet. The hours in this spec, read from `game-clock`.|
|`door-handling`|`bind`, `request`, `authorize`|Installed. This item supplies the leaves.|
|`surface-swimming`, `water-entry-and-exit`, `diving-and-breath`, `waterline-camera`, `underwater-and-swimming-audio`|They read `poolAt`, `exits` and events|Not built. The fallback rules above. The camera is kept at least 0.10 m above the surface until `waterline-camera` exists.|

### Existing code: keep, replace and delete

**Keep.** Everything not named below, including the waterslide and its 10 to 14 s ride, and all room coordinates.

**Replace.**

- In `src/aquatics.ts`, `tank()` and its `r.block`, the lane rope loop, pennants, ladders, blocks and board stands become kit placements. The stand blocks at (37.186, v) go, because they stop the player from climbing the steps. The deck `carpet` at 0.023 m needs the basin voids too.
- In `src/city-wmrc-pool.ts`, the same applies to `water()`, `largePool()` and `diving()`. The perimeter `barriers.line` calls, both tank `r.block` calls, the stand blocks at (56.501, v), the tower block at (56.917, 50.956) and the ladder block at (54.833, 50.956) go. The swirl rim is 0.72 m high all round, and its steps end at 0.439 m, too low to step over. Over 1.0 m at each set of steps it drops to 0.56 m, a last rise of 0.121 m. The north steps reach u 54.517, almost to the tower ladder at u 54.833, so their east end is cut back to u 53.50.
- `src/city-wmrc-room.ts:39` draws the ground slab without voids today and must pass `r.floorVoids`. The pool deck tile on the next line becomes a slab with the same voids.
- `src/union-floors.ts:115` adds the PAC basin rings to `r.floorVoids` at level 1. `Room.holes` must not be used, because it adds ceiling-height boxes and walls and makes `inside()` false over the water.
- Each basin adds a function to `Room.decks` that returns the bed height. `src/interiors.ts:217` already sends `decks` to physics.
- `src/things/physics-and-ragdoll/world.ts` makes every triangle of `Room.m` and `r.glazing` solid. Basin shells, ramps, steps and boards belong in `Room.m`. Water, ropes, flags, light patterns and fog must be separate meshes.
- Swimmers move through `Walker.tick` and `physics.move`, which read 2D barriers and not triangles. So every basin side and the bulkhead also need `r.barriers` lines from bed to deck height. Their tops lie at deck height, so they do not stop a walker on the deck.
- Terrain drawing is cut inside the basin rings, and `world.ts` must skip its `terrain/` and `plan/` triangles there, because it adds them inside buildings too. The PAC well reaches world Y -2.142 and the WMRC deep end -3.315 - 3.80 = -7.115.

**Code tied to Silver Lake.** These places compare against `silverLevel` or the name of the lake. Each must ask for the water at the body's own position, and must return its present result at Silver Lake.

- `src/physics.ts`: `wet`, `swimmable`, `swimSurface`, `acceptSwim`, and the swim lines 580, 610, 620 and 625 of `Walker.tick`, including `swimDepth`, which comes from `coveClearance`
- `src/things/player-controller/step.ts:131-150`, `controller.ts` lines 631 and 641 (`acceptSwim`) and `sweep.ts:28`
- `src/camera.ts` lines 47, 50, 187 (its `swimmable` ray), 191, 198 and 207
- `src/things/audio-mix-and-priorities/index.ts:34`
- `src/things/jump-and-landing/arc.ts:85`, `landing.ts:73` and its `qa.ts`
- `src/things/physics-and-ragdoll/falls.ts:329`, `src/life.ts:527-546` and `src/things/movement-test-courses/sites.ts:204`

If another item has already moved one of these, this item uses the moved version. `src/park-water.ts` keeps its mirror for Silver Lake only.

**Delete last.** Shader kinds 59 and 61 in `src/graphics.ts:757` stay until a code search finds no caller, and are then deleted in milestone 7.

**Tests and tools that must keep working.** `tests/life-pac.test.mjs` (plan, conflicts and roof heights), `tests/city-wmrc.test.mjs` (the eight-point route from the slide and the pool legs of the lobby test stay walkable), and `tools/city-wmrc-verify.mjs`. `tools/things/movement-test-courses/check.mjs` digests `aquatics.ts`, `physics.ts`, `main.ts`, `life.ts` and the controller files, so its recorded evidence goes stale and must be recorded again. The upright turning pad in lane 4 stays drawn in `Room.m`, which is what stops the `pac-pad` case. That case's site check reports its start as blocked today, because of the 0.023 m tile, so it must be corrected with the new recording. Changed rooms and labels need `npm run lights` and `npm run signs`. Text keys in `src/things/localized-text-system/messages.ts` stay, and new sign text is added beside them.

### Test control

Milestone 1 adds `walk.poolQA` as a getter in the QA block of `src/main.ts`, and calls `registerCapture('public-swimming-pools', adapter)` so that harness cases can use the same controls as fixtures. Later milestones extend both.

- `ready(site)` resolves on `pool:ready`, or rejects on `pool:failed`.
- `go(site, station)` puts the player and camera at a named station on the correct storey.
- `probe(site, u, v)` returns surface, bed and depth.
- `force({state, outside, seed, bathers, guards, elapsed})` fixes those values. `release()` restores them.
- `state()` returns body height, swim state, events with tick numbers, rope offsets, fog cover, wetness, active sound profile and air.
- `level(n)` forces a detail level, and `hide(true)` hides everything this item draws.
- `fixture(site)` opens a Kitchener hall as a separate room at world (0, 0) with its deck at Y 400 m, chosen so that it touches no map geometry. It adds a temporary `Layout` to the plan's blocks, layouts and live rooms, and removes it on release. It does not survive a reload, so each check opens it again.
- `report()` lists sites, instances, inferred values and unplaced sites.
- `fail(asset)` makes one named asset fail to load.

## Coverage

|Site|Where it comes from|On today's map|Work here|
|---|---|---|---|
|PAC pool|room frame in `src/pac.ts`|yes, lap tank centre at (-319.36, -304.13)|full hall|
|WMRC Swimplex|room frame in `src/city-wmrc-plan.ts`|yes, main tank centre at (728.02, 618.05)|full hall and leisure water|
|Breithaupt Centre, 350 Margaret Ave; Cameron Heights, 301 Charles St E; Cowan Recreation Centre, RBJ Schlegel Park; Forest Heights, 253 Fischer-Hallman Rd; Lyle Hallman pool, 600 Heritage Dr|landmark register or placement data. Cowan is matched by footprint, because sources give two addresses|no|full halls in the fixture|

A search of the building names in `public/assets/campus.json`, dated 13 December 2026, finds the PAC and WMRC and none of the Kitchener sites.

**Waterloo's community centres.** The city's own list shows no indoor municipal pool other than the WMRC, so none is invented for the other centres. The outdoor Moses Springer pool and the YMCA pool belong to the items named under Out of scope.

**Activation.** When a building with one of the five landmark ids gets a transform, the site registers without a code change. The building item cuts an opening for the hall, and this item fills it.

**Counts across the seven sites.**

- Main and second basins: PAC 2, WMRC 2 plus 3 leisure basins, Breithaupt 2, Cameron Heights 1, Cowan 2, Forest Heights 2, Hallman 2. The total is 16.
- Lane ropes: 7 + 7 + 4 + 5 + 9 + 5 + 3 = 40.
- Starting blocks: 6 + 16 + 16 = 38.
- Boards: 2 + 5 + 1 + 1 + 0 + 1 + 0 = 10, plus one tower.
- Lifeguard chairs: 17. Ring buoys: 14.

**Variants.** The chair has two variants: white fibreglass at the PAC, Breithaupt, Cameron Heights and Forest Heights (8 of 17), and stainless steel at WMRC, Cowan and Hallman (9 of 17). Tile has three colour sets: white with navy (PAC, Cameron Heights), ivory with teal (WMRC, Breithaupt, Forest Heights), and pale grey with blue (Cowan, Hallman).

## Art direction

**Silhouette.** The hall reads as a bright rectangle of water with dark lane lines, thin ropes and a few tall shapes: chairs, flags and boards. The coping nose has a 12 mm radius.

**Materials.**

- The deck is 50 mm square unglazed mosaic with 4 mm grout, chosen for grip and period. Grout is 15% darker near drains.
- Basin walls and floor are 25 mm glazed mosaic at older pools. Cowan's basins are brushed stainless steel with welded seams every 2.0 m. The seam spacing is chosen.
- Rails, ladders and reels use `metals`, floats and flags use `plastics`, benches use `wood`, windows use `glass` and board surfaces use a sand-textured finish of `plastics`.

**Detail and wear.** Older pools show faint lime lines within 30 mm of the water level, mismatched replacement tiles at 1 in 200, and worn paint on board steps. Cowan, opened on 14 November 2026, has none of these. Chrome has water marks and no rust.

**Text and markings.** Existing signs stay. Club names on Kitchener walls and all manufacturer logos are left out.

**Detail by distance.** `level-of-detail` selects levels by projected error. Every level keeps the outline, colours, sign text and rope spacing of level 0. Water has a 64 x 64 grid at level 0 (8,192 triangles), 32 x 32 at level 1 (2,048) and a flat sheet with the same normal maps at level 2 (2). At any distance where level 2 is selected, a 4 mm wave must cover less than half a pixel.

**Worst-case geometry.** WMRC is the heaviest hall.

|Part at level 0|Count|Triangles each|Total|
|---|---:|---:|---:|
|Basin shells and deck edge|1|6,000|6,000|
|Water surfaces|5|8,192 for the largest, 2,048 for the other four|16,384|
|Rope floats, 7 x 78|546|48|26,208|
|Starting blocks|16|1,500|24,000|
|Boards with stands|5|4,000|20,000|
|Tower|1|12,000|12,000|
|Lifeguard chairs|3|4,000|12,000|
|Ladders|8|1,600|12,800|
|Flags, signs, reel, lift and rescue gear|1 set|29,000|29,000|
|Change room fittings|1 set|40,000|40,000|
|**Total**|||**198,392**|

Cowan has 41,904 float triangles but no boards or tower, so it stays below this total. The budget per hall is 220,000 triangles at level 0 and 90 draw calls in the main pass. Including shadow passes, the item may add at most 440,000 triangles and 200 draw calls to a frame. That is 11% of the phone's 4,000,000 triangles and 17% of its 1,200 calls. These budgets are chosen. Nobody has measured either hall's present frame time or calls, so the builder must measure both with `hide(true)` in milestone 1 before adding kit. Floats, blocks, flags and lockers are instanced. Only one hall loads at full detail at a time.

**Texture memory.** All maps use BC7 or ASTC 4x4, and 1 MB is 1,000,000 bytes.

|Set|Size|Memory|
|---|---|---:|
|Tile and coping set, three maps|2,048 px|16.777 MB|
|Four prop atlases, three maps each|1,024 px|4 x 4.194 = 16.778 MB|
|Sign and marking atlas, one map|2,048 px|5.592 MB|
|Hall reflection cube, BC6H or ASTC HDR, one loaded|256 px, six faces|0.524 MB|
|Two wave normal maps, BC5 or ASTC|512 px|0.699 MB|
|**Total**||**40.370 MB**|

The limit is 42 MB. The largest notice in the sign atlas, 1.60 m by 0.30 m, takes 819 x 154 pixels at 512 per metre. Ten use 1.26 of its 4.19 million pixels.

**Reference asset.** Render each kit part beside `campus-bench` with `asset.mjs review`. Chairs and blocks must match its edge softness, wear and texture density.

## Milestones

```json
[
 {"title":"Real basins and water contract at the PAC","goal":"Replace both painted PAC tanks with recessed basins, a water surface, bed heights, exits, the safety cover and the closing fence. Publish poolAt, entries, exits, barriers, events and walk.poolQA, and move every Silver Lake-only water test to a local surface query."},
 {"title":"Pool hall kit built through the asset pipeline","goal":"Build and publish the lane ropes, reel, flags, blocks, ladders, boards, tower, chairs, rescue gear, lift, signs, bleachers, change room module and tile finishes, with collision, sockets and detail levels, and show them in a kit view."},
 {"title":"Finished PAC pool hall","goal":"Place the kit in the PAC, correct block and board heights, open the board steps, add two chairs, depth figures, notices and rescue gear, and keep the surveyed signs, gallery and turning pads."},
 {"title":"Finished WMRC Swimplex","goal":"Build the sloping main tank, bulkhead, shallow section, leisure basins and swirl pool, add the third 1 m board, correct all board heights, add ladder climbing, gate the tower, and complete ropes, chairs, signs, gallery and universal change room."},
 {"title":"Humid air, echo and opening states","goal":"Add door leaves to the four pool openings, the hall air record, haze, fogged outside glass, wet deck, sound profiles and sound beds, guards, lights, opening hours, closing sequence, maintenance and load failure to both halls."},
 {"title":"Five Kitchener pool halls in the fixture","goal":"Build complete site records and halls for Breithaupt, Cameron Heights, Cowan, Forest Heights and Lyle Hallman, each walkable and swimmable in the fixture, with inferred values labelled in the report."},
 {"title":"Detail levels, budgets and map coverage","goal":"Match all reduced levels to full detail, meet the triangle, draw, texture and frame limits, delete the old pool shader branches, and place every site whose building has a transform, listing the rest."}
]
```

## Acceptance checks

**Common setup.** Each check is a version 1 case of `capture-harness`, with a 1,440 x 900 viewport, `when` 2026-10-06T13:00:00-04:00, a Tuesday when both pools are open, `sky` Clear and `seed` 1. The harness sets the clock, the date and `Math.random` from these fields and answers `/conditions` with a null report. `wait` lists `game`, `fonts`, `terrain`, `pose` and `public-swimming-pools/ready`. Input times are in ticks of 1/60 s and must be even. Images and recordings use a fixed harness camera at the station, which has a 56° vertical field of view and does not follow the player. Before milestone 5, `force` sets the pool state. Tolerances are 0.02 m for heights and 0.05 m for positions unless a check says otherwise.

**Stations.** The eye is 1.65 m above the walking floor of the named storey.

|Station|East, south (m)|Yaw, pitch (rad)|View|
|---|---|---|---|
|`pac-swim`|-314.039, -315.515|2.850, 0|lane 4 entry, facing the lap tank|
|`pac-deck`|-313.37, -288.85|0.374, -0.108|normal deck view of the lap tank|
|`pac-gallery`|-310.444, -301.734, level 2|1.300, -0.377|wide view of both tanks|
|`pac-well`|-325.92, -319.86|2.850, -0.068|boards across the well|
|`wmrc-deck`|744.21, 624.22|1.199, -0.094|normal deck view of the main tank|
|`wmrc-gallery`|748.73, 629.01, upper level|1.035, -0.238|wide view of the hall|
|`wmrc-boards`|729.193, 631.704|0.942, 0.025|boards and tower|
|`wmrc-shallow`|747.26, 606.70|2.104, -0.147|shallow entry, facing the bulkhead|
|`wmrc-change`|767.75, 602.00|-2.609, -0.062|universal change room|

1. **Milestone 1, normal view.** At `pac-deck`, capture one image. The near pool wall cuts off the lane lines, which shows that they lie on a floor under the deck. The water meets the coping with no gap, and no solid pad is visible.
2. **Milestone 1, wide view.** At `pac-gallery`, capture one image. Both tanks show depth, and the strip of deck between them is unbroken. `probe('pac',39.116,-1.531)` gives surface 1.358, bed -0.242 and depth 1.60. `probe('pac',44.998,-12.333)` gives bed 1.358 - 3.50 = -2.142 and depth 3.50. `probe('pac',45,-8.35)`, on the deck strip, returns nothing.
3. **Milestone 1, swimming.** Start at `pac-swim`, 51.550 - 50.546 = 1.004 m from the edge. Hold W for ticks 0 to 180, release until 210, hold S for ticks 210 to 450, then release until 480. These are the inputs of the existing `pac-swim` case. Expect exactly one `pool:enter` followed by one `pool:exit`. While swimming in open water, the body origin is 1.358 - 1.29 = 0.068. By tick 480, which is 8 s, the player stands on the deck tile at 1.485 + 0.023 = 1.508 with normal control.
4. **Milestone 1, blocked pad.** Run the existing `pac-pad` case, with its site record corrected as Interfaces describes, from (-314.792, -315.740), yaw 2.850396. The player still stops after about 0.3035 m at the upright pad and no pool event fires.
5. **Milestone 1, closed edge.** Force the PAC state to `closed` with nobody in the water, start at `pac-swim` and hold W for ticks 0 to 60. The near face of the fence is at u 50.546 + 0.50 + 0.02 = 51.066. With a body radius of 0.29 m, the player stops near u 51.356 after 0.19 m. `barrier('pac-lane4-fence').closed` is true, and there is no `pool:enter`.
6. **Milestone 1, Silver Lake unchanged.** Run the existing Silver Lake swim cases of `movement-test-courses` and `jump-and-landing` before and after the change with the same seeds. Every event occurs on the same tick, and body positions agree within 0.001 m.
7. **Milestone 2, normal view.** Open the kit view with every part 2.0 m apart on a grey floor, beside `campus-bench`. Set the camera 1.65 m high and 3.0 m from each part. Every part is present, sign text can be read, and `asset.mjs check` passes for each model.
8. **Milestone 2, wide view.** From 12 m back and 4 m up in the kit view, no part floats or sinks into the floor by more than 5 mm. `costFor` totals are within the Art direction table for each part.
9. **Milestone 2, edge case.** In the kit view, push a capsule of 0.29 m radius through the middle of a lane rope at 1.0 m/s. The capsule crosses at 0.6 m/s while it overlaps the rope and is never stopped. The largest float offset is at most 0.25 m, and 0.6 s after contact ends the offset is half of its value at release, within 10%.
10. **Milestone 3, normal view.** At `pac-deck`, the image shows the six numbered blocks, seven ropes, two flag lines, the south lifeguard chair and depth figures reading 1.6 m. The first and last 19 floats of each rope are yellow. The block top is 0.620 + 0.127 = 0.747 m above the water.
11. **Milestone 3, wide view.** At `pac-gallery`, both chairs, both boards, the crest and the swimming sign are visible. Cast straight rays, ignoring ropes and refraction, from both seat eye points to a 0.5 m grid on each floor. The eye is 1.90 + 0.80 = 2.70 m above the water and 0.95 m from the edge. The two chairs together see at least 98% of the lap floor. They see at least 85% of the well floor, because the edge hides the nearest 0.95 x 3.65 / 2.55 = 1.36 m of its 11.78 m length, or 11.5%.
12. **Milestone 3, board edge case.** Put the player at local (35.10, -10.736), 0.59 m before the first tread at u 35.691, facing +u, and hold W until `pool:enter`. The player climbs five risers of 0.17 m, walks the board and falls from its tip at u 40.80 into water 3.50 m deep. The walking height on the board is the surface plus 1.00, or 2.358. There is one `pool:enter` and no fall damage, because 3.50 is more than 0.5 x 1.00.
13. **Milestone 4, normal view.** At `wmrc-deck`, the image shows seven ropes, the bulkhead, the sloping floor and at least two chairs. `probe('wmrc',u,52.24)` gives a depth of 3.80 at u 63, 3.80 - 2.30 x 4.6 / 9.2 = 2.65 at u 71.400, 1.50 at u 78 and 1.20 - 0.15 = 1.05 at u 84.898.
14. **Milestone 4, wide view.** At `wmrc-gallery` and at `wmrc-boards`, the images show three 1 m boards, two 3 m boards and the tower. `boards('wmrc')` returns heights 1, 1, 1, 3, 3 and 5 m, each with a depth of 3.80 m at its tip.
15. **Milestone 4, wading edge case.** Start at `wmrc-shallow` and hold W for ticks 0 to 720. The player drops into 0.90 m of water, walks on the floor and stops at the bulkhead. The swim state never starts, because the greatest depth is 1.20 m.
16. **Milestone 4, tower gate and routes.** Start at local (54.10, 50.956), facing +u toward the tower ladder, and hold W for ticks 0 to 180 with no lease. The player does not pass. Hold a `diving` lease and repeat for ticks 0 to 600, and the player reaches the platform. The climb takes 4.98 / 0.90 = 5.5 s. Then run `tests/city-wmrc.test.mjs`, which must pass. The slide still ends at (93.280, 35.995), on the dry shelf, and the player walks west from it to the deck at u 91.5 without entering water.
17. **Milestone 4, change room.** At `wmrc-change`, the image shows lockers, benches and four shower stalls. Turn on one shower. Water runs for 30 s of game time and stops within 0.1 s of that.
18. **Milestone 5, normal view and air.** At `wmrc-deck` with the outside forced to -10 °C and elapsed time to 600 s, `air` is 29.0 °C, 55% and a dew point of 19.0 °C within 0.1. For a test pane registered as outside glass, the inner surface is 29 - 0.364 x 39 = 14.80 °C and the cover is 0.70 x (19.05 - 14.80) / 6 = 0.495, times 1 - exp(-5) = 0.993, which gives 0.492 within 0.01. The gallery glass, which faces a heated corridor, has 0 cover.
19. **Milestone 5, warm edge case.** Repeat check 18 with the outside at 5 °C. The glass is 29 - 0.364 x 24 = 20.26 °C, which is above the dew point, so the cover is 0.
20. **Milestone 5, echo.** Start at local (22.80, 3.877) on level 1, in the corridor 0.985 m before the PAC pool doorway, open the new door and walk to `pac-deck`. `state()` reports the default inside profile in the corridor and 0.030 s, 3.2 s, 0.42 at the deck. Exactly one change of profile occurs on the way. An offline render of a single click through each profile decays by 60 dB in 3.2 s at the deck, within 15%.
21. **Milestone 5, wide view and closing.** First run a case with `when` 2026-10-07T00:14:50-04:00 for 20 s. The state changes from `open` to `closing` at 00:15, 15 min before the Tuesday closing time of 00:30. Then, at `pac-gallery` with the player swimming in lane 4, `force` the state to `closing` and then `closed`. The fence does not appear until the swimmer has left. Lights fall to 35% in 2.0 s and the pool door opens outward for a person inside.
22. **Milestone 5, failure.** Use `fail` on the PAC water asset and enter the building. After two attempts the state is `failed`, the blue cover is solid at deck height, the pool doors are locked, every other feature still runs and the PAC gym can be used as before. Leave, release the failure and return. The state becomes `open`, and no sounds, solids or patrons are doubled.
23. **Milestone 6, normal view.** For each of the five Kitchener sites, open the fixture and capture from the middle of one short deck side at eye height, facing along the main basin. In the order of the Kitchener table, lane counts are 5, 6, 8, 6 and 3, and basin lengths are 22.86, 25, 25, 25 and 25 m.
24. **Milestone 6, wide view.** From a hall corner 5.0 m above the deck, facing the opposite corner, each image shows the main basin, every second basin, the chairs, bleacher and change room door. No surface is missing or open to the sky.
25. **Milestone 6, edge case.** At Breithaupt, probe s 6.60, 15.00 and 22.86 m. The depths are 3.50, 1.40 and 1.10 m. Swim from the deep end toward the shallow end at the middle of the basin. Wading begins at a depth of 1.20 m, which is s = 15.00 + 7.86 x 0.20 / 0.30 = 20.24 m, within 0.10 m. At Cowan, walk down the leisure pool from its 0 m end. The player wades until the depth reaches 1.30 m at the far wall, where either state passes.
26. **Milestone 7, detail match.** At `pac-gallery` and `wmrc-gallery`, freeze time and capture with `level(0)`. Then capture with the level that `select` chooses for each part. Coverage is identical, and no pixel differs by more than 2 of 255 in any sRGB channel. Repeat from the farthest open viewpoint that `prepareViews` reports for each hall.
27. **Milestone 7, performance.** At `wmrc-gallery` and `pac-gallery`, read `walk.info()` with the item shown and with `hide(true)`. The difference is at most 200 calls and 440,000 triangles. Time `walk.render()` plus a one-pixel readback for 20 draws after 5 warm draws, with the item shown. The 95th percentile is at most 20 ms on Ralph, using the laptop limits, and the whole frame has at most 1,500 calls and 5,000,000 triangles. Textures registered by the item total at most 42 MB.
28. **Milestone 7, normal view and coverage.** At `pac-deck` and `wmrc-deck`, capture final images after the old shader branches are removed. A code search finds no use of kinds 59 or 61. `report()` lists seven sites, 16 basins, 40 ropes, 38 blocks, 10 boards, one tower and 17 chairs. Listing sites without a building transform as unplaced does not fail the check.
29. **Milestone 7, edge case.** Register a test transform for `forest-heights`, wait for `pool:ready`, and then remove it during a second load. The first load places the hall at the transform. The cancelled load leaves no basin, solid, sound or profile.

## Out of scope

- Strokes, stamina and the final swim threshold: `surface-swimming`. Diving underwater, breath and drowning: `diving-and-breath`.
- Climb-out, ladder and step animations: `water-entry-and-exit`. The camera at the waterline: `waterline-camera`.
- Board bounce, dives and painful entries: `diving-board-jumps`.
- Splash and underwater sound: `underwater-and-swimming-audio`. Wet skin and clothing: `wetness-dirt-and-washing`.
- Bathers, lane swims, aquafit, lap times and slide play: `sport-swimming-lanes`. Guard and instructor work: `job-lifeguard` and `job-swim-instructor`.
- The rest of each building: `physical-activities-complex`, `waterloo-memorial-recreation-complex`, `kitchener-community-centres`, `kitchener-arenas-and-pools` and `cameron-heights-collegiate`.
- Outdoor pools: `moses-springer-community-centre`, `kitchener-arenas-and-pools` and `kiwanis-park-kitchener`. Water parks: `sport-big-splash-waterpark` and `bingemans`. The Laurier pool: `laurier-athletic-complex`. The YMCA pool: `stork-ymca-and-harper-library`.
- Toilets, sinks and plumbing: `commercial-washrooms` and `plumbing-fixtures`. Natural water: `water-bodies-system`.
