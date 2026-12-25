# Hanging from ledges, shimmying and dropping safely

## Summary

When the student catches a ledge that cannot be climbed yet, they hang from it by both hands instead of missing it. While hanging, A and D move them hand over hand along the edge and around its outside corners, a press toward the wall or Space climbs up when there is room, and a press away lets go. Walking slowly off an edge with at least 2.30 m of air below makes the student turn, lower themselves over it and hang before dropping. The hanging feet are 2.00 m below the edge, so the drop is 2.00 m shorter than stepping off. Grip drains the shared stamina level and the hands slip at zero. The item extends [Ledge grabbing and mantling](ledge-grab-and-mantle.md).

## References

Web research was finished on 24 December 2026. Entries marked as extracts were seen only through search results.

* Chomiuk and others, [GRIP-6 study](https://doi.org/10.3390/jfmk10040427), Journal of Functional Morphology and Kinesiology, 2025, read through the summary at [Dead hang statistics](https://deadhangs.com/dead-hang-statistics/), updated 2 November 2026. Before training, 25 people with a mean age of 20.4 years held a passive bar hang for 55.3 s on average. This sets how long a full grip lasts.
* LondonParkour, [Turn to drop roll](https://londonparkour.com/tutorials/turn-to-drop-roll/), page footer 2026. Take the order: hang facing the wall, look for the landing, push away and drop.
* Parkour Tualatin, [Wall](https://www.pktualatin.com/wall), undated, extract only. Lowering is a climb-up in reverse. Take the lowering pose.
* Gamer Guides, [Uncharted 4 movement and navigation](https://www.gamerguides.com/uncharted-4-a-thiefs-end/guide/introduction/gameplay/movement-and-navigation), 7 December 2020. The movement stick alone moves the character along ledges.
* StrategyWiki, [Mirror's Edge controls](https://strategywiki.org/wiki/Mirror's_Edge/Controls), undated, extract only. Forward climbs, left and right shimmy and crouch lets go. This item uses the away direction instead, because crouch belongs to crouch-and-sneak.
* GTAForums, [Jumping and climbing mechanics](https://gtaforums.com/topic/504191-jumping-climbing-mechanics/), undated, extract only. Players miss a shimmy in GTA V and ask for a drop into a hang.
* Epic, [Player Movements in Fortnite Creative](https://dev.epicgames.com/documentation/en-us/fortnite/player-movements-in-fortnite-creative), 26 August 2025. A mantle fails past half of maximum fall damage, which became the ledge spec's 9 m fall limit.
* [Ledge grabbing and mantling](ledge-grab-and-mantle.md) supplies lips, the plant, the climb and test sites. [Jumping, falling and landing](jump-and-landing.md) supplies landing grades and damage.

**No footage was timed for this spec.** Every movement time below is chosen. The builder must frame-count the three core actions in the milestone that delivers them, as checks 5, 11 and 17 describe.

## Player experience

The player jumps for a high edge under a low ceiling. The hands slap the edge, the body swings in and settles, and the student hangs from slightly bent arms. Holding D moves the right hand, then the hips, then the left hand, over and over, and carries on around the corner of the building. Where there is open space above, a press toward the wall or Space pulls them up. A press away opens the hands and they fall straight down.

The player walks to the edge of a flat roof. The student turns around, folds over the edge, slides the legs down and hangs. Letting go of the key in the first fifth of a second makes them step back. The camera swings around to show the wall unless the player is moving it. Only a second, deliberate press climbs, moves or drops.

Running or jumping off an edge, and stepping off kerbs, docks and low walls, stay as today.

About seven seconds before the hands slip, the arms shake and the breathing gets loud.

In a good version the hands stay fixed to the real edge while the body moves under them. In a bad version the hands slide or the body glides sideways.

## Behaviour and numbers

Heights are metres above mean sea level when given as positions. Movement runs at 120 Hz, so one step is 1/120 s. "Chosen" marks a value with no measured source. The curve s(a, b, x) is the usual smoothstep of x between a and b, held at 0 before a and at 1 after b. Terms are those of the ledge spec, except that the offset o is given here as a positive distance outside the lip.

### The hang

| Quantity | Value | Source or reason |
|---|---|---|
| Feet below the lip | 2.00 m | Wishlist, "about two metres". |
| Capsule centre outside the lip | 0.36 m, or the collision wall face plus 0.30 m if that is more | The ledge spec's plant point and its 0.01 m wall gap. Building walls are 0.105 m thick outside the footprint in `physics.ts`, so roofs use 0.405 m. A flush box keeps 0.36 m, with a 0.07 m gap. |
| Palms | 0.22 m either side of centre, 0.04 m past the edge | Ledge spec. |
| Shoulder to palm | 0.561 m of a 0.652 m arm | Derived. The shoulder is 1.464 m above the feet and rises 0.05 m in a hang, so the lip is 0.486 m above it. The hand is 0.28 m ahead. √(0.486² + 0.28²) = 0.561 m, which is 86% of the arm and leaves the elbows slightly bent. At 0.405 m it is 0.585 m, or 90%. |
| Least height of the lip above the floor under the hang | 2.30 m | Chosen. It leaves 0.30 m of air under the feet. |
| Least rise at the catch | 1.00 m | Chosen. An ordinary jump under a 2.30 m lip has a rise of at least 2.30 − 0.975 = 1.325 m, so this only excludes catches from a nearby higher place. |
| Shortest lip | 0.50 m | Ledge spec. |
| Shallowest top | 0.08 m | Chosen. It holds four fingers. |
| Steepest slope along or across the lip | 10° | Chosen. The wall by Environment 3 rises 0.045 m per metre, or 2.6°. |

On a sloping lip the body height follows the lip height at the capsule centre, and each hand uses its own height.

The capsule at the hang must be clear of everything except the lip's own support, and also clear along the path to it. The lip must be bare by the ledge spec's rule, so a rail prevents a hang. The wall below the lip may be missing, as under a canopy.

### When a catch becomes a hang

Ask the ledge provider first. If `choose` accepts a lip, the student mantles as the ledge spec says and never hangs.

If `choose` refuses every lip, take the refused lips whose reason is `blocked`, `person`, `shallow` or `steep`. Keep those that pass every hang rule in the table and the ledge spec's reach, angle, shift, movement and fall limits. Choose by the ledge spec's score. A lip refused as `blocked` because something is on the lip itself, or because the way to the plant point is blocked, stays refused. Only a blocked standing point or a blocked way up can become a hang.

The catch then runs as follows.

1. **Plant, 0 to 0.10 s.** This is the ledge spec's plant without change, including its turn, sag and palm contact.
2. **Settle.** The feet move from the plant height to 2.00 m below the lip along s(0, 1, x). It takes 0.25 + 0.25 × clamp((d − 0.2) / 0.8, 0, 1) seconds, where d is the size of the height change in metres. That is 0.25 s at 0.2 m or less and 0.50 s at 1.0 m or more. The times are chosen so that the arms visibly take the weight.
3. **Hang.** The body sways once, 0.03 m out and back over 0.60 s, then only breathes. The sway is only drawn and does not move the capsule.

A catch after a fall of 9 m or more still fails, by the ledge spec's rule. A successful catch resets `launchY`, also by that rule.

### Walking off an edge

The lowering starts when all of these are true on one solving step.

* The student is on the ground with at least 5% stamina, and `can('jump', {owner:'walker', hands:1})` agrees. The ledge item's `grab` query cannot be used, because `player-activity-state/live.ts` refuses it on the ground.
* Movement input exceeds 0.1, the `run` input is false, and the ground speed is at most 2.10 m/s. The limit is chosen to include today's 1.93 m/s walk and exclude the planned 3.0 m/s jog.
* The capsule centre is within 0.10 m of a lip on the inside and the movement carries it toward the lip.
* The lip passes the hang rules and stands at least 2.30 m above the first floor or water surface below the hang point. That floor is searched straight down from the hang point.
* The hang capsule and the lowering path are clear, and no person is within 0.40 m of the hang point.

If any of these fails, the student steps off as today. Shift sets `run`, and so does a touch stick pushed past 0.91 of its travel, so a full stick steps off.

The lowering takes 1.20 s, or 144 steps, which is chosen. Let q be time divided by 1.20 s.

* The centre moves from 0.10 m inside the lip to the hang offset along s(0, 0.30, q). The table uses 0.36 m. At 0.405 m, steps 24, 36 and 60 give 0.194, 0.368 and 0.405 m.
* The feet sink 2.00 m along s(0.30, 1, q). The fastest sinking is 1.5 × 2.00 / 0.84 = 3.57 m/s.
* The body turns 180° by the side of the lip nearest the current heading along s(0, 0.50 s, t), and ends facing the wall. An exact tie turns left.
* If the walk meets the lip at an angle, the hang point is the nearest point of the lip, moved along it by at most 0.25 m to fit both palms.

| Step | Centre outside the lip | Feet below the lip | Turn |
|---|---|---|---|
| 0 | −0.100 m | 0 m | 0° |
| 24 | 0.168 m | 0 m | 63° |
| 36 | 0.326 m | 0 m | 117° |
| 60 | 0.360 m | 0.148 m | 180° |
| 80 | 0.360 m | 0.605 m | 180° |
| 120 | 0.360 m | 1.714 m | 180° |
| 144 | 0.360 m | 2.000 m | 180° |

These curves were stepped in a script. While the feet are below the lip, the capsule clears a flush wall by 0.070 m and a building wall by 0.010 m. The drawn torso folds forward over the top by up to 60° between steps 30 and 78 and straightens by step 104, which brings the shoulder within 0.652 m of the palm at step 78. Both palms are down by step 80. Before that the weight rests on the shin and hip. The script assumed a 0.36 m offset, a hip 0.917 m above the feet and a 0.56 m torso, so check the fold on the real skeleton, also at 0.405 m.

Letting go of the movement keys, or reversing, during the first 0.20 s takes the student back to the starting point and heading in 0.20 s. After step 24 the lowering always finishes in a hang.

### Keys while hanging

Holding A or D shimmies along the lip. A fresh press toward the wall, or of Space or `#jump`, climbs up. A fresh press away from the wall lets go.

* "Fresh" means pressed after the hang started. Every key already down when the catch or the lowering began does nothing until it is released. The key that lets go is also dead until it is released, because it would otherwise steer the fall and turn the body.
* `Controls.tick` samples keys once per drawn frame, so at 30 frames per second a press lands on a multiple of 4 steps. Latch a press until a solving step reads it, so that a short tap is not lost.
* A and D follow the screen. Take the camera's right direction and the body's right direction. If their dot product is at least 0, D moves to the body's right, and otherwise to its left. W and S work the same way with the camera's forward and the wall's inward direction, so W climbs when the camera looks at the wall and drops when it looks away from it. If the size of a dot product is under 0.26, which is within 15° of square, use the values for a camera behind the student.
* The meaning of a key is fixed when it is pressed and lasts until its release, so turning the camera never reverses a shimmy.
* A stick counts as toward or away only within 30° of straight and beyond 0.5 of its travel, and as along the lip beyond 0.3. It must return inside 0.3 to count as fresh. These values are chosen so that a thumb sliding sideways cannot drop the student.
* If two actions arrive on one step, the drop wins over the climb and the climb wins over the shimmy.
* A press during the plant or settle is kept and acts on the first hang step. A climb or drop pressed during a shimmy cycle acts when that cycle ends, at most 0.533 s later. A drop pressed during a corner acts when the corner ends.
* Shift, crouch, aim and item keys do nothing while hanging.

### Climbing up

The climb test runs again at the press, using the ledge spec's standing point, clear space and `person` rules. If it passes, the item calls `begin` for the rest of a mantle that is already planted. With a rise of 2.00 m the ledge spec's T is 0.40 + 0.15 × 1.87 / 2.17 = 0.529 s, or 64 steps. The plant uses 12 of them, so the climb takes 52 steps, or 0.433 s.

If it fails, the drawn student pulls up 0.08 m and sinks back over 0.30 s with a short breath. No text is shown.

### Letting go

The hands open on the same step and the student falls straight down from rest. `launchY` becomes the feet height at that step. The `airOrigin` in `readMotion()` is the same stored value. Also clear `mantle`, set `grounded` to false and set `lastGround`, `lastJump` and `catchUntil` to −1, so that no late jump is possible. The landing, its grade, its damage and the roll then follow the jump spec. The released lip cannot be caught again until the student has landed. Another lip can, with a fresh Space press.

| Lip above the floor | Stepping off | After hanging |
|---|---|---|
| 2.30 m | 2.30 m, 8.53 m/s, crouched landing | 0.30 m, 3.08 m/s, soft |
| 3.23 m | 3.23 m, 10.10 m/s, hard | 1.23 m, 6.23 m/s, crouched |
| 10.90 m | 10.90 m, 30 points of damage | 8.90 m, 16.77 m/s, hard, no damage |
| 11.10 m | 11.10 m, 30 points | 9.10 m, 30 points |
| 14.10 m | 14.10 m, 60 points and down | 12.10 m, 60 points and down |

Speeds come from √(2 × 15.8 × drop). A hang prevents injury only for lips between 9 and 11 m, and lowers the damage band between 12 and 14 m and between 18 and 20 m. It never makes a deadly height safe.

### Shimmy

One cycle moves the student 0.30 m in 64 steps, or 0.533 s. The mean speed is 0.5625 m/s and the peak is 0.844 m/s. Both are chosen, for reach and visible effort.

* Within a cycle the body moves by 0.30 × (u − 0.5 × sin(2πu) / 2π) metres, where u runs from 0 to 1. The body never stops between cycles.
* The leading hand lifts and lands over steps 0 to 24. The trailing hand does the same over steps 32 to 56. Each lifts 0.05 m, which is chosen to clear a coping. At every moment at least one hand is on the edge.
* A script of this cycle gave a longest arm of 0.616 m against the 0.652 m limit. At the 0.405 m offset it becomes 0.638 m.
* While the key is held a new cycle starts as one ends. Releasing the key finishes the current cycle, so both hands are always planted at rest. Pressing the other direction starts the opposite cycle after the current one.
* If less than 0.30 m is free, the cycle covers the free distance in the same 64 steps. A free distance under 0.05 m, with a tolerance of 0.000001 m, counts as none.

**Ends.** The body stops where the outer palm is 0.03 m from the lip's end, which puts the centre 0.25 m from it. It also stops 0.01 m before any contact with a wall, post, pipe or person, and before any part of the lip that breaks the hang rules. At a stop the leading hand feels along the edge once over 0.40 s and returns, so that the player can tell an end from a missed key.

Two lips that meet within 0.02 m in height and position and within 10° in direction count as one lip. A drop of more than 0.02 m is an end.

**Outside corners.** At a corner that turns away from the student by 60° to 120°, a held direction key carries on around it. The corner takes 128 steps, or 1.067 s, for a 90° turn, and changes in proportion to the angle. With the hang offset o, the centre starts 0.25 m before the corner and o outside the first face, and ends 0.25 m past it and o outside the second. It follows a quadratic Bezier curve whose control point is where the two offset lines cross, with the parameter u − sin(2πu) / 2π. The body turns over steps 16 to 112. Each hand moves twice, in 24 steps each time: the leading hand from steps 0 and 68, first to 0.05 m past the corner, and the trailing hand from steps 36 and 92, first to 0.10 m before it, or 0.05 m at a building.

Measure clearance to the collision wall, which is rounded at a building corner. At o = 0.36 m a script gave 0.293 m from the centre to a box corner, which clears the 0.29 m capsule by 0.003 m, and a longest arm of 0.590 m. At a building the same curve would enter the 0.105 m wall, so move the control point out to 0.495 m from both faces. The centre then stays 0.403 m from the corner, which clears the wall by 0.008 m, and the longest arm is 0.638 m. For other angles move the control point outward until the capsule clears, and refuse the corner if an arm would pass 0.652 m. If the whole path or the second hang point is not clear, the corner is an end.

**Inside corners** are ends, which is chosen.

### Grip and stamina

Grip is the shared stamina level, from 0 to 100%.

* Hanging, settling, and lowering after the palms land drain 2% per second. A full level lasts 50 s, a little under GRIP-6's mean of 55.3 s, because a thick edge is harder to hold than a bar.
* Shimmying and corners drain 5% per second in total, which is chosen. A full level gives 20 s, or 20 × 0.5625 = 11.25 m.
* Climbing up from a hang costs 10% once, which is chosen.
* A new hang needs at least 5%. That is 2.5 s of hanging, and is chosen. Below 5% a catch that needs a hang is refused with the reason `tired`, and walking off an edge steps off as today. Ordinary mantles are not affected.
* A climb is always allowed. If less than 10% is left it takes what there is.
* From 15% downward the forearms and shoulders tremble at 7 Hz. The size grows in a straight line from 0.3° at 15% to 1.5° at 0%. The breathing starts at 15% and quickens from one breath in 1.5 s to one in 0.7 s. At 2% per second the warning lasts 7.5 s. The palms do not move.
* At 0% the student slips on that step. The fingers open and the fall follows the rules under Letting go. A slip during a shimmy or a corner also happens at once.

Until sprint-and-stamina exists, use the same private level that carry-heavy-objects describes. It refills by 10% per second after 1.0 s without drain and draws no meter. From 0% it is full after 1.0 + 10.0 = 11.0 s.

### Camera

The follow camera keeps its distance and smoothing. During a lowering it turns to look at the wall. The yaw moves by the shorter way along s(0, 0.80 s) from step 36. It starts only if the player gave no look input in the previous 0.50 s, and any look input during the turn stops it for good. The game stores no time for look input today, so record it in `Chase.rotate` and, for the arrow keys, in `Controls.tick`. If the turn is stopped, the ordinary camera boom may shorten against the wall. A catch never turns the camera. Pitch never changes. Ask control-and-comfort-options for a setting that turns this off. Its spec has only a reduced-motion rule and a vehicle `recentre` today, so until then reduced motion skips the turn.

## States and edge cases

* `plant` starts at a catch that needs a hang, and becomes `settle` after 12 steps and then `hang`.
* `lower` starts at a walked edge. It becomes `return` on a released or reversed key before step 24, and otherwise `hang` at step 144. `return` ends in standing after 24 steps.
* `hang` leads to `shimmy`, `climb` or `release`.
* `shimmy` leads to another cycle, `corner` or `hang`. `corner` leads to `shimmy` or `hang`.
* `climb` belongs to the ledge item and ends in standing. `release` belongs to the jump item and ends in falling.

**One timeline for a catch.** The press opens the reach. On the catch step `gripAccepted` is sent, the press is used up and the stamina drain starts. `planted` follows 12 steps later, then `hangStarted` when the settle ends. A refused reach sends `gripMissed` once, as today. The choice between mantle and hang is final on the catch step, even if a blocking person then leaves.

**One timeline for a lowering.** `loweringStarted` is sent on step 0. No `edgeLeave` is sent if `mantle` is set on that same step. The flight's `observe` would then publish a false `gripAccepted`, because the owner becomes `climb`, so it must skip that event for a lowering. The return ends with `loweringCancelled`. Otherwise the drain starts at step 80 with `planted`, and `hangStarted` is sent on step 144. The held walking key is dead from step 24 until it is released.

**One timeline for a release.** On one step the state ends, `launchY` is set, `released` is sent with its cause, and the jump item owns the body.

**Interruptions.** Each of these is tested at the start of every solving step, in this order.

1. **Teleport, travel, arrest, death or a new owner of the body.** The hang is cancelled without a fall. The new owner sets the pose.
2. **Knockdown, an explosion or a hit that costs 10 points or more.** The hands open. Set `vx`, `vy` and `vz` to the path velocity and call `phys.bodies.falls.playerDown()`. The 10 points are chosen. Fists and bites do 20 today, and shoves and slips 10.
3. **A weaker hit.** The student stays, flinches for 0.30 s and loses 5% stamina. Both are chosen. Broken glass, at 5 points, is the only listed one today.
4. **The lip breaks, vanishes or moves more than 0.02 m in one step from its support.** Release with cause `lost`.
5. **Something solid pushes into the capsule.** A shimmy or corner goes back to where its cycle began, over the steps already used. In a hang, if the overlap lasts longer than 0.10 s, release with cause `blocked`.
6. **Stamina reaches 0%.** Release with cause `slip`.

An interruption during a lowering before step 80 is a fall from the current feet height, with no hands on the edge.

Hits are read from the `resolved` events of `damage.subscribe`. An ordinary hit does not knock the student down today, so this item adds that rule. `falls.ts` records the student's position as the safe one, which would be in mid-air, so give it the last supported ground position. Cars cannot hit the student until struck-by-vehicle exists.

**People.** Residents and other people never use this item. Today `main.ts` lines 773 to 777 push the student away from people within about 0.8 m of the feet height, which would slide a low hang off its lip. That function must return at once while `mantle.hold` is true. A person standing on the edge above does not hurt the hands, but blocks the climb with reason `person`. A person in the way of a shimmy is an end. A drop onto a person below is handled like any fall.

**Water.** The water surface counts as the floor. The swim rules take over on entry.

**Moving supports.** The hang follows a support that moves at up to 0.5 m/s, as the ledge spec allows. Above that speed the hands let go with cause `moving`.

**Hands.** A two-handed or heavy item refuses the hang and the lowering, so the student steps off as today. A small held item is hidden for the hang and shown again after the landing or climb, as in a mantle. A hang cannot start with the phone open, because movement is refused then. The phone, the map and map travel can be opened during a hang, because `can()` does not check the body for them. Travel cancels the hang. Voice calls are not built.

**Walls, doors, floors and glass.** Indoor lips use the active room's own barriers and level. A lip in one room can never be caught from another. A shimmy stops at a closed or open door that touches the path. Whole glass is solid. When a pane under the hands breaks, its lip is lost. The search for the floor below stays on the loaded level or stairwell. If no floor is found within 30 m, the lowering does not start.

**Streaming.** Physics tiles are 256 m wide and have no pin call. Keep a copy of the lip record, as the ledge item does, so that an unloaded lip stays held. When a tile under the student is missing, `ready()` in `player-controller/safety.ts` already stops the controller. Before a lowering, ask `ready()` for the hang point too. If it is false, the student waits at the edge for up to 0.25 s, with the edge acting as a wall, and then the lowering does not start and the student steps off when `ready()` allows it. A result that arrives after the student has moved more than 0.25 m or started anything else is ignored.

**Pause, menus and slow frames.** Pausing freezes the state and the stamina. The map pauses the game. The phone does not, so the grip keeps draining behind it. Opening either, or losing focus, releases every key, which leaves the student hanging and never drops them. Several solving steps in one drawn frame give the same result as one step in each frame.

**Weather, time and season.** None of them changes the grip or the times. This is chosen.

**Saves.** Nothing is saved. A reload during a hang starts at the game's normal starting place. If a later item saves the position, it must store the last supported ground position.

**Failure to start.** An error in a feature's setup stops every feature and the map, so this item cannot fail alone there. Its setup must skip a bad lip with one warning, and needs a Node test. The feature host does not guard code that runs inside the solver. Wrap each solver callback of this item in its own `try`. On an error, log it once, release the student with cause `error` and turn only this item off for the session. The ledge item then refuses a blocked edge and walking off steps off. An uncaught error in `update()` would make the host remove this item and everything that requires it.

## Interfaces

Code goes in `src/things/ledge-hang-and-shimmy/`. Use `choose.ts` for the pure catch and lowering rules, `motion.ts` for the lowering, settle, shimmy and corner paths, `grip.ts` for the stamina use, `pose.ts` for the body layer, `qa.ts` for the test controls and `thing.ts` for registration. The feature requires `ledge-grab-and-mantle`, `player-controller`, `jump-and-landing`, `player-activity-state`, `character-animation`, `damage-model` and `physics-and-ragdoll`.

The ledge item is not built yet. This item starts after it. Its milestone 1 delivers `mantleInput` and the box lips at F, and its milestone 2 delivers the roof and shelter lips.

### Provided

* `hang.state()` returns the phase, lip id, position along the lip in metres, facing, the free distance to each side, whether a climb is possible and why not, and the cause of the last release.
* `hang.begin(source, side)` starts a hang on a lip or on a source that another item supplies. `hang.release(cause)` ends it.
* `HoldSource` is the shape of such a source. It has an id, ordered hold points or a line, a hand width, a body offset, the facing, a revision and the optional flags `twoSided`, `climbable` and `stepped`. With `stepped`, a cycle moves from one hold point to the next, for gaps of 0.20 to 0.45 m.
* `hang.path(source, from, direction)` is pure and returns the next cycle or the reason that it ends.
* `onHang(listener)` publishes `loweringStarted`, `loweringCancelled`, `planted`, `hangStarted`, `shimmied`, `cornered`, `ended`, `climbRefused`, `climbed` and `released`. Each event has the session, step, lip id, position, feet height and stamina. Listeners only record and return. An error in one is logged and does not stop the others.
* `hang.load()` returns the support id, the load point and the force, which is 75 kg × 9.81 = 735.75 N downward. The point is midway between the palms. If the feet rest on the same support, it is below the body centre, because the palms and feet then pass on the outward turning force too.

The following items use these.

* **playground-play** gives monkey bars as a `stepped` and `twoSided` source, and may set a body offset of 0 m for hands above the head.
* **fence-climbing** leaves sideways movement along a fence top to this item and can use `hang.path`. It keeps its own body pose, rails and spikes. Its spec gives a fence hang no stamina cost.
* **storage-and-shelving-home** offers `load(unit, newtons, point)`. This item calls it with the values of `hang.load()` on every step of a hang on such a unit, once that function exists. With the feet on the unit the turning force is 735.75 × 0.36 = 264.9 N·m. That spec's own 183.9 N·m at 0.25 m already tips a loose bookcase, and the lip is then lost. Its tallest units, at 2.02 and 2.05 m, are under 2.30 m, so this needs a taller unit or a lower floor beside it.
* **wall-scramble**, **tree-climbing** and **climb-onto-vehicles** can call `hang.begin` with their own sources.
* **player-voice-efforts** replaces the breaths by listening to these events.

### Needed from others

* **ledge-grab-and-mantle:** `near`, `choose` with its reasons, `begin` for an already planted mantle, and `onMantle`. Its spec does not promise the refused lips with their blocked volume, so this item adds a `refused` list to the result of `choose` and an `afterRefusal` hook that runs before the refusal is returned.
* **jump-and-landing:** `registerGrip` accepts one provider, so this item never registers one. Add a `release(feet)` call that sets `launchY`, and stop `observe` from publishing `gripAccepted` for a lowering, both in `flight.ts`. A release from a hang keeps the current flight number.
* **player-controller:** a check before the support is dropped at an edge, inside the 120 Hz commit, and movement by a managed path as in the ledge item. Change `step.ts` and `controller.ts`.
* **player-activity-state:** the ledge spec's `mantleInput` intent, widened to the hang phases. Walking, running and jumping stay refused.
* **sprint-and-stamina:** `drain(owner, percentPerSecond)`, which returns a release, `level()` from 0 to 100, and `spend(owner, percent)`. It has no spec yet. The carry-heavy-objects spec asks for the first two, and `spend` is new here. Until then share one private level with carry-heavy-objects. The `stamina` slot in hud-core-readouts belongs to sprint-and-stamina.
* **character-animation:** `playLayer` exists. Use kind `recovery`, `loop: true`, because other layers end with their clip, and a sweep that ignores the lip's own support. Keep one revision and move the palms with `setTargets`, because a changed revision stops the layer as `stale`.
* **traversal-markup:** lips with change signals. It has no spec yet, so use the ledge item's `ledges.ts`.
* **third-person-camera:** a request to turn the yaw that look input cancels. Until then change `city.cam.yaw` directly.

Each change comes with the tests of the item it changes.

### Who decides

The ledge item decides first between mantle and hang. At a walked edge this item decides before the jump item's departure. The jump item owns landing, fall damage and roll. A release by damage-model or physics-and-ragdoll beats every input on the same step.

### Existing code and tests

`player.mantle` stays the public sign that the student is on a ledge. During every phase of this item it is set, with a new field `hold: true`. Move `mantle.start` forward on each step so that its age stays 0.10 s. The ledge spec lists every reader of the field. These need attention here.

* `recovery.ts`, `food-and-drink-items/live.ts` and `tables.ts`, `held-props-and-grips/orders.ts` and `physics-and-ragdoll/throws.ts` refuse their actions while it is set, and `player-activity-state/thing.ts` reports `climbing`. Both suit a hang.
* `life.ts` draws the mantle pose from the elapsed time. It must skip that block when `hold` is true and let this item's layer draw the body. It also hides the foot shadows, which is right for a hang.
* `main.ts` line 735 selects the controller's own movement only when no mantle is set. The ledge item already changes this branch, and the hang uses the same managed path. The snap at line 887 already skips a mantle.
* `physics-and-ragdoll/falls.ts` line 221 clears the field. It must call `hang.release` as well, through the cancel call that the ledge item adds.
* `movement-test-courses/sites.ts` and `thing.ts` report the field. No course edge that I read is 2.30 m high, so none should start a lowering. Run all of the courses again.
* `jump-and-landing/qa.ts` line 110 advances a mantle with the old tick. It must advance the managed path.

The ledge spec's checks 7 and 8 walk off shelters and a flat roof, where the lip can be 2.30 m or more up. From milestone 2 on they must hold Shift for the step off. Its check 17 drops off a box 1.741 m high and needs no change. The jump item's `high-falls.mjs` releases the student in the air or runs, so it should not lower. Rerun it.

## Coverage

The item adds no objects. It works on every lip that the ledge item or traversal-markup supplies, in Waterloo, Kitchener and indoors. These counts come from Node scripts on the game's collision world, and not from a run of the game.

* **Low buildings.** 178 buildings are at most 3.60 m high, and 177 of them have an edge at least 2.30 m above the ground. Only those with a real flat top give a lip. The ledge spec finds 27 of them. The main example is building 894436107. Its edges are 8.00, 3.04, 8.00 and 3.05 m long and stand 2.54 to 2.67 m above the ground, with four outside corners.
* **Bus shelters.** There are 23. At the long shelter used by the ledge spec the lip is 2.108 m above the ground at the back, which steps off, and 2.402 m at the front, which lowers.
* **Retaining walls.** A scan of campus on a 0.5 m grid without building footprints found these floor steps of 2.3 m or more: 8 open crossings, all on the wall by Environment 3, and 248 with a rail or wall at the top, where nothing happens. None is higher than 6 m.
* **High boxes.** 85 box ledges have a side at least 3.6 m above the ground beside it, and 79 of them have the size of a parked car. No box ledge has its highest side between 2.3 and 3.6 m. The census must list all 85.
* **Blocked edges.** The census must count the lips that a jump can reach but a mantle cannot finish. Undersides of stairs, canopies and mezzanines are the likely places.
* **Indoors.** Stairwells and mezzanines count wherever the room supplies a lip without a rail.

`tools/things/ledge-hang-and-shimmy/census.mjs` prints every lip with its id, height above the floor, length, corners, whether walking off lowers there, and the reason for each refusal.

## Art direction

The move is careful, heavy and a little awkward. In the normal camera the hang must read from its outline alone.

**Hang.** The palms and fingers lie on the top with the heels on the corner, by the ledge spec's 0.01 m and 3° limits. An 86% reach with two equal segments leaves an inside elbow angle of 2 × arcsin(0.86) = 119°. Take the final angle from the contact fit. If a wall is there, the balls of the feet rest on it with the knees bent by 25°. Otherwise the legs hang loose. The head looks up at the hands and turns toward a held key.

**Lowering.** The student turns with one hand reaching for the edge, sets a shin on it, folds forward and slides down, by the limits of check 19.

**Shimmy.** The hips lag the shoulders by 0.10 s and swing by up to 4°. The feet step on the wall when there is one. These sizes are chosen.

**Slip.** Both hands open on one solving step. The arms trail upward for 0.20 s of the fall.

**Sound.** Use the ledge item's hand sounds by surface at 60% level for each shimmy hand. Add a cloth slide of 0.5 s for the lowering, a scrape for the shoes on the wall at most once in 0.4 s, a short breath for a refused climb and the tired breathing. Milestone 4 makes the recordings, at most 0.5 MB in total, in `public/assets/things/ledge-hang-and-shimmy/`.

**Detail and budget.** The item adds no mesh, texture, light, particle or draw call, so its triangle and texture memory budgets are 0 and 0 MB, and it needs no reduced version. Render the hang beside the ledge spec's plant pose at site H.

## Milestones

```json
[
  {"title":"Hang from an edge that cannot be climbed","goal":"Turn a blocked catch into a plant, settle and hang, with climbing up when there is room, dropping on a fresh away press, the reset fall height, the shared grip level and the test controls."},
  {"title":"Walk off an edge into a hang","goal":"Turn and lower the student at edges 2.30 m or higher at walking speed, with the early return, dead held keys, the camera turn and normal step-offs for running, low and railed edges."},
  {"title":"Shimmy along edges and around corners","goal":"Move hand over hand with A and D by screen direction, stop at ends and obstructions, and carry on around clear outside corners."},
  {"title":"Show the weight and the tired grip","goal":"Draw the hang, lowering and shimmy with palms fixed on the real edge, and add trembling, breathing, the slip and the surface sounds."},
  {"title":"Finish interruptions, touch and city coverage","goal":"Handle hits, broken, blocked and moving edges, streaming and touch, supply the hooks for later items, list every lip in the city, rerun the old callers and meet the cost limit."}
]
```

## Acceptance checks

### Setup for every check

None of these checks has been run in the game. Sites H and HC, the shelters and checks 6, 7, 9, 13, 23, 24, 26 and 27 also need milestone 2 of the ledge item. Milestone 1 supplies `tools/things/ledge-hang-and-shimmy/check.mjs`, which takes a milestone number and an absolute output folder outside the source. It uses the ledge spec's setup: muted Chrome on Ralph at 640 × 400 pixels and device scale 1, a fresh profile, `?qa`, `when: '2026-06-16T12:00:00-04:00'`, `seed: 138` and `sky: 'Clear'` through `prime` and `settle`, then `player.teleport` to the exact feet. Wait for `walk.things.ready`, the student body, the terrain and the named lip. Start with zero velocity, 100 health, empty hands and 100% stamina.

**Test controls.** Milestone 1 delivers `walk.hangTest` in `qa.ts`, present only with `?qa`. It places the student at a named site, places and removes static boxes at F, sends keys at chosen solving steps through the real input rules, sets the camera yaw and the stamina level, advances whole solving steps, and returns a trace of feet, heading, phase, lip, palms, stamina and events. It keeps residents and vehicles 30 m away unless a check places one. It draws a named camera that does not follow the player's aim. Milestone 5 adds a breakable lip, a timed blocker, a moving box, a placed person, a delayed `ready()` answer and a cost timer.

Positions are east, height and south in metres. Yaw is in radians, forward is (−sin yaw, −cos yaw), and pitch is 0.18 rad. Local positions at F are added to (588.2, −2.1355, 172.3). Allow 1 step on times, 0.005 m on heights, 0.01 m on positions and 0.1% on stamina, unless a check says otherwise. Take the normal player view and the wide view at the start, at each phase change and at the end. Wide cameras have a 55° vertical field of view.

| Site | Start | Yaw | Lip | Wide camera, then look-at |
|---|---|---|---|---|
| F, blocked box | local (0, 0.0055, −0.40) | 0 | local height 2.600, face at local z = −1 | (595.2, 3.8645, 177.3), (588.2, −1.1355, 170.3) |
| T, tall box at F | on top, local (0, 10.900, −1.60) | 3.1416 | local height 10.900, same face | (607, 8, 184), (588.2, 7, 172.3) |
| H, flat roof, building 894436107 | on top, (56.158, 8.330, −353.372) | 2.1883 | 8.330, at (55.465, −352.880), on the footprint edge | (55.71, 8.78, −346.92), (55.18, 7.65, −352.68) |
| HC, corner of the same roof | reached from H | | corner at (57.78, −349.62) | (64.0, 9.0, −344.0), (57.9, 6.9, −350.0) |
| B, wall by Environment 3 | on top, (−65.150, 224.597), on the local ground | 1.9856 | 5.287, at (−66.065, 225.000) | (−69.21, 5.07, 230.00), (−66.31, 4.28, 225.00) |
| A, wall by Modern Languages | on top, (−51.500, 5.152, 103.480) | 0 | 5.152, at 103.14 m south | (−48.50, 6.35, 98.49), (−51.50, 4.85, 102.89) |

The box at F has its centre at local (0, 1.30, −2) and half size (3, 1.30, 1). A slab above it has its centre at local (0, 3.40, −2.10) and half size (2.80, 0.20, 0.90). The slab leaves 3.20 − 2.60 = 0.60 m of room on the top, so nobody can stand there. It starts 0.20 m behind the front and side edges, so both are bare for check 12. The box at T has its centre at local (0, 5.45, −2), half size (3, 5.45, 1) and no slab.

The wide cameras for F, H, B and A come from the ledge spec. The camera for HC is new and untested. If something blocks it, move it toward its look-at point to the first clear place and record that place.

### Checks

1. **Milestone 1, blocked catch.** At F press Space at step 0 and step 24. The feet have risen 5.55 × 0.2 − 7.9 × 0.2² = 0.794 m, so the rise is 2.600 − 0.0055 − 0.794 = 1.8005 m. Expect `gripAccepted` on step 24, no mantle, and `planted` on step 36. The feet then sink from local 0.7995 to 0.600 m, which is 0.1995 m and takes 0.25 s, or 30 steps. Expect `hangStarted` on step 66 with the feet at (588.2, −1.5355, 171.66), heading 0 and stamina 100 − 42 / 120 × 2 = 99.3%. Both views show two raised arms and no foot on the ground.

2. **Milestone 1, letting go.** From the end of check 1, with the camera at yaw 0, press S for 2 steps. Expect `released` with cause `drop` on that step. The ground there is at local 0.0086 m, so the fall is 0.5914 m and takes √(0.5914 / 7.9) = 0.2736 s, which lands on step 33 after the press at 4.32 m/s. The landing is `soft` and the health stays 100. Press Space 5 steps after a second release from the same hang. The same lip is not caught.

3. **Milestone 1, climbing up.** From the end of check 1 press W for 2 steps. Expect one `climbRefused` with reason `blocked` and unchanged feet. Remove the slab and wait 60 steps. The student keeps hanging. Press W again. Expect standing 52 steps later at (588.2, 0.4645, 170.96), which is local 2.600 m high and 0.34 m behind the face, and 10% less stamina than at the press. Repeat with Space and expect the same. Then repeat check 1 without the slab. Expect an ordinary mantle and no hang event.

4. **Milestone 1, limits.** Feed the pure rules in `choose.ts` directly. Lips 2.299 and 2.300 m above the floor, rises of 0.999 and 1.000 m, tops 0.079 and 0.080 m deep, slopes of 10.1° and 10.0°, lips 0.499 and 0.500 m long, stamina of 4.9% and 5.0%, and falls of 9.000 and 8.999 m are refused at the first value of each pair and accepted at the second. A rail on the lip is always refused. No accepted mantle is ever changed into a hang.

5. **Milestone 1, catch against footage.** Find at least three clear hangs from a jump in Uncharted 4 or Mirror's Edge at 60 frames per second or more. Record links, timestamps, frame rate and the frames of hand contact and rest. Compare the median with the 0.35 s from contact to rest in check 1. If it differs by more than 0.10 s, change the 0.25 s settle term and rework checks 1 and 12.

6. **Milestone 2, lowering from a roof.** At H hold W. The student walks 0.75 m to the trigger point 0.10 m inside the edge. Count steps from `loweringStarted`. Expect offsets of 0.194 m at step 24 and 0.405 m from step 60, the table's heights at steps 24, 60, 80 and 120, `planted` on step 80, `hangStarted` on step 144 and no `gripAccepted` or `edgeLeave`. The feet are then at (55.135, 6.330, −352.646), which is 0.405 m outside the lip and 2.00 m below it, with heading −0.9533. The capsule never enters the building's wall. Keep W held for 120 more steps and expect no climb and no drop. The camera has turned by 180° between steps 36 and 132. In a second run, moving the mouse on step 40 stops the turn there.

7. **Milestone 2, shorter fall.** After check 6 release W and press the key that points away from the wall. The ground is 2.553 m below the lip at the ledge spec's site. Expect a fall of 2.553 − 2.000 = 0.553 m, 32 steps and 4.18 m/s, with a soft landing. Allow 0.05 m and 2 steps for uneven ground. Repeat from the start with W and Shift held. Expect no lowering, a fall of 2.55 ± 0.1 m and a crouched landing.

8. **Milestone 2, retaining wall.** At B hold W until `hangStarted`. Expect the feet near (−66.395, 3.287, 225.145), and the two palms at different heights that follow the slope of 0.045 m per metre. Release W and drop. The ground is at 2.060 m, so the fall is 1.227 m, 48 steps and 6.23 m/s, with a crouched landing. Stepping off the same place with Shift falls about 3.227 m at 10.10 m/s and lands hard. Allow 0.05 m and 2 steps.

9. **Milestone 2, edges that do not lower.** At A hold W. The lip is 1.807 m above the ground, which is under 2.30 m. Expect no hang event and an ordinary step off. At H release W 12 steps after `loweringStarted`, and in another run 23 steps after. Both return the student to the trigger point in 24 steps with `loweringCancelled`. Released 25 steps after, the student ends in a hang. Set the stamina to 4.9% and hold W at H. Expect an ordinary step off.

10. **Milestone 2, damage.** At T hold W, wait for the hang, then release W and drop. The ground is at local 0.0086 m, so the fall is 10.900 − 2.000 − 0.0086 = 8.8914 m. Expect 128 steps, 16.76 m/s and 100 health. Raise the box and the student by 0.200 m. The fall is then 9.0914 m, and the health ends at 100 − 30 = 70. Step off the first box with W and Shift held. The fall is about 10.89 m and the health ends at 70.

11. **Milestone 2, lowering against footage.** Find at least three controlled lowerings in the same games or parkour lessons, at 30 frames per second or more. Compare the median time from the first turn to rest with 1.20 s. If it differs by more than 0.25 s, change the duration, scale the step table and rework checks 6 to 10.

12. **Milestone 3, along an edge and around a corner.** From the end of check 1 set the stamina to 100% and hold D for 768 steps, with the camera at yaw 0. The corner starts 3.00 − 0.25 = 2.75 m away. That is 9 cycles of 0.30 m and one of 0.05 m, so 10 × 64 = 640 steps, and the corner takes 128. Expect `cornered` on step 768 with the feet at local (3.36, 0.600, −1.25), which is (591.56, −1.5355, 171.05), and heading 1.5708. Stamina is 100 − 6.4 × 5 = 68.0%. The capsule stays at least 0.29 m from the corner, and at least one palm is on the edge on every step.

13. **Milestone 3, real roof corner.** After check 6 release W, set the stamina to 100% and hold the key that moves toward the corner at HC. The hang is 4.00 m from it, so the corner starts after 3.75 m. That is 12 cycles of 0.30 m and one of 0.15 m, or 832 steps, and the corner ends on step 960, 8.0 s after the press. Expect the feet near (58.219, 6.330, −349.434), heading 0.613 and stamina 60.0%. Allow 0.03 m and 65 steps, because the walk can meet the edge slightly to one side.

14. **Milestone 3, blocked edge.** After check 8's hang, hold the key that moves south. Outdoor barriers block the hang from between 225.375 and 225.500 m south along the lip. The lip runs 0.9153 m south for each metre along it, so the free way is 0.375 / 0.9153 = 0.410 m to 0.500 / 0.9153 = 0.546 m, less the 0.01 m gap. Expect one full and one shortened cycle, a stop 0.40 to 0.54 m from the start after 128 steps, one `ended` event and no overlap with any barrier.

15. **Milestone 3, screen directions.** At F hang with the camera at yaw 0, 1.30, 1.5708, 1.85 and 3.1416. Press D for one cycle and then W. The size of the dot product of the wall's inward direction and the camera's forward is |cos yaw|, which gives 1, 0.267, 0, 0.276 and 1. D moves to the body's right at 0, 1.30 and 1.5708 and to its left at 1.85 and 3.1416. W tries to climb at the first three and drops at the last two. Turn the camera by 3.1416 while D is held at yaw 0. The direction does not change until D is released.

16. **Milestone 3, ends.** At F place a post with its centre at local (1.50, 1.30, −0.70) and half size (0.10, 1.30, 0.30), and hold D from the middle. Its near side is at 1.40 m, so the centre stops at 1.40 − 0.29 − 0.01 = 1.10 m. That is 3 full cycles and one of 0.20 m, or 256 steps. Remove the post. Place a wall that blocks the second face at the corner. The student stops with the centre 0.25 m from the corner, at 2.75 m. Tap D for 2 steps from the middle. Exactly one cycle of 0.30 m plays.

17. **Milestone 3, shimmy against footage.** Find at least three clear shimmies in Uncharted 4 or Mirror's Edge at 60 frames per second or more. Count the frames of five whole cycles each. Compare the median with 0.533 s. If it differs by more than 0.10 s, change the cycle time, keep the hand steps in proportion and rework checks 12 to 16 and the stamina rules.

18. **Milestone 4, the grip runs out.** At F set the stamina to 16.0% during a hang and send no input. At 2% per second it reaches 15% after 60 steps, when the trembling and the tired breathing start, and 0% after 960 steps. Expect `released` with cause `slip` on step 960 and a soft landing 33 steps later. With no other drain the level starts to rise 120 steps after the slip and is full 1,320 steps after it, when the private level is in use. The trembling is clear in the normal view at 5%, and both arms trail upward during the fall.

19. **Milestone 4, hands and body.** Repeat checks 1, 6, 8, 12 and 13 with close cameras 1.2 m to each side of the hang at lip height, looking along the lip. Each planted palm is 0.04 ± 0.01 m past the edge, within 0.01 m of the drawn surface, and moves less than 0.005 m between drawn frames. No finger, knee or head point is more than 0.01 m inside anything. The palm layer is never dropped by the contact fit. Trembling at 1% leaves the palms within the same limits.

20. **Milestone 4, sound.** Record the events, the surfaces and the audio mix for checks 1, 6, 13 and 18. Each hand sound falls within one step of its contact, at steps 24 and 56 of a cycle, and uses the surface in the lip record. A refused climb plays one short breath. The breathing starts at 15% and stops within 1.0 s after the landing. No sound plays twice for one contact.

21. **Milestone 5, interruptions.** At F, during a hang, a shimmy and a corner, do each of the following in its own run. Do the same at steps 12 and 70 of a lowering, without the slab, from local (0, 2.600, −1.60) at yaw 3.1416. Break the lip, push a blocker into the body for 0.05 s and for 0.20 s, deliver hits of 5 and of 20 points, teleport, and lose browser focus. For the hits call `model.contact('player', 'environment', 'impact', {zone: 'systemic', impact: {mass: 3840, speed: 0.625, down: false}})`, with 2.5 for 20 points, as `high-falls.mjs` does. Expect the results listed under Interruptions, at most one `released` event, no leftover hand pose, no body inside the box and a working jump 2.0 s after landing. The 0.05 s block and the lost focus leave the student hanging. At T, let the test control answer false to the hang point's `ready()` question for 0.20 s, which only delays the lowering, and for 0.40 s, which prevents it. Do not use `regions.suspend`, because lip and floor share one tile and the whole controller would stop.

22. **Milestone 5, touch and frame rate.** Repeat checks 1, 2, 3, 6 and 12 with the touch stick and `#jump`, and again while drawing at 30, 60 and 120 frames per second. Hold the stick at 0.8 of its travel in check 6, because more than 0.91 counts as running. Presses land on steps that are multiples of 4 at 30 frames per second and 2 at 60, so press on multiples of 4 and hold for at least 4 steps. All solving-step results are then the same at each rate. Moving the stick from full right to 50° below right during a shimmy does not drop the student.

23. **Milestone 5, reduced and full detail.** Hang at H, freeze the pose and draw it from the normal and the wide camera, once with `courtDetail.full` and `ground.surfaces.full` on and once with both off. Draw the first case twice as a control. No pixel may differ by more than 1/255 in any channel, beyond what the control pair differs by. Report a difference that also exists without the student to the owner of the surroundings.

24. **Milestone 5, city census.** Run `census.mjs`. It must list the edges of all 27 low flat roofs that the ledge item accepts, all 23 shelters, the 8 open crossings at Environment 3 and all 85 high box ledges, each with accept or a reason. For every accepted lip the real solver must lower the student from 1.0 m inside, hang and drop with no overlap. The front of the long shelter lowers and its back does not. No course edge lowers. Attach the output, and draw three accepted lips other than H and B from the normal camera.

25. **Milestone 5, old callers.** Run the jump, ledge, player-controller, player-activity, free-roam and park-roof tests and all movement courses. Only the ledge spec's checks 7 and 8 may have changed inputs, by holding Shift for the step off. Feed `hang.begin` a `stepped`, `twoSided` test source with seven points 0.30 m apart and a body offset of 0 m. The student crosses its six gaps in 6 × 64 = 384 steps. `hang.load()` returns 735.75 N at F.

26. **Milestone 5, one continuous route.** With real keys and the normal camera, start on the ground at (54.854, 5.777, −352.446) with yaw −0.9533, jump, catch the roof and climb it. Turn, walk back off the same edge, shimmy around the corner at HC and drop. Then climb up again. Record it once. Nothing pops, no key acts twice, the camera stays outside the building and the student is on screen the whole time.

27. **Milestone 5, performance.** No cost has been measured yet. On Ralph run 21 paired batches of 120 solving steps, after one warm-up pair, with this item attached and detached. Do it for walking at H 0.3 m inside the edge, for hanging at H and for shimmying at F. The median added cost is at most 0.05 ms per solving step, which is chosen to match the ledge item. Draw calls, triangles and textures are the same with and without the item in the same pose.

## Out of scope

* Catching, mantling and the list of lips belong to ledge-grab-and-mantle and traversal-markup.
* The stamina meter and its refill belong to sprint-and-stamina.
* Landing belongs to jump-and-landing, the body after a hit to player-ragdoll-and-get-up, and jumping from a hang to wall-scramble.
* Monkey bars belong to playground-play, fences to fence-climbing, ladders to ladder-climbing, trees to tree-climbing, vehicles to climb-onto-vehicles and leaving water to water-entry-and-exit.
* Effort voices belong to player-voice-efforts, and touch layout to touch-body-controls.
* Residents hanging from edges, or reacting to it, are not part of this item.