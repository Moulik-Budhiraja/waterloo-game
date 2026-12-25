# Being hit by a vehicle

## Summary

When this item is finished, a moving vehicle that reaches the player always does something physical and readable. A creeping car carries the player along for a moment and slides them off its nose, still on their feet. A car at city speed rolls the player over the hood and into the windscreen. Buses, box trucks and pickups knock the player ahead or underneath and do more harm at the same speed. The route 13 coach, a moving wall today, can knock the player down as it pulls out. One strike gives one injury that grows with speed and mass, the driver brakes and then stays or drives off, and a jump timed onto a slow car becomes a roll across its hood that ends on the feet with no injury.

## References

No footage was timed for this spec. Every frame count is credited to the spec that made it. The solver figures come from a detached Node run of this project's physics code without the player controller, described under "How the front shapes behave". Statements about the present game were traced in the code on 24 December 2026, not seen in a running game.

| Source | Date | What it shows and what to take |
|---|---|---|
| [GTA V, running in front of a car](https://media.tenor.com/Op6oTDSSsjYAAAAM/hit-by-car-run-in-front-of-car.gif) | 13 October 2020, 10 fps | [Player hit reactions](player-hit-reactions.md) counted this clip: overlap at frame 22, body horizontal at 24, at the kerb by 35. Take the order: legs first, horizontal within about 0.2 s, down about 1.3 s after overlap. |
| [GTA V fall and rise](https://tenor.com/view/grand-theft-auto5-grand-theft-auto-v-gta5-gta-v-ragdoll-gif-26485896) | 16 August 2022, 20 fps, counted by [player ragdoll and get-up](player-ragdoll-and-get-up.md) | Cover 0.25 s, collapse 0.20 s, plant 0.40 s, lift 0.55 s. This item adds no rise of its own. |
| [GTA V car hood slide](https://tenor.com/view/car-hood-slide-police-mobile-escaping-running-away-grand-theft-auto-gif-14336653) | Undated clip, not timed | Take only the idea of crossing a hood on the hip with hands down. |
| [AAA Foundation, impact speed and a pedestrian's risk](https://aaafoundation.org/research/impact-speed-pedestrians-risk-severe-injury-death/) | September 2011 | Severe injury reaches 10, 50 and 90% at 16, 31 and 46 mph. Death reaches 10 and 50% at 23 and 42 mph. |
| [Report on the IIHS hood height study](https://www.automotive-fleet.com/news/new-iihs-research-shows-these-vehicles-pose-greater-risk-to-pedestrians) | 15 November 2023 | In 17,897 crashes, hoods over 1.02 m were about 45% more likely to kill than sloped hoods of 0.76 m or less. Tall blunt fronts throw people forward, and low fronts roll them onto the hood. |
| [Pedestrian throw model](https://arxiv.org/pdf/0803.2402) | 2008, read only as a search extract | Two classes of throw: wrap, when the body's centre is above the leading edge, and forward projection, when it is below. |
| [Ontario duty to remain](https://theparalegal.ca/guides/fail-to-remain-criminal-or-hta/) | Undated, read only as a search extract | Highway Traffic Act section 200 requires a driver to remain and assist. Staying is therefore ordinary. |
| [AAA hit-and-run study](https://newsroom.aaa.com/2026/03/fatal-hit-and-run-crashes-reach-record-high-aaa-foundation-study-finds/) | March 2026 | About 15% of police-reported crashes were hit-and-runs, mostly late at night. Flight is a minority outcome. |
| Project vehicle meshes, `public/assets/sedan.glb`, `utility.glb`, `hatch.glb`, `sport.glb` | Files of 23 December 2026 | Hood and windscreen heights, measured by casting rays through each mesh with a Node script. |

## Player experience

**A slow bump.** The player stands in a parking lot while a car creeps forward at 2 m/s. There is a dull knock at the shins, the body rocks into a short stagger, and the player is walked along and slides off toward the nearer front corner. The player keeps the camera and can step away after the stagger's 0.20 s lock. The driver brakes. A bad version stops the car dead against a standing person, shakes the player along, or teleports them sideways.

**A city-speed hit by a car.** The bumper takes the legs, the body swings onto the hood, slides up into the windscreen, may lift above the roof, and lands on the road as the car brakes. A bad version bounces the player off an invisible flat wall in front of the hood, as the present collision box does.

**A tall front.** A pickup flattens the player forward onto the road. An SUV carries the player on its leading edge when slow and rolls them onto the hood when faster. A box truck can pass over a fallen player. A bus knocks the player ahead.

**Injury.** The same speed hurts more from a heavier vehicle. The health readout falls once, at first contact.

**The driver.** Most drivers brake hard, stop, put their hazard lights on and stay. A driver in a stolen car keeps going, and an impaired driver often does. No such drivers exist today, so those two are seen only in the lab until another item creates them.

**The hood roll.** The player presses Space as a slow car comes, and if their feet are above the front edge of the hood when it arrives, they land on a hip, roll across and drop to their feet beside the car. No prompt appears. Jumping too early or too late is an ordinary hit. A bad version triggers from a standing start or works against a bus.

## Behaviour and numbers

### Terms

- `S` is the strike speed in m/s: the vehicle's velocity at the contact point minus the player's velocity, measured along the vehicle's direction of travel. A player running away lowers it and a player running toward the car raises it. It is never less than 0.
- A **front contact** lies within 0.60 m of the leading face, front or rear, whichever leads. Chosen, because it covers the bumper and the first part of the hood.
- For any other contact, such as brushing a door, `S` is the closing speed along the contact normal.
- A **strike** is one accident between one vehicle and one person. It opens at the first contact with `S` ≥ 0.75 m/s, the damage model's lower limit. It closes when the pair has not touched for 0.50 s and the pelvis is at least 0.60 m from the vehicle, or 6.0 s after it opened, whichever is first. All three values are chosen.

### Which outcome happens

Evaluate these rows in order at the first contact. The first row that matches decides.

| Order | Condition | Outcome |
|---|---|---|
| 1 | Player is seated in or standing aboard this vehicle, indoors behind a closed wall, or already in a fall | No new outcome. A body already in a fall is moved by the solver alone, and is billed as under "Already on the ground". |
| 2 | Player is airborne from a jump and meets every hood roll condition below | Hood roll |
| 3 | Offered speed is at least 3.2 m/s | Takeover: the solver carries the body as a ragdoll |
| 4 | `S` is at least 0.75 m/s | Push with a stagger |
| 5 | `S` is under 0.75 m/s | Push without a stagger or an injury |

The offered speed is `S × 1.1 × m / (m + 75)`, where `m` is the vehicle's mass in kilograms, 1.1 is one plus the restitution of flesh against a car, and 75 kg is the player. The 3.2 m/s limit belongs to player-ragdoll-and-get-up. The smallest `S` that knocks the player down is therefore:

| Vehicle | Mass (kg) | Smallest `S` for a takeover |
|---|---:|---:|
| Sedan, present solver mass | 1,480 | 3.2 × 1,555 / (1.1 × 1,480) = 3.06 m/s |
| Pickup | 2,475 | 3.00 m/s |
| Box truck | 4,300 | 2.96 m/s |
| Bus | 13,000 | 2.93 m/s |
| Route 13 coach, driven body | Unstoppable | 2.91 m/s |

Always use the solver body's real mass. Traffic and lab cars use `masses` in `wheels.ts`. The player's own car and parked cars use `handling(car).mass`, so a sedan can weigh 1,391 to 1,820 kg.

The present contact callback in `src/things/physics-and-ragdoll/falls.ts` measures closing speed along the contact normal. A sloped lip hides some of the speed: in the solver run an SUV at 3.4 m/s reported only 2.5 m/s. For contacts between a person and a body in group `car`, replace that closing value with `S`. Other contacts keep the present rule. In a takeover the solver applies the only impulse. This item adds its own impulse only for a push and a hood roll, where the pair is removed from the solver.

Two facts of the present solver decide where this code goes:

- `solver.contact` is one slot, and `Falls` fills it. The strike test therefore goes inside that callback.
- `resolve()` in `solver.ts` skips a pair when neither body can move, before it calls `solver.contact`. A standing player's bones and a coach moved by `drive` are both immovable, so such a coach would pass through. Call the callback before that test, and skip the pair afterwards only if both are still immovable. Add solver tests for this.

### Front shapes

The present car is one box from 0.16 m to the roof. Keep that box, its mass, its centre and its inertia exactly as `chassis()` builds them, because vehicle-handling-physics depends on them. Add parts beside it that only people and animals touch. Both use body group `actor`:

- Each new part has `share: 0`, so it adds no mass and does not move the centre.
- Add an optional `only` list and an optional `except` list of body groups to a collision part. The new parts carry `only: ['actor']` and the old box carries `except: ['actor']`. Cars therefore still hit cars, walls and balls with the old box.
- Every place that pairs parts must obey the lists: moving pairs and world faces in `pairs()`, and `ray`, `cast` and `overlap` queries, which use the query's group. If world faces ignored them, the low `tyre` and `nose` parts would hit curbs.
- `faces()` in `space.ts` skips road triangles cheaply only for a car with exactly one part, and reads `lobes[0]`. Make it count only the parts without `only`. Otherwise every car loses the fast path as soon as it has a nose.
- The damage model places any car part not called `bumper` by its position, so the new names need no mapping.

**The player's second body.** The standing player also has a movement capsule, 0.29 m in radius and 1.74 m tall, owned by the player controller. It queries the world as group `solid`, so it would touch the old box before the bones reach the nose. The controller would then report an overlap, set the player's speed to 0 and cancel a jump, so the push and the hood roll would fail.

Milestone 1 therefore adds `passVehicle(handle)` to the player controller. It returns a release function and holds one vehicle at a time. While held, the path sweep, floor test, `obstruction`, `canStand`, `requestMove` and `separate` ignore that body. The strike takes the hold in the step before a moving front contact would reach the capsule. It releases the hold when a takeover starts, or once the capsule is more than 0.03 m clear of the old box. If the strike closes earlier, the hold still waits for that gap. A second vehicle replaces it only if its `S` is larger. A stopped vehicle, or the side of a moving one, is never held, so the player cannot walk into a car.

Each part is a convex prism across the vehicle. Depth is measured back from the front bumper face and height from the road, in metres. The heights of the first four rows come from the meshes, rounded to 0.01 m. The other rows use the size and mass table of vehicle-handling-physics, with chosen profiles until `vehicle-catalogue` supplies meshes.

| Body | Half width | Nose profile, as depth: height | Windscreen base to roof edge, as depth: height | Roof |
|---|---:|---|---|---:|
| Sedan (family 0) | 0.907 | 0:0.16–0.50; 0.08:0.74; 0.28:0.80; 1.17:0.92 | 1.17:0.92; 1.95:1.45 | 1.49 |
| Utility (family 1) | 0.965 | 0:0.16–0.84; 0.12:0.97; 1.00:1.06 | 1.20:1.06; 1.92:1.75 | 1.81 |
| Hatch (family 2) | 0.880 | 0:0.16–0.68; 0.12:0.79; 1.00:0.95 | 1.06:0.95; 1.75:1.50 | 1.60 |
| Sport (family 3) | 0.920 | 0:0.16–0.62; 0.12:0.74; 0.98:0.89 | 1.05:0.89; 1.98:1.38 | 1.46 |
| Minivan | 1.000 | 0:0.18–0.86; 0.12:1.00; 0.80:1.10 | 0.85:1.10; 1.75:1.68 | 1.73 |
| Pickup | 1.015 | 0:0.25–1.05; 0.12:1.14; 1.10:1.19 | 1.20:1.19; 2.00:1.90 | 1.96 |
| Box truck | 1.200 | 0:0.45–1.50; 0.15:3.10 | None | 3.10 |
| Bus | 1.295 | 0:0.30–1.20; 0.08:3.15 | None | 3.15 |

- `nose` runs from the front face to the rear face at the height of the last nose point, so a person also meets a solid trunk and doors.
- `cabin` is 0.15 m narrower on each side, to follow the inward lean of the side glass (chosen).
- The box truck's `nose` is only 0.35 m deep. Behind it the `deck` part has its underside at 0.62 m. Both are chosen. The 0.62 m leaves room for the 0.58 m low crawl.
- The box truck and bus get four `tyre` parts, each a box 0.28 m wide, 0.46 m high and 0.60 m long with its underside 0.16 m above the road. Their centres are 0.16 m in from the side, 1.10 m behind the front face and 1.50 m ahead of the rear face on the truck, and at the wheel positions of the coach mesh on the bus, which the builder must read from that mesh. A lying body about 0.28 m thick is still caught.

When a real mesh replaces a row, rebuild its points with `tools/things/struck-by-vehicle/profile.mjs`. That tool casts vertical rays along the centre line and at 0.60 m to one side every 0.10 m. No point may differ from the mesh by more than 0.06 m (chosen).

### How the front shapes behave

The project's solver was run in Node with the student rig in its default pose, back to the vehicle, on a flat plate, with vehicle gravity off and braking at 8 m/s² from 0.70 s after contact (7 m/s² for the truck). The vehicle's inertia came from a stand-in box and there was no movement capsule. Use the figures as targets with the tolerances in the checks. "Peak" is the highest pelvis position. The standing pelvis is at 0.93 m.

| Vehicle and `S` | Result | Peak |
|---|---|---:|
| Present single box, 9 m/s | Knocked flat ahead, never above standing height | 0.94 m |
| Sedan, 5.4 m/s | Onto the hood, then slides off the front as the car stops | 1.26 m |
| Sedan, 9 m/s | Over the hood and into the windscreen | 1.90 m |
| Sedan, 9 m/s, facing or side on | The same path | 1.71 or 1.62 m |
| Sedan, 12.4 m/s | Over the hood, above roof height | 2.70 m |
| Sedan, 9 m/s, player 1.05 m off centre | Clipped, lands beside the car after about 1.8 m of travel | 1.09 m |
| Utility, 5.4 m/s | Carried on the leading edge | 1.14 m |
| Utility, 9 m/s | Onto the front of the hood | 1.40 m |
| Utility, 13.9 m/s | Over the hood | 2.18 m |
| Pickup, 9 m/s | Knocked down ahead | 0.98 m |
| Bus, 9 and 13.9 m/s | Knocked down ahead and pushed along | 0.95 m |
| Box truck, 5.4, 9 and 12.4 m/s | Knocked down, then passes underneath | 0.94 m |
| Box truck, 9 m/s, side on | Knocked down ahead, stays in front | 0.93 m |

Report one label per strike, for sound, statistics and other items:

- `over`: the pelvis has been at least 0.30 m behind the front face above the height at the second nose point and within the half width.
- `under`: the pelvis has been at least 0.30 m behind the front face, below 0.62 m and within the half width.
- `side`: the pelvis passed the front face outside the half width.
- `ahead`: none of these.

If more than one is true, use the first that became true. The labels never steer the body. All limits are chosen and separate the runs above.

### Injury

The damage model's rule stands: `DP = min(200, floor(S × √(m / 60)))`, 0 below 0.75 m/s, with `m` limited to 4,000 kg and `S` to 40 m/s. The player has 100 HP.

| Vehicle | 2.0 m/s | 5.4 m/s | 9.0 m/s | 12.4 m/s | 13.9 m/s |
|---|---:|---:|---:|---:|---:|
| Sedan, 1,480 kg, √ = 4.967 | 9 | 26 | 44 | 61 | 69 |
| Utility, 1,980 kg, √ = 5.745 | 11 | 31 | 51 | 71 | 79 |
| Pickup, 2,475 kg, √ = 6.423 | 12 | 34 | 57 | 79 | 89 |
| Box truck or bus, limit 4,000 kg, √ = 8.165 | 16 | 44 | 73 | 101 | 113 |

A healthy player is knocked out by a bus or box truck from 12.25 m/s (44 km/h) and by a sedan from 20.14 m/s (72 km/h). Compute each dose from the formula. Do not store this table.

- Bill the player once per strike, at the first contact, using `S` as the speed and the first touched body part as the site.
- The strike bills directly through `DamageModel.applyBatch`, on the step the contact is decided. `impacts()` bills only from solver `impact` events, and a push has none. While a strike is open, `impacts()` skips that vehicle and person.
- Hood, windscreen, roof, tyre and road contacts in the same strike add nothing.
- A second vehicle opens its own strike and bills its own dose. The same vehicle can bill again only after the strike closes.
- The hood roll bills nothing (chosen).
- At zero HP the player is unconscious, and the damage model and the ragdoll owner decide the wake-up.

### The low-speed push

The player's upright bones are immovable to the solver. In the game the capsule meets the car first. `separate()` in `safety.ts` corrects an overlap of up to 0.02 m each step, so below 0.02 × 120 = 2.4 m/s the present code should shove the player along with their speed cut to 0. From there up to the takeover limit the car should reach the bones and stop dead, as a sedan at 3.0 m/s did in the solver run. Neither was seen in the game. Replace that contact as follows.

1. When row 4 or 5 is chosen, the contact callback removes the pair from the solver for that step and hands it to the push.
2. The vehicle loses momentum once, at first contact: its new speed is the old speed × `m / (m + 75)`. A sedan at 2.00 m/s becomes 2.00 × 1,480 / 1,555 = 1.90 m/s. The route 13 coach loses nothing.
3. Each step, before the vehicle moves, call `requestMove` for the player from the `beforeStep` hook. Never call it inside the contact callback, which runs during the solve. It needs the current session, generation and step from `readMotion`, a player on the ground, and a clear path and end point. A refused request counts toward the pinned rule below. An airborne player who misses a roll below the takeover limit is not pushed. They keep falling with the vehicle ignored until they land or it has passed, then the push starts. Move the player with the vehicle's speed along its direction of travel, plus a sideways slip toward the nearer front corner. The slip rises linearly from 0 to 0.90 m/s over 0.15 s. Both are chosen. If the player is within 0.05 m of the centre line, slip toward the vehicle's right, which is the kerb side on Ontario roads. At first bone contact the wider capsule is already about 0.14 m inside the old box. Add 0.40 m/s forward (chosen) until it is clear, about 0.35 s, even if the vehicle has stopped.
4. The player's own movement is added, except for the component into the vehicle. Walking away therefore works at once after the stagger's 0.20 s lock.
5. The push ends when the capsule is more than 0.03 m clear of the vehicle, or when the offered speed reaches 3.2 m/s because the driver accelerated. In that last case the takeover starts with no extra impulse.

From the exact centre of a sedan the slip needs 0.907 + 0.29 = 1.197 m, which takes 1.197 / 0.90 + 0.075 = 1.41 s. A player 0.50 m off centre needs 0.697 m and 0.85 s.

Player-hit-reactions owns the stagger pose: a 0.24 m recovery step over 200 ms, a 200 ms lock and a 430 ms envelope. Its step is played in place, because the push already moves the root. Use one stagger per strike. Below `S` 0.75 m/s play none.

If a wall, a pole, another vehicle or a closed door stops the player for 0.10 s (chosen, 12 physics steps), the player is **pinned**. The vehicle stops at that contact, exactly as it does against a wall, and the player never enters either body. The driver, if there is one, backs away 1.0 m at 1.0 m/s after 1.0 s when the space behind is clear. These three values are chosen. The present `Traffic` cars cannot reverse, so the builder adds this short reverse in milestone 3. A player-operated or driverless vehicle does not back away, and the push then stops asking for movement so that the player can walk out along the face.

### What the driver does

A sedan hitting 75 kg at 9 m/s loses about 0.48 m/s, below the 0.75 m/s at which `traffic-driver-ai` and `driver-reactions-after-crashes` would notice a crash. This item therefore sends its own strike event, with a crash value of at least 0.75 m/s.

**Braking.** A driver who was already tracking the player brakes 0.70 s after contact, or continues braking if already doing so. A driver who had not seen the player brakes after 1.25 s. Both reactions and the 8 m/s² rate, reached in 0.20 s, come from the traffic-driver-ai spec, which is not built. Today both `Traffic.advance` in `traffic.ts` and `request()` in `cars.ts` limit braking to 5.12 m/s², which would stretch the 9 m/s stop below to 14.2 m. Milestone 4 therefore adds an optional brake rate to one driver's request, used only for a strike, and raises both limits for that driver alone. Until traffic-driver-ai supplies tracking, a driver counts as tracking when the present `yieldWalk` was already slowing for the player. A bus or box truck brakes at 7.15 m/s², from the 13.5 m bus stop from 50 km/h in vehicle-handling-physics. Ignoring the 0.20 s build-up, a tracked sedan at 9 m/s stops 9 × 0.70 + 81 / 16 = 11.4 m after contact, and a bus after 12.0 m. At present `impact()` in `cars.ts` brakes fully at once, stuns the driver for at most 1.6 s, and then the car drives on. Remove that for contacts with people only. It stays for crashes with other things.

**Stay or flee.** Use the first matching row. The table follows driver-reactions-after-crashes.

| Row | Driver | Result |
|---|---|---|
| 1 | Cannot act: dead, unconscious or no driver | The vehicle coasts to a stop |
| 2 | The vehicle is stolen | Flees |
| 3 | Impaired at level `i`, from 0.462 to 1 | Flees when a draw in 0 to 1 is below `0.2 + 0.6 i`, which is 48% to 80% |
| 4 | Bus, coach, truck at work or emergency driver | Stays |
| 5 | Everyone else | Stays |

When `driver-reactions-after-crashes` is running, its own table decides and this table is not consulted. Until that item exists, an extra row between 4 and 5 lets a frightened driver flee: flee when `min(0.5, DP / 200)` exceeds `0.35 + 0.6 n`, where `n` is the driver's nerve, read as `personality.resolve` of the resident at the wheel. A driver with no resident uses 0.5 (chosen) and stays. The present `Driver` record has none of these fields. Milestone 4 adds `stolen` and `impaired` as optional strike inputs, false and 0 unless a lab run or a later item sets them. The draw for row 3 is `random(seed(JSON.stringify(['struck-by-vehicle', 1, driverId, strikeId, 'run'])))()`.

**Staying.** The hazard lights come on 0.50 s after contact. `flash()` in `motors.ts` can show only a left or right blinker today. Milestone 4 adds a hazard state that flashes both sides at the same rate. With driver-reactions-after-crashes running, the driver gets out and calls 911 on that item's clock. Without it, the driver stays in the car with hazards on for 20 s (chosen), then leaves once no person is within 1.0 m of the car's path.

**Fleeing.** Flight begins 0.70 s after contact, the time driver-reactions-after-crashes also uses. When traffic-driver-ai runs, request `flee` from it. Until then use the `Traffic` fallback under Interfaces. In row 2 the driver does not brake for the strike, unless the player is still in front of the leading face 1.0 s after contact (chosen). In row 3 the driver brakes to a stop as usual and then leaves. A fleeing driver with a person lying ahead in the path backs up to 4.0 m at 2.5 m/s and steers round with 1.0 m of clearance. If that room does not exist, the driver stays. Both reversing values are chosen. A `Traffic` driver can only follow its lane forward today, so milestone 4 adds this.

### Moving buses

**The shift coach cannot hit the player, and gets no strike body.** `shift.ts` places the player inside it on every tick, and it already waits for residents, cars and trains.

**The route 13 coach can.** `movingCoach` in `src/buses.ts` runs once per drawn frame, and only during a work shift. It is one pull-out from the stop: `d = 23 (1 − cos(π t / 10)) / 2` metres for 10 s after the departure time, then it holds at 23 m and opens its doors. It also pulls out when the player has not boarded. Its speed peaks at 23π / 20 = 3.61 m/s after 5 s, and is at least 2.91 m/s, the takeover limit, from about 2.98 to 7.02 s, which is 4.7 to 18.3 m along. The largest injury is floor(3.61 × 8.165) = 29 DP. Near either end it only pushes.

It is a moving wall at present, the `site.physics.coach` bounds. Give it a driven solver body in group `car`, with the bus row's shape and a mass of 13,000 kg (chosen), that follows the pose through `service.drive`. Work out its pose for each physics step, not each frame. Keep the present walls for walking into a standing coach. While the coach moves at 0.10 m/s or more, the wall ignores a player on foot and the driven body decides. A player standing aboard is carried by the present code. Exclude them from the strike test, because `Falls.seated` does not cover them.

The pose depends only on time, so braking needs a delay. Keep a `delay` in seconds and draw the pose for `t − delay`. After a strike, wait 0.70 s, then reduce the rate of the coach's own time from 1 to 0 so that its speed falls at 7.15 m/s². From the peak it stops within 3.61 × 0.70 + 3.61² / 14.3 = 3.4 m. Hold until the player is at least 1.0 m clear of the path, and for at least 20 s. Then raise the rate from 0 to 1 so that the speed gains at most 1.0 m/s², and finish the 23 m. The doors open at the end of the delayed run.

The coach returns to its stop in one jump when the next boarding begins, as it does now. If that moment arrives during a hold or an open strike, or while the player is within 1.0 m of the returned coach's outline, postpone the jump until none of these is true, then set the delay to 0. Passengers and doors read the same delayed time. All hold and restart values are chosen.

`service.drive` refuses a pose that jumps, and `Falls.before()` stops a driven body that would hit a player during the protected rise. After either, set the delay from the body's real position. When the coach returns to its stop, register a new body.

### The hood roll

The roll starts from the ordinary Space jump of jump-and-landing. That jump leaves at 5.55 m/s (6.32 m/s from a sprint) under 15.8 m/s² gravity, so the feet are at `5.55 t − 7.9 t²` metres, `t` seconds after launch. The **arrival** is the first step at which the front face comes within 0.29 m of the player's axis, which is the capsule radius. All of these must hold at arrival:

- The vehicle has a hood row in the table above. Box trucks and buses never qualify.
- The vehicle's own speed is from 0.5 to 7.0 m/s and `S` is from 1.5 to 7.0 m/s. Chosen: 7.0 m/s is 25 km/h, and parked cars keep their present landing behaviour.
- The feet are at or above the second nose point less 0.10 m (chosen, the amount the knees can tuck).
- The player is inside the half width, is conscious, is not carrying a two-handed object, and has not used this launch for a grip, a dive or another roll.
- A swept check of the standing body along the path to the exit is clear on the nearer side, or else on the other side.

| Hood | Feet needed | Ordinary jump: press this long before arrival | Window |
|---|---:|---|---:|
| Sport | 0.64 m | 0.145 to 0.557 s | 412 ms |
| Sedan | 0.66 m | 0.152 to 0.551 s | 399 ms |
| Hatch | 0.69 m | 0.161 to 0.541 s | 380 ms |
| Utility | 0.87 m | 0.236 to 0.466 s | 230 ms |
| Minivan | 0.90 m | 0.254 to 0.449 s | 195 ms |
| Pickup | 1.04 m | Impossible, the apex is 0.975 m. From a sprint jump, 0.232 to 0.568 s | 337 ms |

Timeline from the press:

| Moment | What happens |
|---|---|
| Press, 0 s | An ordinary jump launches on the same step. A press up to 0.150 s before landing from an earlier jump uses the ordinary jump buffer. |
| Hold and release | No effect on the roll or the jump. Holding Space with a direction key lets the existing ledge grab look for a grip, which keeps priority. |
| Arrival, `a` | All conditions are read once. If they hold, the flight is handed over and `hoodRoll` is announced. This is final. |
| `a` to `a + 0.10 s` | One hip and both hands plant on the hood. Player speed changes to the vehicle's over this time. |
| `a + 0.10` to `a + 0.55 s` | One full 360° roll about the vehicle's long axis toward the exit side, moving sideways and up to `D` along the hood. |
| `a + 0.55` to `a + 0.80 s` | Legs swing down and both feet land beside the car. |
| `a + 0.80 s` | Full movement returns and `ready` is announced. The held direction acts on this step. Any Space press from 0.150 s before this point launches a new jump now. |

- The distance along the hood is `D = min(0.30 + 0.10 S, base − 0.20)` metres, where `base` is the windscreen base depth. The pelvis therefore never reaches the glass.
- The pelvis stays 0.20 m above the hood surface during the roll (chosen).
- The exit is 0.40 m outside the half width, so a sedan's exit is 1.307 m from its centre line. The side is the side of the player's sideways speed relative to the car if that is over 0.30 m/s, otherwise the nearer side, otherwise the vehicle's right.
- The player leaves with 40% of the vehicle's velocity, at most 2.5 m/s, which ordinary walking then absorbs.
- The vehicle receives the equal and opposite impulse at the hip point, `75 × S` N s spread over 0.10 s.
- The 0.80 s total and its three parts are chosen. There is no cancel between arrival and `a + 0.80 s`.
- **How the flight is handed over.** `requestMove` works only from the ground, `transfer` teleports, and a grip answer starts a mantle. Use the swept air path in `flight.ts` and `step.ts` instead: `registerVehicleRoll` supplies an `AirTarget` whose `sweep` moves the player along the roll for 0.80 s. The move can be tried more than once in a physics step, so the arrival test must only read. Commit the roll, its events and the reaction impulse once, from the accepted motion.
- **Contacts during the roll.** The capsule ignores the car through `passVehicle`, and the contact callback drops every pair between the player's bones and that car. Other bodies still count.
- **The landing.** The path ends at `a + 0.80 s` with the feet on the ground and a small downward speed, so the normal soft landing accepts it and `ready` follows.
- **Miss.** If any condition fails, the contact goes to rows 3 to 5 in the same step with the body in its real airborne pose.

### Sound and view

- The three cues below do not exist yet. Register each with `AudioService.register(owner, key, source)`.
- Send one `vehicle-strike` cue at the contact point, with the outcome, `S`, mass and label. Level is `−24 + 20 log10(S / 0.75)` dB, limited to 0 dB. The −24 dB floor is chosen.
- A windscreen contact with a closing speed of 3.0 m/s or more sends one `vehicle-glass-thud` cue. Whether the glass cracks belongs to vehicle-damage-and-deformation.
- The hood roll sends one `hood-slide` cue lasting 0.45 s from `a + 0.10 s`.
- Add no camera shake, slow motion, blood, text or screen flash. The present fall camera stays in charge during a fall.

## States and edge cases

A strike moves through `open`, then one of `push`, `down` or `roll`, then `closed`. A push can become `down`. A roll can become `down` if a different solid body hits the player during it.

- **Several contacts in one step.** Choose the largest `S`. If equal, the lower solver body key wins. The other pairs join the same strike if they are the same vehicle.
- **Two vehicles in one step.** Each opens a strike and bills. One takeover happens. The second only pushes the body.
- **Already on the ground.** A lying player who is touched by a new vehicle at 0.75 m/s or more is billed for a new strike. The fall's own rules continue.
- **Rising player.** During the protected rise, the body refuses a new takeover. The vehicle is blocked, as now, no strike opens, and the driver backs away as if the player were pinned.
- **Player under a stopped truck.** The 0.62 m deck permits the low crawl. The driver does not start while any person is under the vehicle or within 1.0 m of its path.
- **Reversing vehicles.** The rear face leads. The same rules apply and no hood roll is possible, because the hood is behind.
- **Walls.** A vehicle never strikes through a wall, a closed door or glass, because the vehicle itself stops there.
- **Floors.** A vehicle on another parking level or a bridge does nothing.
- **Player on a bicycle, skateboard or sled.** Their owners release the player first, with inherited velocity, and call the strike after. Until those owners exist there is no such state.
- **Player inside a vehicle.** Injury belongs to crash-occupant-injuries.
- **Weather.** Wet and icy roads only lengthen the stopping distance.
- **Pause and time skips.** The strike clock uses active simulation time and stops with it.
- **Teleport, death handback, vehicle removal or streaming out.** Close the strike at once with reason `cancelled`, end the push, and leave any billed injury. A removed vehicle during a roll puts the player in an ordinary fall from the present position. A driver reaction that arrives for a closed or unknown strike is ignored.
- **Failure during setup.** If `setup` throws, or a feature named in `requires` is missing, every feature and the map stop. So `setup` only registers functions. Build front shapes on first use inside this item's own catch. If one cannot be built, log the family once and leave out the old box's `except` list, so people collide with it. If the push throws while running, log it once and let the present blocking contact return.
- **Physics service replaced.** `bodyLab.reset` swaps in a new `PhysicsService`. When `ctx.physics.bodies` changes, close open strikes as `cancelled`, release `passVehicle` and register again with the new service.
- **Reload.** A strike is not saved. Health is saved by the damage model. A coach's delay restarts at 0. A car that was fleeing is restored by the traffic owner's rules.
- **Residents.** Residents meet the same front shapes, and the present `city.collision` and `encounters.vehicleHit` still decide their incident, aid and fear. Their billing also uses one strike. A strike adds no gossip or new memory: gossip carries only the station shove story. The push and the hood roll are for the player only.
- **Animals.** They meet the front shapes too, and keep their own rules and billing.

## Interfaces

Code goes in `src/things/struck-by-vehicle/`, starting at `thing.ts`. Tools go in `tools/things/struck-by-vehicle/`, and exports, if any, in `public/assets/things/struck-by-vehicle/`. Name only the built features `physics-and-ragdoll`, `damage-model`, `player-controller` and `jump-and-landing` in `requires`. Look all others up when needed and accept that they are absent.

### Provided

- `StruckByVehicle.read(actor)` returns the open strike or null: id, actor, vehicle handle, driver id, start time, `S`, mass, contact part, contact point, direction, outcome, label, DP and damage receipt.
- `on(kind, listener)` returns a remover. Kinds, in order within one strike: `struck`, then `pushed`, `down` or `hoodRoll`, then optionally `pinned`, then `driverStayed` or `driverFled`, then `ready` for a roll, then `closed`. `struck` is sent after the damage is accepted, at the end of the same physics step. A failing listener is logged and skipped. Registering an unknown kind throws.
- `strikeSpeed(vehicle, actor, contact)` and `frontShape(row)` are pure functions. `registerRow(row)` adds a vehicle row with its size, mass and front.
- `vehicle-impacts-with-street-objects`, the one wishlist dependant, can use these, the `struck` event and the coach body and delay.
- `ion-line-operations` can keep calling `impactDose` and `encounters.vehicleHit`, or register the train as a row.
- `driverFled` carries the driver, vehicle, time, heading and last position, for onlooker and police items.

### Used

| Owner | Use | If it is missing or lacks the hook |
|---|---|---|
| physics-and-ragdoll | Parts, `solver.contact`, `drive`, `impact` events | Built. This item adds `only` and `except` to parts, a `push` answer to the contact callback, and the callback for two immovable bodies, with tests. |
| player-ragdoll-and-get-up | `readFall`, `onFall`, `movementReady` | Not built. Use `service.falls.player` and the events `down`, `low`, `lift`, `recovered` and `interrupted` of `falls.ts`, which already takes over at 3.2 m/s and stands the player up. |
| damage-model | `impactDose`, `applyBatch`, receipts | Built. `impacts()` gains `registerStrikes(find)`, which says whether an open strike owns a vehicle and person. If so it bills nothing. |
| player-controller | `probeMove`, `requestMove`, `canStand`, `readMotion` | Built. This item adds `passVehicle`. |
| jump-and-landing | `readFlight`, `onFlight` and an outside owner | Built. `registerGrip` belongs to ledge grabbing and `registerDive` to dives. Add `registerVehicleRoll(test)`, answering with an `AirTarget`. Ask the grip provider first. |
| player-hit-reactions | Stagger pose | Until built, play no pose and apply only the 0.20 s lock and the push. |
| vehicle-handling-physics | `read`, `rowFor`, masses, braking | Not built. Use the present masses: `handling()` in `src/road-contact.ts` and `masses` in `wheels.ts`. Apply braking through `cars.ts`. |
| traffic-driver-ai | `get`, `near`, `request`, `on` | Not built. Use the present `Traffic` driver: brake by setting its target speed to 0 with the strike's brake rate, hold 20 s, and for a flight raise its target to 1.6 × lane speed up to 25 m/s. |
| driver-reactions-after-crashes | Stay or flee, helping the victim | Not built. Its spec publishes no way to report a person strike. Ask it for `CrashScenes.report({driver, victim, kind: 'person', dv})`. Until that exists, use the table in this spec. |
| audio-system | The three cues | A missing cue is silent and logged once. |

### Who decides

- The damage model decides health. This item decides `S` and that a strike is billed once.
- The ragdoll owner decides the fall, the rise and when movement returns. This item never moves a falling body.
- Jump-and-landing decides the launch. At arrival, the ledge grip has priority over the hood roll, and the hood roll over an ordinary landing on the car.
- `src/things/player-controller/moving.ts` stays the owner of ordinary moving bodies.

### Existing code that changes

- `src/things/physics-and-ragdoll/wheels.ts` `chassis()`: adds the front parts. Its callers are `cars.ts`, `car-lab.ts`, `audit.ts` and the physics tests. The first part stays `chassis`. Test 10 in `falls.test.mjs` hits a resident at 25 m/s and must still give one fatal hit and one `down`.
- `shapes.ts`, `body.ts`, `collision.ts` and `space.ts`: `only` and `except`, in every pair and query, and the road fast path.
- `solver.ts`: calls the contact callback before it skips two immovable bodies.
- `falls.ts` contact callback: uses `S` for cars and hosts the strike test. The resident condition that already takes over at a closing speed of 3.2 m/s stays.
- `cars.ts` `impact()` and `request()`: no stun or instant brake from people, and the strike's brake rate. `drive.impact` still fires when the player's car hits a resident.
- `src/traffic.ts`: the brake rate, the 20 s hold, the short reverse and leaving the lane.
- `src/motors.ts`: hazard lights.
- `src/things/damage-model/impacts.ts`: `registerStrikes`. `encounters.vehicleHit` is still reached through `city.collision` for residents.
- `src/things/player-controller/`: `passVehicle` in `controller.ts`, `step.ts`, `support.ts` and `safety.ts`.
- `flight.ts` of jump-and-landing: `registerVehicleRoll`.
- `src/buses.ts`: the driven body and the delay of the route 13 coach. `src/shift.ts` does not change.
- `src/main.ts`: exposes `walk.struckLab` beside `walk.bodyLab`.
- No file, saved key, build step or cache is deleted.

## Coverage

The rules cover every moving vehicle on the live vehicle list: traffic, the player's own car, vehicles in parking lots and drive-throughs, and the route 13 coach. The shift coach is excluded. When the player gets out of their car, `drive.park` stops it almost at once.

- The four car bodies in the solver now are covered from the first milestone.
- Parked cars keep their present walls. A parked car gets front parts only when the solver already registers it as a moving body.
- Minivans, pickups and box trucks have no vehicle mesh yet. Their rows are tested as lab bodies and start working when `vehicle-catalogue` adds the vehicles. The coverage tool lists each vehicle row as `mesh`, `lab only` or `missing`.
- Emergency vehicles, trams and new buses use `registerRow` with their own size, mass and front.
- There are no variants by district or season.

## Art direction

- **Fit.** At rest on the hood, the player's trunk shows neither a gap nor a sink over 0.06 m. Compare the shipped sedan mesh with the student model on its hood.
- **Hood roll motion.** One authored 0.80 s clip, mirrored for left and right. The hip plants first, the hands press flat, the knees tuck, the back rolls across the metal and the lead foot lands first. A worn bag stays attached. The silhouette is compact at 0.30 s and open by 0.70 s. Build it with the everyday rig, never from another game's animation.
- **Materials.** No new materials, textures, markings or text. Dents, cracks, dirt and wounds belong to their owners.
- **Distance.** There is no reduced version.
- **Budget.** 0 new triangles, 0 draw calls and 0 MB of texture memory. The clip may use at most 120 KB. The collision parts are at most 6 per vehicle and exist only for vehicles registered with the solver.

## Milestones

```json
[
  {"title": "Front shapes that people meet, with the strike lab", "goal": "People collide with the real hood, windscreen or blunt front of each vehicle, while vehicle against vehicle contact is unchanged. The movement capsule can ignore one striking vehicle. The struckLab control runs and records a strike."},
  {"title": "One strike, one injury, and an honest knock-down limit", "goal": "Strike speed decides the takeover and the dose, hood, windscreen, tyre and road contacts share one bill, and heavier vehicles hurt more at the same speed."},
  {"title": "A slow car pushes the player aside", "goal": "Below the knock-down limit the player is carried along and slides off the nearer corner on their feet, the car loses only its share of momentum, and a pinned player is freed."},
  {"title": "Drivers brake, stay or flee", "goal": "Every strike reaches the driver, who brakes after a reaction time, stops with new hazard lights on and stays, or leaves when the strike says the car is stolen or the driver impaired."},
  {"title": "The route 13 coach can hit the player", "goal": "As it pulls out, the route 13 coach pushes the player or knocks them down with bus-sized injury, brakes, holds, finishes its run and returns to its stop only when clear."},
  {"title": "The hood roll", "goal": "A Space jump whose feet clear the hood edge of a slow car becomes a 0.80 s roll to the feet beside the car with no injury, and every miss is an ordinary hit."},
  {"title": "Every vehicle on the map, within budget", "goal": "All vehicle rows are audited against their meshes, ordinary traffic strikes behave as in the lab, failures leave the game running, and the cost stays inside its limit."}
]
```

## Acceptance checks

**Common setup.** Milestone 1 delivers `walk.struckLab` beside `bodyLab`, on localhost with `?qa` only, and registers the capture adapter `struck-by-vehicle`.

Run each visual check as a capture case with `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 713, `viewport` [960, 540], pixel ratio 1 and an even number of `ticks`. These fields set the date and clock. `reset({site, facing, seed})` runs `bodyLab.reset`, which hides other people and cars but sets the minute to 720 and leaves health alone. `struckLab` therefore sets minute 780, 100 HP and a dry road after it, then waits for the body, vehicle meshes and ground.

The present car lab cannot run these checks: its free cars have no gravity or brakes, and its traffic car only drives north. Milestone 1 delivers lab vehicles that travel south or north on the ground, follow a speed and brake as asked. A script brakes until milestone 4, and the real driver code after it. `run({row, speed, offset, gap, brake, driver, player, keys, until})` starts at time 0 and records every 1/120 s step: contacts, `S`, outcome, label, DP, pelvis, vehicle pose, events and inputs. `others` adds more vehicles, each with its own row, speed, heading and position, and `walls` adds fixed boxes. `clear()` removes everything and restores the scene. Times in `keys` are simulation seconds.

**LOT** is open asphalt with the player at (3.00 m east, −942.00 m south). The bicycle-riding spec's collision run gives clear asphalt from x −20 to 51 and z −970 to −900, so there are 42 m to the south and 28 m to the north. The vehicle travels south, and its front face starts `gap` metres north of the player's centre. "Back to the car" is yaw π and "facing the car" is yaw 0. Unless stated, the offset is 0, the gap is 4.00 m, and the vehicle brakes at 8 m/s² (7.15 for trucks and buses) 0.70 s after contact.

**Cameras.** PLAYER is the normal following camera, starting at the player's yaw with pitch 0.18. SIDE is a fixed recorder at (15.0, ground + 2.0, −936.0), yaw π/2, pitch 0.10, looking west across the car's path. WIDE is a fixed recorder at (14, 34, −900), angles [0, 0.647], looking north over the lot.

1. **Milestone 1, PLAYER, LOT.** Back to the car, sedan at 9 m/s. The first contact comes at about (4.00 − 0.15) / 9 = 0.43 s. The legs go first, the body meets the windscreen, and the label is `over`. The pelvis peaks at 1.90 ± 0.35 m. With the old box forced by `row: 'flat'`, it stays below 1.05 m and the label is `ahead`.
2. **Milestone 1, SIDE and WIDE, LOT.** Repeat at 9 m/s with the utility, pickup, bus and box truck, back to the vehicle. Expect peaks of 1.40 ± 0.30 m for the utility and below 1.15 m for the other three. Labels are `over` for the utility, `ahead` for the pickup and bus and `under` for the truck. In the SIDE view no part of the trunk sinks more than 0.06 m into a drawn hood while resting on it.
3. **Milestone 1, edge case, LOT.** Sedan at 9 m/s with the player 1.05 m to one side. The label is `side` and the pelvis moves less than 4.0 m south. At 1.25 m the capsule passes with 1.25 − 0.29 − 0.907 = 0.05 m to spare. There is no contact with the trunk or legs and no controller `repair` event. Check 1 also gives none before the takeover. Then run two sedans into each other at 9 m/s with and without the new parts. The speeds after contact match within 0.001 m/s. Drive a sedan over a curb with and without them, and expect the same contacts. `falls.test.mjs` and `cars.test.mjs` in `src/things/physics-and-ragdoll/` must pass.
4. **Milestone 2, PLAYER, LOT.** Back to the car, sedan mass 1,480 kg. At 9 m/s health goes from 100 to 100 − floor(9 × 4.967 = 44.7) = 56 on the contact step and is not reduced again by the hood, windscreen or road before the strike closes. At 12.4 m/s, floor(61.6) = 61 leaves 39.
5. **Milestone 2, WIDE, LOT.** Bus at 9 m/s: floor(9 × 8.165 = 73.5) = 73 leaves 27. At 12.4 m/s, floor(101.2) = 101 exceeds 100 and the player is unconscious. Sedan at the same 12.4 m/s leaves 39 and the player conscious.
6. **Milestone 2, edge case, LOT.** Sedan and utility at 3.00 and 3.20 m/s. Offers are 3.14 and 3.35 m/s for the sedan and 3.18 and 3.39 for the utility, so only the 3.20 m/s runs give a `down` event, although the utility's contact normal is sloped. Then repeat the sedan's 3.20 m/s run with a second sedan travelling north at 5.0 m/s, unbraked, its front face starting 14 m south of the player. It reaches the fallen player about 1 to 1.5 s after the first contact. Exactly two bills are recorded, one per vehicle, and one `down` event.
7. **Milestone 3, PLAYER, LOT.** Back to the car, sedan at 2.00 m/s, player 0.50 m to the vehicle's right, no braking. The offer is 2.09 m/s, so there is no down event. DP is floor(9.93) = 9. Car speed becomes 1.90 ± 0.02 m/s. The player stays upright, moves along with the car, and is clear of its corner 0.85 ± 0.10 s after contact. No single step moves the player more than 0.03 m.
8. **Milestone 3, SIDE and WIDE, LOT.** The same with offset 0 and driver braking from 0.70 s. The player slips toward the vehicle's right. The car travels about 1.90 × 0.70 + 1.90² / 16 = 1.56 m after contact, within 0.15 m. Repeat with W held from 0.30 s after contact and the player facing south: the player walks out ahead of the car.
9. **Milestone 3, edge case, LOT.** Put a lab wall 1.00 m south of the player and run the sedan at 2.00 m/s. The `pinned` event comes within 0.10 s of the player reaching the wall, the car stops, the player's bones overlap neither the car nor the wall by more than 0.02 m, and the car has backed away 1.0 m within 2.5 s of `pinned`. With no driver the car stays and the player can walk out sideways with D held.
10. **Milestone 4, PLAYER, LOT.** Sedan at 9 m/s with a real `Traffic` driver on a lab lane, set by `run` to have seen the player (`driver: {tracked: true}`), sober and in their own car. The run also turns off yielding, or the driver would stop before contact. Brake lights come on at 0.70 s after contact and hazards at 0.50 s, each within 0.02 s. The car stops 11.4 m after contact plus at most 1.0 m for the brake build-up. `driverStayed` is sent once. The untracked driver brakes at 1.25 s.
11. **Milestone 4, WIDE, LOT.** The same strike with `driver: {stolen: true}`: the car never brakes for the strike, `driverFled` is sent once, and it passes z −905 without stopping. With `driver: {impaired: 0.5}` the limit is 0.2 + 0.3 = 0.50. A forced draw of 0.49 flees and 0.50 stays.
12. **Milestone 4, edge case, LOT.** A sedan at 5.4 m/s with `driver: {impaired: 1, draw: 0}`. The driver brakes to a stop, and the player slides off the front and lies ahead. The fleeing driver then backs up at most 4.0 m and passes with at least 1.0 m of clearance, or stays if lab walls 3 m apart close both sides. No wheel or body part crosses the player. Remove the car during the reverse: the strike closes as `cancelled` with no error, and a late driver answer changes nothing.
13. **Milestone 5, PLAYER and WIDE, LOT.** `run({row: 'coach'})` moves a copy of the route 13 coach through its real delay code on a straight lab path at 9 m/s. The player is knocked down, 73 DP is billed once and the label is `ahead`. The coach stops 6.3 + 5.7 = 12.0 ± 0.8 m after contact, holds at least 20 s and starts only when the player is 1.0 m clear. Then use the real coach. Milestone 5 delivers `struckLab.route13({along})`, which starts the pull-out of a work shift with the player on foot, not boarded, `along` metres ahead of the coach's front on its path. At 10.0 m, contact comes at 3.58 m/s: one `down` event and 29 DP. The coach stops within 3.4 m plus 0.5 m, holds, then finishes its 23 m and opens its doors. At 2.0 m, contact comes at 1.97 ± 0.10 m/s: a push, no `down`, and DP equal to floor(8.165 × the recorded `S`), about 16.
14. **Milestone 5, edge case, route 13 stop.** After the 10.0 m run of check 13, the delay is more than 20 s. The lab starts the next boarding with the player standing 0.5 m from where the coach will return. The coach stays where it is. When the player moves 3 m away, it returns to its stop and the delay becomes 0. The standing coach still blocks a walking player and never pushes them. Repeat the pull-out with the player standing aboard: they are carried 23 m and no strike opens. Then run one shift coach journey: `StruckByVehicle.read` stays null for the player throughout.
15. **Milestone 6, PLAYER, LOT.** Facing the car, sedan at 5.0 m/s with no braking. Arrival is at (4.00 − 0.29) / 5 = 0.742 s. Press Space at 0.392 s, 0.350 s before arrival, when the feet are at 5.55 × 0.35 − 7.9 × 0.1225 = 0.975 m. `hoodRoll` is sent at arrival. The player crosses the hood by the hip and back, reaches the ground 1.31 ± 0.05 m from the centre line and has control 0.80 ± 0.02 s after arrival. Health stays 100. Car speed falls by 0.25 ± 0.03 m/s.
16. **Milestone 6, SIDE and WIDE, LOT.** Repeat with the utility at 5.0 m/s and the press 0.350 s before arrival. Repeat with the pickup at 1.0 m/s and a sprint jump toward it 0.400 s before arrival, so `S` is about 1.0 + 5.8 = 6.8 m/s, with the start moved so that arrival is at the same place. Both roll. The hips stay within 0.06 m of the planned 0.20 m above the hood, and the body never enters the glass.
17. **Milestone 6, edge cases, LOT.** Sedan at 5.0 m/s: presses 0.140 and 0.565 s before arrival miss, and presses 0.165 and 0.540 s before succeed. The misses become ordinary knock-downs in the same step with floor(5 × 4.967) = 24 DP. A player who does not press, a bus at 5.0 m/s and a sedan at 7.2 m/s never give a roll. With lab walls 0.40 m from both sides of the car, the roll is refused, because the exit needs 0.40 + 0.29 = 0.69 m. With a wall on the near side only, the exit is on the other side.
18. **Milestone 7, PLAYER, city street.** At RUN-200, the traffic test site of traffic-driver-ai, spawn one sedan on the lane toward the player with `struckLab.street({row, speed, blind})`, delivered by this milestone. It puts a real `Traffic` driver on the city lane. The player stands in the lane at (−1129.50, −136.93). `blind: true` skips `yieldWalk` for that driver, which would otherwise stop the car short. One strike opens, one dose is billed for the recorded `S`, and the driver brakes 1.25 s after contact.
19. **Milestone 7, WIDE, whole map.** Run `node tools/things/struck-by-vehicle/coverage.mjs`, which this milestone delivers. Every vehicle row prints its source, `mesh`, `lab only` or `missing`. No row with a mesh differs from it by more than 0.06 m. WIDE at LOT shows the four car bodies with their front parts drawn as lines.
20. **Milestone 7, edge case, LOT.** With `struckLab.fail(kind)`, after setup has finished, force a front-shape failure for the hatch, then a missing audio cue, then a listener that throws. The game keeps running, each fault is logged once, and a hatch at 9 m/s still knocks the player down once with its old box.
21. **Milestone 7, performance, LOT, PLAYER.** Run this in live play, not as a capture, because the capture harness replaces `performance.now()`. No cost has been measured yet, so the builder first records the present update time in the same scene. On Ralph, run the sedan strike at 9 m/s ten times with the item on and ten times with it off. `struckLab.perf` averages `performance.now()` around each whole physics update over 360 updates. The mean cost added is at most 0.20 ms and the slowest update grows by at most 1.0 ms. With eight moving cars within 15 m and no contact, the added mean is at most 0.10 ms. All three limits are chosen.

## Out of scope

- Falling and getting up: `player-ragdoll-and-get-up`.
- Stagger pose and camera nudge: `player-hit-reactions`.
- Health and waking up: `damage-model` and `health-and-injury-effects`.
- Wounds and torn clothes: `visible-injuries-and-recovery` and `clothing-wear-dirt-and-wetness`.
- Dents, glass and broken lights: `vehicle-damage-and-deformation`.
- People inside vehicles: `crash-occupant-injuries`.
- Drivers getting out and calling: `driver-reactions-after-crashes`.
- Bystanders: `onlookers-and-helpers`.
- Vehicles hitting objects: `vehicle-impacts-with-street-objects`.
- Handling and ordinary yielding: `vehicle-handling-physics` and `traffic-driver-ai`.
- Vehicle models: `vehicle-catalogue`.
