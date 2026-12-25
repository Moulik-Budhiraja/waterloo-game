# Roundabouts

## Summary

Build every roundabout in Waterloo and Kitchener as a real circle that traffic and people use correctly. Each one gets a measured circle, a raised and textured truck apron, a planted centre that hides the far side, raised splitter islands with cut paths, and crosswalks set back from the circle. Drivers give way to anyone already going round. Long trailers cut the corner over the apron. Residents cross one direction of traffic at a time and wait on the splitter island.

The game already draws two roundabouts, both on Hagey Boulevard: one at Frank Tompa Drive and one at Wes Graham Way. Nobody ever yields at them. Only Hagey Boulevard has traffic, so the two directions pass on opposite sides of the island and never meet. The game also runs two lanes through circles that really have one. Milestone 1 corrects how the two circles look and leaves today's lanes running. Milestone 2 changes the lanes and makes traffic and people use the circles. Milestone 3 builds the rest of both cities.

This item owns the circle itself: its plan, apron, central island, splitter outlines, crossing setbacks and a basic yield rule. `roundabout-signs-and-islands` and `roundabout-driving` later add signs and fuller driver behaviour.

## References

All sources below were read on 24 December 2026. No video was played and no game footage was timed. Timings come from published measurements or are marked chosen.

### How people use them here

