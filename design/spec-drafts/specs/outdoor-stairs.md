# Outdoor stairs

## Summary

Every outdoor stair in Waterloo and Kitchener becomes a real stair. Each flight has the riser count that was mapped or measured on site, the height the ground really changes by, and the material it is really made of. Campus banks have cast concrete with rounded edges and steel rails. A park stair is a row of timbers holding gravel. There are precast blocks downtown and low stone steps on the Arts side.

Shoes land on each tread, while the camera and the body rise smoothly. A bike is lifted and carried up, or wheeled up the channel where one exists. In winter snow buries a stair that nobody clears, while a busy one has a clean strip, wet concrete and a little sand.

Today most of these places are flat paving laid over a smooth slope. Of the 191 stair lines in the current game map, 60 already cross a hand-built floor or shaped ground somewhere along their length. Those stay. This item builds the rest and gives all of them one shared set of facts. It covers 438 flights: 402 from OpenStreetMap and 36 more that only the City of Kitchener lists.

The playable world today is a circle of 1,300 m around campus with one park beside it. It holds 181 of the 402 mapped flights and none of the 36 city-only ones. All 438 get a record in milestone 1. The other 257 can be built only after [city terrain](city-terrain-elevation.md) supplies ground there.

## References

I read the web sources below on 24 December 2026. Counts come from the data itself. The 60 comes from comparing `Plan.floor` with plain terrain every 0.25 m, and the 181 from `insideWorld`, in Node. I did not run the game, time any video or measure anything on site.

