# Standing and walking on moving things

## Summary

The player stands, walks, turns and runs on any moving surface as if it were ground, and the surface carries them exactly. One registry describes every moving support the same way, whether it is an ION module, a GRT bus, an elevator car, an escalator tread, a pickup bed or a floating dock. A balance rule reads how sharply the support changes velocity and turns it into a lean, a one-step lurch, a two-step stumble or, on unscheduled supports only, a fall. Ordinary ION and bus service produces a visible lean and never takes control away. Stepping on or off carries the old support's velocity into the new surface, so a fast exit costs a stumble or a run-out. Milestone 4 applies the rule to the live ION trains and the Route 13 coach. The other four kinds get a tested adapter that their owning items bind, because none of them exists in the game today.

## References

I opened the web pages and documents below on 23 December 2026 unless an entry says otherwise. I did not count game footage for this item. Every game timing here comes from a count that another spec already records, or is marked chosen.

* [Human Response to Longitudinal Perturbations of Standing Passengers on Public Transport During Regular Operation](https://www.frontiersin.org/journals/bioengineering-and-biotechnology/articles/10.3389/fbioe.2021.680883/full), Krašna and others, 23 July 2021. Volunteers stood on a moving platform. A 1.0 m/s² braking pulse with 0.3 m/s³ jerk made 57% of forward-facing people step. Pulses of 1.5 m/s² and above made every forward-facing person step at least once. The 3.0 m/s² pulse loaded the safety harness in about 75 to 88% of trials. Take the order of outcomes: lean, one step, several steps, fall.
* [Passengers in motion](https://www.thecontactpatch.com/general/g0216-passengers-in-motion), The Contact Patch, 6 August 2013, revised 12 February 2015. It cites Dorn (1998) for tolerable limits of 0.6 m/s² standing free and 2.0 m/s² with a handhold. The ratio is 2.0 / 0.6 = 3.33. Take the size of the benefit of a handhold.
* [Expert Systems for Lift Traffic Design](https://liftescalatorlibrary.org/paper_indexing/papers/00000171.pdf), Peters and Dean, 2018. Table 5 gives 0.6 m/s² and 0.4 m/s³ for a 1.60 m/s lift. Take these for the elevator fixture.
* [Escalators and Moving Walkways](https://www.energycodeace.com/content/1011-escalators-and-moving-walkways), California energy code reference, undated. It gives a maximum escalator speed of 0.5 m/s along the steps and a maximum speed change of 0.3 m/s². Take both.
* [Design Criteria for Floating Walkways and Pontoons](https://www.tmr.qld.gov.au/-/media/busind/techstdpubs/Bridges-marine-and-other-structures/Design-criteria-Marine/DesignCriteriaFloatWalksPontoons.pdf?la=en), Queensland Transport and Main Roads, October 2015. Freeboard is 375 to 500 mm. Take the dock fixture's height above water.
* [UCharacterMovementComponent](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/UCharacterMovementComponent), Epic Games, undated. A character that jumps or falls off a moving base keeps the base velocity, including the tangential part of its rotation. Take this as the established rule for leaving a platform.
* [player-hit-reactions](player-hit-reactions.md) records counted reference footage and derives a 200 ms stagger lock, a 430 ms envelope and one 0.24 m recovery step. Reuse the step so that every loss of balance reads as the same body.
* [player-controller](player-controller.md) and [physics-and-ragdoll](physics-and-ragdoll.md) define the capsule, gaits, support attachment, gravity and falls used here.
* The game itself: [src/transit.ts](../../src/transit.ts), [src/ion.ts](../../src/ion.ts), [src/buses.ts](../../src/buses.ts), [src/things/player-controller/moving.ts](../../src/things/player-controller/moving.ts), [src/things/player-controller/feet.ts](../../src/things/player-controller/feet.ts) and [src/things/jump-and-landing/flight.ts](../../src/things/jump-and-landing/flight.ts).

## Player experience

I board the ION and stand in the aisle. The doors close and the train pulls away. My shoulders rock back a little, then I lean into the pull, and the platform slides off behind the window. I hold W and walk down the aisle at my ordinary pace. My shoes plant on the floor of the train and never skate. On a bend my view turns with the car. When the train brakes for Laurier I lean the other way, and at the final stop I rock once and settle.

If something blocks the track at cruising speed, the train stops dead. I pitch forward, catch myself with one step, then take two quick steps and have full control again in less than half a second after the stumble starts. If it happens while the train is still pulling away, I am already leaning into the pull and need only the one step. In a pickup bed the same thing happens when the driver brakes hard. If the truck hits a wall, I go down.

I walk off the side of a slow flatbed. I keep drifting in the direction it was going, land, and take two stumbling steps that way. If I start running in that direction before my feet touch, I run it out and lose nothing. An escalator picks me up at the comb without a hitch. A floating dock rises and tilts under me and my feet stay flat on it.

A good version feels like standing on ground that happens to move. The lean tells me what the vehicle is doing before I notice the scenery. A bad version shows any of these faults: shoes that slide, a body carried twice or left behind, a camera that keeps pointing at the old compass direction, a stumble at every ordinary stop, a long lock on the controls, or a body that stops in mid-air when it steps off.

There is no meter, prompt or extra button. The lean, the scuffing steps and the resulting position are the display.

## Behaviour and numbers

Use metres, seconds and the controller's 1/120 s solve. Axes are east, up and south. Values marked chosen have their reason beside them.

### Moving supports

A moving support is a surface with a pose that changes over time. Each has one owner and exactly one carriage route.

| Route | Who moves the player | Used by |
| --- | --- | --- |
| `frame` | The owner's existing code moves the player once per frame, before the physics solve. There is no physics body | ION modules through `Lrv.step`, and Route 13 through `movingCoach` |
| `driven` | `Moving` in player-controller sweeps and commits the carriage inside the solve | Elevator cars, escalator treads, pickup beds, docks and any later body |

Never apply both routes to the same support. The registry rejects a `frame` record for a support that already has a driven body, with reason `double carriage`. A later owner that turns its vehicle into a driven body must delete its old player carry in the same change. Keep the `frame` route for the ION and Route 13 because their floors, walls and doors are rebuilt once per frame in `world.vehicles` and `site.physics.coach`. Moving the floor inside the solve while the walls jump once per frame would push the player into a wall.

Under both routes the player's position in the support's local frame may change only through their own movement, a balance step or a contact. While they stand still, local drift must stay within 0.001 m, which is the tolerance player-controller already uses. Carried distance adds nothing to the walking phase. Heading follows the support's yaw exactly. Pitch and roll never tilt the root of the body, because the shoes adapt to the floor.

The camera yaw must follow the support's yaw. `Lrv.step` already does this. `Moving.apply` turns `p.heading` only, so for `driven` supports add the same committed yaw change to the chase camera's `yaw` (`ctx.city.cam`) after each solve. Do not add pitch, roll or shake.

Today `src/people.ts` hides the student when the camera arm is under 1.196 m and shows them again above 1.285 m. With the doors shut, a player who looks across the vehicle has an arm of 0.81 m in the ION and 1.18 m in the coach, so no lean can be seen. Looking along the aisle gives 3.26 and 2.19 m and shows the whole body. Keep that rule. In the close view the shift of the body and the step sounds are the only signs.

Shoes need separate work on each route. `SoleSupport` stores a planted shoe in the support's own frame only when the floor is a non-static physics body. The ION and coach floors have no body, so today it steps aside there and the shoe locks stay in world space, where they skate or release as the vehicle moves. On a driven plate the locks are right, but the stride direction comes from world displacement, so the legs would step along the carriage instead of along the player's walk. Milestone 1 fixes the direction and milestone 4 supplies the vehicle's matrix as the lock frame.

### The velocity the body feels

Let V be the horizontal velocity of the support at the point under the player's feet, including rotation. For a `driven` support, read it from `readMotion().floor.velocity`. That is the body's own velocity, and the physics service sets it to 0 on the solve in which a drive ends. An owner that sends one drive per solve, each ending on that solve, therefore moves the player correctly while the support reads as still. I measured this in Node with the real controller. So every owner of a moving `driven` support must give each drive an end at least one solve later than the current one, and replace it on the next solve. For a curved or accelerating path, aim at twice the next solve's displacement over two solves, so that the next position is exact. Refuse to count a support as moving correctly when its pose changes while its velocity reads 0: report it once with reason `drive ends early`. For a `frame` support, divide the carried displacement of that local point by the owner's own elapsed time. That time is the frame's dt for the ION, because `Run.step` integrates it. For the coach it is the change in `shift.now`, because `movingCoach` computes its distance from the clock alone. The player's own walking is never part of V.

A display frame can contain no solve, one or several. When it contains none, add its displacement and time to the next frame's. When it contains several, use the same V for each.

Keep a felt velocity F and a balance vector B, both horizontal, in m/s. On each solve of length h = 1/120 s:

1. Move F towards V by at most L × h, where L is the support's slew limit. Call the change in F the vector d.
2. If |V − F| is still greater than the support's gap limit G, move F directly to distance G from V. This last move is not added to d.
3. Set B = B × exp(−h / 0.40) + d.

The 0.40 s memory is chosen because it is close to the time one recovery step takes, so a bump shorter than a step fades and a sustained pull builds up. Because d is a change in velocity, frame rate has almost no effect.

| Support class | L | G | Reason |
| --- | --- | --- | --- |
| `service`: ION, buses, elevators, escalators | 3.0 m/s² | 1.8 m/s | Chosen. 3.0 m/s² is the strongest pulse in the 2021 study. The gap ends the sensation 1.8 / 3.0 = 0.60 s after an instant stop |
| `open`: pickup beds, docks and everything else | none | none | These bodies have real physical motion, so the body feels all of it |

A steady acceleration a settles at B = a × h / (1 − exp(−h / 0.40)) = 0.404181 × a. Zero acceleration gives zero.

| Motion | Largest B, m/s |
| --- | --- |
| ION service at 1.118 m/s² | 0.452 |
| Route 13 pullout, peak 23π² / 200 = 1.135 m/s² | 0.452 |
| Steady 1.360 m/s² | 0.5497 |
| Steady 1.361 m/s² | 0.5501 |
| ION emergency stop from 9.65 m/s cruise, if the train then stays still | 0.948 |
| The same stop in the live game, where the train creeps on | 0.81 to 0.94 |
| Pickup braking at 8 m/s² from 13.9 m/s | 3.192 |
| Pickup stopped in one solve from 5.0 m/s | 5.0 |

I evaluated the unmodified `Track` and `Run` source functions in Node over both directions of the current rail line, at 30, 60 and 120 updates per second, sampling the first, middle and last modules between the two stations. I used the smoothing described above with a form that differs by about 1%. The largest value was 0.463 with the slew limit, on the northbound middle module at 9.62 m/s, and 0.494 without it. Bends therefore stay below the lurch threshold. The coach formula gave 0.456 at 60 updates per second and 0.459 at 30. In the running game, sampled at 60 updates per second, the southbound second module, where the player stood, gave 0.457 and the coach 0.456. A second, separate calculation gave 0.468 and 0.501. The on-duty trains use the older timetable in `src/transit.ts`, which runs at up to 13.94 m/s. Bends would then give 0.60 to 1.21, but nobody rides them, because the on-duty player is the driver of a bus. If a later item lets anyone ride those trains, slow them first.

### Balance outcomes

Compare |B| with these thresholds on every solve. All are inclusive.

| |B| in m/s | Outcome | Steady acceleration that reaches it |
| --- | --- | --- |
| Below 0.55 | Lean only | Below 1.361 m/s² |
| 0.55 to below 0.80 | Lurch: one step | 1.361 m/s² |
| 0.80 to below 3.20 | Stumble: two steps | 1.979 m/s² |
| 3.20 and above | Fall | 7.917 m/s² |

The 0.55 threshold is chosen to leave ordinary service, at most 0.468, a margin of 0.082 while the study's 1.5 m/s² pulse still causes a step (0.404181 × 1.5 = 0.606). Real passengers also step at 1.0 m/s². The game is deliberately steadier so that a routine ride never interrupts the player. The 0.80 threshold is chosen so that 2.0 m/s², the published limit with a handhold, costs an unsupported player two steps (0.808). The 3.20 threshold is the physics item's knockdown change of velocity. With the `service` limits, B can never exceed 0.404181 × 3.0 = 1.213, so scheduled transport cannot knock the player down.

A player is unsupported unless another item reports a brace. A brace carries a factor from 1 to 3 that multiplies the lurch and stumble thresholds only. The largest factor is chosen just under the published ratio of 3.33. At 3 the thresholds are 1.65 and 2.40, and a fall stays at 3.20, so a grip never makes anyone immune to a crash. Seated, swimming, climbing and falling players are exempt and their B is held at zero. Walking and running use the same thresholds as standing.

The body moves relative to the support in the direction −B. A train that brakes throws the player towards its front. A train that accelerates throws them towards its rear.

**Lean.** Filter d / h with a 0.10 s time constant to get A. Let O = 0.40 × A − B. The trunk tips by 20° for each m/s of |O| in the direction −O, and leans by half of atan(|B| / (0.40 × 9.81)) in the direction +B. Cap each at 10°. Split the sum equally across Spine and Chest. These values are chosen to show the jolt first and the braced posture second. For a sudden 1.118 m/s² start, O peaks after ln(4) / 7.5 = 0.185 s at 0.447 × 0.4725 = 0.211 m/s, which is a 4.2° rock. The settled lean is 0.5 × atan(0.452 / 3.924) = 3.3°. Feet stay planted and control is unaffected.

**Lurch.** The body takes one 0.12 m step over 0.20 s. The distance is chosen as half the established recovery step. Position follows 0.12 × (3s² − 2s³), where s is the fraction of the 0.20 s. The nearer foot lifts 0.06 m at 0.10 s. Movement, looking, jumping and interacting all continue, and the 0.12 m is added to the player's own walking.

**Stumble.** The body takes two steps of 0.24 m, each over 0.20 s with the same curve, for 0.48 m in total over 0.40 s. Peak speed is 1.5 × 0.24 / 0.20 = 1.8 m/s. The trunk tips 18° in the direction of travel and returns to rest at 0.80 s. Movement input is ignored for the 0.40 s, and looking always works. Jump, use, melee, throw and pickup presses in that time are refused and not stored. At 0.40 s the held keys take effect again.

Two services share this lock. `ctx.controls.activity.begin('use', {owner, subtype: 'stumble', movement: 'free'})` refuses the action presses, but it leaves the movement keys active. The controller's new `holdInput` (below) stops those. End both with their own tokens at 48 solves. `begin` returns undefined when another action is active or the player is airborne. Then the other action keeps its own denials and the steps still play. The activity service can also clear the token itself when transport support ends, so finishing an already cleared token must do nothing.

A balance step moves the player through `requestMove`, which refuses a whole move that is blocked or unsupported. Test each step with `probeMove` first, take the height from its support, and shorten the step by bisection to the last clear, supported point within 0.002 m. A request made inside a motion listener runs at the start of the next solve, so the first movement comes one solve after `balance` is published.

**Fall.** Hand the body to physics with its full world velocity from before the change: the old V plus the player's own velocity. The [physics item](physics-and-ragdoll.md) owns the fall and the rise.

After a lurch or stumble starts, the same or a weaker outcome cannot start for 0.60 s, and never before |B| has fallen below 60% of its threshold (0.33 for a lurch, 0.48 for a stumble). One continuous pull therefore causes one response. A stronger outcome may replace a weaker one at any moment. It starts from the current position and abandons the rest of the earlier step.

### Timeline of one hard stop

Take a `service` vehicle at 9.65 m/s that stops in one frame at time 0 and stays still, with a standing player and B = 0.

| Time | Event |
| --- | --- |
| 0 | V becomes 0. F starts at 1.8 m/s after the gap limit and falls by 3.0 m/s² |
| 30 solves, 0.250 s | B reaches 0.55. `balance` is published with outcome `lurch` and the first step begins |
| 52 solves, 0.433 s | B reaches 0.80. `balance` is published with outcome `stumble`. The lurch would end at 54 solves, so it is cut after 22 of its 24 solves, with 0.118 m travelled |
| 73 solves, 0.608 s | F reaches zero. B peaks at 0.948 and then decays |
| 100 solves, 0.833 s | The stumble's 0.40 s lock ends and `ready` is published |
| 148 solves, 1.233 s | The trunk is upright |

The live train differs in two ways. First, `Run.step` sets the speed to 0 for one step and then accelerates again, at up to 1.118 m/s², towards whatever blocks it. The two events still come at 30 and 52 solves from cruise, but the peak is lower: 0.936 with a person 18.5 m ahead of the train's centre, where it can only creep, and 0.81 to 0.82 with 20 to 40 m. Second, a train that is still accelerating carries B of about 0.45 in the other direction. That cancels part of the stop, so an emergency stop just after pull-away, with a person 40 m ahead, peaks at 0.66 to 0.68 and gives one lurch at 44 to 45 solves and no stumble. With the person only 18.5 m ahead it peaks at 0.83 to 0.84, and the stumble follows at 66 to 67 solves. All three results are correct behaviour. I computed them from the source functions at 30, 60 and 120 updates per second.

### Vertical motion

Vertical acceleration never enters B, because it does not tip a standing person. Instead the hips drop by 0.02 m for each m/s² of upward support acceleration and rise by the same amount for downward, limited to 0.04 m either way and filtered over 0.10 s. The coefficient is chosen so that a 0.6 m/s² elevator start gives a 0.012 m dip that can be noticed but does not look like a squat. The knees bend and the shoes stay on the floor.

Today a player stays on a `driven` support however fast it drops. If one accelerates downward faster than 15.8 m/s², release the player into the air with the support's previous point velocity. That is the player's gravity in `src/things/player-controller/step.ts`, not 9.81. At any gentler rate the player would fall fast enough to stay on the floor. An elevator car dropped faster than that moves away from the feet.

### Stepping on and off

Every change of support compares the old support's point velocity at the moment of leaving with the new support's point velocity at the moment of contact. Still ground has zero velocity. Let S be old minus new, horizontal only.

1. On leaving, the player keeps S as world velocity. In the air it stays constant until something blocks it, which jump-and-landing already implements as `carry` when the player walks or jumps off a support that still exists. The player's own air steering applies on top. When the support body vanishes, `carry` does not exist yet on the first air solve, so the steering wrongly takes 4.472 m/s down to 4.325 for that solve. Controller addition 2 removes this.
2. On contact, compute the run-out credit C. Let s be the direction of S. C is the player's requested velocity along s minus their own relative velocity along s at the moment of leaving, never less than zero. The largest request is the 5.8 m/s run.
3. Let E = max(0, |S| − C). Add a vector of length E, in the direction −s, to B. Then apply the balance table on that solve.
4. Set F to the new V, so the difference is not counted twice.

| Case | S | C | E | Result on still ground |
| --- | --- | --- | --- | --- |
| Step off an escalator | 0.5 | 0 | 0.5 | Lean |
| Walk off the side of a bed at 1.0 m/s | 1.0 | 0 | 1.0 | Stumble |
| Walk off the side at 3.0 m/s | 3.0 | 0 | 3.0 | Stumble |
| The same, then hold run in the direction of travel before landing | 3.0 | 5.8 | 0 | Run on |
| Walk off the side at 3.2 m/s | 3.2 | 0 | 3.2 | Fall |
| Run off the front at 3.0 m/s, own speed 5.8 | 3.0 | 0 | 3.0 | Stumble |
| Step from ground onto a bed passing at 1.0 m/s | −1.0 | 0 | 1.0 | Stumble towards the rear |

The run-out credit is chosen so that a skilled exit is rewarded with the ordinary movement keys. The player's ordinary jumping or running speed never counts towards E, so an ordinary running jump on still ground has E = 0.

The controller already brakes leftover ground speed at 1.93 / 0.20 = 9.65 m/s², which glides v² / 19.3 metres along the player's whole velocity v on the new surface. Keep that glide and add the balance step to it. v includes the player's own walk. Someone who walks off the side at w = 1.93 m/s therefore glides S × √(S² + w²) / 19.3 in the direction of travel: 0.554 m at S = 3.0, 0.113 m at 1.0 and 0.052 m at 0.5. With the 0.48 m stumble, an exit at 3.0 m/s moves 1.034 m after contact and one at 1.0 m/s moves 0.593 m. With no walking of their own, as when a support vanishes, the glide is S² / 19.3: 0.466, 0.052 and 0.013 m.

If jump-and-landing resolves the same contact as a roll, hard landing, injury or down, its result wins and E is discarded. If it resolves a soft or crouched landing, this item's outcome plays. A grounded step between supports of equal velocity, such as two treads of an escalator, gives E = 0 and no event.

### Six kinds of support

All fixture sizes are chosen to fit the 0.29 m capsule with room to walk, unless a source is given.

* **ION module.** Five modules per train, class `service`, route `frame`. Service acceleration is 1.118 m/s². In normal play the speed between the two stations is capped at 9.65 m/s southbound and 9.62 m/s northbound, which I computed from the current track lengths of 736.9 m and 735.1 m. Jumping stays disabled while `phys.riding` is true, as today.
* **GRT bus.** Class `service`, route `frame` for the Route 13 coach. It moves 23 × (1 − cos(πt / 10)) / 2 m over 10 s with a peak of 23π / 20 = 3.61 m/s at 5 s. `phys.riding` is false on the coach, but player-activity-state already gives its riders the `passenger` role, which refuses jump, fight, throw and pickup. Kneeling is a slow vertical motion and needs no special case.
* **Elevator car.** Class `service`, route `driven`. The fixture has a 1.6 m by 1.4 m floor and rises 10 m at 1.6 m/s with 0.6 m/s² and 0.4 m/s³. Each speed change lasts (1.6 − 0.6² / 0.4) / 0.6 + 2 × 0.6 / 0.4 = 4.1667 s and covers 3.3333 m. The cruise lasts (10 − 6.6667) / 1.6 = 2.0833 s, so the ride takes 10.4167 s.
* **Escalator.** Class `service`, route `driven`. The fixture runs at 0.5 m/s, inclined 30°, with a step pitch of 0.396 m along the incline. That gives a rise of 0.198 m, just inside the 0.200 m step limit, and a run of 0.343 m. It climbs 20 × 0.198 = 3.96 m and has two flat steps at each end. A standing ride takes (20 + 4) × 0.396 / 0.5 = 19.008 s. Each tread is one driven body whose collision top is a flat facet that follows the path. Neighbouring facets join into a continuous ramp, so the capsule never strikes a riser, and the visible shoes rest on the drawn tread. The slope is below the 40° limit. Each tread has its own record. `drive` must start from the body's current pose, so a tread that reaches the end is removed and registered again at the start with a new generation. Do this only under the landing plate, where nobody can stand on it.
* **Pickup bed.** Class `open`, route `driven`. The fixture has a 1.40 m wide, 1.70 m long floor, 0.80 m above the ground, with 0.50 m sides and tailgate that block the capsule.
* **Floating dock.** Class `open`, route `driven`. The fixture is 2.4 m by 6.0 m with its deck 0.425 m above the water, inside the published range. It heaves ±0.04 m and rolls ±2° with a 4 s period. The largest vertical acceleration is 0.04 × (2π / 4)² = 0.099 m/s² and the edge moves 1.2 × sin 2° = 0.042 m, so a standing player never steps.

## States and edge cases

The rider has five states: `off`, `riding`, `lurch`, `stumble` and `airborne`. Physics owns the state after a fall. `off` becomes `riding` on the first solve with a moving support. `riding` becomes `airborne` when the support is lost, and `airborne` becomes `off` or `riding` on contact. `lurch` and `stumble` return to `riding` or `off` when their steps finish, or become `airborne` if the support vanishes, which also ends the lock.

* **Walls, glass, doors and furniture.** Sweep each balance step with the full capsule. When it is blocked, stop at the last clear position, drop the rest of the distance and keep the original duration. An intact pane blocks like a wall. A moving door leaf keeps its own pinch rule in player-controller. No damage results from a blocked step.
* **Open edges.** A lurch or stumble stops at the last supported position. It never pushes the player off a bed, dock or platform. Only a fall can carry the body over an edge. This is chosen so that a small jolt never causes a drop the player did not choose.
* **Both bodies.** A `driven` or `frame` support keeps its path and receives no push. Report the player's 75 kg weight and contact point through `load` so that a dock or suspension owner can respond. A static wall is unmoved. A loose object in the path is handled by the controller's ordinary contact with free bodies.
* **Crushing.** When a driven floor or wall would press the player against another solid, player-controller shortens the drive and reports `driveStop`. This item adds nothing to that decision.
* **Support removed.** If the support's body or record disappears while the player rides it, release them with its last point velocity. If the owner reports that it teleported, use the new pose as the start of a fresh history with B = 0 and F = V, and take V as zero for that one sample.
* **Elevator travel by menu.** `rooms.choose` still teleports the player between floors. Treat it as a teleport. The history resets and the ride has no effect on balance until building-elevators supplies a moving car. That item has a wishlist entry but no spec or code yet.
* **Pause, blur and long frames.** Pause freezes B, F and every timer. Blur clears held keys, and a stumble still finishes. When a frame is longer than the solver accepts, divide the displacement by the simulated time only.
* **Clock changes.** `Transit.syncTime` can move an empty train. Mark that module's record as teleported. It does not move an occupied train. When the coach's next boarding window opens with nobody aboard, `movingCoach` returns it to the bay in one frame, so mark that sample teleported too. A pinned clock stops the coach and the timetable. V is then zero and nothing else changes.
* **Hit reactions.** player-hit-reactions is a spec without code. Until it exists, only a physics fall can interrupt this item. Once it exists, its stagger, knockdown or claimed body wins over a lurch or stumble. Cancel the remaining balance step, keep B decaying and stay carried by the support.
* **Overlapping doorway.** While a player stands across a train door and the platform, the owner that currently carries the player supplies V. Train doors open only at zero speed, so S is zero.
* **Weather, light and season.** Rain and ice change grip only through the controller's coating, which `ground-material-behaviour` sets today and already drops on a moving floor. They do not change the thresholds.
* **Failure.** A record with a non-finite pose is ignored for that frame and reported once. If the pose is still invalid after 0.10 s, release the player with the last valid velocity. An error in this item's update releases only this item and anything that requires it, and the existing carriage of the ION, Route 13 and `Moving` continues without balance responses. An error in `setup` is different: it stops every feature and shows the failure screen. Therefore let `setup` only register callbacks, and check vehicles and fixtures later, where a missing one is reported and skipped.
* **Restart.** Stopping the item removes its listeners, records and pose offsets. A callback from an earlier session, generation or support revision is dropped.
* **Saving.** Nothing is saved. A reload starts with F = V and B = 0, so it cannot cause a stumble. Fixture supports exist only in the page that made them. After a reload, reset the test case again.

## Interfaces

### Provided

Register a thing with id `moving-platform-riding` in `src/things/moving-platform-riding/`. Its `requires` list is `player-controller`, `physics-and-ragdoll`, `jump-and-landing`, `player-activity-state` and `character-animation`, because `ctx.get` refuses any id that is not listed. Register the action owner with `ctx.controls.activity.register('moving-platform-riding', {use: 0})`.

* `registerSupport(record)` returns an idempotent remover. A record has `id`, `kind`, `class`, `route`, `revision` and `body` for a driven support. A `frame` record has `sample()`, which returns the pose before and after the owner's carry, the elapsed time defined above and `teleported`. One id has one live record. Refuse a duplicate id, an unknown `kind`, `class` or `route`, a `driven` record without a live body and any non-finite number, each with a named reason. Never accept such a record silently.
* `readSupport()` returns an immutable record: id, kind, state, local position, V, F, B, brace factor and revision. It returns null on still ground.
* `brace({actor, token, factor})` returns a release function. Factors outside 1 to 3 are refused. The largest active factor applies.
* `onBalance(listener)` delivers `support`, `crossing`, `balance`, `ready`, `released` and `load` in commit order, each with session, generation, step, support id, direction and strength. `crossing` is published on contact and carries S, C and E. `balance` carries the outcome `lurch`, `stumble` or `fall`. Listeners run inside the controller's commit. An error is caught and logged, but a slow listener delays every solve, so listeners may only store the event and do their work in the next frame.
* `bindStumble(callback)` lets stumble-and-balance own the animation of both step outcomes. If nobody binds it, or the callback refuses, the steps above play. The distances and the 0.40 s limit on lost control stay in force.

These hooks are for items that are not built yet. transit-rider-body uses `readSupport` for sway, `brace` while a hand holds a pole or strap, and `onBalance` for an unheld stumble. climb-onto-vehicles registers roofs and beds as `open` supports and uses `crossing` and `fall` to throw the player off. grt-bus-fleet registers each bus and may turn the coach into a driven body, provided that it removes the old carry. building-elevators, shorelines-and-docks and the vehicle items register their own bodies. I found no wishlist item that owns escalators, so `kind: 'escalator'` is available to whichever building item first places one.

### Used

From player-controller: `readMotion`, `onMotion`, `requestMove`, `canStand`, `attach` and `probeMove`. Balance steps are sent as the difference between successive curve positions, using `requestMove` with this item's owner name and a new token for each call. That call does not change the walking phase or velocity. From physics-and-ragdoll: `drive`, `read` and, for a fall, `service.falls.playerDown(true)`, which takes the Walker's `vx`, `vy` and `vz` as world velocity. Set them to the world velocity stated above immediately before the call. From jump-and-landing: its inherited `carry` and `landingResolved`.

Three connections do not exist and must be added:

* **Pose.** `Person.reception` is one slot and jump-and-landing owns it, and nothing runs between `life.pose` and `finishPose` in `src/main.ts`. Milestone 2 adds one `balance` slot on `Person`, called at that point in both the normal and the isolated test branch. After it changes the hips, call `actor.feet.refit(actor)`.
* **Vehicle samples.** A feature's context has no access to `transit` or `site`. Milestone 4 exports one hook from `src/things/moving-platform-riding/thing.ts`, found through a WeakMap in the way main.ts already finds the controller, and main.ts calls it with the samples.
* **Footsteps.** `sound.tick` plays a step when the walking phase crosses π, and balance steps do not change the phase. Publish an item event for each foot that lands and call `sound.engine.foot` with the floor material. It is silent until the audio engine is active.

The controller needs five additions. Milestone 1 makes 1, 2, 3 and 5, and milestone 2 makes 4:

1. `Moving.apply` adds the old floor's velocity when the player leaves a moving floor. It must also subtract the new floor's velocity on a grounded step onto a moving floor. A landing must do the same when no flight owner answers. jump-and-landing already subtracts it for soft and crouched landings, so do not subtract twice.
2. Add `releaseSupport({velocity, ...request})`, which makes the player airborne with the given world velocity in a single commit. The velocity must reach jump-and-landing as `carry`, so that air steering does not reduce it. Use the same path when `stage` finds that the support body is gone.
3. Report the committed support yaw in the motion record, so that this item can turn the camera.
4. Add `holdInput({owner, token, steps})`, which treats the movement keys as released for at most 48 solves and returns a release function. It does not touch looking, momentum or braking.
5. In `SoleSupport`, set the support's `direction` from the player's velocity relative to the floor.

### Existing code and its callers

Keep the player carry in `Lrv.step`, including its yaw and velocity rotation. Keep the `shift.aboard` carry in `movingCoach`, including the seat endpoints. Add only the pose sample beside each. In `src/main.ts` the order remains `controller.frame`, `life.step`, `transit.tick`, `shift.platform` and `site.route13`, then `host.update`. Read the `frame` samples after `site.route13` and before `host.update`. The isolated test branch runs `life.step`, `host.update`, `chase.tick`, `life.pose` and `finishPose` only. It has no transit, coach or sound, so checks on live vehicles cannot use it. Do not change `Run.step`: its one-frame emergency stop protects people on the track, and the slew limit handles what the rider feels.

These tests cover the touched code and must pass unchanged: `tests/transit.test.mjs`, `tests/park-transit.test.mjs`, `tests/ion-shift.test.mjs`, `tests/ion-crossing.test.mjs`, `tests/stations.test.mjs`, `tests/bus-duty.test.mjs`, `tests/route13.test.mjs`, `tests/route13-play.mjs`, `tests/terminal.test.mjs`, and the player-controller, physics-and-ragdoll and jump-and-landing suites. The ION cases in movement-test-courses must give the same results. No file is deleted or moved, and no saved value is affected.

When two rules could decide the same outcome, use this order: a physics fall, then a hit reaction, then a landing outcome other than soft or crouched, then this item, then ordinary walking.

## Coverage

| Kind | Where it works when this item is finished | Instances | Placement data |
| --- | --- | --- | --- |
| ION | Both directions of the campus line between the track ends, through University of Waterloo and Laurier | Normal play: 2 live trains with 5 modules each, 10 records. On-duty bus play (`?shift`): 4 trains, 20 records | `src/rail-line.ts` and the service extract in `src/ion-day.ts` |
| GRT bus | The Route 13 coach at stop 1262, starting at (92.980, −447.552) | 1 in normal play. 0 on duty, where `site.route13` is never called | `src/terminal-plan.ts` |
| Elevator car | Test fixture. Campus elevators still change floors by menu | 0 in the world | building-elevators |
| Escalator | Test fixture. A search of `src/` and `design/` finds none | 0 in the world | The building item that places one |
| Pickup bed | Test fixture. The loaded models are a sedan, a utility vehicle, a hatchback and a sports car | 0 in the world | vehicle-framework and trunk-and-cargo-storage |
| Floating dock | Test fixture. The game has only fixed loading docks | 0 in the world | shorelines-and-docks |

The rule applies to every registered support, everywhere on the map, at all hours. Parked buses at the terminal do not move and need no record. Four kinds have no live instance yet. Publish `coverage()` with the count of live records per kind and owner, so that a missing owner reads as 0 and not as finished. Count fixtures separately.

## Art direction

This item adds motion to the existing student and no new world art. The silhouette must stay a relaxed standing person who is reacting to a push. Arms hang and open outward by up to 12° in a lurch and 25° in a stumble. These angles are chosen to separate the two at the normal camera distance. Hands do not reach for a pole, because transit-rider-body owns that. Knees flex before the hips move. Neither shoe may pass through the floor or slide more than 0.005 m while planted, which is the plant tolerance in the physics spec.

Each recovery step plays one ordinary footstep sound for the floor material at the moment the foot lands. A lurch has one and a stumble has two. A step that is cut short plays none. Do not add a voice, a camera shake or a screen effect.

The fixtures use plain boxes in the existing laboratory material and appear only under `?qa`. The budget in normal play is 0 added triangles, 0 draw calls and 0 MB of textures, for one player. In a fixture the chosen limits are 30 boxes, 360 triangles and 30 draw calls. An escalator fixture has 24 moving treads and 2 landings, which makes 26 boxes and 312 triangles.

There is no reduced-detail version of the motion. Render the approved player model beside the result as the reference asset. With the item idle, a frame must match a frame with the item disabled within 1 per 8-bit RGB channel at every pixel.

## Milestones

```json
[
  {"title": "Exact carriage on driven supports", "goal": "Add the support registry, controller additions 1, 2, 3 and 5, camera yaw on turning floors and a replayable test stand that drives plates with set velocity profiles. The player stands, walks and turns on a moving plate with no drift and keeps its velocity when it is removed."},
  {"title": "Lean, lurch, stumble and fall", "goal": "Add the felt velocity, the balance outcomes, the pose slot, input hold, step sounds, braces, blocked steps, open edges and re-arming, with a performance check against the budget."},
  {"title": "Momentum when stepping on and off", "goal": "Carry velocity across every change of support, apply the run-out credit and agree with the landing owner about which outcome plays."},
  {"title": "Live ION and Route 13 rides", "goal": "Register both trains and the coach on the frame route without a second carry, lock the shoes to their floors, and show the full station-to-station ride, the emergency stop and the bus pullout with a replayable clock."},
  {"title": "All six kinds and coverage report", "goal": "Add adapters and working fixtures for the elevator car, escalator, pickup bed and floating dock, and publish the count of live supports by kind across the map."}
]
```

## Acceptance checks

Use this setup unless a check states otherwise. The field origin is 588.2 m east, 172.3 m south, height −2.1355 m. The harness case sets `when` to 2026-06-16T12:00:00-04:00, `sky` to Clear with no wind, `seed` to 138 and 960 × 600 pixels at scale 1. Changing `Date.now` alone would not set the game clock. The player starts idle with yaw 0, which faces north, and pitch 0.18. Record the normal following camera and a wide camera at (588.2, 7.8645, 192.3) looking at (588.2, −1.1355, 172.3) with a 55° vertical field of view. The wide camera never moves with the player. `walk.controllerTest` has its own fixed wide camera at another place, so `platformTest` must supply this one.

Wait for `player-activity-state/ready`, isolate activities through that fixture, reset the case, and then wait for `player-controller/ready` and `moving-platform-riding/ready`. The controller's wait throws before a reset. A stepped ride can outrun loading: `shift.now` then stands still, so wait in real time until it moves and count no solves meanwhile. This item must register its own capture with `registerCapture('moving-platform-riding', …)`, including `prepare`, `ready`, `observe`, `dispose` and `target`.

None of the new test tools exists today. The field, station, module and terminal views were visited in the game at revision d59661e5 and are clear. Milestone 1 delivers `walk.platformTest` with `reset(case)`, `advance(seconds, hz)`, `read()`, `trace()`, `on(event, inputs)`, `record(wide)`, `measure(now)` and `clear()`. It wraps `walk.controllerTest`, whose laboratory can already place driven boxes. It replaces a linear drive on every solve from a `beforeStep` callback, each ending two solves ahead as described under The velocity the body feels, and can start a support already moving with F = V. Model the runner on `tools/things/player-controller/check.mjs` and put it in `tools/things/moving-platform-riding/check.mjs`. Positions below are relative to the field origin. The standard plate has half sizes (3, 0.05, 3) m with its top at 0.40 m. The field is not flat: under the plate's path, `ground.bin` gives heights from about 0.13 m above the origin to 0.13 m below it, so the plate clears it. Allow 0.002 m on positions and one solve on event times unless a check gives another limit.

The standard profile moves east. It accelerates at 1.118 m/s² for 4 s to 4.472 m/s, holds for 1 s, then brakes at a stated rate. The first two parts cover 0.5 × 1.118 × 16 + 4.472 = 13.416 m. All profiles start with the plate at x = −11.18 m.

1. Milestone 1, normal and wide views. Run the standard profile with 1.118 m/s² braking, and hold W from 4.0 s to 5.0 s. The plate travels 13.416 + 8.944 = 22.36 m and stops at x = +11.18 m at 9.0 s. The player ends at x = +11.18 m and 1.93 × (1 − 0.15 + 0.10) = 1.8335 m north of the start. Local east drift stays within 0.001 m on every solve. Walking phase changes only between 4.0 s and 5.2 s. The stride points north, not along the carriage.

2. Milestone 1, normal and wide views. Place the player 1.0 m north of the centre of the standard plate at the origin and turn the plate by +90° at a constant rate over 3 s, with no input. The player follows a quarter circle and ends √2 = 1.4142 m from the start. Player heading and camera yaw both change by π / 2 = 1.5708 within 0.001. The same part of the plate stays under the shoes.

3. Milestone 1, edge case. Run the standard profile and remove the plate at 4.5 s. The next solve is airborne with an eastward velocity of 4.472 m/s within 0.001, not zero, not 8.944 and not the 4.325 that today's code gives on that solve. The 0.40 m fall takes √(2 × 0.40 / 15.8) = 0.225 s, or 27 to 28 solves. The player lands 4.472 × 0.225 to 4.472 × 0.2333 = 1.006 to 1.043 m further east. Then place a plate with its top at 2.00 m and drive it downward at 20 m/s² from rest for 0.30 s, which is 0.90 m. Require an airborne player on the first accelerating solve, and a gap of 0.5 × (20 − 15.8) × 0.30² = 0.189 m within 0.02 m at 0.30 s. At 10 m/s² the player stays on the plate.

4. Milestone 2, normal and wide views. Repeat the profile of check 1 with no input. The largest |B| is 0.452 within 0.005. No `balance` event occurs and control is never locked. Images at 0.18 s, 3.0 s and 4.2 s show a rock towards the rear, a slight lean towards the front and a rock towards the front.

5. Milestone 2, normal and wide views. Use the standard profile with a 1.6 m/s² brake on an `open` plate. Braking starts at solve 600. |B| peaks at 0.646 within 0.005. One `lurch` occurs at solve 694 within one solve, and no stumble. The body moves 0.12 m east relative to the plate over 24 solves, starting on the solve after the event. Repeat while holding W from 5.5 s to 6.5 s. The walk continues without a pause and the same 0.12 m is added.

6. Milestone 2, normal and wide views. Use a 3.0 m/s² brake. A `lurch` occurs at solve 631 and a `stumble` at solve 654, each within one solve. |B| peaks at 1.182 within 0.005. From the position at solve 654 the body moves 0.48 m east relative to the plate by solve 703. Hold W from 5.5 s to 6.5 s and press Space at 5.6 s. Solve 654 is 5.45 s, so movement north begins at 5.85 s, the Space press is refused and no jump follows it. The item's trace holds two foot-landing events for the stumble and none for the interrupted lurch. The isolated field does not run `sound.tick`, so this check counts events. Listen to the sound in normal play.

7. Milestone 2, edge cases. Each uses the 3.0 m/s² brake. Add a wall as a second part of the plate's body, so that it moves with the plate, with 0.30 m of clear travel ahead of the capsule. The total movement is 0.30 m and the lock still ends on time. With the player 0.20 m from the open east edge, they stop at the edge and stay supported. With `brace` at 3, no step occurs because 1.182 is below 1.65. With a stop in one solve on an `open` plate, |B| is 4.472 − 0.0371 × 0.9794 = 4.436 within 0.005, which is above 3.2, so physics takes the body on solve 601. The body then travels east relative to the stopped plate. With the same stop on a `service` plate, a `lurch` occurs at solve 631 and a `stumble` at solve 654, |B| peaks at 0.939 and there is no fall. Rebinding the service halfway through a stumble leaves no locked control and no pose offset.

8. Milestone 2, performance. The paired timer in `controllerTest.measure` refuses a field with any body in it and runs only the controller, so `platformTest.measure` needs its own. Run it at the field with no plate, using the real clock saved before the page clock is pinned. Run one warm pair and 21 measured pairs of 120 solves, with this item disabled and enabled. Sort the paired differences and take entry 20, since ceil(0.95 × 21) = 20. Require at most 2.4 ms per batch. That is a chosen limit of 0.02 ms per solve, 8% of the controller's own 0.25 ms allowance, and nobody has measured it. Record the first result before tuning anything. Repeat on the standard plate at constant speed. Compare one frozen frame with the item enabled and disabled in both views. The largest difference is 1 per 8-bit RGB channel, with 0 added draw calls.

9. Milestone 3, normal and wide views. Use an `open` plate with half sizes (3, 0.05, 1.5) m, top at 0.40 m, starting at x = −6 m and already moving east at 3.0 m/s. Hold W from 0 s. The player reaches the north edge after 0.15 + 1.5 / 1.93 = 0.927 s, or solve 112. They leave with 3.0 m/s eastward. The ground there is about 0.04 m above the origin, so the fall is about 0.36 m and takes 25 to 28 solves, 0.625 to 0.700 m further east. `crossing` reports S = 3.0 and E = 3.0 within 0.02. Release W on `crossing`. A `stumble` moves them 0.48 m east. They land with 3.0 m/s east and their own 1.93 m/s north, so the ordinary braking glide adds 0.554 m east and 0.357 m north. They stop 1.034 m east of the contact point within 0.03 m.

10. Milestone 3, normal and wide views. Repeat check 9, but on `supportLoss` release W and hold D and Shift for 1.0 s. The credit is 5.8 and E = max(0, 3.0 − 5.8) = 0. No balance event occurs. Without the northward walk the capsule slides down the plate's edge, so the fall takes about 33 solves. Air steering adds about 5.8 × (1 − 0.9672³³) = 3.9 m/s to the 3.0 m/s carry, so the player lands running east at about 6.9 m/s and settles to 5.8 m/s.

11. Milestone 3, edge cases. Repeat check 9 at 0.5, 1.0 and 3.5 m/s. Expect a lean, a stumble and a fall. At 0.5 m/s the peak |B| is 0.50, below 0.55. Then use a plate with half sizes (3, 0.04, 1.5) m and its top at 0.15 m, starting at x = −3 m and moving east at 1.0 m/s. The player starts on the ground at (0, 0, −3) and holds S from 0 s. They cross the plate's north edge at 0.927 s, when its centre is at x = −2.07 m, and S is released on `crossing`. The player is carried east at 1.0 m/s and stumbles west relative to the plate by 0.48 m plus a 0.113 m glide. An ordinary running jump on still ground gives E = 0. For the roll, repeat check 9 with the top at 0.90 m, because a roll needs a drop of at least 0.75 m, and remove the plate on `supportLoss`. A plate that keeps moving alongside stands in the path of the roll, and jump-and-landing then answers `crouch`. The fall takes about 40 solves. Press Space while descending, 0.10 s before contact. The contact resolves as a roll and produces no `balance` event.

12. Milestone 4, normal and wide views. Add an `ion-ride` case that copies the setup of `ion-depart` in movement-test-courses, which is reviewed and must not change: platform position (53.841045, −376.384712), yaw 2.186162, trip 115, service second 28779, day 20804. The harness pins the game clock, so the case must replace `transit.syncTime` with a fixture that supplies 28779 plus the simulated time, as that course does. Hold W from 0 to 1.0 s, then turn the view by +1.5708 to look along the aisle, and continue until service second 28895. That is 116 s, or 6,960 ticks of 1/60 s. Use the course's wide eye at the station and a second eye 8 m to the side of module 1 and 3 m above its floor. The second eye follows a registered capture target, `moving-platform-riding/module-1`, which this milestone adds. Departure is at 28800 s. The local position stays within 0.001 m from 2.0 s until arrival at Laurier, scheduled at 28885 s. `readSupport` reports speeds up to 9.65 m/s. |B| stays below 0.50 and there are no balance events. The displacement of the player equals that of the module, which proves a single carry. Planted shoes stay within 0.005 m in the module's frame.

13. Milestone 4, edge case, normal and wide views. In the same ride, place a stationary test person on the track 18.5 m ahead of the train's centre at service second 28830, when the train has cruised long enough for B to be near 0. main.ts rebuilds `shift.people` on every update, so a person added from outside is lost. This milestone must add a named `?qa` control that adds the person after that line and before `transit.tick`. The remaining distance is 18.5 − 18.1 − 0.32 = 0.08 m, less than the 9.65² / 2 − 0.05 = 46.5 m limit in `Run.step`, so the train stops in one frame. A `lurch` follows at 30 solves and a `stumble` at 52 solves, each within two solves because the frame boundary may fall between them. The peak is 0.936 within 0.02 and no fall occurs. Control returns 48 solves after the stumble. The player stays inside the car. Use the module eye for the wide view. Remove the test person after 5 s. The train continues and reaches Laurier at about 28894.4 s, before its 28905 s departure, with no further event. Repeat with the person 40 m ahead and expect the same two events with a peak of 0.80 to 0.83. Repeat with the person 40 m ahead when the train first reaches 9.6 m/s, and expect one `lurch` at 43 to 47 solves, a peak of 0.65 to 0.69 and no stumble.

14. Milestone 4, normal and wide views. In normal play, not `?shift`, use a `transit.syncTime` fixture that starts at service second 29780. The 29820 s trip opens its doors 45 s before departure, at 29775 s. `Shift.platform` sets `aboard` only when the player enters, so run one frame with them outside the coach and then place them in its aisle at (92.980, 6.688, −447.552). No ticket or transfer stage is needed. Set the view yaw to 1.5708, along the aisle. The floor height is 6.4287 + 0.259 = 6.6877 m. Record from (88.454, 12.0, −431.559) looking at (82.824, 7.4, −442.157). Departure is at 29820 s. After 10 s the coach has moved to (72.668, 6.382, −436.762). The player has moved with it by 23.0 m along the ground within 0.05 m, with local drift within 0.001 m. |B| peaks at 0.456 within 0.01, with no balance event. The largest reported speed is 3.61 m/s within 0.02. Space does nothing during the ride, as today.

15. Milestone 5, normal and wide views. Ride the elevator fixture. It arrives at +10 m after 10.4167 s, with 1.6 m/s at 5.0 s. The hips dip 0.012 m within 0.002 m during the start. Local drift is within 0.001 m and |B| is 0. Walk 0.4 m across the floor and back during the ride. For this check raise the wide target to 5 m above the origin.

16. Milestone 5, normal and wide views. Stand on the first flat tread of the escalator fixture with no input. The ride to the upper comb takes 19.008 s for a full 24-step path, less the start offset divided by 0.5 m/s. The rise is 3.96 m. The stay on one tread shows no riser contact and no step event. Boarding and leaving give S = 0.5, no balance step and a glide of 0.013 m. Treads that pass the end return to the start as new records, and the record under the player never changes generation. Then walk up with W held and require a shorter ride with no blocked contact. As an edge case, stop the band at 0.3 m/s² from 0.5 m/s. |B| reaches at most 0.404181 × 0.3 = 0.121.

17. Milestone 5, normal and wide views. In the pickup bed, start at x = −6 m and brake at 8 m/s² from 13.9 m/s with F = V at the start. The stop takes 13.9 / 8 = 1.74 s and 13.9² / 16 = 12.08 m, so the bed ends at x = +6.08 m. |B| peaks at 3.192 within 0.005, so the result is a stumble that the bed's front wall may shorten, and not a fall. Stop the bed from 5.0 m/s in one solve and expect a fall. On the dock, stand for 8 s and walk its length. The feet follow a ±0.04 m heave and ±2° roll with no more than 0.005 m between shoe and deck, and no balance event occurs.

18. Milestone 5, coverage. In normal play, take the terminal pose and wide view of check 14 and call `coverage()`. Expect ION 10 and bus 1. In `?shift` play expect ION 20 and bus 0. Expect elevator, escalator, pickup and dock to be 0, or the number their owners have registered by then, listed by owner. Attempt to register a `frame` record for a driven body and require a `double carriage` refusal with the player still carried once. Attempt an unknown kind and a duplicate id, and require a named refusal for each. Run every test named under Interfaces and require no new failures.

## Out of scope

* Gripping poles and straps, sitting sway and passenger poses belong to transit-rider-body and commuter-and-passenger-poses.
* Climbing onto car roofs, holding on and being shaken off belong to climb-onto-vehicles and ledge-grab-and-mantle.
* The shared stumble animation for every cause belongs to stumble-and-balance.
* Falling bodies and getting up belong to physics-and-ragdoll and player-ragdoll-and-get-up. Landing grades and rolls belong to jump-and-landing.
* Real elevator cars, doors and calls belong to building-elevators. Real docks and water motion belong to shorelines-and-docks. Pickup bodies belong to vehicle-framework and trunk-and-cargo-storage.
* Bus routes beyond the Route 13 pullout belong to grt-bus-fleet and grt-network-and-timetables. The profile of an ION emergency brake belongs to ion-light-rail-vehicles.
* Balance of residents on transport belongs to the resident animation items. This item handles the player only.
