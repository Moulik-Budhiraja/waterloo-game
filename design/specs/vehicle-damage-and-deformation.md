# Body deformation, panels and glass

## Summary

Every road vehicle shows how it was hit. An impact pushes the metal in at the struck place, by a depth that depends on speed and both masses. Bumpers crack, hang and fall. Hoods, trunk lids and doors lose their latch, swing and come off. Windshields craze in their frame, side windows burst, lamps go dark and mirrors fold. All of it is saved and stays until repaired.

Two crashes define the item. A sedan that runs into the back of an equal parked sedan at 30 km/h gets a 73 mm dent, a cracked bumper that stays on and broken headlights, and drives as before. When two sedans meet head-on, both at 100 km/h, each nose shortens by 0.88 m, hood, front fenders and front bumper come off, the windshield is crazed, the front side windows are gone and the car cannot be driven.

This item owns dents, panel attachment, the look of panes and mirrors, and the effect of crushed structure on driving. The damage model owns condition points (CP), the debris item loose matter, the framework identity and the lights item light output.

## References

### What the game references show

- [Grand Theft Wiki, Vehicle Damage](https://www.grandtheftwiki.com/Vehicle_Damage), last edited 2 July 2015. In GTA IV any body part flexes "based on the force and direction of an impact", open doors break off against objects, loose hoods and trunk lids tear off at speed, and single lights and windows break. In GTA V "front quarter panels and bumpers can now fall off after sufficient damage". This decides the order: dent, loose, gone.
- [Kotaku on GTA V crashes](https://kotaku.com/gta-v-s-car-crashes-are-almost-too-realistic-1685167073), 11 February 2015: "seeing the hood fly up after a head-on collision".
- [GTAHash handling guide](https://gtahash.com/guides/handling), updated 2 September 2026. GTA V has separate multipliers for collision damage, visible crumpling and engine damage. Here too, dent depth is separate from CP.

### Frame counts

These counts are quoted from earlier specs of this repository. About 12 more GTA V crash clips were opened on 24 December 2026. None shows the hood, bumper or first glass frame clearly enough to count.

- [GTA V curb and pole crash](https://tenor.com/view/gta-accident-fall-gaming-gif-17393366), 3 June 2020, 50/3 fps: pole strike at frame 20 (1.200 s), body clear at 23 (1.380 s). A crumple may not outlast these 0.18 s.
- [GTA V lamp strike](https://tenor.com/view/crash-into-light-pole-trick-flying-in-air-car-trick-batmobile-gif-14674407), 31 July 2019, 20 fps: the struck lamp reacts in the contact frame, 9 (0.450 s).
- [GTA V truck and fence](https://media.tenor.com/aDiC0-xDCMkAAAAM/grand-theft-auto-grand-theft-auto-v.gif), 28 February 2024, 10 fps, 92 frames: first split at 31, rubble still there at 91. Broken matter stays.

So the hood, bumper and glass timings here are chosen, not timed from footage. The builder counts them if a clear head-on crash can be found.

### What real crashes show

- NHTSA test NCAP-MGA-2012-027, [2012 Toyota Camry LE report](https://nrd-static.nhtsa.dot.gov/reports/vehdb/v00000/v07500/v07520R001.pdf): full-width wall at 56.3 km/h, static crush 579 mm at the centreline, and 88.3 ms to separation. It fixes the crush slope, and its time is close to the 73 ms used here.
- The full-width onset of 2.5 m/s (9 km/h) is chosen. Search extracts of crush studies, which were not opened, put it between about 5 and 11 km/h.
- [IIHS bumper tests](https://insurance-canada.ca/2007/03/07/first-results-of-new-crash-tests-most-car-bumpers-dont-work-in-low-speed-crashes-iihs/), 7 March 2007: full width at 9.7 km/h and corner at 4.8 km/h. The corner hits damaged the headlights of all 17 cars, so corners crush earlier and lamps break first.
- [Do windshields shatter](https://carglassfix.com/do-windshields-shatter/), modified 6 November 2026, and [Safety glass](https://en.wikipedia.org/wiki/Safety_glass): laminated glass cracks in a web and stays bonded to its plastic layer. Tempered glass breaks completely into blunt granules.

### What this repository gives

- Live code: `src/things/damage-model/`, `src/things/physics-and-ragdoll/`, `src/motors.ts`, `src/cabins.ts` and `src/driving.ts`.
- Specs only, not built: [breakage-and-debris.md](breakage-and-debris.md), [vehicle-framework.md](vehicle-framework.md), [vehicle-handling-physics.md](vehicle-handling-physics.md) and [vehicle-lights.md](vehicle-lights.md). [damage-model.md](damage-model.md) is built.

## Player experience

You clip a parked car while pulling out. Your corner is pushed in, one headlight is dark and the other car has a matching dent. Next week both still show it. No damage display appears on the screen.

You run into a wall at 56 km/h. The nose folds over about 0.07 s and the car bounces back slightly. One end of the bumper scrapes on the road, the hood lies slightly open and the windshield has a web of cracks. The car pulls away more slowly. Above 70 km/h the hood lifts in front of you, and past 108 km/h it tears off over the roof.

You meet another car head-on with both at 100 km/h. The nose is folded up to the windshield. The hood, fenders and bumper are on the road, and the car will not move until it is repaired. The cabin keeps its shape and the doors open, so you can get out.

If you reverse past a lamp post with a door open, the door comes off. Driving forward past it slams the door shut. A thrown object can leave a small dent in a door.

## Behaviour and numbers

### Terms

- **v** is the closing speed along the contact normal before the solve, in m/s, from the physics impact event.
- **J** is the total normal impulse of the event on this vehicle, in N s, and **m** is the vehicle's current mass in kg.
- **DP** is the dose in the damage model: 0 below 0.75 m/s, else min(200, floor(v × sqrt(M/60))), with v at most 40 m/s. M is the other body's mass, or the vehicle's own against a fixed obstacle, at most 4,000 kg. This item only reads it.
- **D** is the crush depth at the struck surface, in m. **u** is the inward movement of one point, in m.
- **s** is the distance in m from the face of the collision box into the vehicle along the push direction. The drawn grille, lamps and bumper trim stand up to 0.087 m in front of that face, where s is negative.

The worked numbers use the 1,480 kg lab sedan, with sqrt(1480/60) = 4.9666. Real cars differ: `handling()` in `src/fleet.ts` scales the family mass by 0.94–1.06, and by 1.16 if electric, and the handling spec gives its sedan 1,305 kg. The formulas use the actual masses.

### Crush speed

`b = J / (1.14 × m)`. The factor 1.14 removes the rebound: the live car surface has restitution 0.14 and the solver uses the smaller of two. In theory a centred hit on a wall gives b = v. Measured in the current solver, b is 0.985 v on a wall, 0.987 v on a pole and 0.93 v at 40% overlap, because the car also starts to spin. The results below use these values. For two cars in a straight line the solver is exact: b = v × other mass / (sum of masses). A pole that breaks away delivers a smaller J and so leaves a smaller dent.

A 4,300 kg box truck and a 1,165 kg hatchback (the handling spec's mass; live it is 1,150 kg) closing at 13.889 m/s have b = 2.96 and 13.889 × 4300 / 5465 = 10.93 m/s.

### Crush depth

`f` is the lateral spread of the event's contact points divided by the width of the struck face, clamped to 0.4–1. The floor is chosen.

`onset = 1.0 + 1.5 × clamp((f − 0.4) / 0.3, 0, 1)` m/s. Both ends are chosen: 2.5 m/s at full width, and 1.0 m/s at a corner to lie below the 1.33 m/s IIHS corner test.

`D = min(cap, 0.0441 × max(0, b − onset) / sqrt(f))` m. The slope is 0.579 m divided by (15.639 − 2.5) m/s = 0.0441 s. Dividing by sqrt(f) keeps the absorbed energy the same.

The zone is the length that may fold. The cap is 0.75 of it, chosen so that metal never turns inside out. A front zone is the half length minus the cowl position. The others are chosen to keep seats and heads clear.

| Face | Zone (m) | Cap (m) |
|---|---|---|
| Front, sedan | 2.368 − 1.193 = 1.175 | 0.881 |
| Front, utility | 2.412 − 1.265 = 1.147 | 0.860 |
| Front, hatch | 2.145 − 1.117 = 1.028 | 0.771 |
| Front, sport | 2.313 − 1.290 = 1.023 | 0.767 |
| Rear | 0.60 | 0.45 |
| Side | 0.40 | 0.30 |
| Roof | 0.33 | 0.25 |

Results for the 1,480 kg sedan, front face:

| Case | b (m/s) | f | D (m) |
|---|---|---|---|
| Wall at 2.5 m/s, 9 km/h | 2.46 | 1 | 0 |
| 30 km/h into an equal resting car | 4.167 | 1 | 0.0735 |
| Wall at 30 km/h | 8.21 | 1 | 0.252 |
| Wall at 56.3 km/h | 15.40 | 1 | 0.569 |
| Wall at 80.9 km/h | 22.14 | 1 | 0.866, the cap is reached at 82.2 km/h |
| Wall at 100 km/h | 27.36 | 1 | 1.096, capped to 0.881 |
| Head-on, both at 100 km/h | 27.778 | 1 | 0.881 |
| Pole at 30 km/h | 8.23 | 0.4 | 0.504 |
| Wall, 40% offset, 54 km/h | 13.98 | 0.4 | 0.905, capped to 0.881 |

### Shape of the dent

- The struck face is the one facing the push most directly. The push direction is the contact normal in vehicle coordinates, snapped to the face direction within 20° (chosen).
- The fold length is `L = clamp(1.6 × D, 0.15, zone)` m. The factor 1.6 and the lower limit are chosen.
- A point at distance s moves inward by `u = D × W × (1 − s / L)` for s < L and 0 beyond. Since D / L is at most 0.75, neighbouring points keep their order. Trim with s < 0 is pressed flat onto the struck plane: `u = W × (D + |s| × min(1, D / 0.05))`, with 0.05 m chosen.
- W is 1 inside the contact patch and falls smoothly to 0 over the next 0.35 m (chosen) on every side. For a front or rear crush the patch spans the full body height. For a side or roof crush it uses the patch height, with a minimum half height of 0.25 m.
- Folds are added to panels facing across the push. A hood rises by 0.35 × u at the middle of its length, to at most 0.20 m. Fenders and doors get waves of 0.28 m length with an amplitude of 0.12 × u. All are chosen.
- Wheels, lamps, mirrors, plates and glass edges in the zone move rigidly with the point they are mounted on. The sedan front axle lies at s = 2.368 − 1.408 = 0.960 m, so at the cap it and its wheel opening move back by 0.881 × (1 − 0.960/1.175) = 0.161 m. The physics axles stay at ±1.36 m.

### Blows without crush

If D is 0 but the damage model accepted at least 2 DP on a metal panel (1 DP costs metal 0 CP, so repair could never remove its dent), the item adds a small dish-shaped dent: depth 0.0015 m per DP, radius 0.12 m, limited to 0.12 m after merging. A 75 kg person struck at 50 km/h gives 13.889 × sqrt(75/60) = 15.5, so 15 DP and a 22.5 mm dent. The numbers are chosen. Plastic covers spring back and get only a scuff.

### Dent record

- A vehicle keeps at most 12 dents. Each stores face, local point (3 numbers), direction (3), depth, patch half width and half height, kind and paint scrape.
- A new dent within 0.25 m of an old one on the same face, with a direction within 30°, merges into it. The new depth is `min(cap, sqrt(d1² + d2²))`, because energy grows with the square of depth. Two hits of 0.252 m give 0.356 m. The larger patch is kept.
- When a thirteenth dent arrives, the two closest dents of one face merge by the same rule.
- Crush cannot exceed the cap at any point after all dents are summed.

### Which parts take damage

The part that was touched takes the damage model's own dose. The solver reports one sample point, for a flat hit a corner of the chassis box at 0.16 or 1.493 m height, so the present zone guess is often wrong: a 7.0 m/s hit on the nose of a parked sedan takes 85 CP from `windscreen` today. This item instead uses the impulse-weighted `event.point` and the patch: a front or rear patch that covers bumper height hits the bumper cover. A part at 0 CP takes no dose and sends no `resolved` event, so the nearest part of that face above 0 CP is chosen. If none is left, the dent comes from the physics event alone. For the ground contacts excluded under Curbs, bumps and drops it answers no part, so no dose follows. Today the same sedan also loses 6 CP on `bumper` when its underside then meets the ground.

Parts behind the touched one take a share of the same dose:

`shared dose = floor(DP × u / D)` for each untouched part whose reference point moves by at least 0.05 m, or at least 0.01 m for lamps. Sedan reference distances s from the front face: lamps 0, since they stand in the trim, hood 0.12, front fenders 0.15, engine 0.50 m. At the rear: lamps 0, trunk lid 0.12, rear quarter panels 0.15 m. These are chosen and must be measured on the split asset.

Glass that was not touched follows body twist:

| Pane | Crush that counts | Dose |
|---|---|---|
| Windshield | front | floor(55 × (D − 0.25)) |
| Front side windows | front | floor(55 × (D − 0.45)) |
| Rear glass | rear | floor(55 × (D − 0.08)) |
| Side windows of the struck side within W > 0 | side | floor(200 × (D − 0.05)) |
| All panes within W > 0 | roof | floor(200 × (D − 0.05)) |

Negative results are 0. The thresholds are chosen so that a fender-bender breaks no glass.

A part named `front-structure` stands for rails and radiator support. Its dose is `min(200, floor(230 × D × sqrt(f)))` for front crush. It has the metal profile. Today `operable` in `src/things/damage-model/world.ts` reads only the `engine` part, so milestone 4 extends it to `front-structure`. The value 230 is chosen so that a full-width hit disables the car from D = 0.870 m, or 81 km/h into a wall.

Expected results for a fresh sedan, as dose → remaining CP:

| Part (loss per DP) | 30 km/h into resting car | Wall 30 | Wall 56.3 | Wall 100 | Head-on, 100 each |
|---|---|---|---|---|---|
| Event DP | 41 | 41 | 77 | 137 | 198 |
| Front bumper, plastic (1) | 41 → 59 | 41 → 59 | 77 → 23 | 137 → 0 | 198 → 0 |
| Headlamps, tempered (5) | 41 → 0 | 41 → 0 | 77 → 0 | 137 → 0 | 198 → 0 |
| Hood, metal (1/2) | 0 → 100 | 28 → 86 | 66 → 67 | 123 → 39 | 177 → 12 |
| Front fenders, metal (1/2) | 0 → 100 | 25 → 88 | 64 → 68 | 119 → 41 | 172 → 14 |
| Windshield, laminated (5/2) | 0 → 100 | 0 → 100 | 17 → 58 | 34 → 15 | 34 → 15 |
| Front side windows, tempered (5) | 0 → 100 | 0 → 100 | 6 → 70 | 23 → 0 | 23 → 0 |
| Front structure, metal (1/2) | 16 → 92 | 57 → 72 | 130 → 35 | 200 → 0 | 200 → 0 |
| Engine, steel (1/4) | 0 → 100 | 0 → 100 | 34 → 92 | 78 → 81 | 113 → 72 |

For example, the engine at 56.3 km/h moves by 0.569 × (1 − 0.50/0.911) = 0.257 m, so its dose is floor(77 × 0.451) = 34 and its loss floor(34/4) = 8. In the head-on case the damage model clamps v from 55.6 to 40 m/s. b is not clamped.

### Panels: fitted, hanging, detached

| Part | Hanging at | Detached at | Mass (kg) |
|---|---|---|---|
| Front and rear bumper cover | 49 CP or less | 0 CP | 6 and 5 |
| Hood | 74 CP or less | 24 CP or less | 18 |
| Trunk lid or liftgate | 74 CP or less | 24 CP or less | 14 or 30 |
| Door, with its glass | 74 CP or less | 24 CP or less | 28 |
| Front fender | never | 24 CP or less | 4 |
| Mirror | folds, see below | see below | 1.2 |

The metal limits follow the damage model's bands. The bumper limit of 49 is chosen and needs 51 DP, or 51/4.9666 = 10.27 m/s for a sedan. Masses are chosen and are taken from the vehicle's total mass, never added to it. `setMass` keeps total momentum, so its `load` must be **minus** the leaving panel's momentum. Measured with 32 kg at 20 m/s: the car stays at 20.00 m/s that way, rises to 20.44 with no load and to 20.88 with a positive one. Quarter panels, roof and shell are welded and only deform.

Detaching submits one final dose of 200 DP to the part, unless it is already at 0, so the debris item sees exactly one crossing to zero.

**Hood.** When the latch fails in a front crash, the hood starts with an upward spin of `min(5.0, 0.36 × D / T)` rad/s, where T is the crumple time below. It then swings as an 18 kg leaf, 1.1 m long, under gravity, with a stop at 1.20 rad. It peaks where sin(angle) = spin² × 1.1 / (3 × 9.81).

- At 56.3 km/h the spin is 0.36 × 7.82 = 2.82 rad/s and the peak is 0.30 rad.
- At 100 km/h the spin is 5.0 rad/s, sin(angle) is 0.934 and the hood reaches its stop.
- It falls back onto the bent body and rests 0.18 rad open, which is chosen.

Air lifts a loose hood when `0.5 × 1.2 × v² × 1.54 m² × 0.5` exceeds its weight of 176.6 N. That happens at 19.5 m/s, or 70 km/h. A loose hood is torn off after 0.5 s above 30 m/s (108 km/h), a loose trunk lid after 0.5 s above 35 m/s. The coefficient 0.5 and these limits are chosen.

**Doors.** A door whose latch has failed swings freely between shut and 1.14 rad, the framework's opening angle, and moves with the car's acceleration. The hinges are at the front. So an obstacle met while driving forward pushes the leaf shut and dents it, and one met while reversing pushes it open. At 5.0 m/s of closing speed or more the door is torn off when it reaches its stop. Slower, the stop gives way: the leaf folds forward until it is clear, with its latch broken (74 CP at most). These rules are chosen. A 30 km/h side hit leaves the struck door at 80 CP, dented but latched. The latch fails from 52 DP, which an equal sedan delivers at 37.7 km/h.

Doors never jam, so a crushed vehicle can always be left. But `Driving.enter` and `src/connections.ts` refuse a car that is not `operable`, so a wreck cannot be entered again until it is repaired.

**Bumpers.** A hanging cover keeps the mount farther from the hit and turns about it until the other end meets the road. While it drags above 5 m/s it receives 1 DP for every 10 m travelled. A cover at 23 CP is lost after 230 m. The rate is chosen.

**Mirrors.** The mirror is a separate 1.2 kg body on a hinge, so it takes at most 1.2 × v N s out of the car. At 8 m/s that slows a 1,480 kg car by 0.0065 m/s.

Below 0.75 m/s of closing speed nothing happens. From 0.75 m/s it folds 1.20 rad in the push direction, from 4.0 m/s its glass also cracks, and from 8.0 m/s it is torn off. The speeds are chosen. A folded mirror can be turned back and is not damage.

### Glass

- **Windshield, laminated.** 75–99 CP shows one chip, 25–74 a radial and ring crack web 0.5 m across around the strongest hit, and 1–24 a web over the whole pane that hides about 60% of the view. It stays solid. At 0 it leaves its frame as one bent sheet and moves inward or outward with the push. A hash of vehicle and part key selects one of 8 crack patterns.
- **Side and rear windows, tempered.** They look whole down to 1 CP, with scratches below 75. At 0 the pane becomes granules in the same frame, and the opening is empty.
- A direct hit on a pane uses the damage model's dose. 20 DP breaks a tempered pane.
- An empty opening lets rain, sound, objects and hands pass. A rolled-down window breaks only when the door is detached or its crush reaches the glass.

### Lamps

A lamp uses the tempered profile and goes dark at 0 CP in the frame of its commit. Above 0 it stays lit, also in a hanging bumper. In a corner hit on a wall at 4.8 km/h (1.333 m/s), b = 1.243 m/s gives D = 0.017 m, the event is 6 DP, the lamp receives all 6 and keeps 70 CP.

### One crash, step by step

Physics runs in steps of 1/120 s. The crumple time is `T = 2 × (sum of both depths) / v`, as for a constant deceleration.

| Case | Sum of depths (m) | T (s) | Steps |
|---|---|---|---|
| 30 km/h into resting car | 0.147 | 0.035 | 5 |
| Wall at 30 km/h | 0.252 | 0.060 | 8 |
| Wall at 56.3 km/h | 0.569 | 0.073 | 9 |
| Wall at 100 km/h | 0.881 | 0.063 | 8 |
| Head-on, 100 each | 1.763 | 0.063 | 8 |

1. **Step 0.** The solver resolves the impact as it does today. The damage model commits the direct doses. This item computes D and saves the new dent.
2. **Start of step 1.** `applyBatch` inside a damage listener is refused, so shared doses go out as one batch in the next `beforeStep`, under the same incident `physics-and-ragdoll/<serial>`. The dose is matched to its impact by `contact.impact.episode`. `replaceParts` called during delivery also takes effect here. It changes the collision shape to the crushed one, which leaves a gap of D in front of the obstacle. It also ends the contact episode. This item ignores a new episode between the same two bodies during T, so one crash is never counted twice.
3. **Steps 1 to T.** The drawn depth grows as `D × (1 − (1 − t/T)²)`. Over the same time the body is moved forward by the same amount through a swept move, so the nose stays at the obstacle while it folds. The solved rebound is added. After a wall at 100 km/h it measured 2.8 m/s, so the nose is 0.18 m clear at T.
4. **At T.** Hinges, mounts and panes change state. Loose parts take the velocity of their mounting point and move under ordinary physics.

A second impact during T starts from the depth drawn at that instant and ends at the merged depth, with its own T.

### Collision shape

An intact car keeps its single box named `chassis`. A crushed face is cut into five strips, each shortened by u at its centre. The core box keeps the name `chassis` and still reaches the untouched faces. That gives 6 boxes after a front crush and 21 when all four faces are crushed. Untouched faces are never cut, because boxes cost time: 24 moving cars took 0.20 ms per physics step with one box, 0.65 ms with 6 and 2.5 ms with 21, and one swap took 0.1 ms with 6 and 0.75 ms with 21. A roof dent is only drawn. On the front of a sedan the strips are 0.363 m wide, so a pole meets one or two of them. Mass, centre and inertia change only when a part leaves. Milestone 1 delivers three additions for this:

- `replaceParts` recalculates centre and inertia from the new shape today. It gains an option that keeps them, shared with the `massProperties` field that vehicle-handling-physics asks for.
- `Space.faces` gives a car its waterline barrier, its own door proxies and its road filter only while it has exactly one shape. That test must accept 6 to 21 boxes.
- `Cars.attach` always registers one intact box at full mass. It must apply the saved shape and mass each time a car is attached.

`replaceParts` refuses a shape that overlaps something by more than 20 mm. A repair that would grow into an obstacle tries again once per second. The walker walls of a parked car keep their intact size.

Hinged parts have their own shape and joint and touch their own vehicle only at the stop. The damage model's `locate` knows only `world` and `cars` bodies, so each is bound with `registerPart(def, {handle, part, local})`.

### Effect on driving

Let c be the CP of `front-structure`.

- Engine factor E is 1 from 75 CP up, else 0.5 + 0.5 × c/75. At 0 CP the engine is `disabled`.
- Brake factor B is 1 from 75 CP up, else 0.7 + 0.3 × c/75.
- Grip at each wheel is max(0.5, 1 − 3 × u at the wheel). So a car hit on one front corner pulls to one side.

| Crash | c | E | B | Grip at the front left wheel |
|---|---|---|---|---|
| 30 km/h into resting car | 92 | 1 | 1 | 1 |
| Wall at 30 km/h | 72 | 0.980 | 0.988 | 1 |
| Wall at 56.3 km/h | 35 | 0.733 | 0.840 | 1 |
| 54 km/h, 40% left offset | 36 | 0.740 | 0.844 | 0.516 |
| Wall at 100 km/h | 0 | disabled | 0.7 | 0.516 |

For the offset row the dose is floor(230 × 0.881 × 0.632) = 128 and the loss 64. The right front wheel is outside the patch and keeps grip 1. The limits and the factor 3 are chosen.

These values go to `setCondition` and `setEngine` of vehicle-handling-physics. Until then `Cars.request` multiplies acceleration by E, braking by B, top speed by the cube root of E, and grip by the mean of the four wheel values. At E = 0.733 top speed is 0.902 of normal. `Cars.request` has a separate branch for traffic, which needs the same factors. It has one grip value, 1.35, for all wheels, so the fallback has no pull to one side, and at a mean factor of 0.879 straight braking is no longer than before.

### Repair

- Repair runs through the damage model's jobs. Time, reload, sleep and storage repair nothing.
- While a part is repaired its share of the dent shrinks: drawn depth = saved depth × (100 − CP now) / (100 − CP at the worst). At 100 CP that part is straight.
- A dent record is removed when all the parts it touches are at 100 CP.
- A detached panel needs a replacement part at 100 CP in the vehicle's own paint. The loose piece is retired first.
- Repairing `front-structure` restores engine, brakes, grip and collision strips in the same commit.

## States and edge cases

- **Both bodies.** Each vehicle calculates its own dents from its own mass and the same impulse. Walls, trees and people receive the event through their own items.
- **Walls.** The forward movement during a fold stops at any contact. A car squeezed between two others folds at both ends.
- **Slides along a guard rail.** Contacts of one episode on one face make one dent. Its patch grows along the slide, up to the length of the face.
- **Rollover.** Roof contacts use the roof face. Once the roof has reached 0.25 m it takes no more depth.
- **Curbs, bumps and drops.** Today the box, whose underside is 0.16 m up, catches real curbs: the handling spec records a dead stop from 12.9 m/s, which would fold the nose by 0.46 m. Cars also hit the ground at up to 2.6 m/s just after a crash. So contacts on the underside make no dent and no dose. The same holds, while at least two wheels are loaded, for terrain less than 0.30 m above the plane through their contact points. This is the handling spec's `clearance` rule, and each box of a crushed car carries its field once it exists.
- **Open door.** Door shape and hinge angle come from the framework. If a door is torn off while someone is entering, the framework finishes or cancels the entry.
- **Locks.** A broken latch or window never changes the lock or the owner.
- **Occupied to parked.** The dent record follows the vehicle id. Parking, towing and re-entering change nothing.
- **Traffic.** A traffic car keeps its damage while it exists. The driver's reaction belongs to `traffic-driver-ai` and `collision-handling`. Its record is deleted when traffic retires the car at the end of its lane, and after a reload, because physics never saves traffic cars. Today a traffic car that streams out loses its physics handle, and with it its damage id unless the resident registry owns the driver. Milestone 5 keys the id by the `Driver` object. Today a hit driver pauses for at most 1.6 s, which the next small ground contact can cut to 0.12 s.
- **Streaming.** A vehicle that leaves the loaded area saves its state. On return it shows the final state at once, with hinged parts at rest and no replayed fold, sound or fragments.
- **Save during a fold.** The save holds the final depth, and the loaded car shows it where physics saved the car.
- **Failure in the middle.** The dent is stored under the incident id before shared doses are sent. On restart an incident without a receipt is sent again, and the damage model rejects a duplicate. If the split mesh cannot be loaded, the car keeps its last drawing and its record, with one warning. An asset that arrives after its vehicle was retired is not drawn.
- **Unknown saved data.** A dent with an unknown face or non-finite number is dropped with one warning.
- **Paused game or slow frames.** Fold time follows physics time.
- **Many crashes.** Above 1,024 saved records, the farthest from the player merge their dents down to 4 by the merge rule. CP and attachment stay, and no record is removed.
- **Weather.** Rain, ice and snow also cover dented, hanging and loose panels.
- **Vehicles without panels.** Bicycles and carts have no dents here. Trains accept only blows (chosen).

## Interfaces

### Files

Code goes to `src/things/vehicle-damage-and-deformation/`, Blender sources and exports to the same folder name under `tools/things/` and `public/assets/things/`.

### Service

`ctx.get('vehicle-damage-and-deformation')` offers:

- `read(vehicle)`: dents, crush depth per face, attachment and pane state per part key, revision.
- `crushAt(vehicle, localPoint)`: u as a vector in m.
- `drive(vehicle)`: E, B, four grip values and whether the engine is disabled. `driveable(vehicle)` gives only the last as a yes or no, as traffic-population-mix requires.
- `deltaV(incident, vehicle)`: J/m as a vector in vehicle coordinates, b, T and struck face.
- `blow(vehicle, part, localPoint, direction, dose, source)`: a person or tool hits a part. The dose goes to the damage model.
- `fold(vehicle, side, angle)`: set a mirror by hand.
- `quote(vehicle)`: a list of parts with CP, depth, and repair or replacement.
- `on(kind, listener)`: `crushed`, `attachment`, `pane`, `mirror`, `driveable`, `repaired`. Listeners run after the commit.

### What it uses

| Owner | Use | If it is not built yet |
|---|---|---|
| physics-and-ragdoll | `impact` event, `replaceParts`, hinge joints, `setMass`, sweeps | exists |
| the same, additions | a swept `displace(handle, vector)` that leaves velocity unchanged, and the three under Collision shape | milestone 1, with tests in `cars.test.mjs` that include the waterline |
| damage-model | part registration, doses, repair jobs, `operable` for the engine | exists |
| the same, additions | the vehicle id of a car, now private to `world.ts`, and binding to the current `physics.bodies`, not the solver kept at setup | milestone 1; without the second, lab cars get no damage (tried) |
| vehicle-framework | part keys, `apply` for attachment, split instances, unit id | an adapter over `Motors`, `Cars` and `Cabins` with the same keys and the present parking id |
| breakage-and-debris | takes detached panels with pose, velocity, spin, mass, shape and paint, and glass granules | a loose panel is a physics body owned here, and there are no granules |
| vehicle-lights | reads lamp CP and mount pose | lamp faces go dark, and `Motors.drive` gives `Beams.vehicle` a socket list without them |
| vehicle-handling-physics | `setCondition`, `setEngine` | the factors in `Cars.request` |

`setCondition` keeps only the last value, so one item may call it: this one until `tyres-wheels-and-mechanical-damage` exists, which then multiplies `drive(vehicle)` into its own values.

### Changes to existing code

- **Damage parts.** `world.ts` in the damage model registers six rough parts per car: `panel`, `bumper`, `windscreen`, `left`, `right` and `engine`. `registerPart` refuses a changed definition under an old key, so new parts use `cars:<id>/unit/<framework key>`, and `engine` keeps its key.
- **One-time move of old CP.** `windscreen` goes to the windshield, or to the rear glass if its last hit lies behind the centre. `left` and `right` go to the front side windows. `bumper` goes to the front cover, or the rear cover by the same test. `panel` goes to the panel that contains its last hit point, or to the welded body shell if no point was saved. A last hit with a point also makes one blow dent. Front is −z. Only x and z are used, since saved heights have two different origins. Milestone 1 adds an import call to the damage model that copies the CP exactly, because doses cannot reach every value. The old five are no longer registered, their saved rows stay unread, and a marker makes the move run once.
- **Zone guess.** `panel()` in the damage model stays for vehicles without detailed parts. For others this item answers, as under Which parts take damage.
- **Fleet recovery.** `src/things/damage-model/transactions.ts` marks a recovered fleet vehicle with `fleet:<vin>/body/panel` at 50 CP. It shows no dent until the framework binds the VIN to a car. Then the mark goes to the body shell.
- **Drawing.** `src/motors.ts` keeps its instanced meshes, matrix identity and `receivers`. Each instance gains a row number into a damage texture, with −1 for intact. The vertex code moves points and folds hidden parts away. Panes, near meshes, distant shells and shadows use the same row. `fleet()` in the surface weather layer creates `swRide` once from `bins`, `panes` and `receivers`, so added meshes must be in those lists before that. `Motors.update` rebuilds only when the player moves, so a new dent must request a rebuild.
- **Doors.** The door cut in `src/cabins.ts` and `openDoor` keep working through the framework's split parts. Today only the two front doors open, cut out by the shader in `opening()`, which needs the dents too.
- **Fallback driving.** `Driving.step` without the physics service makes no dents.
- **Body builder.** `tools/vehicles.py` makes one mesh per body. It gains part ranges, split seams, inner faces and mirror pivots. Outer shape and `_SURFACE` values stay.

The surface weather layer's `rig.ts` and `vehicles.ts`, `car-lab.ts` in physics-and-ragdoll, `src/fleet-world.ts` and `tools/things/physics-and-ragdoll/cars.mjs` use the same meshes. Tests that must still pass: `tests/driver-return.test.mjs`, `tests/driver-opening-play.mjs`, `tests/free-roam.test.mjs`, `tests/phillip-exit.test.mjs`, `tests/traffic-clock.test.mjs`, `src/things/physics-and-ragdoll/cars.test.mjs`, `tests/traffic.test.mjs`, `src/things/damage-model/parts.test.mjs`, `population.test.mjs` beside it, and `src/things/surface-weather-layer/winter.test.mjs`.

### Saved data

One world-scope row, version 1, holds a map from vehicle id to revision, dents, attachment, mirror angles, worst CP per part, last incident with its batch state, and the marker of the one-time move. Lengths are stored in whole millimetres and angles in milliradians. A dent is an array of 12 numbers in the order given under Dent record: a full record then takes about 850 characters, against 2,640 with named fields. The limit is 1,200, so 1,024 records stay under 1.23 MB. A new save holds 0.45 MB today and the browser accepted another 3.6 MB. The damage model saves CP. `Cars.store` asks for a checkpoint only for the player's car or a car new to physics, so this item asks for its own: one when a fold ends and at most one every 2 s (chosen). Each rewrites the whole row, which took 4.2 ms for 1,024 records, so it never runs inside an impact. Nothing is written for intact vehicles.

### Hooks for later items

- `job-tow-truck-driver`, `quest-car-trouble`, `wrecks-and-debris-cleanup`: `read`, `drive` and the crushed collision shape.
- `job-auto-mechanic`, `vehicle-repair-shops`, `vehicle-modification-shops`: `quote` and per-part straightening through damage-model jobs.
- `crime-vandalism`, `break-glass-and-barge-doors`: `blow`, `fold` and the source id in every event. They supply the kick and the punch.
- `job-used-car-flipping`, `vehicle-condition-and-wear`, `salvaging-materials`: `read`, with depth, CP, mass and attachment per part.
- `collision-handling`, `driver-reactions-after-crashes`, `resident-crash-rates-and-causes`: the `crushed` event with incident and both vehicles, `deltaV` for severity, and `drive` to choose between leaving and a tow.
- `crash-occupant-injuries`: `deltaV`, cabin depth from `crushAt`, and the windshield state.
- `vehicle-impacts-with-street-objects`: the same impulse on both sides. `vehicles-in-water`: which openings are empty or ajar.
- `tyres-wheels-and-mechanical-damage`: u at each wheel, front depth and `drive`.

### Test tool

`walk.damageLab` is new and wraps `walk.bodyLab`, which exists on localhost with `?qa`, at origin F: 588.2 m east, 172.3 m south, feet at −2.1355 m, yaw 0. Gravity and tyre contact are on. The present lab has one `player` car with tyres, and its `free` cars have neither gravity nor tyres. Milestone 1 adds a second moving car with tyres, test bodies with the car surface, and these rules:

- The set speed is held and the body kept level until contact. A coasting car loses 1.23 + 0.0015 × speed² m/s each second and tilts: it touched the wall with two corners instead of four and b fell to 0.946 v.
- The pitch at F rises 0.26 m in 20 m and 0.64 m in 40 m to the north, and physics refuses a wall that cuts into it. Fixed bodies stand on the highest ground under them.
- Lab vehicle ids are separate, and the damage save is restored on `clear()`, because the lab shares the real damage model.
- Lab cars never save, so a `target` crash runs in the live world with a temporary `driver/` car.

Commands:

- `crash({family, speed, into, other, overlap, face, seed, mass, target, gap, open})` places the car so that contact begins 0.25 s after start, 10 m at 40 m/s. `into` is `wall` (8 × 3 × 1 m, fixed), `pole` (0.30 m wide, fixed) or `car`. Speeds are in m/s and `overlap` is the share of the struck face from 0 to 1. `mass` replaces the family mass. `target` is the id of a parked, traffic or framework vehicle, hit where it stands. A negative speed reverses, `gap` is the distance of the pole's near edge from the car's centreline, and `open` is the angle of the door on that side.
- `populate(count, open, loose, seed)` makes damaged cars around the player and `records(count, seed)` makes saved records.
- `view('player' | 'wide' | 'driver' | 'detail')`. Player stands 5.0 m from the contact point at right angles to the travel, eyes at 1.65 m, field of view 72°. Wide stands 14 m away and 5 m up. Detail is 1.5 m from the struck corner. The walker is hidden, since the camera can sit inside their head.
- `drive(input, seconds)`, `until(event)`, `repair(part, cp)`, `reload()`, `full(true | false)` and `clear()`.
- `clearObstacle()` removes the wall, pole or other car and sets the damaged car at rest. `move(start)` carries the car and its damage to another place, since `bodyLab.reset` clears all cars, and empties `phys.vehicles`. `hold(vehicle)` keeps a traffic car stopped through a `Traffic.guidance` entry.
- `trace()` lists time, speed, drawn depth, hinge angles, CP, attachment and events per step.

## Coverage

Vehicles in Waterloo and Kitchener, with counts from the framework spec:

- 6,663 parked vehicles: 1,681 sedans, 1,673 utilities, 1,701 hatchbacks and 1,608 sport bodies. 6,553 have a key of their own. The 110 without one stand on parking decks. Without a `parking` record they are fixed walls today, with no body, damage or entry. Milestone 6 gives them that record, with an id from the framework or their quantised position.
- All traffic cars, which use the same four bodies with draw weights 3, 3, 2 and 1 of 9, the player's cars, and the 1,595 household vehicles in `population.json` when they exist as bodies.
- Buses, shift coach, catering van and later framework rows. Buses are drawn shapes and barriers today, so milestone 6 needs the framework's bus body or adds one of 13,000 kg. A flat-fronted bus has a front zone of 0.60 m and a cap of 0.45 m, chosen to keep the driver's place clear.

Each vehicle row supplies zones, reference distances and part ranges, or fails the asset check by name.

## Art direction

The approved reference is the present `sedan.glb`. Intact cars must look as they do now. No badge or maker's name appears.

**Models, for each of the four bodies**

- Near body: at most 18,000 triangles, against 14,080 to 14,552 today. Outer panels in the front and rear 0.6 m and on the doors have no edge longer than 0.12 m, so dents bend smoothly.
- Loose panel set: at most 6,000 triangles for hood, trunk lid, doors, bumpers, fenders and mirrors with inner faces, hinges and a folded edge 8 mm thick.
- Under-structure: at most 5,000 triangles for the engine bay, radiator support, bumper beam, trunk well and door openings. Drawn only where a panel is open or missing.
- Middle body for distance: at most 4,000 triangles with the same part ranges.

**Materials**

- Dents keep the car's paint. Stretched edges show grey primer and, in the deepest 10% of the fold, bare metal. Scrapes follow the slip direction.
- Torn plastic covers show dark grey. Broken lamps show a dark housing.
- A crazed windshield is white along the cracks. Clear areas keep the present opacity of 0.245.

**Textures.** One 1024 × 1024 crack atlas with 8 patterns and one 512 × 512 scrape mask, KTX2 with Basis compression, at 1 byte per pixel with mip levels: 1,398,101 + 349,525 bytes, or 1.67 MiB. The damage texture has 2,416 rows, one per present draw slot, of 48 texels at 16 bytes, or 1,855,488 bytes.

**Worst visible case.** 64 loose or hanging panels, the debris item's awake limit, need 64 × 6,000 = 384,000 triangles. 24 opened under-structures need 120,000 and 160 damaged cars beyond the near range need 640,000. At most 28 draw calls are added: 4 bodies × 3 for near extra parts, 4 × 2 for middle bodies and 4 × 2 for shadows. The finer near bodies add at most 78 × 3,920 = 305,760 triangles.

**Distance.** At 960 × 600 and a 72° field of view one metre at 206 m covers 413/206 = 2.0 pixels, so a damaged car never uses the intact shell. It uses the middle body only where a picture differs from the near body by at most 1 of 255 per channel, the framework's rule, and otherwise keeps the near body. Beyond 160 visible, the farthest use a deformed shell with faces divided every 0.25 m.

Before modelling, the artist prepares one sedan sheet with five states (intact, 30, 56 and 100 km/h, 30 km/h side hit) from the front quarter and the driver's seat, by day and night.

## Milestones

```json
[
  {"title":"Crush the sedan where it is hit","goal":"Deliver the test tool and the physics additions, split the sedan into real parts, move old condition values, and turn every solved impact into a saved dent, a crushed collision shape and a short fold."},
  {"title":"Hang and lose panels","goal":"Give bumper covers, hood, trunk lid, doors and fenders their latch, hinge and release rules, including airflow, dragging and an open door that meets an obstacle."},
  {"title":"Break glass, lamps and mirrors","goal":"Craze windshields in place, empty tempered windows, darken broken lamps, and fold, crack or tear off mirrors by closing speed."},
  {"title":"Drive damaged cars and repair them","goal":"Apply crushed structure to engine, brakes and wheel grip, disable wrecks, and straighten or replace single parts through damage model jobs."},
  {"title":"Show damage on every car at every distance","goal":"Extend parts and dents to utility, hatch and sport bodies, to parked and traffic cars, and to the middle and far drawings within the budget."},
  {"title":"Cover all vehicles in Waterloo and Kitchener","goal":"Bind buses, vans and remaining framework rows, give buses and the 110 deck cars physics bodies, audit every parked key in both cities, and prove long-term saving and performance."}
]
```

## Acceptance checks

Unless a check says otherwise it runs in the test tool at F (588.2 m east, 172.3 m south), clear weather, 12:00 on 16 June 2026, 960 × 600, seed 317, sedan of 1,480 kg, 60 frames per second. Lengths allow ±5 mm, angles ±0.03 rad. CP is exact for direct doses and within 3 for shared, glass and structure doses. The capture harness sets `when` to `2026-06-16T12:00:00-04:00` and `seed` to 317. `bodyLab.reset` defaults to seed 138, clear sky and noon, so the tool passes 317 and sets night or weather with `walk.waterloo.set({sky, minute})` afterwards. The setups were tried in the current game on 24 December 2026. The feature does not exist yet, so none of these checks has been run.

1. **Milestone 1, player view, fender-bender.** `crash({family:0, speed:8.333, into:'car', other:{family:0, speed:0}, overlap:1})`, `view('player')`. Wait for `crushed` on both cars. b is 4.167 m/s and D is 0.0441 × 1.667 = 0.0735 m, on the front of one car and the rear of the other. The fold ends 5 steps after contact. At the end of the fold both bumper covers have 59 CP and are fitted. The hood is not dented. The speeds after the hit are 8.333 × 0.43 = 3.58 and 8.333 × 0.57 = 4.75 m/s, within 0.1, read from the event's `outgoing` vectors.
2. **Milestone 1, wide view, wall at 100 km/h.** `crash({family:0, speed:27.778, into:'wall', overlap:1})`, `view('wide')`. D is 0.881 m, so the collision shape is 4.736 − 0.881 = 3.855 m long. The drawn car, 4.906 m when intact, is 3.94 m long. The fold takes 8 steps. Windshield base, cabin and door gaps have moved by less than 5 mm. Pictures at contact, 4 steps, 8 steps and 1 s show the nose at the wall during the fold, a gap of at most 0.20 m at its end, and no panel turned inside out.
3. **Milestone 1, depth table.** Run the wall at 2.5, 8.333, 15.639, 22.48 and 40 m/s. D is 0, 0.252, 0.569, 0.866 and 0.881 m, and always the formula's value for the event's own b within 1 mm. Run the pole at 8.333 m/s: D is 0.0441 × 7.226 / 0.6325 = 0.504 m at the centre, and both front corners have moved by less than 5 mm.
4. **Milestone 1, unequal masses.** Place a 4,300 kg test body with a flat front and the car surface against the hatchback set to 1,165 kg, closing speed 13.889 m/s, full width. b is 10.93 m/s for the hatchback and 2.96 m/s for the other body. The hatchback formula gives 0.372 m and the heavy body 0.020 m.
5. **Milestone 1, edge case, merge and limit.** Hit the wall twice at 8.333 m/s in the same place, with speed measured before each contact. The depth after the second is sqrt(0.252² + 0.252²) = 0.356 m with one dent record. Then use `blow` at 13 points more than 0.25 m apart with 10 DP each. There are never more than 12 records, and no point gets shallower.
6. **Milestone 1, saving.** At pose C (254.025 m east, 7.381 m up, 244.020 m north of the origin, yaw 2.0573, pitch 0.18) hit the front of the parked dark sedan `252.57/-243.25/0` with a `target` crash at 7.0 m/s. The test car starts 2 m away in the lot aisle. The sedan's nose faces the lot, and 3.54 m of sidewalk lie between its rear and the plaza wall. It slides back about 0.85 m. Remove the test car. Pose C shows only the side of the car, so use a fixed camera 6 m ahead of its parked centre and 1.5 m further east, eyes at 1.65 m, field of view 55°. Take a picture, `reload()`, wait for the car to load and take it again. Dent numbers are equal, the car stands within 1 mm and both pictures show the same dents. A pixel limit fails here, since today's undented car also moves 0.6 mm on reload. Enter the car, drive 20 m, steering right past the lamp post 10.8 m ahead, park and leave: the dents are still equal. No fold or sound plays on loading.
7. **Milestone 1, old saves.** Load a prepared save with `bumper` at 60 CP and its last hit in front, `left` at 0 and `panel` at 50 without a point. The front cover has 60 CP, the front left window 0, the body shell 50 and all other parts 100. A second load changes nothing.
8. **Milestone 2, player view, wall at 56.3 km/h.** Speed 15.639 m/s, `view('player')`. The bumper cover has 23 CP and hangs from one mount with its low end on the road. The hood has 67 CP, starts at 2.82 rad/s, peaks at 0.30 rad and rests at 0.18 rad. Both fenders have 68 CP and are fitted. The list of loose bodies is empty.
9. **Milestone 2, wide view, head-on.** Two sedans at 27.778 m/s each, `view('wide')`. For each car the event DP is 198, hood 12, fenders 14 and cover 0 before the release doses, and all four parts then have 0 CP. Each is released once, with the velocity of its mounting point within 0.1 m/s. The car's mass falls by 18 + 4 + 4 + 6 = 32 kg to 1,448 kg.
10. **Milestone 2, open door.** The front left door is 1.14 rad open, so its tip is 0.907 + 1.10 × sin 1.14 = 1.907 m from the centreline. Reverse the sedan at 6.0 m/s past the pole with `gap` 1.30 m, so that only the door touches. The door is already at its stop and is torn off in the contact step. Repeat at 4.0 m/s: it folds forward, has at most 74 CP and stays on its hinge. Drive forward past the pole at 6.0 m/s: it is pushed shut, dented and stays on.
11. **Milestone 2, driver view, airflow and dragging.** Use `move` to put the car from check 8 on Columbia Street West (1,309.12 m west, 48.95 m north of the origin, yaw −1.1157), where 1,100 m of road are clear. In `view('driver')` the hood stays down at 18.0 m/s, lifts at 21.0 m/s and at 31.0 m/s leaves after 0.5 s without entering the cabin. In a second run hold 10 m/s: the bumper cover is lost 230 ± 10 m after dragging begins.
12. **Milestone 3, player view, glass by speed.** Wall at 8.333, 15.639 and 27.778 m/s. The windshield has 100, 58 and 15 CP and is in its frame each time, clear, with a 0.5 m web, and crazed all over. The front side windows have 100, 70 and 0 CP. Only at the highest speed are there two empty openings and granules near the doors.
13. **Milestone 3, wide view, side hit.** A sedan at 8.333 m/s hits the left side of a resting sedan at 90°, aimed at its mass centre so that it does not spin. The 1.814 m nose covers the front door. The patch is 1.814/4.736 = 0.383 of the length, so f is 0.4. b is 4.167 m/s and D = 0.0697 × 3.167 = 0.221 m. The door has 80 CP and is latched. The struck window gets 34 DP and is empty. The right windows have 100 CP.
14. **Milestone 3, night view, lamps.** At 22:00 (`minute: 1320`) with low beams on, repeat check 1. Both are drawn as driven cars, since parked ones have no beams. Both headlamps of the moving car and both rear lamps of the other go dark on the same commit, with their light on the road. Then repeat with a corner hit on the wall at 1.333 m/s and overlap 0.4: the struck lamp has 70 CP and is lit.
15. **Milestone 3, edge case, mirrors.** Pass the pole so that only the right mirror touches, at 0.7, 2.0, 4.0 and 8.0 m/s. The mirror is unchanged, folded, folded with cracked glass, and gone. Each contact takes less than 0.01 m/s from the car, read as impulse divided by mass. With `gap` 1.03 m the pole overlaps the 1.095 m mirror and clears the 0.967 m body. `fold` returns the second one to 0 rad with 100 CP.
16. **Milestone 4, driver view, the two crashes compared.** After each crash call `clearObstacle()`, then from rest hold forward for 1.0 s. After check 1 the speed equals that of an intact sedan within 1%. After the 56.3 km/h wall it is 0.733 of it within 0.02. After the 100 km/h wall it stays at 0 m/s, `drive` reports it disabled, and the player can leave but not enter again.
17. **Milestone 4, wide view, offset hit.** Wall, overlap 0.4 on the left, 15.0 m/s. b is about 14.0 m/s and D is at its cap of 0.881 m. The front structure has 36 CP, E is 0.740 and B is 0.844. The front left grip is 0.516 and the other three are 1. With vehicle-handling-physics, full braking from 15 m/s turns the car to one side, while an intact car stays within 0.1 m of its line. With the fallback the common grip factor is 3.516/4 = 0.879 and no turn is required.
18. **Milestone 4, edge case, repair.** After the 56.3 km/h wall, repair the hood from 67 to 83 CP: its drawn depth is 17/33 = 0.515 of the saved one, and the fenders do not change. Interrupt the next job with a blow: the damage model cancels it. Bring all parts to 100 and replace the bumper cover: no record remains, the drawn car is 4.906 m long again and check 16 gives the intact speed. Reload during a job: nothing is healed that was not committed.
19. **Milestone 5, player view, all bodies.** Run the wall at 27.778 m/s with families 1, 2 and 3. D is 0.860, 0.771 and 0.767 m. No body part cuts through a wheel by more than 10 mm, and rain, snow and night light appear on crushed panels as on intact ones. Snow set in the lab falls but did not lie on the car, so use the environment pins of `conditions('Snow')` in `tools/things/surface-weather-layer/check.mjs`. Pose A (255.994 m east, 7.439 m up, 245.413 m north, yaw −1.0804) shows the white utility `257.45/-246.19/1` after a `target` hit at 7.0 m/s on its rear, which has 10.4 m of free lot behind it.
20. **Milestone 5, wide view, distance.** On Columbia Street West at the start of check 11, since the pitch at F ends after 56 m. Place the 100 km/h sedan ahead on the road at 30, 42, 44, 68, 70, 120 and 200 m and take pictures with `full(true)` and `full(false)`. No channel differs by more than 1 of 255. Drive towards it from 210 m at 15 m/s: no frame shows an intact front.
21. **Milestone 5, edge case, traffic and streaming.** With seed 317, hit a traffic car at 8.333 m/s and `hold` it, since it soon drives on. Walk away until `Traffic.transfer` moves it to the `away` list, which goes by 256 m cells, and return. If its owner still has it, dents and attachment are equal although its physics handle is new, and nothing is replayed. Release it and let traffic retire it at the end of its lane: no record remains.
22. **Milestone 6, map coverage.** A script reads all 81 parking pages. It resolves all 6,663 vehicles, by body as under Coverage, each to one definition with complete part ranges. It reports 0 duplicates and 0 missing rows, and the 110 deck cars have a physics body. Crash five in Waterloo and five in Kitchener at 8.333 m/s in player view, and take one wide view in each city.
23. **Milestone 6, bus.** With the bus body of this milestone, a 13,000 kg bus at 13.889 m/s hits a resting sedan from behind, full width. b is 13.889 × 1480/14480 = 1.42 m/s for the bus, so its depth is 0. For the sedan b would be 12.47 m/s in a central hit. But the hit lies below the bus's mass centre: a 13,000 kg box centred at 1.75 m gave 12.16 m/s, so the depth is 0.0441 × 9.66 = 0.426 m within 0.02. The bus doors, seats and route continue to work.
24. **Milestone 6, performance on Ralph.** At pose A have 160 damaged cars in view, 24 with open panels, and 64 loose panels. Today that picture holds 135 parked cars within 206 m, so `populate` adds the rest. After 10 s of warm-up record 60 s. The added cost has a 95th percentile of at most 1.0 ms per frame, at most 28 added draw calls, and at most 1,450,000 added triangles. The first impact on a car takes at most 0.5 ms, without the save, which stays under 5 ms. With no damaged car in view it is at most 0.1 ms, read as an average over 20 batches of 30 updates, because the browser timer steps by 0.1 ms. These limits are chosen.
25. **Milestone 6, long-term saving.** Create 1,100 damaged vehicles by script, save, reload. All 1,100 exist, the row is at most 1.32 MB, no CP or attachment changed, and only the farthest 76 have dents merged down to 4.

## Out of scope

- Condition points, doses and repair receipts: `damage-model`. Motion and cleanup of loose pieces: `breakage-and-debris` and `wrecks-and-debris-cleanup`.
- Punctures, bent wheels, steering pull, steam, smoke, leaks and engine wear: `tyres-wheels-and-mechanical-damage`.
- Rust, dirt and wear: `vehicle-condition-and-wear`. Prices and workshops: `vehicle-repair-shops` and `job-auto-mechanic`.
- Injuries: `crash-occupant-injuries` and `struck-by-vehicle`. What drivers, owners, police and insurers do after a crash.
- Damage to poles, trees, hydrants and buildings: `vehicle-impacts-with-street-objects`.
- Fire and explosions. Crash sounds, which the audio items play from this item's events.
