# Stumbling, tripping and catching balance

## Summary

When the player runs into something their feet cannot clear, their feet stop and the rest of them keeps going. The arms fly out, one to three quick steps try to catch up with the body, and the player either recovers within a second or goes down. One number decides which. It is the **jolt**, the speed in metres a second that the trunk has and the feet have lost, and it follows from speed, angle and what was hit. Every cause, from a curb to a dog to a moving bus, shares one recovery. A healthy player never falls by walking into something or from an ordinary curb alone. Falls are handed to the ragdoll; this item owns only the time before that.

## References

Written on 24 December 2026 on a computer that cannot run the game or play video. I opened only the pages marked "opened" and timed no footage. The frame counts come from the specs named beside them. I ran no acceptance check. I did run the project's `PlayerController` in Node, with boxes and with the real ground of the football field and Ring Road, to get times, places and speeds. Those are marked "Node". Stride positions come from the formula in `Feet.fit` fed with that run, with no drawn body.

### What the genre does

- [Euphoria, GTA Wiki](https://gta.wiki/w/Euphoria), opened, last edited 8 December 2026. Pedestrians "who are knocked off-balance by a player will stumble around dynamically", "reach out to break a fall with their hands" and "grab onto objects (or other people) in the game world for support". It gives no timings.
- [Euphoria (software), Wikipedia](https://en.wikipedia.org/wiki/Euphoria_(software)), opened, last edited 3 December 2026. The motion is "synthesized in real-time" from a simulation of body, muscles and nervous system. This item copies no part of it.
- [Falling (accident), Wikipedia](https://en.wikipedia.org/wiki/Falling_(accident)), opened, last edited 13 December 2026. "Breaking the fall with outstretched limbs" protects the head and trunk.
- [Balance (ability), Wikipedia](https://en.wikipedia.org/wiki/Balance_(ability)), opened, last edited 2 December 2026. Balance means keeping the line of gravity within the base of support. Past the limit of sway, "corrective action is required": here, a step that moves the base under the body.

### Timing recorded in this project

|Footage|Recorded in|What was counted|
|---|---|---|
|[GTA V, trip over a low wall](https://tenor.com/view/alan-grove-gta-v-video-game-tripped-fall-down-gif-17722862), 6 July 2020, 10 fps|[player-ragdoll-and-get-up](player-ragdoll-and-get-up.md)|arm out at frame 18, hand over the wall at 20, trunk pitched over at 24: 0.20 s and 0.40 s|
|[Red Dead 2, ridge](https://media.tenor.com/Uejl6lf08i8AAAAM/off-cliff-red-dead2.gif), 16 June 2021, 10 fps|[player-hit-reactions](player-hit-reactions.md)|arms together at 11, trunk pitched with an arm out at 13, squared up at 17: weight shift 0.20 s, whole reset 0.60 s|
|[Red Dead Online, platform shove](https://media.tenor.com/UwkDmoqQviwAAAAM/red-dead-redemption-red-dead-redemption2.gif), 9 October 2020|same|0.2 s from shove to separation, with a sleeve reaching out after it|
|[GTA V, hillside](https://tenor.com/view/grand-theft-auto5-grand-theft-auto-v-gta5-gta-v-ragdoll-gif-26485896), 16 August 2022, 20 fps|player-ragdoll-and-get-up|0.25 s to bring the arms to the head|
|[GTA V, pavement walk](https://tenor.com/view/lspd-walking-gta-v-video-game-grand-theft-auto-v-gif-17883189), 23 July 2020, 10 fps|[character-animation](character-animation.md)|first step 0.30 s|

The low-wall trip is the closest match. The 0.60 s reset is the model for a recovery without a fall.

### What the game does now

- [player-controller](player-controller.md) is built. Rises up to 0.200 m pass under the feet without a jump and keep all the speed. Higher objects stop the player dead and send one `contact` event with the speed into the surface.
- `Falls` ignores contact between a standing player and a fixed thing.
- **Loose objects weigh nothing to the player.** `Moving.reserve` offers the player's full step to the solver, so a free box of 1, 15 or 75 kg leaves at 5.6 to 6.9 m/s and the player keeps 5.8 m/s (Node). The controller's `contact` for it comes 0.1 to 0.5 s late. `PhysicsService.on('impact')` reports the real touch, with the other body `player-controller/clearance`.
- **People.** Residents on a route step aside. `Crowd.tick` slides them up to 0.78 m sideways once the player is within 2.71 m, however fast the player comes, so a head-on run passes 0.78 m from their centre and never touches. `Crowd.separateContacts` pushes the player back from standing people at 0.69 m, without any event.
- **Dogs** have no contact with the player. Their bodies accept only cars and thrown things.
- **Trail cyclists are solid.** `TrailHost.protect` writes each visible rider into `phys.vehicles` every frame, as a line 1.14 m long, radius 0.35 m and 1.80 m high. The player stops against it 0.64 m from the line. Its body ID contains its coordinates, so every frame is a new contact, with no velocity. Riders reach 4.5 m/s, exist only on the park trail near (779.8, 264.3) at certain times, and brake to a stop when the player enters the trail.
- **Most stairs are ramps to the controller.** `floorAt` gives the ramp height on every registered flight. Only the Arts steps (`stepTop`) and separate solids give single treads.
- [player-ragdoll-and-get-up](player-ragdoll-and-get-up.md) is written but not built. It provides `balanceWindow`, `requestFall` and the rail and person grips used here. [player-hit-reactions](player-hit-reactions.md), also not built, owns reactions to being struck.

## Player experience

The player runs down to a bus stop and clips the curb. The toe catches the concrete, the trunk dips, both arms swing out wide, and two long fast steps get the feet back underneath. It cost a tenth of a second. The next dozen curbs pass cleanly.

Then a low wall, taken at a full run. The shins stop, the hands go out over the wall, and the body goes over after them. At a slant the same wall costs three steps along it, one arm windmilling. At a walk the player puts a foot back and stands.

In a crowded hall the player runs into someone. Both take two steps with their arms out, going the same way. A dog under the player's feet yelps and hops aside. A shoe over the edge of the last stair costs three long steps across the floor. Stepping off a slow bus takes one step to steady. A fast one puts the player on the road.

**Good:** the steps land where the body is heading. The arms move with the lean, so no two stumbles look alike. The camera is calm. The shoe or shin really touches the thing. The keys matter again after a quarter of a second.

**Bad:** tripping on things that are not drawn, or at random. A stumble on every step at a walk. A frozen half second. A shoe that floats through the wall it hit. Arms that pop out in one frame. The same obstacle tripping the player again as they walk away.

## Behaviour and numbers

"Existing" values are in the present code. Every other value is chosen, for the reason beside it. Speeds are horizontal. Physics runs at 120 steps a second. Directions: `n` points from the obstacle toward the player.

### The jolt

Let `v` be the closing speed along `n` just before contact. Use the relative velocity of the two bodies before the correction. For a fixed thing that is `contact.speed`. For a loose one it is `closing` in the solver's `impact`. Then `J = k × v`, with `k` from this table. All rows except the bus are contact with a body or an edge.

|Cause|k|Reason|
|---|---|---|
|Fixed low object, highest point 0.20 to 0.60 m above the feet|1|the shins stop completely|
|Fixed object, highest point 0.60 to 0.80 m|falls in a straight line from 1 to 0|the thighs and hands meet it, and the trunk cannot carry over|
|Anything with a highest point at 0.80 m or more|0|walls, doors, windows, railings and chair backs only stop the player, as now|
|Movable low object of mass m kg|m / (m + 15) times the height row|15 kg stands for one moving lower leg and thigh; light things are kicked away|
|Dog of mass m kg|m / (m + 15)|the same leg contact|
|Curb, step or missed last stair of height h|h / 0.30|only the toe or heel is held, for a moment|
|Person of mass m2, player of mass m1|m2 / (m1 + m2)|the two share the blow; 0.5 for equal people|
|Cyclist, 90 kg with the bicycle, and player, 75 kg|0.545|the same sharing: 90 / 165|

"Highest point" is measured above the player's feet and up to 0.35 m beyond the contact along the path. It belongs to the place, not to one body: indoors each drawn triangle is its own body, and an outdoor bench is four thin lines. In the contact step, send three level rays (centre and 0.15 m each side) at heights from 0.80 m down in steps of 0.05 m until one meets a solid. Then halve the last interval six times. A chair met from the front therefore counts by its back, and does nothing.

The outcome depends on J alone:

|J, m/s|Outcome|Steps|Time T|
|--:|---|--:|--:|
|below 0.90|nothing; the ordinary gait covers it|0|0|
|0.90 to below 2.35|check|1|0.52 s|
|2.35 to below 3.30|stumble|2|0.74 s|
|3.30 to below 4.20|long stumble|3|0.96 s|
|4.20 and above|down|0|the ragdoll's own time|

A body with its centre of mass 1.0 m up needs a foot `J / √(9.81 / 1.0)` = 0.319 J ahead to stop its lean. The longest quick step is chosen as 0.75 m, which stops 2.35 m/s. Limits 3.30 and 4.20 are chosen so that a square run into an equal standing person gives two steps, and so that the angle below comes out near 45°. `T = 0.10 + 0.22 × steps + 0.20`: a start, the steps and 0.20 s to settle. The middle case is near the 0.60 s reset counted in Red Dead 2.

Worked out for the present speeds, walk 1.93 and run 5.8 m/s:

|Event|J|Outcome|
|---|--:|---|
|Walk square into a 0.40 m wall|1.93|check|
|Walk into it 63° off square|0.88|nothing|
|Run square into it|5.80|down|
|Run into it 43° off square|4.24|down|
|Run into it 44° off square|4.17|long stumble|
|Run into it 60° off square|2.90|stumble|
|Run into it 82° off square|0.81|nothing|
|Run square into a 0.70 m top (k = 0.5)|2.90|stumble|
|Run square into a movable thing of 1, 5, 15 or 75 kg|0.36, 1.45, 2.90, 4.83|nothing, check, stumble, down|
|Run into a dog of 8, 20, 25 or 30 kg|2.02, 3.31, 3.63, 3.87|check, then long stumble for the rest|
|Walk square into a standing person|0.97|check, for both|
|Run square into a standing person|2.90|stumble, for both|
|Run head on into someone walking at 1.2 m/s who does not step aside|3.50|long stumble, for both|
|The same, and they step aside at 1.0 m/s (below)|3.21|stumble, for both|
|Run head on into someone running at 3.0 m/s|4.40|down, both|
|Run square into a standing cyclist|3.16|stumble; the cyclist takes 2.64|
|Stand still and be met by a cyclist at 5 m/s|2.73|stumble; the cyclist takes 2.27|
|Run head on into a cyclist at 5 m/s|5.89|down|

The game's own dogs weigh 8 and 25 kg (the household's), 20 kg (every walked dog) and 20 and 30 kg (the dog park). Trail riders stay below 4.5 m/s, so 5 m/s is a test speed.

The angle at which a run into a fixed low object becomes a fall is `acos(4.2 / 5.8)` = 43.6° off square.

### Curbs, steps and the last stair

The controller goes on passing rises up to 0.200 m. This item only decides whether a shoe caught one, from where the stride falls. Nothing is random.

1. This applies at 3.0 m/s or faster. A walking player never catches an edge unless another item asks for it (see `setBalance`).
2. The running gait puts a shoe down every 1.895 m (existing span 3.79 m for two steps). `Feet.fit` makes the first few steps after setting off a little longer, but only when `Feet.support` is unset. `SoleSupport` sets it on any solid, stone or slope steeper than about 0.8°, which includes the football field. At each physics step, work out the place of the next plant from the gait phase. When it is no more than 0.10 s of travel away, read the drawn ground under three points of that shoe along the path: heel 0.074 m behind the ankle, toe 0.204 m in front (both existing) and the middle, 0.065 m in front.
3. **Going up.** If the toe's ground is 0.06 to 0.20 m above the middle's ground, the edge lies under the front half of the shoe. The toe meets the face of the curb: a catch. If the edge is behind the middle, the ball of the foot is on top and the step is clean.
4. **Missing the last stair.** If the heel's ground is 0.10 to 0.20 m above the toe's, the shoe has come down over the nosing. This counts only for the last step of a flight: at least one more riser within 0.60 m behind, and none within 0.60 m ahead. An ordinary step down from a curb is always clean. Today `Feet` drops a landing more than 0.25 m below the pelvis's floor. A run down a real flight reaches 0.36 m, so the caught shoe gets its height from this item.
5. On a flight going up, only the first riser counts: none within 0.60 m before it.
6. Compare the prediction with the plant itself. If the player turned or braked so that it moved more than 0.05 m, there is no catch. Otherwise the plant is time 0 of the stumble.
7. `v` is the speed square to the edge. Take the direction of the edge from the drawn face, or from height probes 0.10 m each side of the shoe.

The front half is 0.139 m long, so one square running approach in 1.895 / 0.139 = 13.6 catches. For the last stair the whole 0.278 m counts, one in 6.8. An oblique approach has a smaller J.

|Edge|J at 3.0 m/s|J at 5.8 m/s|Outcome at 5.8 m/s|
|---|--:|--:|---|
|0.06 m, a rolled curb|0.60|1.16|check|
|0.1083 m, a riser of the Arts steps|1.08|2.09|check|
|0.140 m, Ring Road run 317, toe above middle (Node, from the real ground)|1.40|2.71|stumble|
|0.15 m, a barrier curb|1.50|2.90|stumble|
|0.18 m, an ordinary stair|1.80|3.48|long stumble|
|0.20 m, the highest the feet pass|2.00|3.87|long stumble|

None reaches 4.20, so an edge alone never puts a healthy player down at the present run speed. A faster sprint, or a strength factor from `impairment-effects`, can: 2.90 × 1.45 = 4.21.

An edge must be drawn to be caught. **Do not use `floorAt` for this.** Its `y` is lifted near an edge, and on a flight its `sole` is the ramp. Read each point from the first source that applies:

- `stepTop` on the Arts steps;
- a downward `ray` from 0.25 m above the feet to 0.60 m below, over solids, `room` triangles (indoor treads are drawn there) and `terrain/` faces;
- for outdoor flights made with `drawSteps`, the tread level worked out from their `Steps` record (`high`, `low`, `landing`, `run`, `n`).

A flight that offers none of these has no edge, and the survey lists it. Where `ground-surfaces` has blended a curb flat, there is no edge.

### Leaving something that moves

When the support changes from a moving body to the ground, or the player lands on the ground having left a moving body, the feet must match the ground. `supportLoss` and `supportGain` also come for every change of floor part, so act only when `before.floor.velocity` differs from the new floor's by 0.5 m/s or more. A drop of up to 0.20 m sends both in one step. After a longer one use `landing`: the jump owner already carries the platform's velocity through the air unchanged (Node, 0.40 m). Let `u` be the player's velocity relative to the ground, from `before.velocity`, and `c` the cosine of the angle between `u` and the way the body faces, never below 0. The speed that the legs can take up without help is

`free = 1.0 + 2.5c`, or `free = 1.0 + 4.8c` with Run and a direction held,

and `J = max(0, |u| − free)`. Running the way of travel copes with 5.8 m/s for nothing. Moving sideways or backward copes with 1.0 m/s. Both rows are chosen.

|Bus speed|Step off sideways at a walk|Walk off facing forward|Walk off backward|
|--:|--:|--:|--:|
|5 km/h|0|0|0|
|10 km/h|0.96, check|1.21, check|0|
|15 km/h|2.54, stumble|2.60, stumble|1.24, check|
|20 km/h|4.06, long stumble|3.99, long stumble|2.63, stumble|
|21 km/h|4.36, down|4.26, down|2.90, stumble|
|25 km/h|5.54, down|5.37, down|4.01, long stumble|

"Backward" means walking toward the back of the bus, which cancels part of its speed. Holding Run at the moment of touching the ground raises `free`: a player who walks off forward at 20 km/h, turns the same way and holds Run has u = 7.49, free = 5.8 and J = 1.69, one step.

No bus or train lets the player out while it moves today. The rule works at once for any driven body in the physics service. The trains in `src/transit.ts` are not such bodies: they move the player themselves (`phys.riding`). Whoever lets the player step off one, `moving-platform-riding` for example, must send `request` with the vehicle's velocity.

### Two events close together

- A second jolt during a recovery adds what is left of the first: `J = J2 + J1 × (1 − t / T)`. With a curb catch of 2.90, 0.30 s in, 1.72 is left. Running into a person at 2.90 then gives 4.62 and a fall.
- No edge can catch during a recovery or for 1.0 s after it, so a flight of steps cannot chain.
- An obstacle, dog or person that caused a jolt cannot cause another until the player has been 1.0 m clear of it. Remember a person or dog by ID, and a thing by body and by place: nothing fixed within 1.0 m of the last point of contact counts either. Until then it only blocks.
- For 3.0 s after getting up from any fall, a jolt from this item is limited to 4.19.

### The recovery

Time 0 is the catch. All of this is one timeline, for a two-step stumble with T = 0.74 s:

|Time|Body|Player control|
|--:|---|---|
|−0.10 s|the swinging shoe is guided to the face it will hit, so shoe or shin visibly touches. The capsule stops with its centre 0.29 m from a wall, but a running shoe reaches 0.65 m ahead, so without this the leg is inside the wall|full|
|0|contact; the shoe is held for 0.06 s; the velocity changes as below|direction and speed keys have no effect yet|
|0.05 s|the arms start to leave the sides; the trunk begins to lean|none|
|0.10 s|the first recovery step lifts off|none|
|0.20 s|arms out|none|
|0.22 s|lean at its greatest|keys begin to count, at 0.3 T|
|0.32 s|first step lands|growing|
|0.44 s|Space is accepted again, at 0.6 T|growing|
|0.54 s|second step lands|most|
|0.74 s|trunk upright; the ordinary gait takes over|full|
|0.90 s|the arms are down; this tail is drawn only|full|

**Velocity.** Let `v0` be the velocity just after contact and `w` the velocity that the controller would aim for from the keys. During the recovery the velocity is `v0 + (w − v0) × smooth(0.3T, T, t)`. The body keeps its heading until 0.3 T. The camera always turns freely. The longest time without any effect from the keys is 0.3 × 0.96 = 0.29 s, inside the 300 ms limit that player-hit-reactions sets.

|Cause|v0|
|---|---|
|curb, step, last stair, movable object, dog|the incoming velocity minus 0.35 J along the direction of approach square to the edge or body|
|fixed low object|the incoming velocity along the face, which the controller already leaves, plus 0.3 m/s away from it when J is 2.35 or more|
|person or cyclist|the incoming velocity minus J along the line between the two|
|moving support|the incoming velocity, unchanged|

The distance covered is `0.65 T v0 + 0.35 T w` for steady keys, with these results:

|Example|v0|Keys released at the catch|Run held|
|---|--:|--:|--:|
|0.15 m curb at 5.8 m/s|4.79|stops after 2.30 m|3.81 m in 0.74 s, against 4.29 m with no stumble|
|0.18 m last stair at 5.8 m/s|4.58|2.86 m|4.80 m, against 5.57 m|
|0.40 m wall, 45° off square|4.10 along it, 0.3 away|2.56 m along, 0.19 m away|the keys push along the wall|
|Standing person, square, at 5.8 m/s|2.90|1.39 m, both people|3.40 m; the two part when their paths differ|

So a caught curb costs a runner 0.49 m, or 0.08 s.

**Steps.** The first recovery foot is the one that was not caught. For a contact with both legs, use the foot with the lower load, and the left when equal. Step i lands ahead of the pelvis in the direction of the lean by `clamp(0.319 × J × (1 − (i − 1) / steps), 0.30, 0.75)`, and 0.12 m wider than a normal step. For J = 2.90 that is 0.75 m, then 0.46 m. For J = 4.10 it is 0.75, 0.75 and 0.44 m. The ground under each landing is sampled first. If there is a drop of more than 0.20 m or a wall there, shorten the step in 0.10 m parts until it fits. A foot that lands stays locked to the ground, as in the ordinary gait. Lift is 0.10 m plus the height of any edge being crossed.

**Trunk.** It leans toward `J`'s direction by `min(35°, 9° × J)`, so 26° for J = 2.90, and comes back by T with one small overshoot of at most 4° the other way. Falling to the side bends the trunk sideways, and backward leans are limited to 20°. The head stays within 10° of level and looks at the first landing place.

**Arms.** Upper arms rise to 70° out from the sides and 35° forward, elbows bent 25°, palms down and fingers open. They reach that at 0.20 s, as counted in GTA V. Then they circle by ±30° at 2.2 turns a second, half a turn apart, until the last step lands. The arm on the low side goes up and back. A check scales the arms by `clamp(J / 2.35, 0.5, 1)`. A damped spring of 2.5 Hz, damping 0.6, sits between these targets and the bones, and it is fed with the real sideways acceleration of the pelvis. That makes each stumble different. If a wall, rail or person is within 0.75 m on the side of the lean, the nearest hand reaches for it and touches, which changes only the look unless the jolt is 4.20 or more.

**Low objects.** At a check, the player's hands drop to the top of the object if it is within 0.75 m of the shoulders, and one foot steps back 0.30 m.

### Going down

At 4.20 or more the player falls, unless a grip saves them.

1. **The balance window.** If a rail, post or person other than the cause is within 0.75 m of either shoulder in the direction of the lean, call `balanceWindow`. The player-ragdoll spec allows it 0.25 s. A rail can take 480 N for 0.30 s, or 144 N·s, which is 1.92 m/s for a 75 kg player. A person can take 180 N, or 0.72 m/s. If a hand arrives, subtract that from J. Running square into a low wall gives 5.80 − 1.92 = 3.88: a long stumble, holding the rail. A person beside the player gives 5.08, still a fall. If no hand arrives by 0.25 s, the fall starts then.
2. **Otherwise the fall starts in the contact step**, through `requestFall`, or `Falls.knockDown(body, undefined, true, velocity)` until that exists. Send the velocity from before the correction. The arms are already reaching from the last pose, and the ragdoll's own bracing continues them.
3. **Toppling, not sliding.** `knockDown` gives all 15 body parts one velocity. For a fixed low object that is right, because the shins hit the object and the trunk rotates over it in the solver. For people, dogs, edges and moving supports nothing holds the feet. Add an optional last argument, `feet`, a second velocity for the feet and shins; the thighs take the mean. Give it the velocity of the ground or the other body. The trunk at 5.8 m/s over still feet 1.0 m below then turns at about 5.8 rad/s, and passes 90° in roughly 0.3 s.
4. **Getting up** belongs to the ragdoll. Its promise of control within 3 s holds.
5. **Injury.** This item takes no health. A trip at 5.8 m/s or less is slower than the 7.0 m/s at which bail-from-moving-vehicle starts to hurt. The `down` event carries the speed, so `moving-platform-riding` may bill a fall from a fast bus.

### What happens to the other body

- **Fixed objects** do not move, break or take damage.
- **Movable objects** keep the push they get today: they leave at about the player's own speed, whatever their mass. This item sends no impulse of its own, because that would push twice. Only the player's half is new. If `player-controller` later makes that push depend on mass, nothing here changes.
- **A person** gets the other share of the closing speed as their own jolt and uses the same recovery, table and arms. Their velocity changes by their J away from the player. A person at 4.20 or more goes down through `bindRig` and `knockDown` with that velocity. The existing `down` event then puts them in `encounters.active`, which brings them home. After a stumble they walk back to their place at 1.2 m/s, or a route walker goes on from the nearest point. Indoors, `encounters` cannot walk a fallen person home and moves them there after 24 s; that stays. Anger, words, spilled drinks and turning shoulders to avoid a bump belong to `crowd-contact`, which receives the event.
- **A resident who steps aside** does so today at any speed. Limit that slide to 1.0 m/s. A walking player still passes 0.73 m from them. At a run they are only 0.28 m aside at the touch.
- **A dog** yelps once, hops 0.50 m sideways out of the path over 0.40 s, and is never hurt or knocked down. If that side is blocked it hops to the other. A dog on a lead stays within the lead. `DogWalks.show` and the pet's own pose write the dog's place every frame, so the hop is an offset added there.
- **A cyclist** loses their share of the closing speed along the path. At a J of 2.35 or more they wobble and put a foot down for 1.5 s. Falling off belongs to `bicycle-riding`, which receives their J.

### Finding people, dogs and cyclists

None of these gives a usable contact today, so this item tests them itself. `Crowd.tick` and `TrailHost` move them once a frame, before all of that frame's physics steps. Take their velocity from the last two frames, by ID, and spread it over the steps. Once a physics step, sweep the player's last movement against each candidate's, both in a straight line, within 4 m and with less than 0.80 m of height between the feet:

|Body|Touch when the centres are within|Shape|
|---|--:|---|
|person|0.70 m|a point; the existing push keeps bodies 0.66 to 0.69 m apart, so 0.70 is met first|
|dog|0.44 m|a line 0.60 m long, scaled with the dog|
|cyclist|0.66 m|the existing line, 1.14 m long; its solid stops the player at 0.64 m, so 0.66 is met first|

With an offset `b` between the path and a person's centre, `v` is the speed times √(1 − (b / 0.70)²). A run at a standing person gives J = 2.90 at 0, 2.51 at 0.35 m, 2.03 at 0.50 m and 0.84 at 0.67 m, which is nothing. Only relative motion toward each other counts, so two people walking together never jolt.

Read `crowd.selected`, whose objects are replaced every 0.228 s, so compare IDs. Read dogs from `crowd.dogs.visible` (at most two are drawn), `PetWalk.at` and the dog park. The park's two dogs are local variables of `dogPark` in `park-dogs.ts`, so milestone 4 must add a way to read and offset them. Read riders from `TrailHost.ride.riders`. Mark their lines and leave them out of the player's solid queries only: a rider moves up to 0.08 m a frame, and a solid that appears inside the player makes the controller raise `repair` and drop the speed. Hold the player 0.64 m from a rider's line, 0.40 m from a dog's and 0.66 m from a route walker in the `separate` step that already does this for standing people. `homes`, `yardLife` and the station officers keep their own people, who are not in `selected`; they are not covered. Skip anyone seated, in a conversation or encounter with the player, already down, or being carried. A person already down is a movable low object of 75 kg.

### Priority, held things and other states

- **Hands.** A new `recovery` layer ends any `held` layer that shares a joint with it, which would drop the item. So leave out of the mask every arm for which `owns(body, 'Hand' + side)` is true. With one hand full, that arm keeps its grip and moves only with the trunk, and the trunk leans at most 15°, so a cup tilts no more than that. With two hands full, only trunk and legs react. Nothing is dropped by a stumble. A fall drops things by the ragdoll's rules. An open phone page or call is not closed. Today an open page also stops walking, so only something that hits a standing player can cause it.
- **Crouched or tucked:** speeds are under 2.0 m/s, so at most a check. Draw it as one hand to the floor and no arm swing.
- **Not while** seated, driving, riding, swimming, climbing, already falling, rolling after a landing, in custody or being carried. Those owners keep the body.
- **In the air** nothing here runs. If the feet meet a low object in a jump, the landing owner decides first. A landing that it calls `soft` or `crouch` may still give a jolt from a moving support. For `roll`, `hard`, `injury` and `down` this item does nothing.
- **Being struck** by a fist, thrown object or car goes to player-hit-reactions or the ragdoll. If one arrives during a stumble, it wins and the stumble ends in the same step.
- **No action slot.** Do not `begin` an action in `player-activity-state`. Any open action refuses `jump`, and an open phone refuses the action. Other items ask `read()`.

### Camera, sound and setting

- The camera keeps its angle, distance and height. No shake, no tilt. `camera-feel-effects` may add motion from the event later.
- Contact plays the existing shoe sound through `sound.landing` at weight `min(1, J / 6)`, except at a landing, which has already played it. Each recovery step plays the ordinary footstep, at the run gain. The dog's yelp and the player's breath or shout belong to `dog-behaviour` and `player-voice-efforts`, which listen to the event.
- No text, icon or button appears, and no key recovers balance.

## States and edge cases

|State|Lasts|Next|
|---|---|---|
|`clear`|until a jolt of 0.90 or more|`stumble`, `window` or `down`|
|`stumble`|T, 0.52 to 0.96 s|`clear`, or `window`/`down` after a second jolt|
|`window`|up to 0.25 s|`stumble` if a hand holds, otherwise `down`|
|`down`|until the ragdoll reports the player standing|`clear`, with the 3.0 s limit|

Events, once each and in this order: `jolt`, then `foot` for each landing, then `steady`. Or `jolt`, optional `reach`, then `down`. Or `jolt` and `cancel`.

- **Jumping it.** A jump clears an edge or low object if the feet are above it. The look-ahead stops when the player leaves the ground. Space in the first 0.6 T is spent and not remembered. After that it jumps from the present velocity and ends the stumble.
- **Stumbling off an edge.** If support is lost during a recovery, the stumble ends, the present velocity carries into the flight, and the ordinary landing rules decide the rest.
- **Stumbling into a wall.** The controller stops the body. The remaining steps shorten and the hands go to the wall. A tall wall adds no jolt.
- **Stumbling into a doorway or lift.** The recovery never pushes a door open.
- **Slopes.** Sample landings on the slope. The numbers do not change up to the controller's 40° limit.
- **Ice, mud, snow and wet floors.** These items may limit how fast the velocity can change. Apply their cap to the change from `v0` to `w`. The recovery then lasts as long but covers more ground. A slip on ice is theirs; they may send it here with `request`.
- **Rain, night and season** change nothing.
- **Several contacts in one step.** Use the one with the largest J. The solver's `impact` arrives after the controller's events of the same step, so it may replace a smaller jolt. Send the others as contacts without a jolt.
- **One obstacle made of many bodies**, such as a bench or table: the 1.0 m place rule makes it one.
- **An object that vanishes** in the look-ahead: no jolt.
- **A person or dog who disappears** or leaves the loaded crowd: their pose stops with them and the player's half goes on.
- **Pause, focus loss, menus and photo mode.** All clocks stop and continue. Focus loss releases the keys, so `w` becomes 0.
- **Teleport, travel, loading and floor change.** Cancel at once, with no `steady`.
- **Streaming.** If the ground under a landing is not loaded, use the height under the pelvis.
- **Frame rate.** Only the arms' spring and the drawing run per frame. Results at 30, 60 and 144 frames a second match within two physics steps.
- **Saving.** Nothing is saved. A load during a stumble starts standing.
- **Late or stale answers** carry an episode number and the controller's generation. Drop any that do not match.
- **Refused fall.** If the ragdoll refuses, play the long stumble with J = 4.19, log one error, and give control back at 0.96 s.
- **Refused steps or velocity.** If the controller refuses the velocity for one step, use its ordinary movement for that step and go on. Three refusals in a row end the stumble.
- **Stop and restart.** `walk.things.stop` and `restart` act on every feature, not on one. Stopping removes this item's listeners, layer and velocity. Restarting registers once. `physics.bodies` also changes when `walk.bodyLab` starts, so move the `impact` listener whenever it does.
- **An error in this item.** An error thrown in `setup` stops every feature and the map, and one thrown in `update` removes this item and all that need it until reload. So `setup` only registers, an error inside a decision ends the stumble and is logged once, and `player-controller` must not require this item. `ctx.get` works only for IDs in `requires`, and an ID there that does not exist also stops the game. Name only built items; later ones require this one and register with it.

## Interfaces

Code goes in `src/things/stumble-and-balance/`: `rules.ts` (jolt, outcome, timing and velocity, no imports from three.js, runs in Node), `edges.ts` (the look-ahead), `bodies.ts` (people, dogs, cyclists), `pose.ts`, `qa.ts` and `thing.ts`. Tools go in `tools/things/stumble-and-balance/`: `check.mjs` and `survey.mjs`. 

### Provided

- `rules`: `outcome(J)`, `trip(height, mass?)`, `edge(height)`, `free(u, heading, run)`, `velocity(v0, w, J, t)`, `left(J, t)`.
- `read(actor = 'player')`: a frozen record with state, episode, cause, J, direction, time, T, feet landed and hand used.
- `on(listener)`: the events above with episode, actor, other body, cause, J, `v`, direction, place, surface and time. It returns its own remover.
- `request({actor, owner, cause, direction, J, step})`: another item reports a jolt that it has worked out. The answer is the outcome or a reason: `busy`, `stale`, `state` or `small`. Numbers that are not finite are refused.
- `setBalance(owner, {strength, speed, edge})`: multiplies every J by `strength`, from 1 to 1.5, and lowers the 3.0 m/s limit for edges to `speed`, no lower than 1.0 m/s. `edge` widens the part of the shoe that catches, from 0.139 up to 0.278 m. The strongest of several owners applies. It returns its own remover.

|Who uses it|For what|
|---|---|
|`impairment-effects`, the only item that depends on this one|`setBalance` for stairs and curbs while drunk or exhausted, `request` for a sway that goes too far|
|`moving-platform-riding`, `transit-rider-body`|`request` when a bus brakes and the rider is not holding on, and for stepping off a vehicle that is not a physics body|
|`shove-and-tackle`, `grapple-and-holds`, `block-and-dodge`|`request` for a shove or a missed attack; they keep their own distances|
|`ice-and-snow-footing`, `wading-and-mud`|`request` for a slip that is not a fall|
|`crowd-contact`, `dog-behaviour`, `bicycle-riding`|`on`, to react, and to take over their half of the contact|
|`camera-feel-effects`, `player-voice-efforts`, `surface-footstep-foley`|`on`|

### Used, with fallbacks

|Need|Owner|State and fallback|
|---|---|---|
|Contacts, support changes, speeds|`player-controller`|Built. `onMotion` with `contact`, `supportLoss`, `supportGain`, `landing` and `motion`; the velocity comes from `before`|
|Touching loose things|`physics-and-ragdoll`|Built. `on('impact')`, with `closing`, `normal` and `point`; the mass from `read(handle).mass`|
|Velocity during the recovery|`player-controller`|Needs a new hook, below|
|Falling, gripping, getting up|`player-ragdoll-and-get-up`|Not built, but the wishlist puts it before this item. Fallback `Falls.knockDown`, with no grip window|
|The rest of the pose|`character-animation`|Built. Trunk, head and free arms use `playLayer` of kind `recovery`. A layer only turns joints, so write the pelvis drop after the pose. The feet use the existing `Feet.support` with `swing`; add an optional landing offset for each side, because today a swing always ends at the ordinary stride. `SoleSupport` owns that field on solids, so it must yield while this item uses it. A resident's layer must start on that resident's own pose clock, which is shifted by ID|
|Landing outcome|`jump-and-landing`|Built. `onFlight`, for `landingResolved`. It keeps `avatar.reception`; this item must not use that slot|
|What the player is doing|`player-activity-state`|Built. Read only|
|Edges|`ground-surfaces`, `curbs-and-gutters`, floors, stairs|Built except curbs-and-gutters. Read the drawn sources listed above, not the controller's support|
|Moving a resident|`src/crowd.ts`|Needs a new hook. `tick` puts every resident back on their source position each frame. Add an offset by ID, applied after that position; hold the route with `route.time -= dt`, as encounters do|
|Brush, glare, spilled drink|`crowd-contact`|No spec. Without it people only stumble and carry on|
|Dog and cyclist reactions|`dog-behaviour`, `bicycle-riding`|No specs. The hop and the foot down are here until then; the rider's speed loss needs a method on `Ride`|

**The velocity hook.** `bindFlight` allows one owner, and its `groundMove` is limited to 1.8 m/s and stops the walking phase. Add `bindBalance('stumble-and-balance', {move(time, want)})` to `PlayerController`. It is asked only when the player is supported, `groundMove` gave nothing, and no mantle, swim or ragdoll runs. It receives the velocity that the keys ask for, and returns the horizontal velocity and the heading for the step, or `undefined`. The controller accepts up to 15 m/s, enough for a step off a bus at 40 km/h, and refuses more. It then sweeps, blocks, slides, steps up and follows the floor as in every other step, and advances the phase by the real distance. It ignores the jump edge while the hook says so. If the hook throws, unbind it and carry on.

**Shared gait marker.** The place of the next plant depends on the phase and on a small shift after setting off, inside `Feet.fit`. Move that sum, with the `Feet.support` rule, into an exported function in `rig.ts` and use it in both places. A test must hold the two answers within 0.02 m for the first 12 plants of a run.

**Things that change for existing code.** Tests that run over curbs or into low boxes now meet stumbles. `walk.controllerTest.reset`, `tools/things/player-controller/check.mjs` and the courses in `tools/things/movement-test-courses` must switch this item off with `stumble.enabled = false` unless a case asks for it. The Node tests build `PlayerController` alone and do not change. `Crowd.separateContacts` and the encounter push stay as they are and run after this item. `Falls.knockDown` keeps its results when `feet` is left out; run the existing physics-and-ragdoll tests to show it.

## Coverage

The whole loaded map: every curb, stair, low wall, planter, bench, bollard under 0.80 m, table edge, kerb stop, sill and loose object, indoors and outdoors, and every resident, dog and trail rider. Nothing is tagged by hand.

`tools/things/stumble-and-balance/survey.mjs` checks that this is fair, in Node, from the same data. It lists:

1. Every fixed solid with a highest point 0.20 to 0.80 m above a floor that the player can reach, with its class and k.
2. Every edge of 0.06 to 0.20 m on a walkable route, for each flight its first riser up and last riser down, and every flight whose treads cannot be read.
3. Every listed solid whose drawn mesh is missing, or is more than 0.03 m from the solid's face. Each one needs a correction by its owner or an entry in `src/things/stumble-and-balance/quiet.json`, which gives it k = 0 with a reason.

The last milestone finishes when list 3 is empty or explained for the whole map.

The first real places are Ring Road run 317, the Arts steps and one furnished classroom.

## Art direction

- Everything uses the present bodies, clothes and shoes. There is no new mesh, texture or animation file, and no reference asset is needed. The approved look is the present [character-animation](character-animation.md) gait, which must be unchanged up to 0.10 s before a stumble and 0.16 s after it.
- Weight shows: the caught shoe stays for 0.06 s, the pelvis drops 0.04 m on the first landing, and the trunk lags the pelvis.
- Hands are open and relaxed. Faces show surprise if `facial-expression-and-speech` exists.
- Keep shins, shoes and hands within 0.02 m of the thing they touch, never more than 0.005 m inside it.
- Residents use the same motion at every distance. The crowd has no simpler body today. If a simpler body comes, play the trunk and arms on it too, with at most 2% of the body's pixels different at the change.
- Budget: at most 0.05 ms a physics frame for the player with nothing near, 0.15 ms with 20 people near, and 0.30 ms while stumbling with one other person. At most six height probes and one shape probe in an ordinary step, none below 3.0 m/s, and 57 more rays in the step of a contact. At most four residents stumbling at once; a fifth only turns aside. These limits are chosen; nothing was timed. Milestone 1 first measures without this item.

## Milestones

```json
[
 {"title":"Trip on low objects, with arms out and recovery steps","goal":"Running or walking into a fixed or loose low object gives a jolt from speed and angle, and one to three real steps with the arms out bring the player back to full control within 0.96 s."},
 {"title":"Go down when the jolt is too large, or catch a rail","goal":"At 4.20 m/s or more the body topples over the obstacle through the shared ragdoll and gets up again, unless a hand reaches a rail or person in time."},
 {"title":"Curbs, first steps and the missed last stair","goal":"A running shoe that really comes down across a drawn edge catches it and stumbles, while every other curb and stair passes as cleanly as it does now."},
 {"title":"People, dogs and cyclists","goal":"Bumping a person, a dog or a cyclist moves and unbalances both bodies by their masses and closing speed, and neither passes through the other."},
 {"title":"Stepping off moving things, and hooks for other items","goal":"Leaving a moving platform at speed becomes a step, a stumble or a fall by speed and direction, and other items can ask for a stumble or make balance harder."},
 {"title":"Whole-map survey, held items, sound, restarts and cost","goal":"Every low solid and edge on the loaded map is surveyed for fairness, and held items, sounds, stop and restart, frame rates and the time budget all pass."}
]
```

## Acceptance checks

I have run none of these. The numbers come from the formulas above, and those marked "Node" from runs of the present controller with the same boxes.

**Setup.** Open the game with `?qa` on localhost, 960 × 600, under the capture harness with `when` 1781625600000 (16 June 2026, 12:00 Toronto time) and `seed` 138, sky Clear, dry. Wait for `walk.things.ready`, then `walk.freeze()`. Milestone 1 adds `walk.stumbleTest`. It wraps `walk.controllerTest`, whose boxes today have no yaw and no mass and whose `record` has three fixed views, and `walk.bodyLab.place`, which has both. That reset isolates the player: traffic, `Crowd.tick`, `TrailHost` and footsteps do not run.

- `reset(place, boxes, options)` stands the player at a place with health 100, places the fixtures, sets the gait phase to 0 and switches this item on.
- `run(keys, seconds)` sends key events and steps the ordinary update. `until(event, limit)` waits for a named event and fails after the limit.
- `person`, `dog`, `cyclist` and `post` (milestone 4) and `plate` (milestone 5) place moving or standing bodies and move them each step, since the crowd does not run. They pass through the same functions as the real ones. `person` extends `bodyLab.resident`, which allows one standing resident, ID 321.
- `approach(point, yaw, side)` (milestone 3) starts the player on the line so that the named shoe comes down with the edge under the middle of its front half, or for a last stair the middle of the whole shoe.
- `trace()` lists events, positions, velocities and sound calls by physics step. `view(position, target, fov)` draws from a separate recording camera and forces a draw. `cost()` gives this item's own time.

**FIELD** is the existing start `P`: the level plate, 10 m wide, that `controllerTest` lays over the football field in Waterloo Park. Feet at (588.2, −1.7355, 172.3), yaw 0, pitch 0.18, facing north, along falling z, with 14 m of plate ahead. Do not put boxes on the bare turf. It rises 13 mm a metre northward (Node), and the physics service refuses a box sunk more than 20 mm into it. **Player view** is the game's own camera there. **Wide view** is `view([597.2, 1.2645, 167.3], [588.2, −0.9355, 167.3], 55)`, a side view 9 m away that shows about 7.5 m each way. "Ahead" is north of the start and measured to the near face or edge. From rest with W and Shift the player has covered 5.8 × (t − 0.15) m at time t after 0.30 s; with W alone, 1.93 × (t − 0.15) m. Unless stated, step at 60 frames a second, and allow two physics steps on times, 0.05 m on distances and 0.03 m/s on J.

1. **Milestone 1, player view, walk into a low wall.** FIELD, a wall 0.40 m high, 0.40 m thick and 10 m wide, 4.00 m ahead. Hold W. Contact comes when the centre is 3.71 m ahead, at 3.71 / 1.93 + 0.15 = 2.072 s (Node agrees). Expect J = 1.93, one step, `steady` 0.52 s later, no fall. Keep W down for 3 s more: the player stands at the wall and no second `jolt` comes. The camera's angles do not change.
2. **Milestone 1, wide view, run at a slant.** The same wall turned by 45° about the point 4.00 m ahead, W and Shift. The centre stops 0.29 / cos 45° short of that point, at 3.590 m, so contact is at 3.590 / 5.8 + 0.15 = 0.769 s (Node agrees), J = 5.8 × cos 45° = 4.10. Release the keys at the `jolt`. Expect three `foot` events 0.32, 0.54 and 0.76 s after it, `steady` at 0.96 s, 2.56 m of travel along the wall (4.10 × 0.65 × 0.96) and 0.19 m away from it. Draw every step of 1/60 s. The arms are out at 0.20 s ± 0.03, no shoe goes more than 0.005 m into the wall, and planted shoes move less than 0.01 m.
3. **Milestone 1, edge case, boundaries.** Same wall. At 82° off square, J = 0.81 and nothing happens. Walking at 63° off square, 0.88, nothing; at 62°, 0.91, a check. Square at a run with the wall 0.70 m high, k = 0.5, J = 2.90, two steps. At 0.80 m, nothing beyond the present stop. At 0.20 m the player steps up. Loose cubes 0.30 m wide, of 1, 5 and 15 kg, 4.00 m ahead: `impact` at 0.790 s, J = 0.36, 1.45 and 2.90. For 0.05 s after the touch each cube has the speed it has in the same run with this item off (5.6 to 6.9 m/s in Node), so it was pushed once.
4. **Milestone 1, edge case, control.** In check 2, press D from the `jolt` on: the velocity differs from the run without D first after 0.29 s, and full control is back at 0.96 s. Press Space at 0.30 s: no jump. Press it at 0.60 s, past 0.6 × 0.96 = 0.58 s: one jump, and the stumble ends.
5. **Milestone 2, player view, over the wall.** FIELD, the 0.40 m wall 4.00 m ahead, W and Shift, yaw 0. Contact at 3.71 / 5.8 + 0.15 = 0.790 s, J = 5.80, `down` in the same physics step. Both hands lead the head over the wall by 0.20 s after contact. The trunk is pitched past 60° by 0.50 s. The body meets the ground beyond or across the wall, never inside it. Health stays 100: the damage model bills no contact with a fixed body. Full control returns within 3 s of the body being supported.
6. **Milestone 2, wide view, the falling angle.** Repeat at 43° and 44° off square. Contact speeds 4.24 and 4.17: the first goes down and the second takes three steps. At 43°, the record of the fall starts with the velocity from before the contact, 3.96 along and 4.24 toward the wall.
7. **Milestone 2, edge case, catching a rail.** Check 5 with a fixed rail 0.95 m high and 0.06 m thick, along the path 0.50 m to the player's right, from 3 to 6 m ahead, offered through `offerGrip`. With `player-ragdoll-and-get-up` present, a hand holds within 0.25 s and J becomes 5.80 − 1.92 = 3.88: three steps, no fall. That spec refuses a grip when hand and rail pass each other at more than 2 m/s; the wall has stopped the player by then. Take the rail away at 0.10 s after contact: `down` at 0.25 s. Without that item, the player goes down at contact.
8. **Milestone 2, edge case, not twice, and a refusal.** After check 5, walk 1.5 m back and run at the wall again within 3.0 s of standing: J is limited to 4.19 and there are three steps. After 3.0 s and 1.0 m of distance, the player goes down again. Make the ragdoll refuse: three steps, one logged error, control at 0.96 s.
9. **Milestone 3, player view, a curb.** FIELD, a block 0.15 m high and 10 m deep whose edge is 3.94 m ahead. Hold W and Shift. The plate keeps `Feet.support` set, so the shoes come down at even spacing (Node with the `Feet.fit` formula): right at 1.912 m, left at 3.807, right at 5.702. The left one lands at 0.730 s with its middle at 3.872 m and its toe at 4.011, so the edge is under its front half. Expect `jolt` there with J = 0.5 × 5.8 = 2.90, speed 4.79 just after, two steps, and 3.81 m covered in 0.74 s with the keys held. Released at the jolt, the player stops after 2.30 m. The toe touches the face of the curb in the picture.
10. **Milestone 3, wide view, clean curbs.** A block 4 m deep with its edge at 3.60, 3.80, 4.10, 4.60 and 5.40 m. These lie outside 3.872 to 4.011 and the next window, 5.767 to 5.906. No `jolt` at any, and the positions match the run without this item to 0.001 m. Then 200 runs with the edge moved from 6.00 m by 0.01895 m each time: two windows of 0.139 m fall in that range, so expect 0.278 / 0.01895 = 14.7 catches and accept 13 to 16. Walk over it at every one of these places: none.
11. **Milestone 3, wide view, the last stair.** FIELD, starting on a level top 0.54 m above the plate, then three risers of 0.18 m with treads of 0.28 m, the last nosing 5.77 m ahead. In Node the present controller stays supported all the way. Hold W and Shift. The right shoe comes down at 1.057 s with the ankle 5.702 m ahead, so the nosing is 0.068 m in front of the ankle, between −0.074 and 0.204. J = 0.6 × 5.8 = 3.48, three steps, 4.80 m with the keys held. No other riser of the flight gives a jolt. Move the last nosing to 5.40 m: none. Repeat once on an indoor flight that the controller treats as a ramp.
12. **Milestone 3, player view and edge case, real places.** Use `walk.go`, with the crowd hidden and this item on. Ring Road run 317 near (79.829, −300), from the road side, heading east, with `approach`: toe 0.140 m above middle, J = 2.71 ± 0.15, two steps. Arts steps, going down west along z = 105 from the plaza end at (−5.65, 5.272, 105): the lowest risers of the three groups are at x = −7.46, −10.03 and −12.49. Each, 0.1083 m, gives J = 2.09 and one step when approached for it; start further east on the plaza for the first. Walk the whole flight both ways: no jolt. Set the curb blend to 0 with `walk.groundQA.transaction(0)`: no edge, no jolt.
13. **Milestone 4, player view, a person.** FIELD, `person` 321, 75 kg, standing 4.00 m ahead. Run square. Touch when the centres are 0.70 m apart, at 3.30 / 5.8 + 0.15 = 0.719 s. J = 2.90 for both. Release the keys. Both move 1.39 m north (2.90 × 0.65 × 0.74) with two steps each and arms out, never closer than 0.66 m. Both are steady after 0.74 s, and the resident then walks back to their place.
14. **Milestone 4, wide view, offsets and closing speeds.** Offsets of 0.35, 0.50 and 0.67 m give 2.51, 2.03 and 0.84. With stepping aside off, the resident walking toward the player at 1.2 m/s gives 3.50; running at 3.0 m/s gives 4.40 and both go down. Walking away at 1.2 m/s gives 2.30, one step. With it on, through the same function as `Crowd.tick`: 3.21 ± 0.10 at a run, and at a walk they pass 0.73 m apart with no jolt.
15. **Milestone 4, edge case, dog and cyclist.** A 25 kg dog standing across the path: J = 0.625 × 5.8 = 3.63, three steps; the dog hops 0.50 m aside in 0.40 s, and its health does not change. An 8 kg dog: 2.02, one step. The `cyclist` fixture is a `Ride` rider moved at a fixed speed, since real ones brake for the player. Stand still and let it come at 5.0 m/s: the player takes 2.73 and the cyclist 2.27, with no `repair` event. Run at one coming at 5.0 m/s: 10.8 × 0.545 = 5.89, down; the cyclist takes 4.91 and `bicycle-riding`, if present, decides. No body passes through another in any frame, and no pair gives a second jolt before it is 1.0 m apart.
16. **Milestone 5, wide view, stepping off.** FIELD, with a second, driven plate 6 × 3 m and 0.15 m thick lying on the first, moving east at 20 km/h, 5.56 m/s, its centre starting 4 m west. The player starts 0.30 m from its north edge, faces north and walks off. `supportLoss` and `supportGain` come together at 0.308 s (Node). |u| = √(5.56² + 1.93²) = 5.88, free = 1.0 + 2.5 × 0.328 = 1.82, J = 4.06, three steps. At 21 km/h, 4.36, down. At 10 km/h, 0.96, one step. At 5 km/h, nothing.
17. **Milestone 5, player view, facing forward.** The same plate at 20 km/h, walking off its front from 0.30 m behind the edge. Stop the plate as the player leaves, or it runs into them. 7.49 − 3.5 = 3.99, three steps. Press Shift on the plate 0.05 s before leaving, with W held; whatever speed `u` has then, J = u − 5.8, below the walking value. Repeat with the plate 0.40 m high: a flight of about 0.23 s that keeps 7.49 m/s (Node), a `soft` landing, then the same rule at the landing, and one shoe sound, not two.
18. **Milestone 5, edge case, requests.** `setBalance('test', {strength: 1.45, speed: 1.5, edge: 0.278})`, then check 9: 2.90 × 1.45 = 4.21, down. Remove it: 2.90. `request` with J = 0.89, 0.90, 4.19 and 4.20 gives nothing, one step, three steps, down. With a direction that is not finite, a wrong step or a seated player, it is refused and nothing moves. A request of 2.90 at 0.30 s into another 2.90 gives 2.90 + 2.90 × (1 − 0.30 / 0.74) = 4.62, down.
19. **Milestone 6, player view, hands and phone.** Check 9 with a cup in the right hand: the left arm goes out fully, the right keeps its grip, the trunk leans at most 15°, and the cup tilts no more than 15° and stays held. With a two-handed load, only trunk and legs react and nothing is dropped. Stand with a phone page open and `request` 2.90: two steps, and the page and its focus stay. Crouched against the 0.40 m wall at 1.0 m/s (once `crouch-and-sneak` exists): J = 1.0, one hand to the floor.
20. **Milestone 6, wide view, survey and rates.** `survey.mjs` finishes for the whole map with list 3 empty or explained. At 20 places from it, including a classroom, a planter and a bench, the drawn thing is what trips. Repeat checks 2, 9 and 13 at 30, 60 and 144 frames a second: events within two physics steps, end places within 0.05 m.
21. **Milestone 6, edge case, interruptions.** Pause for 2 s, lose focus and teleport, each at 0.05, 0.30 and 0.60 s into check 2. Then at the same times call `walk.things.stop()` and `await walk.things.restart()`, which restart every feature, and reset. One set of listeners remains, no pose or velocity is left over, and the player can walk. Stumble off a ledge 1.0 m high: the flight keeps the velocity, and there is no `steady`.
22. **Milestone 6, a person with video.** Step GTA V footage of a player character clipping something low, running into a pedestrian, and stepping off something moving. Count frames from contact to arms out, to each foot landing, and to normal movement. Compare with T and the timeline, and change the chosen times that differ by more than a quarter. Also decide by playing for 15 minutes whether one curb in 14 is too many.
23. **Milestone 6, cost.** On Ralph, the project's Mac mini, first measure the same scene without this item. FIELD with 20 `person` fixtures within 10 m, 1,800 physics steps of running: at most 0.15 ms a step at the 95th percentile. While stumbling into a person, 0.30 ms. With nobody near and standing, 0.05 ms. No added draw call, texture or geometry. No new garbage in the steady state.

## Out of scope

- How bodies fall, brace, slide and get up: `player-ragdoll-and-get-up`.
- Being struck: `player-hit-reactions` and `physics-and-ragdoll`.
- Turning shoulders, anger, words and spilled drinks: `crowd-contact`.
- Slipping on ice, snow, mud and wet floors: `ice-and-snow-footing` and `wading-and-mud`.
- Swaying when a bus brakes, and holding on: `moving-platform-riding` and `transit-rider-body`.
- Being drunk, dizzy or exhausted: `impairment-effects`.
- Coming off bicycles, scooters and skateboards, and what a dog or cyclist does afterwards.
- Residents who trip on their own, hands on tall walls, new recordings, and damage from falls or to objects.
