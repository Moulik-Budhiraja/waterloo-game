# Knox Presbyterian Church

## Summary

This item replaces a flat beige block at 50 Erb Street West, on the corner of Caroline Street, with the real 2011 Knox Presbyterian Church: tan panel walls, a white roof that rises to a point over the corner, two different Celtic crosses and a glazed entrance on Caroline Street. Players can walk up the steps or the long ramp into a double-height atrium and then into the sanctuary, with its curved white ceiling, blue pews and wood chancel. The hall, corridors and one upstairs room can also be entered at stated times. The church opens for its real Sunday service and weekday office hours. Other items can use its seats, doors, routes and service times.

## References

The sources in the first list were opened on 24 December 2026. The benchmark screenshots were not opened.

### Sources and what each one gives

- **Church history page**: https://knoxwaterloo.ca/history. Undated page. It dates the new building to 2011.
- **Church home page**: https://knoxwaterloo.ca. Live page. Worship is on Sunday at 10 a.m., in person and livestreamed. The office is open Monday to Thursday, 9 a.m. to 4 p.m.
- **Church facilities page**: https://knoxwaterloo.ca/facilities. Undated page with 34 captioned photographs of the rooms and lift. The main source for the interior.
- **Church parking page**: https://knoxwaterloo.ca/parking. Undated page. The lot is entered from Dupont Street.
- **Blackwell Structural Engineers**: https://blackwell.ca/portfolio/project/knox-presbyterian-church. Completed 2011, 24,000 square feet (about 2,230 m²), architect Baird Sampson Neuert, inverted bowstring roof trusses. Its photograph of a service shows the whole sanctuary from above.
- **Wikimedia Commons, 28 May 2026**: https://commons.wikimedia.org/wiki/File:Knox_Presbyterian_Church_-_Waterloo,_ON.jpg. CC BY-SA 3.0. The newest view, from the junction. It shows the roof point, the recessed corner, the rust cross, the ramp and the entrance.
- **Wikimedia Commons, 22 June 2012**: https://commons.wikimedia.org/wiki/File:This_is_Waterloo_-21_-_Knox_Presbyterian_Church_(7426397384).jpg. CC BY 2.0. The Caroline Street side at dusk. The measured heights come from this image.
- **Wikimedia Commons, 5 June 2012**: https://commons.wikimedia.org/wiki/File:This_is_Waterloo_-_-16_-_Art,_Science,_Religion,_and_Education..jpg. CC BY 2.0. A raised view of the roof, the Erb Street side and the north-east windows.
- **Aerial, 17 May 2026**: https://commons.wikimedia.org/wiki/File:Uptown_Waterloo_(Aerial)_-_Waterloo,_ON.jpg. CC BY-SA 3.0. The building and its neighbours.
- **OpenStreetMap way 43250652, version 15**: https://www.openstreetmap.org/way/43250652. The outline, as stored in `public/assets/campus.json`.

No floor plan was found, so interior positions come from photographs and the outline and are labelled inferred.

### Benchmark

