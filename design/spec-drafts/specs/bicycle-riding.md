# Bicycle handling and riding physics

## Summary

Bicycles leave the fixed rail they follow today and ride freely anywhere the player can walk. Each bicycle has a real two-wheel model: the rider pedals through gears at a visible cadence, coasts, leans to turn, brakes with either wheel, skids, hops curbs and can fall. A road bike reaches 35 km/h on level asphalt, a commuter hybrid 28 and a loaded cargo bike 18. Every kind of ground changes how it rolls, stops and holds a turn. In a crash rider and bicycle separate, keep their speed, and the bicycle lies where it stops. Residents use the same function.

## References

No footage was timed for this spec. Such timings are marked "chosen" and listed under "Values to confirm from footage".

**Games**

- [GTA V Whippet race bike data](https://gtacars.net/gta5/tribike), read 23 December 2026: 75.64 km/h, mass 110, brake force 2.5, traction 1.85 and 1.80, with a freewheel flag. Take the freewheel and hard stops, not the speed.
- [GTA V BMX data](https://gtacars.net/gta5/bmx), read 23 December 2026: 56.73 km/h, mass 105, can jump. Take: every bicycle can hop.
- [GTA V PC controls](https://www.gtaboom.com/gta-5-pc-keyboard-controls-guide/), 26 April 2015: W pedals, S brakes, Q is the front brake and Space is the bicycle jump. Take the layout, with Shift for sprint.
- Search summaries of GTA V guides: hold and release to hop, higher for a longer hold. No timing.

**Cycling measurements**

- [Tengattini and Bigazzi, Physical characteristics and resistance parameters of typical urban cyclists](https://civil-reactlab.sites.olt.ubc.ca/files/2022/11/Tengattini_2018_Physical-characteristics-and-resistance-parameters-of-typical-urban-cyclists.pdf), 2018: mean rolling coefficient 0.0077, drag area 0.559 m², bicycle 13.7 kg, rider 74.7 kg. The hybrid row uses these. It quotes 0.003 and 0.31 m² for racing.
- [Robertson and Kodsi, Cyclists' speed, radius and lateral acceleration in a curve](https://www.jsheld.com/uploads/Cyclists-Choice-of-Speed-Radius-and-Lateral-Acceleration-While-Negotiating-a-Curve.pdf), undated: natural turning 0.23 g, natural acceleration 0.07 g, rapid 0.13 g, natural braking 0.11 g, hardest braking in other studies 0.23 to 0.64 g. Residents use the natural values.
- [Madigan and Barthels, Kinematics of the bunny hop](https://ojs.ub.uni-konstanz.de/cpa/article/view/2920/2761), 1995: a 12 kg bicycle and 75 kg rider clear 33 cm at 4.60 m/s, with 0.578 s of preparation and 0.476 s in the air. The front wheel leaves 0.034 s before the rear.
- [Meijaard and others, Linearized dynamics of a bicycle](http://bicycle.tudelft.nl/schwab/Publications/meijaard2007linearized.pdf), 2007: the benchmark bicycle steadies itself between 4.29 and 6.02 m/s. Its lean pendulum is about 1.0 m long, used below.
- [Bicycle dynamics](https://en.wikipedia.org/wiki/Bicycle_and_motorcycle_dynamics) and [cadence](https://en.wikipedia.org/wiki/Cadence_(cycling)), read 23 December 2026: a 10 m radius at 10 m/s needs a 45.6° lean, leaning starts with a brief countersteer, and cadence is 60 to 80 rpm for leisure and 80 to 100 for endurance.
- [Urban Arrow Family data](https://servicecenter.urbanarrow.com/en/what-are-the-dimensions-and-use-specifications-of-the-urban-arrow-family-cargo-bike), read 23 December 2026: 50 kg, 2.63 m long, 0.685 m wide, turning circle 1.87 m at the rear and 2.74 m at the front. Take size and weight, never its name or appearance.
- [Trek Domane AL 2 geometry](https://geometrygeeks.bike/bike/trek-domane-al-2-disc-2022/), 2022, search summary only: 10.55 kg, 1,018 mm wheelbase, for the road row.
- [Rekilä and Klein-Paste, Measuring bicycle braking friction in winter conditions](https://research.aalto.fi/en/publications/measuring-bicycle-braking-friction-in-winter-conditions/), May 2016, search summary only: studded tyres reach 0.14 on ice and 0.07 on snow-covered ice. This agrees with the 0.12 used below.

**This repository, December 2026**

- `src/cycles.ts`, `src/cycle-paths.ts`, `src/cycle-parking.ts`, `src/things/physics-and-ragdoll/` and `public/assets/campus.json`.
- A Node prototype of the equations below, run on the drafting computer at 120 steps per second. It gave every "bench result", with no terrain contact, bodies, hop or game code. A second and a third, separate prototype reproduced the table and corrected its turning radii and front-brake times.
- Finished ground heights, surface kinds and collision at the places below, computed in Node from the game's own modules, then visited in the game at revision d59661e5 with today's rental. Nothing in this spec is built.

## Player experience

I get on and hold W. The first pedal strokes are slow and heavy. The legs settle at 60 to 95 turns a minute. With Shift the rider leans down and works harder. There is no speed number and no stamina meter.

I let go. The feet stop and the bicycle rolls on for most of a block, the hub's ticks slowing with it. I press D and the bars flick a touch left before the bicycle falls into a right lean and comes round. It turns tightly at walking pace and needs a wide arc at speed.

S brakes with both wheels and stops in a few metres. Shift with S locks the rear wheel, which leaves a black line and steps sideways if I am turning. Q is the front brake alone: a short press lifts the back wheel and a long one throws me over the bars. Holding Space sinks the rider; releasing it lifts both wheels, higher for a longer hold. A well-timed hop clears a curb. A late one at speed drops me on the road.

On the Laurel Trail the bars tremble, stones crackle and the bicycle takes longer to gather speed. On ice I can ride straight, but if I am already leaning the wheels slide out. When I fall, the bicycle clatters on by itself. I get up and ride again.

**A good version** leans before it turns, matches feet to wheels, and gives every fall a cause I could see. **A bad version** shows any of these: the bicycle pivots about its middle; it turns without leaning; feet spin while it coasts; it stays upright at rest with nobody's foot down; it stops dead against a 5 cm lip; it falls when I only steered on dry road; it refuses to leave the road; residents glide with frozen legs.

## Behaviour and numbers

### Controls

|Input|Riding|Standing, foot down|
|---|---|---|
|W|pedal, easy effort|start pedalling|
|Shift + W|pedal, hard effort|start with hard effort|
|no pedal key|coast|stay, even on a slope|
|S|both brakes|push backwards with the feet at 0.8 m/s|
|Shift + S|rear wheel locked plus front brake|same as S|
|Q|front brake alone|holds the bicycle|
|A, D|steer and lean|turn the bars|
|Space|hold to crouch, release to hop|no effect|
|mouse, arrow keys|look only, never steer|look|
|left click|no action, because both hands are on the bars|no action|

W and S together brake. Any brake cancels pedalling. On touch, `src/input.ts` sets `run` when the length of the stick vector passes 0.91, in any direction. Then a forward stick is hard effort, a back stick is Shift + S and a sideways one only steers. The jump button is the hop. One added button, "Front brake", is Q. Hard effort never runs out; report it so other items can show breath or sweat.

The keys become one control record, `{steer −1..1, pedal 0..1, hard, brake 0..1, front, hop}`. Player input, residents and tests all send it. Partial pedal and brake values scale power and braking demand linearly.

### Bicycle rows

This item ships three rows; `bicycle-family` registers more.

|Field|`road`|`hybrid`|`cargo`|Source|
|---|---|---|---|---|
|Bicycle mass, kg|10.5|14.2|50|geometry page, measured mean plus lock, Urban Arrow|
|Default load, kg|0|0|20|chosen: a box of groceries|
|Wheelbase L, m|1.018|1.14|1.97|geometry page; the game's mesh; from its 77.5 in wheelbase|
|Centre of gravity ahead of rear contact b, m|0.42|0.51|0.75|chosen from rider position|
|Centre of gravity height h, m|1.05|1.10|0.90|chosen from the benchmark's 0.9 m plus saddle height|
|Wheel radius R, m|0.340|0.350|0.300|tyre size; the game's mesh; 0.300 is the mean of the cargo bike's two wheels|
|Length × bar width, m|1.70 × 0.42|1.84 × 0.62|2.63 × 0.685|chosen; mesh length; Urban Arrow|
|Hard power P, W|250|220|185|chosen so the top speeds meet the wishlist|
|Drag area, m²|0.36|0.56|0.85|between racing and commuter; measured; chosen for the box|
|Rolling coefficient|0.005|0.0077|0.015|chosen; measured; chosen for load|
|Drivetrain efficiency|0.97|0.96|0.93|chosen|
|Gears, metres per crank turn|2.3, 2.9, 3.6, 4.4, 5.4, 6.6, 8.0, 9.5|1.9, 2.4, 3.0, 3.7, 4.6, 5.7, 7.0|1.3, 1.7, 2.2, 2.75, 3.3|chosen within real gear ranges|
|Largest lean|35°|32°|22°|chosen, below the 38.7° limit of the grip rule|
|Largest bar angle|30°|35°|46°|chosen; cargo gives its measured turning circle|
|Lean response ω, 1/s|6|5.5|4|chosen|
|Reference speed, m/s|9.72|7.6|5.0|the row's top speed|
|Loose-ground sensitivity n|1|0.7|0.4|chosen: narrow tyres suffer most|
|Wet brake factor|0.6|0.85|0.85|chosen: rim brakes against discs|
|Hop height, tap and full, m|0.16, 0.34|0.14, 0.28|0.04, 0.08|chosen; full road height is the filmed 0.33 m|

`hybrid` takes its wheelbase and wheel radius from the mesh that `src/cycle-parking.ts` poses, so its tyres can touch the ground. The rider counts as 75 kg unless the body supplies a mass. Total mass M is bicycle, rider and load. Refuse a row, with a reason, unless every field is finite, gears rise, 0 < b < L, and M is 20 to 400 kg.

### Model step

Run the model at the solver's fixed 1/120 s. Use g = 9.81 m/s² and air density 1.2 kg/m³. All functions are pure and run in Node. ψ is heading, positive to the right; the game's yaw is the start yaw minus ψ. φ is lean from true vertical, positive to the right. `tan δmax` uses the largest bar angle.

**Steering input.** The smoothed steer s follows the key at 4 per second when moving outward and 6 per second when returning or reversing. A full press therefore takes 0.25 s (chosen).

**Grip.** μ = tyre grip × (1 − 0.25 × loose × n), where tyre grip and loose come from the ground under each wheel. The rider's expectation μk follows μ with a time constant of 0.25 s. So ice met in a lean causes a fall and ice met upright does not.

**Drive.** Power = P × effort × burst × cadence × shift × efficiency.

- Effort is 1 for hard and 0.45 for easy.
- Burst = 1 + 1.2 × clamp((0.85 − v / reference) / 0.35, 0, 1). It is 2.2 from rest and 1 above 85% of the reference speed.
- Cadence = clamp((115 − rpm) / 20, 0, 1). Nobody drives the pedals above 115 rpm.
- Shift is 0.4 while changing gear and 1 otherwise.
- Drive force = min(power / max(v, 0.5), M × 1.6 for hard or 1.0 for easy, μ × rear load). On a grade above 8%, easy effort also uses the 1.6 limit.

**Gears.** Cadence in rpm = 60 v / gear length. Change up above 95 rpm with hard effort or 80 with easy, taking 0.35 s. Change down below 68 or 58 rpm, taking 0.20 s, only when the lower gear would stay 3 rpm under the change-up speed. While coasting or braking, keep changing down with the easy limits. Changing is automatic.

**Resistance.** Force = 0.6 × drag area × |va| × va + M g cos(grade) × (rolling coefficient + ground drag × (0.6 + 0.4 n)) + M g sin(grade). va is speed relative to the wind along the bicycle. Multiply the drag area by an air factor of 1 that `sport-cycling` may set between 0.6 and 1 for drafting. At rest, resistance only cancels motion and never reverses it.

**Brakes.** Demand builds over 0.15 s and falls over 0.15 s on release (chosen).

- Both brakes: deceleration = min(0.85 μk g, 0.85 × (L − b) / h × g, 0.5 g × wet), shared by wheel load. This never locks a wheel or pitches over on steady ground. `wet` runs from 1 when dry to the row's wet brake factor at full wetness.
- Hard brake: the same front force, and 0.45 g × wet demanded from the rear alone. The rear locks almost at once.
- Front brake: 0.75 g × wet demanded from the front alone, with no help. It can lift the rear or lock the front.
- A wheel whose demand exceeds μ × its load locks and gives 0.8 μ × load. Wheel loads shift by M a h / L.

**Lean and turn.** The rider asks for a sideways acceleration a* = s × min(0.95 v² tan δmax / L, g tan φlimit), where φlimit is the smaller of the row's largest lean and atan(0.8 μk). The target lean is φ* = atan(a* / g).

- Wanted lean acceleration = ω² (φ* − φ) − 1.8 ω φ′, limited to ±7 rad/s².
- The sideways acceleration needed for it is g tan φ − wanted / cos φ. This starts with the opposite sign, which is the countersteer.
- Clip it to v² tan δmax / L and to the grip left after braking and driving, √((μ g)² − (long force / M)²). While falling into a lean, limit the opposite sign to 1 m/s². The rider's body does the rest.
- If grip or bar angle cannot supply what is needed, the lean follows gravity: φ″ = A × wanted + (1 − A) × (g sin φ − a cos φ) / 1.0 m, with A = clamp((4 − v) / 2, 0, 1). Below 2 m/s the rider's body and bars always hold the bicycle up. While entering a lean within the available grip, A is 1.
- Turn rate = a / v. The path's heading changes by it, and the bicycle never slides sideways except through the tail angle below.
- A locked front wheel gives no sideways force and sets A to 0. An upright bicycle stays upright. A leaning one falls.
- The drawn bar angle is atan(L a / v²), blended to s × largest angle below 1 m/s.

**Rear skid.** While the rear wheel is locked, the tail angle β moves towards s × 40° × (1 + 0.4 × loose) × min(1, v / 5) with a time constant of 0.30 s. When it grips again β returns with 0.20 s. Draw the body turned by β into the corner, about the front contact.

**Rear lift.** When deceleration passes (L − b) / h × g, which is 0.57 g for `road`, 0.57 g for `hybrid` and 1.36 g for `cargo`, the bicycle rotates about its front contact as a rigid body with radius of gyration squared h² + (L − b)² + 0.16 m².

**Balance limits.** Crash when lean passes 55° ("slide"), rear lift passes 50° ("over") or the tail passes 45° ("tail").

### Bench results

On level dry asphalt with no wind:

|Result|`road`|`hybrid`|`cargo`|
|---|---|---|---|
|Top speed, hard, km/h|35.2 at 89 rpm|28.0|18.1 at 91 rpm|
|Top speed, easy, km/h|27.7|21.7|13.4|
|Hard speed after 1, 3, 5 s, km/h|5.6, 15.3, 21.1|5.5, 14.0, 18.7|5.2, 10.5, 13.0|
|Both brakes from 20 km/h, dry, wet, gravel, ice, m|3.5, 5.4, 3.9, 14.5|3.5, 3.9, 3.6, 13.9|3.4, 3.9, 3.3, 13.1|
|Both brakes from 30 km/h, same grounds, m|7.6, 11.8, 8.4, 31.0|7.5, 8.4, 7.7, 29.3|7.2, 8.3, 7.1, 27.8|
|Steady radius at full lean, holding 10, 15, 25, 35 km/h, m|1.9, 2.5, 7.0, 13.8|1.7, 2.8, 7.9, 15.4|2.0, 4.4, 12.2, 23.8|
|Time to 90% of full lean, s|0.69|0.74|0.97|
|Top speed up a 7% grade, hard and easy, km/h|21.9, 13.2|17.4, 10.6|10.0, 5.0|
|Speed after a long 7% descent, no pedalling, km/h|57.1|45.8|44.5|
|Hard top speed on gravel, stone dust, grass, 5 cm snow, km/h|28.8, 31.6, 25.8, 27.2|23.0, 25.5, 20.9, 21.9|14.5, 15.6, 13.0, 13.7|

The radius is v² / a* at a held speed; a coasting bicycle slows and turns tighter.

Boundary results:

- **Largest inputs.** Alternating full left and right with half periods of 0.5 to 1.5 s at 10 to 35 km/h never drops the road bike on dry asphalt.
- **Ice.** From 20 km/h with full steer, reaching ice after 1.0 s crashes `road` at 1.36 s, `hybrid` at 1.40 s and `cargo` at 1.57 s. Starting on ice with full steer, every row stays up at 5.5° of lean, atan(0.8 × 0.12), and turns slowly.
- **Gravel.** Reached the same way, it drops `road` at 1.54 s and `hybrid` at 1.74 s. `cargo` holds. Wet asphalt drops none.
- **Front brake.** From 25 km/h with Q held, both light rows stop at about 1.0 s with the rear high, and pass the limit at 1.05 s (`road`) and 1.07 s (`hybrid`). A 0.5 s press lifts the rear 11 to 13° and it drops back. With the 0.15 s release, a 0.6 s press is already past saving: `road` goes over. From 15 km/h a held brake peaks at 20 to 24° and drops back. `cargo` never lifts.
- **Hard brake.** From 25 km/h with full steer the road tail stands at 17° after 0.3 s and 30° after 0.6 s, without a crash on dry asphalt. On gravel, held for 1 s, it falls.
- **Step length.** A 2 s full turn at 1/30 s ends 0.31 m from the 1/120 s result.
- **Steep grades.** Hard effort stalls above about 15%, because drive force is at most 1.6 / 9.81 = 16% of the weight. The rider then puts a foot down.

### Standing and starting

Below 0.8 m/s with no pedal key, the rider lowers the left foot in 0.30 s (chosen) and the bicycle stops and leans 4° towards it. If the left side is blocked or drops more than 0.15 m, use the right foot. The planted foot holds on any grade below 35%. It also goes down if pedalling cannot keep 0.8 m/s for 0.6 s. Pressing W lifts the foot within 0.20 s, and drive starts on the press.

Between 0.8 and 3.5 m/s draw a small bar wobble, 4° at 1.5 m/s falling to 0 at 3.5 m/s, 0.9 cycles per second, with its phase from the bicycle's id (chosen). It never changes the path.

### Bunny hop

|Event|Time or value|
|---|---|
|Press Space|crouch begins; pedals level; power stops|
|Shortest crouch|0.12 s. An earlier release waits for it|
|Full charge|0.45 s held. Height rises linearly from tap at 0.12 s to full at 0.45 s|
|Hold beyond full|stays at full with no time limit|
|Front wheel leaves|0.08 s after release|
|Rear wheel leaves|0.034 s after the front|
|Upward speed|√(2 g × height): 2.58 m/s for the full road hop|
|Flight on level ground|2 × upward speed / g: `road` 0.36 to 0.53 s, `hybrid` 0.34 to 0.48 s, `cargo` 0.18 to 0.26 s|
|Landing|knees absorb over 0.20 s; pedalling works at once; next hop after 0.15 s|

All values are chosen except the wheel order and full road height. Crouch depth shows the charge: the hips sink 0.06 m for a tap and 0.22 m at full.

A hop needs a wheel on the ground, a lean under 25° and at least 0.8 m/s. Braking during the crouch cancels it in 0.15 s. A press in the air is remembered for 0.15 s before landing and starts a new crouch. In the air there is no drive, brake or turn; speed, heading and lean rate carry on.

**Riding off an edge.** When both contact points fall more than 0.03 m below the wheels' path, the bicycle is in the air under gravity. On landing:

- Vertical speed under 3.5 m/s has no penalty.
- From 3.5 to 5.5 m/s it loses 20% of its speed and wobbles for 0.5 s without changing course.
- Above 5.5 m/s, a drop of about 1.5 m, it crashes ("landing").
- A lean above 25° at landing also crashes.

### Curbs, steps and walls

When a wheel meets a rise, s is the rise minus the wheel's height above the ground. Each wheel is tested separately at its own time, using the speed along the rise's normal, vn.

|Rise s|Result|
|---|---|
|under 0.03 m|rides over with a small bump|
|0.03 m to 0.6 R|crashes ("curb") if vn × s / R is over 2.2 m/s. Otherwise it rides up and that wheel takes s / 2R of the speed|
|over 0.6 R|counts as a wall|

For a 0.14 m curb and R = 0.350 m the limit is 2.2 × 0.350 / 0.14 = 5.5 m/s, or 19.8 km/h. For a 0.05 m lip it is 55.4 km/h. If the travel direction is within 20° of the curb line and s is at least 0.04 m, the wheel cannot climb: the path turns parallel and loses 10% of its speed, and above 5.5 m/s the rider falls ("curb"). Riding down a curb follows the edge rule.

The finished ground draws a curb as a stone about 0.2 m wide with faces sloping over about 0.06 m, and grass behind it can lie at road level. A step at 20 km/h covers 0.046 m and sees only part of the rise, so measure s across the next 0.10 m of travel and count one stone once.

Stairs need no special rule: down is a run of drops, and up, each 0.18 m riser takes about half the speed.

**Hitting something.** The rider's change of speed is 1.1 × vn × m / (M + m), where m is the other body's mass and vn the closing speed. For a wall, closed door, parked car or tree it is 1.1 × vn. At 3.0 m/s or more the rider crashes ("impact"). Below that it stops against the object, keeping 80% of its speed along the surface, foot down.

- A wall crashes the rider above 3.0 / 1.1 = 2.73 m/s, 9.8 km/h.
- A 75 kg person against the 89.2 kg hybrid and rider: 3.0 / (1.1 × 75 / 164.2) = 5.97 m/s, 21.5 km/h.
- A free body receives the equal and opposite impulse at the contact point. A person gets it through `PhysicsService.knockDown`, which does nothing below 3.2 m/s × mass (240 N·s for 75 kg) unless forced. Residents have no smaller push today, so a lighter hit is only reported in the event. A moving car's speed counts in vn.

### Crash and recovery

At the crash step, in this order:

1. Freeze the reason, pose, velocity, spin and other body.
2. Clear the mounted flag and end rider support. `reconcile` in `src/main.ts` reads that flag again when the fall starts, so clearing it later would put the rider back on the bicycle.
3. `release` the driven bicycle as a free body with the same pose, velocity and spin, under a new transaction name.
4. Give the rider's body to the fall owner with the speed of the saddle.
5. Send one `crash` event.

The bicycle slides with steel-on-ground friction 0.5 (chosen), so from 19 km/h it stops in about 2.9 m. Its wheels keep spinning and slow over 4 s. The fallen bicycle can be mounted again as soon as it is slower than 0.2 m/s and the player is standing. Lifting it is part of mounting. No injury slows the player afterwards. Damage goes to the damage and condition owners as the impulse in N·s.

### Ground

Take grip, drag, loose, wetness, snow and ice from `ground-material-behaviour` under each wheel. Use its values unchanged:

|Ground|Dry, wet grip|Added drag|Loose|Bar tremble|
|---|---|---|---|---|
|asphalt, bike lane|1.00, 0.75|0|0|none|
|concrete, pavers|0.95, 0.70|0|0|1 mm, one pulse per 0.20 m of pavers|
|stone dust, the Laurel Trail|0.75, 0.62|0.008|0.5|1 mm at 14 Hz|
|gravel|0.65, 0.58|0.018|1|2 mm at 14 Hz|
|grass|0.55, 0.38|0.038|0.2|1.5 mm at 6 Hz|
|wood deck|0.80, 0.45|0.003|0|1 mm, one pulse per 0.14 m|
|5 cm snow; ice; wet ice|0.30; 0.12; 0.08|0.028; 0; 0|0|1 mm; none; none|

Trembles are chosen and scale with min(1, v / 5 m/s). A painted bike lane rides like asphalt. `read().way` says which way it is on: `road`, `lane`, `trail`, `path`, `sidewalk` or `off`. Side slope pulls with g sin(slope) and uses up grip. Water deeper than 0.25 m adds 0.10 of drag. At 0.50 m the bicycle stops, the rider dismounts and the swimming or wading owner takes over.

### Rider pose

The feet stay on the pedals and the hands on the bars at every distance.

- **Crank.** Angle advances 2π per gear length while pedalling, and the crank arm is 0.15 m, as in the mesh. While coasting it stops, then levels within 0.4 s. It is level for braking, crouching and flight. Coasting beyond 12° of lean, the inside pedal is up. Beyond 25° pedalling stops (chosen; this mesh's pedal touches the ground at about 37°).
- **Saddle.** Set the hip joint 0.80 m from the lower pedal axle, with at least 25° of knee bend.
- **Trunk from vertical.** Easy: `road` 42°, `hybrid` 20°, `cargo` 12°. Hard adds 8° over 0.4 s.
- **Standing.** With hard effort below half the reference speed the rider rises 0.10 m and sways 5° against each stroke. They sit within 0.4 s above it.
- **Lean.** Hips and trunk follow the frame. The head stays within 10° of level and looks 1.2 s ahead along the path.
- **Front brake.** Arms straighten and hips move back 0.12 m as the rear lifts.

All pose values are chosen from normal bicycle fit.

### Camera and sound

The camera looks at a point 1.6 m above the ground under the bicycle from 4.2 m away, pitch 0.31, 55° field of view, so the lens is about 2.9 m up. One second after the last look input it turns behind the bicycle at 2.5 per second. It ignores lean, rear lift and trembles. Values are chosen.

|Sound|Rule|
|---|---|
|Freewheel|36 ticks per wheel turn while not driving. At 20 km/h with R = 0.350 m: 5.56 / 2.199 × 36 = 91 per second|
|Chain|a soft whirr at cadence, only while driving|
|Gear change|one click at the start of each change|
|Tyres|the ground's rolling sound, level rising with speed to 35 km/h|
|Brakes|a rub from 0.1 g; with wet rim brakes, a squeal for the first 0.6 s|
|Skid|a loop while a wheel is locked above 1 m/s, silent on ice except a scrape|
|Wind|starts at 15 km/h of air speed and is full at 45|
|Hop, landing, curb, crash|one hit each, scaled by speed|

### Condition and load inputs

`condition` holds `flatFront`, `flatRear`, `brakeFront`, `brakeRear`, `gearJam`, `chainOff` and `wheelTrue`. A flat adds 0.02 to that wheel's rolling coefficient and cuts the largest lean to 60%. Brake values from 0 to 1 scale each wheel's demand. A jammed gear never changes. With the chain off the pedals spin without drive. `wheelTrue` from 0 to 1 draws up to 6 mm of wobble and removes up to 20% of rim braking. All are chosen and default to sound. Load is 0 to 100 kg with its own height; it raises M and moves the centre of gravity by weighted average.

An `assist` field `{watts, fadeFrom, fadeTo, throttle}` adds power that falls to zero between two speeds. The three rows have none.

### Values to confirm from footage

Count these in GTA V bicycle footage at a stated frame rate: the first push to the first full crank turn, full-lean time at sprint speed, both-brakes stopping time, the front-brake press that throws the rider, hop press to wheels up, hop flight, and crash to standing. Change a chosen timing only if the game differs by more than 25% and the change breaks no check.

## States and edge cases

|State|Enters|Leaves|
|---|---|---|
|`parked`|locked, on a stand or leaning; no model runs|mounting|
|`standing`|foot down, under 0.8 m/s|W to `riding`, dismount|
|`riding`|drive, coast, brake, skid|slow to `standing`, hop to `crouch`, edge to `air`|
|`crouch`|Space down|release to `air`, brake or fall to `riding`|
|`air`|both wheels off|landing to `riding`, or `fallen`|
|`fallen`|crash|picked up to `standing`|

**Hop timeline from one press.** Press: `hop-start`, crouch begins. Hold: height grows until 0.45 s. Release: height becomes final. After 0.08 s: `takeoff`, the first moment other items can see the hop. Landing: `land` with vertical speed, distance and time in the air. Cancel by brake, crash or blur: `hop-cancel` and no takeoff. A mistimed wheel uses the curb rule with whatever height it has. A second press during a crouch does nothing.

**Interruptions**

- Window blur, menu, phone or a lost pointer clears the control record. The bicycle coasts and its rider puts a foot down when it slows. Today it stops dead.
- Pausing the game stops the model. Step only from `ctx.physics.bodies.beforeStep`, so the model takes exactly the solver's steps. `src/main.ts` limits a frame to 0.084 s, about 10 steps; a lower limit here would lose time against the bodies.
- Teleport, fast travel and arrest remove the rider first with reason `moved`. `go()` in `src/main.ts` calls `cycles.recover()` today, which sends the bicycle to the bay; Milestone 9 replaces that call. The bicycle stays where it was, standing on its stand if under 3 m/s, otherwise as a crash.
- Being hit by a car uses the impact rule with the car's speed. If a person grabs or tackles the rider, the caller sends `eject(reason, impulse)`.
- If the ground under a wheel has not loaded, use the last contact plane for up to 0.5 s. Then hold the bicycle still with its rider until the ground arrives.
- A closed door or a doorway narrower than bar width plus 0.10 m is a wall. Glass is a wall unless its owner reports that it broke.

**Failure and restart.** If a body, rider pose or fall request is refused, undo everything already taken in the same step. The bicycle becomes `standing` and the rider stands 0.6 m to its left, or at the nearest clear point within 2 m. Two riders cannot claim one bicycle: the first accepted token wins.

This item cannot fail alone at startup. An error in any `setup` rolls back every feature and stops the game loading, so never throw there for a missing optional asset or a bad saved pose: report it and use the bay. An error in `update` releases this item and everything that requires it. Its cleanup leaves ridden bicycles as plain fixed ones with their riders beside them and removes listeners, sounds, bodies and layers. `walk.things.stop()` and `restart()` act on all features, and nobody can walk between the two. Drop loads that finish after a stop.

**Saved.** `Cycles.save()` already runs on `pagehide` and about every 0.5 s during a lease. Add the rental's pose, state, gear, load, condition and odometer to it; other bicycles save the same fields and their owner through `vehicle-framework` once it exists. Do not save lean, skid or hop. A reload starts the player at the game's first place, as today. A bicycle saved while ridden stands upright on its stand and still at the saved place; a fallen one lies where it lay. If the saved place is blocked or not finite, use the bay. Bicycles made by `bikeLab` are never saved.

**Weather and season.** Rain changes grip and wet braking through the ground sample. Snow deeper than 0.20 m holds the bicycle to 1 m/s. Wind acts at all times outdoors.

## Interfaces

### Provided

Code goes in `src/things/bicycle-riding/`: `model.ts` for the pure model, `rows.ts`, `ride.ts` for bodies and contact, `pose.ts`, `lab.ts` and `thing.ts`. Bench and browser checks go in `tools/things/bicycle-riding/`. `ctx.get('bicycle-riding')` returns:

- `register(id, row)` and `row(id)`: accept or refuse a row, with a reason. An unknown row, ground kind, condition name or control field is refused by name, never ignored.
- `mount(handle, actor)` returning `{ok, token}` or a reason, `dismount(token)`, `eject(token, reason, impulse)`.
- `control(token, record)`: the only way to ride. The record stays in force until replaced. One older than 0.5 s of game time becomes a coast.
- `follow(token, line, speed)`: a helper that writes a control record each update to stay on a line. With e metres right of the line and ψe the heading error to the right, steer = clamp(−(1.6 × v × ψe + 0.64 × e) / a_max, −1, 1), where a_max is the largest a* at this speed, min(0.95 v² tan δmax / L, g tan φlimit). In the prototype all rows, started 0.5 m off a line at 8 to 30 km/h, stayed within 0.01 m of it after 8 s. It pedals below the wanted speed, coasts within 1 km/h above it and brakes beyond that.
- `read(handle)`: a frozen record of row, state, pose, speed, lean, turn rate, bar angle, tail, lift, gear, cadence, effort, wheel locks, height of each wheel, ground, `way`, odometer, load and condition.
- `setLoad`, `setCondition`, `setAirFactor`.
- `cruise(row, effort, grade, ground, wind)`: the steady speed from the same equations, for travel off screen.
- `subscribe(fn)`: `mounted`, `dismounted`, `shift`, `skid-start`, `skid-end`, `hop-start`, `hop-cancel`, `takeoff`, `land`, `jolt`, `bump`, `crash`. Each has the bicycle id, actor id, time, place and speed. `jolt` reports any body acceleration above 2 g. Queue events and send them after the update's last step, so a slow listener cannot delay a step. A listener that throws is reported once and removed.

What each dependent takes:

|Item|Hook|
|---|---|
|`bike-and-scooter-mounting`|`mount`, `dismount`, `read`. It owns getting on and off, walking and carrying the bicycle. At or below 2 m/s it steps off. Above that it calls `eject` with `bail`|
|`bicycle-family`|`register`, tyre grip factors including studs, meshes|
|`cyclist-traffic-behaviour`|`control` or `follow`, `read`, crash events, and `signal: 'left' or 'right'` in the record. A signal takes one hand off, halves steer and uses the rear brake only|
|`commute-mode-choice`, off-screen simulation|`cruise`|
|`sport-cycling`, `sport-triathlon`|odometer, speed, wind, `setAirFactor`|
|`sport-bmx-pump-track`|`takeoff`, `land`, `crash`, and true slopes under each wheel|
|`job-food-delivery-courier`|`setLoad`, `jolt`|
|`job-bike-mechanic`, `quest-fix-it`|`setCondition`|
|`quest-stolen-bike`|the same vehicle id through riding, crash and save|
|shared and personal e-scooters and e-bikes|`register` with `assist`; a speed cap inside `assist`|

### Used

|Item|Use|If it is not built|
|---|---|---|
|`physics-and-ragdoll`|`ctx.physics.bodies`: a `driven` body moved with `drive` from its present pose each step, `sweep` for contact, `release` for the crash. A driven body has infinite mass to the solver, so filter out its contacts with people and free bodies and apply this item's impulse with `impulseAt` (free bodies only) or `knockDown`. Leave the bicycle's own line in `phys.vehicles` out of its sweep|built. A lab reset makes a new service, so attach listeners again|
|`vehicle-framework`|identity, sockets for saddle, bars, pedals and wheels, saved pose, mount as a passage with no doors|a small local table with the same handle shape, saved with `city.data.cycles`|
|`character-animation`|`setTargets` for the hands. It moves arms only, so `pose.ts` places hips, trunk and feet directly, as `Cycles.player` does today|built|
|`player-activity-state`|`sync('transport', {support: {role: 'rider', id}})`, sent by `reconcile` in `src/main.ts` from the mounted flag. There is no body `riding`. Its `exit` rule refuses above 0.55 m/s; Milestone 9 raises that to 2 m/s for bicycle ids only|built|
|`ground-material-behaviour`|`at(contact)` per wheel gives `kind`, `tyre`, `drag`, `loose`, `wetness`, `snowDepthM` and `ice`; use `tyre` as the finished grip and `pavement()` in `physics-and-ragdoll/road.ts` for height and normal. Its tyre events cover cars only, so this item sends its own skid events|built|
|`player-ragdoll-and-get-up`|`requestFall(event)` with its full event: actor, source, episode, step, reason, contact point and incoming velocity|`bindRig`, then `knockDown(rig, undefined, true, velocity)`. The player gets up after at most about 1.65 s of support|
|`wind-field`, `audio-system`|wind vector; sounds|built|
|`third-person-camera`|a vehicle view request|set distance and yaw on `Chase` as `src/cycles.ts` does|
|`touch-hud-layout`|`register` with role `auxiliary`, mode `body`, mark `brake`, binding `KeyQ` and a localized name; a `cancel` releases the brake|built|

At a crash, this item decides that the rider falls and the fall owner decides how. While mounted, this item alone moves the player. `rules-of-the-road` treats a mounted bicycle as a vehicle and a walked one as a pedestrian.

**Input change.** Add an optional `bike` record to `Input` in `src/physics.ts`, filled in `Controls.tick` from W, S, A, D, Shift, Q, Space and the stick, only while the role is `rider`. Key Q has no use today. `src/main.ts` passes the input through `city.satchels.movement`, which can return a new object without extra fields, so take `bike` from the result of `controls.tick`. Nothing clears `input.jump` while riding, because `Walker` does not run, so clear it each step or the player jumps on dismounting.

### Existing code

Keep `poseBike` in `src/cycle-parking.ts`, the rack bikes, locks, bike cage, `cycle-solids.ts`, `public/cycles.glb` and `tools/cycle-models.py`. Keep the motorcycle in `src/cycles.ts`, with its rail routes, purchase, pump, helmet and passenger, until `motorcycle-riding` replaces it.

|Today in `Cycles`, vehicle 0|New owner|
|---|---|
|route following, `segment`, `offset`, `lateral`, 5.55, 3 and 1.66 m/s|deleted for the bicycle; replaced by `ride.ts`|
|lean, wheel, crank and rider pose|`pose.ts`, using the same mesh and sockets|
|blocked check and "Yield"|curb and impact rules|
|R to rent, R for the helmet, R to mount, R to dismount; F to return|stay in `Cycles`, with its panel labels. Today R while moving stops the bicycle dead, and R away from a route end calls `recover()`; both become a dismount in place. "Near" means within 2.45 m of the bicycle's current place. Dismount works at or below 2 m/s. Return works with the bicycle within 1.5 m of the bay, not today's 0.25 m|
|`arrived` at the route end|dropped. A rental may stop anywhere and is charged until it is returned|
|`distance`|trip odometer since mounting|
|`charge`, −0.003 per metre|the rental uses `hybrid` with `assist {watts: 100, fadeFrom: 18, fadeTo: 22 km/h}`, chosen to keep today's 20 km/h. Charge falls only while assist is pushing. At zero it is a plain hybrid|
|`recover()`|returns the bicycle to the bay, only when called|
|speed 0 on blur|coasts|

Callers in `src/main.ts` to update: creation at 315–324, `life.permits` at 346, activity sync at 353, `moving` at 366, `free` at 416, `refreshText` at 686, the step at 790, `junction(city)?.contact` at 841, `cancel` on arrest at 851, `resetPose` at 917, `draw` at 941, `recover` at 1048 and the QA getter at 1327. `walk.bikeLab` needs its own getter beside `bodyLab` at 1277. `src/things/economy/city.ts` and `src/things/inventory-and-ownership/providers.ts` also use the rental. The step at 790 must hand a mounted bicycle to this item before `cycles.step`, and this item must then advance `p.elapsed`, which sets the fee. Rental money, `lease` and `debt` keep their fields in `city.data.cycles` under `waterloo.city.1`. Add an optional `pose`. A save without it puts the bicycle at the bay.

Tests to change:

- `tests/cycle-ride.mjs`: bicycle lines about `distance`, `arrived`, `lateral` and zero speed on blur use the new rules. Its money total, 599725, includes a fee for five started minutes, so give the new ride a fixed length and recompute it. Every motorcycle line stays. `npm test` does not run this browser script.
- `tests/cycle-contact.mjs`: its two bicycle rows move to this item's bench. `tests/cycle-geometry.mjs` has only motorcycle cases and stays.
- `legacy.mjs` in `tools/things/economy`, `owners.mjs` in `tools/things/player-activity-state` and `coverage.mjs` in `tools/things/inventory-and-ownership` use the rental: keep them green. Add the new label to `writers.json` in `tools/things/localized-text-system`.
- `racks`, `bike-cage`, `junction-control-and-signal-timing` and `subtitles-and-captions` stay green unchanged.
- `owners.ts` in `character-animation` replays `Cycles.prototype.player` for the motorcycle, so keep that method. It and `anchors.ts` in `night-light-rendering` keep their socket names.

### QA control

`walk.bikeLab` exists only with `?qa` on localhost and works on top of `walk.bodyLab`. None of it exists today; Milestone 1 delivers all of it. While the body lab is active, `src/main.ts` returns before controls, camera, avatar pose, sound and streaming, so `bikeLab` must run each itself.

- `place({id, row, at, yaw, speed, seat, load})`: `at` is east, up and south of the reset origin. `seat: 'player'` or `'resident'`. Rows use the hybrid mesh, scaled to the wheelbase, until `bicycle-family` supplies others.
- `script(id, [[from, to, record]])`, in seconds, and `follow(id, line, speed)`.
- `ground({kind, wetness, snowDepthM, ice}, {from})`: replaces the sampled ground values from a script time, keeping real heights. `wind([x, z])`.
- `box({id, at, half, mass})`: a fixed or free box. `resident(east, south)` from `bodyLab` supplies one person and no more. `riders(count, rows, spacing)` makes seated residents for crowds.
- `trace(id)`: one `read` per step and all events.
- `view(position, target, fov)`: renders one frame from a separate camera.
- `live(true)`: runs `controls.tick` inside the lab.
- `refuseFall()`: refuses the next fall request once. `cost(false)`: stops this item's step, pose and marks while everything stays drawn.
- `bench(row, options)` in Node with the same model, and `clear()`. Every method refuses an unknown name.

It empties the traffic walls left in `phys.vehicles` after each reset, as `vehicle-handling-physics` found necessary.

## Coverage

Bicycles work on every surface that a person can walk on, with no placement data. Counts are from `public/assets/campus.json`, dated 13 December 2026.

|Way|Lines|Length|
|---|---|---|
|Bicycle ways, all|151|21,500 m|
|– asphalt; concrete|96; 44|16,717 m; 3,250 m|
|– compacted, the Laurel Trail|1|1,400 m|
|– paving stones; boardwalk; no surface given|2; 1; 7|24 m; 34 m; 74 m|
|Asphalt roads|628|56,432 m|
|Unpaved foot paths (compacted, dirt, ground, gravel, fine gravel, grass, unpaved, sand)|142|9,715 m|
|Painted cycle lines|264, of which 178 solid|22,916 m|
|Bike lane symbols|191|–|
|Curb lines to hop|2,658|–|

A way with no surface given uses whatever the ground service returns there.

|Bicycle|Count today|Row|
|---|---|---|
|Rental at the plaza bay|1|`hybrid` with assist|
|Bicycles in racks|109 registered|`hybrid`, parked, until `bicycle-family` assigns types|
|Resident cyclists|0 live|whatever row their bicycle has, once `cyclist-traffic-behaviour` puts them on the road|

Rack bicycles cost nothing while parked. `bike-locks-and-theft` decides which may be taken.

## Art direction

Use the bicycle in `public/cycles.glb` and the parked model in `public/assets/racks.glb`. `bicycle-family` owns new shapes, paint and wear.

- **Silhouette.** From behind, the frame, trunk and wheels tilt together and the head stays level. From the side, one knee is high and one low while pedalling.
- **Contact.** Each tyre meets the ground within 1 cm. Hands and feet stay within 0.5 cm of grips and pedals, the limit in `character-animation`.
- **Skid mark.** A strip as wide as the tyre, 25 to 47 mm, laid on the road surface while a wheel is locked on asphalt or concrete. Colour is the ground darkened by 35% with a soft edge; on gravel and grass, a scuffed track. It fades over 180 s. Pool 64 strips of 32 segments: 64 × 32 × 2 = 4,096 triangles, one draw call, and no texture.
- **Dust and spray.** On gravel, up to 6 small puffs a second above 15 km/h, and 20 for a skid. In rain, a thin line of spray behind the rear wheel. Use the existing particle material, with at most 200 particles.
- **Distance.** Legs, wheels, lean and bars move at every distance at which the bicycle is drawn. Beyond 40 m, sample the ground once per frame, not each step. Check 26 compares the two.
- **Budget.** At most 2 added draw calls, 6,000 added triangles and 0 MB of texture memory for the whole item. With 40 riding residents and the player the item takes at most 0.6 ms of median frame time on Ralph (chosen, never measured in the game). The bare model took 0.23 ms per 60 Hz update for 60 bicycles in Node here, without contact or posing.
- **Reference.** Render beside the parked bicycle at the plaza bay, posed by `poseBike`.

## Milestones

```json
[
 {"title":"Two-wheel model, rows, bench and QA control","goal":"Deliver the pure model with three rows, the Node bench that reproduces the results table, and walk.bikeLab, shown by a seated bicycle that rolls freely over real ground."},
 {"title":"Pedalling, gears, coasting and the rider's body","goal":"Drive the bicycle with W and Shift, change gears, coast with a ticking hub, put a foot down at rest, and keep hands and feet on the bicycle throughout."},
 {"title":"Steering, lean and camera","goal":"Turn by leaning with a brief countersteer, tight at walking pace and wide at speed, with the bars, rider and following camera to match."},
 {"title":"Brakes, skids and going over the bars","goal":"Stop with both brakes, lock and swing the rear wheel, lift the rear with the front brake, and leave skid marks and sound."},
 {"title":"Bike lanes, gravel, grass, wet road, snow and ice","goal":"Take grip, drag and tremble from the ground under each wheel, and let slope and wind act on the bicycle."},
 {"title":"Bunny hop, curbs and drops","goal":"Charge and release a hop, clear or clip real curbs, ride off edges and land with the right result."},
 {"title":"Impacts, crashes and recovery","goal":"Hit walls, people and cars with a result for both bodies, separate rider and bicycle in a crash, and let the player get up and ride again."},
 {"title":"Residents on the same model","goal":"Put residents on bicycles through the same control record and line helper, with many riders at once inside the frame budget and no visible loss at distance."},
 {"title":"Free riding across the whole map","goal":"Take the plaza rental off its rail, keep its rental and save rules, and prove riding on every kind of road, lane, trail and path on the map."}
]
```

## Acceptance checks

**Places**, given as `bodyLab.reset([x, z, yaw, pitch], 138)` with pitch 0.31. Heights, surface kinds and clearance for 1.5 m each side come from the game's own terrain and collision modules run in Node; all were visited in the game at d59661e5, where the views below are clear.

- LOT: x −20, z −952, yaw −1.5708, facing east on asphalt. The rectangle x −20 to 51, z −970 to −900 is clear; parked cars and concrete lie outside it. The ground falls from 8.00 to 7.58 m over the first 30 m. LOT-WIDE: `view([14, 34, −900], [14, 0, −945], 55)`.
- LANE: x −1223.92, z −85.99, yaw −1.1157, in the eastbound bike lane of Columbia Street West. Heights stay between 3.89 and 4.27 m for 117 m. No curb crosses the first 400 m. Mapped posts stand about 1.1 m to the right, at 66 and 172 m. LANE-WIDE: `view([−1211, 42, −139], [−1192, 3, −100], 60)`, which frames the first 72 m above the trees.
- HILL: x 705.8, z −758.2, yaw 2.0592, rising 7%. HILL-SIDE: `view([708, 18, −741], [699.4, 12.3, −754.8], 55)`, which frames the first 14.4 m.
- CROSS: x −1035.3, z −198.7, yaw −2.6865. Three curb stones cross this line squarely, each about 0.2 m wide and falling back on its far side: at 6.20 to 6.46 m (0.140 m high, grass median behind it), 10.82 to 11.10 m (0.141 m, road behind it) and 19.62 to 19.88 m (0.137 m, grass behind it). The approach climbs 0.17 m. CROSS-WIDE: `view([−1025, 8, −186.4], [−1031, 5.2, −191.4], 55)`.
- TRAIL: x −161.10, z −829.98, yaw −2.8066, on the asphalt Laurel Trail, straight for 118 m, falling about 0.6%.
- F: x 588.2, z 172.3, yaw 0, soccer pitch grass with a 1.4% slope. F-SIDE: `view([600, 8, 185], [588, −2, 170], 55)`.

**Every check** opens `?qa` in the headless Chrome setup of `tools/things/physics-and-ragdoll/check.mjs` at 960 × 600, scale 1. That setup and `bodyLab` exist; `bikeLab` comes with Milestone 1. Give each capture case `when: '2026-06-16T12:00:00-04:00'` and `seed: 138`, because the reset sets only Clear sky, 12:00 and the harness seed, not the date. It hides live residents and traffic. Checks 28 to 30 run in the ordinary game with the lab off. Unless the check says otherwise the ground is dry asphalt, set with `ground`, and `wind([0, 0])`. Place the bicycle at the origin with `seat: 'player'` facing the reset yaw. Script time 0 is the first step after all bicycle and rider assets have loaded. Advance with `bodyLab.advance(seconds, 60)`. CHASE is the riding camera with no look input. Bicycle distance is measured at the midpoint between the wheels. The scaled `road` and `cargo` meshes are exempt from the 1 cm tyre and 0.5 cm hand and foot limits until `bicycle-family` supplies theirs. Tolerance is ±5% on the bench and ±10% in the game unless stated. The model has no random draws. Before Milestone 7, a crash sends its event, stops the bicycle and stands the player beside it.

1. Milestone 1, bench in Node. `bench` for all three rows reproduces every number in the results table within 5%. Take hard top speeds after 120 s.
2. Milestone 1, player view. LOT, CHASE, `hybrid` placed at 20 km/h with no input for 2 s. It rolls straight east, the wheels turn 1 / 0.350 rad per metre, both tyres stay within 1 cm of the ground and the rider sits on the saddle.
3. Milestone 1, wide view. HILL, HILL-SIDE, `road` placed at 15 km/h with no input for 1 s. It slows by about g × 0.07 = 0.69 m/s² plus about 0.07 of drag, from 4.17 to 3.41 m/s, and its frame sits 4.0° nose up within 0.5°.
4. Milestone 1, edge case. `register` refuses copies of `road` with falling gears, a NaN mass and b = 1.2 m, each with a reason. `place` with an unknown row and `ground` with kind `lava` are refused by name. While the bicycle of check 2 rolls, call `walk.things.stop()` and then `walk.things.restart()`, which act on every feature. No error appears, no bicycle, sound or listener of the lab is left, the player can walk with W, and after a new `reset` check 2 passes again.
5. Milestone 2, player view. LOT, CHASE, `live(true)`, `road`. Hold Shift + W from 0 to 5 s with real key events. Speed is 12.6 km/h at 2 s and 22.8 at 5 s, after 19 m, in gear 4. The rider stands at first and sits by about 4 s, past 17.5 km/h. The feet stay on the pedals.
6. Milestone 2, wide view. LANE, LANE-WIDE, `road`, hard for 20 s. It reaches 29.0 km/h and 54 m at 10 s, and 31.5 km/h and 139 m at 20 s, inside the lane. The lens shows the first 72 m and `trace` gives the rest. `cargo` with the same script reaches 16.1 and 17.6 km/h.
7. Milestone 2, coasting. LOT, CHASE, `hybrid` at 20 km/h, no input. The crank stops, level within 0.4 s. The hub ticks 91 times a second at the start, within 5, counted from the sound events. After 5 s hold S. Within 0.30 s of slowing below 0.8 m/s one foot touches the ground.
8. Milestone 2, edge case. HILL, HILL-SIDE, `road` at rest, no input for 5 s: it moves less than 1 cm. Hold W for 10 s: 9.7 km/h after 14.4 m. With Shift + W for 5 s: 14.5 km/h after 11 m.
9. Milestone 3, player view. LOT, CHASE, `road` at 25 km/h, D from 0 to 1 s. The bars first point left and the heading swings up to 2.2° left, crosses zero at about 0.37 s and then turns right. The frame leans right before the heading does. The camera stays level.
10. Milestone 3, wide view. LOT, LOT-WIDE, 15 km/h, D for 2 s, one run per row. On LOT's slope `road` turns 163° and ends 4.6 m to the right and 2.2 m ahead of its start. `hybrid` turns 143° and ends 4.7 m right and 3.3 m ahead. `cargo` turns 82° and ends 3.5 m right and 6.4 m ahead. Allow 0.5 m. Leans reach 35°, 32° and 22°.
11. Milestone 3, edge case. LOT, LOT-WIDE, `road` at 25 km/h, alternating A and D every 0.5 s for 6 s with W held. It never falls and lean stays under 36°. In the bench, repeat at 10, 15 and 35 km/h with half periods of 0.5, 1.0 and 1.5 s: no crash.
12. Milestone 4, player view. LOT, CHASE, 25 km/h, S held. `road` stops in 5.6 m and 1.6 s, `hybrid` in 5.5 m and `cargo` in 5.3 m. No wheel locks and the rear never lifts. Each ends with a foot down.
13. Milestone 4, wide view. LOT, LOT-WIDE, `road` at 25 km/h, Shift + S with D for 0.6 s, then nothing. The tail reaches 30° and one dark mark is visible from the start of the lock to its end. By 2.0 s the bicycle has turned 70 to 90°, is upright and has not fallen.
14. Milestone 4, edge case. LOT, `view([−14, 9, −946], [−16, 8, −952], 40)`, `road` at 25 km/h. Q for 0.5 s lifts the rear between 9 and 16° and it drops back. Q held crashes "over" at 1.05 s, within 0.1 s, just after the bicycle has stopped. `cargo` from 15 km/h with Q held never lifts and stops in 1.9 m. The fall itself is checks 22 to 24.
15. Milestone 5, player view. TRAIL, CHASE, `hybrid`, ground `stoneDust`, hard for 10 s: 23.2 km/h after 45 m. The bars tremble by about 1 mm and the trail sound plays. With `gravel` it reaches 22.1 km/h after 43 m.
16. Milestone 5, wide view. LOT, LOT-WIDE, `hybrid` at 20 km/h, S held, one run each with dry asphalt, wetness 1, `gravel` and `ice: 1`. On LOT's downslope it stops in 3.6, 4.1, 3.7 and 16.4 m, longer than on the level.
17. Milestone 5, edge case. LOT, LOT-WIDE, 20 km/h, D held, `ground` changing to ice at 1.0 s. `road`, `hybrid` and `cargo` crash "slide" at 1.36, 1.40 and 1.57 s, within 0.1 s. Repeat with ice from the start: none falls in 3 s and lean stays at 5.5° within 1°.
18. Milestone 5, bench. `hybrid` with hard effort into a 20 km/h headwind settles at 20.5 km/h, where 281 W of resistance meets 220 × 0.96 × 1.34 = 283 W of drive.
19. Milestone 6, player view and wide view. CROSS, `hybrid` at 20 km/h, Space down from 0.41 to 0.86 s, recorded in CHASE and in CROSS-WIDE. Take-off is at 0.94 s. A full hop keeps the front wheel above 0.14 m from 1.010 to 1.348 s, and it crosses the first stone from about 1.07 to 1.11 s. The rear is above it from 1.044 to 1.382 s and crosses from about 1.285 to 1.33 s. Both clear the stone, no `bump` event is sent and the bicycle lands on the grass median. End at 1.8 s, before the second stone.
20. Milestone 6, edge case. CROSS, CROSS-WIDE, `hybrid` at 25 km/h, Space down from 0.55 to 1.00 s: the front wheel meets the stone during the crouch, at about 0.85 s and 6.5 m/s. 6.5 × 0.14 / 0.35 = 2.6 is above 2.2, so it crashes "curb". Without a hop from 12 km/h it arrives at about 2.7 m/s, because the approach climbs, and rides up. Once both wheels have climbed it keeps (1 − 0.14 / 0.70)² = 64% of that, about 6.2 km/h, within 15%. Pressing S during a crouch gives `hop-cancel` and no `takeoff`.
21. Milestone 6, bench. Full and tap hops give flights of 0.53 and 0.36 s for `road`, 0.48 and 0.34 s for `hybrid`, and 0.26 and 0.18 s for `cargo`. A 1.0 m drop lands at √(2 × 9.81 × 1.0) = 4.43 m/s and keeps 80% of speed. A 2.0 m drop lands at 6.26 m/s and crashes "landing".
22. Milestone 7, player view. LOT, CHASE, `box` fixed at 6 m ahead, half size (1, 1, 1) m. `hybrid` at 15 km/h with no input hits it at about 4.2 m/s. 1.1 × 4.2 = 4.6 is above 3.0, so it crashes "impact". Rider and bicycle separate, both start within 1% of their speed before contact, and neither enters the box by more than 2 cm. With `live(true)` the player stands again, mounts through `mount` and rides 5 m with no lasting slowdown. At 8 km/h it arrives at about 2.4 m/s downhill and the change is 1.1 × 2.4 = 2.6 m/s, so it stops, foot down.
23. Milestone 7, wide view. LOT, `view([−12, 12, −940], [−12, 8, −952], 55)`, `resident(8, 0)`, `hybrid`, no input. From 15 km/h it arrives at about 4.2 m/s, the rider changes by 0.502 × 4.2 = 2.1 m/s and stays up, and the event reports 0.598 × 4.2 × 75 = 190 N·s on the person. That is under 240, so the person stays standing. From 25 km/h it arrives at about 6.9 m/s, 0.502 × 6.9 = 3.5 is above 3.0, and the rider falls. The person receives 0.598 × 6.9 × 75 = 309 N·s and falls once.
24. Milestone 7, edge case. Repeat check 17 for `hybrid` after `refuseFall()`. The rider stands within 2 m, the bicycle stands, the player can walk, and there is one `crash` event. Without the refusal, the bicycle stops within 5 m, lies on its side and can be mounted.
25. Milestone 8, player view and wide view. LANE, `seat: 'resident'`, `hybrid`, `follow` along the LANE line at 17 km/h for 15 s, seen with `view([−1226, 6, −80], [−1215, 4.5, −90], 55)` and from LANE-WIDE. It holds 17 km/h within 1 after 6 s and stays within 0.25 m of the line. It covers about 71 m, all framed. Replay its control records with `seat: 'player'`: position differs by less than 1 mm at every step.
26. Milestone 8, edge case and reduced detail. The rider of check 25 at 8 s, seen from 45 m behind with `view`. Capture it with normal ground sampling and, after a new reset with the same script, with sampling forced at every step. No more than 0.1% of pixels may differ by more than 3 levels out of 255.
27. Milestone 8, performance. LANE, CHASE, player on `road` at the start and `riders(40, 2, 5.5)` ahead: two rows of 20, one on the lane line and one 1.2 m to its left, all following the lane line at 17 km/h. After 5 s of warm-up measure 600 frames with the item on, then 600 frames from the same place with `cost(false)`, which leaves every bicycle and rider drawn and still, in one session on Ralph. No bicycle crowd has been timed. Today the empty view takes 36.7 ms per update on another Mac, so record the still view first. The median rises by at most 0.6 ms, draw calls by at most 2 and triangles by at most 6,000. Report the 95th percentile.
28. Milestone 9, player view. The ordinary game, `walk.go(254.153, −244.229, −2.64, 0.31)`, at least $1.00 and no lease. Stand with nobody within 0.75 m of the bicycle. Press R to rent, R for the helmet and R to mount. Ride with W, A and D off the old route onto the plaza paving, easing left at the start: something solid stands 1.5 m to the right for the first 2.75 m, and there are posts from 13 m ahead. Dismount with R 20 m away: the bicycle stays there. Ride back within 1.5 m of the bay, dismount and press F. The charge is $1.00 plus $0.35 for each minute started. Motorcycle steps in `tests/cycle-ride.mjs` pass.
29. Milestone 9, wide view. With sampled ground, ride `hybrid` for 30 m with `follow` at 15 km/h on one line of each kind: asphalt road, asphalt bicycle way, concrete bicycle way, Laurel Trail, boardwalk, paving stones, gravel path, dirt path and grass path. Pick the longest line of each kind in `campus.json` that `insideWorld` in `src/geo.ts` accepts, and ride the 30 m centred on its midpoint, or all of it if shorter. Follow the line's points, because the boardwalk curves over water. Move past any point that `phys.blocked` reports, and list each place. Photograph each at its middle from 10 m aside and 5 m up. No bicycle stops, falls or floats, `way` is right, and the report lists each ground kind.
30. Milestone 9, edge case. Reload the page while riding the rental 30 m from the bay. The player starts at the game's first place, on foot. Reach the bicycle with `walk.go`: it is upright, still and within 0.1 m of its saved place, and the lease continues. Mount, stop, and call `walk.go` to another place: the bicycle stays where it was, not at the bay. A save from before this item loads with the bicycle at the bay. Blur the window at 15 km/h: the bicycle coasts and a foot goes down.

## Out of scope

- Getting on and off, walking, carrying and leaning a bicycle on a wall: `bike-and-scooter-mounting`. Until then, R in `Cycles`.
- Bicycle types, meshes, wear, lights, bells, baskets and studded tyres: `bicycle-family` and `vehicle-lights`.
- Resident routes, signalling, filtering, sidewalk riding and dooring: `cyclist-traffic-behaviour`. Legal duties: `rules-of-the-road`.
- Lane and trail geometry and paint: `bike-lanes-and-cycle-tracks`, `multi-use-trails` and `lane-and-road-markings`. Curb shapes: `curbs-and-gutters`.
- Ground grip values: `ground-material-behaviour`. Winter tyre values: `winter-driving-traction` and `bicycle-family`.
- Falling and getting up: `player-ragdoll-and-get-up`. Injury: `damage-model`.
- Motorcycles: `motorcycle-riding`. Scooters and e-bikes: `shared-e-scooters-and-e-bikes` and `personal-e-scooters-and-e-bikes`.
- Locks and theft: `bike-locks-and-theft`. Repairs: `job-bike-mechanic` and `quest-fix-it`.
- Air tricks, stair grinds, no-hands riding and tram-rail grooves.