- **[OpenStreetMap](https://www.openstreetmap.org/way/167410429)**, database time 24 December 2026, 08:40 UTC, © OpenStreetMap contributors, ODbL. Take every `highway=steps` way inside both cities with its line, `step_count`, `surface`, `handrail`, `incline`, `ramp:bicycle`, `tactile_paving`, `width` and `seasonal`. There are 285 ways in Waterloo and 149 in Kitchener. Thirty-two in Waterloo are indoors, in tunnels or between building levels, which leaves 253 and 149. Riser counts exist for 212 of the 402, from 1 to 54.
- **[Ontario lidar terrain](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer)**, 0.5 m grid, flown in 2017, 2018 and 2025. Take the height change along each line. I sampled 11,410 points at most 0.5 m apart, from 3 m before each line to 3 m after it.
- **[City of Kitchener Active Transportation layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Active_Transportation/FeatureServer/0)**, last edited 9 December 2026, Open Government Licence – City of Kitchener. Take its 77 `STAIRS` rows. Of these 75 are concrete, 57 have a railing, 70 are 1.5 m wide and 66 get no winter maintenance. Thirty-six are missing from OpenStreetMap.
- **[Kitchener accessibility standards](https://www.kitchener.ca/media/z2hn3vlr/dsd_plan_ud_50_accessibility_standards_for_the_built_environment.pdf)**, May 2017, section UD 50, pages 10 to 14. Take risers of 125 to 180 mm, treads of 280 to 355 mm, a landing after at most 1.5 m of rise, nosing radius of 6 to 13 mm, a contrast strip up to 50 mm, handrails 865 to 965 mm high and 30 to 40 mm thick with 300 mm level ends, and guards where the drop is over 600 mm. Older stairs may differ.
- **[Kitchener standard specifications](https://www.kitchener.ca/media/d4dhlt5d/dsd_eng_general_conditions-and-standard-specifications_january-2026.pdf)**, January 2026, PDF page 64. City concrete steps follow provincial drawing OPSD 512.011. I could not get that drawing.
- **[Techo-Bloc York step sheet](https://res.cloudinary.com/aggtrans/image/upload/techo-bloc/steps-caps/York-Step_Spec-Sheet.pdf)**, undated. Take a precast step 152 mm high, 381 mm deep, 1,524 mm long, with rough chiselled faces. It is an example, not proof of what any local stair uses.
- **[Vermont timber step sheet](https://dec.vermont.gov/sites/dec/files/wsm/lakes/Lakewise/docs/LakeWiseInfoSheet_InfiltrationSteps.pdf)**, undated. Take timbers of 150 to 200 mm, treads of at least 381 mm, a usual width of 1.2 m and stone fill that stops about 25 mm below the timber top.
- **[University of Waterloo winter page](https://uwaterloo.ca/facilities/services/campus-services/grounds-services/seasonal-weather-information)**, undated. Take the coloured sand and salt bins, sand on walks, and no salt when it is too cold to work.
- **[Player controller](player-controller.md)** cites a dated GTA V stair clip from 26 June 2020. Take the smooth climb and the change of pace on the landing from that review.

## Player experience

I leave the path and start up a bank. The concrete steps ahead have thin bright lines where the light catches each rounded edge, and I can count them. My shoe comes down flat on the first tread. The other foot clears the next edge and lands on the one above. My view rises evenly, with no jolt for each step. On the landing my stride opens for a moment, then the climb goes on.

I stop on the stair. Each foot settles on its own tread with one knee bent. Going down, my heels stay inside the edges. If I run, I climb faster and may skip a tread. I never sink into a step and never float over it.

In the woods rough brown timbers hold back gravel, worn into a shallow dip in the middle. Downtown the steps are wide grey blocks with split faces and dark joints.

I push my bike to the foot of a stair and keep walking. My character lifts it by the frame and climbs with it, a little slower. At the top the bike goes down and I push on. On a stair with a channel, the wheels roll up the channel beside me instead.

After snow, a trail stair is a row of soft white humps. After a deep fall it is nearly a plain slope. On campus the middle of the stair is cleared. The treads are dark and wet, sand sits in the corners, and low ridges of snow lie along the rails.

Anyone else who takes a stair does the same things. They keep to their side, hold their pace and carry their bikes. Nobody slides up a stair with straight legs.

## Behaviour and numbers

### One record for each stair

Use the existing [placement data](placement-data.md) family format. The family is `flights` and its owner is `outdoor-stairs`. A mapped line makes one record, even when it has several groups of steps with landings between them. This spec names stairs `osm:<way>` and `kit:<ACTIVETRANSPORTID>`. The stored keys are `osm-<way>` and `kit-<id>`, because a family key allows only lowercase letters, digits and single hyphens. A stair that already exists in the game and matches neither keeps its owner's name as its key. Every other known source goes in `aliases` as `{source, feature, part}`.

The game map keeps no OpenStreetMap ID on its 191 lines. Match a record to a line when both ends agree within 0.1 m. That works for 159 of the 181 mapped flights in today's world. The other 22 have no matching line and must be added to the map or to the route links.

The facts below go in `attributes`. The `fieldEvidence` entry of each holds its own source and its own confidence of `observed`, `interpreted` or `inferred`. The lidar source has kind `survey`.

| Fact | Where it comes from, best first |
|---|---|
| Riser count | Dated photo or survey used by an existing stair, then `step_count`, then height change divided by 0.150 m and rounded, never below 1 |
| Height change | Survey, then the lidar rule below |
| Material | Dated photo, `surface` tag, city row, then the inferred rule below |
| Width | Survey, `width` tag, city `WIDTH_M`, aerial photo, width of the joined path, then 1.8 m in Waterloo and 1.5 m in Kitchener |
| Position of each group | Dated aerial photo, then the fit to the lidar line below |
| Rails | Photo, `handrail` tag, city `RAILING`, then the inferred rule below |
| Bike channel, tactile strip, season | Tags only. If the tag is missing, there is none |
| Winter care | City `WINTER_MAINTENANCE`, then the rule in the winter section |

The 1.8 m default is the city's minimum clear width for new stairs. The 1.5 m default matches 70 of 77 Kitchener rows. When a tag and a city row disagree, the higher line in the table wins and the record gets the flag `conflict`. In the 31 matched ways that happens for rails seven times.

The 212 mapped counts add up to 1,916 risers. The other 190 flights have no count. Dividing their height change by 0.150 m gives 1,986 more, with a largest single value of 81 for `osm:1383791480`. That stair and `osm:797093095`, with 67, go on the review list. The 0.150 m divisor is chosen because the median riser of the 143 flights with a trustworthy count and height is 0.147 m.

### Height of each riser

Let `n` be the riser count, `D` the measured height change in metres and `L` the mapped length in metres.

Measure `D` in three ways and take the first one where `D / n` lies from 0.100 to 0.200 m:

1. the difference between the two ends of the line;
2. the difference between the mean height 0.4 to 1.6 m before the line and the same distance after it;
3. the highest minus the lowest height from 1.6 m before the line to 1.6 m after it.

If none fits, keep the first measure. Then use this table.

| Result | Riser | What to do with the rest | Flights |
|---|---|---|---:|
| Plain: `D / n` is 0.100 to 0.200 m | `D / n` | Nothing is left | 321 |
| Graded: `D / n` is over 0.200 m | 0.180 m | Spread `D − 0.180 n` evenly over the mapped line outside the groups and their landings, as a sloped path | 33 |
| Count raised: that slope would be over 20% | `D / ceil(D / 0.180)` | Raise the count and add the flag `count-conflict` | 3 |
| Shaped: `D / n` is under 0.100 m and `0.125 n − D` is at most 0.50 m | 0.125 m | Move half the shortage down at the bottom and half up at the top, through the 8 m ground join | 20 |
| Waiting for a level: `D / n` is under 0.100 m and more is missing | none yet | Ask the deck, building or bridge owner for the upper level | 25 |

These counts come from running the rule over all 402 lines and give 3,913 risers. Before raising the count, a graded flight first tries a riser of 0.200 m. The limits 0.100 and 0.200 m are chosen. The upper one is the [player controller](player-controller.md)'s step limit. The 0.180 and 0.125 m values are the two ends of the city's range. The 20% limit is chosen.

Check the ends of the rule. One riser with `D` = 0 m gives a 0.125 m step with 0.0625 m cut below and 0.0625 m raised above. Twenty-six risers over 3.491 m give 0.1343 m each. Fifty-four risers over a measured 0.09 m wait for a level, because their top is a bridge deck that bare-earth lidar removes. `D` is the size of the change, and its sign only decides which end is the bottom. If `incline` and the lidar disagree and `D` is at least 0.30 m, use the lidar. That happens for 12 flights.

The ends use the lidar height less 330 m, the game's zero level. The game's own ground is a 2 m grid from another survey, with paths smoothed, and it differs. Where Slope starts to climb, the lidar gives 1.21 m and the game 2.07 m. Join them over 8 m at each end. At distance `x` from the stair, take `t = x / 8` and `s = t²(3 − 2t)`. The height is the stair's end level times `1 − s` plus the unchanged ground times `s`. At Slope the lower join is then 6% on average and 11% at its steepest. Fading out the difference instead would leave a hollow 0.16 m deep there. A join over 20% puts the stair on the review list.

A waiting flight never shows a wrong stair. It keeps today's paving and collision until its level arrives. Existing hand-built stairs in this group already have their own levels and are not affected. Settle the rest by milestone 6 from the deck, building or terrace they join, or from a dated photo with a riser of 0.150 m.

### Length, groups and landings

The going is the level distance from one step edge to the next. Try the preferred value first.

| Material | Preferred going | Then try | Reason |
|---|---:|---|---|
| Cast concrete, asphalt, steel | 0.300 m | 0.280, 0.250 m | Inside the city's 280 to 355 mm. 0.250 m is chosen for older stairs |
| Precast blocks | 0.355 m | 0.300, 0.280, 0.250 m | A 381 mm block with 26 mm under the next one |
| Stone | 0.355 m | 0.300, 0.280, 0.250 m | Chosen to match the low, deep steps on this side of campus |
| Timber and gravel | 0.400 to 0.600 m, in steps of 0.050 m | none | At least the 381 mm in the Vermont sheet; pick the best fit |

A group of `c` risers is `(c − 1)` goings long from its first edge to its last. Use the positions in a dated aerial photo when the steps can be seen. If they cannot, find the layout that best follows the lidar line:

- Try one group, every split into two groups of at least two risers, and equal splits into three to six groups. In an equal split sizes differ by at most one, with the larger groups at the bottom.
- Try landings from 1.2 to 3.0 m in steps of 0.2 m. The limits are chosen.
- Slide the start along the line in steps of 0.1 m.
- Score each layout by the root mean square height error after removing the average error. Each extra group must improve the score by more than 0.010 m. This is chosen so that noise creates no landings. On a tie use fewer groups, then the lower start.

If the stair is still longer than its line at 0.250 m, extend it by equal amounts at both ends and flag it `long`. That happens for five flights, by up to 2.51 m in all. The median error is 0.063 m and 90% of flights are within 0.140 m. Sixteen are over 0.250 m. Those sixteen, the three raised counts, the five long ones and the two largest estimates form a review list, each needing a dated photo before milestone 6 ends.

A landing falls 1% across the stair, toward the lower side of the bank, so water runs off. Along the stair it is level. Treads fall 1% forward for the same reason. Risers are measured from edge to edge on the centre line, so the total height is still exact.

### What each material looks like

Out of 402 mapped flights, 258 have a `surface` tag. An untagged stair with an earth, gravel, grass or woodchip path at either end is timber. Any other untagged stair is cast concrete. The result is 369 cast concrete, 13 precast, 7 timber, 7 stone, 5 asphalt and 1 steel. The 36 city-only stairs are cast concrete.

- **Cast concrete.** The step edge has a 0.010 m radius, inside the city's 6 to 13 mm. Each riser leans back 0.012 m at its foot, the most the city allows as a shadow line. Treads have fine broom lines along their width, 0.003 m apart (chosen). Flights with four or more risers and no wall beside them get a 0.150 m wide side wall, 0.050 m above the line of the edges. Both sizes are chosen. Lower flights end in the grass.
- **Precast blocks.** Blocks are 1.524 m long and as tall as the riser plus 0.010 m of hidden overlap. End joints are 0.006 m wide and shift by half a block on each course. Front faces are split stone with up to 0.008 m of relief. Tops are smoother. The joint, shift and relief are chosen.
- **Stone.** The front of each step is a stone block 0.150 m deep. Behind it lie 0.100 m setts with 0.008 m joints, because the tag says `sett`. All three sizes are chosen. A dated photo replaces them.
- **Timber.** Each riser is one squared timber, 0.150 m deep and as tall as the riser plus 0.030 m below the gravel. Gravel stops 0.025 m under the timber top and dips another 0.020 m in the middle third. Two dark steel pins, 0.013 m across, show in each timber top, 0.150 m from its ends. The dip and pins are chosen.
- **Asphalt.** An asphalt tread sits behind a 0.100 m concrete edge. The edge is chosen.
- **Steel.** Treads are open grating with bars 0.030 m apart and 0.005 m thick (chosen). Shoes rest on the bars. Light, rain and snow pass through.

A contrast strip appears only where a photo shows one. It is 0.050 m wide on tread and riser. A tactile strip appears where `tactile_paving` is `yes` or `partial`. It spans the stair, is 0.610 m deep and starts one going behind the top edge. For `partial`, only the top of the highest group gets one.

### Rails

This item decides where rails run and builds a plain finished rail with collision. The later `railings-and-handrails` item may replace the model of any run and adds leaning, sliding and vaulting.

The tag says yes for 210 flights and no for 29. Of the 163 without a tag, use the city row where one matches. Otherwise a flight with four or more risers has rails. In the tagged data 155 of 167 such flights do. That is 127 flights before city rows. A shorter flight draws once. The key is `outdoor-stairs|osm:<way>|rail`. Hash it with 32-bit FNV-1a, starting at 2166136261 with prime 16777619, then the MurmurHash3 32-bit finaliser, and divide by 2³². It has rails when the result is below 17 / 32 = 0.53, the share in the tagged data. For `osm:55991170`, `osm:310711687` and `osm:574196256` the values are 0.247075, 0.053755 and 0.090659, so all three have rails. In all 21 of 36 do. The world seed is not used.

- `yes` or an inferred yes means both sides, unless a left or right tag says otherwise.
- The top of the rail is 0.920 m above the line of the step edges. The tube is 0.038 m thick. It runs level for 0.300 m past the first and last edge, then bends down to its post.
- Posts are at most 1.500 m apart (chosen) and stand 0.080 m inside the edge of the stair (chosen).
- A stair wider than 2.200 m whose tag says yes gets middle rails so that no gap is over 1.650 m. Wide plaza steps with no tag do not.
- Where the ground beside a stair is more than 0.600 m lower, the side has a guard with uprights 0.100 m apart. The spacing is chosen.

A rail stops a walking body from the ground to 0.920 m. A hand, a thrown object and a ragdoll meet the real tube and posts. Today a line in `phys.outdoor` is a solid sheet to a ball as well, so Interfaces gives a change.

### Walking on steps

There are two surfaces, as there are at the Arts steps today for the player's body and shoes.

- **The walking slope** carries the body and the camera. For each group it starts one going before the first edge and passes exactly through every edge. Its length is `c × going` and its height is `c × riser`. The steepest record has a slope of 33.1°. The steepest allowed pair, 0.200 over 0.250 m, gives 38.7°. Both are under the controller's 40° limit. Landings are level apart from their 1% cross fall, and since each is at least 1.2 m long, the slope of the next group uses at most 0.600 m of it.
- **The real treads** carry shoes, hands, dropped things and ragdolls.

The controller's rule moves along the slope at normal speed, so level progress is speed times the cosine of the slope. At 0.14975 over 0.300 m the slope is 26.5°. Walking at 1.93 m/s becomes 1.727 m/s of level progress, and running at 5.8 m/s becomes 5.19 m/s.

Each planted shoe must lie on one real tread. Its ball must be at least 0.030 m behind the edge (chosen). Keep the controller's existing limits: 0.005 m of slip while planted, 0.002 m of overlap and 0.015 m of clearance over an edge. The pelvis may move 0.13 m to fit both legs. `locomotion-gaits` later sets the full rhythm, including two treads at a time when sprinting. Until then, choose the tread nearest to the normal foot landing.

Residents, animals and the player all use the same two surfaces. Residents and animals now put body and feet alike on `Plan.floor`, so their feet need the change below. A wheelchair, stroller or loaded cart has no route over a stair. Navigation already leaves kind `steps` out of step-free routes, and that stays.

Strolling residents never use a stair today: they follow only foot and bike lines. Guided travel can cross a `steps` link, but only meetings arranged by message use it. No resident keeps right, waits on a landing or turns sideways. Milestone 2 adds those rules to guided travel. Ordinary strollers stay on their lines.

### Bikes

The game has a rental scooter and a motorcycle. Bicycles exist only as parked scenery in `src/cycle-parking.ts`, and nobody can push one. The later `bike-and-scooter-mounting` item owns getting on, off and riding. This item owns what happens to a pushed bike at a stair, for the player and for guided residents. It works for any body handed to its `carry` call. Until a real bicycle exists, only the test control can place one, so players never see a stand-in.

Times and speeds here are chosen for a fit adult with a 14 kg city bike.

1. The person walks beside the saddle and pushes at 1.30 m/s. The front tyre is 0.90 m ahead of their body.
2. When the tyre reaches the first edge and they still walk toward it, the bike is lifted in 0.90 s. Letting go of the key during the lift puts it back down.
3. One hand holds the top tube and one the bars. The lowest part of each tyre stays at least 0.060 m above the edge line. The person keeps 1.10 m/s on the level and 0.80 m/s of level progress on steps. They cannot run or jump.
4. When the body is 0.90 m past the last edge on level ground, the bike goes down in 0.70 s. Between two groups of one stair it stays up, because no landing is longer than 3.0 m.
5. Turning round on the stair is allowed at any time. Letting go of the bike makes it a loose body that slides and tumbles down the real treads.

Carrying needs 1.05 m of clear width. If less is free because someone is standing there, the person waits. After 3.0 s a resident steps back to the nearest landing. The player can always walk back.

Nine flights have `ramp:bicycle=yes`, two in Waterloo and seven in Kitchener. They get a steel channel 0.100 m wide and 0.030 m deep, 0.250 m inside the right side going up. All three numbers are chosen. The bike rolls in it with no lift, at 0.70 m/s of level progress. The channel runs from one going before the first edge to the last edge. The wheels are 1.05 m apart (chosen). The person walks on the treads beside it. Two of the nine are the approaches to a bridge over the expressway and wait for its deck level.

A person riding toward a stair is not stopped by an invisible wall. The front wheel meets the first riser or drops over the first edge. The riding owner decides if the rider falls.

### Winter

Read snow depth, wetness and ice from the [surface weather layer](surface-weather-layer.md) with `sample(hit)`, giving the hit's normal and part. Its own snow estimate reaches only about 0.05 m, and it draws snow as colour. Deeper snow comes from a weather reading or the test control. This item adds the shape and registers no weather channel. Snow lies on treads, landings and side walls. It forms no layer on risers or under a rail. Steel grating holds none until depth passes 0.030 m, then half of the rest (both chosen).

For a snow depth `h`, riser `r` and going `g`, the top of the snow is `h` plus the average tread height from the point to a distance `w` up the stair:

`w = g × clamp((h − 0.050) / (2 r − 0.050), 0, 1)`

Looking only up the stair keeps the snow from ever dipping below a tread edge. Up to `h` = 0.050 m the window is 0, so each step stays sharp and its riser is bare. At `h` = 0.100 m on a 0.14975 by 0.300 m step, `w` is 0.060 m and each edge becomes a 68° bank. At `h` = `2r` the window is one full going and the stair is a plain slope of 26.5°. Deeper snow stays a plain slope. The formula is chosen. Shoes and bodies rest at the tread height plus 0.35 `h`, chosen as trodden snow until the snow items provide their own depth.

Each stair is `cleared`, `left` or `closed`.

- A city row with `PLOW` is cleared (6 rows). A row with `NONE` is left (66). Five rows say `NA` or nothing and use the next rule.
- Without a row, a stair is cleared when it is on the main campus, or `lit=yes`, or joins a building's entrance walk. Any other is left. This rule is chosen.
- A stair with a `seasonal` tag that leaves out winter is closed from 1 December to 31 March (chosen dates). One is tagged this way, `osm:41183917` with 28 risers. A chain with a small sign hangs across both ends 0.900 m up. A person can step over it, and routes avoid it. This stair is outside today's world.

Clearing makes a strip in the middle. Its width is the clear width less 0.150 m on each side, and never less than 0.900 m unless the stair is narrower. Snow beside it piles to 1.5 times its depth, at most 0.450 m. The strip shows wet dark treads while the surface is wet. Tan sand covers 15% of it, mostly in the back 0.080 m of each tread. These sizes are chosen. When `snow-clearing` exists it says when crews come. Before that, the strip opens over 60 s once `environment-state` has reported no snowfall for four hours of game time, and only while no camera is within 60 m. On loading a game, take the strip as open unless snow is falling.

This item reports the material and whether a spot is on the strip. The ground owner sets grip.

## States and edge cases

- **Loading today.** The ground cut must exist before the first terrain tile is shaped. So the stair file and the four Blender parts load before `new Plan`, beside `assembly.json`. Every stair is then complete from the first frame. Its meshes come and go with their tile. The floor and rails stay.
- **A load fails today.** Catch the error inside the loader. An error from a feature's `setup` stops every feature and the map. If the file or a part fails, build no stairs. If one record fails its check, leave out that stair alone. The old paving, ground and collision remain. Report the ID once. The next page load tries again.
- **Loading once city terrain exists.** Then a tile can arrive late, so the old ground, paving and collision stay together and everything new appears in one update. No update may show a slope with steps poking through it. A failed tile keeps the old ground and tries again when next requested, never more than once in 30 s (chosen). Drop a result with an old terrain revision and release its buffers.
- **Someone is standing there.** This can only happen with late tiles. Do not switch while a body is inside the stair's area grown by 2 m. If its new height would be within 0.200 m, it may switch and the feet refit. Otherwise wait until the body leaves.
- **Terrain changes later.** City terrain's `terrainChanged` marks the stair old. It solves again only if either end moved by more than 0.005 m (chosen). Riser count never changes because of terrain.
- **Two stairs share a landing.** Mapped neighbours can meet end to end. The shared end uses one height, the mean of both, with a weld of 0.001 m. The three Arts flights (`osm:182463028`, `osm:1577469191`, `osm:1577469192`) also meet this way, but they are hand-built and keep their own heights.
- **A stair overlaps an existing one.** The existing stair wins. The record points to it and builds nothing. If a lidar height is more than 0.050 m from a hand-built landing, list it and keep the hand-built one. The west stairs of E5 (`osm:182090042`) have this problem: the terrain is at 5.683 m above a 5.617 m landing. Cut the terrain there.
- **A single riser.** Twenty-three records have one, three of them from a mapped count. It is an edge across the path with no side walls and a 0.300 m slope.
- **Two people meet.** On a stair with 1.200 m or more between rails, each moves to the right and passes. On a narrower one, the person going up waits on the nearest landing. If the player blocks the way for 3 s, residents turn sideways to pass. This is the milestone 2 behaviour of guided residents.
- **The player runs into someone.** The normal body contact applies to both. Neither is pushed through a rail. The ragdoll owner handles a fall.
- **A car or scooter.** Wheels meet the real risers. A riser over the wheel's climb limit stops it. Vehicles never use the walking slope. That needs a change in `pavement`, given below.
- **Sitting and jumping.** A jump can land on any tread.
- **Rain.** Water darkens treads and drips from edges through the weather layer. No pools form, because every tread and landing falls 1%.
- **A pause, a phone call or lost focus.** A lift or set-down stops where it is and goes on afterwards. A cutscene or a fall during a lift drops the bike as a loose body.
- **Saving.** Nothing about a stair is saved, since it is the same in every world. Damage and dropped bikes are saved by their own owners with this item's part IDs. While a bike is carried, this feature saves one row with the bike, the stair and the nearest end or landing. On loading, the bike stands there beside the player and the row is cleared. This needs `version` and `accepts` on the feature module.
- **Breaking.** Each group has separate parts for treads, each side wall, each rail post and each rail length, with their real materials. Do not merge them into one body.

## Interfaces

Put the code in `src/things/outdoor-stairs/`, tools and Blender sources in `tools/things/outdoor-stairs/`, and exports in `public/assets/things/outdoor-stairs/`. The feature module lists `material-library`, `placement-data`, `ground-surfaces`, `level-of-detail`, `player-controller`, `physics-and-ragdoll`, `navigation`, `surface-weather-layer`, `environment-state` and `world-streaming` in `requires`, and from milestone 4 `held-props-and-grips`. All of these exist. `city-terrain-elevation` has only a spec. A missing required module stops the whole game, so add it when it is built. `player-controller` must not depend on this item in return. It gets a small registration call, described below.

Placement data streams in after the ground is shaped, so it cannot place the cuts. Compile the family once more into `public/assets/things/outdoor-stairs/stairs.json`, with solved heights, for the loader above. `src/main.ts` and `tests/world.mjs` both read it into the campus data before `new Plan`.

### What this item provides

- `flights(bounds)` and `flight(id)` return the record, its groups with real heights, its materials, its state and its revision.
- `treadAt(x, z, y)` returns the real tread height, material and part near height `y`. `walkAt(x, z, y)` returns the walking slope and its normal. Both return nothing outside a stair. `y` picks the right level where a stair passes under a deck.
- `railRuns(bounds)` returns each rail with its points, height, thickness, side and post positions. `railings-and-handrails` calls `replaceRail(run, model)` to take one over. Collision and drawing change together.
- `carryAt(id)` returns the lift and set-down places, clear width, channel and who is on the stair.
- `stairReady(keys, revision)`, `stairChanged` and `stairFailed` report loading. A caller waits for the first and never guesses a time. `solids(box, body)` gives physics the exact tread, side wall, tube and post shapes.

### Changes to existing code

- **Terrain, today.** Follow `src/coutts-steps.ts`. Each stair gives one `Grade` (`box`, `at`, `fine`) that pulls the ground 0.10 m (chosen) below the treads and makes the 8 m join. Add them to the single `terrain.grade([...])` list in the `Plan` constructor in `src/layout.ts`. A second call would erase the existing grades. Each must return `y` unchanged on and beyond its box. Do not edit the height grid.
- **Terrain, later.** `stageTerrain`, `terrainReady` and `terrainChanged` are only described in the city terrain spec. When that item is built, move the cuts to `stageTerrain` and allow late tiles.
- **Ground.** The paving follows the lowered ground, so the cut hides it. `stageGround` cannot remove paving: it only changes the kerb shape of a known ring road run and refuses any other ID. `supportsAt` knows only the ground and one deck. Treads therefore answer through `treadAt`, with their own material kind. If paving still shows, void that area in `tools/things/ground-surfaces/corrections.mjs` and rebuild the ground files.
- **Player feet.** `stoneAt` in [feet.ts](../../src/things/player-controller/feet.ts) and `planAt` in [support.ts](../../src/things/player-controller/support.ts) name the Arts steps directly. Give the controller `registerSteps({tread, walk})`. The Arts steps become its first entry and outdoor stairs the second. Keep `artsSide` for the curved edge. `shoes()` in the controller's `qa.ts` and `boundary` in its `sweep.ts` read the same list. No such call exists today. Milestone 1 delivers it for the player, so the body has the slope's angle and shoes never rest on the slope. Milestone 2 checks the planting and adds everyone else.
- **Walking slope.** The `Plan.floor` list in `src/layout.ts` asks `walkAt` after all its hand-built entries and before the terrain. Do not put outdoor groups in `phys.stairs`. `src/interiors.ts` replaces that list whenever the player enters or leaves a room, every height call scans all of it, and a flight with `treads` gives the stepped aisle motion of raked halls. The chase camera therefore keeps its angle outdoors, as at Arts.
- **Solid shapes.** `liveWorld` in `src/things/physics-and-ragdoll/world.ts` turns any special floor into triangles on a 2 m grid. On a stair those would be neither treads nor slope. Skip those cells inside a stair and add `solids` for everything except walking bodies. `pavement` in that folder's `road.ts` must read `treadAt` for wheels.
- **Rails.** Rails join `phys.outdoor` as slender lines, marked so that `liveWorld` uses them only for walking bodies. `Bounds` cannot remove a line today. Add a remove call for `replaceRail` and later unloading.
- **Residents.** `src/crowd.ts` poses each person on `Plan.floor`. Pass `treadAt` for the feet where it answers, and keep the body on the slope. Do the same in `src/pet-walk.ts` and `src/dog-walk.ts`. `fitSoles` belongs to the player only. Put the passing rules in `guide` in `src/things/navigation/thing.ts`, which already moves people through `crowd.guidance`.
- **Map.** `tools/map.mjs` keeps importing the lines with kind `steps`. `tools/path-grade.mjs` keeps the ground fixed along each whole line. The strip that `src/things/ground-surfaces/ring.ts` lays along `steps` stops at the stair's area. Any added line or link changes the exact counts in `tools/things/navigation/coverage.mjs` (191 steps, 7,344 streets, 22,659 points). Update them in the same change, with the additions read from the family file.
- **Bikes.** Held props can hold a unit with two hands and has a `stroller` profile that is pushed, but no bicycle and no stair rule. Add a `bicycle` profile and this item's `carry(actor, unit)`, which `bike-and-scooter-mounting` can later call. Limit the player's speed with `Walker.pace`. `src/recovery.ts` uses it too, so take the lower limit and restore it afterwards.
- **Test page.** `window.walk` in `src/main.ts` lists its controls one by one. Add a `stairQA` getter there.

### Existing stairs that stay

Keep the models, floors, collision and tests of these owners: `arts-steps.ts`, `coutts-steps.ts`, `graduate-steps.ts`, `math-steps.ts`, `environment-plan.ts`, `west-jerome-plan.ts`, `perimeter-plan.ts`, `park-terraces.ts`, `park-stadium.ts`, `city-gallery-plaza.ts`, `west-heights-terrace.ts`, `study-terrace.ts`, `porter-plan.ts`, `south-campus-hall.ts`, the E5 west stairs, the Village 1 receiving stair, the station steps and the science approaches. Each gets a record with `builder` in its `attributes` set to its owner. `drawSteps` and `stepRails` in `src/site-stairs.ts` stay for the owners that use them, with their tools and tests. Leave `src/stairs.ts`, which is for interiors. Delete nothing before milestone 6. Then flat paving that no caller uses under a finished stair may go.

Photo evidence beats a tag. Coutts has 20 risers from photos and survey while its tag says 19, and the 20 stay.

### Who else uses this

`railings-and-handrails` and `campus-walkways` depend on this item. `nature-trails`, `retaining-walls`, `accessible-ramps`, `locomotion-gaits`, `sit-anywhere`, `traversal-markup`, `surface-footstep-foley`, `snow-clearing`, `skateboarding`, `ladders-and-fire-escapes` and `light-bollards-and-step-lights` can read the same calls. At a join the stair's end height wins.

## Coverage

Cover all 438 outdoor flights: 253 in Waterloo, 149 in Kitchener and 36 that only Kitchener lists, with a mapped length of 275 m together. The 402 mapped ones touch 168 tiles of 256 m by their first point. The densest tile is `-1_0` on campus, with 21 flights and 174 risers.

Leave out the 32 Waterloo ways that are indoors, in tunnels or between building levels. Write each one with its tag in `tools/things/outdoor-stairs/excluded.json`, because the family format has no list for exclusions. Their buildings own them. House steps belong to `porches-steps-and-stoops` and private garden steps to `residential-hardscape`. Mapped private and customer-only stairs stay in, but routes for people without permission leave them out.

The 36 city-only rows have a line, a material, a railing value and a width, but no riser count. Milestone 1 samples their heights with the same lidar rule.

In today's world the player can reach 181 mapped flights. Its four precast ones already have hand-built ground, and its one steel stair waits for a level. Milestones 1 to 5 build today's world. Milestone 6 needs ground for both cities and cannot start before city terrain delivers it.

Milestone 6 ends when the family report shows 438 records, no missing fact, no waiting level, an empty review list and one builder for each flight.

## Art direction

A concrete stair reads as light treads and darker risers, with one thin highlight on every edge. Keep the highlight soft. A hard white line looks like paint. Old concrete is warmer at the worn middle, darker in the back corner and streaked under rail posts. Chips are small and only on edges. A chip is at most 0.030 m wide, and one tread in eight has one. Both limits are chosen.

| Part | Base colour | Roughness | Metalness |
|---|---|---:|---:|
| Concrete tread, dry | `#a9a59c` | 0.88 | 0 |
| Concrete riser and back corner | `#8f8b83` | 0.92 | 0 |
| Precast face | `#97938b` | 0.94 | 0 |
| Limestone step | `#b3a98f` | 0.80 | 0 |
| Weathered timber | `#74624d` | 0.90 | 0 |
| Trail gravel | `#93897a` | 0.97 | 0 |
| Galvanized rail | `#a4a8aa` | 0.45 | 1 |
| Painted rail, worn | `#26282a` | 0.55 | 0 |

These values are chosen starting points and must be compared with dated photos of the test stairs in the same light. Use the concrete, pavers, asphalt, wood and metals families of the [material library](material-library.md). Bind clean, used and worn by its owner hash, 20, 65 and 15%. This item adds no private texture. Broom lines, joints and dirt are made in the shader and fade out before they are thinner than one pixel. With a 55° field and 900 pixels of height, one metre at distance `d` covers 864 / `d` pixels, so 0.003 m broom lines fade between 1.8 and 2.6 m.

Build the timber, precast block, rail post and rail bend in Blender. Reuse them with small changes in turn and colour. Put each beside `public/assets/campus-bench.glb`, the approved size reference, on the same ground. Compare the edge radius, weight and wear.

**Limits for detail.** Steps, landings and side walls have one form at every distance, so nothing can pop. A riser uses at most 48 triangles, including its share of the side walls. A rail run uses at most 1,200 triangles close by, with 16-sided tubes. Past 40 m it changes to at most 160 triangles with six-sided tubes. At 40 m a 0.038 m tube is 0.82 pixels wide, so the change is below one pixel.

**Limits for a whole view.** The busiest place has 61 flights and 554 risers within 300 m. Twelve flights are within 60 m, so all of their rails can be counted as close. With two rails each the worst case is:

- steps: 554 × 48 = 26,592 triangles;
- close rails: 12 × 2 × 1,200 = 28,800;
- far rails: 49 × 2 × 160 = 15,680;
- total: 71,072 triangles.

Snow adds at most 24 triangles a riser, or 13,296. Draw steps and rails in one batch each for every tile, at most 16 calls in one view and 16 more for shadows (chosen, for eight visible tiles). The mesh data of the densest tile may use 2.2 MB. That is 58,752 close triangles with 32-byte vertices. New texture memory is 0 bytes. The shared material arrays are 6,991,040 bytes with ASTC 4×4 or BC7, or 27,962,000 bytes with the plain fallback, and are paid for by their owner.

Steps and rails cast and receive shadows. Rail shadows come from the close form within 40 m.

## Milestones

```json
[
  {
    "title": "Stair records and the first concrete stairs on campus",
    "goal": "Compile all 438 flight records with sources and solved heights, then build the solved cast concrete flights in today's playable world with terrain cuts, landings, side walls, collision, a smooth walking slope and one step registry for the player in place of flat paving."
  },
  {
    "title": "Feet, people and routes on every tread",
    "goal": "Finish foot planting for the player, make residents and animals use the same treads, and give guided residents routes and passing rules on all built stairs."
  },
  {
    "title": "Precast, stone, timber, asphalt and steel stairs with rails",
    "goal": "Add the other five constructions, the plain finished rails and guards, bike channels and tactile strips, each following its record and reviewed beside the approved size reference."
  },
  {
    "title": "Carrying and wheeling bikes on stairs",
    "goal": "Let the player and guided residents lift a pushed test bike at the first step, carry it up or down, wheel it in a channel, set it down or drop it on the real treads."
  },
  {
    "title": "Snow, sand and closed stairs in winter",
    "goal": "Shape snow over the steps by depth, clear a strip on maintained stairs with sand and side ridges, leave trail stairs covered and close the seasonal stair."
  },
  {
    "title": "Every stair in both cities, checked and within budget",
    "goal": "Once city terrain covers both cities, build all remaining flights in Waterloo and Kitchener, settle every waiting level and review item, join each to its neighbours and prove loading, detail and speed limits over the whole map."
  }
]
```

## Acceptance checks

**Setup.** Use desktop Chrome on Ralph with Metal, 1,440 by 900 pixels, scale 1 and the player view's 55° vertical field. Capture cases set `when` to `2026-10-06T13:00:00-04:00`, `sky` to Clear and `seed` to 713. Replacing the browser's date alone does not set the game's date. Start from a clean browser context. Wait for `stairReady` on the named tiles, for `walk.streaming.drain()`, for fonts and for zero loading opacity. Never wait a fixed time. Milestone 1 adds `registerCapture('outdoor-stairs', adapter)` and a loopback control `walk.stairQA` with `state(id)`, `detail(mode)`, `fail(tile)` and `place(id, x, z, yaw)`. `fail` is kept for the browser session and acts on the next page load. `place` stands a copy of a record on flat ground with a 1.2 m platform at its top. Milestone 2 adds `feet()` and `resident(route)`, milestone 4 adds `bike(x, z)` and milestone 5 adds `snow(depth, care, dryHours)`. None exist today. Film from an independent harness camera. It has a 56° field and does not move the player or the player's own view.

Poses are metres east and south, then `walk.go` yaw in radians. All pitches are 0.10 unless stated. Heights are on the game's scale.

| Name | Record | Player start and yaw | Wide camera, looking at |
|---|---|---|---|
| Slope | `osm:167410429` | (−380.280, −209.505), 1.372 | (−391.1, 6.4, −199.4), (−388.7, 2.9, −211.2) |
| Channel | `osm:182950663` | (101.691, −59.407), 2.023 | (89.1, 6.0, −61.6), (96.9, 2.4, −57.1) |
| Stone | `osm:815045374` | (−165.044, −47.277), −0.120 | (−154.6, 4.0, −49.0), (−164.6, 0.4, −51.0) |
| Timber | `osm:709513127` | (1001.550, −119.550), −0.882 | (1012.8, 9.0, −114.5), (1005.8, 5.8, −123.0) |
| Precast | `osm:1056324243` | (4508.871, 2178.738), −2.334 | (4506.3, 12.0, 2188.7), (4512.5, 8.4, 2182.2) |

The starts at Slope, Channel, Stone and Timber are inside the world, dry and free of collision in the offline map data. The four sight lines cross no mapped building or wall, and no mapped tree stands within 4 m of them. Anything not in the map data still has to be checked. Precast is outside today's world, with no ground tile, so its row serves milestone 6 only. Before that use `place` on the open lawn at (−80, −416), which is flat within 0.12 m over 24 by 14 m and has no mapped object within 50 m.

1. **Milestone 1, records, no view.** In Node run the family check and a test over the compiled file. Expect 438 records, 402 with an `osm-` key and 36 with `kit-`, and 32 rows in `excluded.json`. Expect 181 mapped flights inside `insideWorld` and no city-only one. Before any photo review expect 321 plain, 33 graded, 3 with a raised count, 20 shaped and 25 waiting among the 402, and 3,913 risers. Every riser must be from 0.100 to 0.200 m, every landing at least 1.2 m and every slope outside the steps at most 20%. For each solved flight the group heights plus the leftover slope equal the record's height change within 0.001 m.
2. **Milestone 1, normal view, Slope.** From the player start expect two groups of 11 risers. Each riser is 0.14975 m and each going 0.300 m. The first edge is 4.30 m ahead at (−384.495, −210.355). The last edge is at (−392.926, −212.055) and the landing between the groups is 2.60 m long. Read the levels from the drawn mesh: bottom near 1.21 m, landing 1.647 m higher and top 3.2945 m above the bottom, each within 0.005 m of the record. The previous release shows smooth paving here.
3. **Milestone 1, walk, Slope.** Hold W from 0.00 to 8.40 s from the start and film from the wide camera. The body should begin to rise at 2.22 s, reach the landing slope's end at 4.13 s, start the second group at 5.33 s and reach the top at 7.24 s, each within 0.10 s. These come from 1.93 m/s on the level, 1.727 m/s of level progress on the steps and 0.15 s lost at the start. Release at 8.40 s and stop within 0.20 m. Between presented frames the camera height must not change by more than the slope allows plus 0.005 m.
4. **Milestone 1, wide view, Slope.** From the wide camera no terrain, grass or old paving may show through a tread, riser or side wall. Shoot a ray down every 0.05 m over the stair area grown by 8 m. The first hit inside the stair is a stair part. Outside it the drawn ground and the collision agree within 0.005 m. The terrain at the outer edge of the join is unchanged within 0.001 m. The lower join is at most 12% steep and has no hollow.
5. **Milestone 1, edge cases, waiting and failed.** For `osm:368682720`, at (37.6, 118.9) on campus, which has 19 mapped risers but only 0.21 m of measured change, expect state `waiting`, today's paving and no step mesh. Then call `fail('-2_-1')` and reload the page at Slope. The old paving and its collision must stay, `stairFailed` must report once, every other feature must run, and W from the start must still carry the player up. Clear the failure and reload. The ground cut, steps and collision must all be there in the first drawn frame.
6. **Milestone 2, normal view, feet.** At Slope repeat the walk with a side camera 3 m from the player, following along the stair at tread height. On each planted frame both soles lie on one real tread. The ball of the foot is at least 0.030 m behind the edge, the overlap is at most 0.002 m, the slip at most 0.005 m, and each swing foot clears each edge by at least 0.015 m. Stop W at 3.20 s on the first group. Within 0.30 s each foot must rest on its own tread. Watch the clip at full and quarter speed for sliding, straight knees and hip jumps.
7. **Milestone 2, wide view, people.** With `resident` send one guided person up and one down Slope at 1.33 m/s, the pace of guided travel, starting at opposite ends at 0 s. Film from the wide camera for 20 s. Both keep right, no bodies or arms pass through each other or a rail, their shoes rest on treads within 0.005 m, and both reach the far end. Then stand the player on the landing in the way of a third person. That person must be past the player within 6 s without pushing them.
8. **Milestone 2, edge cases, down, run and old stairs.** Start at (−395.400, −212.554) facing yaw −1.770 and hold W down the stair, then repeat with Shift. No foot may hang in the air and the body must never lose support. Then run `tests/arts-steps.test.mjs`, `tests/coutts-steps.test.mjs`, `tests/coutts-wall.test.mjs`, `tests/graduate-steps.test.mjs`, the player controller's `routes.test.mjs` and the movement test course. Their floor heights must match the previous release within 0.000001 m. A step-free route from the bottom to the top of Slope must not use the stair. A normal route must.
9. **Milestone 3, normal views, five kinds.** View Stone and Timber from their starts. Use `place` for a copy of Precast with its first edge 3.60 m ahead of the player. Expect 6 risers of 0.1651 m with a going of 0.355 m at Stone, 16 of 0.180 m with 0.400 m at Timber and 9 of 0.1434 m with 0.355 m at Precast. Walk each: hold W until the top is passed. Expect the top at 2.69 s, 4.87 s and 3.62 s, each within 0.10 s. View asphalt at `osm:710558646` from (−23.4, 216.0), looking down it at yaw 0.439. Use `place` for the steel stair `osm:742358014` with risers of 0.150 m, since the real one waits for its level. Place each kind beside the bench and compare with dated photos at matching distance and light.
10. **Milestone 3, wide view, rails.** From each wide camera and from Slope measure every rail in the mesh. The top is 0.920 m above the edge line within 0.005 m, the tube 0.038 m thick, the level ends 0.300 m long and the posts at most 1.500 m apart. Run diagonally into a rail at Slope for 2 s. The body must stop without passing through, shaking or climbing it. Throw a ball at the gap below the rail and expect it to pass, then at the tube and expect it to bounce. Drop a ball on a tread and expect it to rest on that tread, not on a slope.
11. **Milestone 3, edge cases, draws and strips.** In Node check that the first three rail draws equal 0.247075, 0.053755 and 0.090659, and that 21 of the 36 short untagged flights have rails before city rows are applied. At Channel expect one channel, 0.100 m wide, on the right going up. On a built flight tagged `tactile_paving=yes` expect a strip at least 0.610 m deep, starting one going behind the top edge. On one tagged `no` expect none.
12. **Milestone 4, normal view, carry.** At Slope place a test bike beside the player at the start and hold W. Expect the lift to start at 2.77 s and end at 3.67 s, the first group to begin at 4.36 s and end at 8.49 s, the second to end at 14.70 s, and the bike to be back down by 16.22 s, each within 0.20 s. Both tyres stay at least 0.060 m above the edge line and nothing passes through legs, steps or rails. Hands stay on the frame within 0.010 m.
13. **Milestone 4, wide view, channel.** At Channel place the bike and hold W. No lift may happen. The wheels must stay in the channel within 0.010 m. With `d` as the record's distance from the start to the first edge, the rear wheel leaves the channel at 0.15 + (`d` − 1.20) / 1.30 + 5.85 / 0.70 s, within 0.30 s. My fit gives one group of 16 with `d` = 3.10 m, so about 9.97 s. A guided resident with a test bike does the same on the next run. Film from the wide camera.
14. **Milestone 4, edge cases, stop and drop.** At Slope release W 0.45 s into the lift and expect the bike back on the ground within 0.70 s. Repeat, turn round on the sixth tread and walk back down. Repeat and drop the bike on the second group. It must slide or tumble on real treads, never sink more than 0.010 m and come to rest. Save while carrying, reload and expect the bike set down beside the player at an end or a landing.
15. **Milestone 5, normal view, depth.** Set `when` to `2027-01-20T13:00:00-05:00` and clear sky. At Timber use snow depths of 0, 0.050, 0.100, 0.180 and 0.360 m with care `left`. Sample the snow height every 0.02 m along the middle. It must match the window formula within 0.005 m. At 0.360 m it is a plain slope of 24.2° within 0.5°. At 0 m the picture equals the dry stair. At 0.050 m every riser is still bare.
16. **Milestone 5, wide view, cleared.** At Slope use depth 0.100 m with care `cleared`. Expect a bare strip with sand in its back corners, side ridges 0.150 m high and dark treads while wet. Compare beside Timber with the same depth. Walk both and confirm shoes rest on the strip or on trodden snow at 0.035 m above the tread, within 0.005 m.
17. **Milestone 5, edge cases, closed and change.** In Node, `osm:41183917` is closed on 1 December and 31 March and open on 30 November and 1 April, and routes avoid it only while it is closed. Its real place is outside today's world, so use `place` for a copy. The chain is visible at 0.900 m only on the closed dates. At Slope set a depth of 0.100 m with `cleared` and 3 h 59 min without snowfall, and stand 61 m away. After one more minute of game time the strip opens over 60 s. Repeat at 20 m, where it must wait. The previous snow must never vanish in one frame.
18. **Milestone 6, whole map, no view.** In Node expect 438 flights with one builder each, no `waiting` state, an empty review list and dated evidence for every settled item. Every end meets its path within 0.005 m. Every flight can be walked both ways in a headless body test at walking and running speed, built like `cross` in the controller's `routes.test.mjs`. For each one, compare its hand count in a dated photo with the record in a random sample of 40, seed 713. At least 38 must agree exactly. Fix and record any that differ.
19. **Milestone 6, wide and normal views, both cities.** This check needs city terrain, since the last four places have no ground today. Record one player view and one wide view at Slope, Timber, Precast, the 31-riser stair `osm:204281878`, the bridge approach `osm:93948462` and one city-only stair. Fly along the campus tile `-1_0` at 20 m/s and 30 m height. No stair may appear, vanish or change shape in view. Then fail one city tile while it loads. The old ground must stay, and after 30 s one update must bring ground, steps and collision together.
20. **Milestone 6, edge case, detail.** At all wide cameras take one frozen frame with automatic detail and one with full detail everywhere. Outside rails each colour channel may differ by at most 2 of 255 at any pixel. On rails allow 8 of 255, chosen because a tube near one pixel wide depends on edge smoothing. Move the camera from 42 to 38 m from the nearest rail in 0.05 m steps. No rail pixel may change by more than 8 of 255 beyond what the same move causes at full detail. Turn away, unload the tile and come back 20 times. Buffers, textures and bodies must return to their starting counts.
21. **Every milestone, speed.** Before milestone 1 record a baseline at Slope and at (−6, 66) looking to yaw 0. That is open ground with 32 mapped flights within 150 m. In an ordinary `?qa` page draw five frames, then time 20 frames with a pixel readback. Take the 10th and 19th of the sorted times. Compare the new and previous release in three pairs and reverse the order in the second. The median may rise by at most 0.30 ms and the 95th percentile by 0.60 ms, chosen as under 4% of a 16.7 ms frame. Building one tile's stairs may use 4 ms in all, split into slices of at most 0.5 ms a frame, also chosen. None of these times has been measured, so change the limits if the baseline shows they cannot be met. Read the renderer's counters and stay inside 71,072 stair triangles, or 84,368 with snow, 16 calls plus 16 for shadows and 0 bytes of new textures.

## Out of scope

- Stairs inside buildings, tunnels, stations and parking structures belong to their buildings. Fire escapes belong to `ladders-and-fire-escapes`.
- House steps and garden steps belong to `porches-steps-and-stoops` and `residential-hardscape`.
- Leaning on, sliding down or vaulting a rail, and rail models beyond the plain one, belong to `railings-and-handrails`.
- Ramps, retaining walls, bridge decks and trail surfaces belong to their own items.
- Riding, locking, buying and storing bikes belong to the bike items. So does riding down a stair.
- Stair rhythm by gait, stumbles, sitting on steps, skate tricks and footstep sounds belong to their own items, which read the treads from here.
- Snow crews, salt, melting and grip belong to the winter and ground items.
- Breaking stairs is later work.