- The [Region of Waterloo roundabout page](https://www.regionofwaterloo.ca/programs-and-services/roads-and-transportation/road-safety/roundabouts/) is the source for behaviour. Drivers slow down, pick a lane from the signs, yield to traffic already in the circle, do not change lanes inside, and signal right to leave. Large vehicles may use the whole circle. Pedestrians are told to "Step to the curb and point across the road", make eye contact with the drivers in every lane, start only once drivers have stopped, wait on the splitter island and never walk through the middle. It says the planted centre blocks oncoming headlights and shows drivers that they cannot go straight on.
- [Dahl and Lee, 2012](https://files.topslab.wisc.edu/publications/2012/Empirical%20Estimation%20of%20Capacity%20for%20Roundabouts%20Using%20Adjusted%20Gap-Acceptance%20Parameters%20for%20Trucks%20(2312-04).pdf) filmed the roundabout at Arthur Street and Sawmill Road in the Region on 13 January 2011. Its inscribed circle is 60 m across. Tables 3 and 4 give a critical headway of 4.1 s for cars and 5.7 s for trucks. The follow-up time is 2.3 s for a car behind a car, 5.0 s for a truck behind a car, 6.8 s for a car behind a truck and 7.4 s for a truck behind a truck. Free-flow speed in the circle is 39 km/h for cars and 30 km/h for trucks.
- The Region's [safety pilot page](https://www.regionofwaterloo.ca/en/living-here/roundabout-pedestrian-safety-pilot.aspx) and its [3 September 2025 article](https://aroundtheregion.ca/testing-new-safety-features-for-region-of-waterloo-roundabouts/) describe raised crosswalks at Homer Watson Boulevard and Block Line Road, and raised crosswalks with flashing lights at Erb Street, Ira Needles Boulevard and Erbsville Road.

### How they are built

- The Region's [design exceptions, version 2, 1 February 2019](https://www.regionofwaterloo.ca/media/e3mjp3jf/tac_-canadian_roundabout_guide_-_row_design_exceptions.pdf) ask for the following: an apron of at least 3.0 m on every single-lane circle, crosswalks 12 to 13 m back from the yield bar, ladder markings, WB-20 and WB-17 design trucks, and a multi-lane roadway crowned two thirds of the way in. A two-lane circle has 4 m of coloured impressed concrete, 3 m of grass, then a mound 1.0 m high with shrubs and trees. A single-lane circle has the apron, 3 m of grass, then shrubs and trees.
- Waterloo drawing [CW-225, May 2023](https://www.waterloo.ca/media/su4lozmd/225-depressed-curb-details-for-roundabouts.pdf) shows crossings at least 2.5 m wide, at least 1.5 m clear between splitter curbs, a slope of at most 5 %, curbs lowered across the whole crossing, rust-coloured tactile plates and grey impressed banding.
- For comparison: [Oshawa OS-803](https://www.oshawa.ca/media/xjbba0bn/os-803.pdf), [Barrie R327](https://www.barrie.ca/InfrastructureStandards/R327.pdf) for two-lane circles, and the [Hamilton landscape guideline](https://www.hamilton.ca/sites/default/files/2026-07/pedpolicies-roundabout-landscape-design-guidelines.pdf), for plant lists and clear sight zones.

### Where they are

- The [Waterloo Roads layer](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Roads/FeatureServer/0) holds 108 roundabout segments, which group into 30 circles. The [Kitchener Roads layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0) holds 158, which group into 40. Three circles appear in both, so the two cities list 30 + 40 − 3 = 67 circles. [OpenStreetMap](https://www.openstreetmap.org/copyright) (© OpenStreetMap contributors, ODbL) has 85 candidates, of which 25 match neither city. That makes 67 + 25 = 92 candidates.
- The City of Waterloo [spring 2026 aerial photograph](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, at 0.10 m per pixel, is the measuring source for Waterloo circles. Kitchener's aerial photographs may only be compared by eye, never traced or redistributed.

### Conflicts and gaps in the evidence

- The wishlist says the Region's first two roundabouts were built on Ira Needles Boulevard in 2006. The Region's own design document says it has built them since 2003. The [Kittelson database](https://roundabout.kittelson.com/Roundabouts/Details/1430) dates Ira Needles and Highview Drive to 2006. Store each source with its date. Never show the player the 2006 claim.
- The height of the province's apron curb, MTOD 600.091, could not be found. The apron edge height below is therefore chosen.
- The overall length and tractor wheelbase of the WB-20 truck could not be confirmed.

### In the game

- [streets-junctions.mjs](../../tools/streets-junctions.mjs) draws the Tompa circle, [streets-graham.mjs](../../tools/streets-graham.mjs) draws the Graham circle and [streets-drives.mjs](../../tools/streets-drives.mjs) bends Hagey's four lanes round Tompa. [Traffic](../../src/traffic.ts) moves cars and [Crossings](../../src/junctions.ts) shares out junctions.
- Read [intersection layouts](intersection-layouts.md), [crosswalks](crosswalks.md), [curbs and gutters](curbs-and-gutters.md), [lane and road markings](lane-and-road-markings.md) and [road network geometry](road-network-geometry.md) before building. These five are written specs. None has a module in `src/things` today, so every use of them below names what to do without them.
- Use the approved Arts Quad bench as the bar for materials and wear, and the approved compact sedan as the scale check.

## Player experience

You come down Hagey Boulevard on foot and the road opens into a circle. A low green mound with dark conifers and a slab of stone hides the road on the far side. Around it runs a pale band of patterned concrete, a little higher than the asphalt, scuffed grey where tyres have climbed it.

A car comes up to the dashed line, slows and waits. Another car sweeps past its nose with its right indicator on, turns off, and the waiting car pulls out into the space. When the circle is empty, nobody stops at all.

A student at the crosswalk puts an arm out towards the far side and watches the approaching driver. The car stops, they lower the arm, cross half the road, and stop again on the island. They look the other way, wait for the next driver, and go.

If you drive, you feel the circle turn you. Cut the corner and the wheels thump up onto the apron and rumble over the pattern. Keep going and you hit a full curb, then stone and trunks that stop you. If you ride a long truck, the cab stays on the asphalt while the trailer drags across the apron behind you.

At night, oncoming headlights disappear behind the planting and reappear as the car comes round. There are no prompts, arrows or tips.

## Behaviour and numbers

Coordinates are metres east, up and south. Yaw and pitch are in radians. Traffic goes counterclockwise seen from above.

### One plan for each circle

Compile one immutable record per circle. It holds a stable ID, all source IDs, dates, centre, inscribed and apron radii, lane count, legs in counterclockwise order, and a status. Every measurement keeps its source and a flag for measured, standard or chosen. The status is open, under construction, removed, turning circle, not a roundabout, or unresolved.

Join two candidates when their centres are closer than the larger of 8 m and 0.6 times the smaller radius. That is chosen because it joins the three cross-listed circles and no neighbours. A candidate becomes a roundabout only if it has a central island, one-way counterclockwise circulation and yielding entries. Dead-end bulbs go to `cul-de-sacs-and-crescents`. Check six likely ones first: Barrie Place, Harvard Place, Eiwo Court, Lexington Court, Valleyview Road and Howe Drive.

Fit the centre and radii to at least three well-spread edge points and hold back one more. Accept a new fit when the held-back point is within 0.30 m and reject it at 0.31 m, as intersection layouts does. A rejected fit keeps the previous geometry.

### The two circles in the game today

These readings come from the shipped data and the 2026 photograph.

| | Frank Tompa Drive | Wes Graham Way |
| --- | --- | --- |
| Game centre | (−495, −814) | (−640.35, −1110.24) |
| Measured centre | (−495.4, −814.9) | (−640.35, −1109.94) |
| Difference | hypot(0.4, 0.9) = 0.985 m | 0.30 m |
| Inscribed radius | 18.4 m | 39 m |
| Apron, inner to outer | 7.6 to 11.4 m | 26.7 to 30.1 m |
| Circulating road | 18.4 − 11.4 = 7.0 m | 39 − 30.1 = 8.9 m |
| Lanes in the circle | 1 | 1 |
| Splitters on Hagey | grass, with a concrete cut | grass, with a curved cut |
| Splitters on the side road | small concrete teardrops | grass, with a curved cut |

Move the Tompa centre only if the 0.30 m held-back test passes. Leave the Graham centre alone, because it is at the tolerance.

Correct these faults:

1. Hagey Boulevard has two lanes each way between junctions but narrows to one lane before each circle. The game runs two lanes through both. Milestone 1 paints one lane. Milestone 2 moves the cars onto it.
2. At Tompa the game draws four rows of teeth, 28 in all, as white three-point strokes and not as `yield` paint. They are paint 2898 to 2911 and 2929 to 2942. They sit beside the circle, where the photograph shows only a dashed line. Remove them. The photograph has two crossover rows on each leg: one upstream of the crosswalk on the entry side and one between the circle and the crosswalk on the exit side. The entry rows have 4 teeth each. The exit rows have 6 on the north and south legs and 7 on the east and west legs. The total is 4 × 4 + 2 × 6 + 2 × 7 = 42.
3. The dashed entry lines at both circles are turned several metres round from the real ones. Refit each to the gap between its splitter nose and the outside curb.
4. Tompa's apron is drawn flat. Graham's outer apron ring is drawn as an ordinary curb. Curbs away from Ring Road are thin drawn strips with no height for feet or tyres. Give both circles real aprons and island curbs as below.

The eight yield rows at Graham already match the photograph. Keep all 50 teeth.

The corrected row centres at Tompa are below. Hold them within 0.30 m of the photograph.

| Leg | Entry row, 4 teeth | Exit row |
| --- | --- | --- |
| North | (−514.89, −843.48) | (−497.80, −834.70), 6 teeth |
| South | (−475.11, −784.52) | (−492.20, −793.30), 6 teeth |
| East | (−464.40, −832.50) | (−475.19, −820.13), 7 teeth |
| West | (−525.60, −795.50) | (−514.81, −807.87), 7 teeth |

### Section through the circle

From outside to inside:

- **Outside curb.** Barrier curb from curbs and gutters, 150 mm high, lowered across every crossing.
- **Circulating road.** Asphalt from the shared material library. Keep the surveyed heights. On circles with two or more lanes and no surveyed fall, use the Region's crown two thirds of the way in.
- **Apron edge.** Semi-mountable profile from curbs and gutters, 500 mm wide. The top is 45 mm above the asphalt. This is chosen from the OPSD 600.060 family so a truck tyre can climb it. Build the lift with `Ground.grade` in [height.ts](../../src/height.ts), which feet, tyres and drawn terrain all read. Measure it as `ground.at − ground.raw`, because the surveyed ground itself slopes.
- **Apron.** Coloured impressed concrete, sitting 45 mm above the surveyed ground and following it. The measured width is 3.4 to 3.8 m at the two Hagey circles, 3.0 m at Thorndale Drive and 2.9 m at Erb Street. Where nothing is measured, use 3.0 m, the Region's minimum.
- **Island curb.** Barrier curb, 150 mm, from the same grade. Put `physics.outdoor` circles or lines under stones, trunks and beams, as today's trees have.
- **Grass ring.** 3 m wide where nothing is measured, from the Region's rule. On a circle too small for that, grass fills half the island radius, which is chosen.
- **Mound and planting.** Keep the surveyed height wherever a survey exists. Tompa's mound tops out at 15.680 m, 15.675 m at its centre and about 0.55 m above its rim. Graham's reaches 22.920 m, about 4.35 m above its rim. Where there is no survey, build a mound 1.0 m high with a slope no steeper than 6:1.

The apron pattern is a running-bond stamp of 200 × 100 mm units with 8 mm joints, 4 mm deep. This is chosen to match the texture visible in the photograph. Colour varies by site: beige at both Hagey circles, grey at Erb, Thorndale and Highland, and brick red at Block Line. Tint the shared concrete material per site.

### Splitter islands and crossings

Use the measured outline of each splitter. Where none is measured, run it 12 m beyond the crossing on ordinary streets and 60 m on approaches posted at 70 km/h or more, following Barrie and the Region. Curb it with the barrier profile. The nose at the circle drops to a flush edge for snow ploughs. The approach nose tapers over 3.0 m to 25 mm, following Oshawa.

Cut the crossing straight through the splitter at road level. The cut is as wide as the crosswalk and never narrower than 1.5 m between curbs. Tactile plates sit on both edges of the cut and on both outer curbs. The Tompa north splitter is about 4.5 m between curbs in the photograph.

- North and south at Tompa, and every leg at Graham, are staged crossings: one stage, a wait on the splitter, then a second stage. The street data already holds each stage as its own row. At Tompa they are 3921 and 3923 on the north leg and 3913 and 3914 on the south leg, joined across the splitter by a footway.
- East and west at Tompa are single crossings of about 11 m, rows 2961 and 2960. The teardrop island there is too small to wait on. Never invent a refuge.

The setback is measured per leg. At Tompa the crosswalk's near edge is about 27.51 − 1.48 − 18.4 = 7.6 m from the circle. New or unmeasured circles use 12.5 m from the yield line, the middle of the Region's 12 to 13 m.

### How drivers yield

A car must yield at the dashed entry line to every vehicle already in the circle that could reach it. Work this out on each traffic step.

1. A vehicle counts as circulating from the moment its front crosses its own entry line until its rear passes its exit's splitter nose.
2. For each entry, find the point where the entering path meets the circulating path. Follow the circle clockwise from that point and find the nearest circulating vehicle whose route still passes it. A vehicle leaving at an earlier exit stops counting once its front has passed that exit's splitter nose.
3. Its arrival time is the arc distance from its front to the meeting point, divided by the greater of its speed and 3.0 m/s. The floor is chosen so that a crawling car still counts.
4. A stopped car goes when the arrival time is at least its critical headway. That is 4.1 s for cars and 5.7 s for trucks, multiplied by 0.90 + 0.20 × the driver's existing `priority` draw. The ±10 % spread is chosen. A car's headway therefore runs from 3.69 to 4.51 s. A car still rolling adds its own time to the line, because the gap will have shrunk by then. Once its distance to the line is less than speed² ÷ 5.74 it can no longer stop smoothly, so its last decision stands.
5. It also needs 6.9 m of clear road past the meeting point. That is the gap Traffic already uses when it places a car.
6. Successive entries from one leg keep the measured follow-up time: 2.3, 5.0, 6.8 or 7.4 s, by the order of cars and trucks.

A yielding car stops with its front 0.50 m before the dashed line. It starts to react 25 m before the line, because at Hagey's 10.9 m/s Traffic's stopping rule needs 10.9² ÷ 5.74 = 20.7 m.

For following inside the circle, reuse Traffic's own `follow`, made callable from this item. Today it links cars only on one row or across a turn, not on two rows that overlap.

Drivers in the circle never stop for someone waiting to enter. They follow the vehicle ahead and stop for a pedestrian at their exit crossing.

Speed in the circle comes from Traffic's existing sideways limit, sqrt(3.04 × radius). At Tompa the lane's centre radius is (11.4 + 18.4) ÷ 2 = 14.9 m, which gives sqrt(3.04 × 14.9) = 6.73 m/s, or 24 km/h. At Graham the single lane's radius is (30.45 + 39) ÷ 2 = 34.725 m, which gives 10.27 m/s, or 37 km/h. Traffic then multiplies by each driver's `ratio` of 0.822 to 1.042, so cars circle Tompa at 5.53 to 7.01 m/s.

Cars signal right from the splitter nose before their exit until they are clear of the circle. Traffic clears `blinker` on every step and then sets it for turns, so this item sets it afterwards, to 1 for right.

At two-lane circles, an entering car checks every lane its path crosses. At three-lane circles the lane permissions come from `roadLanes`. Nobody changes lane inside.

### Lanes on Hagey Boulevard

Keep all 41 drive rows and their numbers, and add street rows only at the end, because other tables hold row numbers. Rows 4 and 6 stay as the continuous lanes in each direction. Rows 5 and 7, the outer lanes, now join them before each circle and split off again after it. The joins use the existing `from` and `next` fields. Each taper is 30 m, ending 59 m from Tompa's centre and 82 m from Graham's. The lengths are chosen. Check them against the merge arrows in the photograph while fitting.

| Row | Path | Joins |
| --- | --- | --- |
| 5 | Tompa to Columbia Street, southeast | from row 4 at 549.12 m |
| 7 | Columbia Street to Tompa, northwest | into row 6 at 351.76 m |
| 41 | North end to Graham, southeast | into row 4 at 57.66 m |
| 42 | Graham to Tompa, southeast | from row 4 at 238.00 m, into row 4 at 427.24 m |
| 43 | Tompa to Graham, northwest | from row 6 at 473.32 m, into row 6 at 662.57 m |
| 44 | Graham to the north end, northwest | from row 6 at 842.37 m |
| 45 | Frank Tompa Drive, westbound through the circle | from and into row 46, at its end |
| 46 | Frank Tompa Drive, eastbound through the circle | from and into row 45, at its end |

Stations refer to today's paths and move slightly with the refit. Row 5 loses about 549.78 m from its start, so its stops at 793.32 and 881.33 m move to about 243.54 and 331.55 m. Row 4 also grows slightly as its arc widens, so its stops at 792.31 and 880.42 m must be measured again. Rows 6 and 7 reach Columbia Street before either circle, so they keep their stops at 71.46 and 67.03 m.

Without traffic on Frank Tompa Drive no car ever has to yield. Rows 45 and 46 form one closed loop. Each needs `from` as well as `next`. With `next` alone, Traffic would treat both starts as map entrances and keep adding cars.

Neither end has room to turn today. The street is 10.25 m wide, and the largest circle of asphalt at either end, near (−357.5, −885) and (−830, −652), has a radius of only about 5.25 m. Pave a turnaround at each end in milestone 2, copying the one the game already has at Sunview: an 8.41 m lane radius inside 11.21 m of asphalt. Those sizes are chosen because existing code draws them. Find a centre for each that clears every wall, tree and parking bay by 1.02 m, moving toward the circle until one fits. Do not use the link to Columbia Street, because it is an unpaved farm lane. Do not simply end a row there. Traffic removes a car the moment its row ends, even in view, and the street test rejects it.

Both rows use the campus demand curve and Hagey's spacing of 201 m. `Lane` chooses those by matching the street name, so add Frank Tompa to both patterns in [traffic.ts](../../src/traffic.ts).

All four through rows share one centreline inside the circle. On each quarter of the circle two rows overlap. Add an optional `links` list to `Drive`, holding `[at, to, enter, share]`, so that a car may move from one row to the other there. Four quarters with two links each give 8 links, and those produce all 12 right, through and left movements. After taking one link, a car ignores the others in the same circle, or it could go round for ever.

A link out of Hagey is taken with a chance of 0.10 and a link out of Frank Tompa Drive with 0.50, chosen to keep Frank Tompa the quieter street. Each pass offers two links, so 1 − 0.90² = 0.19 of Hagey's cars leave it and 1 − 0.50² = 0.75 of Frank Tompa's cars leave theirs. The loop settles at 0.19 ÷ 0.75 = 0.25 of Hagey's flow. An outer Hagey lane is taken with a chance of 0.50, chosen to fill both lanes evenly.

Exempt links from Traffic's normal turn handling. It would brake and signal left for up to 32 m before each one, because the road curves there.

Add an optional `ring` entry to `Drive`, naming the circle and the start and end stations inside it. `Crossings` must skip any pair of samples that lie in the same ring, because its first-come sharing would lock the whole circle for one car. Start each ring span 3 m outside the dashed line. A stopped car's centre is about 0.5 + 2.4 = 2.9 m before the line. This item's yield rule then owns that space alone. Everything outside the ring, including the four merges, stays with `Crossings`.

### Trucks on the apron

The apron is a drivable surface for every vehicle. No car's route crosses it.

A long vehicle steers its front axle on a radius of 16.0 m at Tompa, which keeps its front corner about 0.7 m inside the outside curb. A simple trailing-axle model uses a 6.2 m tractor wheelbase (chosen), 12.5 m from kingpin to rear axles and 2.6 m width:

| Arc driven at Tompa | Front corner | Innermost trailer edge | Apron used |
| --- | --- | --- | --- |
| 60° | 17.66 m | 10.76 m | 0.64 m |
| 90° | 17.67 m | 9.60 m | 1.80 m |
| 135° | 17.67 m | 8.43 m | 2.97 m |
| 180° | 17.67 m | 7.70 m | 3.70 m |
| 270° | 17.67 m | 6.96 m | too far, hits the island |

So this truck may turn right or go through at Tompa, but may not drive more than 180° of arc. At Graham it stays off the apron. A 40-foot bus never comes closer than 12.79 m to Tompa's centre, so buses never need the apron.

Publish the answer as `truckFit(id, from, to, profile)`. It returns whether the movement fits, the steering path and the strip of apron used. When a movement does not fit, the caller must choose another route.

There is no truck in traffic yet. Until `semi-trucks-and-trailers` supplies one, prove the apron with a test rig that exists only in the capture fixture.

### How residents cross

Residents on daily walks follow timed paths today. They never wait at a curb, and the only hold is for trains, in `crossingUsers` in [crowd.ts](../../src/crowd.ts). Drivers brake for a person who is on the road or stepping into it, but not for one standing at the curb. Residents guided by navigation do wait at a gate, if one is registered. This item builds on both:

- **Grant.** Use crosswalks' `requestCrossing` when that module exists. Until then this item decides, by step 4 below.
- **Guided residents.** Register a gate for each stage with navigation's `registerGate`, under the existing IDs such as `cross:3921`. While someone is on the stage, navigation's own limit stops the cars. Skip any gate that already has an owner, because a second one throws.
- **Residents on daily walks.** Add `Crowd.crossingHold`, which [crossover signs and beacons](crossover-signs-and-beacons.md) also proposes. Whoever builds first adds it. It takes the step's `dt` off the walker's `time`, as the train hold does, and keeps the legs still.
- **Drivers.** This item's limit function stops approaching cars for a person waiting at a stage. Traffic's own check cannot see them.

Only the 43 or fewer residents drawn near the player are animated and yielded to. This item supplies the order and the manners:

1. Walk to 0.30 m behind the tactile plate. Turn the head towards the traffic on that half.
2. If a vehicle is approaching within 40 m, three residents in ten point across the road. Both numbers are chosen: a crowd all pointing would look staged, and 40 m is about 3.7 s away at 10.9 m/s. The arm rises over 0.40 s to shoulder height, aims at the far edge of this stage and stays up until the first step or for 4 s. It lowers over 0.35 s. These times are chosen. Play it as a `gesture` layer through character animation. If the walk is interrupted, `stopLayer` fades it out in that module's fixed 0.10 s.
3. Look at each approaching driver in turn, 0.6 s each. The time is chosen.
4. Start when the stage is granted: every approaching vehicle on this half has stopped, or needs longer to arrive than this person needs to clear.
5. Walk to the middle of the cut in the splitter and stop. Turn the head the other way.
6. Repeat from step 1 for the second stage.

At 1.20 m/s a 6.0 m stage with a 0.30 m body radius takes (6.0 + 0.6) ÷ 1.20 = 5.5 s to clear. Someone who finds the second half already clear still looks for 0.6 s on the island. Residents never route over the apron or the island. A person holding something in both hands does not point. Someone fleeing (`crowd.flee`) skips the pointing and the wait, as today, and drivers brake for them. The game has no drunk state yet. Once it does, that person may skip the pointing but not the grant.

A splitter cut 4.5 m long and 3.0 m wide holds 4 × 3 = 12 people at 0.90 m spacing, floor(4.5 ÷ 0.90) being 5 with one row kept clear for people passing. Any more wait at the outer curb.

### Raised crossings

Block Line and Erb Street have raised crosswalks. Build them 75 mm high with ramps 1.5 m long, both chosen because no drawing was published. Paint the triangles on the ramps as photographed.

## States and edge cases

- **Empty circle.** Cars roll through. A car that stops at an empty entry for more than 0.5 s is a fault, unless someone is at the crossing.
- **Four cars arrive together.** Nobody is circulating, so all four may enter in the same step. Neighbouring entries at Tompa are 93.62 ÷ 4 = 23.4 m apart along the lane, so their spacing is safe.
- **Exit blocked.** A car stopped at an exit crossing holds the cars behind it. Entries see less than 6.9 m of clear road and stay out.
- **Circle completely full.** The vehicle nearest its exit moves first. No car needs to pass another to leave, so the circle always empties if one exit is open. If nothing has moved for 30 s and no exit is blocked, log it. Do not teleport or delete anything.
- **Player stops in the circle.** The player's car is in `traffic.playerCar`, not `traffic.cars`, so this item must read both. Entries treat it as a circulating vehicle.
- **Player drives the wrong way round.** Circulating drivers brake for it through Traffic's existing obstacle check. Entries treat it as occupying its place in the circle in either direction.
- **Player walks into the middle.** Drivers yield as they do to anyone on the road. Feet step up onto the apron and curb. Stones, trunks and beams are solid. Shrubs slow the player to 0.7 of normal speed, which is chosen. No plant slows anyone today, so this item adds that.
- **Hitting the island.** Tyres follow the graded curb, and the body follows the tyres. Stone, tree trunks and beams are fixed. Register them with the damage model as `prop` parts of the nearest existing material. It has no plant material, so shrubs bend and lose leaves under this item's own code and do not stop a car.
- **Emergency vehicles.** They use the same yield rule until `traffic-driver-ai` supplies a response, in which circulating cars finish their exit before pulling over.
- **Rail and signals.** Some legs end near signals or tracks. A car may not enter if its exit queue reaches back into the circle.
- **Rain, snow and ice.** Traffic cars use one fixed grip in all weather today, so yielding does not change in the wet. If a later item lengthens their braking, lengthen the 25 m reaction distance with it. Snow hides the apron pattern and the paint, but the edge still bumps. Ploughed snow must not cover the cut.
- **Night.** Headlight glow is hidden behind solid planting and the mound.
- **Season.** Deciduous plants follow the phenology module. Conifers and the mound alone must still hide the far road in winter.
- **Under construction.** Bleams Road shows a circle in the city's active list that a 2025 photograph shows still being built. Give each circle dates and choose the state from the game date when the world loads, because lanes are fixed from then on. Without a date, use the newest photograph.
- **Traffic step order.** Limits are set before any car moves, so every driver decides from the end of the previous step.
- **Page not loaded.** World streaming already installs all pages of a move together or keeps the old ones. A circle that crosses a page edge therefore appears whole or not at all. Tompa is one: it spans x −513.4 to −476.6 and the page edge is at x −512. Traffic already sets aside cars on unloaded pages.
- **Build failure.** Lanes, junction pairs, the junction-control plan and the navigation pack are each built once when the game starts, so a circle cannot be swapped during play. The change happens in the offline build. It writes plan, ground, curbs, paint, planting and lanes to a temporary folder, checks them, and publishes them as one revision. Any failure leaves the published files untouched.
- **Load failure.** An error thrown during setup stops every feature and the map with it. So this item's setup must catch its own failures. If a model or record will not load, log one error, keep the published ground and lanes, and leave the island unplanted. If the yield rule cannot start, put the rings back under `Crossings` so cars take turns. World streaming gives each page request 45 s before it fails, keeps the old pages, and tries again when the player moves on.
- **Restart or cancel.** Leaving, restarting or losing the graphics context removes every limit, gate, hold, listener and mesh this item added, once each. Cars in the circle keep their places, and `Crossings` shares out the ring until the rule returns.
- **Saves.** Nothing about traffic in a circle is saved today, so there is no new save data. Bent shrubs recover on reload. Damage to stones and beams is kept only as the damage model keeps any `prop`.
- **Missing dependency.** `requires` may list only built modules, because a missing name stops the game at startup. Look up the others with a check, and use the last column of the table under Interfaces when they are absent. If a required module throws at startup, the whole game stops.

## Interfaces

Keep code in `src/things/roundabouts/`, survey, build and Blender scripts in `tools/things/roundabouts/`, and outputs in `public/assets/things/roundabouts/`. `requires` lists `ground-surfaces`, `navigation`, `material-library`, `junction-control-and-signal-timing`, `character-animation`, `damage-model`, `seasonal-phenology`, `level-of-detail`, `world-streaming` and `capture-harness`, which all exist. Add the three wishlist dependencies once their modules exist.

### What this item offers

- `roundaboutInfo()` gives counts, revision, dates and unresolved sites.
- `roundaboutsIn(bounds, level, revision)` and `roundaboutAt(id, revision)` return the records.
- `legAt(id, leg, revision)` returns the entry line, exit, splitter outline, noses, cut, setback and crossing stages.
- `gapAt(id, leg, tick)` returns the nearest circulating vehicle and its arrival time, or none.
- `truckFit(id, from, to, profile)` returns the trailer answer described above.
- `stageRoundabout(base, parts, signal)` is a build-tool function. It takes the revision it was made from and a keyed change, and either publishes all of it or none. It refuses an old `base` and any unknown key or part.
- `roundaboutReady(keys, revision)`, `roundaboutChanged` and `roundaboutFailed` follow the pattern in the other road specs. Each returns a remover that is safe to call twice. Listeners run after the change, outside the traffic step, and one that throws does not stop the rest.
- `islandPart(id, part)` reserves a footprint on a splitter or centre. It throws on an unknown circle or part kind, and refuses a footprint that covers a path, a tactile plate or a sight line.
- `takeYield(owner)` hands the yield rule to another module and returns a function that gives it back.

### What it uses

| Module | Use | If it is not running |
| --- | --- | --- |
| `intersection-layouts`, not built | Send measured circles, legs, yields, apron and crossing ports through `stageIntersection`. Keep the Tompa and Graham connections and drop lines that cut across the centre. | Correct `streetPlan` in the offline build |
| `crosswalks`, not built | Send stages and setbacks through `stageCrosswalkEdit`. Ask for grants through `requestCrossing`. | Navigation gates, `Crowd.crossingHold` and the rule above |
| `curbs-and-gutters`, not built | Send apron, island, splitter and nose outlines through `stageCurbEdit`. | Build the same section with `Ground.grade` and the ground recorder |
| `lane-and-road-markings`, not built | Send dashed lines and teeth through `stageMarkings`. That module alone draws and ages the paint. | Correct `streetPlan.paint` |
| `road-network-geometry`, not built | Read `roadLanes` and permissions. | Drive rows above |
| `ground-surfaces` | Heights, support and contact. Today's `stageGround` only edits the Ring Road curb, so pass new geometry to [record.mjs](../../tools/things/ground-surfaces/record.mjs) before shapes are generated. | Required |
| `navigation` | Rebuild the lane pack from the new rows, and register stage gates. Use `change` only for live closures. | Required |

### Changes to shared code

- `Drive` in [streets-data.ts](../../src/streets-data.ts) gains the optional `ring` and `links`, and `from` gains an optional share. `Lane` turns are built from both `from` and `links`.
- [junctions.ts](../../src/junctions.ts) skips pairs in the same ring while the yield rule is running. No other pair changes. Build both sets of hubs once at the start, with and without ring pairs, and switch between them.
- `Traffic` gains `crossingLimits`, a new set of functions whose smallest result is used beside `pedestrianLimit`. [Crossover signs and beacons](crossover-signs-and-beacons.md) proposes the same set. Whoever builds first adds it. Do not overwrite `pedestrianLimit`, which navigation owns.
- This item adds one function to that set for yielding, following and waiting pedestrians. It finds the traffic through `navigationTraffic.get(ctx.people)`. It must read `traffic.cars`, because the per-lane lists are only half filled when limits are taken.
- `choose` uses a link's or branch's own share when it has one, and skips links just after a link in the same circle. Both callers must pass the turn just taken: `advance` in `traffic.ts`, and `progress` in [lane.ts](../../src/things/physics-and-ragdoll/lane.ts), which moves cars in the running game. Existing turns keep 0.151 and 0.554.

### Who reads the changed code

- Remove the drawing of the Tompa circle in `circles()` and the island drawing in `grahamIsland()` only when the compiled record replaces them. Keep `tompa`, `rotary` and the Sunview end circle in the same file, because [streets-detail.mjs](../../tools/streets-detail.mjs), [streets-drives.mjs](../../tools/streets-drives.mjs) and [streets.mjs](../../tools/streets.mjs) import them.
- In milestone 2 `throughRotary` becomes a single lane. `streets.mjs`, [streets-profile.mjs](../../tools/streets-profile.mjs), [streets-approaches.mjs](../../tools/streets-approaches.mjs), [band.mjs](../../tools/world/band.mjs) and [paint-band.mjs](../../tools/world/paint-band.mjs) must keep running in order. Rebuild campus data, land tiles, cover, ground, streaming pages and the navigation pack as one revision.
- [layout.ts](../../src/things/junction-control-and-signal-timing/layout.ts) lists drives 4 and 5 with stops at 792.31 and 793.32 m at Columbia Street. Its plan throws "Unmatched bar" when a station differs by 1 mm or more, and that stops the whole game. Publish both new stations in the same revision as the lanes. Drives 6 and 7 keep theirs.
- [streets.test.mjs](../../tests/streets.test.mjs) expects exactly 4 Hagey lanes. That becomes 8. Its count of more than 440 samples then applies only to rows 4 and 6. Rows 4 and 41 are now the two that start north of −1200 m.
- The navigation [coverage check](../../tools/things/navigation/coverage.mjs) holds exact counts. Drives go from 41 to 47, and `from` and `next` each go from 16 to 22, because six rows gain each. Regenerate its street and point counts from the build.
- [graham.test.mjs](../../tests/graham.test.mjs), [streets-trees.test.mjs](../../tests/streets-trees.test.mjs), [traffic.test.mjs](../../tests/traffic.test.mjs), [traffic-clock.test.mjs](../../tests/traffic-clock.test.mjs), the junction-control test and the navigation tests must otherwise pass unchanged.
- The HUD map, flight view, `src/driving.ts`, rally, shift and fleet routes read the same roads. Check each.

### Hooks for later items

- `roundabout-signs-and-islands` reads `legAt` and `roundaboutAt`, and places every sign, chevron and bollard through `islandPart`.
- `roundabout-driving` calls `takeYield` and reads `gapAt`. This item removes its yield rule in the same step, so no driver ever obeys both. If that module stops, the basic rule returns.
- `traffic-driver-ai` must keep `crossingLimits` or call `takeYield`.
- `fischer-hallman-road` reads the records for its circles and may correct them through `stageRoundabout` in the build.
- `semi-trucks-and-trailers`, `grt-bus-fleet` and `goods-movement-truck-trips` call `truckFit` before choosing a route.
- `medians-and-islands` may refine splitter finish but must keep the same outline and one curb. `landscape-boulders` may replace the armourstone model.

## Coverage

| Wanted | Where it is built |
| --- | --- |
| Every roundabout in both cities | Milestone 3 resolves all 92 candidates. |
| 108 and 158 road segments | Each segment ID belongs to exactly one record. Unclaimed segments fail the build. |
| Single and two-lane | The 67 city circles are 37 with one lane, 27 with two and 3 with three. |
| First two on Ira Needles in 2006 | Kept as dated evidence. |
| Textured truck aprons, trucks ride over | Milestone 1 builds the surface. Milestone 2 proves the paths with a rig. |
| Raised splitter islands | Milestones 1 and 3. |
| Crosswalks set back | Measured where possible, 12.5 m otherwise. |
| Planted centres that block headlights | Milestone 1 for Hagey, milestone 3 for the rest, checked by sight line. |
| Drivers yield on entry | Milestone 2. |
| Residents cross the Region's way | Milestone 2. |

Only Tompa and Graham lie inside today's playable circle of 1,300 m. Graham's centre is 1,297.92 m from the middle of the map, so the player cannot reach its northern half. The streamed pages stop at the same edge, and neither the wider map nor `city-terrain-elevation` is built. Milestone 3 therefore compiles all other circles to files and shows them in an isolated scene, `tools/things/roundabouts/site.html`, which uses the same compiler, materials and planting. The scene stands on a flat plane at height 0, or on city terrain once that exists. When the wider map adds a page, its circles come with it.

Use these sites as the milestone 3 samples:

| Site | Centre | Why |
| --- | --- | --- |
| Erb, Ira Needles and Erbsville | (−2360.3, 2630.7) | Rebuilt from 2025 to 2026, raised crossings, bypass islands. Island 15.16 m, apron to 18.08 m |
| Ira Needles and Thorndale | (−1886.6, 3135.7) | Two lanes, grey splitter bands. Island 12.05 m, apron to 15.05 m |
| Homer Watson and Block Line | (5766.9, 5733.2) | Three lanes, red apron, raised crossings |
| Bleams Road, east | (2695.4, 7759.4) | Active in the data but under construction in a photograph |
| Lake Louise Boulevard | (−2470.0, −2942.6) | Mini circle with a centreline radius of 6.66 m |
| University and Ira Needles | (−1458.3, 3663.8) | Listed by both cities |

## Art direction

**Apron.** Warm beige-grey stamped concrete at the Hagey circles. Joints hold dark grit. The outer 0.6 m carries curved rubber scuffs, stronger just after each entry. Saw-cut joints radiate every 3 m, which is chosen. The edge curb is paler and smoother than the apron, with chips and tyre marks.

**Tompa's island.** A low mound with spreading conifers near the middle, one flat slab of armourstone and bare mulch between shrubs. The game places no trees here today, so all of it is new. The conifers form a screen at least 1.5 m high and 4 m wide from every leg, chosen to cover a car's two lamps. Two frames of weathered beams stand on it, a leaning triangle north-northeast and a post with a crossbeam west-northwest. Build them as plain timber and steel, 3.0 m high (chosen, because no height was found), with no plaque.

**Graham's island.** A ring of mown grass, then a planted core of bare-stemmed trees, four to six spruces at the centre, armourstone slabs and three pairs of dark beam frames at the west, northeast and south-southeast edges. Keep the 23 trees already placed there.

**Planting elsewhere.** Use what the photograph shows. Where it is unclear, choose from Hamilton's list: feather reed grass, switchgrass, juniper, honeylocust, Freeman maple and spruce.

**Splitters.** Grass on Hagey, yellowed beside the curb by salt. Small concrete teardrops on Frank Tompa Drive. Grey or red bands at Regional circles.

**Sight.** Plants stay below 0.6 m within the outer 2 m of the island, so that drivers can see cars coming round.

**Sound.** Tyres on the apron use one real recording of a car on paving stones, licensed and prepared through the sound pipeline. Its pitch follows speed, and it fades within 0.15 s of leaving the apron. The game has no curb contact sound, so prepare one short recorded tyre thump for the edge and scale its level with speed.

**Models.** Build shrubs, conifers, armourstone and beam frames from Blender scripts and ship them as GLB files.

**Detail levels.** For each island, planting uses at most 24,000 triangles near, 4,000 at middle distance and 300 far. Up to 11 circles can lie within the 1,250 m view distance. The worst case is 2 near, 3 middle and 6 far, or 48,000 + 12,000 + 1,800 = 61,800 triangles, in at most 4 draw calls shared by all circles. Roads, curbs and paint stay inside the 65,536 added triangles and 3 calls per page that ground surfaces allows. At most 2 circles share one 256 m page. All of these are chosen and none has been timed.

**Textures.** One 1024 × 1024 plant atlas in colour and one in normal, compressed to ASTC 4×4 or BC7. With mipmaps each is 1024 × 1024 × 4 ÷ 3 = 1.40 MB, so 2.80 MB in all. The uncompressed fallback is 11.2 MB. Everything else uses the shared material arrays.

Reduced detail keeps the silhouette, the apron's tone and the hidden far road.

## Milestones

```json
[
  {
    "title": "Rebuild the two Hagey roundabouts",
    "goal": "Compile measured records for Frank Tompa Drive and Wes Graham Way, with one painted circulating lane, a raised textured apron, planted centres, splitter cuts, corrected yield rows and entry dashes, and a capture fixture to inspect them."
  },
  {
    "title": "Make traffic and people use the circle",
    "goal": "Merge Hagey to one lane, add Frank Tompa traffic with a turnaround at each end, yield on entry by measured headways, carry trailers over the apron, and move residents across in stages with pointing, waiting, interruption and recovery."
  },
  {
    "title": "Build every roundabout in both cities",
    "goal": "Resolve all 92 candidates and every municipal segment, compile single, two and three-lane circles with raised crossings and dated states, show them in an isolated scene until the wider map exists, and pass the streaming and performance checks."
  }
]
```

## Acceptance checks

### Setup for every check

None of these checks has been run. Positions, heights and ground codes were read from the shipped terrain and collision data with a script. The poses had code 3 (concrete), no collision at the feet and a clear camera arm in that data. The numbers in check 6 come from a small calculation with Traffic's formulas.

The capture harness exists today. Its adapters have only `prepare`, `ready`, `target`, `observe` and `dispose`. Milestone 1 supplies `node tools/things/roundabouts/check.mjs --through 1 --out DIR`, an adapter registered with `registerCapture('roundabouts', adapter)`, and a `walk.roundaboutsQA` object that forces detail level, compares images and reports counts. Milestone 2 adds actors, cars, the truck rig, headways, links and interruptions to that object. Milestone 3 adds the isolated scene. Set fixtures again after any reload. Use the browser setup from the [intersection replay](../../tools/world/findings/spec-intersection-layouts/views.mjs): headless Chrome with Metal, 960 × 540, scale 1.

Unless a check says otherwise, use seed 713, sky Clear, `when` 2026-10-06T13:00:00-04:00, a dry road and an idle, empty-handed player. Set the date and hour only through `when`. Force every draw: driver `priority` 0.5, `ratio` 1, `gap` 2.0 m, `acceleration` 1.97 m/s², body, coat, links, pointing and arrival times. Remove all other traffic and residents. Keep output outside the source folder. Any unexpected console error fails the check.

| View | Feet | Yaw | Pitch | Camera |
| --- | --- | --- | --- | --- |
| A, Tompa northwest | (−519.13, 15.305, −834.25) | −2.268989 | 0.22 | (−522.756, 17.743, −837.293) |
| B, Tompa southeast | (−472.02, 14.830, −794.72) | 0.872729 | 0.22 | (−468.394, 17.268, −791.678) |
| C, Tompa east | (−465.46, 14.326, −819.21) | 1.745372 | 0.22 | (−460.799, 16.764, −820.032) |
| D, Graham southeast | (−603.96, 17.790, −1079.71) | 0.872743 | 0.22 | (−600.334, 20.228, −1076.668) |
| E, Graham southwest | (−661.85, 18.003, −1073.00) | −0.523588 | 0.22 | (−664.216, 20.441, −1068.902) |
| Wide Tompa | player at B | 0 | 1.107149 | (−495, 75.675, −784) |
| Wide Graham | player at D | 0 | 1.107149 | (−640.35, 112.910, −1065.24) |

The camera sits 4.85 × cos 0.22 = 4.733 m back and 1.38 + 4.85 × sin 0.22 = 2.438 m up from the feet. The wide views are fixed cameras. Each is raised above the island's centre by 60 m at Tompa and 90 m at Graham, and moved half that distance south, so its pitch is atan 2.

1. **Milestone 1, normal view.** Stand at A, then B, for 2 s each with no input. See the raised apron edge, the stamped pattern, the island curb, conifers and the armourstone slab. Probe the surface code along the line from the centre towards A at 5, 9.5, 14.9 and 17.5 m. Expect planting or grass (2 or 1), concrete (3), asphalt (5) and asphalt (5). At 16 points round the apron, `ground.at − ground.raw` must be 45 mm on the apron and 0 on the asphalt beside it, within 2 mm. Repeat from E.

2. **Milestone 1, wide view.** Hold Wide Tompa for 1 s. Count 42 yield teeth: 16 in entry rows and 26 in exit rows. Each row centre must lie within 0.30 m of the table in this spec. Require no teeth touching the circle and a dashed line at all four entries. Then hold Wide Graham. Count 50 teeth in eight rows and find crossings in all eight sectors, as the existing street test does. Take the counts from the published paint. Compare both images with the 2026 photograph at the same scale.

3. **Milestone 1, headlights at night.** Set `when` to 2026-10-06T21:00:00-04:00. The fixture places a still body 0 car facing southeast at (−510.842, −833.001) with low beams on, and a fixed camera at (−479.158, 15.887, −794.999) with yaw 0.694982 and pitch 0.002223, looking at the lamps. The lamp is at 15.127 + 0.65 = 15.777 m and the camera at 14.787 + 1.10 = 15.887 m, so the line crosses the centre at (15.777 + 15.887) ÷ 2 = 15.832 m. The mound there is 15.675 m, 0.157 m too low, so the planting must do the blocking. Repeat with `when` 2026-01-15T21:00:00-05:00. Neither lamp, nor its glow, may light a pixel in either season. Then remove the planting and require both lamps to appear. Last, stand at A and see the lamps pass behind the island as the fixture moves the car round.

4. **Milestone 1, edge case: rejected fit.** In a copy of the project, offer the build a Tompa record whose held-back point misses by 0.31 m, then one that misses by 0.30 m. The first must leave every published file unchanged, byte for byte. The second must publish all of them as one revision. During a third build, fail the paint stage. Expect the files unchanged, one error and no temporary folder left. Load the game after each and view it from B. Then make the plant model fail to load. The game must still start, with the ground complete, the island unplanted and one logged error.

5. **Milestone 1, detail levels.** Use `roundaboutsQA` to force full and then reduced detail with light, wind and season frozen. Move a fixed camera back from the island through A, C and D to each switch distance and compare there. No pixel may differ by more than 2 of 255 in any channel. Repeat at 13:00 and 21:00, and with sky Rain.

6. **Milestone 2, yield and gap.** Run it first in Node with `Traffic.advance`, then watch it from A in the game. Hold body 0 car X at the north entry with its front 0.5 m before the line. Its headway is 4.1 × (0.90 + 0.10) = 4.1 s. Send car Y from the south entry at a steady 6.73 m/s, with links forced so that it leaves west. First place Y's front 4.0 × 6.73 = 26.92 m of arc before the meeting point. X must wait until Y has passed. Reset and place Y at 4.2 × 6.73 = 28.27 m. X must start on the next traffic step. The meeting point is 5.0 m past the line in this fixture. X pulls away at 1.97 m/s² and has covered about 16.2 m after 4.1 s. Traffic's `follow` makes Y ease off as X appears. The calculation gives a smallest gap between bumpers of about 8.6 m and a lowest speed for Y of about 5.7 m/s. Require a gap of at least 5 m and a speed of at least 5 m/s for Y throughout.

7. **Milestone 2, wide view and ordinary traffic.** In Node, copy the loop in [traffic.test.mjs](../../tests/traffic.test.mjs), add this item's function to `crossingLimits`, and run 10 minutes at the 17:00 Tuesday demand, with the player at B and a resident crossing each leg once a minute. Require no overlap between any two cars, no car stopped in the circle for someone waiting to enter, at least one yield on each of the four legs, and no wait longer than 90 s, which is that test's limit. Today's lanes gave 53.7 s over 10 minutes in Node at the test's default demand. With an empty circle and no pedestrians, a car must never stop at an entry. The time between two queued cars entering from one leg must be at least 2.3 s. Then force each of the 12 movements once, because chance alone may miss some, and require one link at most per car and circle. In the game, hold Wide Tompa for 60 s at `when` 2026-10-06T17:00:00-04:00 and see the same behaviour.

8. **Milestone 2, trailer on the apron.** Watch from B, then Wide Tompa. Drive the test rig at 3 m/s through arcs of 90°, 135° and 180° with the steering axle on a 16.0 m radius. The innermost trailer edge must be at 9.60, 8.43 and 7.70 m from the centre, within 0.05 m, and the front corner no farther out than 17.72 m. Each trailer wheel must rise 45 mm at the edge above the surveyed ground, within 5 mm, and rest on the drawn surface. Expect `truckFit` to refuse 270°. Then put the player's stock sedan at the apron edge at 5 m/s, aimed at the armourstone, with W held for 3 s. The tyres must climb the apron and then the island curb, the rumble must start and stop with contact, and the car must stop at the stone without entering it.

9. **Milestone 2, crossing in two stages.** Watch from A. Guide resident 321 with navigation's `guide` across the north leg from west (−515.27, −835.57) to east (−499.75, −842.62) at a pace of 1.20 m/s, pointing forced on, with a car approaching each half at 8 m/s from 40 m away. Expect the arm fully raised 0.40 s after it starts, the first stage granted only once the first car has stopped, a 6.0 m stage cleared in 5.5 s, a stop on the splitter, a head turn, and a second grant. At no time may the body leave the crossing or touch the apron. Repeat with a resident on a daily walk forced to the same curb. `crossingHold` must keep them and their legs still while they wait. Repeat on the east leg and require one stage with no stop beside the teardrop. Repeat with both hands full and require no pointing.

10. **Milestone 2, edge case: blocked exit and interruption.** From B, hold a resident still on the exit half of the south crossing for 20 s with eight cars in or approaching the circle. Entries must stay clear when less than 6.9 m of road is free past the meeting point. After the resident leaves, every car must have moved within 30 s. That is chosen, since eight cars need 8 × 2.3 = 18.4 s. Next, interrupt a pointing resident at 0.2 s and at 2 s. The arm must be down within 0.15 s with no jump. Then call `takeYield` while four cars wait. No driver may obey both rules in any step. Release it and see the basic rule return. Finally restart the features with `walk.things.stop` and then `walk.things.restart` while the circle is full. Require one yield function, one gate per stage, no duplicate listener and no overlap.

11. **Milestone 2, regressions.** Run the street, Graham, tree, traffic, traffic clock, junction-control and navigation tests. Expect 8 Hagey lanes and 47 drive rows (41 + 6). Drives 6 and 7 must keep their Columbia Street stations of 71.46 and 67.03 m. Drives 4 and 5 must stop at the same places in the world as before, within 0.05 m. The game must start with no "Unmatched bar" error. No car may appear at the start of rows 45 or 46 after the first fill. Outside the two circles, the merges and Frank Tompa Drive, compare the `Crossings` zones before and after. They must be identical.

12. **Milestone 3, the whole list.** Run the scan offline, then view Thorndale, Block Line and Lake Louise in the isolated scene. Put the feet at (−1886.6, 3170.3), (5766.9, 5783.2) and (−2470.0, −2922.6), which are due south of each centre, with yaw 0 and pitch 0.22. If a point falls on a road, move it to the nearest sidewalk and record the new position. Require 30 + 40 − 3 = 67 city circles, all 108 and 158 segment IDs claimed once, and all 92 candidates given a status and a reason. Require 37, 27 and 3 circles with one, two and three lanes, or a dated correction for each change. At Thorndale the island must measure 12.05 m and the apron 15.05 m, within 0.30 m. No route may cross a mini circle's centre unless its island is painted flat.

13. **Milestone 3, edge case: dates and pages.** In the isolated scene, load Bleams Road with a date before and then after the recorded opening. See works, then an open circle. Erb Street cannot be reached in the game yet, so build a test revision of Tompa in a copy of the project with a crossing raised by 75 mm on the east leg. Walk and then drive over it, and require feet and tyres to follow the ramp within 5 mm. In the shipped revision, start far enough away that Tompa is not loaded, travel to B, and hold back its western page, −3_−4, for 44 s. The circle must appear whole. Repeat with the page never arriving. Expect one failure at 45 s with the old pages intact, then a whole circle once the page is allowed and the player moves again.

14. **Milestone 3, wide view and performance.** In the isolated scene, hold a camera 150 m above Ira Needles and Thorndale (−1886.6, 3135.7) and 75 m south of it at pitch 1.107149. Then move the camera along Ira Needles Boulevard from (−2360.3, 2630.7) to (−867.5, 5219.4). The busiest point in the data has 11 circles within 1,250 m, near (−1998, 3194). Planting there must stay within 61,800 triangles and 4 draw calls, and texture memory must grow by no more than 2.80 MB compressed. In Node, run the yield rule for 12 vehicles in each of 11 circles and require no more than 0.30 ms per traffic step at the 95th percentile. In the game, compare 600 frames with this item on and off at Wide Tompa and Wide Graham. The median frame may grow by no more than 0.5 ms and the 95th percentile by no more than 1.0 ms. These time limits are chosen and nothing has been measured. Before building, record the same views twice in today's game on the test computer. If those runs differ by more than a limit, collect more frames.

## Out of scope

- Yield, keep-right, roundabout-ahead, lane and street-name signs, chevron boards and bollards: `roundabout-signs-and-islands`, `regulatory-signs` and `warning-signs`.
- Crossover posts and flashing beacons: `crossover-signs-and-beacons`.
- Lane mistakes, bad signalling, stalls, panic and near misses: `roundabout-driving`.
- The trucks and buses themselves: `semi-trucks-and-trailers` and `grt-bus-fleet`.
- Dead-end bulbs and crescents: `cul-de-sacs-and-crescents`.
- Raised crossings away from roundabouts: `traffic-calming`.
- The player's own pointing gesture: `emotes-and-gestures`.
- The playground roundabout in Waterloo Park, a ride.
- Turbo roundabouts. The Region's design document rules them out.
- Roundabouts in the townships outside the two cities.
