# Ledge grabbing and mantling

## Summary

Press Space in the air near a ledge and the student catches the edge, squares up to it and pulls up onto it in 0.40 to 0.55 s. It works on walls, planters, loading docks, retaining walls, bus shelter roofs and low flat roofs whose edge is 0.13 to 2.30 m above the feet at the moment of the catch. From flat ground that reaches an edge 3.27 m up with an ordinary jump and 3.56 m up with a sprint jump. Both palms land on the real edge and stay there while the body rises. A grab tried after falling 9 m or more fails and the player keeps falling with nothing changed. This item replaces today's fixed 0.52 s mantle, its five-angle ledge search and its hand pose, and keeps the jump, fall and landing rules of [Jumping, falling and landing](jump-and-landing.md).

## References

Web research was finished on 23 December 2026. Entries marked as extracts were seen only through search results. Web pages supply design direction. Measurements of the game come from its own code and data.

* Epic, [Player Movements in Fortnite Creative](https://dev.epicgames.com/documentation/en-us/fortnite/player-movements-in-fortnite-creative), revision 4514338, 26 August 2025. It states "If a player mantles past the 50% maximum damage cutoff, their mantle attempt will fail." This is the basis of the fall limit. The page gives no height, reach or duration.
* Epic, [Fortnite-ready assets](https://dev.epicgames.com/documentation/fortnite/fortniteready-assets-best-practices-in-fortnite?lang=en-US). It says player characters are 192 cm tall.
* Epic community, [Level Design Fundamentals](https://dev.epicgames.com/community/learning/tutorials/3VKJ/unreal-engine-fortnite-level-design-fundamentals), undated. Only a search-index extract was available, because the page body did not load. The extract says players can mantle up to 520 cm. That is 520 / 192 = 2.71 body heights. Treat it as weak evidence.
* GGRecon, [How to tactical sprint and mantle](https://www.ggrecon.com/guides/fortnite-how-to-tactical-sprint-and-mantle/), 25 March 2022, says to leap at the ledge "and hold the jump button". Dexerto, [What is mantling in Fortnite](https://www.dexerto.com/fortnite/what-is-mantling-in-fortnite-how-do-you-do-it-1808580/), 27 April 2022, also describes keeping jump held, and says sprinting helps. Both establish input only.
* Fortnite Insider, [Tactical sprint and mantle added](https://fortniteinsider.com/fortnite-tactical-sprint-parkour-mantle-climbing-shoulder-door-bash-added-in-season-2-chapter-3/), 20 March 2022, describes the move as grabbing a ledge after a jump and pulling up.
* Blue Giant, [Dock Design Guide 2026](https://www.bluegiant.com/getmedia/367f0058-ec36-41ba-b0c2-93afb9367d51/Blue-Giant-Dock-Design-Guide-2026.pdf), and Pentalift, [Dock Design](https://www.pentalift.com/wp-content/uploads/2021/04/Dock-Design.pdf), 2021. Search extracts give common dock heights of 48 to 52 in, or 1.22 to 1.32 m. The PDFs were not opened. The game's dock test edge stands 1.220 m above its apron, which agrees.
* [Jumping, falling and landing](jump-and-landing.md) supplies the arc, fall distance, buffer, grip hook and damage schedule. Its code is [flight.ts](../../src/things/jump-and-landing/flight.ts).
* Today's mantle starts in `Walker.grab` and moves in `Walker.tick` in [physics.ts](../../src/physics.ts), drawn in [life.ts](../../src/life.ts). Shelters are in [streets.ts](../../src/streets.ts) and flat roofs in [buildings.ts](../../src/buildings.ts).

**No footage was timed for this spec.** The computer used to write it cannot play video. Every duration and response time below is therefore chosen. The builder must frame-count Fortnite mantles before finishing milestone 1, as check 6 describes, and record the link, timestamp, frame rate and frames in the milestone notes. Jumping, falling and landing has a finished spec and code, and so do the player controller, activity state and character animation. Traversal markup has no spec yet, so this document uses its wishlist entry, which promises "grabbable ledges with height and depth", generated from geometry where possible and hand-marked elsewhere.

## Player experience

The player runs at a chest-high wall, jumps and presses Space again, or simply keeps Space held. The hands slap the top almost at once. The body stops swinging, turns to face the wall and drives up over it. Half a second after the catch the student is standing on top, and still walking if the player kept pushing forward. The move feels like one action.

A taller wall takes a slightly deeper pull. A long fall ends with a heavier catch, a visible sag and a grunt. Past 9 m the hands miss and the fall goes on, so a ledge is never a free escape from a deadly drop. Nothing on screen offers the action and nothing explains a miss.

The edge the player sees is the edge the hands use. A wall with a guard rail along its top is refused, because the student cannot pass through a rail. The same rules serve keyboard and touch.

## Behaviour and numbers

Heights are metres above mean sea level when given as positions, and metres above the feet otherwise. Movement runs at 120 Hz. "Chosen" marks a value with no measured source, followed by its reason.

### What can be grabbed

A **lip** is a straight top edge with an open drop on one side and a place to stand on the other. A catch needs every condition below, tested against the feet at the current solving step.

| Quantity | Value | Source or reason |
|---|---|---|
| Lowest rise, lip top minus feet | 0.13 m | Kept from today's `Walker.grab`, which also refuses a bare terrain edge less than 0.46 m above the ground under the player. That second rule goes. The controller steps over 0.20 m on the ground, so lower catches gain nothing. |
| Highest rise while moving up | 2.30 m | Wishlist. |
| Highest rise while moving down at 2.0 m/s or faster | 2.10 m | Derived from arm reach below. |
| Highest rise from 0 to 2.0 m/s downward | 2.30 − 0.10 × downward speed | Chosen straight line, so the limit has no jump. At 0 it gives 2.30 m, at 1.0 it gives 2.20 m and at 2.0 it gives 2.10 m. |
| Distance, capsule centre to the lip's vertical plane | at most 0.80 m | Chosen. It is an arm's length plus one stride of closing at a run. Today's farthest probe is 1.20 m, but it aims at a standing point past the edge. |
| Approach angle from straight on | at most 45° | Chosen, close to today's 0.74 rad, or 42.4°. |
| Lateral shift to fit both hands | at most 0.25 m | Chosen. It lets a catch near a corner succeed without a visible slide. |
| Palms | 0.22 m either side of centre | Kept near today's 0.225 m. |
| Narrowest usable lip | 0.50 m | Derived. Two palms at ±0.22 m need 0.44 m, and 0.03 m is left outside each. |
| Shallowest usable top | 0.30 m | Chosen. A foot is about that long. |
| Standing point past the lip | 0.34 m, or half the depth when the top is under 0.68 m deep | Chosen. The 0.29 m capsule then clears the edge by 0.05 m. |
| Top slope at the standing point | at most 40° | Controller's walkable limit. |
| Fall distance | under 9 m | See "The fall limit". |

Arm reach explains the 2.10 m figure. The student's shoulder is 1.464 m above the feet, and the arm is 0.572 m to the wrist plus about 0.08 m to the palm centre, 0.652 m in all. During the plant the capsule centre is 0.36 m outside the lip, the torso leans 0.12 m in, and the palm centre sits 0.04 m past the edge, so the hand is 0.28 m ahead of the shoulder. The vertical reach left is √(0.652² − 0.28²) = 0.589 m. Add 0.05 m for a raised shoulder and the palm reaches 1.464 + 0.589 + 0.05 = 2.103 m. A catch at 2.30 m needs the body to rise 0.20 m more, which happens during the plant and only when already moving up. That small assist is chosen, because the wishlist asks for 2.3 m.

These limits decide which walls a jump can reach. The ordinary jump rises 0.975 m, so it reaches a lip 0.975 + 2.30 = 3.275 m above the starting ground. A sprint jump rises 1.264 m and reaches 3.564 m. This is lower than the 520 cm in the Fortnite extract on purpose, because the student is a realistic 1.74 m tall and the wishlist sets 2.3 m.

When several lips qualify, score each one as distance in metres + 0.5 × approach angle in radians + 0.25 × lateral shift in metres. Take the lowest score. Break an exact tie by the higher lip and then by the lip's stable id. The weights are chosen so that facing matters more than a few centimetres. The approach direction is the movement input when its size exceeds 0.1, and otherwise the body's heading.

### Clear space

The standing point must accept a full standing capsule, 0.29 m in radius and 1.74 m tall. The capsule must also sweep without contact from the current feet to the plant point, up to the lip height, and across to the standing point. Use `canStand` and `probeMove` from the player controller. Contact with the lip's own support is allowed only along its top.

Two gaps in those queries must be closed first. `canStand` finds floors only from `phys.height`, room meshes, moving bodies and lab bodies. World boxes are built as side walls with no top, so today it answers `unsupported` for every planter, car and roof. Give the inspection an optional candidate support, used only for the lip being tested. The world queries also skip people, so test the standing point and the path against people separately, leaving out the player's own body.

The lip itself must be bare. Reject it if a barrier other than its own support rises more than 0.05 m above it within 0.10 m of either palm. The 0.05 m is chosen, so a coping or trim passes and a rail does not. The sweep across catches rails set farther back.

### Input

* A fresh Space press in the air opens a reach that lasts 0.29 s, unchanged from the jump spec. The first solving step inside the window with a valid lip catches it. A fresh press can catch on its own step.
* Space still held from the jump also reaches while movement input exceeds 0.1. This matches the Fortnite sources. A held reach waits until 0.10 s after takeoff, by which time an ordinary jump has risen 5.55 × 0.10 − 7.9 × 0.10² = 0.476 m. The delay is chosen so that holding Space beside a wall still looks like a jump.
* A held reach is skipped when the current arc would carry the feet over the lip with 0.05 m to spare. Solve the arc for the time the capsule centre crosses the lip and compare heights. The jump then plays out, which a player hopping a low planter expects. A fresh press always catches.
* The press that catches is consumed. It cannot also start a jump or a roll. A press that misses stays the jump spec's landing press, so it can still buffer a jump or roll.
* From the catch until standing, releasing Space changes nothing. There is no input that cancels the pull, because it lasts about half a second and stopping halfway would drop the player. Movement input is still read for the exit, through the new rule below.
* A Space press made in the last 0.15 s of the pull is buffered and jumps on the first supported step. The 0.15 s is the existing jump buffer.
* **New input rule.** Neither the exit speed nor that buffer can work today. While the activity body is `climbing`, `can()` refuses move, run and jump, `Controls.tick` zeroes the axes, and both the Space handler and `#jump` drop the press. Milestone 1 adds one activity intent, `mantleInput`, allowed only for the walker while climbing and refused by focus, restraint and knockdown like any movement. When it passes, `input.ts` keeps the axes and the Space edge and hands them to the mantle alone. Ordinary move, run and jump stay refused, so nothing else starts to act during a pull.
* Touch uses `#jump` with the same edges, windows and limits. That button already shows its grab mark in the air and during `player.mantle`.

### Timing

Let r be the rise at the catch and D the fall distance at the catch.

Duration T = 0.40 + 0.15 × clamp((r − 0.13) / 2.17, 0, 1) + 0.10 × clamp((D − 3) / 6, 0, 1) seconds, rounded up to a whole 1/120 s step.

The first two terms are chosen to straddle the wishlist's half second. The last term makes a heavy fall cost a little time. It starts at 3 m, which is about one storey, and ends at the 9 m limit. Values at the ends and at the test sites are below. The steps column is the rounded result.

| Rise | Fall | T before rounding | Steps | Case |
|---|---|---|---|---|
| 0.130 m | 0 | 0.4000 s | 48 | shortest |
| 0.744 m | 0 | 0.4425 s | 54 | dock, press at 0.100 s |
| 0.662 m | 0 | 0.4368 s | 53 | panel stack, press at 0.200 s |
| 1.314 m | 0 | 0.4818 s | 58 | bus shelter from behind |
| 1.759 m | 0 | 0.5126 s | 62 | low flat roof |
| 2.300 m | 0 | 0.5500 s | 66 | tallest |
| 2.100 m | 9 m, just under | 0.6362 s | 77 | longest |

Today's mantle always takes 0.52 s, or 63 steps. [assert-route.mjs](../../tools/things/movement-test-courses/assert-route.mjs) asserts 63 ± 1 for the `slc-ledge` course. That course presses at step 41, 6 steps after takeoff. The feet are then 5.55 × 0.05 − 7.9 × 0.05² = 0.258 m up and the rise is 1.18 − 0.258 = 0.922 m. T is 0.4548 s, so the new expectation is 55 ± 1 steps. The tool samples every second step, so it will read 54 or 56. The same profile checks the grip height at sample 21, the finish at sample 52, rim penetration between them and a step off at sample 136. The first three should still hold on paper. The exit speed can move the step off, so measure it and set a new value when milestone 1 lands.

### The path of the body

Work in the lip's frame. The outward offset o is negative outside the lip and positive on top. Let s(a, b, x) be the usual smoothstep, with x clamped to the range a to b.

1. **Plant, 0 to 0.10 s.** The hands travel to the lip and touch by 0.10 s. The body turns to face the wall by the shortest way, finishing at 0.10 s. The largest turn is 45°, so the mean rate is 450° per second. The centre moves on a cubic Hermite curve from its current place and velocity to o = −0.36 m with zero velocity, and slides sideways by the lateral shift. The feet settle to their caught height minus a sag, except that a rise above 2.10 m lifts them until the rise is 2.10 m.
2. **Pull and step, 0.10 s to T.** Let p = (t − 0.10) / (T − 0.10). Height goes from the plant height to the standing height along s(0, 0.70, p). Offset goes from −0.36 to +0.34 m along s(0.48, 1, p).
3. **Stand, at T.** The feet are on the top, the support is set and the state returns to walking on the same step.

The sag is 0.06 m × clamp(downward speed / 5, 0, 1) for falls under 3 m and grows to 0.12 m at 9 m, in a straight line with D. Both sizes are chosen to be visible but smaller than the 0.13 m minimum rise. Move the plant point outward if needed to keep the capsule 0.01 m off the wall.

The curves clear the edge. I stepped them numerically at 201 points for rises of 0.13, 0.5, 1.013, 1.7, 2.1 and 2.3 m, comparing the capsule's lower half sphere with the lip corner. The smallest gap was 0.016 m, late in the pull, and the centre never passed the lip before the feet reached the top. This was a calculation from the formulas and not a run of the game.

If the player holds movement within 60° of straight in at T, the last part of the offset curve ends at min(1.93 m/s, current pace) instead of zero, and walking continues from that speed. Otherwise the exit speed is zero. The 60° is chosen, wide enough for a diagonal key. The old mantle stops dead and then starts again from rest, which takes away movement the player asked for. Exit speed never exceeds a walk, so a chain of ledges cannot carry a sprint.

### The fall limit

Fall distance D is the jump spec's measure, max(0, `airOrigin` − current feet height). Read `airOrigin` from the controller's `readMotion()`, because the `AirMove` passed to a grip provider does not contain it. It never includes the jump's own rise.

* D under 9 m can catch. The fall ends, D is dropped, `launchY` is reset to the feet height and no landing damage is applied.
* D of 9 m or more fails. The feet, velocity, horizontal drift, D and arms are left exactly as they were. The landing then uses the full D.

Epic fails a mantle past half of maximum fall damage. This game's damage goes from 0 to 30 points at 9 m and to 60 points at 12 m, and never equals 50. I chose the 9 m edge for two reasons. A ledge then never cancels damage the player had already earned, and a closing speed at 9 m is already √(31.6 × 9) = 16.9 m/s, which is about 17 g if stopped in 0.10 s. The 12 m edge would allow 19.5 m/s. From rest it takes √(9 / 7.9) = 1.067 s to fall 9 m, so there is time to act on ordinary drops.

The comparison uses the committed height at the start of a solving step. A lip that comes into range on the same step that D reaches 9 m fails.

### Finding lips

All lip sources sit behind one function, `near(at, radius, level)`, which returns records with an id, two end points, top height, inward direction, depth, surface material, support and revision. Selection never asks where a record came from.

When traversal markup exists, it is the only source. Until then `ledges.ts` holds a temporary adapter over four kinds of data already in the game, plus one test source. Delete the adapter when traversal markup covers them.

1. **Boxes.** Each `Bounds` ledge gives four lips. Today `Bounds.box` makes a ledge only when both sides are at least 0.65 m and the height is 0.48 to 2.4 m. For this item also accept unowned boxes 0.30 m or deeper with a lip 0.50 m or longer and a height to 3.60 m, unless they are slender or have a sloping drawn roof. The drawn shape is not stored on the box, so the code that creates a sloping one must mark it. The extra height covers the sprint reach of 3.564 m.
2. **Floor edges.** Where the ground or a deck changes by 0.13 to 3.60 m across 0.10 m, trace the edge and build straight segments. This covers retaining walls, docks and landings.
3. **Flat building roofs.** Use buildings whose drawn roof is the flat slab, up to 3.60 m. Do not use the hip-roofed family buildings.
4. **Bus shelters.** Hand-mark the two long eaves from `shelterSize`, using the drawn roof's own points.
5. **Test fixtures.** A static box body made by a test lab is a physics-service body and not a `Bounds` box, so none of the four sources sees it. With `?qa` only, take four lips from each static box placed by a test lab or the movement course. The dock berth and the fall checks need this.

### Roofs that have to become solid

Two wishlist surfaces cannot be stood on today. Neither has a floor in `phys.height` or a top in the physics service.

* **Low flat roofs.** Building walls collide up to the roof height plus 1.70 m, so an invisible wall stands around a roof that looks open. For flat slabs up to 3.60 m high, end the wall at the visible slab, add the slab as a floor and drop any barrier box for drawn rooftop units onto it. Taller buildings keep the invisible wall, and so does every building the player can enter, whatever its height. `rooms.scan` decides that the player is indoors from the map position alone, so standing on an enterable roof would load the room below and change the floor. Roof-jumping there belongs to other items.
* **Bus shelters.** Only the end and back panels and the benches collide. Give the arched roof a solid top and underside built from the same ten chords that draw it. The eave is 2.268 m above the shelter's ground. A plain roof is 0.193 m deep per chord and its first chord rises 0.236 × sin 18° = 0.0729 m, a slope of 20.7°. The wide Davis Centre roof rises 0.1554 m in 0.2116 m, or 36.3°. Both are under the 40° limit. At the standing point, 0.34 m in, the plain roof is 0.123 m above the eave and the Davis roof 0.241 m. A player jumping inside the shelter now bumps the roof, which is correct, since a 1.74 m student rising 0.975 m needs 2.71 m of room.

Both surfaces are normal floors after the mantle. The player can walk, jump and drop off them. A flat `Ledge` rectangle in `player.support` cannot describe the curved shelter roof, so do not use one there. Add both kinds to `phys.height`, chosen by `walkY` as the parking decks are, so a roof counts only when the feet are at most 0.20 m below it. Add their undersides to `phys.roof` and matching bodies to the physics service. The walker, `canStand`, the snap branch in `main.ts` and loose objects then agree. `walkY` holds the player's height, so other callers that ask for the ground under a person or car must not pick up the roof the player is on. The builder must list those callers first.

## States and edge cases

| State | Enters | Leaves |
|---|---|---|
| airborne | jump spec | a valid lip, landing, water or a physical fall |
| plant | catch confirmed | 0.10 s passes, or an interruption |
| pull | after plant | T passes, or an interruption |
| walking | T with support confirmed | normal movement |

**A successful catch** runs in this order. Space edge, reach open, lip chosen, sweeps passed, edge consumed, `gripAccepted`, player state becomes climbing, hands touch and the catch sound plays at 0.10 s, feet on top, support set, `mantleFinished`, player state becomes walking.

**A miss** runs as Space edge, reach open, no lip on that step, one `gripMissed` on that same step, further tries for the rest of the 0.29 s, then the ordinary landing. This is how `flight.ts` works today. A lip found later in the window still sends `gripAccepted`, so `gripMissed` means "not yet" and never "over". Held Space sends no `gripMissed`. No arm movement plays for a press with no lip in range. A refusal by the fall limit sends one `refused` event with reason `fall` and plays a short reach with both arms, 0.20 s long, so the failure can be read. That length is chosen.

**Start failure.** Prepare everything first, which means the lip, path, activity check and body layer. Commit them together. The activity system cannot refuse a mantle that has started, because it only copies `player.mantle` afterwards. Ask first with `can('grab',{owner:'walker',hands:1})`. If that is refused, for example because the student is seated, restrained or knocked down, nothing changes and the fall continues. The flight code already drops a late reply for an older session, generation, step, flight or edge. It also swallows an error thrown by a provider, so log the error before it is lost.

**Interruptions during plant or pull.**

* A hit, explosion or vehicle strike that knocks the player down gives the body to physics with its current velocity. A lighter hit does damage and the pull continues.
* If the lip is destroyed, removed or moves more than 0.02 m, the hands let go. When the centre is already past the lip and the capsule fits, the player keeps the position with normal floor support or falling. Otherwise the player falls from that spot with zero velocity, and `launchY` is set to that height so the fall distance starts again there, because the catch had already ended the earlier fall.
* If something new blocks the path, such as an opening door or another character, wait up to 0.10 s in place and then let go in the same way. The wait is chosen, long enough for someone walking by.
* Teleport, death or reset cancels the move, clears the body layer and sends one `interrupted` event.

**Moving supports.** Catch a lip only when its point speed is 0.5 m/s or less. The limit is chosen as slow drift. Carry the plant and target with the support while it stays under that. A parked car keeps working as a still box, as today. A moving car or bus is refused until climbing onto vehicles is built.

**Characters.** Nobody is a lip. If a person stands on the standing point the catch is refused, using the separate people test above. The student never pushes them. Other characters do not mantle in this item. No resident notices, remembers or talks about a mantle, and this item sends them nothing.

**Water.** A swimming player cannot start a catch. A standing point in water is refused. The water-entry item adds pulling up from water using the same lips and path.

**Glass and doors.** A pane or a door leaf has no top wide enough to stand on, so it is never a lip. Glass above a sill blocks the sweep unless it is already broken.

**Slopes and corners.** A lip whose ends differ by up to 0.20 m in height is allowed, and each palm uses its own height. Beyond that, split the lip. At an outside corner the lateral shift moves the body inward. At an inside corner the capsule sweep decides.

**Low ceilings.** Without 1.74 m of standing room the catch is refused. There is no crouched finish.

**Streaming.** Use only lips at full collision detail. A lip that unloads during a pull stays held by the move until it finishes. The 120 Hz step does not wait for loading. An unloaded lip simply is not offered.

**Hands full.** An item that fills both hands refuses the catch before anything changes. The `hands: 1` in the query above gives that result. An item in one hand does not. Nothing in the game stows a carried object for a climb today, and `held-props-and-grips` only cancels its hand pose while `player.mantle` is set. Keep that behaviour, and hide the held item from the catch until T because both palms are on the edge. Ownership and contents do not change.

**Pause and slow frames.** Time is solver time. A pause freezes the pull. Several steps in one drawn frame give the same path.

**Saves.** Nothing is saved. The game does not store the player's position either, so a reload during a pull begins at the normal start. If a later item saves position, it should store the standing point when the centre is past the lip and otherwise the last supported ground position.

## Interfaces

Code goes in `src/things/ledge-grab-and-mantle/`. Use `ledges.ts` for lip sources, `solve.ts` for pure selection, `motion.ts` for the path, `pose.ts` for the body layer, `qa.ts` for the test controls and `thing.ts` for registration. The feature requires `player-controller`, `jump-and-landing`, `player-activity-state`, `character-animation` and `ground-material-behaviour`. It cannot fail alone, because an error in any feature's setup stops every feature and the map. Test the city index build in Node first, and skip one bad source record with a logged warning instead of throwing. Tools go in `tools/things/ledge-grab-and-mantle/`.

### Provided

* `near(at, radius, level)` gives the lip records described above.
* `choose(request, lips)` is pure and returns the chosen lip or a reason. Reasons are `low`, `high`, `far`, `angle`, `narrow`, `shallow`, `steep`, `blocked`, `person`, `fall`, `moving` and `none`. An unknown lip kind is logged when the index is built and is never silently ignored.
* `begin(ticket)` and `advance(step)` run a committed mantle and return feet, heading, phase and support.
* `onMantle(listener)` repeats the flight's `gripAccepted` and publishes `planted`, `mantleFinished`, `interrupted` and `refused`, with session, generation, flight, edge, lip id, rise, fall and step. Listeners run inside the solving step, so they must only record and return. Catch and log an error from one listener without stopping the others.
* Later items use these. Vault-and-hurdle takes the lip and depth. Ledge-hang-and-shimmy can hold the plant phase. Water-entry-and-exit and climb-onto-vehicles supply their own lips and start states. Fence-climbing owns guard rails. Wall-scramble can call `choose` from a wall run. The rock climbing, parkour and tree climbing items also depend on this one in the wishlist and use the same lip records.

### Needed from others

| Owner | Need | Until it lands |
|---|---|---|
| jump-and-landing | `registerGrip` takes one provider and returns `tx, ty, tz`. Raise its 1.84 m rise limit to 2.30 m and let the reply carry heading, lip id, duration, support and exit speed. Today `purchase()` drops everything except the start and target points. Its 1.20 m horizontal limit fits, since 0.80 + 0.34 = 1.14 m and √(1.14² + 0.25²) = 1.167 m. | This item makes the small change in `flight.ts` with that item's tests. |
| player-controller | `propose()` calls the old `Walker.grab` before the registered plan. Skip it while a provider is bound. A running mantle leaves the controller today. `allowed()` is false, no 120 Hz step is committed, and `life.step` moves the body in substeps of up to 1/72 s. Keep the managed mantle inside the 120 Hz commit, by changing `allowed()`, `valid()`, `propose()` and the `controller.collect` choice in `main.ts`. Let the floor query see the candidate support and the new roof tops. | Same, in `step.ts`, `controller.ts`, `support.ts` and `main.ts`. |
| traversal-markup | Lips with id, ends, height, depth, material and revision, plus a change signal. | The adapter in `ledges.ts`. |
| player-activity-state | The `mantleInput` intent described under Input. Entry to and exit from climbing. | Entry and exit already follow `player.mantle`. This item adds the intent in `index.ts`, `live.ts` and `input.ts` with that item's tests. |
| character-animation | `playLayer` with kind `recovery`, so that a `held` item layer cannot refuse the arms. One layer carries both palm targets and both full arm masks. Each target needs a `sweep`, which must ignore the lip's own support or the fit reports `blocked`. | Exists. The 0.10 s blend out happens only when `stopLayer` is called with a cause other than `finished`, `release` or `physical`, so end the layer that way. |
| ground-material-behaviour | The right ground under the last step. `ctx.sound.landing` already takes its sound from `at(contact)` there, but a shelter roof has no row, so it would sound like the paving below. | Call its `refine(owner, priority, reader)` with a reader that answers `{kind:'steel'}` for a contact at the height of a shelter roof, and the kind named by the lip on the other new tops. |
| audio | New hand catch, cloth and effort sounds. None exists. The planned `player-voice-efforts` item owns the effort breath. | Call `foot` on the sound engine at low weight for the hands, with the same ground answer. |
| destruction | A changed revision when a wall or roof breaks. | Compare the `breached` flag at each step. Today only door leaves and removable damage-model pieces set it. Walls, planters, roofs and terrain cannot break yet. |

### Keep, replace and delete

Keep `player.mantle` as the public sign that a mantle is running, because many files read it. Its fields gain duration, heading and lip id, and it keeps `start`, `x`, `y`, `z`, `tx`, `ty` and `tz`. Milestone 1 makes `life.ts` divide by the new duration, so the old hand pose stays in time until milestone 3 replaces it. `Walker.grab` is not a safety net for a failed module, since the game does not start without its features. It stays only for tests that drive a `Walker` with no controller. In milestone 4 move those tests to the new solver, then delete the function, the five probe angles and the old drawing block.

Every current reader of the mantle, and what happens to it, is listed here.

* Same meaning, no change needed: [recovery.ts](../../src/recovery.ts), the capture harness browser script, `food-and-drink-items/live.ts` and `tables.ts`, `held-props-and-grips/orders.ts`, `ground-material-behaviour/thing.ts`, `physics-and-ragdoll/throws.ts`, `touch-hud-layout/thing.ts`, `player-activity-state/thing.ts` and `fixtures.ts`.
* Must call the new cancel instead of clearing the field: `physics-and-ragdoll/falls.ts`.
* Must change so that the managed mantle runs inside the 120 Hz commit: `player-controller/controller.ts` and `step.ts`.
* Must stop assuming 0.52 s: `life.ts` and `movement-test-courses/assert-route.mjs`. In `main.ts` the controller branch changes as above and the snap branch must keep a player on a new roof. The 0.52 in `tools/things/player-activity-state/check.mjs` is only a made-up delay, but rerun that tool because the input rule changes.
* Must detach this item's provider before registering their own, since `registerGrip` accepts one: `jump-and-landing/qa.ts` and `tools/things/jump-and-landing/high-falls.mjs`, which also registers again after a restart. `flight.test.mjs` builds its own flight and is not affected.
* Must be rerun with new expected values: `movement-test-courses/sites.ts` and `thing.ts`, `tools/things/movement-test-courses/measure.mjs`, `tools/things/jump-and-landing/high-falls.mjs`, `tests/free-roam.test.mjs` and `tests/park-roof-contact.test.mjs`. The park test keeps its 0.01 m hand limit on both Waterloo Park vault copings.

No saved value refers to a mantle.

## Coverage

The adapter must cover the whole loaded city. I counted what exists with a Node script that built the game's own collision world from the current data. These are its results, with labels shortened. No part of this came from the running game.

```
outdoor barriers 67910 outdoor ledges 7288 wall ledges 2
known car 6553   fixed 616
ledges by standing rise  -9..0.13: 10 | 0.13..0.48: 30 | 0.48..1.1: 461 | 1.1..1.84: 5009 | 1.84..2.3: 1693 | 2.3..3.2747: 0 | above: 85
boxes 8910 without ledge 1622
layouts 2391 h<=3.27 104 h<=3.9 262
fixed faces 1778, today's grab succeeds on 727
```

* **Planters and other boxes.** There are 616 ledges that are not parked cars. They have 1,778 faces with open ground beside them and a standing rise of 0.6 to 3.27 m. A Walker jumping from 0.60 m away and pressing again at 0.200 s caught 727 of them. Many misses have tops less than about 1 m deep. This item must catch every face that passes the rules above.
* **Boxes with no ledge.** 789 boxes have both sides at least 0.30 m and a standing rise of 0.48 to 3.27 m but no ledge at all. The wider adapter rule picks these up where the top is flat.
* **Retaining walls and docks.** A scan of campus from 500 m west to 300 m east and 500 m north to 300 m south, on a 0.5 m grid, found 990 floor steps between 0.6 and 3.27 m. 960 have a rail or wall at the top and must be refused. The scan counts grid crossings, not separate walls, and it includes floors inside buildings. A second scan of outdoor ground only, for steps of 0.8 to 3.27 m, found 852 crossings with 8 open. Those 8 lie at four places: the low wall C, the deck edge B, a 0.84 m step beside the Engineering 5 ramp near (150.1, −297.3), and a corner of Modern Languages near (−51.5, 102.5). In the game that last climb ends with the head inside overhanging brickwork that has no collision. Refuse that edge by name until the brickwork gets a collision box.
* **Loading docks.** The Waterloo receiving dock and its open berth, tested with the `dock-lip` fixture edge at 9.895 m.
* **Bus shelters.** All 23, in 7 sizes. The collision world built in Node contains the back panel of every one, so no post is skipped. They are long 11, plain 5, double 2, Davis 2, and one each of standing, south and club. Both long eaves of each.
* **Low flat roofs.** 104 buildings are at most 3.27 m high, and the kinds include 36 sheds, 12 garages and 7 service buildings. Most are drawn with hip roofs. Applying the roof rule in `buildings.ts` to the data leaves 21 flat ones: 7 service buildings, 7 of kind `yes`, 5 of kind `roof` and 2 sheds. Six of the 21 are raised canopies with no wall below the slab. Up to 3.60 m there are 52 flat ones, but 25 of those can be entered and keep their invisible wall, which leaves 27. The builder's census lists them by id with accept or refuse and a reason.
* **Small structures.** Site trailers with flat tops about 2.73 m up count as boxes. The drawn garden sheds and bocce canopies in the lawn yard have pitched roofs with box colliders that are taller than the eaves, so they are refused until traversal markup marks them.
* **Parked cars.** All 794 vehicle-sized faces in a sample of 400 boxes are caught today. They must still work.

Interior counters, desks and furniture tops count when their collision is a flat, unowned box that passes the same rules. Indoor lips use the active room's own barriers and level, which `Walker.grab` never searched, so they are new. Reused layouts inherit their lips from the shared geometry.

## Art direction

The move is quick, strong and a little scruffy, like a fit student and not a gymnast. It has a clear silhouette in the normal camera, which means two straight arms, a lifted knee and a turn of the hips.

Choose the pose by rise at the catch, blending over 0.10 m at each border. The bands are chosen by which body part meets the edge.

| Rise | Pose |
|---|---|
| 0.13 to 0.70 m | Hands touch beside the hips and one foot steps straight up. |
| 0.70 to 1.50 m | Elbows bend, chest passes over the hands, right knee comes up beside the right hand. |
| 1.50 to 2.30 m | Arms start straight, the free foot pushes once on the wall if there is one, then the chest pose follows. |

**Hands.** Each palm centre rests 0.04 m past the edge with the fingers flat on the top and the heel on the corner. It must be within 0.01 m of the drawn surface and tilted with it to within 3°. The existing contact fit is stricter and drops the whole layer beyond 0.005 m or 3°, so keep each target inside arm reach at every step. The palms arrive by 0.10 s, stay fixed in the world until 55% of the pull, then push down past the hips and leave. Fingers do not sink into the surface. On a slope each hand uses its own height.

**Body.** Animation layers turn joints and do not move the hips or feet position, so the path in `motion.ts` moves the body and the layer only shapes it. The chest faces the wall squarely by the end of the plant, to within 3°. The knees and head stay outside the wall until they are above it. Between 25% and 45% of the pull the pushing foot meets the wall in the high band. The feet land one after the other, 0.06 s apart, with the second on step T. Shadows, clothing and hair follow the real body. The old pose hides the foot shadow, and that hiding goes away.

**Heavy catch.** From 3 m the elbows snap straighter, the head dips and the body sags as given above.

**Sound.** Two hand hits 0.02 s apart at the plant, matched to concrete, brick, metal, wood or grass. These recordings are new work for milestone 3. Add a short cloth movement during the pull and a normal footstep at the end. An effort breath plays above 1.50 m or after a 3 m fall, at most once every 2 s. The bus shelter roof booms softly. There is no music sting.

**Camera.** The follow camera keeps its aim and distance. It follows the body path with its normal smoothing, does not cut or roll and does not take control from the mouse.

No new texture, light or particle is needed. A mantle adds no draw calls or triangles.

## Milestones

```json
[
  {"title":"Catch the edge and pull up","goal":"Replace the old search with the lip rules, squared-up path, variable timing, held and fresh Space, exit speed and 9 m fall limit on boxes, docks and retaining walls, with the input rule and test controls it needs."},
  {"title":"Stand on shelters and low flat roofs","goal":"Give bus shelter and low flat roofs real tops and edges, accept shallow planters, refuse railed walls and list every lip in the city."},
  {"title":"Put the hands on the real edge","goal":"Draw the three pose bands with fixed palms, a square chest, a wall push, heavy catches and surface sounds."},
  {"title":"Finish interruptions, touch and city coverage","goal":"Handle broken, blocked and moving ledges, hits and touch input, move every old caller across, delete the old mantle and meet the cost limit."}
]
```

## Acceptance checks

### Setup for every check

These checks were worked out from the code and data, and none can run before this item exists. Every site below was visited in the game at revision d59661e5: the student stood at the listed height, and the normal and wide views were clear. Today's grab, with presses at 0 and 0.200 s, caught A, C, J and the parked car in check 16, and missed B, E, G, H and K. The `dock-lip` box was not placed at D. Milestone 1 supplies `tools/things/ledge-grab-and-mantle/check.mjs`, which takes a milestone number and an absolute output folder outside the source. Follow the [jump checker](../../tools/things/jump-and-landing/check.mjs). Run in muted Chrome on Ralph at 640 × 400 pixels and device scale 1, with a fresh local profile and `?qa` on localhost. Pass `when: '2026-06-16T12:00:00-04:00'`, `seed: 138` and `sky: 'Clear'` to `prime` and `settle` from the capture harness, and answer `conditions` requests with the same clock, as that checker does. Replacing `Date.now` alone does not set the game's date. `settle` freezes the scene and may leave the player up to 0.1 m from the pose, so call `player.teleport` with the exact feet afterwards. Wait for `walk.things.ready`, the student body, terrain and the named lip before starting. Start with zero velocity, 100 health and empty hands.

**Test controls.** The existing `walk.jumpTest` always works at field F and `walk.controllerTest` compares images only at F and the Arts steps, so neither can run these sites. Milestone 1 delivers `walk.ledgeTest` in `qa.ts`, present only with `?qa`. It resets the player at a named site, places static boxes, drops the student from a chosen height, sends Space and movement at a chosen solving step through the real input rules, advances whole solving steps, and returns a trace of feet, heading, velocity, phase, lip and events. It also draws a named camera and turns `courtDetail.full` and `ground.surfaces.full` on and off. Milestone 4 adds a breakable lip, a timed blocker, a moving box, a refused activity check and a cost timer. Fixtures do not survive a reload, so every check places its own.

Positions are east, height and south in metres. Yaw is in radians, and forward is (−sin yaw, −cos yaw). Hold camera pitch at 0.18 rad. Step 0 is the solving step that receives the first Space edge. A second edge at 0.200 s arrives before step 24. Release the first press after two steps, so a second press is a fresh one. Unless stated, no movement key is held. Allow 1 step on times, 0.005 m on heights and 0.01 m on positions.

Take the normal player view and the wide view at takeoff, catch, plant, half pull and finish. The wide camera has a 55° vertical field of view. The wide camera for D comes from the existing movement course.

| Site | Feet | Yaw | Lip height | Wide camera, then look-at |
|---|---|---|---|---|
| A, stack of wall panels on the building site, 4.11 × 2.51 m | (293.888, −0.977, 105.225) | −0.3390 | 0.479 | (296.80, 2.02, 109.01), (294.09, 0.22, 104.66) |
| B, raised deck edge by Environment 3, open below with a post | (−66.713, 2.070, 225.000) | −1.5708 | 5.269 to 5.281 | (−69.21, 5.07, 230.00), (−66.31, 4.28, 225.00) |
| C, low wall | (−437.593, 7.732, 164.500) | −1.5708 | 8.644 | (−441.59, 10.73, 167.50), (−437.19, 8.79, 164.50) |
| D, dock berth with `dock-lip` fixture | (−671.554, 8.675, −202.364) | 3.6169 | 9.895 | (−675.60, 12.80, −200.20), (−671.70, 9.56, −202.43) |
| E, long bus shelter, back | (131.602, 7.920, −775.330) | 3.5899 | 10.028 | (126.01, 10.92, −775.42), (131.78, 9.57, −774.97) |
| G, same shelter, front | (132.958, 7.626, −772.510) | 6.7315 | 10.028 | (137.40, 10.63, −770.21), (132.78, 9.43, −772.87) |
| H, flat roof, building 894436107 | (54.854, 5.777, −352.446) | −0.9533 | 8.330 | (55.71, 8.78, −346.92), (55.18, 7.65, −352.68) |
| J, ice cabinet by the Petro-Canada door, 1.56 × 0.67 m | (208.297, 8.075, −764.805) | −2.6716 | 9.685 | (203.55, 11.07, −765.31), (208.57, 9.27, −764.27) |
| K, railed step | (208.000, 1.510, −61.100) | 0 | 2.860 | (213.00, 4.51, −58.70), (208.00, 2.79, −61.60) |

The feet, lips and standing space at these sites were traced in the collision data in Node. Site D stands on the apron, 0.60 m in front of the fixture's 1 m half depth. The fixture is centred at (−670.822, −200.942) with yaw 0.4753, half size (0.9, 0.06, 1) and its top at 9.895 m. It exists only inside the `dock-lip` course, so `walk.ledgeTest` must place the same box. Without it there is no lip at D. The jump lab's field position F is (588.2, −2.1355, 172.3) with yaw 0. Its wide camera is (607, 8, 184) looking at (588.2, 7, 172.3), and near the ground (595.2, 3.8645, 177.3) looking at (588.2, −1.1355, 170.3).

### Checks

1. **Milestone 1, normal catch.** At A press at 0 and 0.200 s. The feet have risen 5.55 × 0.2 − 7.9 × 0.2² = 0.794 m, so the rise is 1.456 − 0.794 = 0.662 m. Expect `gripAccepted` on step 24, a 53-step pull and standing on step 77, at height 0.479 m near (294.20, 104.34), which is 0.34 m past the lip. The heading stays −0.3390 and the second press starts no jump.

2. **Milestone 1, tallest reach.** At B press at 0 and 0.250 s. On step 31 the feet are 0.9065 m up and the rise is 2.304 m, which is refused. On step 32 they are 0.9182 m up and the rise is 2.292 m, which is caught. Expect 66 steps, a finish on step 98 and the feet within 0.02 m of the local ground at 65.72 m west. The body must never pass through the deck edge. The space below the deck is open, so the chest may hang in front of nothing, but no foot may push on a wall that is not there. The old code cannot catch this edge, because its limit is 1.84 m.

3. **Milestone 1, dock.** At D press at 0 and 0.100 s. The rise is 1.220 − 0.476 = 0.744 m. Expect a catch on step 12, 54 steps and a finish on step 66 at height 9.895 m near (−671.12, −201.53).

4. **Milestone 1, fall limit.** At F place a lab box centred at local (0, 1.55, −1) with half size (1, 0.05, 0.55), so its lip is 1.60 m up and 0.45 m ahead. Release the student from rest and press once at 1.000 s, step 120, before any lip is in range. That step sends one `gripMissed` in both cases and opens the reach until 1.290 s.
   * From 10.40 m the feet first drop below 1.47 m on step 128, at 1.0667 s. The fall is then 7.9 × 1.0667² = 8.988 m and the rise is 0.188 m. Expect `gripAccepted` on step 128, 61 steps and no health lost.
   * From 10.60 m the feet first drop below 1.47 m on step 130, at 1.0833 s, with a fall of 9.271 m. Expect one `refused` event with reason `fall`, no `gripAccepted`, and velocity and path identical to a run with the same box and no provider or old search. The landing uses the full 10.60 m, so 30 points are lost.

5. **Milestone 1, limits and input.** Feed `choose` directly. Test rises of 0.129, 0.130, 2.300 and 2.301 m moving up, and 2.100 and 2.101 m moving down at 2.0 m/s. Test distances of 0.800 and 0.801 m, angles of 44.9° and 45.1°, tops 0.299 and 0.300 m deep, lips 0.499 and 0.500 m long, and falls of 8.999 and 9.000 m. The value inside each limit is accepted and the one outside is refused with its own reason. At C press at 0 and 0.100 s for a 0.436 m rise and 51 steps. At A hold Space and W from step 0 and expect no catch before step 12. At A hold W from step 24 to the end and expect an exit speed of 1.93 ± 0.05 m/s with no stopped step. Release W and the exit speed is 0. These W cases go through the real key handler and fail unless the new input rule is in place. A Space edge 0.10 s before the finish makes one jump on the first supported step, and one 0.20 s before makes none.

6. **Milestone 1, feel against footage.** Find at least three clear Fortnite mantles at 60 frames per second or more, on low, middle and high ledges. Record links, timestamps and the frames from hand contact to standing. Put them beside captures of C, A and B in the normal player view. If the median differs from this spec by more than 0.08 s, change the 0.40 and 0.15 s terms, rework the table and say so in the milestone notes.

7. **Milestone 2, bus shelter.** At E press at 0 and 0.200 s. The rise is 2.108 − 0.794 = 1.314 m. Expect 58 steps and standing at height 10.028 + 0.123 = 10.151 m near (132.01, −774.48). At G the rise is 2.401 − 0.794 = 1.607 m. Expect 61 steps and the same height near (132.55, −773.36). Then walk to each end and drop off. The feet stay within 0.01 m of the drawn curve. Repeat one eave of each of the 7 sizes from a computed point 0.60 m out. A jump inside the shelter stops at the roof and nothing passes through it. A person walking under the roof still gets the ground height.

8. **Milestone 2, low flat roof.** At H press at 0 and 0.200 s. The rise is 2.553 − 0.794 = 1.759 m. Expect 62 steps and standing at 8.330 m near (55.74, −353.08). Walk around the roof. There is no invisible wall at its edge, and stepping off starts a fall with the origin at 8.330 m. A flat building higher than 3.60 m still blocks at its old height, and so does shop 39606054, which is 3.534 m high but can be entered.

9. **Milestone 2, shallow tops and rails.** At J press at 0 and 0.200 s. The rise is 1.610 − 0.794 = 0.816 m and the pull takes 54 steps, ending at height 9.685 m near (208.72, −763.97). At K press at 0 and 0.200 s with W held. The step is only 1.350 m high, but barriers stand above it. Expect reason `blocked`, one `gripMissed` on step 24, and no part of the body beyond the rail.

10. **Milestone 2, city census.** Milestone 2 supplies `tools/things/ledge-grab-and-mantle/census.mjs`, a Node script built on `tests/world.mjs`. It prints every lip with id, kind, height, length, depth and accept or refuse with a reason. Of the open fixed faces, every one that meets the listed rules must be caught by the real solver from 0.60 m away, and none may finish inside a barrier. All 23 shelters and all 21 flat roofs under 3.27 m must appear, and the 25 enterable flat roofs must be listed as refused. Counts replace the ones in Coverage if the data has changed.

11. **Milestone 3, hands and body.** Repeat checks 1, 2, 3 and 7 with close cameras 1.2 m to each side of the lip at lip height, looking along it. From 0.10 s to 55% of the pull each palm centre is 0.04 ± 0.01 m past the edge, within 0.01 m of the drawn surface, and moves less than 0.005 m between drawn frames. The chest is within 3° of square at 0.10 s. No knee, head or finger point is more than 0.01 m inside the wall. Start again at A with yaw −0.3390 + 0.70 and with yaw −0.3390 − 0.70 to test turning.

12. **Milestone 3, reduced and full detail.** No reduced model of the player's student was found in the code, so the pose cannot differ by detail level today. The surroundings can. Hold A at step 50, halfway through the pull, freeze the pose and draw it from the normal and the wide camera, once with `courtDetail.full` and `ground.surfaces.full` on and once with both off. Draw the first case twice as a control. As in the jump checker, the largest difference in any colour channel is 1 out of 255, both for the control and between detail levels. The palms and the lip must be in the same place in both. If a reduced student is added later, force it on here too, with no joint more than 0.01 m from the full model.

13. **Milestone 3, sound and weight.** Capture events, the ground kind given to each sound call and the audio mix at A, E and the 10.40 m fall. Hand hits fall within one step of 0.10 s, the last footstep falls on the finish step, and the kind matches the lip record at each site. It is `steel` at E, even though E stands over paving. The long fall shows a sag of 0.12 ± 0.01 m and one effort breath. A does not breathe.

14. **Milestone 4, interruptions.** Use the milestone 4 test controls, since nothing at A can break or move in the normal game. At A, once at step 30 and once at step 70, break the lip, block the target for 0.05 s and 0.20 s, apply a knockdown, and teleport. Each case ends in one owner, one `interrupted` event at most, no leftover hand pose and no body inside the wall. The 0.05 s block resumes and still finishes. After a break at step 30 the player falls with zero starting velocity and a new fall origin. Refuse the activity check once and expect an unchanged fall. Hold a two-handed item and expect the same, then a one-handed item and expect a catch with the item still owned afterwards. Stand a person on the standing point and expect reason `person`. Repeat a catch on a slow test support at 0.4 m/s and expect it to be carried, and at 0.6 m/s and expect reason `moving`.

15. **Milestone 4, touch and frame rate.** Repeat check 1 with real touches on `#jump`, and again while drawing at 30, 60 and 120 frames per second. All solving-step results are identical.

16. **Milestone 4, old callers.** Run the existing jump, player-controller, player-activity, free-roam and park-roof tests, and the movement courses, with `slc-ledge` expecting 55 ± 1 steps. Search `src` and `tests` for `.grab(` and `/.52`. No mantle code may use either. Parked cars pass from feet (−850.233, 14.075, −845.857), yaw −1.1188, with a rise of 1.671 − 0.794 = 0.877 m and 55 steps.

17. **Milestone 4, one continuous route.** With real keys and the normal camera, climb A, drop off the side you came from and walk 75.7 m by way of (295.9, 106.2) and (296.9, 105.2), in metres east and south, to a second panel stack with feet (312.549, −0.562, 39.403), yaw −0.3390 and lip 0.885. Its rise is 1.447 − 0.794 = 0.653 m and the pull takes 53 steps. Drop off the same side again. Then walk 308.6 m by way of (311, 38.9), (310.5, 30.9), (317, −114.6), (319.5, −117.1), (343, −192.1), (357.5, −214.6) and (367.5, −232.6) to the catering van on the plaza, with feet (370.371, 8.032, −243.065), yaw −1.1318 and roof 10.086. Its rise is 2.054 − 0.794 = 1.260 m and the pull takes 58 steps. Today's grab caught all three in the game. A search of the collision data with 0.42 m of clearance found the way open. The whole walk was not made in the game, and traffic and people were not included. Record at 60 frames per second. Nothing pops, the camera never enters a wall, and the player is never stopped while W is held toward the edge.

18. **Milestone 4, performance.** The new cost cannot be measured yet. For context, one whole game update at a corner by Modern Languages took 51.2 ms, and 58.8 ms at the 95th percentile, on the Mac that checked this spec, which is not Ralph. The jump lab's `cost()` works only at F with no boxes, so milestone 4 supplies the same method at A. First record today's cost per solving step at A with the old search. Then on Ralph run 21 paired batches of 120 solving steps with the reach always open and no valid lip, after one warm-up pair, with this item's provider attached and detached. The 20th sorted difference is at most 0.05 ms per solving step, and a query examines at most 64 lips. Repeat during a pull with a limit of 0.03 ms. These limits are chosen, since two solving steps per frame then cost at most 0.10 ms of a 16.7 ms frame. Drawing A during a pull adds no draw calls, triangles or textures over standing. The lip index for the full city uses at most 4 MB, also chosen. Record the time to build it at startup, which has no limit yet. If a chosen limit fails, report the measurement and do not raise the limit silently.

## Out of scope

* Hanging from a ledge, moving along it or dropping from it on purpose. That is ledge-hang-and-shimmy.
* Vaulting, hurdling and sliding over an obstacle without stopping on it.
* Fences, guard rails, ladders, trees and pipes.
* Running up a wall to gain height, and any catch above 2.30 m.
* Climbing on moving cars, buses and trains, and leaving water at an edge.
* Mantling by other characters.
* Pitched roofs and roofs higher than 3.60 m.
* New jump heights, fall damage values, stamina costs or an on-screen prompt.
