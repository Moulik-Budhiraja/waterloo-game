# Riding a motorcycle

## Summary

This item lets the player ride any motorcycle, scooter or moped freely over the whole map. The machine turns by leaning, drives through its rear tyre, brakes with both wheels or the rear alone, and can stand on either wheel. Gravel, salt, wet paint, snow and ice take grip away under each wheel, and a hard hit throws the rider off as a ragdoll while the machine slides on alone. It replaces the rail ride of the plaza motorcycle in `src/cycles.ts` and keeps that motorcycle's purchase, key, helmet, pump, passenger and saves. GTA V is the benchmark for feel. Seven kinds of machine share one model and differ only in a table of numbers.

## References

All pages were read on 24 December 2026. No footage was played or timed, because the writing computer cannot play video. Every timing below is therefore chosen, and those to compare are under "Values to confirm from footage".

**GTA V behaviour**

- [Bati 801](https://gtacars.net/gta5/bati), [Daemon](https://gtacars.net/gta5/daemon), [Sanchez](https://gtacars.net/gta5/sanchez) and [Faggio](https://gtacars.net/gta5/faggio2), undated handling data. Take: the ranking of the classes. Top speeds are 217, 172, 192 and 166 km/h. The greatest bank angles are 38, 35, 40 and 30°. Do not copy the values.
- [Handling.meta](https://gtamods.com/wiki/Handling.meta), a wiki page. Take: the bank angle is measured from vertical, and leaning forward or back moves the centre of mass.
- [GTA V PC keyboard controls](https://www.gtaboom.com/gta-5-pc-keyboard-controls-guide/). Take: W, S, A and D ride, Space is the handbrake, C looks behind.
- [How to do a wheelie](https://twinfinite.net/guides/gta-v-wheelie/) and [wheelies and stoppies](https://www.gta-xtreme.com/en/gta-5-stoppie-wheelie). Take: lean back with throttle lifts the front, lean forward with the brake lifts the rear, and steering is weaker on one wheel.

**Real motorcycles**

- [Braking capabilities of motorcyclists](https://smarter-usa.org/wp-content/uploads/2023/12/2021-Braking-Capabilities-of-Motorcyclists-An-Update-Literature-Review.pdf), 2021. Riders reach about 0.67 to 0.89 g with the front brake and 0.29 to 0.46 g with the rear alone. Take: the front brake does most of the work.
- [Optimal braking](http://www.dynamotion.it/dinamoto/8_on-line_papers/frenata/frenata_eng.html), undated. At a grip of 0.8 the best split is about 90% front and 10% rear.
- [Kawasaki Z650](https://motostatz.com/kawasaki-z650-acceleration-top-speed-review/): 187 kg, 65.7 Nm, 212 km/h, 0–100 km/h in 4.81 s, gear ratios 2.438 to 0.852. [Honda CB500F](https://motostatz.com/honda-cb500f-acceleration-top-speed/): 191 kg, 43 Nm, 184 km/h, 0–100 km/h in 4.85 s. Basis of the `standard` row.
- [Lane splitting in Ontario](https://jgoldberglaw.ca/blog/is-lane-splitting-legal-in-ontario/), a law firm page seen as a search summary. Riders are charged for it. Legal results belong to `rules-of-the-road`.

**Project specs used:** [vehicle handling](vehicle-handling-physics.md), [bicycle riding](bicycle-riding.md), [character animation](character-animation.md), [ground behaviour](ground-material-behaviour.md), [ice](ice-and-black-ice.md), [driving controls](driving-controls-and-camera.md) and [player ragdoll](player-ragdoll-and-get-up.md). `motorcycles-and-scooters` has only a wishlist entry.

## Player experience

I swing a leg over the plaza motorcycle, tap the stand away and roll onto the road. The engine climbs through its gears. I press D: the bars twitch left, the machine drops onto its right side and carves round the corner. Cars are stopped at the light, so I roll between the lanes with a hand's width at each bar end. I shift my weight back and the front wheel floats up, then comes down with a chirp. Gravel at the lot entrance makes me run wide, so I ease off. Then a car pulls out. I hit its fender, fly over the hood, and my motorcycle spins away on its side. I get up, pick it up and ride off.

**Good.** The machine answers in the same frame, but its weight takes a moment to follow. Lean, turn and bars always agree. A scooter and a sport bike feel different. Every fall has a visible reason.

**Bad.** A car's turn with a tilted model. A wheel that jumps to a fixed wheelie angle. A fall without warning at walking pace. A rider who stops dead with the machine. Passing through a mirror or a car door.

## Behaviour and numbers

### Controls

|Input|Riding|In the air|Touch|Gamepad|
|---|---|---|---|---|
|W|throttle|no effect|throttle box|RT|
|S|front and rear brakes together, no wheel lock on a steady surface|no effect|brake box|LT|
|Space|rear brake alone, locks the wheel|no effect|auxiliary box|A|
|A, D|lean left or right|roll to that side, at most 1.0 rad/s|stick sideways|left stick sideways|
|X|weight back|nose up|stick pulled down past 0.6|left stick back|
|Shift|weight forward|nose down|stick pushed up past 0.6|left stick forward|
|E|get on, get off, or jump off|jump off|context button|Y|
|C, V, mouse|look behind, next camera, look|same|as `driving-controls-and-camera`|same|

- The front brake alone is Shift with S. Weight forward releases the rear brake, because the rear wheel is about to leave the ground.
- GTA V leans back with Ctrl, but a browser closes the tab on Ctrl + W. X is chosen because it is reachable while W stays down.
- Q stays with the radio wheel, which owns Q for vehicles. Left click does nothing.
- W and S together, below 1 m/s, make a burnout: the front wheel holds and the rear spins. Above 1 m/s, S wins.
- S held for 0.30 s after a full stop walks the machine backwards at 0.8 m/s with both feet, on slopes up to 8% (chosen). W ends it at once.
- If the player remaps keys through `control-and-comfort-options`, use the named actions "Weight back" and "Weight forward".
- **What exists today.** `src/input.ts` has W, S, A, D, Shift, Space and E, one touch stick, and touch buttons for jump, act and primary. Milestone 2 adds X. C, V, the touch boxes and the gamepad column do not exist and belong to `driving-controls-and-camera`. Until it is built, touch uses the stick for throttle, brake and lean and the jump button for Space, and there is no gamepad.
- **E, R and F.** Today R (`act` in `src/cycles.ts`) buys, takes the helmet, mounts at once, stops the machine and recovers it, and F (`extra`) lends, bargains and works the pump. E mounts and dismounts through a provider given to `controls.arbitration`: slot `interact`, owner `transport`, intent `enter` on foot and `exit` when seated. From Milestone 10 this serves the plaza motorcycle too. R and F then keep every other step, but R no longer mounts, stops or recovers a ridden machine.

**One press.** All values are chosen.

|Action|Press|Hold|Release|Cancelled by|
|---|---|---|---|---|
|W|throttle rises from 0 to 1 in 0.18 s|stays 1|falls to 0 in 0.08 s|S, a crash, E, focus lost|
|S|pressure rises in 0.15 s|stays 1|falls in 0.08 s|a crash, focus lost|
|Space|the rear locks in the same step|locked, tail moves|rolls again in the same step|a crash, focus lost|
|A, D|lean request moves 4 per second|stays 1|returns at 6 per second|the opposite key, a crash|
|X, Shift|weight moves in 0.25 s|stays|returns in 0.25 s|the other one, a crash|
|E, riding at 2.0 m/s or less|gets off|–|–|not cancelled|
|E, riding faster|nothing for 0.20 s, then brakes as S does|brakes, and gets off at 2.0 m/s|within 0.20 s: jumps off|–|

Nothing is buffered. A key held since before the player was seated does nothing until it is pressed again. When focus is lost, every request becomes 0 and the machine coasts upright, where today it stops dead.

### Machine rows

Each row is one entry in `rows.ts`. `motorcycles-and-scooters` may add rows through `register`. Sizes and masses of `standard`, `cruiser` and `scooter` agree with the templates in `vehicle-catalogue`. The wheelbase and wheel radius of `standard` were measured in `public/cycles.glb`. Other values are chosen from typical machines of that class and tuned in the bench.

|Row|kg|L (m)|b|h|R|Torque Nm, redline|Total ratios|Shift s|Top km/h|
|---|---|---|---|---|---|---|---|---|---|
|`standard`|195|1.49|0.72|0.62|0.326|60, 9,000|15.7 11 8.57 7.14 6.2 5.47|0.12|200|
|`sport`|190|1.41|0.72|0.63|0.315|98, 13,000|14.6 11.5 9.4 8 6.95 6.1|0.08|230|
|`cruiser`|305|1.65|0.75|0.55|0.33|120, 5,800|11 7.7 5.7 4.6 3.75|0.18|175|
|`adventure`|230|1.55|0.75|0.68|0.335|95, 8,500|14.5 10.5 8.2 6.7 5.8 5.1|0.12|200|
|`dirt`|120|1.47|0.68|0.78|0.34|42, 9,500|22 16.5 13 10.6 8.9|0.12|130|
|`scooter`|115|1.33|0.58|0.58|0.24|7 kW, at most 850 N|belt, no gears|–|90|
|`moped`|85|1.20|0.52|0.58|0.21|3 kW, at most 480 N|belt, no gears|–|50|

|Row|Drag area m²|Tyre|Loose|Greatest lean|ω|Back|Forward|
|---|---|---|---|---|---|---|---|
|`standard`|0.50|1.15|0.85|40°|5.0|0.50|0.35|
|`sport`|0.36|1.30|0.75|45°|5.5|0.50|0.35|
|`cruiser`|0.62|1.02|0.80|34°|4.0|0.50|0.30|
|`adventure`|0.58|1.08|1.05|40°|4.8|0.50|0.35|
|`dirt`|0.55|0.95|1.30|40°|6.0|0.45|0.35|
|`scooter`|0.55|1.00|0.70|35°|5.5|0.25|0.35|
|`moped`|0.55|0.95|0.70|32°|5.5|0.20|0.35|

L is the wheelbase, b the distance of the centre of mass ahead of the rear axle, h its height and R the wheel radius. b and h include a rider. Rider and gear weigh 82 kg (chosen), a passenger 81 kg. M is the total. ω is the speed of the lean response. Back and Forward are the shares of the balance arm that a weight shift removes. They are chosen larger than a real rider can manage, as in GTA V.

The peg tips of the installed model stand 0.293 m out and 0.219 m up, so they touch the road at about 39.5° of lean with a 0.065 m tyre crown. That is why `standard` stops at 40°. Peg sparks start at 39°.

### Model step

The pure model is in `model.ts` and runs in each 1/120 s solver step from `ctx.physics.bodies.beforeStep(fn)`. Take g = 9.81 m/s².

**Body.** A ridden or standing machine is a `driven` body moved with `bodies.drive(handle, from, to, time)`. `from` must lie within 0.00001 of the present pose. A driven body has infinite mass: it pushes others and feels nothing. So the item sweeps the next step itself, stops the machine at the contact and applies the result under "Impacts" once. While driven, its `group` is `motorcycle` and its `accepts` is `['world']`. Otherwise the solver would push a car or person a second time, and `falls.ts` would knock down a resident, or the seated player, whom a `car` or `solid` body meets at 3.2 m/s or more. Cars then pass through it, so each step also calls `bodies.overlap` with the machine's shape to find a car that has reached it. Writes made inside `beforeStep` or an event are queued and answer `{ok: true}` before they are checked, so confirm them with `read` in the next step. `bodyLab.reset` puts a new service in `physics.bodies`. When the object changes, subscribe and register again.

**Ground.** Read kind, wetness, snow, ice, loose share n and salt under each wheel. `μ = kindGrip · lerp(tyre, tyre·loose, n)`, with the kind's dry and wet grip from `ground-material-behaviour`. The value μk follows μ with a time constant of 0.25 s. It is the grip the rider expects, so a sudden change is felt before it is corrected.

**Drive.**

- Torque share by fraction of redline, joined by straight lines: 0:.55, .2:.72, .4:.90, .6:1, .85:.95, 1:.80, and nothing above.
- Engine speed is the larger of the wheel's and `lerp(0.15, 0.45, throttle)·redline`. Force = throttle × torque × ratio × 0.93 / R.
- Shift up above `lerp(0.45, 0.97, throttle)·redline`. Shift down below `0.38·redline·lerp(0.6, 1.1, throttle)` if the lower gear would then turn below 0.85 of the upshift speed. There is no force for the shift time after an upshift, and none above the row's top speed. With the front wheel up, shift up only at 0.97·redline.
- Belt rows give `min(greatest force, 0.85·power / v)`.
- With no throttle the engine slows the machine by `0.5·min(1, v/8)` m/s², or 0.3 for belt rows.
- The rear tyre passes at most `0.95·μ·g·((L−b)/L) / (1 − 0.95·μ·h/L)`. More request spins the wheel, which makes sound, dust and a mark.
- Without X the rider also holds the throttle at 98% of the value that lifts the front, `g·b/h`. The front wheel never comes up by accident on level ground.
- Resistance is `0.6·dragArea·v²/M` plus rolling resistance, 0.015·g on asphalt, plus the kind's added drag, plus slope. Shift without brakes tucks the rider in and takes 20% off the drag area.

**Lean and turn.** φ is the lean, s the lean request and J = 1.2. J is a chosen turning bonus of 20% over what the lean explains, because a real 50 km/h turn would not fit a Waterloo intersection.

1. The greatest lean now is `φmax = min(row lean, atan(0.85·μk/J))`. Multiply by `1 − 0.4·brake`, by 0.5 while the rear is locked, by 0.4 in a wheelie and by 0.3 in a stoppie.
2. The wanted sideways acceleration is `a* = s·min(0.95·v²·tan 32°/L, J·g·tan φmax)`. The first term is the bar lock at low speed.
3. The wanted lean is `φ* = atan(a*/(J·g))`. With `w = ω/(1 + (v/55)²)` the wanted lean acceleration is `w²·(φ* − φ) − 1.8·w·φ′`, within ±9 rad/s².
4. To get it the tyres must push `need = J·g·tan φ − 0.9·J·wanted/cos φ`. Its sign is at first opposite to the turn, which is countersteer. Limit that opposite part to `min(1.5, 0.25·v)` m/s².
5. The tyres can give `fr = √((μg)² − a²)`, where a is the drive or brake in use, and no more than the bar lock allows. The heading turns at the given push divided by v.
6. Let q be `fr / (J·g·tan |φ|)`. If fr is short of the need, mix the wanted lean acceleration with a real fall, `(g·sin φ − push·cos φ/J)/0.9`, by `clamp((0.75 − q)/0.35, 0, 1)`. So a mild loss of grip runs wide, and a large one drops the machine.
7. Past 58° of lean the rider crashes, reason `slide`. Below 2 m/s the lean returns to 0 with a time constant of 0.25 s, so nobody falls over at walking pace.

At the extremes: at v = 0 the turn rate is defined as 0. At 15 km/h `standard` turns in a 2.5 m radius, at 30 in 7.2 m, at 50 in 20 m and at 80 in 52 m. On ice φmax is 5.6°.

**Brakes.**

- S asks for `min(0.90·√((μg)² − sideways²), 0.95·g·(L−b)/h)`. The second term is the point where the rear wheel would lift. The model does not split the force. For wear, light and sound, report 80% front and 20% rear.
- Space gives sliding friction on the rear wheel only, `0.8·μ·g·(L−b)/(L + 0.8·μ·h)`.
- With Space down, the tail swings to `35°·s` with a time constant of 0.35 s. On release it returns with 0.20 s and the path takes half of the tail angle. Above 10 m/s, a release past 28° throws the rider over the high side, reason `highside`. With full steering the tail passes 28° after 0.57 s, so short slides are safe and long ones must be held to a stop.

**Wheelie.** θ is the angle about the rear contact, `k² = b² + h² + 0.2`, and B = `1 − Back·weight`.

- The front lifts when drive × h exceeds `g·b·B`. For `standard` that takes 5.7 m/s² with X and 11.4 without.
- For the first 0.50 s of X, below 10°, multiply the drive of a geared row by 1.35. This stands for slipping the clutch, which is how real riders lift the wheel.
- In the air, `θ″ = (a·hθ − g·bθ)/k²`, with `hθ = h·cos θ + b·sin θ` and `bθ = B·b·cos θ − h·sin θ`.
- The balance point is `atan(B·b/h)`. While X and W are held the rider trims the throttle so that θ settles at 0.68 of it, with stiffness 16 s⁻² and damping 7 s⁻¹. He never uses more than the engine and tyre can give, so a machine too slow or too weak lets the wheel drop.
- Releasing X or W brings it down, with stiffness 20 s⁻² and damping 2 s⁻¹ towards 0 as far as gravity allows. Space brings it down fast. S brings it down and then brakes.
- If θ passes 75°, which needs a ramp or steep slope, the rider falls off the back, reason `loop`.

**Stoppie.** The same equation runs about the front contact with c = L − b and F = `1 − Forward·weight`. The rear lifts when braking exceeds `g·c·F/h`, 7.9 m/s² for `standard`, which dry asphalt allows and gravel does not. While Shift and S are held the rider trims the front brake so that the angle settles at 0.5 of `atan(F·c/h)`. Below 0.6 m/s, or on release, the rear drops. `cruiser` cannot do a stoppie, because it would need 11.2 m/s² and its tyres give 9.0. Past 70°, after a curb or drop, the rider goes over the front, reason `over`.

### Bench results

These come from a Node prototype of the step above on level, dry asphalt. They are not from the game. Milestone 1 rebuilds it, because it is not in the repository. Distances include the time for brake pressure to build. Runs that begin moving start in third gear, or first gear for a wheelie.

|Row|0–50|0–100|After 5 s|Top|S from 50|S from 100|Space from 50|
|---|---|---|---|---|---|---|---|
|`standard`|1.65 s|4.15 s|112 km/h, 91 m|185, tucked 198|9.7 m|36 m|23.7 m|
|`sport`|1.37 s|2.69 s|162 km/h, 123 m|230|9.7 m|36 m|23.6 m|
|`cruiser`|1.95 s|4.85 s|102 km/h, 80 m|175|10.8 m|40 m|23.4 m|
|`adventure`|1.59 s|3.60 s|126 km/h, 98 m|200|10.2 m|38 m|24.9 m|
|`dirt`|1.78 s|4.49 s|107 km/h, 85 m|130|11.3 m|41 m|26.8 m|
|`scooter`|4.53 s|–|53 km/h, 43 m|90|11.0 m|–|24.8 m|
|`moped`|9.53 s|–|37 km/h, 29 m|50|11.5 m|–|25.8 m|

|Row|Lean at 50 km/h|Time to 90%|Turned after 3 s of D|Wheelie: lift, 15°, held at|Down after X|Stoppie from 50|
|---|---|---|---|---|---|---|
|`standard`|39°|0.85 s|113°|0.25 s, 0.78 s, 20.5°|0.73 s|19.5°, 16.2 m|
|`sport`|43°|0.78 s|130°|0.19 s, 0.72 s, 20°|0.74 s|18°, 19.6 m|
|`cruiser`|34°|1.02 s|89°|0.43 s, 0.97 s, 23°|0.74 s|none, 10.8 m|
|`adventure`|37°|0.87 s|106°|0.24 s, 0.82 s, 20°|0.74 s|19°, 17.0 m|
|`dirt`|34°|0.73 s|98°|0.22 s, 0.92 s, 17.5°|0.75 s|17°, 19.8 m|
|`scooter`|35°|0.78 s|98°|none|–|20°, 13.5 m|
|`moped`|32°|0.78 s|88°|none|–|19°, 16.2 m|

Wheelies are timed from 30 km/h in first gear. A stoppie stops later than plain S because the brake must be eased to hold the balance.

### Low grip

|Ground|Grip of the kind|`standard` S from 50|Full-lean turn at 40 km/h, ground changes at 1.0 s|
|---|---|---|---|
|dry asphalt|1.00|9.7 m|turned 145° at 3 s|
|wet asphalt|0.75|12.4 m|not run|
|salt on dry asphalt|0.65|14.0 m|runs wide, 109°|
|gravel|0.65, loose 1|16.1 m|runs wide, 97°|
|ice|0.12|51.2 m|crash `slide` at 1.32 s|

- **Reading the ground today.** `ctx.get('surface-weather-layer').sample(...)` gives `wetness`, `snowDepthM`, `ice`, `family` and a class code, or null. `ctx.get('ground-surfaces')` gives height and contact. No code gives a grip, a loose share or salt. Until `ground-material-behaviour` is built, map the family to the fallback table under "Used". A null reading counts as dry asphalt.
- **Gravel, dry.** Holding the turn or easing off is safe on every row but `scooter`, which falls at 2.05 s. Opening the throttle at full lean on gravel drops `standard` 0.7 s later, `sport` 0.4 s later and `dirt` 0.95 s later. `adventure` stays up. The bars tremble by up to 2° above 30 km/h.
- **Salt.** Multiply grip by `1 − 0.35·salt` where the road is drier than 0.5 wetness. Salt that has dissolved has no effect of its own. The value 0.65 is chosen to equal gravel, because dry grains roll in the same way, but salt adds no drag.
- **Where salt lies.** Ask the layer of `snow-clearing` first, which has no spec yet. Otherwise use places that `sample(hit)` of `ice-and-black-ice`, once built, reports as `treated`: salt is 1 for 24 h after treatment and 0.4 until 72 h. It lies in the middle 0.6 m of a lane and in the 0.8 m beside a curb, and is 0.2 in the wheel tracks between (chosen, since traffic sweeps its own tracks). If neither owner is built, salt is 0 outside the lab.
- **Snow and ice** come from the same ground read. `winter-driving-traction` may scale them for winter tyres. Nothing forbids riding in January.
- **Painted lines** when wet have 0.85 of the asphalt's grip (chosen), if `lane-and-road-markings` can answer whether a point is painted. Otherwise ignore them.

### Curbs, jumps and landings

- Compare the ground over the next 0.10 m. A rise s below 0.05 m is a bump. Up to 0.6·R the wheel climbs and speed is multiplied by `1 − s/(2R)` for each wheel. Above that it is a wall.
- A climbing wheel crashes, reason `curb`, if speed across the edge × s/R exceeds 6 m/s, or 9 for `adventure` and `dirt` (chosen). For a 0.14 m curb that is 50 km/h for `standard` and 79 km/h for `dirt`.
- If the front wheel is already higher than the edge in a wheelie, only the rear wheel is tested.
- A curb met at less than 20° pushes the wheel along it, takes 10% of the speed and starts a weave.
- When both wheels leave the ground the machine flies freely. X and Shift turn the nose by up to 2.0 rad/s², at most 2.5 rad/s. Half of any spin remains after release for 0.3 s (chosen).
- Landing speed is measured along the ground's normal. Up to 5 m/s costs nothing. From 5 to 9 m/s speed drops by 20% and a weave starts. Above 9 m/s the rider crashes, reason `landing`. `dirt` uses 6 and 11 m/s. A wheel line more than 40° from the ground, or a lean above 35°, also crashes.

**Weave.** The lean swings with 6° amplitude at 2.5 Hz and dies with a time constant of 0.40 s (chosen). It adds to the real lean, so a weave at full lean on a poor surface can become a fall.

### Impacts and the throw

Let vn be the closing speed along the contact normal and m the other mass. The machine and rider change by `1.1·vn·m/(M + m)`, and the other body by `1.1·vn·M/(M + m)` in the opposite direction.

|Other body|Rider's change|Thrown at|Other body's result|
|---|---|---|---|
|wall, post, tree|1.1·vn|4.55 m/s, 16.4 km/h|none|
|car, 1,500 kg|0.93·vn|5.4 m/s, 19.4 km/h|changes by 0.17·vn, damage by impulse|
|person, 75 kg|0.23·vn|21 m/s, 77 km/h|65·vn N·s, knocked down from 3.7 m/s|

The numbers use `standard`, M = 277 kg. The rider is thrown, reason `impact`, when the change reaches 5.0 m/s. This is chosen above the bicycle's 3.0, because knees and tank hold the rider. Below it the machine stops or bounces, a foot goes down and a weave starts if it is still rolling.

- **Side contact.** With less than 20° between path and surface, take away `0.33·vn` of speed along the surface and start a weave. The machine slides along and does not stick.
- **Being hit.** A car that hits a standing or moving motorcycle uses the same formula with the car's speed. A push below 5.0 m/s shoves machine and rider, who puts a foot down.
- **People** receive their impulse once, through `bodies.knockDown(binding, impulse)`, with the impulse as a vector in N·s. Without its `force` argument it needs 3.2 m/s × 75 kg = 240 N·s, which 65·vn reaches at 3.7 m/s. The machine weaves.

**Order of the crash step.**

1. Freeze reason, pose, velocity, spin and the other body.
2. Clear the mounted flag and end rider support. Starting a fall calls `controls.reconcile()`, which reads the flag again and would seat the rider again.
3. `remove` the driven body and register a new `awake` body at the same pose with its own changed velocity and spin, group `motorcycle`, `accepts: ['world', 'solid', 'car']`. A registration that overlaps another body by more than 0.02 m is refused, so step back along the path to the first clear pose. A freed body can never be driven again, so righting the machine removes it and registers a driven one with a new handle. A person met by the sliding machine follows the People rule.
4. Give the rider's body to the fall owner. For `impact`, `curb` and `over` it keeps the saddle velocity from before the contact, plus `min(2.5, 0.15·v)` m/s upward (chosen, for the lift of the rising tail). For `slide` it keeps the saddle velocity only. For `highside` add 2.0 m/s upward and 1.5 m/s outward. For `landing` and `loop` add nothing.
5. Send one `crash` event.

At 50 km/h, from a body centre 1.0 m high, the rider would fly for 0.71 s and 9.9 m if nothing were in the way. The machine slides on its side with friction 0.5 (chosen), so 50 km/h ends after about 20 m, with sparks and a scrape. The solver takes the square root of the product of two materials' friction, so register a material with `bodies.material` whose pair with the ground gives 0.5. The engine dies after 2 s.

**Recovery.** The ragdoll and getting up belong to `player-ragdoll-and-get-up`. Until that is built, `falls.ts` already gets a supported body back on foot after about 3.2 s at the latest. The player gets full movement back as soon as he stands. No injury slows him. The fallen machine can be mounted when it is slower than 0.2 m/s: hold E and he lifts it in 1.2 s, then mounts. A helmet is reported with the crash. `damage-model` decides how much it helps. Dents and leaks go to the vehicle condition and damage owners as impulse in N·s.

### Getting on and off

`bike-and-scooter-mounting` leaves motorcycles to this item. E is offered within 1.2 m of the seat, from either side. All times are chosen.

- **On:** `begin` 0, hand on the bar 0.25 s, leg over 0.30 to 0.70 s, stand up 0.95 s, `seated` 1.05 s. S before 0.30 s cancels and the player steps back. If W is pressed freshly after `seated`, the machine moves in the next step.
- **Helmet:** if the player owns one, he puts it on before `begin`, in 0.80 s. If he moves first, the action is cancelled and the helmet stays off.
- **Off:** at 2.0 m/s or less, brake to rest, stand down 0.30 s, leg over 0.30 to 0.65 s, `planted` 0.75 s. He leaves on the left if there is room, then right, then behind. If all three are blocked, say "No room to get off" and keep riding possible.
- **Jumping off** above 2.0 m/s is a `slide` crash with reason `bail`.
- `pull-driver-out`, when built, can remove another rider at 0.30 m/s or less, and calls `eject`.
- `player-activity-state` allows `exit` for a rider only at 0.55 m/s or less. Lift the limit only for support ids that begin with `motorcycle/`, at every speed, because E there brakes first or bails. Cars and the bicycle keep 0.55.

### Lane splitting

- `standard` is 0.80 m wide at the bars, 1.06 m high. Two cars 1.84 m wide in lanes 3.1 m apart leave 1.26 m, so 0.23 m at each side. In 3.5 m lanes it is 0.43 m. Mirrors stand out by about 0.18 m at nearly the same height, which leaves 0.05 m in the narrow case.
- **Mirror clip.** A bar end that meets a mirror folds it, takes 1.0 m/s and starts a weave away from that car. Above 12 m/s of closing speed it is a crash, reason `clip`. A bar end that overlaps a car's end face by at most 0.12 m counts the same way. More overlap is a full impact.
- The mirror comes from the part list of `vehicle-framework`. No car body has a mirror collider today. Until that exists, use a box 0.18 m out, 0.20 m long and 0.90 to 1.10 m high, at 30% of the length behind the front, in this item's own test only.
- **Drivers.** None of this exists today. Milestone 9 adds it, with the rule for `src/traffic.ts` under "Existing code". A horn is a `horn` event naming the driver, for `vehicle-audio` to voice. A driver sees a motorcycle as a vehicle, not as a crossing person. They do not make room. If a rider passes with less than 0.15 m to a car or its mirror, that driver sounds the horn, with at most one horn in 4 s from all drivers together (chosen), unless `driver-personalities-and-road-rage` decides otherwise. A driver changing lane checks for it as for a car. Doors that open into the gap are walls.
- **Law.** Send `split` with place, speed, both clearances and the speed of the cars when a vehicle stands or moves within 1.0 m on both sides. `rules-of-the-road` decides about any charge. This item never fines.

### Rider pose

- `pose.ts` places hips, trunk, head, hands and feet. Start from the working pose in `src/cycles.ts`: hips (0, 0.79, 0.22), spine −0.34 rad, feet (±0.248, 0.345, 0.064), hands (±0.365, 1.06, −0.255). Other rows name their own five points.
- The rider leans with the machine. `sport` adds 6° inward and moves the hips 0.08 m inward, `dirt` leans the body 8° less than the machine. The head stays within 10° of level and looks into the turn.
- X moves the hips back 0.12 m and straightens the arms. Shift moves the chest down 0.18 m. Under 0.8 m/s a foot reaches the ground within 0.30 s, on the lower side of a slope.
- A thrown rider's pose is matched to the ragdoll within 0.001 m and 0.005 rad, the limit in `character-animation`.

### Camera and sound

- The lens is 4.6 m behind, looking at a point 1.35 m above the road, pitch 0.18 rad, field `55 + 9·smooth(65, 165, km/h)`°. It follows the direction of travel at 3.5 per second, and 1.00 s after the last look input it returns behind. It never rolls with the lean or pitches with a wheelie (chosen). `src/camera.ts` has a fixed field of 56° and never turns by itself, so Milestone 3 adds a riding mode beside the walking view.
- After a crash the camera follows the rider for as long as the fall owner holds him, then the normal view returns in 0.35 s.
- Engine, tyre and horn sounds are voices of `vehicle-audio`. Until then the machine is silent, as today. Send it engine speed, throttle, gear, slip and surface. This item adds one-shot events: stand, foot, peg scrape, mirror clip, wheel touchdown, crash and slide. Use its idle of 1,200 for `standard`.

### Values to confirm from footage

Compare these chosen values with GTA V footage: time to 90% lean (0.78 to 1.02 s), size of the first countersteer movement, wheelie lift (0.19 to 0.43 s) and held angle (17 to 23°), stoppie angle (17 to 20°), time for the front to drop (0.73 s), the speed at which a wall throws the rider (16.4 km/h), rider flight at 50 km/h, mount (1.05 s) and dismount (0.75 s), camera distance and follow speed.

## States and edge cases

States are `parked`, `mounting`, `ridden`, `airborne`, `thrown`, `dismounting`, `fallen` and `coasting`. A wheel off the ground in a wheelie or stoppie is still `ridden`.

- **No key, wrong owner or no fuel.** The offer names the reason. A stolen machine is a matter for `property-access-and-keys`. With an empty tank the engine stops and the machine coasts. Feet can push it at 0.8 m/s in either direction.
- **No licence, no helmet, too fast.** Riding is allowed. Today `act()` refuses to mount without a helmet, licence, key or fuel. Milestone 10 keeps the key test and removes the other three. The `seated` event carries licence and helmet for `rules-of-the-road`. Until that is built, nothing follows from them.
- **Heavy bag.** Above 84 kg the present refusal to mount stays.
- **Occupied.** A second person asking for the same seat is refused. A passenger seat is offered only by rows with two.
- **Second crash in one fall.** Ignored. One token gives one `crash`.
- **Fall owner refuses or is missing.** Use `bodies.bindRig(avatar)` and `bodies.knockDown(binding, undefined, true, velocity)`, which returns false when refused. If that also fails, stand the player at the nearest free place within 2 m and the machine beside him. Movement always returns.
- **Thrown with a passenger.** Both fall, each with a separate token. A passenger resident gets up and walks away, and the ride quest reports a failure that can be started again.
- **Water.** Above 0.5 m deep the engine stops. Above 0.9 m the rider leaves with `slide` into the swimming owner's care and the machine sinks. `recover()` returns an owned one to its bay.
- **Stuck or lost.** If an owned machine is below the map, in water or blocked for 10 s, the existing `recover()` returns it to its bay with its fuel. As today, this is free unless the tank is empty, when it sells 0.1 L for 16 cents if the player has them. `walk.go` and fast travel still call `recover()` while the player is mounted, and fast travel is refused while the machine moves.
- **Buildings.** Doors are too narrow for bars plus rider, so walls stop it. Trams, buses and trains are cars with a larger mass.
- **Passing out of the loaded area.** The body is held until ground below is loaded, as for cars. The machine never falls through unloaded land.
- **Pause, blur, page change, arrest.** Requests become 0. A long frame runs at most 10 steps. On arrest `src/main.ts` calls `cycles.cancel()`, which today does not get the rider off. Add a call that brakes as S does and gets him off. Blur also calls `cancel()` and must not do that.
- **Save during a ride.** Save the machine upright at its place with speed 0. During a fall, save its last standing place. The game does not save where the player stands, and `startTarget` in `src/things/world-streaming/ground.ts` begins every ordinary load at the normal start. So after a reload the player is on foot there.
- **Bad values.** Any NaN in a record becomes 0. A machine state with NaN is replaced by its last good one, once, with a log line. `register` refuses rows with falling limits, b outside 0.3 to 0.7 of L, or unordered ratios, and names the field.
- **Control lost.** A control record older than 0.5 s becomes a coast. An `Input` without a `moto` record counts as all zeros, because `src/main.ts` passes a fresh empty input while a bag or prop is being handled.
- **Load failure.** An error in `setup` rejects the whole start, so every feature and the map stop. Catch a missing model, a refused row or a bad save inside `setup`, log it, and provide the service with `mount` answering `{ok: false, reason: 'unavailable'}`. The plaza motorcycle can then still be seen but not ridden. An error thrown in `update` releases only this item and its dependents.
- **Restart.** Cleanup removes bodies, listeners, marks and sounds, and stands a riding player beside the machine.

## Interfaces

### Provided

`ctx.get('motorcycle-riding')`, in `src/things/motorcycle-riding/` with `model.ts` (pure), `rows.ts`, `ride.ts`, `pose.ts`, `lab.ts` and `thing.ts`. Add the feature to `src/things/feature-modules/catalog.ts`, with `requires`: `physics-and-ragdoll`, `character-animation`, `player-activity-state`, `interaction-arbitration`, `ground-surfaces` and `surface-weather-layer`. `ctx.get` throws for any name not listed there, so add the other owners when they are built.

- `register(row)`, `row(id)`, `add({id, row, at, yaw, owner, fuelL})`, `remove(id)`.
- `mount(id, actor, {passenger})` and `dismount(token)` return `{ok, token}` or `{ok: false, reason}`.
- `control(token, {throttle, brake, rear, steer, weight})`, with weight from −1 forward to 1 back.
- `eject(token, reason, impulse)` for `struck-by-vehicle`, `pull-driver-out` and arrests.
- `follow(token, line, speed)` rides a resident along a line with the same records.
- `read(id)` returns place, speed, lean, wheel angle, tail, gear, engine speed, grip and slip per wheel, state, fuel, riders and helmet.
- `setCondition(id, {grip, brake, power})` takes factors 0 to 1 from the wear owner. An unknown machine, row, key or event name is refused by name, never ignored.
- `subscribe(listener)` sends `seated`, `planted`, `shift`, `skid`, `lift`, `touchdown`, `takeoff`, `land`, `weave`, `clip`, `split`, `horn`, `contact`, `crash`, `empty`. Each event has token, step and values. An event is sent once, after the step that caused it. An error in one listener is logged and the others still run. Listeners only store the event and do their work in their own update.

### Used

Rows marked "already built" and `character-animation` have code today. The other owners are specs or wishlist entries.

|Owner|What this item needs|Without it|
|---|---|---|
|`motorcycles-and-scooters` (no spec)|Meshes for each row with sockets for grips, pegs, seat, passenger seat, stand, plate and lamps, wheels and fork as separate nodes, and helmets. **It must also decide where machines are parked and in which months.**|the `moto` model in `public/cycles.glb`, scaled to each wheelbase, in the lab only|
|`vehicle-handling-physics`|surface grip and body helpers in `model.ts`|the tables in this spec|
|`character-animation`|`bindBody`, `playLayer`, `setTargets`, `fitContact`, whose target must supply a `sweep` function. `falls.ts` alone makes the body transfer calls such as `supplyPhysics` and `returnBody`|the pose code moved from `src/cycles.ts`|
|`physics-and-ragdoll`|on `ctx.physics.bodies`: `registerBody`, `remove`, `drive`, `sweep`, `overlap`, `beforeStep`, `impulseAt`, `material`, `bindRig`, `knockDown`|required, already built|
|`player-ragdoll-and-get-up`|`requestFall`|`knockDown`, as above|
|`ground-material-behaviour`|kind, dry and wet grip, drag, loose|asphalt 1.00/0.75, concrete 0.95/0.70, gravel 0.65/0.58 with loose 1, stone dust 0.75/0.62 with loose 0.5, dirt 0.80/0.60 with loose 0.4, grass 0.55/0.38, other 0.80/0.60|
|`player-activity-state`|`sync('transport', {support: {role: 'rider', id: 'motorcycle/' + id}})`; the exit rule under "Getting on and off"|required, already built|
|`interaction-arbitration`|a provider for E through `controls.arbitration`|required, already built|
|`vehicle-audio`, `vehicle-lights`, `footprints-and-tracks`|sound, lamps, tracks 0.120 m wide|the present lamps, no engine sound|

`setTargets` moves arms only, so `pose.ts` places the rest. `Cycles.draw` adds a line of radius 0.405 m to `phys.vehicles` for a machine that nobody rides, so that people walk around it. Keep that for parked and fallen machines, and keep it out of the machine's own sweep.

### Existing code

- **`src/cycles.ts`.** Remove the motorcycle's rail ride: its two entries in `routes`, the lane limit of ±0.88 m, "Yield" stops and the instant mount. Keep the bicycle part until `bicycle-riding` replaces it. Keep `Cycles.prototype.player`, because `character-animation/owners.ts` replays it. Purchase for $5,500, key `plaza-motorcycle`, helmet, pump, prices and the waiting passenger stay and call this service.
- **Until Milestone 10** the free-riding machine exists only in motoLab, and the plaza motorcycle keeps its rail ride.
- **Arrival.** Drop-off was tied to a route end. Now drop-off and pumping need the machine within 1.5 m of the bay or of the pump at (203.49, −774.67), slower than 1.66 m/s. As today the player stands within 1.05 m of the pump and uses F, at most 2 L each time. Fuel use stays 0.00004 L/m, or 0.000046 with a passenger. The tank stays 11.2 L.
- **`src/main.ts`.** Update each reader of `cycles`: the permission callback of `installCycles`, `changed`, `life.permits`, the support record, `moving` for fast travel, the free-hands test, `refreshText`, `step`, `junction(city)?.contact(cycles.mounted)`, `cancel`, `resetPose`, `draw`, `recover` in `go()`, and the `walk` export. During a player fall the step loop already skips `cycles.step`, so the sliding machine moves in the physics step and is drawn from the item's own `update`.
- **`src/physics.ts` and `src/input.ts`.** Add an optional record `moto {throttle, brake, rear, steer, weight}` to the `Input` type in `src/physics.ts`. `Controls` in `src/input.ts` fills it only while seated. Clear `jump` so that Space does not also jump. Read Shift itself and not `run`, which a full stick also sets.
- **`src/traffic.ts`.** `yieldWalk` treats a rider as a person crossing. Skip it for a motorcycle rider. `follow` accepts only a `Driver` with a place on a lane, and `avoid` knows only standing cars. So each step, project every ridden or standing motorcycle within 1.5 m of a lane onto it, and give the driver behind the arithmetic of `follow`, with length 2.205 m, width 0.80 m and the real speed. A driver's own gap `d.gap` is random from 1.33 to 2.75 m. `cycles.mounted` is also true for the bicycle, so test the row.
- **`cycles.vehicles[1]`** is `{at, yaw, roll}` with no speed, read only by `src/cycles.ts` and the two browser tests below. Copy place, yaw and roll into it each frame. `cycle-contact.mjs` writes to it and calls `draw()`, so `draw` must still use it for a parked machine. Keep the part names of the model, which the lamp anchors in `night-light-rendering` use.
- **Saves.** `city.data.cycles` keeps fuel, licence, leg, passenger and the spare helmet. Ownership is `plaza-motorcycle` in `city.data.keys`, and a worn helmet is not saved. Add the item's own record with `scope: 'world'` and `version: 1`, which the host stores as `waterloo.thing.1.motorcycle-riding`: a list of `{id, row, x, y, z, yaw, fuelL, fallen}` for each owned or moved machine, plain finite numbers only. `accepts(data)` checks every field, and the host keeps a refused record without overwriting it. Call `ctx.checkpoint()` when a machine comes to rest. Fuel of the plaza motorcycle stays in `city.data.cycles` alone, and `fuelL` is left out for it. An old save without the record puts the motorcycle at the bay or at the pump, by its saved `leg`.
- **Tests.** Keep `tests/cycle-geometry.mjs`, which runs in Node, and `tests/cycle-contact.mjs`, which runs inside `cycle-ride.mjs`. In `tests/cycle-ride.mjs` replace the assertions about route, lateral and arrival with a scripted free ride. Its prices and passenger steps stay. Check also the readers in `tools/things/economy/legacy.mjs`, `inventory-and-ownership/coverage.mjs` and `player-activity-state/owners.mjs`.

### QA control

`walk.motoLab`, with `?qa` on localhost, sits on `walk.bodyLab`. Milestone 1 delivers it, and each later milestone adds the controls its checks name. The body lab exists today. It stops controls, camera, pose, sound and traffic, hides people and cars, allows one test resident, and sets clear sky and noon but not the date. So motoLab runs controls, the E offers, camera and pose itself, and starts after `reset`. If `bikeLab` from `bicycle-riding` exists, share its code.

- `place({id, row, at, yaw, speed, gear, seat, lean})`, with `at` in metres east, up and south of the reset point.
- `script(id, [[from, to, record]])`, `follow(id, line, speed)`, `live(true)` for real keys.
- `ground({kind, wetness, snowDepthM, ice, salt}, {from})` replaces ground values from a time on. It accepts a strip `{x0, x1}`.
- `box({id, at, half, mass})`, `ramp({at, length, height})`, `person(east, south)`, which wraps `bodyLab.resident`.
- `queue({lanes, cars, spacing, gap, speed})` places rows of `free` lab cars of family 3, 1.84 m wide and 4.626 m long, `cars` in each lane, with the mirror boxes added.
- `traffic({length, speed, behind})` puts one `Driver`, family 3, on a straight lane through the rider's line, with `d.gap` fixed at 2.0 m. The body lab's own traffic lane is 50 m long, always runs north and moves the player.
- `riders(count)`, `trace(id)`, `view(position, target, fov)`, `cost(false)`, `refuseFall()`, `bench(row, options)` in Node, and `clear()`. Unknown names are refused.

## Coverage

Riding works on any ground of the map without placement data. Counts are from `public/assets/campus.json`, dated 13 December 2026, as listed in [bicycle riding](bicycle-riding.md).

|Way|Lines|Length|
|---|---|---|
|Asphalt roads|628|56,432 m|
|Bicycle ways, where riding is possible and illegal|151|21,500 m|
|Unpaved paths|142|9,715 m|
|Curb lines|2,658|–|

- **Machines today:** one, at the plaza bay near (273.65, −254.88). It uses `standard`.
- **Machines later:** `motorcycles-and-scooters` and `traffic-population-mix` place residents' machines, mostly from April to October. They use `add` and `follow`. This item places none.
- **Rows:** all seven are finished here.
- **Far away:** outside the loaded area a ridden machine moves along its line at its set speed and joins the model at that speed before it can be seen.

## Art direction

Use the installed motorcycle in `public/cycles.glb` as the approved reference. This item makes no new machine, paint or text.

- **Silhouette.** From behind, wheels, frame and rider form one tilted line with a level head. In a wheelie the whole machine turns about the rear contact, the fork extends by 0.08 m and the front wheel slows over 3 s.
- **Contact.** Tyres meet the ground within 0.01 m. Palms are within 0.005 m of the grips and soles within 0.01 m of the pegs. The fork dives by up to 0.09 m under S.
- **Marks.** A locked or spinning wheel leaves a strip 0.12 m wide, the ground darkened by 35% with soft edges, a scuffed track on gravel. A strip fades over 180 s. Pool 64 strips of 32 segments: 64 × 32 × 2 = 4,096 triangles in one draw call.
- **Particles.** Peg and crash sparks at most 40 at once and 0.4 s long, orange-white and thin. Dust on gravel at 6 puffs per second above 15 km/h and 20 in a skid. Burnout smoke is pale grey and stays below knee height for the first second. At most 200 particles in one pool and one draw call.
- **Distance.** Lean, wheels and rider pose are drawn at every distance at which the machine is drawn. Beyond 40 m sample the ground once per frame instead of each step.
- **Budget.** At most 2 added draw calls, 7,000 added triangles and 0 MB of textures. With the player and 20 resident riders the item takes at most 0.6 ms of median frame time on Ralph. This limit is chosen, not measured, so in Milestone 1 first record the RUN view without the item. The bare prototype took 0.22 ms per 60 Hz update for 20 machines in Node on the writing computer, without contacts or poses.

## Milestones

```json
[
 {"title":"Two-wheel engine model, seven rows, bench and QA control","goal":"Deliver the pure model and rows, a Node bench that reproduces the results tables, and walk.motoLab with a seated machine rolling freely over real ground."},
 {"title":"Get on, twist the throttle, get off","goal":"Mount from either side, launch through the gears with W, coast, put a foot down, step off below 2 m/s, and keep hands and feet on the machine throughout."},
 {"title":"Lean steering and riding camera","goal":"Turn by leaning after a brief countersteer, tight at walking pace and wide at speed, with bars, rider and camera to match."},
 {"title":"Front and rear brakes, skids and burnout","goal":"Stop hard with both brakes, lock and swing the rear with Space, throw the rider on a late release, reverse on foot, and leave marks."},
 {"title":"Gravel, salt, wet road, snow and ice","goal":"Take grip, drag and tremble from the ground under each wheel, so a turn runs wide on gravel and salt and falls on ice."},
 {"title":"Wheelies and stoppies","goal":"Lift and hold the front with X and W, the rear with Shift and S, and bring both down smoothly on release."},
 {"title":"Curbs, jumps and landings","goal":"Climb or crash on real curbs, fly off edges with nose control, and land with the right result."},
 {"title":"Impacts and the rider thrown off","goal":"Give both bodies the right result in every contact, separate rider and machine in a ragdoll throw, and let the player get up and ride again."},
 {"title":"Lane splitting in traffic","goal":"Pass between rows of cars with real clearances, mirror clips, driver reactions and the split event, and let traffic treat the rider as a vehicle."},
 {"title":"Free riding across the whole map","goal":"Replace the rail ride of the plaza motorcycle, keep its purchase, fuel, passenger and saves, put residents on the same model, and prove every kind of road, distance view and cost."}
]
```

## Acceptance checks

**Places** are given as `bodyLab.reset([x, z, yaw, 0.31], 138)`. They come from the vehicle and bicycle specs. The author of the vehicle spec loaded LOT, RUN, HILL and CROSS in the running game. TRAIL was worked out from map data only. The views named here were not loaded.

- LOT: x −20, z −952, yaw −1.5708, facing east on asphalt. The rectangle x −20 to 51, z −970 to −900 is clear and falls about 1.4%. LOT-WIDE: `view([14, 34, −900], [14, 0, −945], 55)`.
- RUN: x −1309.12, z −48.95, yaw −1.1157, Columbia Street West, clear for 1,100 m. RUN-START: `view([−1270, 8, −76], [−1295, 0, −56], 50)`.
- CROSS: x −1035.3, z −198.7, yaw −2.6865. The first curb stone is 6.20 to 6.46 m ahead, 0.140 m high. CROSS-WIDE: `view([−1025, 8, −186.4], [−1031, 5.2, −191.4], 55)`.
- TRAIL: x −1309.17, z −710.10, yaw −1.920, stone dust, 77 m straight. TRAIL-WIDE: `view([−1290, 14, −722], [−1294, 6, −704], 55)`.
- HILL: x 705.8, z −758.2, yaw 2.0592, rising 7%. HILL-SIDE: `view([699, 13.5, −747], [705.8, 8, −758], 50)`.

**Every check** opens `?qa` in the headless Chrome setup of `tools/things/physics-and-ragdoll/check.mjs` at 960 × 600, with `when: '2026-06-16T12:00:00-04:00'`, seed 138 and clear sky. The row is `standard`, placed at the origin with the player seated, on dry asphalt, unless the check says otherwise. Time 0 is the first step after all models have loaded. Use `bodyLab.advance(seconds, 60)`. CHASE is the riding camera without look input. The model has no random draws. Tolerance is ±5% in the bench, and ±10% and ±0.10 s in the game unless stated. Values for LOT include its slope, except in checks 9 and 15, where it is within the tolerance.

No check was run for this spec. Only `bodyLab` and the ordinary game exist today. Every name from "QA control" belongs to motoLab, so a check works only once its milestone is built. Before Milestone 3, CHASE is the present chase camera held behind the machine. Before Milestone 8, a crash sends its event and stands the player beside the machine. The case fields `when` and `seed` set the date and draws. Before time 0 wait for `walk.things.ready`, and on RUN for the ground along the first 700 m, because physics waits where ground is not loaded.

1. Milestone 1, bench. `bench` for all seven rows reproduces every number in the two results tables within 5%.
2. Milestone 1, player view. LOT, CHASE, placed at 30 km/h, no input for 2 s. It rolls straight east, upright. The wheels turn 1/0.326 rad per metre and both tyres stay within 0.01 m of the ground.
3. Milestone 1, wide view. HILL, HILL-SIDE, placed at 30 km/h without input for 1 s. The frame sits 4.0° nose up within 0.5°. It slows by about 0.69 for slope, 0.50 for the engine, 0.15 for rolling and 0.08 for air, together 1.4 m/s², so from 8.33 to 6.9 m/s.
4. Milestone 1, edge case. `register` refuses copies of `standard` with a NaN mass, b = 1.4 m and rising ratios, each by name. During check 2 call `await walk.things.stop()`: `motoLab` is gone and no listener of the item is left. Then `await walk.things.restart()`: outside the lab, W walks the player.
5. Milestone 2, player view. LOT, CHASE, player on foot 1 m left of the machine, `live(true)`. Tap E: `seated` comes 1.05 s after `begin` ±0.02 s. A fresh W for 3 s then gives 83 km/h after 37 m, in second gear. Palms stay within 0.005 m of the grips.
6. Milestone 2, wide view. RUN, RUN-START, `sport`, W for 10 s: about 230 km/h after 400 m. Then S stops it inside the clear 1,100 m. `moped` with W for 10 s shows 50 km/h after 91 m.
7. Milestone 2, edge case. LOT. At 1.9 m/s tap E: the player is `planted` and the machine is on its stand. Put boxes to the left, right and behind: "No room to get off", and W still rides. Press S 0.20 s after `begin` of a mount: no `seated`. With fuel 0, W gives no drive but feet push at 0.8 m/s.
8. Milestone 3, player view. LOT, CHASE, 50 km/h, D for 1 s. The bars and heading first go left, by at most 1.7°, and the frame leans right before the heading turns right. The lean passes 35° at 0.85 s. The horizon stays level.
9. Milestone 3, wide view. LOT, LOT-WIDE, 50 km/h, D for 3 s, no throttle. `standard` turns 113° and ends about 21 m to the right and 22 m ahead. `cruiser` turns 89° and ends 18 m right and 28 m ahead. Allow 2 m.
10. Milestone 3, edge case. LOT, LOT-WIDE, D and A in turn for 0.7 s each during 8 s at 50 km/h with throttle 0.3. No row falls and `standard` stays under 36°. In the bench repeat at 20 and 100 km/h with 0.5 and 1.0 s. From 15 km/h with D held for 3 s nobody falls.
11. Milestone 4, player view. LOT, CHASE, 50 km/h, S held. It stops in 9.8 m and 1.4 s, the fork dives and a foot goes down. No wheel locks. Hold S for 1 s more: after 0.30 s it walks backwards at 0.8 m/s.
12. Milestone 4, wide view. LOT, LOT-WIDE, 50 km/h, Space held without steering: it stops in 24.5 m, 2.5 times as far as with S, and one straight mark is visible over the whole distance.
13. Milestone 4, edge case. LOT, LOT-WIDE, 50 km/h. Space and D for 0.40 s, then nothing: no fall, turned by about 22°. The same for 0.80 s: one `crash`, reason `highside`, at the release. Held until rest: the tail stays at 35° and nobody falls. W and S at rest for 2 s: the rear wheel spins, smoke rises and the machine moves less than 0.2 m.
14. Milestone 5, player view. TRAIL, CHASE, `dirt`, with `ground({kind: 'gravel'})` because the trail itself is stone dust, W for 3 s, then S. It stays upright, the bars tremble and dust leaves the rear wheel. On LOT with `gravel`, `standard` from 40 km/h stops in 10.8 m, against 6.5 m on dry asphalt.
15. Milestone 5, wide view. LOT, LOT-WIDE, 40 km/h, D held for 3 s, ground changing at 1.0 s. The heading turns 145° dry, 109° with `salt: 1` and 97° with `gravel`, and none of them falls. The three paths are clearly different in `trace`.
16. Milestone 5, edge case. Same start. With `ice: 1` from 1.0 s it crashes `slide` at 1.32 s. With `gravel` and W from 1.1 s it crashes at 1.8 s. With ice from the start it leans at most 6° and does not fall in 4 s. In Node, give the salt rule a stand-in sample with `treated` true and an age of 1 h: it answers 0.2 in a wheel track and 1 in the lane middle.
17. Milestone 6, player view. LOT, CHASE, 30 km/h in first gear, X and W for 2 s, then W alone. The front leaves the ground at 0.25 s, passes 15° at 0.8 s, holds 20.5° within 2° and touches down 0.73 s after release. The camera does not pitch.
18. Milestone 6, wide view. LOT, `view([−10, 9, −938], [−6, 8.2, −952], 50)`, 50 km/h, Shift and S. The rear lifts at 0.3 s, holds about 19° and the machine stops in 16.8 m. `cruiser` with the same keys keeps both wheels down and stops in 10.9 m.
19. Milestone 6, edge case. LOT. W alone from rest never lifts the front on any row. `scooter` with X and W keeps the front down. On `gravel`, Shift and S does not lift the rear of `standard`. In a wheelie at 2 s, press Space: the front is down 0.3 s later. D during a wheelie leans at most 16°.
20. Milestone 7, player view. CROSS, CHASE, 30 km/h, no input, end just after the first stone. It arrives at about 7.6 m/s. 7.6 × 0.14/0.326 = 3.3 is below 6, so it climbs, and keeps (1 − 0.14/0.652)² = 62%, about 17 km/h.
21. Milestone 7, wide view. LOT, `view([0, 14, −925], [0, 8, −952], 60)`, `ramp` 3.73 m long and 1.0 m high (15°) with its foot 5 m ahead, 60 km/h, no input. The climb takes 2 × 9.81 × 1.0 = 19.6 and the resistance of 0.8 m/s² over 8.7 m takes 14 from 16.67² = 278, so it leaves at about 15.6 m/s. It flies about 1.0 s and 16 m, and lands at about 6.1 m/s. It loses 20% of its speed, weaves and stays up.
22. Milestone 7, edge case. CROSS at 60 km/h: about 16.3 × 0.43 = 7.0 is above 6, so one `crash`, reason `curb`. `dirt` at the same speed climbs. In the bench a 1.2 m drop lands at 4.9 m/s without loss and a 4.3 m drop lands at 9.2 m/s and crashes `landing`.
23. Milestone 8, player view. LOT, CHASE, `live(true)`, 50 km/h, fixed `box` 20 m ahead, half size (0.5, 0.45, 2) m. One `crash`, reason `impact`. The rider's speed one step later is within 5% of the speed before. He leaves over the bars and lands beyond the box, and the machine stays on the near side. He gets up, lifts the machine with E and rides 5 m, with full walking speed at once.
24. Milestone 8, wide view. LOT, LOT-WIDE, 50 km/h, box of 1,500 kg on free wheels 20 m ahead. The rider is thrown and the box gains 0.17 of the closing speed, about 2.3 m/s, within 20%. Machine, rider and box end apart, none inside another by more than 0.02 m.
25. Milestone 8, edge case. LOT. A wall at 15 km/h: 1.1 × 4.17 = 4.6 is below 5.0, no fall, foot down. At 20 km/h: 6.1, thrown. A `person` at 20 km/h receives about 360 N·s and falls once, and the rider stays up. A wall at 10° to the path at 40 km/h causes a slide along it and a weave. After `refuseFall()` the player still stands within 2 m and can walk.
26. Milestone 9, player view. LOT, CHASE, `queue({lanes: 2, cars: 6, spacing: 3.1, gap: 4, speed: 0})`, starting 6 m behind it on the line between the lanes, 25 km/h with light throttle. The rider passes the first four pairs without contact. `split` reports 0.23 m on each side, or less where a mirror stands.
27. Milestone 9, wide view. LOT, LOT-WIDE. Repeat 0.10 m to the right: the right bar meets a mirror, which folds, with one `clip`, a loss of 1.0 m/s and a weave, and no fall. At 50 km/h, 13.9 m/s is above 12, so the same line gives a crash `clip`.
28. Milestone 9, edge case. RUN, `traffic({length: 200, speed: 8.33, behind: 15})`, ride at 30 km/h for 10 s, 83 m. The driver keeps moving, never comes nearer than his 2.0 m gap and does not stop as for a person. Then hold S: he stops behind without contact. Then repeat check 26 past the first two pairs. The mirrors leave 0.05 m, and two pairs take 17.3 m / 6.94 m/s = 2.5 s, so exactly one `horn` event is sent.
29. Milestone 10, player view. In the ordinary game call `await walk.go(273.649, −254.881, −2.64)`, then `walk.city.state.money.adjust(600000)`, since a new player has only $45. F gives "Sale declined". Buy with R for 550,000 cents, take the key, mount with E, and ride by keys off the old route to the pump at (203.49, −774.67). Buy 2 L for 320 cents. Take the waiting passenger to the plaza. All prices equal those of `tests/cycle-ride.mjs`.
30. Milestone 10, wide view. With `follow` at 30 km/h ride 30 m on one asphalt road, concrete way, paving, gravel path, dirt path, grass and boardwalk from `campus.json`, each photographed from 10 m aside and 5 m up. No machine floats, sinks or falls. List each place.
31. Milestone 10, edge case. Ordinary game, after check 29. Reload 30 m from the bay while riding: the machine stands within 0.1 m of its place with its fuel, and the player is on foot at the game's normal start. Delete `waterloo.thing.1.motorcycle-riding` with `leg` 1 in `city.data.cycles`, and reload: the motorcycle is at its bay. Reload during a ragdoll: the player stands at the normal start and can walk, and the machine is at its last standing place. Blur at 40 km/h: it coasts and does not fall.
32. Milestone 10, reduced detail. LOT, one rider seen from 45 m with `view`, at 3 s of a 30 km/h turn. Compare the normal ground sampling with sampling forced at each step. No more than 0.1% of pixels may differ by more than 3 levels out of 255.
33. Milestone 10, performance. RUN, CHASE, player and `riders(20)` at 40 km/h. After 5 s of warm-up measure 600 frames with the item on and 600 with `cost(false)`, in one session on Ralph. `cost(false)` stops the item's steps, poses, marks and particles, while machines and riders stay drawn where they are. The median rises by at most 0.6 ms, draw calls by at most 2 and triangles by at most 7,000. Report the 95th percentile.

## Out of scope

- Machine meshes, helmets, riding gear, covers, parking places and seasons: `motorcycles-and-scooters`. Names and plates: `fictional-vehicle-makes`, `ontario-licence-plates`.
- Bicycles and e-bikes: `bicycle-riding`. Stand-up scooters: `personal-e-scooters-and-e-bikes`.
- The ragdoll itself and getting up: `player-ragdoll-and-get-up`. Injury: `damage-model`. Being hit on foot: `struck-by-vehicle`.
- Charges, licences and police: `rules-of-the-road` and its enforcement owners.
- Engine loops: `vehicle-audio`. Lamps: `vehicle-lights`. Wear and repair: `vehicle-condition-and-wear`.
- Where salt and plowed snow lie: `snow-clearing`. Grip values of the ground: `ground-material-behaviour`. Winter tyres: `winter-driving-traction`.
- How residents choose routes and traffic numbers: `traffic-driver-ai` and `traffic-population-mix`.
- Shooting or using items while riding, sidecars, scored stunts and races.