Grand Theft Auto V is the benchmark in [the direction](../direction.md). Study its [official screenshots](https://www.rockstargames.com/V/screenshots) for glazed rooms seen from the street at dusk. No footage was timed, because this item adds no player move.

### Corrections to the wishlist entry

- The address is 50 Erb Street West, but the main entrance is on Caroline Street North. Build the entrance there.
- CIGI is diagonally across the junction, the library is north-east beyond Dupont Street, and the Clay and Glass Gallery is directly across Caroline Street. Keep all three where the map has them.

### Current game

- Block 43250652 in `public/assets/campus.json` is one flat extrusion, 10.15 m high on a base of −4.92 m, with three levels. The real building has two: its lift sign reads "ROOMS 200-206 2nd Floor".
- The block has no `visit` flag, so it has no interior and no public door. Its generated front is at (1379.34, 592.88), on the Erb Street side. No approach reaches the real entrance.
- The landmark register's `knox-presbyterian-church` record has one storey, an inferred main door at the south corner of the outline, inferred hours of Sunday 09:00 to 11:00 and a `caretaker` role. All but the role are wrong.
- The parking lots 405997272, 405997273 and 405997274 are already mapped north-east of the building. Keep them.
- The outer edge of the playable world crosses this site. The far side of Erb Street and the ground beside the building's east corner are outside it.
- `src/city-gallery-plan.ts`, `src/city-gallery-shell.ts` and `tools/city-gallery.mjs` show the pattern to follow for one hand-built city landmark. [CIGI Campus](cigi-campus.md) uses the same pattern next door. In that pattern, real doors, rooms and floor heights exist only once the block has `visit`. Milestones 1 and 2 have no `visit`, so this item needs its own test by block number for the approaches and locked doors.

Specs read: [landmark-register](landmark-register.md), [asset-pipeline](asset-pipeline.md), [material-library](material-library.md), [level-of-detail](level-of-detail.md), [landmark-interior-standard](landmark-interior-standard.md) and [places-of-worship](places-of-worship.md).

## Player experience

From the junction the player sees a thin white roof rising to a sharp point overhead. Its smooth underside throws a slanting shadow across the tan walls. A narrow wall stands at the corner like a fin, with a deep shaded pocket behind it. A rust-brown Celtic cross stands out from the Erb Street wall.

Along Caroline Street four tall dark window strips step down with the roof, then a two-storey glass wall with a low dark-framed entrance in front. Wide steps from the sidewalk and a long ramp from the junction reach the same landing. On the last tan wall a second cross glows with white light after sunset.

Inside is a tall, bright atrium with a polished concrete floor, a yellow-green wall and old oak pews. Ten stained-glass panels hang above a folding wood partition. Tall glass slots already show the sanctuary.

In the sanctuary the white ceiling hangs in one long curve, cut by thin black lighting slots. Daylight falls onto pale wood pews with blue cushions. At the far end a slatted wood screen stands above a blue-purple wall. The player can sit in any free pew. Footsteps ring for a moment.

On a weekday the church is quiet, with one person in the corridor. On Sunday the doors open half an hour before worship and the hall opens afterwards. At other times the doors rattle and stay locked, but real glass shows the real atrium.

A good version is recognised from the roof alone, and its curve is the same inside and outside. A bad version has a flat or simply sloped roof, one cross copied twice, a door on the wrong street, mirror windows or pews too close to walk between.

## Behaviour and numbers

### Evidence labels

"Observed" means read from a source. "Derived" means calculated from a photograph or the map, good to about 0.25 m. "Inferred" means estimated from photographs without a scale, good to about 1 m. "Chosen" means no source gives a value. Record one label for every part in the plan file.

### Site frame

Every plan position uses one frame. The origin is the south corner of the outline, where the two street fronts meet. `u` runs north-west along the Caroline front. `v` runs north-east into the site, along the Erb front.

- east = 1365.84 − 0.5221u + 0.8529v
- south = 601.42 − 0.8529u − 0.5221v

The directions come from the outline edge between (1365.84, 601.42) and (1347.50, 571.46), 35.13 m long. Heights are metres above the ground floor, which stays at the block's present base of −4.92 m, unless they are ground levels.

### Outline and levels

Milestone 1 gives the block this ring in u, v: (0, 0), (0, 0.4), (4.0, 0.4), (4.0, 2.2), (1.2, 2.2), (1.2, 4.5), (0, 4.5), (0.47, 32.35), (21.30, 32.54), (21.26, 35.21), (37.17, 35.36), (37.20, 32.68), (44.04, 32.75), (52.12, 1.36), (40.60, −1.03), (28.0, −2.5), (28.0, 0). Only the recessed corner and the entrance pavilion differ from the map.

The block has two levels. The second floor is at 3.90 m, chosen because it matches the derived top of the pavilion's dark roof band. The block height becomes 10.92 m, the top of the roof point.

### Heights read from the 2012 photograph

A camera fitted to the dusk photograph gives these derived heights.

| Feature on the Caroline front | Position u | Height |
|---|---|---:|
| Wall top, south corner | 0 | 9.63 |
| Wall top at the strip nearest Erb | 5.35 to 8.60 | 9.52 |
| Second strip | 12.86 to 15.92 | under the roof |
| Third strip | 19.96 to 22.75 | under the roof |
| Wall top at the strip nearest the atrium | 26.33 to 29.04 | 8.17 |
| Atrium glass, right and left ends | 32.6 and 39.2 | 7.64 and 7.13 |
| Hall wing wall, atrium end and west corner | 40.60 and 52.12 | 6.64 and 5.97 |
| Pavilion glass head and roof band top | 28.0 | 3.11 and 3.94 |

### The roof

The main roof is one curved sheet. Its underside, S, in metres above the floor is

S(u, v) = 9.98 − 0.070u − ½(1.8 − 0.030u)(1 + cos(π(v − 9.75) / 12.25))

for v from −2.5 to 22. The slope and curve fit the heights above, and the 1.8 m sag is inferred from the raised photograph. The roof is a chosen 0.60 m thick.

- At the south point (−4.8, −2.5) the cosine term is zero: 9.98 + 0.336 = 10.32 m, and the top is 10.92 m, within 0.25 m of the photograph's 10.68 m.
- At (0, 0) S is 9.80 m against 9.63 m measured, and at (32.6, 0) it is 7.62 against 7.64. The largest difference along the front is 0.23 m, at (27.7, 0).
- At (0, 9.75), S is 9.98 − 1.80 = 8.18 m. At (53.1, 9.75) it is 9.98 − 3.717 − 0.207 = 6.06 m, above the hall wing's 5.97 m wall.

The roof edge in plan runs through (−4.8, −2.5), (53.1, 0.2), (53.1, 22.0) and (−4.8, 22.0). Clip the formula to that shape. Walls below the roof end at S, not at the measured number, so no gap appears. The upper surface is white with a dark ribbed field from u −3.5 to 10, v 2 to 18, as the 2012 photograph shows.

The roof also carries a mesh-screened plant area 14 m long, 4 m wide and 1.8 m high, centred at (34, 14), five short vents and twelve thin rods 1.0 m high along its edges. Their positions and sizes are inferred.

The low roof over the north-east rooms is white and flat at 7.60 m, inferred from the raised photograph. The high roof is joined to it by a tan wall at v 22.0. Four sloped window bays, each 2.4 m wide, stand in that wall with centres at u 9, 14, 19 and 24. The low roof over the hall wing is flat at 5.60 m behind its wall tops. A band of dark vents and glass fills the gap between those wall tops and S.

### The walls

- **Panels:** tan panels in rows 0.60 m high, because the hall wing shows ten rows in about 6 m. Panels are 3.0 m long, with dark open joints 12 mm wide, chosen. They stand on a pale concrete base from the ground up to height 0.
- **Window strips:** dark metal frames from height 0.15 to S − 0.05. Glass fills 0.15 to 3.04, 4.03 to 5.40 and 7.53 to the top, with dark panels between. At the strip nearest the atrium, the top glass starts at 6.60 m. For the two middle strips, interpolate that sill by u, which gives 7.20 m at u 14.4 and 6.88 m at u 21.35.
- **Atrium glass:** u 32.6 to 39.2, from 3.94 m to S, in twelve equal lights with one horizontal bar at 5.6 m.
- **Entrance pavilion:** between the front edge (28.0, −2.5) to (40.60, −1.03) and the main wall. Clear glass to 3.11 m, then a dark metal band to 3.94 m. Its doors are in the end wall at u 28.0, facing the junction.
- **Recessed corner:** the fin is 0.4 m thick and stands at v 0 to 0.4. The pocket behind it reaches u 4.0. A glass slot 0.7 m wide stands at u 1.2, v 3.8 to 4.5, from 0.15 m to 7.4 m.
- **Erb front:** tan wall from v 4.5 to 32.35, 7.60 m high. A dark clerestory fills the gap from 7.60 m up to the main roof for v 4.5 to 22.
- **White box:** v 17.0 to 20.6, projecting 1.2 m, from 1.50 to 7.95 m, with one window 2.6 m wide in four panes. A glazed exit door 0.95 m wide and 2.05 m high stands beneath it at v 18.8, with its sill at −0.60 m. All inferred from the raised and junction photographs.
- **North-east side:** upper windows 3.2 m wide and 1.7 m high with sills at 5.0 m, seven of them, one for each upper room. Lower windows of the same width line up with them.
- **Rear door:** a glazed pair at (38.6, 32.6), 1.80 m clear, level with the parking lot. The surveyed ground there is −4.93 m, 0.01 m below the floor. Its position is inferred.

### The two crosses

Both have a ring around the crossing, but they are different objects.

- **Lit cross on the hall wing:** dark metal, centred at (49.27, 0.76), from 1.94 to 5.37 m high, with the ring centred at 4.52 m. The ring is 1.10 m across and the arms span 1.66 m, inferred. It stands 0.10 m off the wall. White light shines onto the wall behind it in a band 0.18 m wide, from sunset to a chosen 23:00.
- **Rust cross on Erb Street:** weathered brown steel, centred at v 6.0, from 2.75 to 6.75 m high, with the ring centred at 5.75 m. The ring is 1.30 m across and the arms span 1.90 m. It stands 0.30 m off the wall and has no light, so it casts a clear shadow at midday. Its dimensions are inferred.

A narrow window, 0.50 m high with its sill at 0.90 m, runs along the hall wing from u 47.4 to 41.55, both derived.

### Steps, ramp and grounds

The surveyed ground falls to −6.60 m near the south corner, 1.68 m below the floor.

- **Landing:** u 24.5 to 28.0, v −4.0 to 0, level with the floor.
- **Steps:** u 25.0 to 28.0, from v −4.0 down to −6.31. Eight risers of 0.149 m make 1.19 m, and seven treads of 0.33 m make 2.31 m. The ground at the foot is −6.11 m, and −4.92 − 1.19 = −6.11.
- **Ramp:** centre line v −2.2, 1.5 m clear width, from u −3.0 to the landing at u 24.5. The rise is 6.56 − 4.92 = 1.64 m. Three sloped runs of 8.167 m and two level rests of 1.5 m make 27.5 m. The slope is 1.64 / 24.5 = 6.7 percent. This exceeds the interior standard's 6 percent, because the photographed ramp starts and ends here.
- **Rails:** grey metal, 0.92 m high, on both sides of the ramp and steps. The ramp's outer edge has a concrete kerb 0.10 m high.
- **Terraces:** three pale concrete tiers, u 28.5 to 40.0, each 0.40 m high and 1.2 m deep, stepping down from v −3.4. Low planting fills the back 0.4 m of each. A person can sit on them.
- **Church sign:** a tan base 1.6 m wide, 0.5 m deep and 1.7 m high at (−2.5, −5.0), with a dark panel facing the junction. The chosen text is "Knox Presbyterian Church", "50 Erb Street West" and "Worship Sunday 10:00 a.m." in letters 0.12, 0.07 and 0.07 m high. The entrance glass carries "KNOX CHURCH WORSHIP 10:00AM", as photographed in 2012.
- **Erb exit:** three risers of 0.15 m lead from a landing at u −1.5 to 0, v 17.6 to 20.0, down to the lawn. The landing is at −5.52 m. The lawn at the foot is graded from its surveyed −5.9 m to −5.97 m. Inside, a pad level with the door sill runs from u 0.4 to 1.5. Four risers of 0.15 m with three 0.30 m treads climb to the ground floor at u 2.4, because the sill is 0.60 m below it. These inner steps are inferred.
- **Planting:** one small tree at (−1.5, −6.8), two at (43, −6.5) and (51.5, −6.5), and six shrubs along each of the ramp and the north-west wall. Four bicycle stands stand at (53.5 to 56.5, 8). All are inferred.

### Interior rooms

Positions are inferred unless stated. Wall thickness is a chosen 0.40 m outside and 0.15 m inside. "Public" means open whenever the church is open.

| Room | Level | u from, to | v from, to | Access |
|---|---|---|---|---|
| Entrance pavilion | ground | 28.0, 40.3 | front, 0 | public |
| Atrium | ground, open to roof | 32.0, 40.4 | 0.4, 20.2 | public |
| Sanctuary | ground, open to roof | 4.4, 31.6 | 0.4, 19.6 | public |
| Hall | ground | 40.6, wing wall | 0.6, 20.2 | public on Sunday from 11:00 |
| Ground corridor | ground | 0.5, 40.4 | 20.4, 24.2 | public from u 26 to 40.4, staff beyond |
| Rear passage | ground | 37.8, 39.6 | 24.2, 32.4 | public |
| Kitchen | ground | 40.6, 45.0 | 20.6, 27.0 | closed |
| Washrooms | ground | 40.0, 43.6 | 27.2, 32.2 | public |
| Stair | both | 30.0, 33.0 | 24.6, 30.0 | public |
| Lift | both | 33.5, 35.5 | 24.6, 27.0 | public |
| Offices, vestry, nursery | ground | 0.5, 29.8 | 24.4, 32.2 | staff, closed doors |
| Erb exit lobby | ground | 0.4, 3.6 | 16.8, 20.2 | exit only |
| Upper corridor | second | 0.5, 43.5 | 20.4, 24.2 | public |
| Room 205 | second | 5.0, 10.5 | 24.4, 32.2 | public |
| Six other rooms | second | see below | 24.4, 32.2 | closed doors |

The outer wall slants, so the hall is 11.4 m wide at Caroline Street and 6.4 m at v 20. From the Erb end the seven upper rooms are 206 (u 0.5 to 5.0), 205 (5.0 to 10.5), 204 (10.5 to 16.0), 203 (16.0 to 21.5), 202 (21.5 to 29.8), 201 (36.0 to 40.0) and 200 (40.0 to 43.5). Room 202, the largest, is the Knox Room, which is chosen. The mapped bulge from u 21.3 to 37.2 adds up to 2.6 m to the rooms' depth. The two floors total about 2,150 m², against the engineer's 2,230 m².

**Sanctuary.** The floor is polished concrete. The ceiling is S minus 0.35 m, so it is the roof's own curve. Five black lighting slots, each 0.25 m wide, cross it from side to side. An oval skylight 4.0 by 1.4 m lies above the chancel at (7.5, 10).

- **Chancel:** a pale wood platform 0.48 m high from u 4.4 to 9.0, v 1.9 to 19.6. Four steps of 0.12 m rise with 0.40 m treads face the pews, so they end at u 10.2.
- **Chancel ramp:** along the Caroline wall, v 0.5 to 1.7, from u 13.0 to 5.0. It rises 0.48 m in 8.0 m, which is 6 percent. A pale wood screen 1.1 m high hides it.
- **Back wall:** blue-purple to 2.6 m, then white. A screen of vertical wood slats, 6.0 m wide and 3.4 m high, hangs from 2.6 to 6.0 m, centred at v 13.
- **Furniture, all observed:** a communion table with a white cloth, a plain cross and two candles; a pulpit and a lectern with green cloths; an organ console; eight choir chairs; and a grand piano on the main floor at (10.9, 17). The table is centred at (7.0, 9.5).
- **Pews:** fourteen rows from u 13.5 to 26.5 at 1.0 m spacing. Each row has three pews: v 2.0 to 6.0 with 8 seats, 7.5 to 12.5 with 10 seats, and 14.0 to 18.0 with 8 seats. That is 14 × 26 = 364 seats in 42 pews. The two aisles are 1.5 m wide and the side aisles 1.6 m. The row count is inferred.
- **Loose chairs:** 32 blue chairs in two rows at u 11.5 and 12.4, with 4, 8 and 4 in the three blocks of each row. The total is 364 + 32 = 396 seats. Wheelchairs use the 1.0 m between the front chairs and the steps, and the 4 m of open floor behind the last pew.
- **Rear wall:** honey wood panels between four tall glass slots at v 1.6, 6.8, 13.2 and 18.6, each 1.5 m wide. Each slot has a wood door leaf pair or single leaf at its foot. The two aisle doors, at v 6.8 and 13.2, are the working ones, 1.5 m clear. They stand open whenever the church is open, which is chosen. A wood sound desk stands at u 28.5 to 30.0, v 8.0 to 12.0.
- **North-east wall:** three tall green-tinted windows look into the corridor at u 11, 17 and 23. A plain white balcony box, 3.0 m wide and 1.2 m deep, projects at u 27.5 from 3.0 to 4.6 m high.

**Atrium.** The sanctuary side is yellow-green. The hall side has the folding wood partition from v 4.0 to 16.0, 2.9 m high, below ten stained-glass panels, each 0.75 by 1.35 m, in two rows of five from 3.5 to 6.6 m. Two black slots light the white ceiling. Four old oak pews and three black benches give 22 seats.

**Hall.** It has a pale strip wood floor, white walls with wood panels, a projection screen and a serving hatch to the kitchen. The ceiling is flat at 5.0 m. Sixty stacked chairs stand along the wall in six stacks of ten.

**Stair and lift.** The stair has 26 risers of 0.150 m, which is 3.90 m, treads of 0.29 m and one landing after riser 13. The lift is stainless steel with a two-panel door. Its directory reads "ROOMS 200-206 2nd Floor", "WASHROOMS", "MINISTRY OFFICES" and "NURSERY & PRESCHOOL", as photographed.

**Upper corridor.** It has beige tile, a glass and metal guard 1.07 m high along the atrium edge at v 20.2, and glazed room fronts. Room 205 has a green wall, a table and eight chairs, and a plate reading "205".

### Hours, people and player actions

- **Weekdays:** Monday to Thursday, 09:00 to 16:00, the published office hours. All public rooms are open and the hall is closed. Opening the sanctuary then is chosen.
- **Sunday:** doors unlock at 09:30. Worship runs from 10:00 to 11:00. The hall partition opens at 11:00 and everything locks at 11:45. The start is published. The length and the two margins are the chosen rules in [places-of-worship](places-of-worship.md).
- **Friday and Saturday:** closed.
- **Door choice:** the main pavilion doors and the rear door follow these hours. The Erb exit is always locked from outside. From milestone 4 every one of these doors opens from inside at any time.
- **People:** one caretaker or office worker stands in the corridor near u 34 in office hours, from milestone 4. On Sunday one minister, one musician and one steward are present from 09:30 to 11:45, from milestone 5. All four are placed with `Room.patron`, which today makes a resident who stands still, is always present and has the role `patron`. The hook under Existing code touched adds hours. The names describe only where each person stands: at the pulpit, at the piano and by the aisle door at v 6.8. The player can talk to them through `crowd.selected`. Until `worship-and-congregations` is built, the service has only these three people.
- **Player actions:** E sits the player in a free pew, chair, bench or old pew, and E or a movement key stands up. This is the existing seat action. `src/actions.ts` sets its 1.77 m reach, and `src/life.ts` also needs a height difference of at most 0.79 m and a clear line. Outside, the terraces use the same action through `Activity.seat`. E on a locked manual door gives one rattle and the notice "Locked". The lift and stair use the existing room movement. The piano and organ cannot be played.
- **Behaviour in church:** nobody reacts when the player moves, runs or sits during a service, because no such reaction exists. A patron with the action `counter` already turns their head to a player within 4.35 m, so place the steward that way.

### Light and sound

- Interior lights are on during open hours and until 30 minutes after closing. The atrium keeps a chosen 20 percent of its lights on from sunset to 23:00. The colour is 3,000 K, matched by eye to the service photograph.
- Chosen reverberation times are 1.6 s in the sanctuary, 1.3 s in the atrium and 0.9 s in the hall, set with the audio system's `profile` call. That call also needs a delay and a wet share: use 0.03 s and 0.35, 0.02 s and 0.30, and 0.015 s and 0.20 in the same order, with priority 10, all chosen. Keep the three release functions and call them at cleanup.
- No bell or carillon sounds, because no source shows one.

### Damage

Use [damage-model](damage-model.md) and its 100 condition points (CP).

- Glass has a divisor of 0.2, so 60 damage points (DP) break a pane. A broken pane opens a view but not a way through.
- Tan panels, concrete and terraces use the masonry divisor of 4. A hit of 60 DP removes 60 / 4 = 15 CP and leaves a mark. The outer walls register themselves as removable masonry, so a section at 0 CP opens a real hole. Keep that rule.
- Pews and wood panels use the wood divisor of 1. The crosses and rails use the metal divisor of 2. Pews, benches and seats register themselves as `room:43250652/1/fixture/N` and `/seat/N`, so never register them again: a second registration throws. At 0 CP the damage model removes the pew's collision and seats. Draw a low broken pew there, at most 0.3 m high.
- A vehicle that hits a wall, rail or terrace stops and takes its normal damage. The dose is floor(speed × √(mass / 60)). The 1,480 kg sedan at 8 m/s gives floor(39.7) = 39 DP, so a tan wall loses floor(39 / 4) = 9 CP.
- Broken panes are boarded after one game day and replaced after five, both chosen. This item starts those jobs itself, because nothing else schedules them. Call `beginRepair` at one day and `advanceRepair` to `covered`, which is the boarded state. At five days advance to `working` and call `finishRepair` with `replacement: true` and `clear: true`. `authorizedBy` must equal the part's owner, `shell` or `room`. New damage cancels an unfinished job, so start its times again from the new break. The stained-glass panels follow the same rule.

## States and edge cases

- **Loading:** the exterior appears with the street. Request the interior files when the player is 95 m from the nearest door on desktop and 80 m with touch. Core code builds the room at 74 m and 60 m, in one call without a retry, so it must wait for this item's gate (see Existing code touched). The aim is to be ready by 60 m and 46 m. These distances are chosen, and the load has not been timed. Until then the doors are locked, and the glass shows a shallow image of the atrium.
- **Failed load:** the feature catches the failure, keeps the exterior and the locked doors, reports one warning and tries again after the player goes beyond 100 m and returns. If the exterior fails, core code shows a plain tan block with the corrected outline and a flat 7.6 m roof.
- **Failed setup:** an error thrown by any feature's `setup` stops every feature and the map. So `setup` awaits no file, and wraps each registration in its own guard. A failed one gives a warning, and only that part of the item is missing. An error in `update` releases only this feature and those that need it.
- **Late load:** if the player has left, drop the result. If they stand inside the new outline, turn collision on after they leave it.
- **Stop during loading:** release every texture, mesh and request. A later start begins from nothing.
- **Closing time:** standing patrons cannot walk out today. At closing they stay until the player is outside and more than 25 m from each of them, beyond the 23 m at which they are drawn from outside. Then they are removed. The caption "The church is closing now" appears once if the player is inside. The doors still open from inside.
- **Player in the hall when it closes:** the partition stays open until the player leaves the hall, then closes. It never closes on a person.
- **Clock jumps:** a change of more than 2 minutes between two updates, or any change backwards, is a jump. The limit is chosen. In a jump, doors, people and the partition go directly to the right state, but the partition still waits for a player in the hall. Several boundaries in one jump produce only the final state and its one event.
- **Seats:** a seat has one holder. Standing up returns the player to where they pressed E, which is the present rule, and so does a seat that breaks under them. Do not give pews an `aisle` point: it is for transit seats and stops the player sliding along a row.
- **Save and reload:** the damage model saves the condition of every part, and this item saves only pending repairs. Seats are not saved, so none is held after a reload. A repair that came due while the game was closed is applied at load.
- **Rain:** the strip under the roof overhang stays dry to within 0.5 m of the edge. Most of the ramp is outside it and gets wet. Rain cover is measured from the meshes in the `groups` set of `worlds.get(ctx.city)`, from `src/things/environment-state/geometry.ts`. Add the exterior's root to that set and remove it at cleanup.
- **Snow:** snow lies on the roof, terraces and lawn. The steps, landing and ramp are cleared by 09:00 on open days. Only one `snowDepthM` contributor can exist across the game, and `contribute` throws if the place is taken. No code takes it today. Take it inside a guard, and return 0 on the cleared strips and null elsewhere. If it is taken, give one warning and leave the snow to its owner.
- **Season:** the trees and shrubs are bare from 10 November to 25 April, chosen until the vegetation items supply dates.
- **World edge:** the Erb exit landing at (−1, 18.8) is 8 m inside the edge, and the sidewalk below it 3.6 m. From there a player can walk west to the junction. No route needs ground outside the edge.
- **Vehicles:** the ramp rails and terraces stop cars.
- **Restart:** restarting the features leaves one copy of every mesh, collider, sign and light.

## Interfaces

Code goes in `src/things/knox-presbyterian-church/`, Blender sources and checks in `tools/things/knox-presbyterian-church/`, and exports in `public/assets/things/knox-presbyterian-church/`. The feature uses `setup(ctx)`, `ctx.get`, `ctx.signal` and `ctx.onCleanup`. To save repairs it declares `version` and `accepts`, returns `save()`, calls `ctx.checkpoint()` after a change and reads `ctx.saved`. Its `requires` lists landmark-register, material-library, level-of-detail, damage-model, events-calendar, door-handling, navigation, game-clock, audio-system and surface-weather-layer.

### Provided

`ctx.get('knox-presbyterian-church')` returns:

- `site()`: the frame, volumes, doors and evidence labels.
- `rooms()`: each room with its level, access and boundary.
- `state(instant)`: `closed`, `office`, `gathering`, `service` or `fellowship`, with the reason. On Sunday these change at 09:30, 10:00, 11:00 and 11:45.
- `serviceAt(instant)` and `nextServices(instant, count)`: start, end, room and language, for 1 to 50 services. The language is English.
- `seats(room)`: position, facing, row, block and holder of each seat.
- `reserve(seat, holder)` and `release(seat, holder)`: `reserve` returns false if the seat is held or broken.
- `routes()`: from each public door to the sanctuary doors, each aisle, the hall and the washrooms, and the outdoor gathering area on the landing.
- `customs()`: facts with a source. Today that is only that worship is livestreamed and that visitors are welcome in person.
- `subscribe(listener)`: `ready`, `failed`, `opened`, `serviceStarted`, `serviceEnded`, `closed` and `paneBroken`, each sent once after the change is complete. Each listener has its own error guard.

An unknown room, seat or part throws an error naming the key.

`worship-and-congregations` is the only wishlist item that depends on this one. It fills the seats, moves people along `routes()` and decides attendance. This item decides doors and service times. The names match [places-of-worship](places-of-worship.md), so one caller can serve both.

None of the following test controls exists today. In a local test page with `?qa`, `walk.knoxQA` (one getter line in `src/main.ts`) gives `ready(part)`, `parts()`, `failAsset(key)`, `release(key)`, `clock(instant)`, `contact(part, dp)`, `groundSnow(metres)`, `fill(count)` and `detail('full' | 'auto')`.

- `clock` calls the game clock's `bridge(ctx.city).api.pin`, which sets the full date.
- `failAsset` drops the loaded file, reloads it and rejects that load inside this feature, because a real failed request stops the capture harness.
- `contact` calls the damage model's `contact` with cause `explicit` and the given dose, from 0 to 200.
- `fill` marks 0 to 396 seats as held without drawing people.
- `groundSnow` makes this item's own contributor return the depth on this site, and 0 on the cleared strips.

`registerCapture('knox-presbyterian-church', adapter)` gives capture cases the same controls and waits named `knox-presbyterian-church/NAME`. The adapter has `prepare`, `ready`, `target`, `observe` and `dispose`. A case cannot call a function part way through. So `prepare` takes a list `at` of `[tick, control, value]`, and the feature's `update` runs each entry at that tick, counted from the first update after `prepare`. `observe` returns the state, the door locks, the clock, the events so far and the values the checks name. Milestone 1 delivers the adapter with `ready`, `parts`, `failAsset`, `release` and `clock`. Later milestones add the controls that their checks use.

### Used

Installed today:

- **landmark-register:** `forItem`, `status`, `access`, `zoneAt`, `roles` and `subscribe`, after the correction below.
- **asset-pipeline:** one recipe per model under `tools/things/knox-presbyterian-church/MODEL/`. Import `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor` and `costFor` from its `index.ts`. It has no `ctx.get` service.
- **material-library:** `bind` and `registerFinish`.
- **level-of-detail:** `registerPart`, `registerOpening`, `prepareViews` and `changePart`.
- **damage-model:** the crosses, rails, terraces and stained glass as extra parts through `registerPart`, plus repair jobs. Each extra part needs its own physics handle, or no hit can reach it. Outdoor barriers with a `placement` become wood by default, so give rails and terraces no `placement`. Building walls, panes, pews, seats and room barriers register themselves.
- **door-handling:** locks, the rattle and the "Locked" notice. In milestones 1 and 2, and for the rear and Erb doors in milestone 3, use `fixed` from its `mounts.ts`, a door that is always locked. After that use planned doors and `access(read)`. `access` holds one rule for the whole game, and nothing uses it today. Return undefined for every door that is not Knox's. Lock only side > 0, the outside, and give the reason `locked`, because any other reason shows "Access denied".
- **game-clock:** read `ctx.clock.current()` in `update` for the date and minute. `service.now()` ignores a pinned test time. A door rule receives only the minute, so it needs this for the weekday.
- **life.usable:** one slot in `src/life.ts`, already used by damage-model. Wrap the function found there to refuse held seats, and restore it at cleanup.
- **navigation:** it derives indoor links from the room's stairs, elevators and barriers, so do not also call `registerNetwork`.
- **events-calendar:** `list(from, until, {site: 'knox-presbyterian-church'})`. It has no entry for this site today.
- **audio-system:** `profile`. **surface-weather-layer:** `contribute`.

Not installed today, and therefore not in `requires`, because one unknown name stops the whole session:

- **landmark-interior-standard:** write `tools/things/knox-presbyterian-church/interior/plan.json` in its format now, and read it with a small loader here. Use its `check`, `build` and `prepare` once it arrives.
- **places-of-worship** and **building-access-hours:** until they arrive, use the register's hours and the Sunday schedule above.
- **sign-face-generator's** `church-and-school-letter-boards`: until it exists, draw the fixed sign text here, and remove it when that owner takes the mount.

### Register correction

In `tools/things/landmark-register/`, edit the Knox row of `city.json` (`rows[1100]`) and the rules in `city.mjs`, then publish with `import.mjs`. It reads `city.json` and never rebuilds it.

- Two storeys, levels 0 and 1. The register counts the ground floor as 0 and the game counts it as 1.
- Entrances: main door at (1350.16, 578.19) on Caroline Street, rear door at (1373.49, 551.48), and the Erb exit at (1381.87, 591.60). Set `inferred: true` on all three. None has a map node, and the register's setup throws on an entrance with neither, which stops the whole game.
- Hours: `week[0] = [[570, 705]]`, and `week[1]` to `week[4] = [[540, 960]]`. These are 09:30 to 11:45 and 09:00 to 16:00 in minutes.
- Zones with polygons, from the room table. The running register reads a zone `polygon`, but `city.mjs` writes only whole-floor zones, so extend it for this record. Give each zone its own portal name. Use the kind `public` for public rooms, and `staff` with the role `caretaker` for the hall and staff rooms. Do not use `conditional`, which needs a credential rather than a time. This item's `rooms()` decides when the hall opens. `policy()` in the same file fixes the worship hours at Sunday 09:00 to 11:00, so let a sourced value replace that.
- Run `city.test.mjs`, `operations.test.mjs` and `register.test.mjs` there. `npm test` does not run them. The revision and digests change with any edit, but the content of every other record must stay the same.

### Existing code touched

- `tools/city-map.mjs`: add a step after `galleryMap` that sets the ring, two levels, height 10.92 and the front at the main door. Milestone 3 also sets `visit` with `publicLevels: 1`, and milestone 4 raises it to 2, because the game builds every public level at once. `eligible()` skips `visit` blocks, so set the flag after the city details are written, or the block loses its street number.
- `tools/city-verify.mjs`: add Knox where it treats the gallery specially.
- `tools/city-access.mjs`: add the landing, exit and lawn grades next to `galleryGrade`. The height grid has 2 m cells, too coarse for a 1.5 m ramp, so give the ramp and steps their own mesh and keep the ground 0.10 m below them, which is chosen. Rebuild with `npm run map`. It writes `campus.json` and the ground cover. No other block may change.
- `src/buildings.ts`: add the block to the composed-exterior branch next to `gallerySkin`, before the generic `citySkin` call, so the old extrusion is not drawn too. This skin draws only the doors and the plain tan block, as a separate mesh. A small `gate.ts` in this item shows that mesh until the detailed exterior is ready. Leave the door leaves out of the models. Add Knox where `galleryPublic` chooses door height and light.
- `src/layout.ts`: from milestone 3 plan the main door, and from milestone 4 the rear and Erb doors, as `planGallery` does. Use `exteriorOpening` from `src/west-openings.ts` for the Erb exit, because `entry` makes only doors at floor level. The pavilion end wall is 2.5 m long, so its door can be at most 2.19 m wide: use 1.80 m, chosen. In milestone 1 add walking heights for the ramp and steps as `galleryFloor` does, tested by block number and not by `visit`. The heights pass through the tread centres, so the player and camera do not jolt. Only doors planned here cut the collision outline.
- `src/levels.ts`: add stops at 0 and 3.90 m to `stopHeight`, and 7.60 m for floor 3, because a room reads the stop above it. Give the atrium, sanctuary and hall their own ceiling height, headroom and soffits, or they stop at 3.82 m.
- `src/interiors.ts`: add the room to `buildInterior` and to the `glazed` list, which raises the reach from 42 and 32 m to 74 and 60 m. In the loading queue, skip Knox until `gate.ts` reports the files ready.
- `src/room.ts`, `src/crowd.ts` and `src/things/perception/population.ts` and `rooms.ts`: add an optional `when()` test to a patron entry and skip the entry while it is false, as the loops do for `pickup`. Keep the list order, because it makes the resident IDs.
- `src/things/localized-text-system/messages.ts`: add the closing caption, shown with `ctx.city.notify`.
- `src/site.ts`: add rails, terraces, sign and planting, following `gallerySite`.

The map and its worship icon, physics, occlusion, street addresses and `tools/city-survey.json` also read the block and must still work. Run the `city`, `city-gallery`, `city-perimeter`, `city-survey`, `terrain` and `rooms` tests in `tests/`. Once `visit` is set, `terrain` checks the ground under the building and `rooms` checks each public floor's route out.

## Coverage

The church appears once, on block 43250652. The register, the outline and the plan file place everything.

- **Exterior:** 1 main roof, 2 low roofs, 4 window strips, 1 atrium wall, 1 pavilion, 1 recessed corner, 1 white box, 4 sloped bays, 2 crosses and 7 upper north-east windows.
- **Site:** 1 ramp, 1 flight of main steps, 3 terraces, 1 exit flight, 1 sign, 3 trees, 12 shrubs and 4 bicycle stands.
- **Interior:** 42 pews, 32 loose chairs, 10 stained-glass panels, 1 stair, 1 lift and 8 areas: pavilion, atrium, sanctuary, hall, ground corridor with rear passage, washrooms, upper corridor and Room 205.
- **Closed rooms:** each has a real door and, where its window can be seen, a shallow furnished image.

There are no random variants. Pews share one model at two lengths, 4.0 m (28) and 5.0 m (14). Wear follows the library's shares: 20 percent clean, 65 used and 15 worn.

## Art direction

**Shape.** Keep the roof's edge thin and white, its underside smooth and its point sharp.

**Materials.** Each finish has its library parent in brackets.

- **Tan panel** (concrete): warm tan, sRGB 200, 160, 110, matt, with slight colour change between panels and faint runs below the joints.
- **Base and terraces** (concrete): pale grey.
- **Roof white and underside** (metals): off-white, sRGB 236, 236, 232, with light grey dirt within 0.3 m of the drip edge.
- **Dark metal** (metals): charcoal, sRGB 52, 56, 62, for windows, pavilion and rails.
- **Rust steel** (metals): brown, sRGB 120, 62, 36, with short stains on the panel below the cross.
- **Honey wood** (wood): rear wall, partition and slats. Pews are one step paler.
- **Blue cushion** (fabric): sRGB 52, 66, 120.
- **Polished concrete** (concrete): mid grey with soft reflections.
- **Yellow-green and blue-purple paint** (plastics, matt): sRGB 190, 196, 80 and 78, 72, 112.

The colours were judged by eye from the photographs and are chosen. Clear glass must be clear by day from 10 m. The panel face and the ten stained-glass designs need new textures. Draw original geometric and plant patterns, and ship no photograph as a texture.

**Detail with distance.** Near models have real panel joints, window reveals, pew ends and rail posts. Middle models keep all reveals, the roof edge and both cross rings. Distant models keep the roof curve, overhang, four strips and white box. Each part supplies three levels and a `proof` to level-of-detail. No change may be visible.

**Budget.** These are chosen ceilings with everything in view. Nothing has been measured.

| Group | Triangles | Draws |
|---|---:|---:|
| Roof, vents and plant | 18,000 | 8 |
| Walls, windows and pavilion | 40,000 | 16 |
| Crosses, sign, rails, terraces and planting | 32,000 | 16 |
| **Exterior** | **90,000** | **40** |
| 42 pews at 900 | 37,800 | 4 |
| 32 chairs at 600 and 60 stacked at 200 | 31,200 | 4 |
| Sanctuary shell and chancel | 50,000 | 40 |
| Atrium, stained glass and pavilion | 40,000 | 30 |
| Hall, corridors, stair, lift, washrooms and Room 205 | 71,000 | 62 |
| **Interior** | **230,000** | **140** |
| **Both** | **320,000** | **180** |

One shadow pass can repeat the exterior's 90,000 triangles and 40 draws, for 410,000 triangles and 220 draws. In the busiest measured view a phone has 684,837 triangles and 241 draws to spare, so this fits. The interior is below the interior standard's ceiling of 448,000 triangles and 384 draws. Split the exterior into at least four models, so that each stays under the asset pipeline's limit of 32,000 triangles and 16 draws near, 8,000 and 8 at middle distance, and 2,000 and 4 far away.

The tan panel set and the stained-glass sheet each have three 1,024-pixel maps in BC7 or ASTC 4×4: 2 × 4.194384 = 8.39 MB. The glass sheet holds ten designs in cells of 200 × 360 pixels, five across and two down, which is 1,000 × 720 and fits in 1,024 × 1,024. Allow 10 MB with signs.

**References for finish.** Render beside `public/assets/campus-bench.glb`, which is provisional until a landmark model is approved. Compare the corner with the May 2026 photograph, the Caroline side with 22 June 2012 and the sanctuary with the engineer's.

## Milestones

```json
[
  {
    "title": "Corrected site, roof form and approaches",
    "goal": "Correct the register, outline, levels and height, then replace the flat block with simple but true forms: the curved roof, recessed corner, pavilion, white box, steps, ramp and terraces, with solid collision and safe loading. All doors stay locked. The plan file, check script and capture adapter exist."
  },
  {
    "title": "Finished exterior, crosses and grounds",
    "goal": "Finish the tan panels, window strips, atrium glass, roof edge and underside, both crosses, sign, rails and planting so the junction and Caroline Street views match the photographs by day and at dusk."
  },
  {
    "title": "Entrance, atrium and sanctuary",
    "goal": "Open the Caroline doors in church hours and build the pavilion, double-height atrium with stained glass, and the sanctuary with its curved ceiling, chancel, pews and usable seats, visible from the street through clear glass. Plain walls close the openings to rooms that are not built yet, and the rear and Erb doors stay locked."
  },
  {
    "title": "Hall, corridors, lift and upper floor",
    "goal": "Finish the hall and its folding partition, public corridor, rear door, washrooms, stair, lift, upper corridor and Room 205, with real closed doors for the staff rooms and working exits everywhere."
  },
  {
    "title": "Sunday service, damage, weather and complete coverage",
    "goal": "Run the published week and Sunday service, provide seats, routes and events to other items, add damage with repairs, wet and snowy states and room sound, then prove that every listed part is complete, within budget and free of visible detail changes."
  }
]
```

## Acceptance checks

None of these checks has been run. The poses were calculated from the site frame, the map data and `ground.bin`. No mapped building stands between an outdoor camera and its target. Trees, wires and street signs were not tested.

**Common setup.** Use the capture harness, Ralph, Chrome, empty storage, 1,280 × 720, scale 1 and `?qa`. Unless stated, use Wednesday 7 October 2026 at 12:00 in Toronto, `Clear`, seed 303. Wait for `game`, `fonts`, `terrain`, `pose` and `knox-presbyterian-church/PART` for each part named. Hide traffic and passers-by through this item's `prepare` fixture. The harness stops the clock in every case, so time moves only through a `clock` entry in the fixture's `at` list. "At tick N, `control`" below means such an entry, and results are read from `observe`. Use another case for every other date or time. "Page script" means a script in a local `?qa` page outside the recorder, using `walk.go`, `walk.things` and `walk.knoxQA`. A script is needed for reloads, restarts and long trips.

A player pose is [east, south, yaw, pitch], with height set by the ground. Indoor cases also give `level`: "1" for the ground floor and "2" for the upper floor. The harness accepts a level only inside the outline, so poses on the landing give none. A fixed camera is [east, height above the floor, south] with [yaw, pitch], a 56° vertical view and no link to the player. Every case still needs a player pose, which also decides what loads. Fixed cameras use pose J, check 3's first pose, unless another is named. The harness field `at` takes that height minus 4.92 as its second value. Yaw 0 faces north, positive yaw turns left and positive pitch looks down. "Walk" means hold forward until the player stops or arrives, for at most 1,800 ticks.

1. **Milestone 1, plan data.** Run `node tools/things/knox-presbyterian-church/check.mjs --through 1`, which this milestone writes. Block 43250652 has 17 outline points, 2 levels, base −4.92 and height 10.92, and still has street number 50 if it had it before. No other block in `campus.json` and no other register record differs in content. The register returns two storeys, three entrances and `week[1] = [[540, 960]]`. Every part has one evidence label. The script samples the roof mesh at (0, 0), (0, 9.75), (32.6, 0) and (53.1, 9.75) and finds an underside of 9.80, 8.18, 7.62 and 6.06 m, each within 0.03 m. The tests named under Interfaces pass.
2. **Milestone 1, wide view.** Fixed camera [1418.369, 17.0, 606.785], angles [1.090, 0.236], above Erb Street and about 31 m outside the world edge, where only a camera can go. As in the 5 June 2012 photograph, the white roof is high at the left corner, sags across the Erb front and rises again before the low north-east roof. The white box projects from the wall.
3. **Milestone 1, player view.** Player pose [1366.274, 611.707, 0.159, −0.247], at the junction. The roof point stands against the sky, and its underside is visible. The fin, the shaded pocket and the Erb wall are three separate surfaces. In separate cases, walk from [1369.975, 603.579, 0.549, −0.152] into the pocket wall and from [1376.457, 599.611, 0.549, −0.205] into the Erb wall. The player stops at each wall.
4. **Milestone 1, ramp and steps.** Start at [1366.574, 606.833, 0.549, −0.041] and walk up the ramp. The player reaches the landing without jumping, and the floor rises 1.64 m within 0.05 m from the ramp's foot to its top. Then start at [1344.328, 583.517, −1.021, −0.135] and walk up the steps. The player rises 1.19 m within 0.05 m from the foot to the landing. In both cases the ground height changes by no more than 0.15 m between two ticks. E on the main door gives one rattle and "Locked".
5. **Milestone 1, edge.** At pose J set `failAsset` for the roof in the case's fixtures. A plain tan block 7.6 m high replaces the church with one warning, and the game keeps running. Then, by page script, set `failAsset`, call `release`, use `walk.go` to reach the path at [1239.35, 616.07], 117 m from the nearest door, and return to pose J. One complete church is present, with no second copy.
6. **Milestone 2, player view.** Use check 3's first pose. As in the photograph of 28 May 2026, the tan panels have dark joints in rows 0.60 m high, the rust cross stands off the wall with a shadow, and the ramp, rails and sign are in the same places. Walk to 4 m from the sign and read all three lines.
7. **Milestone 2, wide view.** Fixed camera [1311.988, 9.0, 601.555], angles [−1.065, 0.108], above Caroline Street, with the player at check 8's pose. From right to left stand the roof point, four window strips, the atrium glass and pavilion, and the hall wing with its cross. No gap where wall and roof meet is wider than 0.02 m.
8. **Milestone 2, edge: the lit cross.** Player pose [1332.581, 564.327, −0.994, −0.275], 9.8 m from the cross. At 12:00 it is plain dark metal. At 19:30, after sunset, a white band glows on the wall around it and the rust cross on Erb Street is unlit. At 23:01 the light is off. `check.mjs` reports a top of 5.37 m and a bottom of 1.94 m.
9. **Milestone 3, player view.** Player pose [1351.721, 580.750, 0.549, 0.030], on the landing, with no level. Open the pavilion doors with E, walk through, turn into the atrium and enter the sanctuary by the aisle door at v 6.8. No door or furniture blocks the way. In a second case at [1356.717, 573.588, −2.460, −0.033], level "1", the view shows the curved ceiling with black slots, three blocks of blue pews, four window strips on the right and the wood screen above the blue-purple wall.
10. **Milestone 3, wide view.** Fixed camera [1362.657, 5.2, 567.490], angles [−2.859, 0.120], high at the rear of the sanctuary, with the player at check 11's pose. Compare with the engineer's photograph. `seats('sanctuary')` returns 14 × 26 + 32 = 396 seats. Both aisles are clear for 1.5 m. The ceiling at (18, 9.75) is 0.35 m below the roof's underside, within 0.03 m.
11. **Milestone 3, atrium.** Player pose [1349.603, 569.149, −1.021, −0.051], level 1, then the fixed camera [1347.118, 5.0, 567.388], angles [−1.279, 0.132]. The room is open to the roof. Ten different stained-glass panels hang on the hall side, and the sanctuary side is yellow-green. From outside at [1340.935, 577.973, −0.700, −0.167] the same panels or green wall show through the glass, with real depth.
12. **Milestone 3, edge: seats and closing.** At [1359.850, 578.706, −1.021, 0.293], level 1, press E. The player sits in a pew of row 10 with feet on the floor. Press E again to stand. In a second case with `fill` 396 in the fixtures, E does not sit the player. In a third case start on the landing, check 9's pose, on Wednesday at 15:59. At tick 600, `clock` 16:00. The doors lock from outside. In a fourth case start in the atrium, check 11's pose, with the same times. The closing caption appears once, and the player can still walk out by the main doors.
13. **Milestone 4, player view.** Player pose [1366.165, 560.770, −1.021, 0.051], level 1, facing the lift. The directory's four lines can be read. Ride to the upper floor, walk to [1380.558, 583.324, −1.021, 0.060], level 2, and enter Room 205. Return by the stair. It has 26 risers and the feet do not sink. At [1365.126, 559.647, 2.120, 0.168], level 2, the player looks over the guard into the atrium and cannot fall through it.
14. **Milestone 4, wide view.** Set Sunday 11 October 2026 at 11:15. Fixed camera [1357.176, 4.4, 552.789], angles [2.120, 0.191], in the hall, with the player at check 13's first pose. The partition is folded away and the atrium is visible beside the hall. The wood floor, screen, serving hatch and six chair stacks are present. A second fixed camera [1383.815, 6.0, 588.071], angles [0.549, 0.030], shows the length of the upper corridor.
15. **Milestone 4, edge: rear door and partition.** Player pose [1383.719, 548.265, 1.875, 0.012], in the parking lot, on Wednesday at 12:00. Walk to the rear door and through to the corridor. The floor has no step higher than 0.02 m. The kitchen, offices and nursery doors never open. In separate cases at 12:00 and 22:00, start in the Erb exit lobby at [1380.309, 589.046, −2.593, 0], level "1", walk down the inner steps and open the exit from inside. From outside at [1379.729, 601.125, −0.222, −0.148] it is locked. On Sunday at 11:44, stand in the hall at [1357.176, 552.789, 2.120, 0], level "1". At tick 600, `clock` 11:45. The partition does not move until the player has left the hall.
16. **Milestone 5, player view of the service.** Set Sunday 11 October 2026 at 09:29 and stand on the landing, pose of check 9. At ticks 600, 1,200, 1,800 and 2,400, `clock` 09:30, 10:00, 11:00 and 11:45. The doors unlock at the first. `state` then returns `gathering`, `service`, `fellowship` and `closed`, and the events `opened`, `serviceStarted`, `serviceEnded` and `closed` arrive once each. In a second case at 10:00, at check 9's second pose, a minister, a musician and a steward are in the sanctuary, and `crowd.selected` lists each with its numeric ID. `nextServices` from 7 October returns 11, 18 and 25 October 2026 at 10:00 for a count of 3. On Friday 9 October at 12:00 the doors are locked.
17. **Milestone 5, wide view at night.** Use check 7's camera and player pose on Wednesday at 20:00, in `Clear` and then in `Rain`. The lit cross and the dimly lit atrium are the brightest parts, and the sanctuary strips are dark. In rain the ground under the overhang beside the south end of the wall, at (3, −0.8), stays dry after 36,000 ticks, and the lawn at (45, −4) is wet.
18. **Milestone 5, damage edge.** With the player at pose J, use a `car` fixture, delivered by this milestone, that places the 1,480 kg sedan at [1335.140, 562.760], yaw −1.021, and sends it at 8 m/s into the hall wing, 6.7 m ahead of its centre. The car stops and deforms, and the wall loses 9 CP, or 8 if the car has slowed. Then, by page script from check 11's pose, use `contact` to put 60 DP on one atrium pane, one tan panel and one pew. The pane breaks but nobody can walk through it, the panel loses 15 CP and the pew loses 60 CP. Call `clock` for one day later, wait for the save and reload: the pane is boarded. Repeat for five days after the break: it is glass again.
19. **Milestone 5, snow.** Set Sunday 17 January 2027 at 09:30, `Snow`, at pose J, with `groundSnow` 0.10 in the fixtures. The surface weather layer's `sample` returns 0 m at the middle of the ramp, steps and landing, and 0.10 m within 0.01 m on the lawn at (45, −4). If another item owns the snow contributor and does not yet include these strips, report that instead.
20. **Milestone 5, matching detail.** For checks 2, 3, 7, 9, 10 and 11, capture tick 60 in two cases that differ only in the `detail` fixture, `full` and `auto`. Pixel coverage is identical and no colour channel differs by more than 1 of 255. Then walk the Caroline sidewalk through [1325.01, 532.45], [1327.31, 548.44], [1332.21, 562.56], [1345.44, 585.53] and [1356.80, 605.30], which avoids the terraces. No part pops or changes outline.
21. **Milestone 5, performance.** At the poses of checks 2, 3, 7 and 10, measure outside the recorder, which replaces the page's timer. Take three runs of 30 s after 10 s of warm-up, in this build and in the build recorded before milestone 1. The item adds no more than 320,000 triangles and 180 draws before shadows, 90,000 triangles and 40 draws in shadows, and 10 MB of its own textures. It adds no more than 1.5 ms to the 95th percentile frame time. Uploading this item's files uses no more than 4 ms in any frame. Both time limits are chosen. Core code builds the room in one call that cannot be split today, so measure and report its time separately.
22. **Milestone 5, coverage and restart.** The report lists every count under Coverage with nothing missing. By page script at pose J, call `walk.things.stop` and `walk.things.restart` ten times, twice in the middle of loading. These restart every feature. This item's own counts of meshes, colliders, lights, sounds and textures return to their first values.

## Out of scope

- The congregation, attendance, prayer, singing and talk after the service: `worship-and-congregations`.
- Other churches and shared worship furniture: `places-of-worship` and the churches' own items.
- Weddings, funerals, meals and holiday services: `social-weddings`, `social-funerals`, `community-meals-and-food-banks` and `event-easter`.
- Changing messages on the church sign: `church-and-school-letter-boards` in `sign-face-generator`.
- The neighbouring buildings, which have their own items or stay as they are.
- Entering the offices, nursery, kitchen and six closed upper rooms.
- Playing the piano or organ, and the livestream.
- The streets, signals, railway tracks and parking lot surfaces.
