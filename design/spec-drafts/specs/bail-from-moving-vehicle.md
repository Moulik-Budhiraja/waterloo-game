# Jumping out of a moving vehicle

## Summary

Holding E at the wheel of a moving car throws the driver's door open and sends the player out sideways, still carrying the car's speed. Up to 25 km/h they tuck, roll over a shoulder and come up on their feet unhurt, already running if a movement key is held. Faster than that they hit the road, tumble and slide, and lose more health the faster the car was going, until about 115 km/h knocks out a player at full health. The empty car carries on with its door open, slows by itself, hits whatever is in its way, and stays where it stops.

A tap of E still brakes, as it does now. Bus, train and taxi passengers get no such choice. A pursuer who saw the dive goes after the player, and one who did not keeps following the car until they see that nobody is in it.

## References

I wrote this draft on 24 December 2026 on a computer that cannot run the game or play video, and without web search. I opened only pages whose address was already known, timed no footage and ran no acceptance check. A second pass the same day traced every code claim and check through the source, and sampled floor heights and walls at the test places in Node. Neither pass saw the game run. Frame counts below come from the named project documents.

### How GTA V does it

- [GTA Wiki, Euphoria](https://gta.wiki/w/Euphoria), edited 8 December 2026: "Euphoria physics are still evident such as when the player bails out of a moving vehicle and braces in a fetal position." It also lists "vehicle bailouts" beside impacts and falls as things that start an active ragdoll. Take the curled, braced body.
- [TASK_LEAVE_VEHICLE in the Cfx.re native reference](https://raw.githubusercontent.com/citizenfx/natives/master/TASK/TaskLeaveVehicle.md), read 24 December 2026, lists flags found in the game's scripts: 0 is "normal exit and closes door", 256 is "normal exit but does not close the door", and 4160 is "ped is throwing himself out, even when the vehicle is still". So GTA V treats the dive as an exit of its own. Take that, and leave the door open.
- [GTA Wiki, Controls for GTA V](https://gta.wiki/w/Controls_for_GTA_V), edited 17 July 2026, gives one Enter/Exit Vehicle button (F, Y or Triangle) and lists no separate button for jumping out. Take one button. It does not say whether a tap differs from a hold; the hold comes from our wishlist.
- [GTA Wiki, Wanted Level in GTA V](https://gta.wiki/wiki/Wanted_Level_in_GTA_V), edited 22 October 2026. Each officer "has a field of view", and the player is told to "Hide in alleys or in the dark to stay out of their sight." It says nothing about leaving a car during a chase, so those rules are chosen.

### Timing recorded in this project

- [vehicle-framework](vehicle-framework.md) counted a [GTA V driver getting out](https://tenor.com/view/getting-out-of-car-opening-car-door-parking-middle-of-the-road-walking-away-gif-13806637) (27 March 2019, 20 fps). The door leaves the body at frame 5 (0.25 s), is wide open at 11 (0.55 s), and the driver rises outside at 21 (1.05 s). So an ordinary exit takes 0.80 s from the first door movement, and a dive must be clearly quicker.
- [physics-and-ragdoll](physics-and-ragdoll.md) counted a [GTA V curb and crash](https://tenor.com/view/gta-accident-fall-gaming-gif-17393366) (3 June 2020, 50/3 fps). The car hits the pole at frame 20 (1.200 s) and the body is clear of it by 23 (1.380 s), 0.18 s later.
- [player-ragdoll-and-get-up](player-ragdoll-and-get-up.md) counted a [GTA V hillside fall](https://tenor.com/view/grand-theft-auto5-grand-theft-auto-v-gta5-gta-v-ragdoll-gif-26485896), with the arms covering the head in 0.25 s. Use that for the brace.
- [jump-and-landing](jump-and-landing.md) counted a [landing roll](https://tenor.com/view/landing-super-jump-high-jump-rolling-dodging-gif-14362580), with 0.20 s of compression and the shoulder loaded 0.50 s after contact. Its 1.00 s roll is reused here.

No project document has counted an actual bail in any game. Every timing of the dive, roll and slide is chosen and unverified, and check 20 asks a person with video to compare them.

### Bodies, controls and the present game

- [Wikipedia, Parachute landing fall](https://en.wikipedia.org/wiki/Parachute_landing_fall), read 24 December 2026. The shock is spread along the balls of the feet, the side of the calf, the thigh, the hip and the side of the back, and the body turns towards its direction of drift. Take that order for the low-speed roll and that direction for both.
- [Xbox Accessibility Guideline 107](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107), updated 2 December 2026: "Avoid introducing mechanics where a key or button should be held down for an extended period before the input is registered", and offer another way where a hold cannot be avoided. Hence the short hold and the Press setting.
- On 24 December 2026 I read [driving.ts](../../src/driving.ts), [cabins.ts](../../src/cabins.ts), [main.ts](../../src/main.ts), [connections.ts](../../src/connections.ts), [cars.ts](../../src/things/physics-and-ragdoll/cars.ts), [falls.ts](../../src/things/physics-and-ragdoll/falls.ts), [the resolver](../../src/things/interaction-arbitration/index.ts), [the damage doses](../../src/things/damage-model/body.ts), [impacts.ts](../../src/things/damage-model/impacts.ts), [the feature host](../../src/things/feature-modules/index.ts), [the jump and its roll](../../src/things/jump-and-landing/flight.ts), [traffic.ts](../../src/traffic.ts) and [perception](../../src/things/perception/senses.ts).

What that code does now:

- Above 0.55 m/s the prompt reads "{speed} km/h · Brake", and E latches the full brake. At or below that it reads "Park and exit". There is no way out of a moving car.
- `Cars.prepare` forgets any unparked player car that is not `drive.car`. `Cars.request` asks a parked or uncommanded car for −speed/dt, which the tyres limit to a grip of 1.35, or 13.2 m/s²: a skidding stop. So an empty car cannot roll on without a new kind of row.
- `Falls.seated` refuses a fall while `drive.car` is set, so the player must leave the car's ownership before the body is released. The reverse is a trap: once `drive.car` is empty, `Falls` treats the player as a person standing where the car is, and the car's next contact knocks them down inside it.
- A held press runs through the resolver once for each drawn frame, inside `host.update`. The prompt shows the label that was up when the press began, and nothing draws the progress value.
- `main.ts` hides the student while `drive.car` is set, before `host.update` runs.
- `Falls` starts to stand the player up after 1.65 s of supported time, even if they are still sliding. A flat slide on the road loses 7.34 m/s each second, so anyone leaving faster than about 12 m/s would be stopped by the pose and not by the road.
- `impacts.ts` ignores contacts between a body and the fixed world. Nothing bills a hard meeting with the road, so this item must.

## Player experience

The player is driving down Columbia Street at 20 km/h. The prompt says "20 km/h · Brake · Hold to jump out". They hold E. A small ring fills around the key for a quarter of a second, the door flies open, and the student twists out of the seat shoulder first with an arm over the head. They hit the road beside the car, go over one shoulder and come up on their feet still moving. The car rolls past with its door hanging open, drifts on for a dozen metres and stops. It cost nothing.

At 80 km/h the same hold is a bad idea they are free to have. The body is out just as fast, but it hits the road, curls up, skids and turns over for about 30 m. The health strip drops by 60. The player gets up a couple of seconds after the slide ends, and by then the car is far ahead and still going until a parked van stops it.

Now a chase. The player turns a corner in a stolen car, and for a moment nobody behind can see them. They hold E, roll to the grass and walk between two houses. The pursuer comes round the corner and follows the car, because the car is what they know about. When they reach it the seat is empty, and the search starts there. Had the pursuer been close enough to watch the dive, they would have stopped beside the player.

On a bus, train or in somebody else's cab, E does what it does today. Nothing suggests that jumping is possible.

If there is a wall against the driver's door, the student goes out of the other side. If both sides are blocked they stay in the seat, and the car keeps rolling at the same speed.

## Behaviour and numbers

Values marked "existing" are in the present code. Every other number is chosen for the reason given beside it. Speeds are horizontal, times are game time, and "commit" is the moment the hold completes. `u` is the speed of the car at commit. Simulation runs at 120 steps a second, as physics does now. The hold itself is counted in drawn frames, so commit can come up to one frame after 0.25 s. Everything after commit is counted in physics steps.

### Input

One offer replaces today's brake offer while the player drives faster than 0.55 m/s (existing):

|Action|Result|
|---|---|
|E released before 0.25 s|the full brake latches at the moment of release, as a press does today|
|E held for 0.25 s|the bail commits at that moment, with the key still down|
|E held, both sides blocked|nothing opens; the sides are tested again every frame while E stays down, and the first clear one commits|
|E released after 0.25 s with no commit|nothing happens; the car is not braked, because the player asked to leave and not to stop|
|speed falls to 0.55 m/s during the hold|the hold cancels and the prompt becomes "Park and exit"; a new press is needed, so a held key can never park by surprise|
|Space, S or steering during the hold|works as always and does not cancel the hold|
|focus loss, a menu, the phone, custody or a crash that knocks the player out|the hold cancels|

- 0.25 s is long enough to tell from a tap, and at 50 km/h it costs 3.5 m of road. Braking on release adds at most 0.25 s to an E brake. S and Space still brake at once, and they are the driving controls.
- The label is "{speed} km/h · Brake · Hold to jump out", in French "{speed} km/h · Freiner · Maintenir pour sauter". The resolver already gives the held offer a progress from 0 to 1, but the prompt ignores it. Milestone 1 adds a ring round the key glyph, drawn from that number, on the keyboard prompt and the touch button. It also adds an optional live text, because the label is frozen during a press: the speed keeps changing, and the blocked message can appear.
- Touch uses the same context button with the same tap and hold. A tap on the scene and an assistive click send down and up together, so they can only brake; the Press setting serves those players.
- If `vehicle-hud` is built, its panel shows the speed and its short label becomes "Brake · Hold to jump out".
- A saved device setting, **Jump out of cars: Hold or Press**, defaults to Hold. With Press, E above 0.55 m/s commits at once and braking is left to S, Space or the brake pedal button.
- Once committed, a bail cannot be cancelled. The body is already through the door.

### Timeline

Seconds from the press, on a flat dry road with nothing in the way, if commit falls exactly on 0.25 s:

|Moment|25 km/h or less|50 km/h|80 km/h|
|---|--:|--:|--:|
|E down|0|0|0|
|commit; the car stops being the player's|0.25|0.25|0.25|
|door fully open|0.37|0.37|0.37|
|body released outside the car|0.59|0.59|0.59|
|first contact with the road|0.92|0.92|0.92|
|sliding or rolling ends|1.92|about 2.8|about 3.9|
|on the feet with full control|1.92|about 3.9|about 5.0|

The released-body times are the sums below. From commit to release takes 0.34 s, against 0.80 s for GTA V's ordinary exit, so it reads as a dive. The last two rows for the faster cars assume that the body slides flat. A real tumble differs, and checks 8 and 9 give ranges.

### The dive

1. **Choosing a side.** Test the driver's own door first (left), then the other. A side is clear when both of these hold. The door's three sweep points, `(−0.88, 1.49)`, `(−0.48, 1.64)` and `(−0.12, 1.41)` in metres along and out, are clear along the 0.34 s of road the car is about to cover. `Driving.landing` uses them now, each as a circle of radius 0.22 m from 0.22 to 1.49 m above the ground. Its standing places are not used, because nobody stands up here. A capsule of radius 0.29 and height 0.58 m, the existing folded body, moves from the release point through the first 0.15 s of flight without touching a wall, a car or a person. Anything further away is the player's risk.
2. **Leaving the seat.** The hips go from the seat at 0.374 m left of the middle (existing) to 1.35 m, along `smooth(0.06, 0.34, t)`. The widest car is 0.965 m from its middle to its side, so the 0.29 m body clears the paint by 1.35 − 0.29 − 0.965 = 0.095 m. The hips end 0.62 m above the ground, level with the sill, and 0.35 m behind the middle of the car.
3. **The other side.** Crossing the car is 1.35 + 0.374 = 1.724 m, against 0.976 m, so it takes 0.50 s and the door opens from 0.16 to 0.28 s.
4. **The door.** The leaf turns to the existing 1.14 rad in 0.12 s. The leading shoulder is about 0.35 m ahead of the hips, reaches the door at 0.13 s and finds it open.
5. **Release.** The body gets the velocity of the car at the release point, including any spin of the car, plus 2.0 m/s straight out from the side and 0.6 m/s up. The push is a firm shove with the legs. It carries the body away from the rear wheels.
6. **Flight.** The hips fall from 0.62 to 0.29 m: 0.33 = 4.905t² − 0.6t, so t = 0.33 s. They touch 1.35 + 2.0 × 0.33 = 2.01 m from the middle of the car. The player cannot steer in the air.
7. **Own car.** The body ignores the car it left from commit until 0.25 s after release, when the gap is 0.095 + 0.5 = 0.59 m. After that the car is an ordinary obstacle that can hit the player. Two things are needed. `Falls.seated` stays true during `dive` and `air`, so the car cannot take the body over. A fast release then sets `ignore` to the car's handle on all 15 body parts and clears it after 0.25 s.

Pose keys for the left door, mirrored for the right. Angles are degrees of flexion and blend with the existing `smooth`:

|Time from commit|Trunk|Thighs|Knees|Arms|
|--:|---|---|---|---|
|0|seated|seated|seated|left hand leaves the wheel|
|0.10 s|turns 35 left, leans 15 out|80|80|left hand pushes the door, right hand leaves the wheel|
|0.22 s|turns 70, leans 50 out|right leg pushes at 40, left 90|right 45, left 100|both forearms rise to the face|
|0.34 s|leading shoulder down, spine bent 30|80|100|forearms over the head, elbows 115|

The last row stays inside the ragdoll's own limits (spine 35, thigh 85, knee 140, elbow 145), so nothing snaps at release. The dive uses the player's own body and clothes. `Cabins.update` stops drawing the seated copy when `drive.car` clears, but in that frame `main.ts` has already hidden the student. So at commit also show `avatar.group` and pose it at the seat. There is then exactly one student in every frame.

### Slow: up to 25 km/h

When `u` ≤ 7.0 m/s (25.2 km/h) the player rolls. The number comes from friction. The existing road and flesh values give μ = √(0.7 × 0.8) = 0.748, which can take 7.34 m/s off a body in the 1.00 s that the existing roll lasts. The fastest roll starts at √(7.0² + 2.0²) = 7.28 m/s, just inside that. It is also the closing speed above which the existing jump rules call a landing hard.

- **Path.** The roll follows the horizontal velocity at contact and lasts 1.00 s. Speed changes in a straight line from `h`, the speed at contact, to `e`. `e` is 0 with no movement held, or the smaller of `h` and 1.93 m/s with a direction held, or of `h` and 5.8 m/s with Shift as well (existing walk and run speeds). Read the keys at contact and again at 0.80 s, and use the later answer for the last 0.20 s. The distance is (h + e)/2 × 1.00 s.

|Speed at commit|Speed at contact h|Distance, nothing held|Distance, running|Turns|
|--:|--:|--:|--:|--:|
|2.0 km/h, about the least|2.00 m/s|1.0 m|2.0 m|1|
|15 km/h|4.24 m/s|2.1 m|4.2 m|1, or 2 running|
|20 km/h|5.50 m/s|2.8 m|5.5 m|2|
|25 km/h|6.80 m/s|3.4 m|6.3 m|2|

The table uses the built-in coasting for the 0.34 s before release.

- **Owner.** Today only `JumpFlight` can start a roll, always at 1.8 m/s, and it holds the one pose slot for it. So it gets a new entry, `receive({direction, from, to, turns})`, and keeps the movement, pose, floor fitting and interruption it has now.
- **Turns.** One turn of the existing tuck covers 1.80 m. Use one turn below 2.7 m, which is half way to the next, and two from there on. The rest of the distance is slide and first step. One turn plays `rollKey` as it is. Two turns play it from 0 to 0.5 in the first 0.30 s, add 360° at the 0.5 pose in 0.35 s, then play it from 0.5 to 1 in the last 0.35 s.
- **Room.** At contact, call the existing `corridor` test over that distance. It wants firm ground within 10°, no step over 2 cm, headroom, no swimmable water and no person or car. The existing roll repeats it each step over what is left and stops if it fails; for a bail, a failure in the first 0.80 s goes to the ragdoll. If it fails, or the ground is water, use the ragdoll of the next section at the same speed. A player who dives at a curb trips over it, and still loses nothing, because the dose below is 0.
- **Damage.** None. The clothes keep whatever dirt the surface items give a fall.
- **End.** At 1.00 s the player has `e` as velocity and ordinary control. Jump and interact pressed during the roll are not saved up.

### Fast: above 25 km/h

The body goes to the ragdoll at release through `requestFall`, or `Falls.knockDown` with a velocity until that exists. It keeps its real momentum.

- **Bracing.** While the hips move faster than 1.5 m/s, drive the joints towards a curl: thighs 80, knees 95, spine 25, upper arms 110 and elbows 110, inside the joint limits in the anatomy. The arms arrive 0.25 s after first contact, as counted in the GTA V hillside fall. Below 1.5 m/s let go, so the last turn is loose. No spin is added; friction on a curled body supplies it.
- **How far.** A flat slide covers h²/(2 × 7.34): 12.5 m in 1.84 s from 50 km/h, and 31.9 m in 2.95 s from 80 km/h. Rolling goes further and digging in goes less. Accept 0.6 to 2 times the flat figure, which checks 8 and 9 test.
- **Getting up.** A bail pauses the ragdoll's count of supported time while the hips move faster than 1.5 m/s along the ground. That count forces the rise at 1.65 s, and the physics spec promises control by 3 s. It resumes when the body slows, so those guarantees hold from there. Settling (0.20 s below 0.35 m/s) and the 0.95 s rise are the existing ones.
- **Digging in.** After 4.00 s of supported sliding above 1.5 m/s, each body part is also slowed by up to 12 m/s² against its horizontal motion, never past zero. A slide of 4.00 s on dry road starts at 1.5 + 4 × 7.34 = 30.9 m/s, so ordinary roads never reach it below about 110 km/h. On ice with μ = 0.1, a body leaving at 22 m/s still does 18.1 m/s after 4 s and slows to 1.5 in another 1.3 s.
- **Held keys.** Movement held during the slide is kept by `Falls.input`, as now, and the player runs out of the rise with it. There is no limp.

### Injury

The dose is billed once, when any part of the body first touches something that is not the player's own car:

`dose(u) = 0` when u ≤ 7.0 m/s, otherwise `min(100, floor(4 × (u − 7.0)))`.

|km/h|25|26|30|40|50|60|80|100|115.2|165|
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
|u, m/s|6.94|7.22|8.33|11.11|13.89|16.67|22.22|27.78|32.00|45.83|
|health lost|0|0|5|16|27|38|60|83|100|100|

Four points for each metre a second puts one city-speed bail at about a quarter of the health bar, which makes it a price and not a free exit. Using the speed on the prompt keeps it predictable. The four boundary rows are 7.0 (0), 7.25 (1), 31.99 (99) and 32.0 (100).

- **How.** `applyBatch` takes one contact: producer, serial from `model.next`, incident, event, actor `environment`, target `player`, the body's present revision, `model.now`, zone, cause, point, normal and `dose` alone, without `landing` or `impact`. If the reply is `revision`, read the revision and try once more, as `receipt` in `landing.ts` does. Send it from this feature's own update, because the model refuses a batch while it is delivering another.
- **Where.** The zone comes from the first part that touches, through the existing `region` function. At 30 and above the damage model records a severe wound there, by its own rules.
- **Long drops.** Off a bridge, also work out the existing `landingDose(drop, closing speed)` from the height of the release point, and bill the larger of the two. A 10 m drop at 20 km/h costs 30.
- **Hitting something solid later.** If the same tumble meets a fixed surface steeper than 45°, bill `dose(closing speed)` minus what this bail has already cost, if that is more than 0. The closing speed is that of the hips into the surface, so a swinging arm does not count. A body that left at 50 km/h (27) and hits a wall square at 12 m/s (20) pays nothing more. Slides along the ground are never billed again.
- **Hitting something that moves.** Cars, people, animals and loose objects are contacts between two bodies, and the damage model bills both sides already. A 1,480 kg car, the base weight of a sedan, costs the player 68 more at 50 km/h.
- **Knocked out.** At 0 health the existing knockout applies. Today that is mild: the ragdoll does not look at health, so the body gets up as after any fall, and the damage model gives it 25 health and 1 s of protection when it is standing. `knockout-and-wake-up` will change that, and this item adds no wait of its own. Nothing here protects a player who was already hurt. A player on 25 health is knocked out from 50 km/h.
- **Healing.** Health starts to return 5.5 s after a blow (existing), so read it before then in a test.

### The empty car

- At commit the car becomes a **runaway**: no driver, no pedals, wheels straight, engine off, and any latched brake let go. It keeps its pose, velocity, spin, damage and key. It keeps being drawn, simulated and collided with exactly as a driven car.
- With `vehicle-handling-physics` it uses that spec's "No driver" rule. Until then it uses the built-in coast, 1.23 + 0.0015v² m/s² (existing), and 0.76 more for an electric car. Use `handling(car)` for this car, because `drive.profile` belongs to whatever the player drives next. The built-in tyres also cancel the pull of a slope, so these distances hold on hills too:

|From|Petrol|Electric|
|--:|---|---|
|20 km/h|12 m, 4.5 s|8 m, 2.8 s|
|50 km/h|70 m, 10.5 s|45 m, 6.7 s|
|80 km/h|157 m, 15.4 s|105 m, 10.0 s|

  The handling spec has far less drag with the engine off, so cars will then roll much further. That is intended.
- The wheels turn with the road speed. Brake lights go off. Headlamps stay as they were.
- **The open door** stays at 1.14 rad until 0.20 s after release. Then moving air and the car's own slowing swing it to 0.35 rad over 0.40 s, and it stays there. In reverse it shuts completely within 0.20 s of release, because the body will be ahead of the door and the leaf would sweep over it. The leaf is drawn only and collides with nothing here. The next person to open that door closes it on the way in. The angle is not saved, so a reloaded car has its door shut. An open door needs a car split into four meshes, and `Motors` can leave only one stored car out of its shared batches today. So at most four doors stay ajar, rolling or parked (chosen). The oldest shuts when a fifth opens, and a parked one shuts once the player is 60 m away (chosen).
- **Coming to rest.** When the car has moved slower than 0.15 m/s for 0.5 s with a wheel on the ground, store it through `Driving.store`. It is then an ordinary parked car, with the parking brake on. A car that came from a parking space keeps its pose in the save. A car taken from traffic has a temporary key, which `Cars` never saves, so it is gone after a reload, as it is today. The player can get back in, and a theft already recorded stays recorded.
- **Limits.** After 120 s of rolling, brake it to a stop and store it. With the built-in coast no car rolls that long; it matters on hills with the handling spec. At most four cars may be rolling; a fifth bail brakes the oldest. If its part of the map unloads, store it at its last pose with no speed.
- **Collisions.** Walls, trees, cars, people and props all push back through the shared solver, and both bodies move by mass. Mark the car's body with the instigator `player`, so that anyone it hits counts as the player's doing, exactly as if they had been driving. Clear the mark when the car is stored. Traffic treats it as an obstacle and brakes or steers round it. Walkers cannot pass through it.
- A runaway never reads the controls of the player's next car.

### Being followed

This item reports what happened and who could see it. `police-response` and `wanted-level` own what the police do. They are not built, and today's officers do not chase cars.

- Perception sets hard limits (existing). A moving body is seen within 40 m by day, within 4 + 36q m when light, rain or fog lower q, and only within 55° to each side and 45° up or down of where the pursuer faces. Walls, people and car panels block it.
- A pursuer who is following a car sees the bail if a `probe` with one `torso` point of detail `motion` finds it visible at commit, at release, at first contact, or at any 0.25 s mark until 2.0 s after release. Two seconds covers the whole roll and most slides.
- **Saw it:** the target becomes the player, at the place last seen.
- **Did not see it:** the target stays the car. It becomes "empty" when that pursuer is within 15 m and a probe sees a point 0.10 m outside either front window, 1.1 m above the ground, or when they see such a point after the car has been at rest for 1.0 s. The point is outside because the player's car is not in perception's list of cars with glass, and its walls would hide a point in the seat. Then the pursuer knows only two things: where the car is now, and the last place where they saw the player in it. The player's real position is never given.
- Each pursuer is judged alone. One may tell the others, but that rule belongs to `police-response`.
- Getting back into the same car, or into another, without being seen changes nothing for a pursuer.

Why it is a real escape: from a 50 km/h bail the player is standing 3.9 s after the press, when the car, on the built-in rule, still has 6.8 s to roll. Running at 5.8 m/s, they are up to 39 m from the slide's end before it stops. A pursuer 40 m behind arrives after 40 / 13.9 = 2.9 s, so it only works out of sight, or from beyond 40 m. The jump costs 27 health at that speed and nothing at 25 km/h, which makes slowing down round a corner first the clever way to do it.

A bail is not an offence. Theft and collisions are recorded as they are now.

### Camera, HUD and sound

- The camera keeps its direction and stays upright. Its focus moves from the car to the player's hips over 0.35 s from commit, using the existing `falls.focus` during a tumble, and its distance returns from 7.15 m to the player's own over 0.60 s. The view does not shake or tilt.
- The vehicle HUD hides at commit because `drive.car` is empty, as it already does. No text announces the bail.
- Events are given to `vehicle-audio` and the body sounds: the door burst at commit, wind while the door is open, first contact with its speed and surface, a sliding scrape with its speed, and the car's later knocks. Until those exist, play the existing shoe sound at weight 1 at first contact and at 0.5 for each turn of the roll.

## States and edge cases

One bail is one record with an id, and only one can exist. Its states and events:

|State|Lasts|Next|
|---|---|---|
|`hold`|until commit, release or cancel|`dive`, or none|
|`dive`|0.34 s left, 0.50 s right|`air`, or `tumble` if fast|
|`air`|until contact, at most 0.60 s|`roll`, or `tumble`|
|`roll`|1.00 s|done|
|`tumble`|until the ragdoll reports `recovered`, or a swim|done|

Exact event order for a slow bail: `commit`, `released`, `contact`, `rolled`, `done`. For a fast one: `commit`, `released`, `contact`, `hurt`, `done`, with the ragdoll's own `down`, `brace`, `lift` and `recovered` between. The car sends `runaway` at commit and `rest` once. A cancelled hold sends nothing.

- **Missing the ground.** If a slow body has touched nothing 0.60 s after release, it is falling off something. It goes to the ragdoll with its velocity.
- **Something in the way during flight.** A slow body that meets a person, car or wall in the air goes to the ragdoll at that point. The solver moves both. A person is knocked down only by its own existing threshold, 3.2 m/s.
- **A crash during the dive.** If one step changes the car's velocity by more than 3.2 m/s, release the body at once from where it is, on the chosen side, with the car's velocity from before the hit. If its folded capsule still overlaps the car, move it along the line to the release point first. The dose uses `u` all the same.
- **Hit while sliding or rolling.** During a slide the solver treats it as any hit on a fallen body. During a roll, a hit of 3.2 m/s or more ends the roll and starts the ragdoll. The damage model bills it separately.
- **Walls, glass, doors and floors.** Fixed walls, windows and closed building doors stop the body. A window does not break until an item makes that glass breakable. A floor or bridge deck supports it. Nothing lets the body start inside a wall, because the chosen side was swept first.
- **Between two walls, in a garage or in a tunnel.** If neither side is clear, nothing opens. The prompt reads "No room to jump out" from 0.25 s until E is released or a side clears.
- **Reversing.** The same at up to 10 m/s backwards (existing limit). The body goes backwards with the car.
- **Sliding sideways or spinning.** The release point's own velocity is used, so a spinning car throws the player off its line. `u` is the speed of the car's centre.
- **Car on its side or roof, or in the air.** The same side test runs in the car's own frame. A door against the ground is blocked. In the air the body is released with the car's vertical speed too, and long drops are billed as above.
- **Water.** Only Silver Lake can be swum in today. There `acceptSwim` takes over as in any fall, with no dose if the water is met first. Creeks and other ponds are wet ground to the body, and the bail tumbles there. A car in the water is stored where it stops, until `vehicles-in-water` decides otherwise.
- **Slopes.** On a 7% hill the pull is 0.69 m/s². The built-in tyres cancel it, so the car stops as on the flat. With the handling spec it keeps rolling, which is the 120 s limit's purpose. On ground steeper than 10° the slow bail tumbles.
- **Rain, snow, ice and night.** Today a body's friction depends only on the ground's material: μ is 0.75 on road, 0.69 on other hard ground and 0.80 on grass, wet or dry. Until a weather item changes that, ice slides exist only in tests. The speed limit for a roll never changes. Time of day and season change nothing.
- **Passengers.** No offer exists on a bus, train, ION, or any vehicle in which the player is not at the wheel, and a direct call returns `passenger`. This covers `shift.aboard`, `transit.trains.boarded`, `fleet.moving` and bus-driving duty, where the vehicle carries the public. When cars with player passengers exist, `vehicle-enter-and-exit` can register a passenger seat for a bail; until it does they are refused too. Other people in a car the player leaves stay in it.
- **Bicycles, scooters and motorcycles.** Not offered. Their own items own coming off.
- **Custody, cuffs, a scripted ride, travel and an ordinary exit already under way.** Refused with `held`, `travel` or `busy`.
- **Carrying things.** Stowed items stay stowed. An item in the hand is dropped at release with the body's velocity, through the item's own drop. Keys stay with the player.
- **Paused or hidden page.** All clocks stop and continue.
- **Saving and loading.** The physics record is saved at commit and again when the car is stored, and the damage model saves itself when it bills a dose. `Cars.store` saves only a new row or the present `drive.car`, so the runaway must ask for its own save. A runaway is written with no speed. The game does not save where the player stands: a reload starts at the usual first place, with the damage kept and a car from a parking space parked where it was at the last save. A bail is never resumed.
- **Stop, failure and restart.** Stopping the feature in `hold` cancels it. In `dive` or `air` the player is stood at the nearest clear place beside the car, or put back in the seat if there is none. In `roll` they stand. If only this feature stops, a `tumble` belongs to physics and finishes; `walk.things.stop` stops every feature, and then physics stands the player up. Runaways are stored where they are with no speed. Restarting registers one offer and one set of listeners. A late event with an old id is dropped.
- **An error in this feature.** The host treats the two cases differently. An error thrown from `update` stops only this feature and any that need it, and today's brake offer in `main.ts` works again. An error thrown from `setup` stops every feature and the game does not open. So `setup` only registers things, and does nothing that can fail for want of a car, a sound or a pursuer.
- **A refused step.** If the ragdoll or the roll refuses the body, use the other. If both do, stand the player at the clear place beside the car, bill the dose and log one error. The player must never be left invisible or in a car they do not own.

## Interfaces

Code goes in `src/things/bail-from-moving-vehicle/`: `rules.ts` (pure numbers, runs in Node), `dive.ts`, `runaway.ts`, `watch.ts`, `messages.ts`, `qa.ts` and `thing.ts`. `requires` names the eight built features in the table below, which also makes this one update after them. `ctx.get` throws for any other id, so owners that are not built are attached later by their own builder. The runner goes in `tools/things/bail-from-moving-vehicle/check.mjs`.

### Provided

- `rules`: `dose(u)`, `air(height, up)`, `roll(h, e)`, `coast(v, electric)` and `sides(car)`.
- `can()` returns `{ok}` or `{ok: false, reason}`, with the reasons `slow`, `blocked`, `passenger`, `held`, `travel`, `busy`. `start(side?)` commits at once by the same tests, for missions and tests.
- `read()` returns the current record: id, state, time, side, `u`, contact speed, dose, car key. It is frozen.
- `on(listener)` gives the events above with the id, time, position, velocity, car key and whether the car was taken. It returns its own remover.
- `runaways()` lists the rolling cars with key, handle, speed, age and door angle.
- `watch(pursuer)` takes `{id, pose()}` and returns a reader of `{target: 'car' | 'player' | 'empty', at, lastInCar}`, with a `stop()`.
- `registerSeat(vehicle, seat)` lets `vehicle-enter-and-exit` add doors, seat positions and passenger seats later.

What dependents get: `crash-occupant-injuries` can share the release step for people thrown out. `police-response` and `wanted-level` use `watch`. `vehicle-audio` uses the events. `vehicle-hud` needs nothing. No wishlist item depends on this one, so nothing waits for it.

### Used, with fallbacks

|Need|Owner|State and fallback|
|---|---|---|
|Tap and hold on E|`interaction-arbitration`|Built. Use `policy: {duration: 0.25, on: 'crossing', tap: true}` with a provider of its own at priority 241, one above today's brake offer, with `continuation: true` as that has. `hold` runs every frame, so the first clear side can report `commit` there. On a tap, report `commit` from `release` and then latch the brake. On a late release with no commit, report `cancel`; without it the press stays open and E is dead from then on. Keep one key and revision for the whole hold|
|Permission|`player-activity-state`|Built. A driver may use the `control` intent with owner `transport`. At commit call `sync('transport', {support: null})` once|
|Words|`localized-text-system`|Built. Rows go in this item's `messages.ts`, spread into that feature's list|
|Door, seats and rear seats|`vehicle-enter-and-exit`|Not specified. Use the seat, hinge and angles in `cabins.ts`|
|Empty-car motion|`vehicle-handling-physics`|Specified, not built. Use the built-in coast|
|Ragdoll with velocity|`player-ragdoll-and-get-up`|Specified, not built. Use `Falls.knockDown(body, undefined, true, velocity)`|
|Joint drive|`physics-and-ragdoll`|Built, `Falls.driveJoint`|
|Roll pose, room and movement|`jump-and-landing`|Built: `rollKey`, `corridor` and the roll inside `JumpFlight`. Starting it from outside is new|
|Getting out of the seat|`player-controller`|Built. In `dive` and `air` set the position with `p.teleport`, as `Cars.finish` does each frame, after this item's own `sweep`. `requestMove` wants a standing body on the ground, so it does not fit|
|Health|`damage-model`|Built. Bind the producer `bail-from-moving-vehicle` and send `applyBatch` with cause `landing` and a whole-number `dose`|
|Sight|`perception`|Built, `probe(pose, sample)`, in the `waterloo` world outdoors|
|Setting row|`settings-menu`|Not built. The feature has `scope: 'device'`, `version: 1`, `accepts` and `save`, and its record is the setting alone. A feature has one scope, so nothing about the world is kept here. Tests set the value directly|
|Pursuers|`police-response`|Not built. The test control supplies a stand-in pursuer|

### Changes to shared code

- **`connections.ts` and `main.ts`, a way in.** `Cabins` is a local constant that a feature cannot reach. Set `city.rides = {cabins, cycles}` before `createHost`, the hook that [vehicle-hud](vehicle-hud.md) also proposes; whichever is built first adds it. Add an optional `city.bail`, which this feature sets and clears.
- **`cars.ts`.** Add `release(car)`. It marks the row `runaway`, sets the body's instigator to `player` and wakes it. `prepare` keeps such rows. `request` gives them the coast above with no yaw, before it looks at `commands`. `after` and `finish` update their pose, wheels and a `RoadCar` for drawing, without `unstore` and `store` each frame, which would rebuild the parked cars every frame. `remember` writes such a row with no velocity. `store` clears the mark and the instigator, and saves once.
- **`driving.ts`.** Add `abandon()`: clear `car`, `moving`, `speed` and `braking`, leave the car in `obstacles`, and return the player's camera distance for the blend. `park`, `leave` and `exitSpeed` do not change.
- **`falls.ts`.** `seated` is also true while `city.bail` is in `dive` or `air`. `knockDown` accepts `{slide: true, ignore: handle}`, which pauses `supported` as described, enables digging in and ignores the car. Other falls keep their timing exactly.
- **`flight.ts` in `jump-and-landing`.** Add `receive`, as above. Its own rolls do not change.
- **`lift.ts` and the interaction resolver's `present`.** Draw the ring from `progress`, and show an offer's live text during a press. Offers without either look as they do now.
- **`cabins.ts` and `motors.ts`.** `showDoor` keeps up to four opened cars, each with its own angle, and `openDoor` becomes a small set of cars left out of the batches.
- **`main.ts`.** While a bail is in `dive` or `air`, do as for `cabins.exiting`: advance `p.elapsed` and skip `life.step`. The stage itself moves in the solver's `beforeStep`, 120 times a second. In `roll`, `life.step` runs, because the jump feature moves the player through it. Add runaways to both car lists given to `motors.drive`. Count a bail as busy in `free()`.
- **`traffic.ts`.** `refreshVehicles` gives runaways the same walls for walkers as `playerCar`.
- **`impacts.ts`.** No change. It already treats the instigator `player` as the player.
- **`localized-text-system/messages.ts`.** Spread in this item's rows: the longer brake label and "No room to jump out" / "Pas de place pour sauter".

A search for `drive.car`, `drive.moving`, `drive.speed` and `playerCar` finds these other readers, which must behave as after an ordinary exit: `connections.ts`, `learning.ts`, `neighbours.ts`, `picnic-view.ts`, `recovery.ts`, `repairs.ts`, and in `src/things` the audio mix, damage model, messaging, held props, the game clock, food and drink, junction control, and physics' own throws, targets and car lab. Junction control reads `playerCar` only, so give it the runaways too.

Existing tests that must keep passing: `city-life`, `free-roam`, `phillip-exit`, `traffic-clock` and `driver-return`, the driver play tests, `tools/things/physics-and-ragdoll/cars.mjs`, and the car, fall, jump, controller, interaction, text and damage tests. I found no test that holds E while driving: `cars.mjs` and the play tests press and release, which still brakes, and `city-life` and `free-roam` set `drive.braking` themselves.

Saved data: only the device setting is new. Parked car rows, health and stolen keys keep their format.

Each milestone leaves a playable game. Until milestone 2 every bail is a plain ragdoll at any speed, and until milestone 3 it is free of damage and gets up after 1.65 s even if still sliding. Until milestone 4 only the driver's own door is used, and nothing opens if it is blocked. Refusing passengers, custody and cycles comes with the offer in milestone 1.

## Coverage

- **Vehicles.** Every car the player can drive now: 6,553 parked cars in seven kinds (2,172 sedans, 1,327 SUVs, 1,216 electric, 1,138 coupes, 264 small hatchbacks, 262 old sedans and 174 exotics) and every traffic car that can be taken. They share four body shapes, whose half widths are 0.907, 0.965, 0.88 and 0.92 m, so one set of release numbers fits all.
- **Later vehicles.** Pickups, vans and box trucks cannot be entered yet. When they can, their seat height comes from `registerSeat`. From a hip height of 1.2 m the fall takes (0.6 + √(0.36 + 19.62 × 0.91)) / 9.81 = 0.50 s, still under the 0.60 s limit.
- **Places.** The whole streamed map, on and off campus, on road, grass, gravel, bridges, ramps and garages.
- **People.** The player only. Drivers do not bail; `crime-street-racing` or `police-response` may ask for that later.
- **Input.** Keyboard, touch, and a controller through the same action when one exists.

## Art direction

Everything visible uses existing cars and the existing student. There is no new mesh or texture, so reduced detail is the ordinary far models.

- It should look chosen and not accidental. The shoulder leads, the head is covered, and the eyes go to the road.
- The outside view must show daylight between the body and the rear wheel at every frame.
- In the slow roll the contact travels from foot and calf to thigh, hip and back, and no hand, boot or bag sinks into the road by more than 1 cm.
- In the tumble the body stays curled at speed and opens as it slows. It should turn over at least once from 50 km/h, and not lie flat like a sled.
- The empty car is seen with its door ajar and its seat empty.
- Dust, scrapes and torn clothing belong to the effects, wound and clothing items.

## Milestones

```json
[
 {"title":"Hold E to leave a moving car, which rolls on empty","goal":"A held E releases the player outside the car with its speed into the existing ragdoll, a tap still brakes, and the empty car coasts, collides, stops and parks itself."},
 {"title":"The door dive and the slow shoulder roll","goal":"The student dives through an open door in 0.34 s, and up to 25 km/h rolls and comes up unhurt, standing, walking or running as the keys ask."},
 {"title":"The fast tumble and its injuries","goal":"Above 25 km/h the body curls, slides by friction for as long as it is really moving, loses health by the speed at the door, and then stands up."},
 {"title":"Blocked sides, passengers, reverse, water, drops and crashes","goal":"Every refusal and awkward case in the spec gives its stated result, with nobody stuck, hidden, inside a wall or left in a car they do not own."},
 {"title":"Losing a pursuer who did not see it","goal":"A pursuer who saw the dive turns to the player, and one who did not follows the car until they see it is empty, using a stand-in pursuer until police exist."},
 {"title":"Touch, setting, sounds, every car, restarts and cost","goal":"The touch button, the Press setting, fallback sounds, all seven kinds of car, stop and restart, and the time budget all pass, and someone compares the timing with footage."}
]
```

## Acceptance checks

I have run none of these. The numbers are worked out from the code and the formulas above.

**Setup.** Open the game with `?qa` on localhost as `tools/things/physics-and-ragdoll/check.mjs` does, with its capture case fields `when: '2026-06-16T12:00:00-04:00'` and `seed: 138`, sky Clear, 960 × 600. `walk.waterloo.set` changes only the sky and the minute, not the date. Wait for `walk.things.ready`, then `walk.freeze()`. None of the controls below exists today; milestone 1 adds them as `walk.bail`, and later milestones add what they need:

- `reset(health = 100)` moves the player to the named place, sets their health, hides traffic and residents, and ends any bail.
- `place(kind, place, speed)` moves a real parked car of that kind there, as `cars.mjs` moves its target car, seats the player and sets `drive.speed`. It keeps the speed exact until commit, so `u` is the number in the check. `runaway(kind, place, speed)` does the same with nobody in it.
- `wall`, `box` and `person` place obstacles. A wall goes into both `phys.outdoor` and the solver, because the side test, sight and the bodies read different records. `pursuer(id, pose)` is moved by the test.
- `press(seconds)` holds E through the real key events. `keys(list)` holds movement keys.
- `advance(seconds, hz)` steps the ordinary `walk.update`, not `bodyLab`, which skips input and interaction. `trace()` lists each event with its time, position, velocity and health.
- `view(position, target, fov)` draws from a separate recording camera. `cost()` gives this feature's own time.

Places come from [vehicle-handling-physics](vehicle-handling-physics.md). I sampled them again: no wall, water or parked car is on the lines used. **LOT**: x −20, z −952, yaw −1.5708, facing east on asphalt, clear from x −25 to 60 and z −970 to −930. LOT-WIDE is `view([14, 34, −900], [14, 0, −945], 55)`. **RUN**: Columbia Street West, x −1309.12, z −48.95, yaw −1.1157; I sampled 300 m. RUN-START is `view([−1270, 8, −76], [−1295, 0, −56], 50)`. **HILL**: Hickory Street West, x 705.8, z −758.2, yaw 2.0592, about 7% up and clear for 54 m. "Player view" is the game's own camera behind the car. "Side view" is a recording camera 6 m to the left of the release point and 1.2 m up, looking at it, with a field of view of 50°. Unless stated, step at 60 Hz, count times from commit with a tolerance of one 120 Hz step, and allow 0.1 m on distances, because a body at 25 km/h covers 0.06 m in a step. From press to commit allow one frame.

1. **Milestone 1, player view, tap and hold.** At LOT place a sedan at 50 km/h. `press(0.15)`: no bail, and the full brake latches on release. Reset, `press(0.2333)`, 14 frames: the same. Reset, `press(0.30)`: one `commit` at 0.25 s, one `released` 0.34 s later, and the prompt showed 50 km/h and a ring from 0 to 1. The vehicle prompt disappears, the camera comes to the player without tilting, and every frame has exactly one student. The car does not knock the player down before release. A new press afterwards works.
2. **Milestone 1, wide view, the empty car.** From LOT-WIDE, bail at 50 km/h with the built-in coast. The car stops 70.4 m from the commit point within 3 m, after 10.5 s within 0.3 s: distance ln(1 + 0.0015 × 13.89² / 1.23) / 0.003. An electric car stops in 45.3 m. It then turns into one parked car with an empty seat, and `cars.save()` has one row for it, at that place. If `vehicle-handling-physics` is present, compare with its own `coast` prediction within 5% instead, on RUN.
3. **Milestone 1, edge case, the car hits things.** At LOT put a parked sedan 20 m ahead of the commit point in the car's path, and in a second run a resident. Bail at 30 km/h; the car would roll 27 m. The cars push each other, and both move. The resident is knocked down and one incident names the player. Get into a second car while the first still rolls and hold W: the first does not speed up.
4. **Milestone 2, side view, the dive.** At LOT, 20 km/h, record 60 pictures a second from commit to 1.7 s. The door is fully open at 0.12 s. The hips are 1.35 m from the car's middle and 0.62 m up at 0.34 s, and touch down at 0.67 s, 2.01 m out. Measure the gap between any part of the body and the car's paint after 0.34 s: it is never less than 0.05 m. No hand passes through the door or roof.
5. **Milestone 2, player view, the roll.** LOT, 25 km/h, no keys. Contact speed 6.80 m/s, two turns, 3.40 m along the ground, standing still at 1.67 s, health 100. Repeat holding W and Shift: 6.30 m, and leaving the roll at 5.8 m/s with no pause in the feet. Repeat at 2.0 km/h: one turn and about 1.0 m.
6. **Milestone 2, edge case, no room to roll.** LOT, 20 km/h, with a 0.15 m high `box` as a curb across the path 3 m ahead of the release point, beyond the contact at 1.7 m and inside the roll. The ragdoll takes over at first contact, the health stays 100, and the player stands within 3 s of contact. No boot, bag or hand goes more than 1 cm into the ground in check 5's recording.
7. **Milestone 2, wide view, frame rates.** Repeat check 5 with no keys at 30, 60 and 144 pictures a second. Measured from commit, event times match within two 120 Hz steps and end positions within 0.1 m.
8. **Milestone 3, wide view, 50 km/h.** LOT-WIDE. Health falls once, from 100 to 73, at first contact. The body stops between 7.5 and 25 m from there, 0.6 to 2 times 12.5 m, and turns over at least once. It is not standing, and no rise has begun, while the hips move faster than 1.5 m/s. Full control returns 1.15 s after it settles below 0.35 m/s, within 0.1 s.
9. **Milestone 3, player view, 80 km/h.** On RUN. Health falls from 100 to 40 at first contact. The body stops 19 to 64 m from there, and the car is still rolling. The view stays upright and holds the player in the picture. The arms are over the head 0.25 s after contact and the body stays curled until it slows.
10. **Milestone 3, edge case, doses.** In Node, `dose` gives 0, 0, 1, 27, 60, 99, 100 and 100 for 0.56, 7.0, 7.25, 13.89, 22.22, 31.99, 32.0 and 45.83 m/s. In the game, bail on RUN at 116 km/h: health is 0 at first contact and the body state is `unconscious`. With today's damage model the player gets up after the slide with 25 health. Bail at 50 km/h with 25 health: also knocked out.
11. **Milestone 3, edge case, walls and long slides.** LOT, 60 km/h, with a fixed wall square across the body's path but not the car's, from 1.2 to 5 m left of the car's middle, 14 m past the release point and so beyond the 5.4 m of flight. First contact costs 38. The wall costs more only if the closing speed is 16.75 m/s or above, which it cannot be, so the total stays 38. On RUN with the solver's road and body friction forced to 0.1, bail at 80 km/h: digging in starts after 4.00 s of sliding and the hips are below 1.5 m/s by 6.0 s.
12. **Milestone 4, player view, sides.** LOT, 20 km/h, with a 40 m wall beside the path, 1.2 m to the left of the car's middle. The student leaves by the right door 0.50 s after commit. Add the same wall on the right and `press(1.0)`: nothing opens, the prompt reads "No room to jump out", the speed follows the ordinary coast, and a new press works afterwards. Remove the left wall at 0.6 s with E still down: the bail commits on the next frame.
13. **Milestone 4, wide view, reverse and hills.** LOT-WIDE, starting 20 m east of LOT, reversing at 20 km/h. The door is shut 0.20 s after release and never touches the body. On HILL facing up at 30 km/h the car stops after 27 m and is stored without rolling back, on the built-in coast.
14. **Milestone 4, edge case, passengers and custody.** Follow the rides of existing scripts, which set their own times: `tests/route13-play.mjs free` for the ION and then route 13 at Platform 3, and `tests/fleet-play.mjs` for `fleet` travel. For the bus-driving shift, load `?qa&shift=1` with a saved `busDuty` owned by `relief`, which is what `terminal-plan.ts` looks for; no script does this yet. In each, hold E for 1 s while moving: no commit, no jump text, and `can()` gives `passenger`. In custody, reached as `tests/response-play.mjs --custody` does, it gives `held`. On a bicycle, as in `tests/cycle-ride.mjs`, the offer does not appear.
15. **Milestone 4, edge case, drops, water and crashes.** At LOT build a 10 m high `box` platform and bail at 20 km/h with its edge 2.5 m ahead of the car's middle at commit: the body passes the edge in flight, the ragdoll takes over, and the landing costs 30. Build one 3 m above Silver Lake with its edge at x 1132, z 420, where the map is swimmable: swimming begins with health 100. At LOT put a wall so that the car hits it 0.15 s after commit at 50 km/h: the body is released in that step, is never inside the car or wall, and loses 27 plus only what the wall rule gives.
16. **Milestone 5, wide view, not seen.** At LOT, with the commit at x 10, put a stand-in pursuer on the car's line, facing it, 25 m behind the commit point, inside the 40 m limit, with a wall 4 m high and 8 m wide 2 m in front of them. Bail at 25 km/h from a stolen sedan. From 2.1 s after release walk the pursuer round the wall towards the car. The target stays `car` until they are within 15 m and see a window point, or the car has rested 1.0 s in their sight, then becomes `empty`. It never holds the player's position. The car's key is still in `taken`.
17. **Milestone 5, player view and edge case, seen.** Take the wall away. The target becomes `player` by first contact at the latest, at the place seen. Then use two pursuers, one behind the wall and one 8 m to its left: they differ. Remove the wall 2.1 s after release: the hidden one still follows the car.
18. **Milestone 6, player view, touch and setting.** At 390 × 844 with touch, tap and hold the context button at 20 km/h and expect checks 1 and 5. The button is at least 44 px. Set Press: E commits on the press, and S still brakes. The setting survives a reload.
19. **Milestone 6, wide view and edge case, every car and restarts.** Bail at 25 and 50 km/h from each of the seven kinds and from a taken traffic car, and compare the release gap of check 4. Use `walk.things.stop` and `restart` in every state, 20 times in all: one offer, one set of listeners, a visible player, and no car left with a driver or a free-running brake. Flush the save during a slide and reload: the damage is kept, the car from a parking space is parked, the player is at the usual start, and a taken traffic car is gone. Start five runaways at 50 km/h side by side at LOT, 5 m apart, one each 0.5 s: the fifth stops the first.
20. **Milestone 6, a person with video.** Step GTA V footage of at least two bails, one slow and one fast. Record frame numbers for the first door movement, body clear of the car, first contact, end of the slide and standing. Compare with the timeline and change the chosen times if they differ by more than a quarter. Record also what tapping and holding the exit button each do there.
21. **Milestone 6, cost.** Nothing here is measured yet, and all limits are chosen. On Ralph, first measure the same drive without this item. Then at LOT with 40 cars and 30 people in view, run 20 bails at 50 km/h with three `runaway` cars rolling beside each. This feature's own time averages at most 0.10 ms a frame and never passes 0.50 ms. Each runaway costs no more solver time than a driven car within 10%. The 95th percentile frame time is at most 0.5 ms above the first measurement. An ajar door adds at most 4 draws, so 16 for four cars. When all doors are shut, no draw call, texture or geometry is left over. The physics record is saved twice for each bail, and not every frame.

## Out of scope

- Ordinary getting in and out, rear seats, locked doors and the quick exit on two presses: `vehicle-enter-and-exit`.
- Being thrown out by a crash, seatbelts and dazed occupants: `crash-occupant-injuries`.
- Falling off or jumping from bicycles, scooters and motorcycles: `bike-and-scooter-mounting`, `shared-e-scooters-and-e-bikes` and `motorcycle-riding`.
- Jumping between vehicles, climbing on roofs, and hanging from a door.
- Drivers and other residents bailing out.
- What the police do, search areas and arrest: `police-response` and `wanted-level`.
- Dents, broken glass and torn doors: `vehicle-damage-and-deformation` and `vehicle-impacts-with-street-objects`.
- Lasting effects of wounds and their treatment: `health-and-injury-effects`.
- New sounds, dust and skid marks.
