# Tower cranes on high-rise sites

## Summary

This item puts the real tower cranes of Waterloo and Kitchener into the game, both hammerheads with a level jib and luffers with a tilting jib. The survey found 14 cranes with evidence for late 2026, from Hickory Terraces in Waterloo to Fergus Avenue in Kitchener, and two campus cranes that came down in May 2026. By day they lift loads that swing on their ropes, and by night they turn with the wind under red aviation lights. The player can climb inside the mast to the turning platform, reach the cab and walk to the end of a level jib. Falls, dropped loads and collapses have results that stay.

## References

All pages were read on 24 December 2026. Aerial positions are my own readings, good to about 3 m.

- [City of Waterloo current aerial imagery](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer), layer 9, spring 2026, 10 cm pixels. It shows the bases, arms and colours of the six Waterloo cranes.
- [City of Kitchener 2026 aerial imagery](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), layer 48, spring 2026. The same for the Kitchener cranes, except `elevate` and `weber-1055`.
- [UrbanToronto on Waterloo rentals](https://urbantoronto.ca/news/2026/09/air-waterloo-rentals-rise-office-conversion-progresses.61728), 14 September 2026. Two cranes at Hickory Terraces, one at Allen Square, and the New Residence Building crane down in May 2026.
- [SkyRise Cities on Kitchener projects](https://toronto.skyrisecities.com/news/2026/09/air-kitchener-condo-and-rental-construction-advances.61725), 10 September 2026, and [UrbanToronto on three more](https://urbantoronto.ca/news/2026/09/air-three-more-kitchener-housing-developments-advance.61731), 15 September 2026. Cranes at 864 King Street West, Elevate, The Metz (three), 1055 Weber Street East and Stride. The first climb at 864 King added three mast sections.
- [University of Waterloo Daily Bulletin](https://uwaterloo.ca/daily-bulletin/2026-05-11), 11 May 2026. The Mathematics 4 crane comes down on 12 May from 07:00 to 17:00, with 13 May as the rain day.
- [CTV News on three people charged](https://www.ctvnews.ca/kitchener/article/three-charged-after-climbing-tower-crane-at-kitchener-construction-site/), 30 March 2026. Three people climbed a crane on an unnamed King Street East site and were charged. Eureka is my inference.
- [Liebherr 172 EC-B 8 data sheet](https://assets-cdn.liebherr.com/assets/api/4e9826cd-dfd2-49ac-b085-aa191ff202a2/Original), current product sheet. The hammerhead reference: 62.5 m reach, 8 t limit, slewing to 0.8 turns per minute, trolley to 100 m per minute, a 2.4×2.09×2.47 m cab, 2.5 t counterweight blocks and 3.9 m mast sections.
- [Liebherr 280 HC-L 12/24 data sheet](https://assets-cdn.liebherr.com/assets/api/22cdd3db-de88-499d-be5d-42a1bd994dd8/Original), current product sheet. The luffing reference: 30 to 60 m jibs, a 7.5 m tail, 5.8 m mast sections 2.45 m wide, 0.7 turns per minute and a parked jib angle of 72° for 45 m and 55 m jibs.
- [Draft Transport Canada Standard 621, second edition](https://www.flashtechnology.com/wp-content/uploads/2017/10/Canada-Draft-Standard-621-Obstruction-Marking-and-Lighting.pdf), 2015 draft. The official page, amended on 2 November 2021, refused automated reading, so check it before release. Section 5.11 and figure 5-7 show red lights at the jib tip, tail and mast head, never more than 45 m apart. A steady CL-810 light gives at least 32 candela. A CL-864 light flashes 20 to 40 times per minute.
- [GTA Wiki on cranes](https://gta.wiki/w/Crane), edited 6 July 2026, [Parachute Jumps](https://gta.wiki/w/Parachute_Jumps), edited 30 November 2026, and [Mile High Club](https://gta.wiki/w/Mile_High_Club). A GTA V player climbs a tower crane by ladder, which "takes close to five minutes of real time", and jumps from the top. One top beam vanishes when the player comes near. Port the climb and the drop, not the long wait or that bug.
- [Wind field](wind-field.md), [game clock](game-clock.md) and [breakable street props](breakable-street-props.md) give the wind, dates and damage scale.

No GTA V footage was watched or timed. Feel values without a source are marked chosen, and Milestone 4 must compare the climb with captured footage.

## Player experience

The player walks south of the residence buildings on a spring morning. Above the roofs a white crane swings a plywood bundle. The load follows the jib late, passes the right spot, comes back and settles, and a person on the roof guides it down. After five o'clock the hook goes up and the operator leaves. That night a cold front comes, and the whole top creaks around until its long arm points away from the wind. From a kilometre away red points mark the sites.

At night the player opens the gate at the foot of the mast with E. Ladders and steel landings lead up for about two minutes. At the top the platform moves slowly with the wind, and the player moves with it. One way leads to the counterweights. The other is a narrow grating that runs 75 m out over nothing, with a red light at the end. Stepping off is possible, and ends as such a fall should.

A bad version has a crane that never moves or spins at a constant speed like a toy. Its load hangs like a rod, its lattice vanishes at 200 m, its lights glow through buildings, and every crane faces the same way. Its jib drops the player through the floor when it turns.

## Behaviour and numbers

### Axes, names and time

Positions are metres east and south of the world origin. Yaw a points toward (sin a, cos a), so 0 is south. The jib yaw points from the mast to the jib tip. A pause freezes the crane and its load.

"Ring height" is the top of the mast above the footing. The turning part above it is the "upperworks", with its floor 0.30 m above the ring. The underside of a hammerhead jib is 2.60 m above the ring, read from the drawing in the 172 EC-B sheet.

### The two crane types

| Part | `hammerhead` | `luffer` |
|---|---|---|
| Mast width | 2.10 m, chosen from the aerial | 2.45 m, sheet |
| Mast section | 3.90 m, sheet | 5.80 m, sheet |
| Jib | Level, any length from 35 to 78 m by row | Tilting, 30 to 60 m by row, sheet |
| Jib section | Triangle, 1.70 m wide and 2.50 m tall | Rectangle, 1.60 m wide and 1.70 m tall, chosen from the drawing |
| Tail radius | 14.5 to 30 m by row | 7.5 m, sheet |
| Cab | 2.40×2.09×2.47 m, sheet, hung on the right side below the jib | The same cab beside the jib foot |
| Load limit | 8 t | 12 t |
| Slewing limit | 0.0838 rad/s, sheet | 0.0733 rad/s, sheet |
| Trolley or luffing | 1.67 m/s along the jib | 15° to 72° in 102 s, sheet |
| Highest hook point | 2.90 m under the jib | 3.0 m under the jib tip, chosen |

The sheet's hammerhead jib is 1.20 m wide and between 2.28 and 1.69 m tall. The larger size is chosen, because a body 1.74 m tall and 0.58 m wide would not fit. A head can still graze the sloping bars, so jib bars never collide with people.

### Mast height

The crane must clear its building. With building height B in metres above the footing and section height s, the number of sections is ceil((B + 12)/s) for a hammerhead and ceil((B + 6)/s) for a luffer. Both margins are chosen. The 12 m holds a load, its slings and a 3 m gap. A luffer's jib rises. An unknown building height gives 14 hammerhead sections, or 54.6 m, marked inferred. The smallest mast is 6 sections.

The New Residence Building is 39.44 m high in the campus data, so its crane needs ceil(51.44/3.9) = 14 sections and 54.6 m. The sheet allows 62.4 m of hook height without support. A higher ring gets ties to the building at least every 20 m, chosen.

### Counterweight

The number of 2.5 t concrete blocks is 7 × (jib/62.5)² × 14.5/tail, rounded, from 3 to 12. The sheet has 7 for a 62.5 m jib and a 14.5 m tail. For the residence crane 7 × 1.475 × 0.806 = 8.3 gives 8 blocks. Each block is 1.18×3.15×0.28 m, in a row in the tail. A luffer has 8 blocks stacked behind its winch.

### Aviation lights

- Every crane has a steady red light at the jib tip, the tail and the mast head. A jib longer than 45 m has more lights along it, evenly spaced, so that no gap is over 45 m. A 45.0 m jib has none and 45.1 m has one.
- Let H be the highest point of the parked crane above ground. Above 45 m the mast has one level of lights at H/2, and above 105 m three levels at H/4, H/2 and 3H/4. Each level has two lights on opposite corners.
- With H above 90 m the top light flashes. Above 105 m the H/2 level flashes too. All others stay steady. This follows figure 5-7. The text for ordinary towers says 45 m.
- A steady light is 32 candela and linear red (1, 0.05, 0.03). A flashing light peaks at 2,000 candela and flashes 30 times per minute. It is lit for 1.0 s of every 2.0 s with 0.15 s to rise and fall, which is chosen. The row's hash sets the phase.
- Lights switch on when the `twilight` value of `time-of-day-lighting` rises to 0.40 and off when it falls to 0.26. Those are sun heights of about −1.5° and 0°, which are chosen. The gap stops flicker.

A luffer counts its parked jib. For `hickory-a`, with 1.5 m from ring to pivot, H = 46.4 + 1.5 + 55 × sin 72° = 100.2 m, so its tip light flashes.

### Turning with the wind

After work the slewing brake is off. The angle between the jib and the `wind` vector, which points where the wind blows, is d. The turning speed is w. The wind speed v in m/s is the `speed` from `sample` 30 m out along the jib. It already holds gust and shelter and stops at 25. At each solver step of 1/120 s:

- The wind turns the crane with an acceleration of −k v² sin d. k is 4.3 × 10⁻⁵ per m² for a hammerhead and 6.0 × 10⁻⁵ for a luffer.
- Air and grease slow it by (0.02 + 0.004 v) w.
- Friction slows it by a constant 9 k. A stopped crane stays stopped while v² |sin d| is 9 or less, so 3 m/s cannot move it.
- Update w first, then the angle. If w would change sign in a step, set it to 0 for that step. Limit w to the slewing limit of the type.

For the reference crane, an 8 t jib, a 17.5 t counterweight at 13 m and a 6.7 t tail frame have about 13.8 million kg m² of inertia. With 0.6 m² of steel per metre of jib and the tail subtracted, the wind's leverage is about 989 m³, and k is 0.5 × 1.2 × 989 over the inertia. Friction and drag are chosen, so that the crane settles in one to three minutes.

A script that runs these steps gave these results for a hammerhead in steady wind from a start of 90°.

| Wind | Largest turning speed | Angle after 30 s | At rest after | Final angle |
|---|---|---|---|---|
| 2.9 m/s | 0 | 90° | 0 s | 90° |
| 5 m/s | 0.0138 rad/s | 77.69° | 159.5 s | 17.70° |
| 10 m/s | 0.0452 rad/s | 33.72° | 116.6 s | −4.58° |
| 25 m/s, the wind limit | 0.0838 rad/s | −12.51° | 70.0 s | 0.30° |

A parked crane can stay up to asin(9/v²) off the wind: 21.1° at 5 m/s, 5.2° at 10 m/s and 0.8° at 25 m/s.

A parked hammerhead has its hook at the highest point and its trolley 5 m from the mast. A parked luffer has its jib at the sheet's angle: 72° for 45, 55 and 60 m, 73° for 50 m, 71° for 40 m, 70° for 35 m and 65° for 30 m. Neither hangs a load.

### The working day

Work runs Monday to Friday from 07:00 to 17:00, the hours in the crane removal notice, with no work on the holidays in `game-clock`, where the Civic Holiday is not one. The operator reaches the cab by 06:50. The first lift starts at 07:10. Lunch is from 12:00 to 12:30. No lift starts after 16:45. Between 16:45 and 17:00 the hook goes up, the trolley comes in and the brake is released. The times inside the day are chosen.

Lifts start in slots of 6 minutes, with a delay of 0 to 60 s from the row's hash and the slot number. The morning has floor(290/6) = 48 slots and the afternoon floor(255/6) = 42, so a full day has 90 lifts. A late lift delays the next. The load and both end points come from the date, row and slot number.

Lifting stops when the wind with its gust reaches 14 m/s at the jib, when `visibilityM` is below 200, or during freezing rain or a `storm`. Only fog, at 150 m, is that thick. The operator lowers the load at the nearest free end point, raises the hook and frees the brake. Work starts again after 10 minutes below 12 m/s. These limits are chosen.

### One lift

1. Hook up for 40 s. A signaller stands by the load. The horn sounds twice, for 0.3 s each.
2. Hoist until the bottom of the load is 3 m above the highest thing on its path.
3. Turn and move the trolley together, with the same ramp and time. Use the shorter way inside the row's site shape.
4. Wait until the load swings less than 0.30 m, but never more than 20 s.
5. Lower the last 3 m at 0.5 m/s.
6. Unhook for 45 s, lift the empty hook 3 m, turn back and lower it.

The hoist speed is the smaller of a top speed and a power limit. For a hammerhead it is min(2.9, 3.9/m) m/s with the load m in tonnes. That gives the sheet's 0.49 m/s at 8 t. For a luffer it is min(4.35, 9/m), which gives the sheet's 0.75 m/s at 12 t. The empty hook block of 0.3 t moves at the cap. Hoist acceleration is 0.5 m/s², chosen.

Turning speeds up over a ramp time and slows down over the same time. The ramp is 10 s. One lift in five uses exactly one swing period of the rope, which cancels most of the swing. In a turn too short for full speed the peak is the angle divided by the ramp.

Loads are picked by hash. All values are chosen. Hickory Terraces is a precast job, so there 70 percent are precast panels and each other load has 5 percent.

| Load | Size | Mass | Share |
|---|---|---|---|
| Formwork panel | 5.0×2.5×0.3 m | 900 kg | 25% |
| Rebar bundle | 9.0×0.4×0.4 m | 1,500 kg | 20% |
| Concrete bucket | 1 m³ of concrete | 2,700 kg | 20% |
| Plywood bundle | 2.44×1.22×0.75 m | 1,100 kg | 15% |
| Pallet of block | 1.2×1.0×1.1 m | 1,600 kg | 10% |
| Waste bin | 2.4×1.5×1.2 m | 1,300 kg | 10% |
| Precast panel | 5.0×2.5×0.2 m | 6,000 kg | Hickory only |

A 2.7 t bucket must be placed within 40 m of a hammerhead mast, where the sheet allows 2.90 t. A 6 t panel must be placed within 45 m of a luffer with a 45 m jib, where the sheet allows 6.8 t, and within 40 m of the one with a 55 m jib.

### How a load swings

The load hangs as a pendulum below the trolley or jib tip, in both horizontal directions, stepped at 1/120 s. The offset x from the point below the trolley has the acceleration −(g/L) x − 2 z √(g/L) x′ − (trolley acceleration) + (wind force)/mass. g is 9.81 m/s², as in the solver. L is the distance from the trolley to the middle of the load. z is 0.01, and 0.06 while the operator catches the swing. The trolley acceleration includes the inward pull of a circular path. The wind force is 0.72 × the load's side area × wind speed². The offset never passes 0.35 L, and L is at least 2 m.

With L = 40 m, a radius of 50 m, a quarter turn and a 10 s ramp, the swing period is 12.69 s, the largest offset during the turn is 3.66 m and the load still swings 2.38 m afterwards. A ramp of one period cuts those to 2.65 m and 0.79 m. A 900 kg panel in an 8 m/s wind is pushed 0.72 × 12.5 × 64 = 576 N and hangs 2.61 m off centre.

The load turns slowly with the wind on tag lines, by at most 0.05 rad/s, and stays level. Four 4.0 m slings join it to the hook.

### Climbing

The gate is a mesh panel on one side of the bottom mast section. It is closed but never locked, which is chosen. Aim within 1.2 m and press E. The hand reaches it at 0.4 s and it is open at 1.2 s. Moving before 0.4 s cancels it, and after that it always finishes. A press out of reach or while it moves does nothing. It closes after 10 s when nobody is in the opening.

Inside a hammerhead mast each ladder is 11.7 m, which is three sections. It ends at a steel landing with an open 0.75 m hatch, and the next starts in the opposite corner. A 54.6 m ring needs four ladders of 11.7 m and one of 8.1 m. A luffer uses ladders of 11.6 m, or two sections. All are static, and the last one ends at a hatch in the turning platform.

At 0.5 m/s, the speed in the ladder-climbing plan, the climb takes 54.9/0.5 = 109.8 s plus four landings. Space lets go. Every landing stops the body, so no fall inside the mast is longer than 11.7 m. The ladder length is chosen for this. `landingDose` in `damage-model` gives 30 points from 9 m, 60 and the down state from 12 m, and 100 from 18 m, when the player lies unconscious for 4 s and stands up with 25.

On the platform:

- A stair of 13 steps, each 0.181 m high and 0.28 m deep, leads up 2.35 m to the deck at the level of the jib floor. In a node run of the present player controller this stair worked, while 0.25 m treads stopped the player on the first step.
- The cab door opens like the gate. It holds one person, and its controls need the operator's key.
- The jib grating is 0.60 m wide between two wire handrails 0.80 m apart. It runs to a 1.7 × 1.2 m end platform, whose end has a 1.0 m opening closed only by a drawn chain without collision. The tail has a grating 1.0 m wide with a rail on both sides, up to the counterweights.
- Handrails look 1.05 m high, but an invisible panel of 1.50 m holds people. In that node run no jump cleared a thin 1.05 m rail, and nearly all left the player hanging on it in the air. The way off is the opening at the tip.

The present controller carries a player on a driven body. In a node run on a floor turning at 0.0452 rad/s, a walker steered along the jib kept the exact height for 72 m and then stood without drift. The view does not turn with the floor, so an unsteered walker ended against the rail. Milestone 4 adds the floor's turn to `chase.yaw`, as `src/transit.ts` does. The tip of the longest jib moves at 0.0838 × 75.9 = 6.4 m/s at most. Someone who jumps keeps the speed of the floor they left.

When a person is above 3 m on the crane during work, the operator holds the load still within 10 s and shouts, which is a recording with a caption. Lifts wait until the crane is clear for 60 s.

A luffer can be climbed to its platform, cab and winch deck, but not up its steep jib.

### Hits, dropped loads and collapse

The damage unit is the shared one: floor(speed × √(mass/60)), 0 below 0.75 m/s, with a limit of 200. Structural steel divides it by 4.

- **A swinging load.** It uses the speed toward the body. At 1,500 kg a hit at 0.7 m/s does 0, 1 m/s does 5 and 3 m/s does 15. At 1.5 m/s or more, which is chosen, it also knocks a person down. The load loses the same momentum. Against a wall it swings back with 0.2 of its speed. A car takes the shared damage.
- **A dropped load.** The hoist rope has 100 condition points. At zero, or when another item reports a failed lift, the rope parts at the hook and the load becomes a free body with its present speed. A 1,500 kg load that falls 44.88 m lands after 3.03 s at 29.7 m/s and does 148 points. The jib tip jumps up 0.15 m and shakes for 2.5 s. Lifting stops for the day.
- **The mast.** Each section has four legs with 100 points each. A 1,500 kg car at 20 m/s does 100 points, so one leg loses 25. Physics impacts bill a bound part without crane code. The most a vehicle can do is 200, which takes 50. One leg at zero bends but holds, and work stops until it is repaired.
- **Collapse.** When two neighbouring legs of one section are at zero, everything above falls toward the broken side. It leans to 2° over 1.2 s and then falls as one body on a hinge. With 25 t of mast and 42 t on top, the angular pull is 1.083 × (9.81/height) × sin(angle). A 54.6 m crane reaches 35° after a further 8.1 s and the ground after 10.3 s, at 34 m/s at the ring. A standing player slides off at 35°. A jib that points toward the fall lands at about 37°. At the first contact the crane separates at its bolted joints into at most 12 bodies: five mast parts, the platform with the cab, four jib parts, the tail and one group of counterweights.

A building owns its own damage. If it cannot break, the pieces stop against it.

### Sound

- The hoist motor carries 250 m, and its pitch follows the speed.
- The slewing motor, brake release and clunk at each stop carry 180 m.
- Two horn notes before each lift carry 350 m.
- Steel creaks every 20 to 60 s, by hash, while the wind turns the crane faster than 0.005 rad/s. It carries 90 m.
- Wind in the lattice is heard only on the crane, above 6 m/s.
- A rope snap, a groaning mast and an impact carry 500 m, since `audio-system` refuses more than 512 m.

The ranges are chosen. Use real recordings that start and stop with their cause.

## States and edge cases

- **Date.** A row exists from its first date to its last. The New Residence Building crane is present until 31 May 2026 and Mathematics 4 until 12 May at 17:00. The live clock follows the real date, so both are gone in normal play and appear only in tests. When a date ends, the crane goes only while it is out of view, no person is on it and the player is at least 60 m from its foot. A clock skip counts as unseen.
- **Loading.** The mast, upperworks, collision, lights and climbing records of one crane appear together. If any part fails, nothing of that crane is placed and only that part is tried again. A late result for a crane that has left is released. Load after `setup` returns and catch the failure, because an error from `setup` stops every feature and the map.
- **First angle.** A parked crane arrives pointing with the wind. Under 3 m/s it uses its saved yaw, or else the aerial yaw. A working crane is placed at the exact point of its present lift.
- **Clock skip.** After a wait, sleep or travel, count finished lifts from the slots and take the present state from the clock without playing the missed movement. Travel must not start from a ladder, but `climbing` does not block it today. From a platform or jib it is allowed. A cancelled travel runs `update(0,true)` in `src/main.ts`, which puts the player on the ground below. Milestone 4 must refuse the first and return the second to the deck.
- **Slow frames.** Movement uses at most 0.1 s in one frame. A longer gap is a clock skip.
- **Player in the way.** A powered crane never crushes a person between the jib and a building. It stops, as doors do, and then tries again.
- **Two cranes.** The three Metz cranes stand 46.0, 49.4 and 94.5 m apart and their jibs cross. Give neighbours ring heights at least three hammerhead sections apart. Then 11.7 − 2.9 − 2.5 = 6.3 m stays clear between hook and lower jib when both are parked. During work a crane may not enter an arc while a lower jib is under its rope. The earlier slot goes first, and the other waits at most one slot.
- **Two cranes at Hickory Terraces.** They stand 50.4 m apart. Parked, their jibs reach 17.0 and 13.9 m from the pivots, so 19.5 m stays free at every angle.
- **Blocked end point.** Choose the next one in the row, or skip the slot. The site shape keeps every load above private ground.
- **Person below.** A lift never lowers onto a person or vehicle. It waits 3 m up and after 60 s returns the load.
- **Walls and glass.** Trolleys, loads and jibs stop at walls. Solid things hide the aviation lights behind them.
- **Lattice.** Thrown objects and bullets hit only the legs, chords and decks. Each mast side has one invisible panel for people only. The camera tests only the map's walls, never physics bodies, so Milestone 4 must stop it at decks and the cab.
- **Saving.** Save for each touched crane its yaw, speed, rope points, fallen pieces, stopped-work date and stage. `damage-model` already saves leg points. Physics does not save these pieces, so register them again as sleeping bodies on load. The clock gives the daily lifts. Retry a failed write at the next checkpoint.
- **After a collapse.** The pieces stay through reload and travel. The site closes. After three game days the construction owner may clear them. Until it exists, they go then once the player is over 200 m away and none is in view.
- **Repeated reports.** Each hit, failed lift and stage change has an ID, and a repeat changes nothing.
- **Snow and rain.** The grating holds no snow. Snow of 0.02 m or more lies on counterweights, cab roof and plates through the surface weather layer.
- **No finished host.** The Mathematics 4 crane stood inside the building's plan, where the game has whole floors and a closed roof. Keep that row unresolved until `mathematics-4` or `campus-construction-sites` gives it a 3.0 m opening.

## Interfaces

Code goes in `src/things/tower-cranes/`, Blender sources and checks in `tools/things/tower-cranes/` and exports in `public/assets/things/tower-cranes/`. `requires` may list only features with a code folder, because one missing entry stops every feature.

### What this item provides

The service `tower-cranes` has these calls. Every result is a copy. An unknown crane, load or stage is refused with a reason. Observers run after the solver step, each guarded, so a failing one stops nothing.

- `read(id)` gives the type, place, dates, stage, ring height, jib yaw, hook point, load, lights, condition and whether people are on it. `query(bounds,time)` lists cranes in an area. `observe(fn)` reports ready, removed, liftStarted, liftPlaced, stopped, resumed, loadDropped, legFailed, collapsed, stageChanged and occupied, each after the change.
- `reserveLift(id,owner,load,from,to)` gives a receipt or a refusal, and `cancelLift(receipt)` ends it. A reserved lift takes the next free slot. `failLift(receipt,cause)` drops that load. They serve `job-construction-labourer`.
- `hazard(id)` gives the present circle under a hanging load. Its radius is half the load's longest side plus the largest swing plus 2 m. Workers keep out.
- `setStage(id,stage,receipt)` is for `building-development` and `campus-construction-sites`. The stages are footing, erecting, standing, climbing, dismantling and gone. Erecting and dismantling show four fixed forms: mast, platform and cab, tail, and jib with counterweights. Climbing adds exactly three sections at a time, as at 864 King Street West. A change shows only while unseen, and is refused while a person or load is on the crane. The caller supplies dates and building height.
- `ladders(id)` gives each ladder's foot, top, facing, width and landing, for `traversal-markup` and `ladder-climbing`. `jumpPoints(id)` gives the jib tip and tail platforms for later jump and parachute items.
- `claimOperator(id,worker)` and `claimSignaller(id,worker)` let `trades-and-construction-crews` seat its own people.

### What this item uses

- **Dates and time.** `game-clock` with `now`, `at`, `active` and `between`. Register one schedule named `tower-cranes/work`. Use `participate` for skipped slots and stage deadlines.
- **Wind.** `wind-field` with `sample(point)`. A free crane samples once per second and holds the value. A hanging load samples every 0.25 s.
- **Placement.** `placement-data` with a new family for `tower-cranes`, entered through `node tools/things/placement-data/cli.mjs`. Rows have fixed fields, so dates, jib, tail, sections, colour, site shape, pick points and drop points go into `attributes`. A news photo is a `street-photo` source. Rows beyond the map need `absolute` support, where the ground has no height.
- **Ground and player.** `world-streaming` does not publish rows. Read them with `query` and register one stream provider for near models and collision. Only tiles within about 550 m of the player load, so far drawing must not depend on them. `jump-and-landing` owns falls and `interaction-arbitration` the E press.
- **Physics.** Use `registerBody`, since `replaceWorld` only hides a face of the map. Collision groups belong to a whole body, so each crane needs a static mast, static mast panels for people, driven decks with panels, driven lattice and a driven load. `position` is the centre of mass, so carry that point around the mast axis. Call `drive` in `beforeStep` at 1/120 s. Register driven bodies only while a person, vehicle or loose object is within 30 m and every tile in their reach is ready, because the solver suspends a body over a missing tile and its rider loses the floor.
- **Contacts.** Driven bodies pass through buildings and ground, so jib, trolley, load and falling crane each `sweep` first. The player controller shortens a driven body before it touches the player, so the load's owner must sweep against people, report the damage and call `knockDown` with `force`. An unforced fall needs 3.2 m/s. Free a load with `release`, and bend legs with `replaceParts` and a higher revision.
- **Damage.** `damage-model` with one `steel` part per leg, bound to the mast body through `registerPart`. Do not bill again what physics has billed. Other damage goes through `bindOwner`, `next` and `applyBatch` with the present revision of each part, read again after every batch. An unknown profile silently becomes masonry. `breakable-street-props` names this item as the owner of structural failure. Neither it nor `breakage-and-debris` has code. If that exists by then, use its `registerProp`, `commitImpact` and `repairProp`. If not, build only this family behind the same names and move the records later.
- **Ladders.** `ladder-climbing` and `traversal-markup` have no spec and no code today. If the ladder mover is still missing when Milestone 4 starts, build the smallest version in this folder behind that item's name: walk in or press E to hold on, W and S at 0.5 m/s, step off at the top and Space to let go. `player-activity-state` has a `climbing` state, but its `walker` owner overwrites it every frame, and it blocks W, S and Space. Milestone 4 must extend that sampler, pass those keys to the ladder and set `launchY` on letting go, so that the drop counts from there.
- **People.** Until the crew item exists, show one seated figure in the cab from 06:50 to 17:00 and one signaller at each end of a lift, made with the normal person model. They are not residents and cannot be spoken to. Swap them only out of view or beyond 60 m.
- **Trespass.** Report a person above the gate with `prepare` and `commit` of `perception`. Nothing uses that today. `trespass-and-bans`, private security and `police-response` have no code, and gossip carries only the station shove story. Residents see at most 40 m, and about 4 m in the dark, so only the gate and lowest ladder have witnesses.

When rules meet, date and stage come first, then damage, a person on the crane, weather, the working day, and last the free turn.

### Existing code

Nothing draws a tower crane today. `src/`, `tools/` and `tests/` name cranes only in an arcade cabinet and shop art, so no caller changes. Leave the Mathematics 4 site in `src/construction.ts` and the blocks in `src/city-skyline.ts` alone. The save starts at version 1.

`night-light-rendering` treats any mesh face with the `LIGHT` code as a lamp. Draw the red lenses as instanced meshes with their own emissive value, which it skips.

## Coverage

### Rows found

Ring heights follow the height rule. Buildings known only by storeys use 3.2 m each, which fits 140.5 m for 44 storeys and 80.7 m for 25.

| Row | Mast east, south | Type | Jib and tail | Ring height | Evidence |
|---|---|---|---|---|---|
| `nrb`, New Residence | 368.8, 11.0 | Hammerhead, white with a red root | 75.9, 18.0 m | 54.6 m | Aerial, ended May 2026 |
| `m4`, Mathematics 4 | −119.5, −315 | Hammerhead, pale | 63.1, 21.9 m | 35.1 m | Aerial, ended 12 May 2026, unresolved host |
| `university-20` | 1456.5, −775.5 | Hammerhead, white | 58.3, 19.1 m | 93.6 m | Aerial only |
| `allen` | 1854.2, 1011.6 | Hammerhead, pale | 51.3, 22.7 m | 54.6 m | Both |
| `hickory-a` | −78.8, −1961.9 | Luffer, yellow | 55, 7.5 m | 46.4 m | Both |
| `hickory-b` | −98.8, −1915.6 | Luffer, yellow | 45, 7.5 m | 58.0 m | Both |
| `king-864` | 2552, 1400 | Hammerhead, white | 65.0, 22.3 m | 50.7 m | Both |
| `weber-east` | 4919.7, 2419.3 | Hammerhead, yellow | 54.4, 26.6 m | 54.6 m* | Aerial only, no address |
| `benton` | 4104, 2811.7 | Hammerhead, white | 35.3, 30.0 m, must be measured again | 54.6 m* | Aerial only |
| `eureka`, 1001 King East | 5578, 3083 | Hammerhead, white | 65.7, 26.9 m | 117.0 m | Aerial only |
| `metz-1` | 4825, 3392 | Hammerhead, blue and yellow mast | 50, 20 m* | 54.6 m* | Both |
| `metz-2` | 4856, 3426 | The same | 50, 20 m* | 66.3 m* | Both |
| `metz-3` | 4898, 3452 | The same | 50, 20 m* | 78.0 m* | Both |
| `stride`, Weber and Franklin | 7662, 3999 | Hammerhead | 53.1, 22.8 m | 50.7 m | Both |
| `elevate`, Weber and Fergus | near 8016, 4138 | Hammerhead* | 50, 20 m* | 54.6 m* | Article only |
| `weber-1055`, Weber and Dellroy | near 7311, 3840 | Hammerhead* | 50, 20 m* | 70.2 m | Article only |

A star means inferred. "Both" means the spring aerial and a September 2026 article. Of 16 rows two ended in May 2026, so 14 are open: 4 in Waterloo and 10 in Kitchener. An article confirms ten, and four have the aerial only. Two are luffers. Hickory's jibs are the next sheet sizes above the 50 and 42 m seen. `hickory-b` gets two more sections than the rule asks, so its jib passes over its neighbour's.

The building heights are 21.935 m for Mathematics 4 from the campus data, 80.7 m for 20 University, 40.9 m for Allen, 38.4 m for Hickory, 35.1 m for 864 King at 11 storeys, 102.4 m for Eureka, 35.2 m for Stride and 57.6 m for 1055 Weber.

The spring aerials show no tower crane at Albert and Hickory streets, 70 King Street North or 446 Albert Street. Do not invent one without evidence.

### What shows in the present world

A script compared every base with the current ground of 141 tiles, each 256 m wide. Only `nrb` and `m4` stand on it, and both have ended. `university-20` is 7.5 m beyond the edge, `allen` 62 m, `hickory-b` 380 m, `hickory-a` 426 m and `king-864` 848 m. The other Kitchener rows are more than 2.9 km away. On a 10 m grid the nearest place where a player can stand is 388 m from `university-20`, 618 m from `allen`, 656 m from `hickory-b`, 702 m from `hickory-a` and 1,413 m from `king-864`. So in normal play only the Hickory cranes show, and no crane can be climbed until the map grows. Until then Milestones 4 and 5 work only in tests.

The skyline must not wait for the ground. A row without ground is drawn complete, moving and lit but without collision, on two conditions. Its base must be at least 300 m from the nearest ground tile in the built map, loaded or not, and the camera must be less than 30 m above its base. Between 25 and 30 m of camera height it fades out. Both numbers are chosen. `king-864` meets the rule too, but every walkable place is beyond its 1,170 m drawing limit. The rule ends for a row when the map gains its tile. Read its ground height from the federal 1 m terrain model minus 330 m, the zero in `tools/map.mjs`.

### Finishing rule

Check every construction area in both cities in the newest aerials, permits and news of the last three months. Each crane ends as active, ended with a source, given to another item, or unresolved with a reason. Measure each base, both jib ends and the colour. Mark other values as inferred.

## Art direction

A hammerhead must read as a thin T with a short heavy arm. A luffer must read as a thin mast with one steep arm. Both must be clear in black at 600 m. Build an original kit in Blender from a script.

- **Lattice.** Mast legs are 0.18 m square, bracing 0.09 m, jib chords 0.14 m and jib bracing 0.07 m. The bays zigzag as in the sheet drawings.
- **Paint.** White is #dedfda, yellow #e0b02a, blue #2f5f96 and red #b33a2c, at roughness 0.45. Paint is chipped at edges, rust runs 0.1 to 0.4 m down from bolts and dark grease rings the slewing gear.
- **Other materials.** Counterweights are raw concrete #9d9a92 with a stencilled mass. Grating is galvanized steel. The cab has glass, one seat, two joysticks and a screen. Ropes are 20 mm dark steel.
- **Text.** Only the load table, "NO CLIMBING", block masses and the site name, without a maker's name.
- **Wear.** By hash of the row, 20 percent are clean, 65 percent used and 15 percent worn.

Compare with the cited sources, and the [art reference set](art-reference-set.md) once it has code.

### Detail with distance

| Level | Used to about | Triangles for one crane | How the lattice is made |
|---|---|---|---|
| Near | 120 m | 25,000 | Every bar, ladder, bolt group and handrail |
| Middle | 400 m | 6,000 | Every bar as a four-sided strip |
| Far | 1,170 m | 600 | Flat panels with the lattice in a blended picture |

At 720 lines and a 56° view one metre covers 677/distance pixels. At 1,170 m the mast is 1.2 pixels wide and a bar 0.06, so separate bars would flicker. The far panels keep the bars' average cover at every texture size, and blend. The camera's far limit is 1,250 m, above 1,170 + 75.9. Fade the crane between 1,120 and 1,170 m. Use ordinary three.js materials, because `sky-and-atmosphere` adds its haze to every material except raw shaders.

The red lenses are drawn at every level, never smaller than 2.5 pixels, and dimmer to match. Cranes within 120 m also register their mast and mast-head lights with `night-light-rendering`, with a range of 6 m, to light the steel beside each lens. Those never move. Jib and tail lights only glow, because each change to a registered light rebuilds the index of all fixed lamps.

The level-of-detail service gives a whole `batch` full detail when its members disagree, so each crane needs its own batch name.

### Budgets

One set of colour, normal and combined roughness, occlusion and metalness images serves both types. A fourth image holds the lattice cover. All are 1024 × 1024 KTX2 in BC7 or ASTC 4×4. With smaller copies four are 5,592,512 bytes.

The worst place is The Metz with three near cranes: 3 × 25,000 + 13 × 600 = 82,800 triangles. A phone draws at most one near and two middle cranes: 25,000 + 2 × 6,000 + 13 × 600 = 44,800.

On desktop the near parts need at most 17 draw calls, the middle parts 8, the far parts 3 and the lenses 1, which is 29. On a phone 9 near, 4 middle, 2 far and 1 make 16. Shadow calls count too.

The limits are 32 calls, 100,000 triangles, 32 MiB and 1 ms on desktop, and 16 calls, 50,000 triangles, 16 MiB and 2 ms on a phone, with times at the 95th percentile. These are the budget tool's starting limits. The counts are plans, not measurements. Measure the solver with a 76 m driven body before fixing its number of parts.

## Milestones

```json
[
  {"title":"Hammerhead and luffing cranes stand with red lights","goal":"Both crane types have full art, detail levels, collision and aviation lights, the dated New Residence Building crane stands on campus, and the two Hickory Terraces cranes show on the northern skyline."},
  {"title":"Parked cranes turn with the wind","goal":"After work every crane releases its brake and turns by the wind field with weight, friction and creaks, and clock skips place it correctly."},
  {"title":"Cranes lift swinging loads through the working day","goal":"Operators lift chosen loads from 07:00 to 17:00 on workdays, loads swing as pendulums, and wind, holidays and people stop the work."},
  {"title":"The player climbs the mast, cab and jib","goal":"The gate, ladders, landings, turning platform, cab, counterweight walk and jib walk all work and carry the player while the crane moves."},
  {"title":"Loads drop and cranes fail","goal":"Swinging and falling loads hurt people and things, damaged masts collapse into lasting pieces, and every result survives a reload."},
  {"title":"Every crane in both cities and shared site stages","goal":"All 16 surveyed rows and a fresh survey are resolved, and developments and jobs can use every crane."}
]
```

## Acceptance checks

### Setup for every check

No check here has been run in the game. Node scripts on the current code and data gave the heights, clear places, sight lines past walls but not trees, camera angles, turning, swings and arithmetic. Pictures, sounds, frame costs and solver results need the running game.

Milestone 1 delivers `node tools/things/tower-cranes/check.mjs CASE OUTPUT` with `registerCapture('tower-cranes',adapter)`. Neither exists today. It uses the isolated session in `tools/things/performance-budget/session.mjs`, which stops on a reload, so check 15 needs its own page runner. Use Chrome with Metal on Ralph, 1280 × 720 at scale 1, seed 17, muted sound, language en-CA and time zone America/Toronto. Each trial starts with empty storage. Before a capture wait for `body.ready`, settled travel, `environment-state/published`, `level-of-detail/settled`, `walk.materialQA.settled()`, `__take.drain()` and `tower-cranes/ready`. Only wait for the detail gate, because its fixture accepts no seed but 37.

The case field `when` sets the date, which is Tuesday 14 April 2026 at UTC−04:00 unless stated, when the residence crane is present. Day is 10:00 and night is 23:00. The weather is clear and dry. Wind is set through the `wind-field` fixture as `base` with a `pulse` of amplitude 0, which makes it steady. The harness holds the clock still, so the adapter moves the held time, as the `wind-field` adapter does, and skips use the clock's `elapse` or `waitUntil`. A pose has no height, so the adapter puts a player on a crane afterwards with `teleport(x,y,z,yaw)`. It can set the jib yaw, a lift, a load, damage, a stage, the detail level, a failed load and a stand. A stand is a private copy of a crane at (399.8, 45), ground −0.572, in the open lot south of the residence, and nothing on it is saved.

The mast N is at (368.8, 11.0) with ground −0.020 and a footing top at 0.030. The ring is at 54.630, the platform at 54.930, the jib underside at 57.230 and the decks at 57.280. The poses are:

- **A**, the normal view. The player is at (350, 45), ground −0.555, with the standing camera at yaw −0.5051 and pitch −0.36. The camera cannot look up past −0.38, and here foot and mast head both fit.
- **Wide A** is a fixed camera at (300, 0.5, 110), aimed at (368.8, 34, 11), with a 56° vertical view.
- **Skyline** is the player at (0, 450), ground 4.720, with the standing camera at yaw −0.6987 and pitch 0.05. It is 573.4 m from N.
- **Foot** is the player at (368.8, 13.0), ground −0.124, facing north, 0.95 m from the gate.

1. Milestone 1, normal, wide and skyline views. Set the jib yaw to 2.9894. Capture A, Wide A and Skyline by day and at night. By day expect a white crane with 14 sections, a red jib root, 8 blocks and a cab, and from Foot no gap over 5 mm below the mast. The mast must be 2.5 ± 1 pixels wide in Skyline, since a 55° view and 578 m give 691.6 ÷ 578 × 2.1 = 2.51. At night expect six lights in Skyline: the jib tip, one 37.95 m along the jib, the mast head, the tail and two at half height. None flashes, because 59.7 m is below 90 m. In A the residence must hide the jib tip and the light 37.95 m along, and in Wide A the tip. The tail is above the frame of A. With only the mast-head lens lit and no barriers, `at` must read 32 × (1 − (2/6)⁴) ÷ 2² = 7.901 lux within 0.001 at 2.0 m.

2. Milestone 1, edge case for the light rules. On the stand show hammerheads with jibs of 45.0 and 45.1 m and parked heights of 45.0, 45.1, 90.0, 90.1, 105.0 and 105.1 m, one per second. Expect 0 and 1 extra jib lights, and 0, 1, 1, 1, 1 and 3 mast levels. The top light flashes only at 90.1 m and above, and the middle level only at 105.1 m. Over 60 s a flashing light must complete 30 cycles. Then show `hickory-a` and expect a top at 100.2 m with a flashing tip. Raise twilight slowly from 0 to 1 and back and expect one switch on at 0.40 and one off at 0.26.

3. Milestone 1, edge case for dates and loading. Set 31 May 2026 at 23:00 and expect the residence crane. Look away, set 1 June at 10:00 and expect no mast, collision or light. On 14 April cancel a held model load, retry, then deliver the old result. Expect one crane and one set of lights. Make the adapter's loader throw and expect every other feature to keep running. A failing request would stop the session. `m4` must report an unresolved host and draw nothing.

4. Milestone 1, detail and performance. From Wide A, from Skyline and from a fixed camera at (368.8, 300, 211) aimed at N at 30 m, capture forced full detail and chosen detail with 4 × 4 samples per pixel. Inside the crane's outline grown by 2 pixels, at least 99 percent of pixels must differ by 16 of 255 or less in every channel, and none by more than 48. Move a camera away from N from 100 m to 1,180 m at 20 m/s and expect no jump, flicker or missing part, and a smooth fade between 1,120 and 1,170 m. Then place the Metz group on the stand, at offsets (45.9, 3.7) and (94.3, −5.9) from N. That is the real group turned by −43°, clear of parked cars. Add 13 far cranes. Over 1,800 frames expect to stay inside the desktop limits under Budgets, and with the phone profile inside the phone limits.

5. Milestone 2, normal and wide view. At 23:00 set a wind of 10 m/s toward the south and the jib yaw to 1.5708, which is 90° off. Release the brake at 0 s and record A and Wide A for 125 s. Expect the jib 33.72° off after 30 s, −7.95° after 60 s, and at rest at −4.58° after 116.6 s, each within 0.2° and 0.5 s. The largest turning speed must be 0.0452 ± 0.0005 rad/s. The hook stays up and no load hangs. It starts slowly and stops without a jerk.

6. Milestone 2, edge case. Repeat with 2.9 m/s and expect no movement for 60 s, since 8.41 is less than 9. Repeat with 25 m/s and expect a limit of 0.0838 rad/s and a stop near 70.0 s at 0.30°. Pause for 5 s at 20 s and expect the same final numbers with 5 s added. Skip the clock by 6 hours, to 05:00 before the operator comes, with a new wind toward the east and expect a yaw of 1.5708 at once, with no turning shown. Put a luffer on the stand at 10 m/s and expect rest at −3.02° after 94.8 s, with its 55 m jib at 72°.

7. Milestone 3, normal and wide view. On a day with no wind, order a rebar bundle of 1,500 kg from the pick point (350, 26) to the roof point (355, −22). The adapter starts the lift at 0 s. The roof is at 41.38 m, so the load rises from −0.50 to 44.38 m. At 2.6 m/s the hoist takes 44.88 ÷ 2.6 + 5.2 = 22.5 s and ends at 62.5 s. The turn is 1.848 rad and takes 1.010 ÷ 0.0838 + 20 = 32.1 s, to 94.5 s. The rope to the load is 12.6 m, so the load swings with a period of 7.12 s, by at most 0.76 m during the turn and 0.71 m after it, while the trolley moves from 24.05 to 35.77 m. It settles in 16.3 s and touches the roof at 0.5 m/s near 118 s. Allow 1 s on each time and 0.05 m on each swing. A must show the load behind the jib, and Wide A the path with no contact. From there the roof edge hides everything below 42.8 m at the end point, so add a fixed camera on the roof for the landing.

8. Milestone 3, swing check. On the stand hang a load at L = 40 m and a radius of 50 m, and turn it by 1.5708 rad with a 10 s ramp. Expect a period of 12.69 s, a largest offset of 3.66 m during the turn and 2.38 m in the next period, each within 0.05 m. Repeat with a 12.69 s ramp and expect 2.65 and 0.79 m. With the crane still, set 8 m/s of wind on a 900 kg panel and expect a middle offset of 2.61 ± 0.05 m. No rope bends, no load tilts and nothing stops suddenly.

9. Milestone 3, edge case. Skip from 06:55 to 17:05 on Tuesday and expect exactly 90 finished lifts and a parked crane. Do the same on Monday 18 May 2026, Victoria Day, and expect 0. During a lift raise the wind to 14 m/s and expect the load on the ground at a listed point, the hook up, the brake free and no new lift until 10 minutes after the wind is below 12 m/s. With a person under the end point expect the load to wait 3 m above for 60 s and go back. At 16:46 expect no new lift. At 12:10 expect no movement.

10. Milestone 4, normal view and timeline. At 23:00 with 5 m/s of wind toward the south and the jib at rest, start at Foot. Press E at 0 s. The hand touches at 0.4 s and the gate is open at 1.2 s. Hold W from 1.5 s. Expect four ladders of 11.7 m and one of 8.1 m, and 109.8 s of climbing plus the time on four landings. End on the platform at 54.930 m within 0.01 m. No side lets the player through, and the camera must not jump. Then climb the stair to 57.280 m, enter the cab and leave it. A reviewer compares the climb with captured GTA V footage and records both.

11. Milestone 4, wide view and riding. Set the jib yaw to 0 and a wind of 10 m/s toward the west, so the crane turns for about two minutes. Walk from the deck to the jib tip while Wide A records and the view turns with the floor. At 1.93 m/s the 73 m take 37.8 s. The feet must stay within 0.02 m of the grating. Then stand for 20 s and expect under 0.01 m of drift on the jib. Then set the jib yaw to 0.7357, stand at the tip above (419.7, 67.3), ground −0.933, and walk through the opening. The fall of 58.2 m takes √(2 × 58.2 ÷ 15.8) = 2.71 s, does 100 points and leaves the player unconscious for 4 s. A jump at a handrail must never leave the player hanging in the air.

12. Milestone 4, edge case. Press E and move at 0.2 s, and expect a closed gate. Press E from 1.5 m and expect nothing. Climb to the second landing, go on to just below the third and press Space. Expect a stop on the second landing after less than 11.7 m, with 30 points of injury and never the down state. During a lift at 10:00 climb to 3.5 m and expect the operator to hold the load still within 10 s and to start again 60 s after the player has left. Expect travel to be refused on a ladder and to work from the jib, and a cancelled one to leave the player on the deck.

13. Milestone 5, dropped load, normal and wide view. During the lift of check 7 at 62.5 s, call `failLift` twice with the same ID. Record A and Wide A. Expect one rope snap, one load and a landing at the pick point after 3.03 ± 0.05 s at 29.7 m/s. A test block there, registered as a `steel` part, must take 148 ÷ 4 = 37 points. The jib tip rises 0.15 m and is still within 2.5 s. No lift follows that day. Then let a 1,500 kg load meet a standing person at 1.0 and 3.0 m/s and expect 5 and 15 points, with a fall only at the higher speed.

14. Milestone 5, collapse, wide view. Set the jib yaw to 1.5708, so that no arm points at the fall. At 0 s set the two south legs of the lowest section to zero. Expect a lean to 2° at 1.2 s, an angle of 35° at 9.3 s and the first ground contact at 11.5 s, each within 0.3 s, toward the south lot. Expect at most 12 pieces, none inside a building or below the ground, and no light left on. A player on the platform must slide off at 35° and take the injury of that fall. Then restore the crane, drive a 1,500 kg car into one leg at 20 m/s and expect 25 points lost once and no lean.

15. Milestone 5, edge case for saving. After check 14 save, reload and travel away and back. Expect the same pieces within 0.01 m, a closed site and no repeated sound. Send the same damage ID again and expect no change. After 71 hours expect the pieces still there. After 73 hours, from 250 m away without a view, expect a clear site. Refuse one save write and expect the next checkpoint to save the pieces.

16. Milestone 6, coverage, normal and wide view. A script lists all rows and expects the 16 IDs in the Coverage table plus the new ones from the fresh survey, each with a final state, both dates and at least one source. 14 of the table's rows are open, 12 hammerheads and 2 luffers, unless a dated source changed one. No open row has ground in the present map. For every one that has it by then, capture a player view from the nearest public sidewalk and a fixed view from 150 m away and 60 m up. Compare with the cited photo. No load path may cross a public sidewalk.

17. Milestone 1, skyline before the ground. In the present 141 tiles set 17 December 2026 at 13:00 and 23:00. Expect `hickory-a` and `hickory-b` as distant cranes, `king-864` faded out, and nothing for `allen` and `university-20`. Capture the player view from (−100, −1260), ground 14.5, which is clear and 656 m from `hickory-b`. No foot may show above a gap. Raise a fixed camera there from 2 m to 35 m above the crane's base and expect a fade between 25 and 30 m. Let the adapter add a test tile under `hickory-b` and expect one crane with collision and no double.

18. Milestone 6, edge case for stages. Call `setStage` through footing, erecting, standing, climbing, dismantling and gone on the stand. Expect the four build forms, a ring 11.7 m higher after climbing, and changes only while unseen. Ask for dismantling with a player on the jib and expect a refusal. Repeat a receipt and expect no change. Reserve two lifts for one slot and expect the second in the next slot. Remove this feature and expect the map to work as before.

19. Milestone 6, performance in the finished cities. Measure at The Metz with all three cranes working and from a fast travel lift at 225 m above downtown Kitchener. Above about 231 m `src/aerial.ts` draws a painted scene without cranes. Over 1,800 frames each, expect to stay inside the desktop and phone limits of check 4. Over a whole game day no rope or jib may cross.

## Out of scope

- Site fences, hoarding and covered walks belong to `construction-barriers-and-hoarding`. Trailers, material stacks and light towers belong to `construction-site-equipment`, scaffolds to `scaffolding`, and mobile cranes and pump trucks to `construction-equipment`.
- The buildings and their dates belong to `building-development`, `campus-construction-sites`, `mathematics-4` and `new-residence-building`.
- Workers' lives and talk belong to `trades-and-construction-crews`, and paid work to `job-construction-labourer`.
- Ladder movement belongs to `ladder-climbing`, and other holds to `traversal-markup`.
- Building damage belongs to the building items, blasts to `explosions-and-blasts`, aircraft to `flyable-light-aircraft` and scrap yard cranes to `heavy-industrial-yards`. No item lets the player drive a tower crane yet.
