# Gym equipment for commercial and home gyms

## Summary

This item supplies the treadmills, ellipticals, bikes, rowers, power racks, benches, dumbbell racks, cable machines, kettlebells, mats and punching bags used in every gym on the map. Each one is a Blender model with moving parts, collision, loose weights and its own body animation, usable by the player and residents. The 191 static pieces of six kinds that stand on ten building levels today become working stations in the same places. Eighteen new pieces in four of those buildings make 209. Eight kits let the generators of fitness centres, apartment gyms and basements place the same stations with correct clearances.

## References

All links were consulted on 23 December 2026. "Page" means the page was read, and "extract" that only a search result's text was seen. No video was viewed, so every motion timing comes from a published cadence or is chosen.

**Local evidence**

- [UW Athletics facility improvements](https://athletics.uwaterloo.ca/news/2026/4/17/general-spring-2026-regular-maintenance-and-facility-improvements.aspx?print=true), 17 April 2026, page. Equipment at the CIF and the PAC was replaced between 27 and 30 April 2026, so it is under a year old.
- [PAC Fitness Centre](https://athletics.uwaterloo.ca/sports/2021/9/8/pac-fitness-centre.aspx), 8 September 2021, page. It lists the kinds of equipment over three floors. It gives no counts, so counts here come from the present game layout.

**Machines**

- [Life Fitness Integrity treadmill](https://www.lifefitness.com/en-us/catalog/cardio/treadmills/integrity-series-treadmill), undated, page. 209 × 92 × 142 cm, belt 22 × 60 in (559 × 1,524 mm), step-up 20.3 cm, 0.8 to 23 km/h, up to 15% incline, 193 kg.
- [Matrix Performance elliptical](https://us.matrixfitness.com/eng/cardio/performance/elliptical/premium-led), undated, page. 178 × 74 × 181 cm, stride 53.3 cm, step-on height 24 cm, pedal spacing 6.4 cm, 190 kg.
- [Matrix CXP studio cycle](https://us.matrixfitness.com/eng/group-training/cardio/cxp), undated, extract. 122.4 × 56 × 102.8 cm, 57.6 kg. [Matrix U30 upright cycle](https://matrixhomefitness.com/products/cycle-u30), undated, extract. 122 × 62.5 × 143 cm, 53 kg.
- [Concept2 RowErg](https://www.concept2.com/ergs/rowerg), undated, page. 244 × 61 cm, 36 cm seat height, 137 cm monorail, 26 kg. [Rowing technique guide](https://ergmaniac.com/guides/rowing-erg-technique), undated, extract. 24 to 30 strokes a minute with a drive to recovery ratio near 1:2.
- [Rogue RML-3 rack](https://www.roguefitness.com/rml-3-rogue-monster-lite-r-3?prod_id=7669), undated, extract. 53 × 34 in footprint, 90.375 in high, holes 1 in apart in the bench zone and 2 in elsewhere.
- [Barbell](https://en.wikipedia.org/wiki/Barbell), undated, extract. The men's Olympic bar is 2.2 m long and 20 kg, with a 28 mm shaft, 50 mm sleeves and about 415 mm of loadable sleeve on each side.
- [Life Fitness Dual Adjustable Pulley](https://www.lifefitness.com/en-us/catalog/strength-training/cable-machines-functional-trainers/life-fitness-dual-adjustable-pulley-2-1), undated, extract. 55 × 56 × 86.6 in, 718 lb, two stacks, 90 in of cable travel.
- [Pro Boxing 100 lb heavy bag](https://proboxing.com/products/pro-boxing%C2%AE-100-lbs-heavy-bag), undated, extract. 14 in across and 46 in long.
- [Competition kettlebell dimensions](https://kettlebell.university/sport/rules/equipment/kb-dimensions/), undated, extract. 280 mm high, 210 mm ball, 35 mm handle.
- [Decathlon 20 kg hex dumbbell](https://www.decathlon.ie/ie_en/hex-dumbbell-20-kg-en-s182852.html), undated, extract. 32 cm long, 16.5 cm high, 3.4 cm handle.
- [Placement of treadmills](https://cphins.com/placement-of-treadmills-consult-industry-standards/?print=pdf), undated, extract. It quotes the ASTM F2115 recommendation of 0.5 m clear on each side and 2 m behind the belt.

**Motion and feel**

- [Movement tempo and bench press results](https://pmc.ncbi.nlm.nih.gov/articles/PMC7126254/), 2020, extract. A lowering phase of up to 2 s suits maximal bench press results. - [Movement tempo and bar velocity](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9331330/), extract. Mean lifting speed of 0.60 m/s.
- [GTA San Andreas gyms](https://www.gtabase.com/gta-san-andreas/side-missions/gyms), undated, extract. The player falls off when he cannot keep the pace, and chooses 20 to 145 kg on the bench. Take those two ideas. Do not take its on-screen gauges, because values belong in the world, or its daily limit, which belongs to fitness-skills.

**Dependencies and code**

- [furniture-asset-contract](furniture-asset-contract.md), [furniture-interactions](furniture-interactions.md), [smart-object-actions](smart-object-actions.md), [everyday-motion-library](everyday-motion-library.md), [melee-punching](melee-punching.md), [locomotion-gaits](locomotion-gaits.md), [asset-pipeline](asset-pipeline.md) and [capture-harness](capture-harness.md).
- `src/fitness.ts` holds all present equipment. Its placements were counted by building every interior in Node, not in a running game.

## Player experience

The player walks into the Columbia Icefield gym and hears belts humming and a plate landing on a peg. Residents are running, pedalling and pressing. No number floats in the air: a treadmill's console shows the speed, the plates on a bar show the weight, and the pin in a cable stack shows the load.

**Cardio.** The player stands behind a treadmill and presses E. The body steps up. Holding W starts the belt and a walk. Holding Shift as well makes it a run. Letting go slows the belt to a stop. A player whose stamina runs out grabs the rails and drifts back towards the edge. Letting go of Shift saves him. Holding on throws him off the back in a stumble. Bikes, ellipticals and rowers use the same keys.

**Lifting.** The player lies down on a press bench with E and left click does one repetition. Holding the button keeps repeating. The last repetitions before failure are visibly slower and the arms shake. One too many ends on the safety arms. To change the weight the player lifts a real plate off its peg and slides it onto the bar. Dumbbells and kettlebells are picked up with E and used with left click. The heavy ones stay near their rack.

**Bag.** There is no prompt on a punching bag. The player punches it with the ordinary left click. It dents, thuds, swings away and comes back. Once melee-punching exists, a charged punch swings it further.

**A good version** has feet planted on the moving belt, hands closed around the bar and a stack that rises as far as the cable moves. The player can ask to leave at any moment. **A bad version** has sliding feet, a body hovering over the saddle, plates passing through uprights, a floating progress bar, a rhythm game, or a player locked in place until a set ends.

## Behaviour and numbers

Times are in simulation milliseconds. Model frames use metres with x to the right, y up and z towards the user's entry end, matching `src/fitness.ts`, where a treadmill's console is at negative z. Values without a named source are chosen for this spec, and the reason is given beside the table or value.

### Families and dimensions

Keep the footprints of the six existing kinds, because room layouts and collision were built around them. Their numbers come from the `dims` table in `src/fitness.ts`.

|Family key|Footprint width × depth × height, m|Dry mass, kg|Value, C$|Main fixed measures|
|---|---|---|---|---|
|`treadmill`|0.855 × 2.126 × 1.460|193|9,000|belt 0.559 × 1.524, belt top 0.262, side rails 0.12 wide|
|`cycle-upright`|0.556 × 1.244 × 1.291|53|3,000|saddle top 0.992, crank 0.170, pedal centres 0.17 either side|
|`cycle-studio`|0.560 × 1.224 × 1.028|57.6|2,200|saddle top 0.92, crank 0.170|
|`elliptical`|0.740 × 1.780 × 1.810|190|8,000|stride 0.533, lowest pedal height 0.24, pedal gap 0.064|
|`rower`|0.610 × 2.440 × 1.040|26|1,400|seat top 0.36, seat travel 0.90 on a 1.37 rail|
|`rack`|2.539 × 2.296 × 2.359|180|3,500|bar rests at 1.344, uprights at 0.651 either side|
|`bench-flat`|0.411 × 1.531 × 0.536|30|500|pad top 0.492|
|`bench-press`|2.200 × 1.900 × 1.250|75|1,300|pad top 0.450, bar rests at 1.020, safety arms at 0.680|
|`dumbbell-rack`|2.857 × 0.671 × 1.180|95 empty|900|three tiers of eight dumbbells|
|`cable-chest`, `cable-pulldown`, `cable-row`|0.811 × 1.235 × 2.072|200|5,000|17 plates of 5 kg|
|`cable-dual`|1.400 × 1.420 × 2.200|326|6,500|two stacks of 17 plates of 5 kg|
|`kettlebell-rack`|1.200 × 0.500 × 0.900|40 empty|450|two shelves of four bells|
|`mat`|0.610 × 1.830 × 0.010|1.2|45|rolls to 0.13 across|
|`bag-frame`|1.300 × 1.200 × 2.250|60 plus bag|900|bag 0.356 across, 1.168 long, 45.36 kg|

The treadmill, elliptical and rower masses and the belt, stride and rower sizes come from their data sheets. The bag's come from its 14 × 46 in and 100 lb. The remaining dimensions of existing kinds are read from the present meshes. The dollar values are chosen near common commercial prices, and the other masses from similar machines.

Loose weights are separate objects.

|Object|Size, mm|Set|
|---|---|---|
|Barbell|2,200 long, 28 shaft, 50 sleeve, 20 kg|one per rack and press bench|
|Plate 20 kg|450 across, 60 thick|8 per rack, 4 per press bench|
|Plate 10 kg|325 across, 45 thick|4 per rack, 2 per press bench|
|Plate 5 kg|230 across, 30 thick|4 per rack, 2 per press bench|
|Dumbbells|length 180 + 7 × kg, 165 high|pairs of 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18 and 20 kg|
|Kettlebells|280 high, 210 ball, 35 handle|8, 8, 12, 12, 16, 16, 20 and 24 kg|

Plate sizes are chosen to look like rubber bumper plates. A full rack side takes 4 × 60 + 2 × 45 + 2 × 30 = 390 mm of the 415 mm sleeve, and the heaviest bar is 240 kg. The 20 kg dumbbell is 320 mm long, like its reference. Eight dumbbells per tier have a pitch of 342 mm, so the longest leaves a 22 mm gap.

### Clearances and height

Each family declares these clear volumes to the furniture contract. The treadmill needs 0.25 m on each side and 1.50 m behind. New layouts should use 0.50 m and 2.00 m, the published recommendation. The smaller limit is chosen because the present CIF rows leave 1.66 m behind a treadmill and 0.549 m between two, so they pass without moving. All other cardio needs 0.60 m at one side. Racks and press benches need 0.60 m at the open end and 0.30 m past each bar end. Cable stations need 0.60 m at the user side. The bag needs a clear half circle of 1.10 m radius on the open side. A mat needs 0.30 m all round, except that gap between two mats is 0.40 m or more.

A treadmill or elliptical needs a ceiling of 2.30 m, because a 1.90 m body on the belt with 0.06 m of bounce reaches 2.22 m. A `rack` or `cable-dual` needs 2.45 m, a `bag-frame` 2.35 m and the other families 2.10 m. `fit` refuses a lower room and names the ceiling as the reason.

### Getting on and off

The press, approach and arbitration rules belong to furniture-interactions. Let A be the end of its approach, which is `max(300, ceil(1000 × metres / 1.28))` after the press. The station's own entry starts at A.

|Family|Entry end|Entry, ms|Exit, ms|What the body does|
|---|---|---|---|---|
|`treadmill`|rear|900|900|steps on, holds both rails, lets go at 700|
|`cycle-upright`, `cycle-studio`|either side|1,200|1,000|swings a leg over, sits, finds the pedals|
|`elliptical`|either side|1,100|1,000|steps on the lower pedal, then the other, takes the arms|
|`rower`|either side|1,500|1,300|sits, straps both feet, takes the handle|
|`rack`|open end|900|700|ducks under the bar, sets it on the shoulders at the first repetition|
|`bench-press`|foot end|1,800|1,400|sits, lies back, reaches for the bar|
|`bench-flat`|either side|1,000 to sit, 800 more to lie|900|sits astride, or lies back with dumbbells in the hands|
|cable families|user side|1,000|800|sits or stands, takes the handles|
|`mat`|either side|1,400|1,300|kneels, turns, lies on the back|

These are chosen so that a press at the entry point has the player settled within 300 + 1,800 = 2,100 ms. E leaves from any point. A repetition in progress is finished or lowered first, and cardio leaves at once because the feet move to the side rails or the frame within 400 ms while the machine coasts.

A person using a station is exempt from that station's own blocker and from nothing else. The exit pose is the entry pose. When it is blocked, try the other side, then the rear, then stay on the machine and report `blocked`.

### Cardio

W asks for the easy pace, W with Shift held asks for the hard pace, and no key asks for zero. The belt starts to speed up on the Shift press. S has the same result as letting go of W. A and D do nothing. The camera stays free.

|Machine|Easy|Hard|Speeding up|Slowing down|
|---|---|---|---|---|
|`treadmill`|1.4 m/s|5.8 m/s|1.0 m/s²|1.5 m/s²|
|cycles|70 rpm|100 rpm|40 rpm per s|35 rpm per s|
|`elliptical`|50 strides/min|75 strides/min|30 per min per s|25 per min per s|
|`rower`|24 strokes/min|30 strokes/min|changes at the next catch|finishes the current stroke|

These speeds are this item's own mapping of the keys. On the ground the game today walks at 1.93 m/s and runs at 5.8 m/s with Shift. locomotion-gaits, not built, will give 1.4 m/s, a 3.0 m/s jog on a Shift tap shorter than 120 ms and a 7.0 m/s sprint on a held Shift. Here such a tap asks for the jog until W is released. The 5.8 m/s run is 20.9 km/h, below the machine's 23 km/h limit. The sprint would be 25.2 km/h, so it is not offered. The accelerations are chosen: the run arrives 5.8 s after a standing start and the belt stops 3.87 s after release. Cycle and elliptical rates are chosen too. The rower rates are the ends of its published range.

**Feet and phases.** The gait phase advances with belt distance and never with time, through `Gait.advance(distance, speed)`. Supply the belt through `person.feet.support`, whose `probe` returns a surface with a moving `frame`. `src/things/character-animation/court.ts` already does this on its test treadmill. Keep the person's `y` at the belt top, because a foot lets go of a surface more than 0.25 m away. Do not make the belt a driven physics body, because the player controller would then carry the player as well. The planted foot may move at most 0.005 m relative to the belt. Pedals turn with the crank and each foot stays within 0.005 m of its pedal. No pedal fit exists: `setTargets` and `fitContact` accept arms only and `Feet` handles planted feet. Milestone 2 adds a two-bone leg target to character-animation. The stride phase of the elliptical drives pedals and arms together.

**Rower stroke.** At 24 strokes a minute the drive takes 833 ms and the recovery 1,667 ms, the published 1:2 ratio. At 30 they take 800 and 1,200 ms, chosen because a faster rate mostly shortens the recovery. In the drive the legs take the first 50%, the back swings from 40% to 75% and the arms pull from 65% to 100%. The seat moves 0.90 m and the handle 1.40 m. The recovery is the reverse order.

**Displays.** Each console shows elapsed time, speed or rate, and distance, updated twice a second and shown as numbers on the machine. A treadmill shows metres run. A cycle shows 0.30 km/h per rpm. An elliptical adds 2 × 0.533 = 1.066 m per stride. A rower adds 8.333 m per stroke, which gives 500 m splits of 2:30 at 24 a minute and 2:00 at 30. The displays hold the last result for 20 s after the user leaves and then go dark.

**Losing the pace.** Stamina belongs to sprint-and-stamina, which has no spec or code yet. The game already has a hidden tiredness in `src/recovery.ts`: `effort` rises 1 a second above 3 m/s of world movement and falls 2 a second otherwise, warns at 60 and starts a saved `Exhaustion` episode at 90. A treadmill runner does not move in the world, so today running would count as rest. Milestone 1 adds an input to `Recovery.step`, so that a hard pace on any machine raises `effort` at the same rate. Until sprint-and-stamina exists, reaching 90 on a station means zero stamina: `effort` holds there and `Exhaustion` does not start. When stamina reaches zero on a running treadmill the player can only jog at 3.0 m/s. For the first 1,000 ms both hands hold the rails and the body does not move back. After that the body drifts back at the belt speed minus 3.0 m/s. There is 1.10 m of belt behind a runner's normal position.

- If Shift is released when stamina runs out, the belt slows from 5.8 m/s at 1.5 m/s². At 1,000 ms it runs at 4.3 m/s and the drift is 1.3² / (2 × 1.5) = 0.56 m. That is less than 1.10 m, so the player recovers and walks back up the belt.
- If Shift stays down, the belt stays at 5.8 m/s. The body drifts at 2.8 m/s and reaches the edge 1,000 + 1.10 / 2.8 × 1,000 = 1,393 ms after stamina ran out. The body steps off backwards and stumbles for 900 ms with no damage. Full movement returns at the end of that time.

The same drift rule applies to a runner who is hit, shoved or shot at. A stopped or walking belt never throws anyone, because 1.4 m/s is below the 3.0 m/s jog. Bikes, ellipticals and rowers cannot throw the user. At zero stamina their hard pace becomes the easy pace.

### Lifting

**One repetition.** Left click asks for one repetition. Holding the button starts the next one as soon as the last ends. A click during a repetition is remembered once. Letting go never cuts a repetition short.

|Exercise and station|First phase, ms|Second phase, ms|Travel, m|Capacity C, kg|
|---|---|---|---|---|
|Bench press on `bench-press`|lower 1,600|raise 1,000|0.40|60|
|Squat in `rack`|lower 1,500|raise 1,000|0.55|80|
|Dumbbell press on `bench-flat`|lower 1,400|raise 900|0.40|20 per hand|
|Dumbbell curl, standing|raise 900|lower 1,100|0.45|12 per hand|
|Chest press, `cable-chest`|press 900|return 1,200|0.40|55|
|Pulldown, `cable-pulldown`|pull 900|return 1,200|0.55|55|
|Seated row, `cable-row`|pull 900|return 1,200|0.45|55|
|Standing press, `cable-dual`|press 900|return 1,200|0.60|25 per hand|
|Kettlebell swing|up 650|down 850|0.90|24|
|Sit-up on `mat`|up 1,000|down 1,200|not used|body only|

All of these are chosen. The bench press lowers in less than the published 2 s, and its raise averages 0.40 m/s against 0.60 m/s for trained lifters.

Before the first repetition the bar leaves its rest in 600 ms. After the last one it goes back in 600 ms, either when E is pressed or after 4,000 ms with no click.

**How many.** With C the capacity and w the load, the number of repetitions before failure is

`R = w ≤ C ? clamp(floor(30 × (C / w − 1) + 1e-9), 1, 30) : 0`

This is a common gym estimate turned around, with a chosen limit of 30. The 1e-9 stops rounding from turning 6 into 5. On the bench with C = 60 it gives 30 at 20 kg, 15 at 40 kg, 6 at 50 kg, 1 at 60 kg and 0 at 61 kg. One repetition comes back after each 6 s without lifting, up to R. The sit-up uses a fixed R of 30.

**Strain.** Let n be the number of the current repetition and f = n / R. The lifting phase lasts its table time × (1 + 0.8 × f). At the last repetition that is 1.8 times. The lowering phase does not change. From f = 0.7 the arms shake by up to 4 mm at 8 Hz and breathing becomes audible. These numbers are chosen so that failure can be seen coming whenever R is 4 or more.

**Failure.** The next repetition after R, or any repetition with w above C, stops at 40% of its travel. It strains there for 1,200 ms and comes down in 800 ms. On a rack or press bench the bar lands on the safety arms. Cable weights land on the stack. Dumbbells go to the thighs, then the floor. Nobody is hurt. The person stays at the station and may leave, rest or take weight off. A spotter supplied by another item can finish the raise instead.

**Capacity** comes from fitness-skills through `setCapacity`. Until that exists use the table for the player. A resident gets the table value times a fixed personal factor between 0.5 and 1.6, drawn evenly from the resident's seed. The range is chosen to give clear differences between people.

### Changing the weight

- **Carrying limits.** Inventory refuses a load above 20,000 g in total, counting the 180 g phone and everything else carried, and any held item longer than 1,200 mm. An item above 5,000 g or 600 mm takes both hands. So pairs up to 5 kg each, bells up to 16 kg and 5 and 10 kg plates are ordinary carried items when the total allows. Every other weight, including the 20 kg plate and the 2,200 mm bar, is handled: this item holds it in the hands within 3.0 m of its station while its inventory unit stays placed in the room. Handling needs both hands empty. That radius is chosen to reach a bench in front of the rack.
- **Plates.** Aim at a plate on a peg and press E to take it with both hands. Aim at a bar sleeve and press E to slide it on. The outer plate on a sleeve comes off the same way.
- **Uneven bars.** A lift is offered only when the two sides differ by at most 2.5 kg. The bar tips off its rests when the heavy side passes a tipping test about its own rest: `mHeavy × 0.258 > 20 × 0.654 + mLight × 1.566`. The arms come from the plate centre at 0.912 m and the uprights at 0.654 m. With an empty light side the limit is 13.08 / 0.258 = 50.7 kg, so 50 kg stays put and 55 kg tips. A tipped bar drops its plates to the floor as loose bodies.
- **Pins.** Aim at one of the 17 stack plates and press E to move the pin there in 500 ms. The load is 5 kg times the plate's number from the top. The range is 5 to 85 kg.
- **Dumbbells and kettlebells.** Press E at a pair or a bell to pick it up. A handled weight is set down on the floor when the person walks beyond 3.0 m.
- **Default loads.** A fresh gym leaves the bar empty in two of three racks and loads one 20 kg plate a side in the third, chosen by station index modulo 3 equal to 0. Pins start at 20 kg. Everything persists after that.

### Punching bag

The bag is a damped pendulum with its pivot at 2.10 m and its centre at 0.90 m, so L is 1.20 m. Its period is 2π × √(1.20 / 9.81) = 2.20 s. The damping ratio of 0.10 is chosen and leaves e^(−2π × 0.10) = 53% of the swing after one period.

A stroke pushes it along the stroke's direction with an impulse J. Quick punches use 14 N·s, lunges 22 N·s and heavy punches 18 + 22 × charge N·s, where charge runs from 0 to 1. These are chosen. The game today has only the quick punch, and the others come with melee-punching. From rest the swing is about `J / 45.36 / √(9.81 × 1.20)` radians: 5.2° for a quick punch, 8.1° for a lunge, and 6.6° to 14.7° for a heavy. Hits add to the present motion. Limit the swing to 35° in any direction. The bag is at rest when both its angle is below 0.5° and its speed is below 1° per second.

The leather dents by 25 mm for 120 ms at the point of contact. A bag that swings into a person stops against the body and loses half its speed. The person is not moved or hurt. The bag can still be damaged.

### Residents

|Action|Shortest, usual and longest use|Pace|
|---|---|---|
|Treadmill, bike, elliptical|10, 25 and 45 min|easy, with 20% of residents at the hard pace|
|Rower|5, 12 and 25 min|24 strokes/min|
|Rack, benches, cables, dumbbells, kettlebells|6, 15 and 30 min|sets of 8 to 12 with 60 to 120 s of rest|
|Mat|5, 10 and 20 min|sets of 15|
|Bag|3, 10 and 20 min|3 min of work and 1 min of rest|

These lengths are chosen from ordinary gym habits. Nobody uses a machine today. Room patrons stand still, the CIF has two of them, and their IDs follow the order in which a room lists them. The crowd draws at most 43 bodies, or 26 on a phone. Milestone 7 therefore adds gym users as patrons with a new `gym` kind, appended after a room's existing patrons so that no ID changes. This item walks them between stations. They count against the 43, at most 12 to a level, and leave with the room. A resident picks a load that gives R of 12 or more and so fails only when another item asks for it. Each resident keeps 1.0 m or more between machines when a free one allows it, wipes a machine for 4 s before leaving on a 60% draw, and puts weights back on a 75% draw. Both draws use the resident's action seed.

### Sound

Levels are chosen, at 1 m. Belt hum rises from 45 to 62 dB between 0 and 5.8 m/s and foot strikes follow the plants. A flywheel hiss follows rate on the rower and bikes. Plates clank at 78 dB on metal and thud at 70 dB on rubber. A bag thuds at 72 dB, or 80 dB for a full charge. A stack taps at 60 dB, or 74 dB after a failure. Report every contact once to the sound owner with its material and energy.

## States and edge cases

A station is `free`, `reserved`, `entering`, `active`, `resting`, `failing`, `exiting`, `unpowered`, `broken` or `loading`. `Active` covers movement at any speed. Only `free` accepts a new person.

**Sequence of a set.** On the press bench a press of E gives `reserve` at 0, `begin` at 300 and `occupied` at 2,100. A click at 2,500 gives `progress` with cause `unrack`, `contact` at 3,100 when the bar is clear, and the turn at 4,700. One `commit` at the end of the raise counts the repetition. E at any time stores an exit. The bar goes back, `vacated` is sent when the feet are on the floor and `finish` follows in the same update. A cancelled approach sends `cancel` and nothing else. A failed lift sends one `miss` and no `commit`.

**What is final when.** Belt distance, pedal turns and strokes count continuously and are published once a second as `progress`. A repetition counts only at its commit. A plate changes owner at hand contact and changes place when it touches the sleeve or peg.

**Interruptions.**

- Being hit, shot at, arrested or caught in fire ends the use at once. On a treadmill the drift rule applies. A held bar goes to the safety arms in 300 ms. The body then belongs to the reaction owner.
- Opening the map or hiding the page freezes the session with the simulation. Losing window focus only releases the keys, so a belt slows and a set stops after the current repetition.
- Another person cannot take a used station. A resident who finds it taken waits 1.5 m away for up to 120 s, then chooses another.
- A person who dies or falls asleep at a station releases it to the body's new owner and leaves no reservation.
- When a phone call or conversation starts, cardio carries on and a set stops after the current repetition.

**Power.** Treadmills need power, reported through `setSupply`. When it fails the belt slows at 1.5 m/s² and the console goes dark. Bikes, ellipticals and rowers work without power and their own displays run on the user's motion.

**Damage.** Each machine has separate frame, moving part, upholstery, console and cable parts with condition in the damage model. A console at 0 CP goes dark and the machine still works. A belt, crank, cable or bar rest at 0 CP makes the station `broken`. A torn bag loses filling onto the floor from the hole and swings with 50% of its mass once at 0 CP. A frame at 0 CP hands its parts to physics. Broken gym equipment stays until a repair order from its owner ends it. A dropped weight damages what it lands on through the damage model. It bounces up to 30 mm on rubber and 10 mm on concrete, both chosen.

**Moving and stealing.** Loose weights and mats are owned objects, and taking them out of a gym is theft. One person cannot carry a machine, or push one with a user on it.

**Contacts.** A person or animal that walks onto a moving belt from the rear is carried back at belt speed and is not hurt. A loose object is carried off and falls. A person beside a moving bar blocks it: the lifter waits, and after 2,000 ms racks the bar. Stations, bars and bags never push a person through a wall. A sweep that would touch a wall, glass or a closed door makes that station unavailable from the start.

**Walls, glass, doors and floors.** E needs a clear line from the chest to the grip and the same floor within 0.79 m of height. Glass blocks use and does not block sight. A punch reaches the bag only if melee-punching's own ray does. A door that opens into the clear volume waits for the person and does not end the use.

**Loading and stopping.** Until a family's model, clips and sounds are ready, its present procedural mesh stays visible and solid and offers no use. If a file fails, keep that mesh, log the family once and retry the next time the room is entered. Start loading after `setup` returns and catch every failure here, because an error in one feature's `setup` stops every feature and the map. If the room closes during loading, a late result releases its own resources and touches nothing else. If the feature stops, people stand up at their exit poses, loose weights stay where they are and the fallback meshes return. Starting again attaches one provider and restores the saved state once.

**Save.** Inventory keeps the place and owner of every plate, dumbbell, bell and mat. The damage model keeps condition. This item keeps only the pin position of each stack, the display result, and whether a bar is on its rests. A person is never restored on a machine. The player reloads at the exit pose. An active bar reloads on its rests with the same plates. A moving bag or belt reloads at rest.

**Time, weather and season.** The stations stand indoors, so weather acts only through power cuts and `setSupply`. Opening hours belong to the building, and busy seasons and hours to fitness-centre-interiors and sport-gym-workouts.

## Interfaces

Put code in `src/things/gym-equipment/`, Blender recipes, motion scores and check tools in `tools/things/gym-equipment/`, and models and clips in `public/assets/things/gym-equipment/`.

### Provided

|Call or event|Purpose|
|---|---|
|`kits(filter)`|returns the eight kits below with pieces, local poses, smallest room and ceiling|
|`place(room, family, pose, key, options)`|creates one station from a stable key, or returns the `fit` refusal|
|`stations(filter)`|lists stations by building, level, family and state|
|`read(id)`|returns state, user, load, pin, rate, distance, repetitions, R, f and condition|
|`request(actor, id, action, options)`|starts a use for a resident, trainer client or class member with a wanted load, pace, repetitions and end time|
|`setPace(token, pace)`, `rep(token)`, `end(token, cause)`|lets an owner drive a use it holds|
|`setCapacity(owner, fn)`|one owner supplies C for an actor and exercise|
|`assist(token, spotter)`|a spotter within 0.8 m of the bar finishes a failing repetition|
|`setProgram(token, program)`|a class sets shared pace steps for bikes and mats|
|`onWork(listener)`|sends actor, station, exercise, load, seconds, metres, repetitions, failure and time|
|`onBag(listener)`|sends attacker, stroke, point, impulse and angle|

`onWork` sends one record a second for cardio and one per committed repetition. It is the only source for training, so nothing is counted twice.

### Used

- **furniture-asset-contract.** Define each family with `define`, `bind` each placement and use `fit`, `points`, `reserve`, `contact`, `release` and `subscribe`. Declare every moving part's full sweep. Give each station exactly one user point.
- **furniture-interactions.** Call `register` with each station's loop and hand targets and finish with `end`. Use its approach, priority 160, reach of 1.77 m, height allowance of 0.79 m, hand fit of 0.005 m and events. While mounted, its exclusive continuation at priority 240 claims E and left click, which are the only two slots interaction-arbitration resolves. W, S and Shift need one new input reader in the walking code: while a station is held, movement goes to the station and not to the body. Read the left button at each `commit` to repeat. When a station and the bag could both claim a left click, a mounted station decides. Otherwise the punch decides.
- **character-animation** exists and supplies `playLayer`, `setTargets`, `fitContact` (which needs a `sweep`), `readSocket`, `stopLayer` and `feet.support`. **everyday-motion-library**, not built, will own push-ups, bodyweight squats, stretching and yoga. This item adds its own families in the same score format, baked at 30 keys a second, with one entry, loop and exit for each row of the entry table.
- **held-props-and-grips** and **inventory-and-ownership** exist and own carried weights in the hand. **held-item-use** is not built. Until it is, this item offers a left-click `primary` use for a held weight that calls `rep`, and withdraws it when a person is the aimed target within punching reach. Later held-item-use makes that choice.
- **melee-punching** supplies `onStroke`. Use phase `contact` with a bag surface, its `kind`, `charge`, `direction` and `point`. It is not built yet. Until it is, call the bag with the quick impulse from the solid-hit branch of `resolveStrike` in `src/connections.ts`, which runs when no person was hit. Remove that call when `onStroke` exists.
- These exist: **damage-model** (`bindOwner`, `registerPart`, `applyBatch`), **physics-and-ragdoll** (`registerPending`, which refuses unregistered materials and overlaps above 0.02 m), **audio-system** (`AudioService.register`), **level-of-detail** (`registerPart`), **performance-budget** (`registerCost`) and **material-library**. The bag needs its own solver body and damage surface.
- **smart-object-actions** and **sprint-and-stamina** are not built. Until they are, milestone 7 uses the gym patrons above, and stamina follows `Recovery.effort`.

furniture-asset-contract and furniture-interactions are not built either. Milestone 1 uses one local adapter with the same call names and one user per station, removed when those services register.

### For the items that depend on this one

None is built. fitness-centre-interiors uses `kits`, `place`, `stations` and the clearances. apartment-amenity-spaces and basements-generator use the kits. sport-gym-workouts uses `onWork`, `assist`, `stations` and `request`. fitness-skills uses `onWork` and `setCapacity`. sprint-and-stamina reads the pace. job-personal-trainer uses `request`, `read` and `end`. sport-yoga uses `setProgram`. sport-martial-arts-boxing uses `onBag` and `place`. exercise-and-fitness-actions uses `request` and the resident table. outdoor-fitness-equipment reuses the repetition rules.

### Existing code

`src/fitness.ts` is called by `src/icefield.ts`, `src/city-rev-room.ts`, `src/health-hallman.ts`, `src/pac-rooms.ts`, `src/pac-east.ts`, `src/west-grebel-games.ts` and `src/west-jerome-residence.ts`. `src/furniture.ts` spreads its `equipment` table into the furniture catalogue, and `src/health-hallman.ts` uses the type of that table.

Keep the `equipment` export, the name and arguments of `gymEquipment`, and its call to `r.block` with the present dimensions. Add one line that records the room, key, position, angle and order of the call as a station. The recorded key is building, level, family and order within the level. Extend the table with the new families as simple fallback meshes. When a family's model is ready, hide the fallback instances of that family and show the new ones. Keep the procedural drawing functions as the loading fallback.

The tests `rooms`, `city-rev`, `health`, `life-pac`, `west-grebel`, `west-icefield` and `west-jerome` build these rooms and must still pass. The two talking patrons in the CIF gym stay. The rolled mats and drawn floor rectangles in `src/pac-rooms.ts` and `src/health-hallman.ts` stay as decoration.

## Coverage

### Existing placements

The census built 211 enterable buildings on all levels and found 191 pieces.

|Building and level|Treadmill|Bike|Rack|Bench|Dumbbells|Cable|Total|
|---|---|---|---|---|---|---|---|
|CIF 1|14|12|7|5|4|12|54|
|LHI 1|8|12|3|6|4|2|35|
|SLC 2, PAC fitness upper level|8|8|0|0|0|4|20|
|SLC 1, PAC fitness ground level|0|0|8|3|3|4|18|
|PAC 3|5|5|3|2|0|2|17|
|PAC 2, Studio 1|0|16|0|0|0|0|16|
|REV 2|4|3|3|2|1|2|15|
|RSH 1|1|3|0|3|1|0|8|
|CGR 2|1|1|1|1|1|1|6|
|BMH 1|1|1|0|0|0|0|2|
|Total|42|61|25|22|14|27|191|

### Conversions

Convert 15 bikes to ellipticals in the same place and heading. The clearance of each was computed from the present barriers. They are the six CIF bikes at x 53.794, three on SLC 2 at room (34.78, −42.20), (37.03, −44.36) and (41.53, −48.67), two on PAC 3 at (8.69, −17.11) and (8.69, 7.62), one on REV 2 at (28.82, 21.51), and three on LHI 1 at (−1.06, 69.97), (0.48, 69.93) and (2.02, 69.89). The 16 bikes in PAC Studio 1 become `cycle-studio` and the other 30 become `cycle-upright`.

Convert five flat benches to `bench-press`: CIF at room (62.614, 21.32) and (62.614, 24.88), SLC 1 at (43.53, −33.07), PAC 3 at (−30.75, 27.88) and LHI 1 at (9.51, 68.44). Each leaves at least 0.32 m of clear floor by the same computation.

On each level, give the cable stations the kinds chest, pulldown and row in turn by order. That gives 12, 9 and 6.

### Additions

|Building|Family|Room positions, x and z in metres|Angle, rad|
|---|---|---|---|
|CIF 1|`rower`|(59.75, 14.55), (60.25, 18.05), (60.00, 24.05)|0|
|CIF 1|`mat`|(59.5, 33.4), (60.6, 33.4), (59.5, 36.2), (60.6, 36.2)|0|
|CIF 1|`kettlebell-rack`|(61.0, 11.0)|0|
|CIF 1|`bag-frame`|(52.7, 38.0), (54.8, 38.0)|π|
|PAC 3|`rower`|(−3.0, 20.6), (−1.6, 20.6)|0|
|PAC 3|`mat`|(−2.6, 24.4), (−1.5, 24.4)|0|
|PAC 3|`bag-frame`|(−1.6, 27.0)|π|
|PAC 3|`kettlebell-rack`|(−8.0, 24.4)|π/2|
|REV 2|`kettlebell-rack`|(19.0, 15.5)|0|
|CGR 2|`mat`|(−63.5, 2.5)|0|

That is 5 rowers, 7 mats, 3 kettlebell racks and 3 bags, or 18 pieces. The positions are inferred from free floor, 0.30 m or more from the present barriers.

Move one CIF cable pair from room z 37.746 and 39.126 to 36.546 and 37.926, because it now stands 0.19 m in front of a dumbbell rack and blocks it.

The final 209 are 42 treadmills, 15 ellipticals, 30 upright and 16 studio bikes, 5 rowers, 25 racks, 17 flat and 5 press benches, 14 dumbbell racks, 27 cable stations, 3 kettlebell racks, 7 mats and 3 bags. The CIF holds 64.

### Kits for generated places

|Kit|Pieces|Smallest room, m|Ceiling, m|Used in|
|---|---|---|---|---|
|`home-cardio`|treadmill, mat|2.6 × 4.2|2.30|basement, 25%|
|`home-bike`|upright bike, mat, dumbbells of 5 kg on the floor|2.4 × 3.0|2.10|basement, 30%|
|`home-weights`|rack, flat bench, mat|4.0 × 5.0|2.45|basement, 18%|
|`home-row`|rower, mat, 12 and 16 kg kettlebells|2.6 × 4.0|2.10|basement, 12%|
|`home-bag`|bag frame, mat|3.6 × 3.6|2.35|basement, 15%|
|`apartment-small`|2 treadmills, elliptical, upright bike, dumbbell rack, flat bench, 2 mats|5.0 × 7.0|2.30|apartment gyms under 60 m²|
|`apartment-large`|3 treadmills, 2 ellipticals, 2 upright bikes, rower, rack, press bench, flat bench, dumbbell rack, cable-dual, kettlebell rack, 3 mats|9.0 × 11.0|2.45|apartment gyms of 60 m² or more|
|`commercial-bay`|6 treadmills, 3 ellipticals, 3 upright bikes, 2 rowers, 3 racks, 2 press benches, 2 flat benches, 2 dumbbell racks, 4 cable stations, kettlebell rack, 4 mats, bag frame|14.0 × 16.0|2.45|repeating unit for fitness centres|

The basement shares add to 100% and are chosen. If the drawn kit does not fit the room, take the next one in the table order that does, or none. The suggested share of houses with a home gym is 15%, also chosen, and basements-generator decides it. Home pieces use worn finishes on a 50% draw. Apartment and commercial pieces use worn finishes on a 20% draw, except at the CIF and PAC, where the April 2026 replacement gives 0%.

## Art direction

**Shape.** Commercial machines are heavy and plain: rounded rectangular steel tubes, broad moulded covers, thick pads and wide feet. Keep each silhouette distinct at a glance. Home versions use the same models.

**Materials.** Bind material-library finishes for powder-coated steel, brushed steel, moulded black plastic, rubber, vinyl upholstery, cast iron and nylon webbing. Keep the present colours: rubber `#27282a`, frame steel `#484f56`, silver `#acb5b7` and rack yellow `#e2aa14`. Bag leather is `#6d2420` or `#1d1f21` on an even draw. Mats use `#3b5b78`, `#5b3f6b`, `#4a6b52` or `#3a3d40` evenly.

**Detail and wear.** Model bolts larger than 12 mm across, cable, chain links at the rower's handle and pad seams. Use normal maps for weld beads and bar knurling. Wear shows as polished steel where bars rest, scuffed plate edges, a dull strip in the middle of a belt and creased pads.

**Text.** Weights carry their number in kilograms, moulded or stamped into the surface with a height of 1 mm. Stack plates have printed numbers from 5 to 85. Consoles use emissive digits in the screen surface with English labels for time, speed and distance. Use one invented maker name, "Northlane", on machines and plates. Use no real maker's name, badge or colour scheme.

**Budgets.** Apply the asset pipeline's class of 8,000, 2,000 and 500 triangles and 8, 4 and 2 draws to each placed piece, with these lower limits at full detail.

|Piece|Triangles|Largest visible count at the CIF|Sum|
|---|---|---|---|
|`treadmill`|6,000|14|84,000|
|`cycle-upright`|5,000|6|30,000|
|`elliptical`|6,500|6|39,000|
|`rower`|5,000|3|15,000|
|`rack` with bar and 16 plates|7,880|7|55,160|
|`bench-flat`|2,000|3|6,000|
|`bench-press` with bar and 8 plates|5,440|2|10,880|
|cable station|5,000|12|60,000|
|`dumbbell-rack` with 24 dumbbells|5,800|4|23,200|
|`kettlebell-rack` with 8 bells|4,200|1|4,200|
|`mat`|300|4|1,200|
|`bag-frame` with bag|3,000|2|6,000|
|Total||64|334,640|

These allow 500 triangles for a bar, 180 for a plate, 200 for a dumbbell and 400 for a bell. The present CIF equipment costs 79,016 triangles, counted from the present mesh functions.

Draw all pieces as instances with shared materials. One detail level needs at most 14 fixed bodies, 13 moving parts, 6 kinds of loose weight, 1 cable batch and 1 console batch, or 35 colour draws. Two levels may overlap during a change, so the limit is 70. The pipeline requires both to be counted.

These limits are chosen. W today takes 174 calls, 1.76 million triangles and a median 6.3 ms at 960 × 540. The limits exceed what `tools/things/performance-budget/ledger.mjs` gives a new item: 1 ms, 32 calls and 100,000 triangles on a laptop, and 2 ms, 16 calls and 50,000 triangles on a phone. Milestone 8 must measure the CIF view first and then propose a versioned ledger row. If it is refused, cut detail to the default limits.

Use one shared 1,024 × 1,024 atlas with base colour, normal and packed maps, and one 512 × 512 emissive map for consoles and digits. In BC7 or ASTC 4×4 with mipmaps they take 3 × 1,398,128 + 349,552 = 4,543,936 bytes, once for any number of pieces. Divide the atlas into a 4 × 4 grid of 256-pixel cells: 14 cells for the families and 2 for weights and shared metal. Tiled finishes come from the material library and are charged to it.

**Distance.** Full detail holds until the level-of-detail service proves a cheaper one looks the same. Rack holes, chain links and dumbbell text move into normal maps first. Moving parts keep moving at every level. No gym is drawn from outside today, because only one uptown building registers a window opening.

**Reference.** Render each turntable beside the approved `campus-bench` asset from the art reference set.

## Milestones

```json
[
  {"title":"Working treadmills and the station service","goal":"Record all 191 present placements as stations, deliver the service, save and test controls, and replace the 42 treadmills with a powered model the player can mount, walk and run on, lose pace on and leave."},
  {"title":"Bikes, ellipticals and rowers","goal":"Add upright and studio bikes, ellipticals and rowers with fitted hands, a new leg fit for pedals, consoles and coasting, convert the 15 listed bikes and place the five rowers."},
  {"title":"Racks, benches, barbells and plates","goal":"Add racks, flat and press benches with loose bars and plates, repetitions, strain, failure onto safety arms, uneven bars and saved loads."},
  {"title":"Dumbbells and kettlebells","goal":"Add filled dumbbell and kettlebell racks whose weights can be picked up, curled, pressed, swung, dropped and put back, with the carrying limits."},
  {"title":"Cable machines and mats","goal":"Add chest press, pulldown, row and dual pulley stations with moving stacks and pins, and mats with a sit-up and rolling."},
  {"title":"Punching bags","goal":"Add hanging bags that dent, swing by the stated impulse, settle, meet bodies safely and report each ordinary punch once."},
  {"title":"Residents, damage and interruptions","goal":"Add moving gym patrons who use every family with their own loads and durations, and handle damage, power loss, reloads, failed loading and shutdown."},
  {"title":"Kits and coverage across the map","goal":"Deliver the eight kits, all 209 placements, every reduced detail level and the measured budgets across all gyms."}
]
```

## Acceptance checks

**Shared start.** Milestone 1 registers a `gym-equipment` adapter with the capture harness, and each later milestone extends it. Run cases with `node tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR` at the harness's 60 ticks a second. SPEC is a file with fenced `capture` cases or one JSON case, and DIR is a new folder outside the source. A case names its `level` and gives `when` as `2026-10-06T12:00:00-04:00`. An input acts on the next tick, so event times allow one tick (17 ms) unless a check says more. Use version 1, the desktop device, a 960 × 540 viewport, sky Clear and seed 421. Wait for `game`, `fonts`, `terrain` and `pose` and then for `gym-equipment/ready`. The adapter's `prepare` accepts a station, load, pin, capacity, stamina, power, seeds, resident actors and faults. It freezes patrons and other residents, stops random events, sets the player idle, grounded and empty-handed with `effort` held at 0, and forces the draws a check names. It can also start named actions at a tick, such as a bag impulse or a stroke. A recorded case aborts on a page reload or a failed request. So model faults are injected inside the loader, and each reload step runs as a separate Playwright script that saves, reloads and compares `read`. `observe` returns the state from `read`, the events, foot and hand errors, body position and drawn costs.

Poses are east and south in metres, then yaw and pitch in radians. Yaw 0 looks north and positive yaw turns west. Cameras are given as east, up and south, then yaw and pitch, with the harness's fixed 56° lens. They do not follow the player's aim. Poses and sight lines were computed from room geometry in Node, not viewed in a running game. Every check records the player camera as well as the named fixed camera. Times count from the first tick after setup.

|Start|Level|Player pose|Fixed camera|
|---|---|---|---|
|T, treadmill behind (48.329, 24.782)|1|−469.322, −602.474, 2.0254, 0.20|−469.247, 19.805, −604.939, 2.7673, 0.5050|
|E, elliptical (53.794, 25.00)|1|−465.642, −603.028, 0.4546, 0.30|−463.537, 19.805, −603.278, 1.2400, 0.6443|
|O, rower (60.00, 24.05)|1|−459.850, −607.918, 2.0254, 0.40|−463.662, 19.605, −609.227, −2.0520, 0.5142|
|B, press bench (62.614, 21.32)|1|−460.600, −610.590, −1.1162, 0.30|−462.913, 20.005, −612.932, −2.0282, 0.5114|
|R, rack (65.54, 28.28)|1|−455.341, −605.410, −1.1162, 0.15|−458.524, 20.005, −605.772, −1.5049, 0.3192|
|D, dumbbell rack (63.849, 40.054)|1|−450.524, −595.892, −2.6870, 0.30|−453.313, 19.605, −596.477, −1.9237, 0.4404|
|K, kettlebell rack (61.0, 11.0)|1|−465.026, −619.078, 0.4546, 0.35|−466.550, 19.605, −616.275, −0.3920, 0.4784|
|C, cable (57.038, 23.791)|1|−462.165, −607.075, 2.0254, 0.20|−460.203, 19.805, −606.020, 1.3819, 0.4900|
|M, mat (59.5, 33.4)|1|−456.374, −599.210, 2.0254, 0.60|−459.276, 19.605, −599.795, −1.9273, 0.6950|
|G, bag (52.7, 38.0)|1|−461.419, −592.793, −2.6870, 0.05|−459.402, 19.605, −595.726, 2.7542, 0.3570|
|P, PAC 3|3|−308.138, −257.529, −1.8620, 0.15|−312.285, 11.133, −257.624, −1.6618, 0.2768|
|H, Grebel workout room|2|−311.565, 355.116, −0.1726, 0.35|−314.362, 6.760, 355.536, −1.2469, 0.4999|
|S, empty stage on CIF Gym 1|1|−516.955, −577.662, 0.4546, 0.20|−511.125, 21.005, −579.398, 1.1632, 0.3341|

The CIF floor is at 17.005 m. The wide camera W for the CIF is at −464.706, 22.205, −587.903 with yaw −0.0794 and pitch 0.2339. If a start corrects its position by more than 0.10 m, the harness rejects it.

1. Milestone 1, player view. Use start T. Press E at 1,000 and release at 1,050. Require `begin` at 1,000 + 300 = 1,300 and a settled runner at 1,300 + 900 = 2,200. Hold W from 2,500 and Shift from 4,500, and release both at 10,000. Shift speeds the belt up from its press. Require 1.4 m/s at 2,500 + 1,400 = 3,900, 5.8 m/s at 4,500 + 4,400 = 8,900 and zero at 10,000 + 3,867 = 13,867, each within 20 ms. The distance at 10,000 is 0.98 + 0.84 + 15.84 + 6.38 = 24.04 m and the final distance is 24.04 + 5.8² / 3 = 35.25 m, within 0.10 m. Every planted foot stays within 0.005 m of the belt. Press E at 14,000 and require the player standing behind the belt at 14,900. The console digits are readable in the fixed view and nothing appears in the HUD except the ordinary prompt.

2. Milestone 1, wide view. Record W with no input, with the feature's fallback meshes and then with treadmills loaded. Require 14 treadmills in the same places and headings within 0.001 m and 0.001 rad. Run the placement census in Node and require the ten rows and 191 pieces of the Coverage table. The seven named room tests pass.

3. Milestone 1, edge case. Use start T mounted and settled at 5.8 m/s with W and Shift held. At 0 set stamina to zero. With Shift released at 0, require a greatest drift of 0.56 m within 0.03 m and no fall. In a second run keep Shift held and require the feet to leave the belt at 1,393 ms within 34 ms, no damage, and full walking control at 1,393 + 900 = 2,293 ms. In a third run cut the power at 0 and require a stop at 3,867 ms with a dark console. In a fourth, stand a frozen resident at the exit pose and press E. The player leaves at another side and never overlaps the resident. In a fifth, without the hold on `effort`, run for 10 s at 5.8 m/s and require `effort` to rise by 10 within 0.1.

4. Milestone 2, player view. Use start E. Press E at 1,000. Require `begin` at 1,300 and a settled user at 2,400. Hold W from 2,500 to 6,000. The rate reaches 50 strides a minute at 2,500 + 1,667 = 4,167. The count at 6,000 is 0.694 + 1.528 = 2.222 strides, or 2.37 m. After the 2,000 ms coast it is 2.222 + 0.833 = 3.056 strides, or 3.26 m, within 0.03 m. Both feet stay within 0.005 m of the pedals and both hands within 0.005 m of the arms.

5. Milestone 2, wide view. Record W with three test bodies supplied by the adapter, one on a bike, one on an elliptical and one on a rower, forced to the easy pace. All three machines move and no body crosses its machine by more than 0.002 m. Count 6 bikes, 6 ellipticals and 3 rowers. Repeat with PAC level 2 loaded and count 16 studio bikes through `stations`.

6. Milestone 2, edge case. Use start O. Press E at 1,000 and require a seated rower at 1,300 + 1,500 = 2,800. Hold W from 3,000 to 6,000. The first stroke ends at 5,500 and the second at 8,000. Require 2 strokes and 16.67 m within 0.01 m, then a still flywheel handle. The handle and chain never separate. Repeat with stamina zero and Shift held, and require 24 strokes a minute.

7. Milestone 3, player view. Use start B with 10 kg and 5 kg on each side, which is 20 + 30 = 50 kg, and C = 60. R is floor(30 × 0.2) = 6. Press E at 1,000. Require lying at 1,300 + 1,800 = 3,100. Click at 3,500 for 50 ms. The bar is clear at 4,100, at the chest at 5,700 and up at 5,700 + 1,000 × (1 + 0.8 / 6) = 6,833, with one `commit`. Hands stay within 0.005 m of the bar. Press E at 7,000. The bar is on its rests at 7,600 and the player stands at 9,000.

8. Milestone 3, edge case. Repeat check 7 and hold left click from 3,500. Require six commits and then one `miss` at 40% of the travel, with the bar on the safety arms 2,000 ms after it stopped. In a separate run with 61 kg forced, the first repetition fails. In a third run at R put 50 kg on one side with the other empty and require the bar to stay. Add 5 kg and require it to tip once with every plate on the floor and none lost. In the reload script, save and reload and require the same plates in the same places.

9. Milestone 3, wide view. Record W and the fixed view of R during a squat at 60 kg with C = 80, so R is 10. Seven racks, three flat benches and two press benches are visible or listed by `stations` for the CIF. The bar never touches an upright. Taking a plate from a peg moves that plate and leaves a bare peg.

10. Milestone 4, player view. Use start D. Aim at the 10 kg pair and press E at 1,000. Both dumbbells are in the hands and their two places are empty. Click once after the pick-up finishes. With C = 12, R is floor(30 × 0.2) = 6 and the first raise takes 900 × (1 + 0.8 / 6) = 1,020 ms and the lowering 1,100 ms, within 20 ms. The pair is handled, because each dumbbell is above 5 kg, so its two units still list the rack as their place. Press E at the empty places and require both dumbbells back. Repeat with the 5 kg pair and require one carried unit in each hand slot.

11. Milestone 4, edge case. Use start K. Take the 16 kg bell with C = 24, so R is 15. Hold left click and require 15 swings and then one failure. Drop the bell. It lies on the floor within 30 mm of bounce and still belongs to the gym. Take the 24 kg bell, which is handled, turn round and walk along room +z for 5 s. It is set down when the player is 3.0 m from the rack, within 0.10 m. Repeat with a frozen resident 1.0 m in front of the player under the aim, and require no swing to start.

12. Milestone 4, wide view. Record W and the fixed view of D. Require 4 dumbbell racks with 96 dumbbells and one kettlebell rack with 8 bells. No two weights overlap by more than 0.002 m. The weight numbers are legible in the fixed view of D.

13. Milestone 5, player view. Use start C with the pin at 20 kg and C = 55. This station has index 4, so its kind is 4 mod 3 = 1, a pulldown. R is min(30, floor(30 × 1.75)) = 30. Press E at 1,000 and require a seated user at 1,300 + 1,000 = 2,300. Click at 2,500. The pull ends at 2,500 + 900 × (1 + 0.8 / 30) = 3,424 and the return at 4,624. Four plates rise by the same distance as the handle within 0.005 m, and thirteen stay down.

14. Milestone 5, edge case. At C move the pin to the bottom plate. The load is 17 × 5 = 85 kg, which is above 55, so the first pull fails at 40% and the stack lands once. At M press E at 1,000, require a lying user at 1,300 + 1,400 = 2,700, hold left click and require 30 sit-ups and no failure sound of metal. Roll and pick up the mat and require both hands, because its 610 mm length exceeds the 600 mm one-hand limit.

15. Milestone 5, wide view. Record W and the fixed view of H. Require 12 cable stations and 4 mats at the CIF, and one of each in the Grebel room without blocking its door. `stations` lists 12 chest, 9 pulldown and 6 row stations on the map.

16. Milestone 6, player view. Use start G and one quick punch by an ordinary 50 ms click at 1,000. At the stroke's own contact event require one `onBag` record, a 25 mm dent and one thud. The first peak is below the undamped 5.2° and above 4.0°. The bag swings away from the player. Repeat with a full-charge stroke sent by the adapter, because no charged punch exists yet, and require a first peak below 14.7° and above 11.5°. Damping alone gives about 4.5° and 12.7°.

17. Milestone 6, edge case. At G place the player 0.45 m from the bag and force a swing of 20° towards him. The bag stops at the body, loses half its speed and the player neither moves nor loses health. Force ten full-charge impulses in 3 s and require no angle above 35° and no contact between bag and frame. Punch past the bag and require no movement. After the last contact the bag comes to rest and its update stops.

18. Milestone 6, wide view. Record W and the fixed view of P. Both CIF bags hang and one bag hangs at PAC 3. The rowers and mats there are visible, clear of the railing at room x −4.3 and of the turf lane.

19. Milestone 7, player view. Use start T and place 12 gym patrons with seeds 1 to 12, one on each family that the CIF has, counting cables as one. Watch for 60 s. Each uses the station at the pace of the table. In a second run force every use to last 20 s, and check the drawn durations against the table in Node. No resident takes an occupied station and each exit leaves the station `free` with one `vacated`.

20. Milestone 7, wide view. Record W during check 19. Twelve bodies are on twelve stations, no two share a point and none stands inside a machine. Remove the gym patrons and require the two talking people at room (59.482, 27.582) and (60.333, 28.969) with unchanged IDs.

21. Milestone 7, edge case. For each family make the adapter reject its model load once. The old mesh stays, every other feature still runs, the room opens and one message is logged. Enter again and require one station and one mesh. Close the room during loading and require no late mesh. In the reload script, at B, reload at the chest position of a repetition and require the bar on its rests and the player at the exit pose. Set a treadmill belt to 0 CP and require no offer. Hit the player with a forced fall on a running treadmill and require one owner of the body and no reservation left.

22. Milestone 8, player view. Use start S. For each of the eight kits build a stage of its smallest room and ceiling, with walls on three sides and the open side towards the player. Require every piece to pass `fit`, every station to be reachable on foot and usable, and every swept part to stay inside. Repeat each kit with the ceiling 0.01 m too low and require a refusal that names the ceiling. The adapter centres every stage on the 31.1 × 18.6 m gym zone at room (−3.84, 20.16) and removes it after the case. For the 9 × 11 m and 14 × 16 m stages, move the start and camera 6 m and 8 m along room +z.

23. Milestone 8, wide view. Run the census and visit every building level in Coverage. Require 209 stations with the stated number of each family, no duplicate key and no blocked user point. Report existing treadmills with less than 1.50 m behind them as a list and do not move them. No apartment gym or basement exists on the map yet, so use the stages of check 22 to start each family once in every kind of kit that contains it.

24. Milestone 8, edge case and detail. At W and at the fixed views of T, C, R and D, capture full detail and the automatically chosen detail from the same pose with motion frozen. At least 99.9% of pixels must differ by 3 or less in every 8-bit channel and no pixel by more than 16, both chosen. Repeat halfway through a detail change.

25. Milestone 8, performance. Register the item with `registerCost` and add W to the budget cases. First run `node tools/things/performance-budget/run.mjs calibrate --baseline PATH --out DIR` with the old equipment, then `check --build PATH --out DIR` with 12 active stations, on Ralph. Require at most 334,640 triangles at forced full detail, 70 colour draws and 4,543,936 bytes of its own compressed textures if the ledger row is accepted, or the default limits if not. The item's own update must take at most 0.5 ms at the 95th percentile, which is chosen and not measured. The scene stays within its own limits, and the phone profile within its own row.

## Out of scope

- The layouts of the 27 fitness centres (fitness-centre-interiors), apartment amenity floors (apartment-amenity-spaces) and basements (basements-generator).
- Strength and stamina gains (fitness-skills, sprint-and-stamina), and workout goals, spotters, regulars and crowds (sport-gym-workouts).
- Classes and coaching (sport-yoga, job-personal-trainer), sparring and fight nights (sport-martial-arts-boxing), and punch timing and damage (melee-punching).
- Push-ups, stretching, yoga and bodyweight squats (everyday-motion-library), and when residents train (exercise-and-fitness-actions).
- Outdoor stations (outdoor-fitness-equipment), and balls and courts (sports-equipment-physics).
- Weights as weapons (held-item-use and the combat items).
- Stair climbers, which the PAC page mentions, need a new wishlist item.
