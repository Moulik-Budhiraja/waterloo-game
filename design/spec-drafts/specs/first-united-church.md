# First United Church

## Summary

Build First United Church at 16 William Street West, at the south end of Uptown, as a complete building that the player can walk into. The outside has pale ledge stone, interlaced concrete arches, a tall concrete cross and brown roofs. Inside are the sanctuary, the narthex, Hilliard Hall, the kitchen and the smaller meeting rooms. The game map has no building or street on this site today, only lawn. The site also lies 357 to 432 m outside the walkable edge of the game, so milestone 1 must first extend that edge.

The hall is the reason to come back. On Fridays in the colder months it is laid out for the free community meal. At other times it holds events or stands clear. Tuesday noon concerts use the sanctuary, and lunch is sold beforehand in the hall. `community-meals-and-food-banks` and `worship-and-congregations` later bring in the people and the player's roles.

The spec calls a value **sourced** when a page or map supports it, **estimated** when it was measured from one photograph, and **chosen** when no public evidence was found. Chosen values come with a reason. No floor plan is published, so most positions of the smaller rooms are chosen.

## References

All pages were read on 24 December 2026. No video was timed for this spec.

### Place and outside

* [OpenStreetMap way 43250578](https://www.openstreetmap.org/way/43250578), version 11, gives the outline, name, address and wheelchair access. Its outline has 36 corners and an area of 1,855.76 m². The surrounding paths, car park and bus stops are on the live map only. The repo holds neither them nor this outline, so milestone 1 saves a dated snapshot of the way's corners in `tools/things/first-united-church/outline.json`, with its version and licence.
* [First United Church, Waterloo](https://commons.wikimedia.org/wiki/File:First_United_Church_-_Waterloo,_ON.jpg), photographed by JFVoll on 5 October 2025 (CC BY-SA 4.0), shows the William Street front. It supports the stone, the folded cross panel, the arches, the roofs, the planting and the lawn sign. All estimated heights come from it.
* [Arriving at First United Church, Waterloo](https://commons.wikimedia.org/wiki/File:Arriving_at_First_United_Church,_Waterloo_(14202427245).jpg), photographed by Laurel L. Russwurm on 13 September 2013 (CC BY 2.0), shows the Hilliard Hall doorway, its inscription, the lanterns, steps and window. Do not copy the people in it.
* The Region of Waterloo aerial already used by the project shows the roof shapes and an open courtyard that the OpenStreetMap outline leaves out.

### Rooms and use

* [Room Rental Request Form, January 2026](https://dq5pwpg1q8ru0.cloudfront.net/2026/11/19/20/23/56/452a46b2-34a0-40ff-9d97-d7fe43ffdf69/Room%20Rental%20Request%20Form%20Fillable%20-%20Jan%202026.pdf) lists every hired room, its capacity and the house rules.
* [Annual Report 2023](https://dq5pwpg1q8ru0.cloudfront.net/2024/02/15/21/13/13/086eb4b0-85e5-49cd-8f7f-2a4b0cacac9e/Annual%20Report%202023%20FINAL.pdf) mentions the east and west transepts, folding doors beside the meal area, coat racks, a fire door, the mall door, second-floor offices, steam radiators and two garden beds. It counts 904 full Friday meals in 2023, and 22 noon concerts with audiences of 81 to 354.
* [Food Bank of Waterloo Region, agency spotlight](https://www.thefoodbank.ca/library/agency-spotlight-first-united-church/) describes the Friday meal. Doors open at 2 p.m. and the meal runs from 6 to 7 p.m., November to April. About 50 guests are served in their seats by 15 to 20 volunteers.
* [211 Central South listing](https://waterloo.211centralsouth.ca/detail/73443691/agency/) gives the same Friday hours but a season from December to mid April.
* [Weekly Update, 8 February 2026](https://www.firstunitedchurch.ca/news/weekly-update-january-11-2026) shows a typical week and which room each activity uses.
* [Noon Hour Concerts, 2026 to 2027](https://www.firstunitedchurch.ca/events/noon-hour-concerts--358/2026-09-15) gives Tuesdays from 12:15 to 12:45 p.m., starting on 15 September 2026, with the last listed autumn date on 24 November. It also prices the lunch.
* [The church website](https://www.firstunitedchurch.ca/) gives worship on Sundays at 10:30 a.m. and office hours from 9 a.m. to 4 p.m., Monday to Thursday.
* Three photographs published by the church show the sanctuary: [the view from the balcony, June 2025](https://dq5pwpg1q8ru0.cloudfront.net/2025/06/09/15/04/40/f6dddcaa-c184-4f52-8b73-57bf2aa2a57d/_MG_9229%20copy%20Large.jpeg), [the balcony and pipe organ, 2007](https://dq5pwpg1q8ru0.cloudfront.net/2020/10/29/20/46/17/52bbca6e-82b4-42e4-8ed1-1534e0a54171/212001_IMG_2813.jpg) and [the choir stalls, undated](https://dq5pwpg1q8ru0.cloudfront.net/2020/10/15/05/55/58/26ab51c8-526c-4744-9c5f-033ebdb3b1db/013204_BaptismBanners.jpg). Use them for shapes and materials. Do not copy faces, or the names on the banners.

### Conflicts and gaps

* The Food Bank and 211 give different meal seasons. This spec uses November to April, because the Food Bank page describes the running programme and the February weekly update fits both.
* Library summaries disagree about whether the present church was newly built or enlarged in the 1960s. The pages could not be opened, so the game makes no claim about the date.
* A redevelopment study exists, but no start of construction or closing date was found. Build the church as it stands today.
* No photograph of the hall interior, kitchen, meeting rooms or rear walls was found.

## Player experience

From the lawn in front, where William Street will run once the street items add it, the player sees a low stone front with a cross on a folded panel, a taller stone gable behind it and a long brown roof stepping down to the left. The lawn sign shows what is on this week. Open doors, lit windows, a printed notice and laid tables invite the player in, with no on-screen prompt.

On a Friday in November the lanterns beside the Hilliard Hall door come on at dusk. Through the glazed lights in the green doors the player can see rows of laid tables. Inside there are 64 places, a serving hatch open to the kitchen and trays on the counter. On a Tuesday the narthex doors stand open before noon, sandwiches are on sale in the hall and the sanctuary fills up for a short concert. On an ordinary Wednesday morning the office is open and the sanctuary is quiet and dim.

The player can sit in a pew or on a chair, climb to the balcony, pick up a hymn book, open the folding doors, take food that has been served and leave by any exit. They can also break in, smash a window, damage a door and find it still broken later. All of it uses the normal controls: WASD, Shift, Space, left click and E. The normal view is the chase camera in `src/camera.ts`, 4.85 m behind the player outdoors with a 55° vertical field, and 3.35 m behind with 68° indoors.

## Behaviour and numbers

### Coordinates

World positions are in metres east and south of the game origin, with height upwards. The building uses two local frames.

* **Hall frame (u, v)** has its origin at (1610.45, 976.50). The u axis is (0.61754, −0.78658), northeast along William Street. The v axis is (−0.78658, −0.61754), northwest into the site. World position = origin + u × U + v × V.
* **Sanctuary frame (l, e)** starts at the middle of the north wall, (1621.12, 908.36). The l axis is (0.2270, 0.9739), towards the street. The e axis is (0.9739, −0.2270), towards King Street. The sanctuary is 31.36 m long and 17.42 m wide.

Keep the 36 map corners within 0.05 m, apart from the courtyard. The outline lost that opening, but the aerial shows it. Cut a hole from u 18.0 to 21.0 and v 22.0 to 32.0 (30 m²). The final footprint is therefore 1,855.76 − 30.00 = 1,825.76 m².

### Reaching the site

`edgeRadius` in `src/geo.ts` ends the walkable world 1,471 to 1,493 m from `CENTER` in this direction. The church stands 1,835 to 1,915 m from it. Today `walk.go` throws `Unavailable destination`, the capture harness rejects the pose, and walking stops at the edge. Terrain, cover and map pages already exist here.

Milestone 1 blends the edge out to 1,930 m between the angles 0.464 and 0.548 rad, measured by `Math.atan2(v, u)` from `CENTER`. The weight is `smooth(.464,.476,a) * (1 - smooth(.536,.548,a))`, applied before the early return for `v > .31*u`. This opens about 52,500 m² of ground beyond 1,500 m. The width and reach are chosen to hold the church and its test poses. Also change:

* `tests/area.test.mjs` asserts a largest radius of 1,520.0001 m. Change it to 1,930.0001 m.
* `tests/streets.test.mjs` will report the two ends of Caroline Street North at (1538.71, 907.34) and (1533.99, 910.23) as abrupt. List those two as allowed until `road-network-geometry` extends the street.
* `src/hud.ts` draws a map half width of 1,687 m, but the new edge reaches 1,716 m east of `CENTER`. Set the half width to 1,883 m, which keeps the 167 m margin and draws the whole map about 10% smaller. Sample the outline finely enough to keep the new bump.
* `tools/city-region.mjs`, `tools/map.mjs` and `tools/surfaces.mjs` use the same edge, so a later rebuild will take in more map here.

`map-edge-and-beyond` will own how the edge looks. Until then the opened ground is plain lawn.

### Parts of the building

Heights are world heights. The ground beside the cross panel is −3.70 m. Heights marked estimated have an error of about 1 m, because they came from one photograph with a fitted camera.

| Part | Place | Roof and height | Basis |
|---|---|---|---|
| Sanctuary | l 0 to 31.36, e −8.71 to 8.71 | Gable, eave 3.90, ridge 10.10 (35.4°) | Outline sourced, heights estimated |
| Two transepts | l 8.23 to 19.24, 4.3 to 4.5 m beyond each side wall | Flat, top 3.90 | Outline sourced, height chosen to meet the eave |
| Narthex | u 29.55 to 45.78, front to the sanctuary south wall | Flat, flanks 4.50, cross panel 5.10 | Estimated. The west flank, u 29.55 to 35.45, is as wide as the east one and stands over the end of the link |
| Link | u 18.93 to 29.55, v 1.77 to 10.20 | Gable, eave 0.45, ridge 4.67 (45°) | Eave estimated, ridge from the span |
| Hilliard Hall | u −6.96 to 18.93, v 0 to 13.47 | Gable, eave 0.95, ridge 7.69 (45°) | Plan sourced, heights estimated |
| Hall entrance gable | u −6.96 to 0, front at v −1.53 | Cross gable, eave 0.45, ridge 3.94 | Plan sourced, height from the 6.97 m front at 45° |
| Kitchen lean-to | u −6.12 to 9.40, v 13.47 to 17.47 | Flat, top 0.55 | Chosen, to sit below the hall eave |
| Raised stair block | u 9.70 to 13.00, v 13.00 to 21.00 | Flat, top 3.30 | Shape from the aerial, height chosen |
| Middle block | u 13.00 to 31.50, v 10.20 to 17.70 | Flat, top 0.60 | Aerial, height chosen |
| North wing | u 21.00 to 31.50, v 17.70 to 35.60 | Flat, top 0.60 | Aerial, height chosen |
| Northwest wing | u 9.33 to 18.03, v 20.60 to 36.33 | Gable, eave 1.60, ridge 5.25 (40°) | Aerial, height chosen for two floors |

Where two parts overlap, clip the lower one against the higher wall. The hall owns its rectangle where it meets the middle block. Fill any remaining strip inside the map outline with the middle block at 0.60 m. No roof or wall may stay open. Outside walls end 0.30 m below the lowest ground beside them.

### Floors, ground and ramps

The land falls about 1.9 m across the site, from −2.49 m at the hall door to −4.38 m at the north. No page gives floor levels. Two main levels are chosen because they put every entrance within a few steps of the existing ground.

* Hilliard Hall, its porch and the kitchen have their floor at **−2.20 m**. The landing outside the hall door is at −2.67 m, so three risers of 0.157 m reach the floor. The photograph shows two or three steps.
* The sanctuary, narthex, link, middle block, north wing and lower northwest wing have their floor at **−3.30 m**.
* The offices are at **0.00 m** in the northwest wing. A stair in the raised block climbs 3.30 m in 20 risers of 0.165 m.
* The balcony floor at its front edge is at **−0.30 m**. A stair on each side of the narthex climbs 3.00 m in 18 risers of 0.1667 m.

The hall and link differ by 1.10 m. In the link, a landing covers u 19.10 to 20.60 at the hall level. From there a stair descends in seven risers of 0.157 m with 0.30 m treads. It covers v 4.50 to 7.50. A ramp runs along the street wall from v 2.10 to 3.30, at 1:12. It has a 9.00 m run falling 0.75 m, a level landing of 1.50 m and a 4.20 m run falling 0.35 m. The ramp takes 14.70 m, from u 20.60 to 35.30, and ends at the opening into the narthex. This gives a step-free way into the hall without a lift and agrees with the wheelchair tag on the map.

Add one grade patch, `churchGrade`, to the single list passed to `terrain.grade` in `src/layout.ts`. A second call to `grade` would erase every other patch. A `Grade` has `box`, `at` and `fine`, where `fine` is the number of facets along each 2 m terrain cell. Return 8 (chosen, 0.25 m facets) within 3 m of a door or path and 2 elsewhere in the box. Then repack the terrain pages with `tools/things/world-streaming/pack.mjs` and `queries.mjs`, or height queries there throw `Missing height query`. The patch box extends 12 m beyond the outline and must return the original height on and beyond its edge. Inside the outline it holds the ground at least 0.30 m below the floor. It also makes these outside changes:

* The two narthex doors stand at −3.75 and −3.69 m today, 0.45 and 0.39 m below the floor. Grade a path 2.0 m wide (chosen) at 1:20 from each door, running along the front. The ground falls away to the east and rises to the west, so the east path meets it after about 13.2 m and the west path after about 5.2 m. The planner computes the exact meeting points. The paths end in the lawn, because no sidewalk is mapped near the church yet.
* The ground at the mall door is −3.18 m, which is above the floor. Lower it to −3.32 m at the door and blend back over 3.0 m.
* Lower the courtyard from −3.16 to −3.35 m so water cannot run in.
* The kitchen door needs an outside stair. A 1.20 m landing and four treads of 0.28 m put its foot at u −8.44, v 15.5, where the ground is −2.94 m. The rise is 0.74 m, or five risers of 0.148 m.

### Entrances

| Door | World position | Leaves | Basis |
|---|---|---|---|
| Hilliard Hall | (1609.50, 980.18), facing (0.788, 0.617) | Pair, 1.83 × 2.13 m | Photograph and outline |
| Narthex east | (1634.88, 944.95) | Pair, 1.83 × 2.13 m | Chosen, because an OpenStreetMap path ends there and the front faces have no door |
| Narthex west | (1632.13, 948.45) | Pair, 1.83 × 2.13 m | Chosen for the same reason |
| Mall door | (1616.90, 941.50), u 31.50, v 16.54 | Single, 1.00 × 2.13 m, glazed | Door sourced, position chosen on the side facing the mall |
| Kitchen | (1594.50, 971.70) | Single, 0.91 × 2.13 m, steel | Chosen, for deliveries from the car park |
| Courtyard | u 21.00, v 27.00 | Single, 0.91 × 2.13 m, glazed | Chosen, so the courtyard can be reached |

The doors use panic bars inside, so anybody can always leave. The landmark register has one inferred entrance at a wall corner 3.5 m from the real hall door. Keep it out of the model and send the correction listed under Interfaces.

### Rooms

Clear sizes leave 0.30 m for outside walls and 0.15 m for inside walls. Capacities are sourced from the rental form. Places are chosen unless the table says otherwise.

| Room | Place | Capacity | What stands in it |
|---|---|---|---|
| Sanctuary | Whole sanctuary and transepts, sourced | 450 | Pews, chancel, balcony, organ, piano |
| Narthex | u 35.75 to 45.48, sourced | Not listed | Notice board, table, hymn book shelf |
| Hilliard Hall | u 0 to 18.60, v 0.30 to 13.17, sourced, with its porch | 325, or 216 dining | Folding tables, stacking chairs, upright piano |
| Kitchen | u −5.82 to 9.10, v 13.62 to 17.17 | Staff | Range, sinks, two fridges, steel tables, serving hatch |
| Link foyer | u 19.10 to 35.30, v 2.07 to 10.05 | Not listed | Stair, ramp, benches |
| Coat hallway | u 19.10 to 24.80, v 10.35 to 15.35 | Not listed | Coat racks, fire door |
| Washrooms | u 25.00 to 31.20, v 10.35 to 15.35 | Not listed | Two multi-stall rooms and one accessible room |
| Cross hallway | u 13.15 to 31.20, v 15.50 to 17.55 | Not listed | Mall door, notice board |
| Labyrinth Room | u 23.50 to 31.20, v 17.85 to 25.70 | 60 | Painted floor labyrinth, 5.5 m across |
| Chapel | u 23.50 to 31.20, v 25.90 to 35.30 | 60 | Small altar, 60 stacking chairs |
| Wing corridor | u 21.30 to 23.30, v 17.70 to 35.30 | Not listed | Windows onto the courtyard |
| Stair lobby and west passage | u 10.00 to 12.85, v 13.77 to 15.50, then u 11.55 to 12.85 to v 21.00, then v 21.00 to 22.20 across the northwest wing, then u 16.53 to 17.73 to v 29.45 | Not listed | Public way from the cross hallway to the classroom and parlour |
| Staff stair | u 10.00 to 11.20, v 15.50 to 20.82, 19 treads of 0.28 m | Staff | Locked door at its foot |
| Parlour | u 9.63 to 17.73, v 29.60 to 36.03 | 40 | Armchairs, side tables, bookcase |
| Classroom | u 9.63 to 16.38, v 22.35 to 29.40, 47.6 m² | 30, chosen | Tables, chairs, a whiteboard |
| Offices | Above the parlour and classroom | Staff | Desks, filing cabinets |

The full hall is 25.3 × 12.87 m, or about 325 m², if its porch end is counted. Its folding partition stands at u 0, separating the porch and coat area from the meal area. That line is chosen. The kitchen is 14.92 × 3.55 = 53.0 m². The rental form says 600 square feet, or 55.7 m². The 2.7 m² difference is the thickness of walls and the hatch counter, so do not enlarge the building to remove it.

**Sanctuary seating.** There are 14 rows with 12 seats on each side of a 1.50 m centre aisle, so 14 × 24 = 336. Each seat is 0.51 m wide and rows are 0.90 m apart. The rows start 10.50 m from the north wall. The transepts hold 2 × 24 = 48 and the balcony holds 3 × 22 = 66. The total is 336 + 48 + 66 = 450, equal to the published capacity. The seat width and row spacing are chosen to make it fit with side aisles of 1.10 m. The balcony covers l 26.00 to 31.06.

**Sanctuary form.** Dark laminated arches cross the room every 3.00 m, a chosen spacing near what the photographs show. Dark wood lines the ceiling between cream angled panels. The chancel covers l 0.30 to 8.50 and rises in three steps of 0.15 m. Vertical wood slats line it. A large pointed window of a robed figure fills the north wall between two side lancets. The main opening runs from −0.50 to 6.00 m in height and is 3.20 m wide. Both sizes are chosen from proportions in the photograph.

**Hilliard Hall form.** No photograph was found. An open timber roof is chosen because the ridge is 9.89 m above the floor and the outside is plainly a traditional gable. Use four dark trusses at 4.60 m spacing, cream plaster, a wood floor and brown radiators under the windows. Record this as chosen in the model manifest, so that a later photograph can replace it.

### Programme

Times are local. A dated exception always wins over the weekly rule.

| Use | When | Rooms open to the public | Setup |
|---|---|---|---|
| Worship | Sundays 10:30 to 11:30, open 10:00 to 12:30 | Sanctuary, narthex, hall | `clear` |
| Office | Monday to Thursday, 9:00 to 16:00 | Narthex, link, hallways, washrooms, courtyard, chapel, Labyrinth Room, parlour, classroom | `clear` |
| Noon concert | Tuesdays 12:15 to 12:45, open 11:30 to 13:15 | Sanctuary, hall, narthex, link | `lunch` |
| Evening group | Wednesdays 18:30 to 20:30, open 18:15 to 20:45 | Hall, chapel, link, hallways, washrooms | `meeting` |
| Choirs | Thursdays 9:30 to 19:00 | Narthex, sanctuary balcony | `clear` |
| Community meal | Fridays 14:00 to 19:30, meal 18:00 to 19:00 | Hall, link, hallways, washrooms | `dining` |
| Hall events | Saturdays 9:00 to 17:00 | Hall, link, hallways, washrooms | `meeting` |

The start times are sourced. The opening margins, the end of the evening group and the 19:30 close after the meal are chosen, so that people can arrive, leave and clear up. Leaving the empty meeting rooms unlocked during office hours is also chosen, so the player has a regular time to see them. Saturday holds a plain community event with no invented group name.

**Meal season.** Run every Friday from 6 November 2026 to 30 April 2027, which is 26 Fridays. Close on 25 December, 1 January and Good Friday, 26 March. That leaves 23 meals. At 904 meals a year the average is 904 / 23 = 39.3, which fits the Food Bank's figure of about 50. The three closures are chosen because they are public holidays. Outside those dates, repeat the same rule each year.

**Concerts.** Use dated Tuesdays from 15 September to 24 November 2026 and from 12 January to 16 March 2027. The autumn dates are sourced. The winter dates are chosen by repeating the 2026 winter series, which ran from 13 January to 24 March. It stops at 16 March so that 11 + 10 = 21 concerts, the number the church announced.

**Setups.** `clear` has the tables folded on two trolleys and the chairs stacked. `dining` has 8 tables of 1.83 × 0.76 m with 8 chairs each, or 64 places for about 50 guests. `lunch` has 6 tables, 36 chairs and one sales table. `meeting` has 60 chairs in rows and 2 tables. A `banquet` setup of 27 × 8 = 216 places exists for later events and proves the published dining capacity. It has 3 lines of 9 tables. Each line is 9 × 1.83 = 16.47 m long and fits the 18.60 m room. Aisles between table rows are at least 1.20 m wide.

A change falls due 45 minutes before the next use opens, chosen to leave time for laying tables. It happens only while no camera can see the hall and no body is inside it. If somebody stays in the hall, wait and try again every 10 s, a chosen interval that costs almost nothing. The old setup stays until then. Items that the player has moved go back to their racks at the next change, and broken items stay broken.

**Food.** The Friday menu is one main, a salad, a soup and a dessert, with a vegetarian and a gluten-free tray. At lunch, sandwiches cost $6 (egg, ham, salmon or tuna), and butter tarts, date squares and lemon squares cost $2. Coffee and tea cost $2 and pickles are free. Sales are cash only. A served Friday meal is free.

Use `FoodItems` from `food-and-drink-items` for each serving. Its `consumer` refuses any owner missing from the list in `src/things/food-and-drink-items/coverage.ts`, so milestone 4 adds `first-united-church` there. Today's catalogue has egg and tuna sandwiches and a Date bar, but no ham or salmon sandwich, butter tart, lemon square or pickles. Sell the egg and tuna sandwiches at $6, the Date bar at $2 as the date square, and coffee at $2. Leave each missing item off the table and the price list until that catalogue has it. Make the six Friday trays from existing plate, salad, soup, bowl and bakery items. Register prices with `registerPrices(seller, rows)` in `src/things/economy/prices.ts`, in cents (600 and 200), with tax marked `final`. The kitchen opens its hatch at 17:45 and closes it at 19:10, both chosen around the sourced meal hour.

### Doors, access and light

Public doors unlock and close with the table above. Kitchen, offices, balcony stairs and the staff stair are staff areas, but the passage beside the staff stair is public. The exception is that the balcony opens for worship and concerts. Everyone can walk outwards through every door at any time. A person inside at closing is not moved.

Inside lights in an open room come on 15 minutes before opening and go off 15 minutes after closing, chosen to cover preparation. The hall lanterns and narthex soffit lights are on from sunset until 23:00 and in the hour before sunrise when a use starts before 8:00. One corridor light and every exit sign stay on all night. Register the lights through `night-light-rendering`. It has no level for churches or halls today, so use 200 lx on the hall floor and 100 lx on the pew tops, chosen so that food and print are readable but the sanctuary looks calmer.

### Breakable parts and collisions

Collision must be the same at every detail level.

* **Walls.** Add each wall once to `physics.outdoor` with `line` or `box`. The solver in `physics-and-ragdoll` borrows those same grids, so a second copy would double every wall. Those grids have no remove method. To take a wall out, set `breached` to true on it and call `replaceWorld(id)` on the solver.
* **Floors, stairs, ramp and balcony.** `Physics.height` gives one height per point and cannot hold them. Register each as a static body with `PhysicsService.registerBody`. The player's `floorAt` in `src/things/player-controller/support.ts` finds such bodies, with a step limit of 0.2 m and a slope limit of 40°. The highest riser here is 0.1667 m and the ramp is 4.8°.
* **Being inside.** Only `Layout` buildings set `rooms.active`, so the game would treat a player in the church as outdoors. Milestone 1 supplies an inside state from the room list. It drives the indoor camera, `gfx.inside` and indoor sound, and calls `supply` in `environment-state` with exposure `inside`. Rain shelter is built from the terrain, `arch` and `site` groups in `src/main.ts`, so put the roof meshes in `site.group`.

| Part | Damage family | Result |
|---|---|---|
| Ledge stone, cast stone, concrete arches, cross | Masonry | Marks and chips, stays in place |
| Rendered wall over block | Masonry | Render flakes at `damaged`, wall stays |
| Inside partitions | Drywall in bays of up to 1.20 m | A bay can be opened, studs remain |
| Ordinary windows and door lights | Ordinary glass | Breaks at 20 damage points |
| Stained glass | Laminated glass, because it sits behind a protective pane | Breaks at 40 damage points, one panel at a time |
| Doors, pews, tables, chairs | Wood or metal by part | Uses the shared rules, each leaf or seat bay is separate |

Each window is a separate part per lancet. A chair is one loose body. A table has a folded and an open shape. Pews are fixed to the floor.

## States and edge cases

* **Loading.** Nothing blocks the first frame of the game. Until the outside is ready, the site is an empty lawn with the new grade. Publish walls, floors, collision and drawing in one step. If the player stands inside the outline at that moment, move them to the nearest clear point outside it and keep their direction. If publishing fails part way, mark the added walls `breached`, replace them in the solver, release the bodies, remove the meshes and leave the lawn. The grade is part of the map from startup, so it stays in every case.
* **A failed file.** Retry once after 2 s, chosen to pass a short network fault. If an outside file fails twice, draw the plain shell from `plan` with its real walls and roof colours. If an interior file fails twice, keep the outside, lock that room's doors and draw its windows with closed blinds.
* **Cancel and late results.** Each load has a number. A result with an old number is released and never shown.
* **Rooms not ready.** A door to an unready room stays closed. Ask for the room at 74 m, so that it is ready by 60 m.
* **Reload.** Damage, moved loose items, door state and the hall setup come back before the first visible frame. Setups are worked out again from the clock if the saved one is more than one use old.
* **Time jumps.** After a sleep or time skip, work out the current use once. Do not play the missed changes.
* **Early closing.** If the register closes the building, keep all exits working, switch off the public setup and leave served food until the next unseen change.
* **Two uses at once.** The rental form says several groups may share the building. Office hours and a concert can both be active. A room is open when any active use opens it. For the hall setup the order is `dining`, `lunch`, `meeting`, `clear`.
* **Full rooms.** Seats are reserved one at a time. When all are taken, a caller gets no seat and stands at the rear, clear of the exits.
* **Blocked exits.** Loose items may be pushed into a doorway. Setups never place an item within 1.20 m of an exit door.
* **Rain and snow.** Flat roofs drain to inside outlets. Pitched roofs shed snow at the eaves. Snow lies on the lawn, garden beds, parapet caps and lower side of the arches. The two narthex paths, the hall steps and the ramped path are cleared within 3 hours of the snow stopping, a chosen time that suits a caretaker with a shovel.
* **Seasons.** Planting follows the shared vegetation season. Garden beds hold vegetables from May to October and bare soil for the rest of the year.
* **Missing sign font or texture.** Show the plain cabinet with no text. Never show substitute letters.
* **Neighbour.** Number 20 is 3.5 m from the hall corner in reality and is absent from the game. Leave that strip empty.
* **Two views.** In split capture views, a room loaded for either view stays loaded for both.

## Interfaces

### What this item provides

Put code in `src/things/first-united-church/`, Blender sources and tools in `tools/things/first-united-church/`, and exports in `public/assets/things/first-united-church/`. Register the service as `first-united-church`.

* `plan(evidence)` returns parts, rooms, doors, stairs, sources and conflicts. It loads no files.
* `stage(plan, signal)` returns `ready`, `publish`, `rollback` and `dispose`.
* `room(id)` and `rooms()` return outline, floor height, capacity, zone (`public` or `staff`), doors and evidence label.
* `programme(instant)` returns active uses, open rooms and the next change. `between(from, through)` returns uses in order.
* `setup(room)` returns the current setup, its tables, seats, hatch and serving points. `requestSetup(owner, room, name, window)` lets a later item ask for one. It returns `accepted`, `waiting` or `refused` with a reason.
* `seats(room)` returns stable seat IDs with position and direction. `reserveSeat(owner, id)` returns a release function or nothing.
* `gather(place)` returns standing points for `hall-queue` (40), `hall-door`, `narthex` (30) and `front-path` (24). The queue is 40 points at 0.75 m along the hall wall and path, chosen to hold most of 50 guests on the church's own ground.
* `sign()` returns the lawn sign's text panel, its size and the current message.
* `subscribe(listener)` sends `ready`, `changed`, `failed`, `use-started`, `use-ended` and `setup-changed`. Catch each listener's error on its own. Listeners run after the change is complete, so a slow one cannot hold up a setup or a save.
* An unknown room, setup, seat or place name throws a `RangeError` that names it. Nothing is silently ignored.

`community-meals-and-food-banks` uses the queue, dining seats, kitchen points and serving hatch. `worship-and-congregations` uses the pew seats, chancel points, `narthex` and `front-path`. `church-and-school-letter-boards` may take over the sign panel. `places-of-worship` may reuse the pew, hymn book and stall models. Without them, the rooms still open, change setup and serve food, with no crowd of their own.

### What this item uses

* **Landmark register.** Read the place with `ctx.get<Landmarks>('landmark-register').get('first-united-church')`. Use `attach(provider, version, bindings)` to add the services `worship`, `office`, `noon-concert`, `community-meal` and `hall-event`. It needs a higher version on each call and returns a release function. Each service has its own `week` (seven entries, Sunday first), `season` and `exceptions`, and each needs a source `url`. Dates are fixed, so attach a new version each year to repeat the seasons. The meal has empty exceptions on its three closed Fridays. The concert runs from 2026-09-15 to 2027-03-16 with empty exceptions on the six Tuesdays from 1 December to 5 January.
* **Limits of `attach`.** It cannot replace the site's own inferred hours, Sunday 9:00 to 11:00, or add zones, entrances or roles. A service with hours but no route reports `route closed`. Give each service a main row with hours and no route, and a second row with a route other than the site's existing `entry` and `staff`. `status` returns nothing for an unknown service. This item's own programme decides doors and rooms, and the register only reports them.
* **Correction requests.** Report these to the register's owner in the milestone notes and do not edit its data here: the sourced opening hours, the real hall door, five more entrances, two storeys in one wing, and separate zones for the hall, sanctuary, kitchen and offices. Until then, this item's own room list decides access inside the building.
* **Asset pipeline.** Build and test with `node tools/things/asset-pipeline/asset.mjs build|check|review first-united-church/MODEL --out DIR`. Load with `readAsset` and `loadLevel`. The models are `stone-front`, `arch-bays`, `roofs`, `hall-front`, `sanctuary-kit`, `pews`, `organ`, `hall-kit`, `kitchen-fit`, `meeting-rooms` and `lawn-sign`. Each model must fit one of the pipeline's kinds, whose level 0 caps are 48,000 triangles for `body`, 32,000 for `section`, 8,000 for `prop` and 2,000 for `small`.
* **Material library.** Use its concrete, glass, metal, wood, fabric and brick families through `openMaterials` and `bind`. Add ledge stone, rough cast concrete, pebble-dash, painted render and metal tile with `registerFinish`.
* **Level of detail.** Register every bay with `registerPart` and every window and door opening with `registerOpening`. Load a room through its opening's own `prepare`, because `prepareViews` prepares every registered part in the world. Each lower level needs a `proof(view, part)`.
* **Interior shell kit.** Build walls, floors, ceilings and inner doors with `planShell` and `openShell`. The church has no `Layout` in the map, so the old `Interiors.load` path does not apply.
* **Landmark interior standard.** It has no spec yet. This item needs its public and staff boundary rule, plate sizes, stair and ramp rules, and washroom fittings. Until then, use this spec's values and the plate sizes in `room-plates`, kept in one file, `standard.ts`. `room-plates` only covers rooms in the campus registry, so draw the church's plates here.
* **Doors and movement.** Bind the outside doors with `bind(owner, revision, cuts, options)` in `exterior-door-family`, which passes them on to `door-handling`. Do not bind them to `door-handling` directly, because its one direct slot is already taken. Inside doors come from `interior-shell-kit`. Give `navigation` one network with `registerNetwork(owner, {revision, edges})` for the inside and the short outside paths. Use `registerGate` to close a gate when its door is locked, and let it stay open in the outward direction. `building-access-and-locks` has a spec but no code. When it arrives, give it the same open and closed decisions.
* **Clock and calendar.** Use `registerSchedule` in `game-clock`. `events-calendar` can move or cancel sessions it already knows but cannot take new ones today.* **Seats and people.** The player sits through `ActionPoint` rows in an activity's `points` grid, read by `src/actions.ts` and `src/life.ts`. Add the church seats there, and take them out when a setup changes. To test whether the hall is empty, check the player and the bodies in `crowd.selected`. Conversation works only with those bodies too, so this item adds no talking.
* **Damage.** Register each part with `registerPart` in `damage-model`. Name a known profile, because an unknown one only logs a warning and becomes masonry. Damage is saved through `save-state`, and the binding's `project` restores it.
* **Lawn sign.** `sign-face-generator` has a fixed set of road, park and campus signs, so draw this panel here with the item's own font atlas.
* **Other services.** Use `physics-and-ragdoll`, `environment-state`, `night-light-rendering`, `surface-weather-layer`, `economy`, `food-and-drink-items`, `resident-model`, `save-state`, `performance-budget` and `capture-harness`.

List only services that exist in `requires`. A missing required service, or any error thrown in `setup`, stops every feature and the map. `setup` must therefore return without waiting for files and turn its own failures into the fallbacks above. An error in `update` releases this item and everything that requires it, so catch errors there too. The host calls `update` only when time advances. Saving needs both `version` and `accepts`.

### What to keep, replace and delete

No building, tree, prop or parking record in the current map lies within 130 m of the church. The nearest building is 274 m away, the ION track 61 m, a path 77 m and Caroline Street South 93 m. The street items own adding William Street West, King Street and their sidewalks. Nothing is replaced or deleted. The shared changes are:

* the edge in `src/geo.ts`, with the two tests and `src/hud.ts` listed under Reaching the site;
* the grade list in `src/layout.ts`, called once in the `Plan` constructor, and the repacked terrain pages;
* the inside state read by `src/main.ts` and `src/camera.ts`;
* the owner list in `src/things/food-and-drink-items/coverage.ts`.

### Test controls

Register an adapter with `registerCapture('first-united-church', adapter)`. The harness accepts only `prepare`, `ready`, `target`, `observe` and `dispose`. The controls are therefore fields of `fixtures['first-united-church']`, which `prepare(params, seed)` reads: `placePlayer`, `hit`, `failAsset`, `holdAsset`, `setSetup`, `forceDetail`, `lightRoom` and `skipTo`. `observe(tick)` returns `readUse`, the player's floor height, the setup, seat counts and part states.

The same controls exist as functions on a `window.churchQA` object for steps that come after the start of a case. All of them work only on localhost with `?qa`, and an unknown field throws.

* `placePlayer(x, y, z, yaw, pitch)` sets the position, floor height and support together. Without support, the next snap update drops the player to the ground below the floor.
* `failAsset` rejects inside the item's own loader and sends no request, because the harness fails a case on any failed request or page error.
* `skipTo(instant)` calls the game clock's own `skip({owner, id, reason, untilMs})` and requires the status `complete`.
* `setSetup(name)` changes the hall at once, even when a camera can see it.
* Hits, skips and placements are not saved as fixtures. Only their normal results, such as damage, are saved.

## Coverage

* **The church at 16 William Street West.** One instance, with all 11 parts, courtyard, grounds and lawn sign.
* **The south end of Uptown.** The building is checked from the William, King and Caroline Street sides. Its short paths end in the lawn until the street items add the streets.
* **The hall and its uses.** Hilliard Hall has five setups. Meals, concerts, the Wednesday group, Saturday events and Sunday worship run from one timetable.
* **Rooms.** Every room on the rental form is included.
* **Conditions.** Day, night, rain, snow, damage, reload, failed files and three detail levels are covered.

## Art direction

### Outside

Colours are sRGB and were chosen by eye from the two photographs. Vary each stone within the stated spread, using a fixed seed from the part ID.

| Surface | Colour | Size and finish |
|---|---|---|
| Ledge stone | #B9AE98 with 15% #8F8B84, 10% #D3C9B4 and 6% #A98B88 | Courses 0.04 to 0.14 m high, stones 0.15 to 0.70 m long, 0.02 m of relief |
| Cast concrete arches and cross | #C9C3B4 | Rough, 0.18 m wide ribs, 0.12 m proud |
| Window panels | #DDD3B8 | Textured cream panels, faint light through at night |
| Pebble-dash | #B7AFA0 | Stones 4 to 10 mm |
| Render on the hall and link | #A9A79F | Hand trowelled, 3 mm of relief |
| Metal tile roof | #5B4334 | Tile courses 0.35 m, slight sheen |
| Parapet cap and fascia | #E8E6DF | Folded metal, 0.15 m deep |
| Hall doors | #24402F | Satin paint, white frame |

The front has a shallow folded panel in the middle, 4.45 m wide, with a flank on each side. The panel's middle fold projects 0.30 m, a chosen depth that gives the shadow line seen in the photograph. The cross is about 5.1 m tall and 1.6 m wide. Its foot is 2.8 m above the ground and its arm is 1.0 m below its top. These sizes are estimated.

Each flank has three interlaced pointed arches at a spacing of 1.45 m. On the 5.90 m flank, 3 × 1.45 = 4.35 m, which leaves 0.775 m of stone on each side. The overlaps form narrow lancets, and two on each flank are glazed. The sanctuary side walls carry eight arches at 12.12 / 8 = 1.515 m. Their tops rise 0.25 m above the eave and make its scalloped edge. No rear wall was photographed, so use plain stone on the sanctuary and render on the wings. Give the wings windows of 1.20 × 1.20 m at about 2.4 m spacing.

The hall doorway has a round moulded stone arch. Its carved panel reads "THAT THEY ALL MAY BE ONE" above "HILLIARD HALL". Cut the letters 5 mm into the stone. A black lantern hangs on each side. The small window beside it has diamond leading and a stone surround with alternating blocks. Its centre is at u 2.0 on the street wall, chosen to match its place beside the porch in the photograph. A corner stone stands to the right of the door. Its full text cannot be read, so leave it worn and blank.

The lawn sign stands at (1647.3, 929.2), about 1.9 m wide and 1.8 m tall, both chosen from the photograph. It has a white cabinet with a curved top, a red and dark crest, the words "First United Church" and a dark panel with amber text. The panel takes its message from the timetable, for example "NOON CONCERT TUES 12:15" or "FRIDAYS AT FIRST 6 PM". Two clipped evergreens flank it. Do not add the crest's real artwork without permission. Draw a simple flame and shield shape instead.

Plant the front with one dark-leaved tree, two green trees, low shrubs and grasses, all clear of the paths and the cross. Put the two raised garden beds at (1570.6, 952.5) and (1572.3, 955.7).

### Inside

The sanctuary is warm and dim: dark arches, blond pews, red hymn books, a mauve-red carpet (#7D4650) and hanging lanterns in red, blue and yellow glass. The organ stands on the balcony with gilded carved panels on two posts. Two projection screens flank the chancel. A grand piano stands at the front. A photograph shows peeling paint high on one wall, so put one patch of about 1.2 m² there.

The hall and meeting rooms look used but cared for. Show scuffs at chair height, worn varnish along walking lines, mixed chair colours, taped notices with generic text and steam radiators. Room plates are small, as set by `room-plates`. All text belongs to a real object.

Do not make unique artwork for posters, hymn pages or banners that copies a published work. Use short original text. Show no real person's face or name.

### Sound

Each room uses the shared room acoustics. The sanctuary has a longer echo than the carpeted chapel, set from its volume and surfaces. Concert music comes from the owner of that performance. Until then the only sounds are doors, radiators, kitchen equipment and footsteps.

### Reduced detail

Level 1 keeps every arch rib, lancet, cross edge and roof line, and moves stone relief into the normal map. Level 2 keeps the outline, arch pattern, cross and window colours. The change must not be visible. At its switch distance, each lower level must match level 0 with a difference of at most 1 of 255 in each colour channel, and with the same covered pixels. When a level fails this, switch further away. Batch per bay, because a batch falls back to level 0 when its parts choose different levels.

### Budgets

These budgets cover only this item, inside its worst normal view. They are chosen so that the laptop time is about a tenth of a 16.7 ms frame and the phone time is under a tenth of a 33.3 ms frame. The rest of Uptown must still fit.

| Device | Triangles | Draws | CPU and GPU time added, 95th percentile each | Memory |
|---|---|---|---|---|
| Laptop | 140,000 | 44 | 1.6 ms | 40 MiB |
| Phone | 60,000 | 22 | 2.4 ms | 20 MiB |

Use at most four texture sets of 1024 pixels on a laptop: 4 × 4.194 = 16.8 MB. On a phone use the 512-pixel sets: 4 × 1.049 = 4.2 MB. Pews, chairs and arch ribs are instanced. The performance ledger has no scene for this place. All numbers in the table are chosen and nothing has been measured here. Milestone 5 must first measure the empty site and add the views `church-front`, `church-hall` and `church-nave`.
## Milestones

```json
[
  {
    "title": "Plan the building and add a solid shell with walkable floors",
    "goal": "Extend the walkable edge to the site, save the dated outline, and deliver the planner, 11 massing parts, courtyard, grade patch, plain walls and roofs, stairs, ramp, door openings, collision, the inside state, the check tool with its test controls, and safe loading and failure handling."
  },
  {
    "title": "Finish the outside, doors, grounds and lawn sign",
    "goal": "Add ledge stone, interlaced arches, the cross, the Hilliard Hall doorway, all windows and doors, roofs, paths, planting, garden beds, the lawn sign, breakable glass with saved damage, and the weekly programme as far as it opens and locks doors and rooms."
  },
  {
    "title": "Build the sanctuary, narthex and meeting rooms",
    "goal": "Furnish the sanctuary with 450 seats, balcony, organ and chancel, then the narthex, link, chapel, parlour, Labyrinth Room, classroom, offices and washrooms, with plates, access zones and seats."
  },
  {
    "title": "Open Hilliard Hall and run meals and events",
    "goal": "Build the hall and kitchen, the five setups, the programme's setup changes, season and exceptions, food and prices, register services, queue points and hooks for later items."
  },
  {
    "title": "Match reduced detail, weather and night, and prove the cost",
    "goal": "Deliver levels 1 and 2 that match full detail, rain, snow, night light and lasting damage, and meet the laptop and phone budgets from every view."
  }
]
```

## Acceptance checks

### Common setup

The places and expected numbers below were worked out from the map, the terrain grid and the code with Node scripts. Nobody has run them in the game. If a camera position proves blocked or wrong, correct the spec instead of searching for another point.

None of these checks can be set up today, because the site is outside the walkable edge and no part of the church exists. Milestone 1 delivers the edge, the controls and `node tools/things/first-united-church/church.mjs check --case N --out DIR`. Run it on Ralph, the project's Apple silicon Mac mini, from localhost with `?qa`, empty saves, 1,440 × 900 pixels and scale 1. Unless a check says otherwise, use `when: "2026-10-06T13:00:00-04:00"`, `seed: 37` and `sky: "Clear"`. The harness reads these case fields; replacing `Date.now` alone does not set the game clock. A case has one date, so a check with two dates runs two cases.

Wait for `body.ready`, zero loading opacity and the item's `ready` event. Then call `walk.freeze()` and `walk.controls.clear()`, await `walk.go(east, south, yaw, pitch)`, and call `walk.update(0, true)` and `walk.render()`. For an inside player pose, use `placePlayer` last and do not call `walk.update(0, true)` after it. The harness field `level` works only for `Layout` buildings, so it cannot be used here. While frozen, advance time with `walk.step(1/60)`, because a zero-length update does not run the item's `update`. Yaw is `atan2(camera east − target east, camera south − target south)`. Positive pitch looks down. Fixed cameras use the order east, height, south and a 56° vertical field. Show the normal view at 0 s, the wide view at 1 s and the edge view at 2 s. The first input comes at 3 s, with one more each second.

* **A, normal view from William Street.** `walk.go(1654, 958, 1.0765, 0)`, 21.92 m from the cross panel. Ground is −4.01 m.
* **B, wide view.** Camera (1690, 30, 1000), yaw 0.9518, pitch 0.3230, looking at (1617, 0, 948).
* **C, hall door.** `walk.go(1614.2, 983.9, 0.9013, 0)`, 5.99 m from the door. Ground is −2.63 m.
* **D, King Street side.** `walk.go(1660, 915, 2.0899, 0)`. Ground is −5.00 m.
* **E, Caroline Street side.** `walk.go(1575, 935, -1.9513, 0)`. Ground is −3.77 m.
* **F, roof view.** Camera (1580, 45, 1000), yaw −0.5880, pitch 0.6940, looking at (1610, 0, 955).
* **G, nave.** Camera (1626.68, −1.70, 932.22), yaw 0.2290, pitch −0.0881, looking at the chancel.
* **H, hall.** Camera (1606.08, −0.60, 971.16), yaw −0.6658, pitch 0, looking along the hall.

Fixed cameras in B, F, G and H keep the player at A. A, C, D and E use the chase camera, which sits behind and above the player.

### Checks

1. Milestone 1 uses A, B and F. Plan twice, the second time with the outline reversed, and require identical part IDs. Require a footprint of 1,855.76 − 30.00 = 1,825.76 m² within 0.5 m². In B, project these roof points and require each within 4 pixels: sanctuary ridge north (987, 328), sanctuary ridge south (855, 369), hall ridge southwest (397, 393), hall ridge northeast (644, 396) and cross panel top (833, 446). In F, require every roof closed and the courtyard open. Also walk from A to C and require no stop at the old edge, and require `tests/area.test.mjs` and `tests/streets.test.mjs` to pass with the changes listed above.

2. Milestone 1 uses C, H and an edge pose at (1636, 945.9) outside the narthex east door. In the plain shell, sweep a capsule with a radius of 0.29 m and a height of 1.74 m, with door openings clear. From C, walk to the hall point (1608.85, 967.64), through the link, down the ramp and out at the narthex. Require floor heights of −2.20 m and −3.30 m within 0.01 m, and a ramp fall of 0.75 + 0.35 = 1.10 m. Repeat with the solver body and require the same route. A sweep through any solid wall at 1 m spacing must be stopped.

3. Milestone 1 uses A, B and an edge pose at the mall door, (1618.2, 940.6). Read the ground at 1 m spacing on the edge of the grade box and require the original height within 0.001 m. Require ground no higher than −3.60 m under the lower floors and −2.50 m under the hall. Require −3.32 m within 0.02 m at the mall door. With `holdAsset`, use `placePlayer` on the lawn at (1622.18, 952.65), inside the link outline, and release the asset. Require the player outside the outline and not falling. With `failAsset`, require the plain shell after one retry at 2 s and no error in the console.

4. Milestone 2 uses A, B, D and a fixed 56° camera at (1654, −2.39, 958) with yaw 1.0765 and pitch 0, 1.62 m above the ground of A, with the player moved to D and out of its view. In the fixed camera, require the top of the cross panel at pixel (719, 161) and its base at (719, 501), each within 6 pixels, because the panel's fold may move the edge. Count three arches on each flank with a pitch of 1.45 m, and eight on each sanctuary side wall with a pitch of 1.515 m, within 0.01 m. Require 4 glazed lancets on the front. Compare the picture beside the 2025 photograph and record any difference in the order of parts.

5. Milestone 2 uses C, B and an edge camera at (1609.97, 0.30, 980.55) with yaw 0.9065 and pitch 0, 0.60 m from the carved panel. Require both lines of the inscription to be spelled correctly and cut 5 mm deep. For the door test use `placePlayer` at (1610.45, −2.67, 980.92) with yaw 0.9065, on the landing 1.2 m from the door, and press E at 3 s. At 13:00 on 6 October the concert is over but the building stays open until 13:15, so the door must open. Load the same view at 03:00 and require it to stay locked from outside and open from inside.

6. Milestone 2 uses A, E and an edge pose at (1612.87, 975.85) with yaw 0.9053, 1.5 m from the small leaded window. At 3 s use `hit` with 19 points and require floor(19 / 0.2) = 95 points lost and a pane that is still there. In a fresh case use 20 points and require 100 lost, a missing pane and a frame that remains. Hit stained glass with 39 and then, in a fresh case, 40 points. Require floor(39 × 2.5) = 97 and 100 lost. Flush the save, reload the page in the check tool with the same storage and without the `hit` fixture, and require the same state before the first visible frame.

7. Milestone 3 uses G, B and an edge camera on the balcony at (1627.70, 1.35, 936.60) with yaw 0.2290 and pitch 0.12. Count 336 pew seats below, 48 in the transepts and 66 on the balcony, or 450. In G, require the chancel window centred on x = 720 within 6 pixels, with its top at y = 259 and its base at y = 482, within the same limit. Reserve every seat, ask for one more and require none. Release one and require that same ID.

8. Milestone 3 uses G, F and an edge pose in the wing corridor at (1608.61, 946.45). Walk from the narthex to the chapel at (1603.44, 936.03), the Labyrinth Room at (1610.13, 941.28), the parlour at (1592.95, 945.35), reached by the west passage, and the washroom at (1617.63, 946.54). At 13:00 on this Tuesday the office hours keep all of them open. Require every plate to match its room and every passage to be at least 1.10 m wide. The player has no staff role, so the door at the foot of the staff stair must refuse them. Then use `placePlayer` on the stair side of that door, climb 20 risers to the offices at 0.00 m within 0.01 m, come back down and leave through the door.

9. Milestone 4 uses C, H and an edge camera at (1604.66, −0.60, 966.87) with yaw 0.9070 and pitch 0, facing the kitchen hatch, on `when: "2026-11-06T18:15:00-05:00"`. Require the `dining` setup with 8 × 8 = 64 places, an open hatch, six food trays and 64 − 50 = 14 free seats after 50 reservations. Require every aisle to be at least 1.20 m wide. Use `placePlayer` at the first serving point that `setup` returns, press E to take one served meal and require a price of $0. Set `banquet` with `setSetup` and require 27 × 8 = 216 seats with clear exits.

10. Milestone 4 uses A, H and the hall door, in separate cases for each date. At 12:20 on Tuesday 6 October 2026 require an active concert, an open sanctuary and the `lunch` setup, with an egg sandwich at $6, the date square at $2 and no item on sale that the food catalogue lacks. At 18:15 on Friday 30 October require no meal. Require a meal on 6 November and 30 April 2027, and none on 25 December, 1 January, 26 March or 7 May. Count 23 meals and 21 concerts in the season with `between`. Require the register's `status` for `community-meal` and `noon-concert` to be open while that use is open and not open at the other times.

11. Milestone 4 uses H, B and a player put by `placePlayer` at (1615.96, −2.20, 958.58) in the hall. H is a camera that sees the hall, so take its picture in a separate case; the timed case below uses the player camera only. Start at 13:15 on Friday 6 November, when the setup should change to `dining` for the 14:00 opening. While the player is in the hall, require no moved table for 60 s. Then use `placePlayer` at (1660, −5.00, 915) with yaw −1.0517, facing away from the church, and require `setup-changed` within 10 s plus one frame. Use `skipTo` for Saturday at 10:00. Require one change to `meeting` and no replay of missed changes.

12. Milestone 5 uses A, B, D, E and G. At each pose take one picture with `forceDetail(0)` and one with normal selection, with the same time and seed. Require a difference of at most 1 of 255 in each colour channel for every pixel, and the same covered pixels. Repeat at 20, 40, 60, 74 and 120 m from the cross panel along the line from the panel through A, using fixed cameras 1.62 m above the ground.

13. Milestone 5 uses A, C and H for weather and night. Run `when: "2026-11-06T18:15:00-05:00"` and require lit lanterns, light in the hall windows, tables visible through the door glass and exit signs lit. Apply pins of `{precipitation:'rain', rateMmH:10}` and require wet stone, dry floors inside and no water in the courtyard doorway. In a January case, use `{snowDepthM:0.10}` and require snow on the caps, lawn and garden beds, and none inside.

14. Milestone 5 uses A, G and H for cost. Add the cases `church-front` (A), `church-nave` (G) and `church-hall` (H) to the performance tool, each with 720 ticks, and ignore the first 120. Run `tools/things/performance-budget/probe.mjs`, whose `paired` function takes three pairs with and without the item in fresh pages. Record the empty site first. Require at most 140,000 triangles, 44 draws, 40 MiB of graphics memory and 1.6 ms of the item's own CPU time at the 95th percentile. The tool has no GPU timer, so compare the 95th percentile frame interval of the two halves instead and require a rise of at most 1.6 ms, or 2.4 ms on the phone profile. With the phone profile require 60,000 triangles, 22 draws, 2.4 ms and 20 MiB. Ralph only emulates a phone, so label that result as emulated. Then walk from A to the hall and back five times. Require no frame over 50 ms caused by loading, and memory back within 1 MiB of the first return.

## Out of scope

* Guests, volunteers, donations and the player's jobs at the meal belong to `community-meals-and-food-banks`.
* Congregations, clergy, services and conversations after worship belong to `worship-and-congregations`.
* Concert performers and music belong to the items that own live performance.
* A shared editor for lawn sign letters belongs to `church-and-school-letter-boards`.
* The other churches of Waterloo belong to `places-of-worship`.
* The mall, 20 William Street West, Brewmeister Green, the bus stops and the private car park's vehicles belong to their own items.
* The proposed redevelopment is not built until it has happened.
* Changing the landmark register's data, the events calendar or the shared interior rules is a request to their owners.
