# Getting into and out of cars, trucks and vans

## Summary

One press of E beside a vehicle walks the player to the nearest usable door, opens it, seats them and shuts it. The walk starts on the press, so an ordinary tap never waits to find out whether it is a hold. Holding E for 0.25 s changes the target to the rear row while the player is already moving. From the seat, E gets out by the nearer door, holding E uses the other side, and a second E within 0.50 s leaves the door open and gets the player out sooner. One path rule reads each vehicle's sill and seat height, so a low sports car and a cube van use the same code with different steps. Locked doors rattle and refuse, a tight parking space opens the door only part way, and the camera moves to the driving view without a cut.

This replaces the instant seat change in `Driving.enter`, the timed exit in `Cabins.exit` and the front-door-only cut in `Cabins.opening`. Pulling a driver out stays with its present code until `pull-driver-out` is built.

**What exists today.** E on a parked car opens the car-share choice, or seats the player at once if they already have access. There is no walk to the door, no passenger place, no rear door and no service that owns a passage or a lock. `vehicle-framework`, `driving-controls-and-camera` and the later vehicle items are specs only. "Today" below means read in the code.

## References

This machine cannot play video. The frame counts below were made for `design/specs/vehicle-framework.md` on 20 December 2026. I reused them and did not recount them.

- [GTA V driver exit clip](https://tenor.com/view/getting-out-of-car-opening-car-door-parking-middle-of-the-road-walking-away-gif-13806637), 27 March 2019, 61 frames at 20 fps. The door leaves the body at frame 5 (0.250 s), is wide open at frame 11 (0.550 s), the driver is outside and rising at frame 21 (1.050 s), and the door is flush with the driver walking clear at frame 30 (1.500 s). Take the spans 0.30, 0.50 and 0.45 s, and the overlap between shutting the door and walking away.
- [GTA V occupied entry clip](https://tenor.com/view/grand-theft-auto-pull-out-of-car-steal-car-get-in-car-gta5-gif-14674605), 31 July 2019, 61 frames at 20 fps. The door separates at frame 12 (0.600 s) and is wide at frame 16 (0.800 s). The entrant is bent into the cabin at frame 50 (2.500 s), 0.45 s after the driver is down outside. A cut hides the end. Take the quick 0.20 s swing and the bend through the opening.
- [GTA V controls, keymap.io](https://keymap.io/controls/gta-v/), page dated 21 December 2026. Take one key for both directions.
- [Choosing passenger seat, GTAForums](https://gtaforums.com/topic/772358-choosing-passenger-seat/), undated, read only as a search excerpt. A tap takes the driver's seat and a hold takes a passenger seat. Take the tap and hold split.
- [TASK_LEAVE_VEHICLE](https://github.com/citizenfx/natives/blob/master/TASK/TaskLeaveVehicle.md) and [TASK_ENTER_VEHICLE](https://github.com/citizenfx/natives/blob/master/TASK/TaskEnterVehicle.md), community notes on GTA V's own functions, read 23 December 2026. One exit "does not close the door" (256), and in another the character "moves to passenger seat first, then exits normally" (262144). Take the open-door exit and the slide across the seats.
- [vehicles.meta, GTAMods](https://gtamods.com/wiki/Vehicles.meta), read 23 December 2026. A vehicle's layout changes "the way peds enter, exit, and sit". Take one data row per vehicle in place of separate code.
- [Step-in height, Westin](https://news.westinautomotive.com/need-to-know-about-step-in-height/), undated, read 23 December 2026. Cars are as low as 6 in (0.152 m), pickups are around 18 in (0.457 m) and off-road trucks reach 25 in (0.635 m). Take 0.457 m for the pickup sill.
- [Elderly driver ingress and egress](https://pmc.ncbi.nlm.nih.gov/articles/PMC6227778/), 2018. Search excerpt only: control-group means of 2.97 s to get in and 2.95 s to get out. The game is deliberately faster.
- [Truck step findings, University of Michigan](http://www.trucksteps.org/findings_step_preference.html), search excerpt only. The mean first step in its truck survey is 407 mm. Take about 0.40 m for the cube van.
- [Ford E-Series cutaway](https://www.ford.ca/commercial-trucks/e-series-cutaway/2025/models/e350-cutaway-drw/), 2025. A Ford specification sheet gives a cab height of 80.3 in (2.04 m). Take that roof height for the cube van's cab.
- `design/specs/door-handling.md` for the grip at 0.30 s, the 0.08 rad handle movement, its 0.12 s return and the 1.5 s "Locked" message.
- `tools/vehicles.py`, `src/cabins.ts`, `src/driving.ts` and `src/road-contact.ts` for the current door seams, hinge, swing, probes and body sizes.

## Player experience

**Getting in.** I stand two metres from a sedan and tap E. The player steps off at once, stops behind the edge of the door, takes the handle and swings it. They duck under the roof, drop into the seat and pull the door shut. If I hold W as they sit, the car is already rolling as the door latches. A bad version slides sideways into place, opens the door through the player's body, or makes me wait for the animation before W does anything.

**The back seat.** I hold E instead. The player starts for the front door, bends toward the rear one within a quarter of a second and gets in the back.

**The wrong side.** I am on the passenger side. The player gets in there and slides across to the wheel.

**Getting out.** I stop and tap E. The door opens, a foot goes down, the player stands and pushes the door shut while already walking where I point. Two quick taps skip the shutting and leave the door hanging open behind a player who is already running.

**Heights.** Into the sports car the player folds down. Into the crossover they slide sideways. Into the pickup they step up with a hand on the pillar. In the cube van they take two steps up, and climb down backwards. A bad version puts feet through the sill.

**Locked.** The hand takes the handle, the handle clacks once, nothing opens and I have control again in under half a second.

**The camera.** It drifts back and settles behind the car while the door shuts. A bad version jumps on the frame I become the driver.

## Behaviour and numbers

Units are metres, seconds and radians. In vehicle axes +X is right, +Y up and −Z forward. "Side" is −1 for left and +1 for right. `smooth` is the clamped smoothstep already in `src/geo.ts`.

### Offer and target

- Offer entry when the player's feet are within 2.41 m, measured flat, of the sill centre of any passage, and within 0.54 m of its height. Both numbers come from `Driving.nearby`, which measures from the car's centre and also refuses anyone more than 1.66 m forward or back of it. Measuring to the sill is chosen so that long vehicles can be entered from beside the door.
- The wider reach passes places that `Driving.nearby` refuses, and `Connections.vehicle`, `Driving.enter` and `Cabins.resume` all call it again. A front stance, 0.446 m along, passes those calls. The utility's rear stance, 1.737 m along, does not. So this service validates the passage itself, and `Driving.enter` gets an argument that skips its own `nearby` test for a validated passage.
- The offer uses the existing `vehicle` provider in `src/main.ts`, slot `interact` and priority 180. While seated or during an action it uses 240. `interaction-arbitration` decides between vehicles, one offer each. The aim point is 0.27 m outside the sill beside the handle and 1.0 m up, because the resolver needs a clear line and the car's own walls would block a point on its face.
- A passage is usable when its place is free or permitted, its door is unobstructed, the path to its stance is at most 7.5 m (chosen: half way round a 5.9 m pickup) and the ground there is dry and within 0.40 m of the vehicle's height (from `Driving.landing`).
- A lock does not make a passage unusable, because the player cannot see it. After a refusal, that actor's next press within 5.0 s (chosen) ranks that locked door last.
- A tap wants the driver's place. If another permitted occupant holds it, the tap wants the front passenger place. An occupant who would have to be removed is left to the pulling flow.
- For the driver's place, compare the left and right front doors by path length. Add 1.544 m to the right door. This is the 0.80 s slide across at 1.93 m/s. Choose the smaller. On a tie use the ASCII order of passage IDs, as `vehicle-framework` does. A right-hand-drive row mirrors this.
- A hold wants the rear row. Use the nearer usable rear door and the seat beside it. If that seat is taken, use the other rear seat through its own door, then through this one with a slide. If the row does not exist, or is full, the hold has the same result as a tap.
- If no passage is usable, show no offer. Cars under `driver/…` keys, left behind by the pulling flow, stay with `Cabins.resume`. If this becomes true after the offer was drawn, the press is refused with "No room by a door".

### Press, hold and release

| Time from key down | What happens |
|---|---|
| 0 | Reserve the front place and passage. Start walking on the same update. |
| below 0.25 s, key up | The tap is final. The front target stays. |
| 0.25 s, key still down | The hold is final. Move the reservation to the rear row and bend the path. |
| after 0.25 s, key up | No effect. |

A release at exactly 0.25 s counts as held, matching `interaction-arbitration`. The 0.25 s value is chosen because it is longer than an ordinary tap, and the wrong-way walk stays small: reaching 1.93 m/s takes 0.30 s, so the player has gone ½ × 6.43 × 0.25² = 0.20 m.

How this fits the resolver as it is built:

- The offer has `policy: {duration: 0.25, on: 'crossing', tap: true}`. `begin` starts the walk and returns `'pending'`, so the press stays uncommitted. `hold` with `crossed` set chooses the rear. `release` before that chooses the front. Committing at key down would end the hold.
- An uncommitted press is sampled again on every update and is cancelled as `ineligible` if its key, generation or revision changes. From the first update of the walk the provider therefore returns the same offer key and revision with `continuation: true` and no `space`, so that turning the camera or walking round the car does not cancel it. Its request is `cancel` with the action token, as the pulling offer does today.
- If focus is lost before 0.25 s, the resolver cancels the press and the walk ends with it.
- `handle.previous` links only two taps on the same offer. Brake and exit are different offers, so this service keeps the time of its own last accepted press.

If the player is already at the stance, they reach for the front handle. No handle has been touched by 0.25 s, because the grip lands at 0.30 s. A late hold therefore withdraws the hand and walks to the rear door.

### Walking to the door

- Walk at 1.93 m/s, or run at 5.8 m/s if Shift was held at the press. The service replaces the forward and right input that `main.ts` passes to the walker, at the place where `cabins.pulling` already zeroes it. The walker's own acceleration, collision and floor rules then apply.
- The path is local: straight to the stance if clear, otherwise round the vehicle by up to four corners at 0.34 m clearance. Test each leg with `navigation.clear`. Do not use `navigation.quote` for this. It answers later from a worker and needs a street or room network near the car.
- Begin a `player-activity-state` action on the press, owner `transport`, intent `enter`, subtype `door`, movement `cancel-on-move`. The default policy, `anchored`, would refuse `move` and stop the walk. E is routed during an action only for a few subtypes, and `door` is one of them.
- The stance puts the capsule outside the swing of the door, so the leaf never passes through the player. For a leaf of length L with its hinge at `h` along the car, the stance is 0.42 m outside the sill and at `along = h + √((L + 0.30)² − 0.42²)`. The 0.30 m is the capsule radius of 0.29 m plus 0.01 m.
- Front door: h = −0.92, L = 0.209 + 0.92 = 1.129, so along = −0.92 + √(1.429² − 0.42²) = 0.446. The handle at 0.033 is then 0.413 m forward of the player.
- Rear door: h = 0.209 and L is 0.846 sedan, 1.285 utility, 1.042 hatch and 1.037 sport. The stances are at 1.275, 1.737, 1.484 and 1.478.
- `fitContact` moves only the arm and hand. To help it, this item may lean the spine 0.30 rad (chosen) and move the pelvis 0.13 m, which is the limit in `character-animation`. If the palm still misses the grip by more than 0.005 m, end as a miss.
- The arrival counts when the feet are within 0.05 m and 0.10 rad of the stance (chosen, small enough for the hand fit to hide). Fail after 6.0 s (chosen: 7.5 m at walking speed takes 4.1 s).
- Take a copy of the movement keys held at the press and ignore each until it is released, because `Controls` does not mark old keys. A new movement press, Space, an attack, Escape or damage cancels the walk on the same update and returns control. Another E does nothing. Escape also opens the map and pauses the game, as it does today, so the player closes the map before walking on.

### Access and the car-share choice

- A car in `keys` or `taken` goes straight to the handle. An owned car also needs its key card: `property.canDrive` is false when the card is lost, and the grip then refuses like a lock.
- An ungranted car opens the existing "Get keys · $12" and "Steal car" choice on arrival at the stance, not on the press. The tap and hold rules then work on every car. The front or rear choice is stored first. The dialogue takes focus, and `player-activity-state` refuses that focus while an action is active, so end the walking action, open the choice, and begin a new action when the player chooses. Escape closes it at no cost.
- "Get keys" is refused today with less than $12 or with an unpaid report. Test this when it is chosen, so the hand does not reach for nothing, and again at the grip. It charges $12 at the grip, in the same step that unlocks the door. A cancel before the grip costs nothing. `Connections.vehicle` now pays and then seats in one call, so split it into those two steps. After the grip the grant is saved, so a later blockage never charges twice.
- "Steal car" records the theft at seat contact. Call `perception.entry(car)` while the player still stands outside, because it samples their body and the door from there. Then call `Driving.enter`, then `state.access` with the returned witnesses. A fine and a report follow only if somebody saw it.
- `vehicle-keys-and-access` and `vehicle-theft-and-security` replace this choice when built. Until then every keyed car is unlocked by either choice, and these are locked: a car with no key (110 today), an owned car without its card, and any door locked through the framework. Unpaid reports refuse only "Get keys". Stealing and cars already owned still work. In custody there is no offer.
- A disabled car can still be entered. Today `operable` blocks entry in three places: once in `Driving.enter` and twice in `Connections.vehicle`. Drop all three and keep the one in `Driving.step`, which holds the brake.

### Entry timeline

Time 0 is arrival at the stance with access settled. `B` is the body travel time from the seat-height rule, 0.65 s for a car. Seat contact is `C = 0.50 + B`.

| Time | Car value | Event |
|---|---|---|
| 0 | 0 | `begin`. The free hand nearest the handle reaches. Right wins a tie. |
| 0.30 | 0.30 | `grip`. Check the lock. Charge, unlock, or refuse. |
| 0.30 to 0.60 | same | The leaf swings to its open angle with `smooth`. |
| 0.50 | 0.50 | `cross`. The near foot passes the sill. The player can no longer cancel. |
| C | 1.15 | `seated`. In one operation `Driving.enter` takes the car and moves the player to it, and the activity action commits the `driver` support and ends. Driving input works on the next update. The camera starts. |
| C + 0.10 | 1.25 | The hand takes the inner grip. |
| C + 0.15 to C + 0.45 | 1.30 to 1.60 | The leaf shuts. `latch` at the end. |
| C + 0.60 | 1.75 | `finish`. Hands are free for the wheel. |

The action must end at `seated`, not at `finish`, because `control` is refused while any action is active. The latch and the hands are then only animation, and the service itself hides the exit offer until `finish`. Likewise the exit action ends at `planted`. `player-controller.transfer` cannot do the seating: it needs clear standing room, and there is none inside a car.

The 0.30 s swing is the exit clip's span. The remaining times are chosen to overlap, so that the car answers 1.15 s after arrival.

**Slide across.** The first seat contact is on the passenger side. It is a body position inside the same action, not a passenger place in the game state. The hips cross from C + 0.20 to C + 0.80 while the hand shuts the leaf from C + 0.10 to C + 0.40. At C + 0.40 the hips have moved smooth(1/3) = 0.259 of 0.748 m, or 0.19 m, so the hand still reaches. The `seated` event for the driver's place, and with it driving, comes at C + 0.80 = 1.95 s for a car. A row with a console or a load between the seats sets `slide: false`, and that door is then unusable for the driver.

**Door already open.** If the leaf is at 0.5 of its swing or more, skip the reach. Finish opening it and start `cross` at 0.10 s, so C = 0.10 + B = 0.75 s.

**Driving off early.** The leaf keeps shutting if the car moves before the latch. It never opens again on its own.

### Seat height

Each front and rear passage gives a sill height `s` and each place a seated root height `r`, both above the ground at rest. The body travel is `B = 0.65 + 0.80 × max(0, s − 0.30)`, limited to 1.05 s.

The four current bodies use the root heights already in `Cabins`: `r = 0.12 + 0.79 × (roof − 1.46)`. New rows use the same formula until their cabin markers exist.

| Row | Roof | Seated root r | Sill s | B in | C | Style |
|---|---|---|---|---|---|---|
| `sport` | 1.462 | 0.122 | 0.22 | 0.65 | 1.15 | duck |
| `sedan` | 1.493 | 0.146 | 0.22 | 0.65 | 1.15 | duck |
| `hatch` | 1.603 | 0.233 | 0.22 | 0.65 | 1.15 | duck |
| `utility` | 1.812 | 0.398 | 0.24 | 0.65 | 1.15 | level |
| `minivan` | 1.73 | 0.333 | 0.30 | 0.65 | 1.15 | level |
| `pickup` | 1.96 | 0.515 | 0.457 | 0.776 | 1.276 | climb |
| `boxtruck` cab | 2.04 | 0.578 | 0.62 | 0.906 | 1.406 | two-step |

Sills of the four current bodies follow the bottom of today's door cut (0.22) and the higher utility sill in `tools/vehicles.py`. The minivan and cube van sills are chosen. The cap applies from s = 0.30 + 0.40 / 0.80 = 0.80 m.

The style follows from the numbers and is not stored:

- **Duck**, r below 0.30. The outer hand rests on the door top. The spine bends until the top of the head is 0.05 m below the roof edge, taken as roof − 0.105 from the current cut. The hips lead in, and the far foot follows.
- **Level**, r from 0.30, s up to 0.40. The hips slide sideways with at most 0.05 m of drop or rise. The head bends only as far as clearance needs.
- **Climb**, s above 0.40. The near foot plants on the sill from 0.50 to 0.70 s. The forward hand holds the pillar grip until seat contact. The body rises on that leg.
- **Two-step**, s above 0.55. The first foot plants on a step at 0.40 m, the second on the sill.

At exactly 0.30, 0.40 or 0.55 the lower style applies for `s` and `level` applies for `r`. A swinging foot clears the sill by at least 0.08 m, and a planted foot stays within 0.005 m. Suspension movement is included, because sill and seat are read from the live vehicle frame. A sill above 0.90 m has no passage for this item.

Getting out uses `B − 0.05`. From climb and two-step rows the player faces the cab, holds the pillar grip and steps down backwards.

### Getting out

Time 0 is the key press. `X = 0.35 + B − 0.05` is the moment both feet are planted, 0.95 s for a car.

| Time | Car value | Event |
|---|---|---|
| 0 | 0 | `begin`. Reserve the nearer door and landing. The hand leaves the wheel. |
| 0.15 | 0.15 | `grip` on the inner handle. |
| 0.15 to 0.45 | same | The leaf opens. |
| 0.35 | 0.35 | `cross`. The player can no longer cancel. |
| X | 0.95 | `planted`. Support moves from the seat to the ground. `Driving.park` stores the car and puts its walls back, so it runs here and not earlier. Walking input works. |
| X to X + 0.45 | 0.95 to 1.40 | The leaf shuts, pushed by the trailing hand, which lets go at X + 0.15. |

From the first leaf movement this gives 0.80 s to standing and 1.25 s to a flush door. The counted clip gives 0.30 + 0.50 = 0.80 and 1.25 s.

- **Which side.** Use the occupant's own door. If it is blocked, slide across and use the other one, which adds 0.60 s before the leaf opens. This is also the present left-then-right order.
- **Holding E** to 0.25 s asks for the other side. The leaf has moved smooth(1/3) = 0.26 of its swing, so it closes again over 0.15 s while the body slides. The other leaf opens 0.60 s after the threshold. If that side is blocked, the first exit simply continues.
- **Landing.** Aim 0.70 m outside the sill, which matches today's 1.61 m on a sedan (0.907 + 0.70). Along the car, start where the capsule clears the closing leaf: `h + √((L + 0.29)² − 0.70²)` = 0.32 for a front door, then try 0.30 and 0.60 m further back. The present first choice of 0.16 m stands inside the arc: √(0.70² + 1.08²) − 0.29 = 1.00 m from the hinge against a 1.129 m leaf.
- With a full opening, keep today's clearance tests: a 0.22 m radius sweep, 0.33 m standing radius, 1.79 m height and at most 0.40 m of height change. The sweep reaches 1.64 + 0.22 = 1.86 m from a sedan's centre line, so today it refuses any gap under 0.95 m. In a part-open exit, test the leaf at its own angle and the capsule along its path in place of that sweep. The 0.33 m standing test stays.
- Keep the test in `Cabins.exit` for people on foot: refuse a side where somebody stands up to 2.28 m from the centre line, from 1.47 m ahead to 0.69 m behind the landing. In a narrow gap, stop at the gap's edge.
- **Neither side clear.** Refuse on the press with "Stop where there is room by a door". The player stays seated and driving still works.
- **Above 0.55 m/s** a single E only brakes. `driving-controls-and-camera` owns that latch. Until it exists, set `drive.braking`, as today.

### Fast exit

- A second E press within 0.50 s of the first, inclusive, makes the exit fast. The window is chosen to fit a deliberate double tap and close before the feet are down.
- From the second press the remaining motion runs at 1.5 times speed (chosen). The player is planted at `p + (X − p) / 1.5` for a second press at `p`. For a car that is 0.667 s at p = 0.10, 0.70 s at p = 0.20 and 0.80 s at p = 0.50, against 0.95 s.
- The leaf stays open at its open angle. Walking or running input works at `planted`. Nothing closes the leaf until someone uses that door.
- A fast exit leaves the engine as it was. A normal exit asks the framework to switch it off.
- A fast exit keeps the side already chosen. A hold and a double press cannot both occur, since the first key must come up before 0.25 s for the second press to be a tap. If the first hold passed 0.25 s, a later press inside the window still makes that far-side exit fast.
- While moving, the first E brakes at once. A second E within 0.50 s arms a fast exit. It begins when handling reports `held`, or until that is built, when `drive.exitSpeed` is at most 0.55 m/s and `drive.braking` has cleared. A new W or S press before then disarms it.
- A press after 0.50 s is ignored until `finish`. During an exit today there is no offer at all, because `free()` in `main.ts` is false while `cabins.exiting` is set. The new provider must keep the exit offer, with the same key, for the 0.50 s window. There is no buffered re-entry.

### Doors, walls and tight spaces

- Test the leaf's swept area before the grip and on every update while it moves. Glass, walls, posts, people and vehicles all stop it.
- Let `g` be the clear gap outside the sill. With g of 1.09 m or more, the leaf opens to 1.14 rad. It reaches 1.129 × sin 1.14 = 1.03 m, plus a 0.06 m margin.
- With g from 0.74 to 1.09 m, the leaf opens to asin((g − 0.06) / L). For a front door this is 0.65 rad at 0.74 m and 0.79 rad at 0.86 m. The player turns sideways, and lands `g − 0.34` m outside the sill. The time does not change.
- Below 0.74 m the door is unusable. The stance alone needs 0.42 + 0.29 = 0.71 m plus 0.03 m.
- Parked cars within 40 m of pose A leave 0.66 to 1.16 m between them, median 0.91.
- A person inside the sweep gets 0.50 s to move, then the action uses the next door or reverses. The leaf pushes nobody.
- A leaf that meets something while closing stops 0.06 m short, waits up to 2.0 s, then stays ajar. Traffic treats an open leaf as part of the body, through the barriers used today.

### Locked doors

At the grip the handle moves 0.08 rad and returns over 0.12 s with one rattle. The leaf moves 0. Emit `contact`, then `refusal`, which ends the sequence as in `door-handling`. Show "Locked" for 1.5 s and return control 0.18 s later, at 0.48 s. Nothing is charged. Pressing E again tries the other door, and there is no limit on rattles. Each one is an event that `vehicle-theft-and-security` can count toward an alarm.

### Camera

- This item supplies the point the camera follows. Outside it is the player. From `cross` to `seated` it follows the body path. When seated it is the vehicle.
- At `seated` for the driver, call the hand-over in `driving-controls-and-camera`: yaw, pitch, distance and field blend over 0.50 s, and moving the mouse keeps the player's yaw.
- At `planted`, call its exit blend: distance and field over 0.35 s, with yaw kept.
- Until that item is built, do both blends here. Go from the current yaw, pitch and distance to the car's yaw, 0.31 rad and 7.15 m, the values `Driving.enter` sets today, then back to the saved distance. `Driving.enter` and `Driving.park` set the camera at once today, and driving pulls the yaw toward the car at its own rate. Both must leave the camera alone while a blend runs.
- Passenger and rear places keep the player's yaw and use the vehicle's near distance.
- With `prefers-reduced-motion: reduce`, cut at the same two events.

### Event order

- Normal entry: `begin, grip, cross, seated, latch, finish`.
- Slide: `begin, grip, cross, seated(passenger), latch, seated(driver), finish`.
- Locked: `begin, grip, contact, refusal`.
- Normal exit: `begin, grip, cross, planted, latch, finish`.
- Fast exit: `begin, fast, grip, cross, planted, finish`, or with `fast` later if the second press comes later.
- Cancel before `grip`: `begin, cancel`. After `grip`: `begin, grip, cancel, latch`.

## States and edge cases

States are `idle`, `walking`, `choosing`, `opening`, `crossing`, `seated`, `sliding`, `leaving` and `clear`. Every session has an actor, vehicle, passage, place and generation. A result from an older generation is discarded.

| Case | Result |
|---|---|
| Cancel while walking or choosing | Release the reservation. The player stands where they are. No charge. |
| Cancel between `grip` and `cross` | The hand lets go, the leaf shuts over 0.30 s and the player has control at once. |
| Blocked after `cross`, before `seated` | Reverse along the same path at the same speed. If the outside is now blocked too, finish into the seat. |
| Blocked after `cross` on the way out | Reverse into the seat. Driving works again. |
| Door locked while the player walks | Decide at the grip, not at the press. |
| Two actors want one place | The framework's first reservation wins. The other is refused before walking. |
| Vehicle moves faster than 0.30 m/s during the approach | Cancel. The offer returns when it stops. |
| Vehicle removed or streamed out | Cancel, stand the player at the last clear point, and charge nothing more. |
| Vehicle pushed after `cross` | Follow the live vehicle frame. Above 0.55 m/s, put the player in the seat if they are past half way, otherwise pass them to the falls in `physics-and-ragdoll`, and to `player-ragdoll-and-get-up` once it exists. |
| Player hit before `cross` | Cancel and give the body to the hit. After `cross` the seat protects them until `seated`. |
| Player knocked out or arrested | Release every reservation. The owner of that state places the body. |
| Hands full | No offer. `player-activity-state` refuses `enter` while the hands hold anything, in one hand or two. The player puts it away first. |
| Phone or map opened | The phone is refused while an action is active, so P does nothing until `seated` or `planted`. The map does open. Before `cross` it cancels. After it the game is paused and the motion continues when the map closes. Opening the phone while driving still brakes. |
| Vehicle on its side or roof | A door is usable if its sill is 0.90 m or lower and the landing is clear. Otherwise there is no offer. |
| Slope | The seat and sill use the tilted vehicle frame. The player's feet use the ground. |
| Travel or map jump | No animation. Use the instant path that `leave(true)` provides. `go()` in `main.ts` calls `cabins.cancel` first, and must call this service's `cancel` too. |
| Save during the action | The game saves no player position or seat today, and this item adds none. After a reload the player starts at the normal place. A grant bought at the grip and the car's stored position survive. A leaf's angle belongs to the framework record. |
| Frame rate | Use elapsed time. At 24, 30 and 60 Hz each event lands on the first update at or after its time. |
| This feature fails while starting | The feature host stops every feature and the map does not start. There is no fallback to the old entry. `setup` must therefore only register things, and must not load assets or read cars. |
| This feature fails in an update | The host releases it and every feature that requires it, and the rest continue. `teardown` must leave a valid player: before `seated` standing at the last clear point, after it in the seat. It clears the action, reservations and camera blend. E on a car then does nothing until the page is reloaded. |

An exit from a place with another occupant beside it never slides through that person. Only the own door is tried.

Tie-breaks between rules: `player-activity-state` can refuse any start. The lock decides before the obstruction test at the grip. Damage outranks cancel, and cancel outranks a double press received in the same update.

## Interfaces

Code goes in `src/things/vehicle-enter-and-exit/`, with tools in `tools/things/vehicle-enter-and-exit/` and assets in `public/assets/things/vehicle-enter-and-exit/`.

### Service

- `plan(actor, vehicle, want)` returns the ranked passages with path length, gap, open angle, style and a refusal reason. It changes nothing.
- `enter(actor, vehicle, {want: 'front' | 'rear' | placeId, run})`, `leave(actor, {side, fast})` and `cancel(token, reason)`.
- An unknown `want`, place or passage is an error, not a quiet refusal.
- `openDoor(actor, vehicle, passage)` stops with the leaf open and the hand on it. `enterOpen(...)` continues from there.
- `focus(actor)` gives the camera point.
- `subscribe(fn)` receives the events above with actor, vehicle, passage, place, side, gap and time. Events are queued and delivered after the update, so a slow listener does not hold up a seat change.
- `state(actor)` for tests and other features.

### What it uses

| Owner | Use | If it is missing |
|---|---|---|
| `interaction-arbitration` | Offers and the hold threshold | Built, required |
| `player-controller` | Approach, landing tests, `transfer` to a landing. Its owner is any string, so use `vehicle-enter-and-exit` | Built, required |
| `character-animation` | Hand, foot, seat and head targets | Built, required |
| `player-activity-state` | `begin`, `commit`, `finish` as owner `transport` | Built, required |
| `navigation` | `clear` for each leg of the path | Built, required |
| `perception` | `entry` for theft witnesses | Built. Falls back to `Connections.witnesses`, as today |
| `vehicle-framework` | Passages, places, leaves, locks, `reserve`, `commit`, `cancel` | Not built, required. No milestone here can start before its passages, leaves and locks exist. |
| `driving-controls-and-camera` | Camera blends and brake latch | The blends above and `drive.braking` |
| `vehicle-keys-and-access` | Locks and permission | The car-share choice |
| `vehicle-audio` | Handle, rattle, latch and slam sounds from events | Silent, as today |
| `driver-and-passenger-animations` | Everything after `finish` | The present seated pose |

`vehicle-framework` owns whether a place or leaf may change. This item owns when the player asks and what the body does. The framework has no rear hold or double press of its own and leaves both to this item.

### Hooks for later items

- `pull-driver-out`: `openDoor`, then `enterOpen`, plus the lock refusal event so it can offer the elbow.
- `bail-from-moving-vehicle`: when E is held 0.25 s above 0.55 m/s, emit `moving-hold` with speed, place and side. It may claim it and release the brake latch. Unclaimed, the car just brakes. Rows with `bail: false`, such as buses, never emit it.
- `bike-and-scooter-mounting`: the approach planner, seat contact and camera point accept a passage with no leaf.
- `crash-occupant-injuries`: `leave` accepts `rate` from 0.4 to 1.0 for a dazed exit, and `eject(place, velocity)` frees a place without a door.
- `restrained-and-escorted`: `enter` accepts an `escort` who works the leaf. `player-activity-state` refuses `transport` while the player is restrained, so that item must add the permission. A passage may set `inside: false`, so the back seat cannot be left from within.
- `driver-and-passenger-animations`: `seated` and `finish` say when each hand is free for the belt and wheel.
- `parked-vehicles` and `resident-model`: the same service works for residents, one session per actor.

### Text

Add English and French strings through `localized-text-system` for "Get in the back", "Get out", "Stop and get out", "Locked" and "No room by a door". Reuse `interaction.car.enter`, `interaction.car.exit`, `interaction.car.brake`, `connections.choice.get-keys-12`, `connections.choice.steal-car` and `cabins.notice.stop-where-there-is-room-by-a-door`. The last three have no French text yet, so add it.

### Moving old code

| Old behaviour | New owner |
|---|---|
| `Cabins.exit`, `exiting`, the exit part of `step`, 1.30 s park | `leave`. Walking works at 0.95 s and the leaf ends at 1.40 s. |
| `Cabins.resume` and the `enter` phase, commit at 1.05 s | `enterOpen` |
| `Cabins.start`, `advance`, `retreat`, `returning` | Unchanged until `pull-driver-out`. They move the leaf through the framework. |
| `Cabins.opening`, `doors`, `motors.openDoor` | Framework leaves with four part ranges |
| `Cabins.nearby` and `Driving.nearby` as offers | `plan`. `Driving.nearby` stays for its other callers. |
| `Driving.enter`: camera snap and player teleport | `seated` event. The function keeps the storage and handling changes. |
| `Driving.landing`, `park` | `plan` for exits. `park(travel = true)` keeps the instant path. |
| `Connections.vehicle` and `leave` | Choice, payment and theft stay. They are called at the stance, the grip and seat contact. The phone's home page also calls `Connections.vehicle` for a nearby car, and must call `enter`. |
| The `vehicle` provider in `src/main.ts`, lines 515 to 533 | This service's provider |
| A driver is the only occupant. `main.ts`, `Cabins.update` and the activity reconcile step all read `drive.car` | Milestone 5 adds a passenger place: the walker stops, the avatar is drawn in the seat, the camera follows the car, and reconcile keeps the `passenger` support. `player-activity-state` already accepts that role and its exit. |

- Files in `src/` that read the driven car, `cabins`, `openDoor` or `playerCar`: `cabins.ts`, `connections.ts`, `learning.ts`, `main.ts`, `motors.ts`, `neighbours.ts`, `picnic-view.ts`, `recovery.ts`, `repairs.ts` and `traffic.ts`. Under `src/things/`: `audio-mix-and-priorities`, `character-animation`, `crafting-system`, `damage-model`, `food-and-drink-items`, `game-clock`, `ground-material-behaviour`, `held-props-and-grips`, `inventory-and-ownership`, `junction-control-and-signal-timing`, `messaging-backend`, `night-light-rendering`, `perception`, `personality-traits`, `physics-and-ragdoll` and the reconcile step in `player-activity-state/live.ts`.
- Tests that build or read these: in `tests/`, `city-life`, `driver-return`, `environment-state`, `free-roam`, `junction-control-and-signal-timing`, `phillip-exit` and `resident-model` (`.test.mjs`), and the browser scripts `play`, `driver-contact-play`, `driver-opening-play`, `driver-return-play` and `driver-interrupt-play`. In `src/things/`, `ground-material-behaviour/tyres.test.mjs`, `player-controller/ownership.test.mjs`, `physics-and-ragdoll/cars.test.mjs` and `physics-and-ragdoll/falls.test.mjs`.
- Scripts to check in `tools/things/`: `audio-mix-and-priorities/routes.mjs`, `crafting-system/probe.mjs`, `ground-material-behaviour/check.mjs`, `inventory-and-ownership/property.test.mjs`, `junction-control-and-signal-timing` (`live.test.mjs`, `frames.mjs`, `cases.mjs`), `navigation` (`interiors.mjs`, `city.mjs`, `check.mjs`), `perception` (`coverage.test.mjs`, `check.mjs`), `physics-and-ragdoll/cars.mjs` and `player-activity-state/owners.mjs`. These lists come from a text search, so repeat it before Milestone 8.
- Checks 3, 4 and 8 of `vehicle-framework`, and check 5 of `driving-controls-and-camera`, assume an instant seat or a choice at the press. `driving-controls-and-camera` also says a key held since before the seat does nothing. Here a movement key first pressed after the grip does count at `seated`. Change their fixed waits to the events `seated`, `planted` and `finish`.
- Saved keys, `taken` entries, the wallet and parked positions keep their format. `src/things/physics-and-ragdoll/cars.ts` already saves the parked positions when a car is entered or stored. No save migration is required.

## Coverage

- All 6,663 parked cars in the current map: 1,681 sedans, 1,673 utilities, 1,701 hatchbacks and 1,608 sports cars. 6,553 have keys. The other 110 are on raised decks, and get a locked door once the framework gives them an ID.
- Four doors on each of the four bodies, so 16 leaves. Two-door rows list only front passages, and a hold there acts as a tap.
- `minivan`, `pickup` and `boxtruck` ship as rows and lab boxes. Their city models come from `vehicle-catalogue`. A sliding rear door is a leaf with a slide axis: 0.75 m of travel in the same 0.30 s.
- Moving traffic uses the same doors for the pulling flow and for the driver coming back.
- Vehicles the player builds (`car.build`, from `crafting-system`) are open frames with no door. They keep today's instant seat, with no choice.
- Buses, trains, bikes and scooters are not covered here.
- Waterloo and Kitchener use the same rule. Nothing is placed by hand. The audit tool reads every parked vehicle in the loaded data, reports both cities separately, and lists each vehicle with no usable front passage. A vehicle blocked on both sides is valid and has no offer.

## Art direction

- The doors must look like the car's own doors. Cut each GLB into body, four leaves and glass along the seams drawn by `tools/vehicles.py`. The front seam is at 0.209 and the rear seam is at `back − 0.691`. Today's shader cuts at 0.18, which leaves a 0.029 m strip on the body. The leading seam is drawn at `front + 0.234`, which is −0.959 sedan, −1.031 utility, −0.883 hatch and −1.056 sport, but every hinge is at −0.92. Cut the leaf at the drawn seam and keep the hinge at −0.92. Up to 0.136 m of the leaf then lies ahead of the hinge and turns inward, so hide that part behind the jamb and check it on the sport.
- An open door shows a real edge. Add a jamb, an inner door card with a pull and an armrest, and a black seal. Use at most 350 triangles per leaf, so 16 × 350 = 5,600 for all four bodies. Colours come from vertex colours, with no new textures.
- The leaf keeps the paint, dirt, snow, window tint and damage of its car. No seam may show when shut.
- The pickup and cube van need a pillar grip and a visible step. The two-step row's step is 0.40 m high and at least 0.20 m deep.
- Budget: at most four vehicles with an open or moving leaf within 60 m. Each draws one body's triangles, up to 14,552, plus 4 × 350. Four cost 4 × 15,952 = 63,808 triangles. With body, glass and two leaves of two materials each, that is 6 draws per vehicle and 24 in all. Beyond the fourth, the farthest settled leaf is drawn without its jamb and card.
- Beyond 40 m leaves drop the jamb and card.
- New asset: `leaves.glb`, meshopt-compressed, at most 0.40 MB. At most 1.5 MB of extra GPU memory for index ranges and jambs.
- Approved reference: the present `sedan.glb`, `utility.glb`, `hatch.glb` and `sport.glb`, whose outline, paint and seams must not change, and the exit clip for the pose at the open door.

## Milestones

```json
[
 {"title":"Walk to the right door and try the handle","goal":"Plan passages from live data, walk to a stance outside the door swing, grip the handle, cancel cleanly and rattle a locked door. An unlocked door then uses the present choice and instant seat, so cars stay usable."},
 {"title":"Front doors, in and out","goal":"Play the full driver entry and exit on all four bodies with the car-share choice, payment, theft and seat transfers at the named events."},
 {"title":"Camera hand-over","goal":"Follow the body through the door and blend to and from the driving camera with no cut, including the fallback blend and reduced motion."},
 {"title":"Both sides, tight stalls and blocked doors","goal":"Slide across the seats, choose the far side with a hold, open part way in narrow gaps and reverse when something blocks the way."},
 {"title":"Rear doors and the hold","goal":"Cut and hinge the rear leaves, add the first passenger place to the game, and seat the player in the back when E is held for 0.25 s."},
 {"title":"Fast exit","goal":"Turn a second press within 0.50 s into a quicker exit that leaves the door open, and arm it while the car is still braking."},
 {"title":"Seat heights from sports car to cube van","goal":"Add the duck, level, climb and two-step styles with rows for minivan, pickup and cube van in the lab."},
 {"title":"Every vehicle on the map","goal":"Audit all parked vehicles in Waterloo and Kitchener, move the old callers and tests over, connect later hooks and meet the budgets."}
]
```

## Acceptance checks

### Setup

These checks were worked out from code and data. None has been run, but poses A, C and T were visited in the game at revision `d59661e5`: each is clear and grounded, and its player and wide views show the student and the car. A and C show "Get in car" today. Every check also needs the framework's passages, which are not built.

- **Fixture.** Milestone 1 calls `registerCapture('vehicle-enter-and-exit', …)`. `grant` must buy access through `city.state.access`, because adding the ID to `keys` alone is refused with "Car access costs $12". The options are `lock`, `grant`, `seat`, `speed`, `leaf`, `row`, `reserve` and `barriers` with start and end times. It also parks unrelated actors, which the harness does not do. `observe` returns the event list, stance, leaf angles, support, wallet and camera point. The same options are offered to browser scripts as `walk.entryLab.reset(place, options)`.
- **Harness case.** `device: "desktop"`, `viewport: [960, 600]`, `when: "2026-06-16T12:00:00-04:00"`, `sky: "Clear"`, `seed: 317`, `wait: ["game", "fonts", "terrain", "pose"]`. Each run has clean storage and the default $45 wallet. It steps at 1/60 s. An input at tick n acts on update n + 1. A tap is `KeyE` down at tick 0 and up at tick 3. Press choices with `Digit1` and `Digit2`.
- **Browser script.** The harness stops on a page reload, cannot travel, has one step size and replaces the performance clock. Checks that need one of those, or the map, use a script with `walk.freeze`, `walk.step`, `walk.go` and real keys. Other frame rates and exact time limits use a Node test.
- Times are from key down unless stated. Allow ±0.02 s on events, one update plus rounding, and ±0.10 s on walking.
- **A**: feet at (255.994, 7.439, −245.413), yaw −1.0804, pitch 0.18, boom 4.85 m. This is the left side of the utility `257.45/-246.19/1`, which stands at yaw 0.490. In its axes the player is at (−1.650, 0.000).
- **C**: feet at (254.025, 7.381, −244.020), yaw 2.0573, pitch 0.18, boom 4.85 m. This is the left side of the sedan `252.57/-243.25/0` at yaw −2.655, local (−1.650, 0.000).
- **T**: feet at (250.496, 7.553, −244.296), yaw −2.567, pitch 0.18, in the gap between that sedan's right side and the sport `250.09/-242.19/3`. Across the sedan the centres are 2.689 m apart, so the gap is 2.689 − 0.907 − 0.920 = 0.862 m. In the sedan's axes the player is at (1.341, 1.894), and forward is yaw −2.655. The aim point (1.177, 0.033) is atan(0.164 / 1.861) = 0.088 rad to the left, giving −2.567. The sport's point lies on the other side of the gap, further from the view centre. `Driving.nearby` refuses this place because 1.894 is over 1.66 m, so there is no offer here today.
- **Wide** is a `fixed` camera 8 m east, 9 m up and 8 m south of the starting feet, looking 0.7 m above them, with `angles: [0.785, 0.633]`. Harness cameras always have a 56° field. It is at (263.994, 16.439, −237.413) for A, (262.025, 16.381, −236.020) for C and (258.496, 16.553, −236.296) for T.

### Checks

1. Milestone 1, player view, A with a grant. Tap E. The feet move on the first update after the key. The stance is at local (−1.385, 0.446), world (256.438, −245.144), which is √(0.265² + 0.446²) = 0.519 m away. Starting and stopping cover 0.29 + 0.19 = 0.48 m in 0.50 s, and the rest takes 0.02 s, so arrival is at 0.52 s. The palm is within 0.005 m of the handle 0.30 s later, at 0.82 s.
2. Milestone 1, wide view, A with all doors locked. Tap E. At arrival + 0.30 s there is one 0.08 rad handle movement, a leaf angle of 0 and "Locked". Events are `begin, grip, contact, refusal`. At arrival + 0.48 s holding W moves the player. The wallet stays at $45.
3. Milestone 1, edge case, A. Hold W, tap E, and keep W down. The walk to the door continues. Release W and press it again at 0.30 s. The walk ends on that update, no reservation remains and W moves the player. In a browser script repeat with Escape at 0.20 s. The walk ends and the map opens. Escape again closes the map, and a new press of W moves the player.
4. Milestone 2, player view, C without a grant. Tap E. Arrival is at 0.53 s (0.544 m) and the choice opens there. Press `Digit1` for "Get keys". Measured from the choice: $45 at 0.25 s, $45 − $12 = $33 at 0.30 s, leaf at 1.14 rad at 0.60 s, `seated` at 1.15 s, `latch` at 1.60 s, `finish` at 1.75 s. Hold W from 1.00 s. The car's speed is above 0 by 1.25 s.
5. Milestone 2, wide view, then exit from check 4 after stopping. Tap E. The leaf starts at 0.15 s, is open at 0.45 s, the feet are planted at 0.95 s and the leaf is flush at 1.40 s. The landing is 0.70 m outside the sill, at local (−1.607, 0.32). Hold W from 0.80 s: the player moves on the first update after 0.95 s. The leaf never comes within 0.29 m of the capsule's centre.
6. Milestone 2, edge case, A without a grant. In a browser script, cancel the choice with Escape: the dialogue closes, the map stays shut, $45, no grant, no theft. Enter again, choose "Get keys" and press Escape at 0.40 s: the map opens. Close it: $33, a saved grant, a shut door and a standing player. Enter once more: no choice and still $33. In a fresh run choose "Steal car". One "Car theft" incident is recorded, at `seated`, and with nobody in sight there is no fine. With $11 or an unpaid report, "Get keys" is refused before the reach and "Steal car" still works. Repeat all four bodies at 24, 30 and 60 Hz in a Node test.
7. Milestone 3, player view, A with a grant. Tap E, then send `look` with x = −420 at tick 4, which turns the camera 1.68 rad to yaw 0.600. Turning first would put the car behind the view and remove the offer. Record position and yaw on every update from 0.5 s before `seated` to 1.0 s after. The yaw ends at 0.490 ± 0.01 rad, 0.50 s after `seated`. The distance ends at the driving value: 7.15 m with the fallback or 6.95 m with `driving-controls-and-camera`. A smoothstep peaks at 1.5 times its mean speed, so for the fallback distance no 1/60 s step exceeds (7.15 − 4.85) × 1.5 / 30 = 0.115 m.
8. Milestone 3, wide view, exit at A. The distance blend starts at `planted` and ends 0.35 s later, and the yaw stays within 0.01 rad. The followed point never moves more than 0.10 m in one update.
9. Milestone 3, edge case, A. Send a `look` input during the entry blend: the yaw belongs to the player from that update and distance still finishes. In a browser script with `prefers-reduced-motion: reduce`, there is one cut at `seated` and one at `planted`.
10. Milestone 4, player view, T with a grant. Tap E. The right stance is 1.448 m away along the car, so arrival is at 0.50 + (1.448 − 0.483) / 1.93 = 1.00 s. The path to the left door is about 5.6 m, longer than 1.448 + 1.544 = 2.99 m, so the right door wins. The leaf stops at asin(0.80 / 1.129) = 0.79 rad and stays at least 0.05 m from the sport. After arrival, the passenger seat is taken at 1.15 s and the driver's at 1.95 s.
11. Milestone 4, wide view, T continued. Put a cylinder of radius 0.25 m and height 1.8 m at the sedan's local (−1.64, 0, −0.48) and tap E. The player slides across, opens the right door after 0.15 + 0.60 = 0.75 s and lands 0.862 − 0.34 = 0.52 m outside the right sill. This side is refused by today's sweep, so it also proves the new part-open test. End the cylinder's time, enter again and hold E for 0.30 s from the driver's seat. The player again leaves on the right.
12. Milestone 4, edge case, A, seated. Put cylinders at local (±1.64, 0, −0.48). Tap E: refused on that update, and W still drives. Remove them. Tap E and add the left one at 0.40 s, after `cross`. The body reverses to the seat. In a Node test put an active encounter resident where the left cylinder was: the player leaves on the right. In the plan test set the gap to 1.09, 1.08, 0.74 and 0.73 m. Expect fully open, part open, part open and unusable.
13. Milestone 5, player view, A with a grant. Hold E for 0.40 s. At 0.25 s the target changes to the rear, after at most 0.20 m of travel. The rear stance is at local (−1.385, 1.737). Only the left rear leaf moves, and the player ends in the left rear seat. The support is `passenger`, `drive.car` is unset, the avatar is visible and W does not drive the car. Tap E: the player leaves by the left rear door.
14. Milestone 5, wide view, A. Open the left rear and left front leaves together in the lab. All four edges are visible, no body strip wider than 0.01 m is left in an opening and no leaf passes through another. Close them and compare with a capture taken before opening: at most 0.1% of the car's pixels differ by more than 8 of 255.
15. Milestone 5, edge case, A. In a Node test on the real resolver, releases at 0.24, 0.25 and 0.26 s, stepping at 1/100 s, give front, rear and rear. In the harness, releases at ticks 14 and 16 give front and rear. With both rear seats reserved, a hold gives the driver's seat. With the rear locked and the front open, a hold rattles the rear door.
16. Milestone 6, player view, A, seated. Tap E at 0 and 0.20 s with W and Shift held from 0.30 s. `planted` is at 0.20 + 0.75 / 1.5 = 0.70 s. The leaf stays at 1.14 rad for the next 10 s and the player runs from the update after 0.70 s.
17. Milestone 6, wide view, A continued. Walk back and tap E. The open leaf skips the reach, so `seated` comes 0.75 s after arrival and the door then shuts. In a browser script, leave the door open, use `walk.go` to the framework's pose B until the car is streamed out, and return. The door is still open.
18. Milestone 6, edge case, A, seated. Second presses at ticks 30 and 31, 0.500 and 0.517 s, give a fast and a normal exit. Then set speeds of 0.551 and 0.55 m/s: one tap brakes at the first and exits at the second. At 8 m/s, two taps 0.20 s apart brake, and the fast exit begins on the update when the brake latch clears. Repeat with W pressed before the stop: no exit.
19. Milestone 7, player view, A with each row's lab box in place of the utility. Tap E. After arrival, `seated` is at 1.15 s for the four cars and the minivan, 0.50 + 0.65 + 0.80 × 0.157 = 1.276 s for the pickup, and 0.50 + 0.65 + 0.80 × 0.32 = 1.406 s for the cube van.
20. Milestone 7, wide view, same runs. The styles are duck, duck, duck, level, level, climb and two-step in table order. Swinging feet clear the sill by 0.08 m, planted feet move at most 0.005 m, and the head stays 0.05 m from the roof edge. The pickup and cube van exits face the cab. `planted` is at 0.95, 1.076 and 1.206 s for a car, the pickup and the cube van.
21. Milestone 7, edge case, plan test. Sills of 0.30, 0.40, 0.41, 0.55, 0.56, 0.80 and 0.90 m give body times 0.65, 0.73, 0.738, 0.85, 0.858, 1.05 and 1.05 s. 0.41 is the first climb and 0.56 the first two-step. 0.91 m has no passage.
22. Milestone 8, player view. In each of Waterloo and Kitchener, use a browser script and take from the audit the usable keyed car with the first ASCII key for each body. Stand 1.65 m left of its centre, or on the right if the left is blocked, facing it with pitch 0.18. Enter, drive 5 m, exit normally, enter again and exit fast. All complete with one parked copy, one grant and no actor or place left reserved.
23. Milestone 8, wide view and data. The audit visits every parked vehicle. For today's map that is 1,681 + 1,673 + 1,701 + 1,608 = 6,663, and 6,663 − 110 = 6,553 keyed. Each has two front results of open, part open or blocked with a reason. The aim is that at least 95% of keyed cars have one usable front door. Counting parked neighbours only, 90 cars have less than 0.74 m on both sides. Attach the list of the rest and wide captures of the first five.
24. Milestone 8, edge case. Run every test named in the migration list with its new event waits. In browser scripts start an entry, then in separate runs reload after the grip, use map travel, arrest the player and remove the car. After the reload the player is at the normal start, with the grant and $33. In a Node test make this feature's `update` throw while walking and again while seated: the player ends standing, then seated, and other features keep updating. No run leaves a held place, an extra charge, a hidden player or a camera blend.
25. Milestone 8, performance on Ralph. At A with ordinary simulation and a browser script, 30 s after loading, measure 600 updates idle, then 600 with four leaves moving. The service adds at most 0.05 ms idle and 0.35 ms active at the 95th percentile (chosen, within the 1.0 ms allowed to the framework over its measured 5.4 ms). Record a baseline first. On another Mac today, one whole update at A took 50.6 ms (55.1 at the 95th percentile) and one render 30.3 ms (35.6), with 1,128 draws and 4.64 million triangles. It adds at most 24 draws and 63,808 triangles in place of the four instanced cars, and allocates nothing per idle update.
26. Milestone 8, detail. View the utility at A with its left front leaf open from (236.31, 12.51, −212.23), 40 m away and 6 m above the ground, looking at it. Lower views at 40 m on that side are inside buildings. Capture with and without the jamb and card. Within the car's outline the mean difference is at most 6 of 255, and the outline itself moves by no more than 1 pixel.

## Out of scope

- Dragging out or fighting a driver, and breaking a window: `pull-driver-out`.
- Jumping from a moving vehicle: `bail-from-moving-vehicle`.
- Keys, fobs, lock rules, hot-wiring and alarms: `vehicle-keys-and-access` and `vehicle-theft-and-security`.
- Belts, steering, mirrors and other seated actions: `driver-and-passenger-animations`.
- Bikes, scooters, buses and trains, and climbing onto roofs or cargo beds.
- Trunks, hoods and cargo doors, including the cube van's rear door.
- City models of the minivan, pickup and cube van: `vehicle-catalogue`.
- Door sounds, which this item only triggers.
