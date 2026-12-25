# Trailers and towing hitches

## Summary

Five kinds of trailer exist as real, separate vehicles: an open utility trailer, an enclosed cargo trailer, a boat trailer, a snowmobile trailer and an open car hauler. The player backs a vehicle with a tow ball up to a trailer, the coupler drops on by itself, and holding H lets it go. A hitched trailer pulls, pushes and swings the tow vehicle through one joint, so it lengthens braking, sways when loaded tail-heavy, and folds when the player reverses carelessly or slides on ice. The hauler carries a real car driven up its ramps, and where that car stands decides whether the pair is stable. Landscapers, movers and cottagers tow the same trailers in traffic at fitting hours and seasons, and 27 trailers stand in surveyed driveways. Everything is built on the physics solver and on the tyre model of `vehicle-handling-physics`.

## References

Looked up on 24 December 2026; entries seen only as search extracts say so. No video was played and the game was not run. No timing below was counted from footage: such feel values are marked "chosen" and listed at the end of Behaviour and numbers.

- [Darling, Tilley and Gao, "An experimental investigation of car-trailer high-speed stability"](https://purehost.bath.ac.uk/ws/portalfiles/portal/147993632/JAUTO981.pdf), University of Bath, 2009, full text read. About 600 road tests with an 877 kg trailer, 3.77 m from hitch to axle. Take four facts: damping falls as speed rises; a nose mass under 2% puts the zero-damping speed below 60 mph (97 km/h); the gain from more nose mass fades above 6 to 7%; yaw inertia matters far more than mass.
- [Trailer Body Builders, report on U-Haul engineers' stability testing](https://www.trailer-bodybuilders.com/trailers/article/21741896/u-haul-international-team-details-diverse-load-of-parameters-influencing-trailer-dynamics), 5 June 2017. Take the definition of critical speed, where damping reaches zero, which the checks use.
- [Carry-On 6X12AGW utility trailer](https://www.carry-ontrailer.com/models/6x12agw/), current product page, undated. Overall 96 × 198 in (2.44 × 5.03 m), deck 72 × 144 in, empty 771 lb (350 kg), gross rating 2,990 lb (1,356 kg), deck height 19.5 in, ramp gate 69 × 50 in, 2 in coupler at 16.75 in, 47 in tongue, one axle, ST205/75D15 tyres, 4-way flat plug. Take the utility trailer's sizes.
- Maker figures, search extracts only: 7 × 16 ft enclosed tandem (2,400 lb empty, 7,000 lb gross, 2 5/16 in coupler, electric brakes, 19 ft 10 in × 102 in × 97 in), 18 ft open car hauler (2,085 to 2,320 lb empty, 7,000 lb gross, 5 ft ramps), Load Rite 17 ft bunk boat trailer (19 ft 9 in × 90 in) and 8.5 × 12 ft tilting snowmobile trailer (465 lb empty, 2,200 lb gross, 10 in wheels). Take sizes and masses, rounded.
- [Ontario Highway Traffic Act, section 64(5)](https://www.ontariohighwaytrafficact.com/part-6-equipment/brakes-section-t723.html), page dated 7 February 2009. A trailer with a gross weight of 1,360 kg or more needs brakes able to stop and hold it. Take which kinds have brakes. The [Ontario driver's handbook](https://www.ontario.ca/document/official-mto-drivers-handbook/towing), search extract only, adds breakaway brakes, crossed chains and working lamps.
- [Vehicles in GTA V](https://www.grandtheftwiki.com/Vehicles_in_GTA_V), the wishlist's reference, not opened, and [Trailers, GTA Wiki](https://gta.fandom.com/wiki/Trailers), search extract only. Backing up to a trailer attaches it; holding H detaches it. Take both. They give no timings.
- [BeamNG.drive support, Trailers](https://www.beamng.com/game/support/portal/gameplay/trailers/), 29 November 2024. Couplers there are armed with a key. Do not take it: GTA V needs no such press.
- `design/specs/vehicle-handling-physics.md` for tyres, rows, surfaces, places and the test tools, and `src/things/physics-and-ragdoll/` for joints and bodies.

**Prototype.** A planar two-body JavaScript model with the handling spec's tyre curve, brake split, steering limit and 1/120 s step, a stiff joint at the ball and static weight transfer, but no roll, pitch, suspension or bumps. Alone, its `suv` and `pickup` stop from 50 km/h in 10.8 and 10.9 m, against 10.8 and 11.0 m in the handling spec. Numbers marked "prototype" are predictions to confirm, not measurements from the game.

## Player experience

**Hitching.** I find a utility trailer at the kerb with its tongue on a small wheel jack. I get into an SUV with a ball under its bumper and reverse. The camera rises a little, so I can see the coupler. When the ball is within a hand's width or two, the coupler drops on with a clunk, the jack folds, the chains hang in a cross and the trailer's lamps light up. I press nothing.

**Driving.** The SUV feels heavier at once. It pulls away more slowly, its tail sits lower, and the trailer cuts inside my line on corners. The camera moves back to show the whole trailer. When I brake, an unbraked boat pushes me: from 50 km/h I need about 17 m, not 11. An enclosed trailer has its own brakes and needs only about 13 m.

**Sway.** I leave a car too far back on a hauler. The tow vehicle's tail rides visibly high. At 60 km/h it is fine. At 80 the trailer starts to wag after a bump, each swing larger than the last. If I ease on the brake early it settles. If I wait, it folds. With the car 1.6 m further forward it runs straight at 120.

**Jackknife.** Reversing with the wheel held over folds the trailer against my bumper in about 2.5 seconds. Driving forward straightens it within 9 m. If I let go of the steering while reversing, the car holds the bend, so I can place a trailer in a driveway with taps of A and D.

**Letting go.** I hold H for half a second. The jack drops, the lamps go out and I drive off. At speed, the trailer runs on by itself until it stops or hits something.

|Good|Bad|
|---|---|
|The coupler drops on without a visible jump, never faster than 1.8 m/s|The trailer teleports or snaps round to line up|
|Force goes both ways: a heavy trailer steers a light car|The trailer is a decoration that follows on rails|
|Sway comes from load and speed, and can be cured|Sway is a random shake added on a timer|
|A folded trailer rests against the bumper|The trailer passes through the car, or the pair explodes|
|Keyboard reversing is possible|Any tap of A in reverse always ends in a jackknife|

## Behaviour and numbers

### Conventions

Units are metres, kilograms, seconds and degrees unless stated. x is east, z is south, y is up, and yaw `a` faces (−sin a, −cos a), as in the handling spec. **Articulation** φ is trailer yaw minus tow yaw, from −180° to 180°. It is 0 when the two are in line. L is the distance from ball to axle, or to the middle of a tandem pair. e is the distance from the tow vehicle's rear axle back to its ball. **Tongue share** is the static weight on the ball divided by the trailer's total weight.

### The five trailers

|Value|`utility`|`enclosed`|`boat`|`snowmobile`|`hauler`|
|---|---|---|---|---|---|
|Overall length × width (m)|5.03 × 2.44|6.05 × 2.59|6.50 × 2.29|4.90 × 2.59|7.00 × 2.59|
|Height, empty or as built (m)|1.55 with gate up|2.46|2.10 with boat|0.55|0.85|
|Deck length × width (m)|3.66 × 1.83|4.88 × 2.08 inside|none|3.66 × 2.57|5.49 × 2.08|
|Deck height (m)|0.50|0.55|0.55 bunks|0.55|0.60|
|L (m)|3.35|4.00|4.60|3.20|4.30|
|Axles, spacing (m)|1|2, 0.86|1|1|2, 0.86|
|Track (m)|2.00|2.05|2.00|2.10|2.05|
|Tyre radius (m)|0.35|0.34|0.34|0.26|0.34|
|Mass empty (kg)|350|1,090|350|211|1,000|
|Usual load (kg)|550|1,310|900|500|1,305|
|Mass loaded (kg)|900|2,400|1,250|711|2,305|
|Gross limit (kg)|1,356|3,175|1,300|998|3,175|
|Yaw radius of gyration empty / loaded (m)|1.35 / 1.20|1.60 / 1.50|1.70 / 1.60|1.35 / 1.20|1.80 / 1.60|
|Height of centre of mass empty / loaded (m)|0.50 / 0.75|1.00 / 1.05|0.50 / 0.85|0.45 / 0.70|0.50 / 0.85|
|Drag area empty / loaded (m²)|0.6 / 0.9|3.0 / 3.0|0.4 / 1.2|0.5 / 0.9|0.7 / 1.6|
|Own brakes|no|yes|no|no|yes|
|Coupler marking|2 in|2 5/16 in|2 in|2 in|2 5/16 in|

Overall sizes, empty masses, gross limits and coupler sizes come from the makers' figures in References. The boat's 6.50 m includes 0.48 m of hull past the 6.02 m frame. L, gyration, mass heights, drag areas and usual loads are chosen, because no maker publishes them: L places the axle at about 60% of the deck, and gyration is 0.26 to 0.28 times the overall length empty and 0.23 to 0.25 loaded. The boat trailer's gross limit is chosen at 1,300 kg, just under the 1,360 kg brake rule. Yaw inertia is mass × gyration². For the five loaded trailers that gives 1,296, 5,400, 3,200, 1,024 and 5,901 kg·m². Pitch inertia is the same number, and roll inertia is mass × (0.39 × track)², as in the handling spec.

The usual tongue share is 12% (chosen, inside the 10 to 15% that North American makers advise and above the 6 to 8% the Bath paper recommends for caravans).

Usual loads, in table order: two mowers, fuel and hand tools; boxes and furniture; one 5.2 m aluminium runabout; two 250 kg snowmobiles; one car, 1,305 kg for the `sedan` row.

### Suspension, tyres and brakes

- `forceAt` wakes its body on every call, and only `Cars.before` sets `wheelGrounded`, so today a sprung trailer would never sleep. Milestone 1 adds `wheelForces(handle, samples)` to the physics service: one step of force without waking, `wheelGrounded` and `wheelSupport` set, and unchanged sleeping bodies skipped.
- Each trailer wheel is swept, sprung and damped as the handling spec does it, with a natural frequency of 1.8 Hz loaded, a damping ratio of 0.12, and 0.08 m of bump and droop. All are chosen: leaf-sprung trailers bounce longer than cars. Stiffness comes from the usual loaded mass, so an empty utility trailer is stiffer by 900/350 and hops at 1.8 × √(900/350) = 2.9 Hz.
- Tyres use the handling spec's grip curve `G`, load factor and surface table with `μ` 0.85, `slide` 0.80, `saPeak` 9° and `srPeak` 0.11 (chosen: trailer tyres have stiff sidewalls and hard rubber).
- `enclosed` and `hauler` have electric brakes on every wheel. Their total force at full pedal is 0.60 × the trailer's present weight, multiplied by the tow vehicle's brake request, and starts 0.15 s after the tow vehicle's own brakes. Both are chosen. 0.60 g is below dry (0.85) and wet (0.64) grip, so the wheels do not lock there, and above snow (0.26) and ice (0.10), where they lock and the trailer swings. Trailers have no anti-lock.
- The handbrake does not act on the trailer.
- The tow vehicle's row, engine, brakes and steering limit are unchanged. Slower acceleration, longer stops and wide swings follow from the joint alone.

|From 50 km/h, dry asphalt, full brake (prototype)|`suv`|`pickup`|
|---|---|---|
|No trailer|10.8 m|10.9 m|
|`utility` empty / loaded|12.1 / 14.8|11.9 / 14.0|
|`snowmobile` loaded|13.8|13.1|
|`boat` loaded|17.1|15.7|
|`enclosed` empty / loaded|11.5 / 13.1|11.4 / 12.8|
|`enclosed` loaded, trailer brakes unplugged|25.7|21.7|
|`hauler` empty / loaded|11.4 / 12.9|11.4 / 12.6|
|`hauler` loaded, trailer brakes unplugged|not run|21.1|

From 100 km/h the `suv` stops in 43.1 m alone, 67.0 m with the boat and 51.3 m with the loaded enclosed trailer. The `pickup` with the loaded hauler takes 49.8 m dry from 100 km/h, and from 50 km/h 16.3 m at wetness 1 and 37.6 m on snow.

### The ball joint

- The ball is a `ball` joint of the physics service between the two bodies, with id `tow/<trailer id>`, `collide` true, no `maxForce` once seated, and a `breakImpulse`. Ball height is 0.45 m, and e is 1.25 m for the current `suv` body and 1.35 m for `pickup`. For another vehicle it is the rear overhang plus 0.20 m.
- **Fold stop.** The solver's ball joint has no angle limit. From 75° of articulation either way, apply equal and opposite yaw torques to both bodies through `torque`: 400,000 Nm per radian past 75° plus 20,000 Nm per rad/s of closing speed, never pulling, limited to 80,000 Nm. 75° is where a frame rail 25° off the centre line meets a bumper corner 1.0 m out and 0.2 m ahead of the ball: 90 + atan(0.2/1.0) − 25 = 76°, rounded down. At the smallest inertia, 350 × 1.35² = 638 kg·m², the damping moves the spin by 20,000/(120 × 638) = 0.26 of itself per step, so it is stable. The prototype overshot to 84° at worst. The solid shapes still collide, so a different body shape stops earlier by contact.
- **Breaking.** `breakImpulse` is 3,000 N·s in one step for the three light kinds and 5,000 N·s for `enclosed` and `hauler` (chosen). In a sudden crash that means a speed change at the ball of 3,000/730 = 4.1 m/s with a loaded boat behind an `suv` (reduced mass 1,250 × 1,755/3,005 = 730 kg), 3,000/307 = 9.8 m/s for an empty utility trailer behind a `pickup`, and 5,000/1,194 = 4.2 m/s for a loaded hauler behind a `pickup`. Hard driving never reaches it: the largest ball force in the prototype was 18.2 kN, which is 152 N·s per step.
- **Chains and breakaway.** `jointBreak` is sent for every joint that ends; only reason `limit` is a break. Then add, in the next update, one `rope` joint 0.60 m long between the same two bodies with a `breakImpulse` of 1,500 N·s. If the rope also breaks, or the coupler is released above 2 m/s on a braked kind, that trailer's own brakes come on fully. The two light-duty chains are drawn as two and simulated as one.
- **Weight on the ball.** The joint already presses on the tow vehicle. Never also call handling's `setLoads` while it exists, because that would count the weight twice. Use `setLoads(tow, [{id: 'tongue', kg, at: ball}])` only for a tow vehicle in guided mode, where no joint exists, and remove it in the same step that creates a joint.

### Tongue weight, sag and sway

There is no sway rule, timer or random shake. Sway is what two bodies, a joint and these tyres do. The prototype gives these damping ratios, where 0 means the swing never dies and a negative number means it grows. One full swing takes 1.5 to 2.4 s (0.67 to 0.41 Hz).

|Tow, trailer, tongue share|60 km/h|80|100|120|Damping reaches 0 at|
|---|---|---|---|---|---|
|`suv`, `enclosed` loaded, 12%|0.48|0.35|0.28|0.23|over 140 km/h|
|same, 5%|0.30|0.16|0.08|0.04|over 140|
|same, 2%|-|-|-|-|95|
|same, 0%|0.14|−0.02|−0.10|−0.10|80|
|same, −5%|−0.07|−0.18|folds|folds|55|
|`pickup`, `hauler` loaded, 12%|0.51|0.37|0.29|0.24|over 140|
|same, 0%|0.30|0.15|0.06|0.00|125|
|same, −5%|0.19|0.04|−0.07|−0.13|90|
|`suv`, `boat`, 12%|0.53|0.39|0.31|0.26|over 140|

This agrees in direction with every finding in the Bath paper, including the critical speed just under 97 km/h at 2%.

**The player can see the tongue share** as the height of the tow vehicle's tail. With 288 kg on the ball (12% of 2,400) the rear axle of the `suv` gains 288 × 9.81 × (1.25 + 2.72)/2.72 = 4,124 N. Its rear springs are (2π × 1.45)² × 368.6 = 30,600 N/m each, so the tail drops 4,124/2/30,600 = 0.067 m at the axle. A `pickup` with 277 kg (12% of 2,305) drops 0.034 m. At 0% nothing drops, and at a negative share the tail rises. No extra display is needed.

**Curing it.** Brake early, not late. In the prototype, `suv` and `enclosed` at 0% share and 90 km/h swung 6.2° when a 30% brake began, 3.3° four to six seconds later, and nothing two seconds after that. When the brake began at 15° the trailer folded to 68°. Coasting was not enough: the swing grew to 22° and folded to 58°.

**Wind.** Side force on the trailer is 0.6 × side area × (side wind in m/s)², at the middle of its body. Side area is 11 m² for `enclosed`, 5 m² for `boat` and 2 m² for the others (chosen from length × height). A 15 m/s gust gives 0.6 × 11 × 225 = 1,485 N on `enclosed`, which is 0.06 g, a nudge and not a push off the road.

### Hitching

A pair can latch when all of these hold for one physics step:

|Condition|Limit|Reason|
|---|---|---|
|Ball to coupler, horizontal|0.35 m or less|chosen: about a hand's width more than a player can judge at the 7 m camera|
|Ball to coupler, vertical|0.25 m or less|chosen: allows a kerb under one vehicle|
|Relative speed at the ball|2.5 m/s or less|chosen: 9 km/h, a fast reverse|
|Articulation|60° or less either way|below the 75° fold stop|
|Ball side|tow vehicle has a free ball|one trailer per ball|
|Trailer side|not hitched, not held, not being loaded, not wrecked|see States|
|Rearmed|ball has been 1.5 m away since the last release|stops a dropped trailer jumping back on|
|Nothing solid between|one `ray` from ball to coupler, with `ignore` naming both bodies, is clear|walls, fences and glass block latching|

On that step the pair becomes **Seating**. Release the hold on the parked wheels, lift the jack and add a `distance` joint, `length` 0, `target` −1.8 m/s (negative closes), `maxForce` 6 × 9.81 × (tongue weight in kg + 50) but at least 6,000 N. A `ball` joint cannot do this: with `maxForce` it only stops relative motion and never closes a gap, and without it `impulses.ts` moves bodies up to 20 mm per step. When the gap is under 0.02 m, swap to the `ball` joint and send `hitched`. The largest gap is √(0.35² + 0.25²) = 0.43 m, and (0.43 − 0.02)/1.8 = 0.23 s. If the gap is still 0.02 m or more after 0.30 s, remove the joint, return to Parked and allow another try after 0.5 s.

Every tow ball accepts all five kinds, and the drawn ball changes to the marked size on latching (chosen: a refusal the player cannot see would feel like a bug). There is no weight refusal either. A small car can pull a heavy trailer, badly.

**On foot.** Beside a coupler that is within the limits above but has not latched (for example after a failed seat), E offers "Hitch trailer". Beside a hitched coupler, E offers "Unhitch trailer" when the pair is below 0.55 m/s. Reach is 1.6 m from the coupler, through `action('trailer:' + id, 'hitch' or 'unhitch', label, 170, …)` with a `space` whose aim point lies 0.10 m outside the trailer's own walls, or those walls hide it. Arbitration ranks aim first and priority second, so a car door (180) wins only when both are aimed at equally. The action lasts 0.9 s (chosen) with a crouch and reach, through `player-activity-state`: `begin('use', {owner: 'trailer', movement: 'cancel-on-move', …})`, `commit` at 0.6 s, when the change happens, then `finish`. Moving, being hit or losing reach before 0.6 s cancels it with no effect.

### Unhitching from the driver's seat

|Moment|H, or the "Unhitch" touch button|
|---|---|
|Press, 0 s|A ring starts to fill round the prompt "Hold H to unhitch"|
|Release before 0.50 s|Cancelled, the trailer stays|
|0.50 s held|Final. The joint is removed in the next physics step, the lamps lose supply, `unhitched` is sent|
|0.50 to 0.80 s|The jack foot lowers. It becomes solid at 0.80 s, and until then the coupler may drop|
|Still held|Nothing more. A new press is needed|

0.50 s is chosen: long enough that a tap does nothing, and shorter than a stop. The prompt shows for 4 s after latching and again whenever the tow vehicle is hitched and below 2 m/s. Holding works at any speed, as in GTA V. Arbitration reads only E and the mouse, so this item reads `controls.keys` itself while `drive.car` is set and `can('control', {owner: 'transport'})` is true. That set is cleared on blur, pause and menus, which cancels a hold. H is shared: `change-clothes` uses it on foot, `src/duty.ts` on a bus shift, where this item stays silent, and the unbuilt `vehicle-lights` uses an H tap for hazards. While hitched, a release before 0.50 s is that tap and a completed hold is not, so hazards must act on release. A key held since before the seat hand-over needs a fresh press. E still leaves the car, and leaving never unhitches.

### Reversing help

Keys give full steering or none, and a trailer in reverse is unstable. In the prototype at 1.5 m/s in reverse, full steer folds every kind to 75° in 2.3 to 3.1 s, and a pair that starts 2° off line reaches 30° in 6.8 to 9.3 s with no steering at all. So while the pair moves backwards faster than 0.3 m/s and the player gives no steering:

- When steering is released, store φ as `ref`, limited to ±45°. If it is under 4°, store 0.
- Ask for the wheel angle `−atan(wb·sin(ref)/(L + e·cos(ref))) − 2.5·(φ − ref)`, limited to the lock, using the prototype's sign, in which positive is to the left and φ is positive when the trailer's yaw is further left. Divide by the full-steer angle and hand it to handling's `control` as `steer`, negated for the handling convention where +1 is right.
- Any steering from the player ends it in the same update. Going forward, stopping, unhitching or turning the help off also ends it.

In the prototype this straightens a 3.5° error to 0.6° or less within 2 s, and after 1 s of full steer it holds the bend. The hauler behind the `pickup` peaks at 21.1° and settles at 17.8°, and the utility trailer behind the `suv` peaks at 28.9° and settles at 24.6°. The largest wheel angle it asks for at rest is at ±45° with the shortest trailer and the `pickup`: atan(3.683 × 0.707/(3.20 + 0.955)) = 32.1°, inside the 35° lock.

GTA V has no such help. It exists because a keyboard cannot give the small corrections a wheel can. `difficulty-and-assists` can turn it off with `setBackingHelp(false)`.

### Camera while towing

Add the trailer's length behind the ball to the boom of the near and far cameras in `driving-controls-and-camera`, up to a boom of 16.77 m, the longest that item already casts. Near for a `pickup` is 2.945 + 2.35 × 2.03 = 7.72 m alone and 7.72 + 7.00 = 14.72 m with a hauler. For the `suv` with a utility trailer it is 6.95 + 5.03 = 11.98 m. Blend over 0.8 s after `hitched` or `unhitched` (chosen, slow enough not to read as a cut). When the player reverses with a free coupler within 6 m behind the ball, raise the pitch by 0.12 rad over 0.5 s, so that it clears the car's tail.

### Loads

- **Placed loads.** A trailer carries a list `{id, kg, at}` in trailer axes. Its mass, centre and inertia are recomputed when the list changes, through `massProperties`. Loads fixed to the trailer add no bodies.
- **Real vehicles.** Cars on the hauler are ordinary bodies standing on its deck through their own wheels, so they count without any list. The two ramps slide out from under the deck in 1.2 s and in again in 1.2 s (chosen) through E at the rear, "Lower ramps" and "Raise ramps". Each is 3.00 m long and 0.45 m wide, and their centres are 1.52 m apart, because the current bodies have wheel centres 1.44 to 1.61 m apart. The last 1.20 m of the deck is a tail that slopes down by 0.20 m, which is 9.5°. The ramps climb the remaining 0.40 m at asin(0.40/3.00) = 7.7°. They are longer than the makers' 1.52 m because the current car bodies are boxes 0.16 m off the ground that reach 1.05 m ahead of the front axle. On 7.7° the bumper needs about 1.02 × tan 7.7° = 0.138 m, which clears. A 1.52 m ramp would need 0.28 m. Over the top edge a 2.72 m wheelbase with 0.16 m clearance can cross up to 2 × atan(0.16/1.36) = 13.4°, more than 9.5°.
- **Straps.** With the car stopped on the deck, E beside the hauler offers "Strap down" for 1.2 s, which adds a `fixed` joint between car and trailer with a `breakImpulse` of 4,000 N·s. "Release straps" removes it. Strapping is optional: an unstrapped car stands on its tyres and parking brake, stays put in normal driving and can roll off in a crash. Today `Cars.request` brakes a parked car against the world, which would drag it off a moving deck. While a stored car stands on a trailer, this item calls handling's `control(handle, {brake: 1, hand: 1})`, whose slip is measured against the supporting body. Deck grip is 0.95, as `paving`; handling samples only the ground, so it needs an optional grip for a body underneath.
- **Where the car stands decides the tongue share.** The empty hauler puts 120 kg on the ball. A 1,305 kg car whose centre is `s` metres ahead of the axle pair adds 1,305·s/4.30 kg. Its wheels stay on the deck, tail included, for s from −1.14 to 1.24.

|s (m)|Kilograms on the ball|Tongue share of 2,305 kg|
|---|---|---|
|1.24|120 + 376 = 496|21.5%|
|0.50|120 + 152 = 272|11.8%|
|0|120|5.2%|
|−0.40|120 − 121 = −1|0.0%|
|−1.14|120 − 346 = −226|−9.8%|

A painted yellow line across the deck, 0.50 + 1.36 = 1.86 m ahead of the axle pair, shows where the front wheels of a 2.72 m wheelbase car belong. This is the visible guide to a good load.

### Guided trailers in traffic

A trailer behind a guided car is a `driven` body, moved with `service.drive(handle, from, to, time)`. Each step, with v the tow vehicle's forward speed and ω its yaw rate, trailer yaw changes at `(−v·sin φ − e·ω·cos φ)/L`, and its position follows from the ball. At v = 0 and ω = 0 it does not move. In steady turns it settles at the angle whose tracks share a centre. On a 10 m radius the loaded hauler behind a `pickup` tracks 10 − √(100 + 1.35² − 4.30²) = 0.87 m inside the tow vehicle's rear axle. Guided drivers do not reverse with a trailer, and routes with a turn radius under 7 m are refused: at 7 m the same sum is 7 − √(49 + 1.82 − 18.49) = 1.31 m.

A guided pair becomes free, with a joint, when anything touches either body, when the driver leaves guided mode, or when the player enters or hitches. Both keep their pose and velocity, with spin from the rule above. `service.release` does this and refuses an overlap over 0.02 m, so try again each step. Contacts are reported after the step: the first one meets a trailer of infinite mass, and the pair is free in the next.

### Wheels while parked

A parked trailer rests on its tyres and a jack foot 0.10 m across under the coupler. Its wheels hold as handling's rest hold does below 0.15 m/s, up to 0.5 of their load (chosen: chocks). The hold plus foot keep it on slopes up to about atan(0.5) = 26°, far beyond the 4° of HILL. A trailer dropped while moving rolls with 0.012 rolling resistance until 0.15 m/s, and then holds.

### Sounds

Send events and let `vehicle-audio` attach `layer` loops: latch clunk at `hitched` (one-shot, 0.25 s), jack ratchet 0.3 s, chain rattle over 10 km/h on unloaded light kinds, deck and gate rattle proportional to wheel vertical speed above 0.4 m/s, and tyre scrub from the trailer's own slip. Until that item exists, play the first two through `audio-system` and leave out the rest.

### Values to confirm by play

The feel values without a source are: latch distance 0.35 m, seating speed 1.8 m/s, hold time 0.50 s, reversing gain 2.5, `ref` limit 45°, trailer `μ` 0.85 and `saPeak` 9°, brake strength 0.60 g, break impulses, camera blend 0.8 s and ramp time 1.2 s. They live in `feel.ts`. A builder who counts GTA V footage may change them within 30% if every acceptance check still passes.

## States and edge cases

|State|Entered by|What is true|Left by|
|---|---|---|---|
|Parked|spawn, unhitch, a loose trailer stopping|own body, wheels held, jack solid, lamps dark|Seating, Loading, Guided, Wrecked|
|Seating|all eight latch conditions, or the E action|pulling joint exists, for at most 0.30 s|Hitched, or Parked when blocked|
|Hitched|gap under 0.02 m, or a guided pair becoming free|seated ball joint, jack up, chains on, lamps fed|unhitch, joint breaking, tow vehicle removed|
|Loose|unhitch above 0.15 m/s, or both joints broken|own body, no supply, breakaway brakes if braked|Parked below 0.15 m/s for 1 s, Wrecked|
|Guided|`pair` for a guided car|follower rule, no joint|Hitched on touch or on leaving guided mode, removal with its car|
|Loading|ramps lowered, parked or hitched|ramps solid, new latches refused|ramps raised, back to Parked or Hitched|
|Wrecked|`damage-model` reports the trailer destroyed|body stays, latching refused|removal|

**Order of events.** A latch sends `seating`, then `hitched`, or `released {reason: 'blocked'}` when it fails. Letting go sends `unhitched {reason: 'player' | 'foot' | 'owner'}` once, after the joint is gone. A crash sends `broken {impulse}`, then `chain`, then `loose` only if the chain breaks or is removed. `folded {side, rate}` is sent on reaching 75° and is rearmed below 65°. `sway {peak, growth}` is sent when three swings in a row pass 5° on alternate sides. All are sent after the physics step in which they happen, so every listener sees final poses.

**Interruptions**

- Leaving the car, a phone call, a menu and the map keep the trailer hitched. Any of them cancels an H hold that is under 0.50 s. After 0.50 s the release completes.
- Damage to the player during the 0.9 s on-foot action cancels it before 0.6 s and does nothing after.
- If the tow vehicle is destroyed, impounded or removed for good, the trailer is released first with `owner`, and becomes Loose or Parked by its speed.
- Fast travel leaves the pair parked where it stands. The trailer does not travel with a player on foot.
- A pair that lies more than 60° over and is still for 5 s stays hitched. H and E both work, so the player can free the car. Righting the car is the handling spec's rule.
- When two couplers or two balls are in reach, the nearest wins, and equal distances go to the lower id.
- A trailer has no ball, so chains of trailers cannot form. A car standing on a hauler cannot latch to that hauler.
- Latching while the hauler's ramps are down is refused. A hitched hauler can be driven off with its ramps down. Above 1 m/s they rise by themselves in 1.2 s, unless a car touches them, in which case they drag.

**Collisions.** Trailers are solid to cars, people, props and walls. The solver changes both bodies by equal and opposite impulses, and a hit on the trailer reaches the tow vehicle through the joint. `Cars.impact` handles only its own cars, so this item listens for `impact` on trailer bodies and calls `drive.impact(resident, vx, vz)`, blaming the tow vehicle's driver, or the last driver for 10 s after a release (chosen). Walls, fences and glass stop latching by the ray, and E offers by the sight rule of `interaction-arbitration`. A pair may latch through an open garage door.

**Failures and late results**

- Each load of a model carries a generation number. A result from an older generation is discarded and its geometry is freed. A failed load is tried once more after 5 s. If that fails, a parked or guided trailer is not shown and has no collision. A trailer hitched to the player's car is drawn as its collision boxes in flat grey, so that nothing invisible ever pulls the car.
- When a pose or velocity is not finite, the solver already restores the pose, zeroes the velocity and emits `fault`. Count those in `faults`. Three within 1 s release the pair and park both.
- An error thrown in any feature's `setup` stops every feature and the map, so `setup` must not throw for a bad saved record, a missing model or an unknown kind: skip it and report it once. An error in `update` releases only this feature and those requiring it. Each start step registers its cleanup with `ctx.onCleanup`; these run last first, so register models, then bodies, then joints.
- `regions.ts` suspends jointed bodies together. If the car streams out, `jointBreak` arrives with reason `removed`: keep the pair in the record and join again when both are back and the gap is under 0.10 m, otherwise park the trailer.

**Reload.** Saved for each trailer the player has touched: id, kind, pose, state, tow vehicle id, loads, tongue share, strap links, plate and damage references, and a `removed` flag. Speeds are not saved, so a moving pair returns parked and hitched. Untouched trailers come from placement again and are not saved. Register trailer bodies without `persistenceOwner`: with one, `Links.save` also saves their joints and restores them with no gap check. This item's own record holds pairs and straps, and joins them by the 0.10 m rule. A traffic car the player takes keeps its temporary key `driver/<id>` and is not saved, so after a reload it is gone and its trailer returns Parked, as does any trailer whose tow vehicle is missing.

**Weather, time and season.** Each trailer wheel samples the surface under itself, so a trailer can be on ice while the car is on asphalt. Snow's weight on a trailer is ignored. Lamps follow the tow vehicle at every hour. Seasons decide only which trailers are out and which are loaded.

## Interfaces

Code goes in `src/things/trailers-and-towing/`: `kinds.ts` (the table), `feel.ts`, `model.ts` (pure, runs in Node), `hitch.ts`, `follower.ts`, `placements.ts`, `lab.ts` and `thing.ts`. Blender sources go in `tools/things/trailers-and-towing/` and models in `public/assets/things/trailers-and-towing/`. The item id is `trailers-and-towing`.

### Provided

- `kinds`, a frozen table, and `register(kind)` for other trailers. Registration rejects, with a reason, values that are not finite, L under 1 m or over 12 m, and a gross limit below the empty mass.
- `spawn({id, kind, pose, loads, tongue})`, `retire(id)`, and `read(id)`, which returns `{kind, state, pose, towId, articulation, tongueKg, tongueShare, massKg, ballForce, wheels[], braking, faults}`.
- `towOf(trailerId)` and `trailerOf(vehicleId)`.
- `hitch(towId, trailerId)`, which obeys every latch condition and returns `ok` or one of `far`, `high`, `fast`, `angle`, `taken`, `blocked`, `wrecked`, `loading`, `no-ball`. `unhitch(trailerId, reason)` releases it.
- `pair(vehicleId, {kind, loads, tongue})` puts a trailer straight on the ball of a guided or parked car, in line behind it. It returns `blocked` if the space is not free. A parked car has no body until something sweeps near it, so `pair` and `hitch` first make `Cars` create one.
- `setLoads(id, loads)`, refused as a whole with `over` above the gross limit or `outside` when a load lies off the deck. Real cars on a deck are never refused, because they only stand there.
- `ball(vehicleId)` and `setBall(vehicleId, {at, fitted})` for `vehicle-modification-shops` and `vehicle-catalogue`.
- `tail(vehicleId)`: metres that the trailer adds behind the car. `extent(vehicleId)`: the boxes of the pair, for parking and spawn tests.
- `setBackingHelp(on)` for `difficulty-and-assists`. `lease(id, owner)` keeps a trailer from being retired while a job uses it, and returns a release function.
- `on(event, fn)` for `seating`, `hitched`, `released`, `unhitched`, `broken`, `chain`, `loose`, `folded` and `sway`.

`landscaping-and-snow-contractor-rigs` uses `spawn`, `setLoads` and `pair` with its own load models. `campers-rvs-and-trailers` uses `register`, `spawn` and `pair`, and may take over the boat and snowmobile driveway ids below with `retire`, so that no driveway holds two.

### Used

|From|What|If it is not there yet|
|---|---|---|
|`vehicle-handling-physics`|Tyre curve, load factor and wheel spring functions exported from its `model.ts`, rows, `control`, `read`, `setLoads`, surface samples|A spec only today. Required, so it is built first. Export the functions there, with tyre radius (fixed at 0.34 m) as an argument|
|`physics-and-ragdoll`|`registerBody`, `distance`, `ball`, `rope` and `fixed` joints, `torque`, `ray`, `replaceParts`, contacts|Built. This item adds `wheelForces`; the handling item adds `massProperties`, to be applied again after every `replaceParts`|
|`interaction-arbitration`, `player-activity-state`|`adapter` and `service.register` for the offers; an owner `trailer` registered with `{use: 0}`|Built. An unregistered owner is refused|
|`driving-controls-and-camera`|`setTow({boom, pitch})` for the camera and `filter(fn)` for steering when the player gives none. Its spec does not name them|Add an optional `Driving.tow` object with the same two members, read in `Driving.step` and where `Cars.finish` sets the camera|
|`vehicle-framework`, `vehicle-catalogue`, `full-size-pickups`, `midsize-pickups`|Ball position, enterable pickup bodies|The current `suv` body with the ball above. The `pickup` row runs in the lab as the handling spec's box|
|`vehicle-lights`|Running, stop, reverse and turn circuits through its trailer connection, and hazards on H release|Not built. Copy `moving.brake` and the night lamp state of the car, with no turn signals|
|`vehicle-audio`, `audio-system`|Loops and one-shots|As in Sounds|
|`traffic-driver-ai`, `traffic-population-mix`|Drivers with trips and a free takeover|`Traffic.spawn` with the shares in Coverage, and the guided rule|
|`residential-driveways`|Driveway surfaces|`tools/city-driveways.json`, which exists|
|`environment-state`, `game-clock`|Surface, wind, date and holidays|Built. `events-calendar` has no holidays|
|`damage-model`, `ontario-licence-plates`, `vehicle-registry-and-plates`|Damage, plate look and number|A blank white plate until the plate items exist|

### Who decides

- For a free pair the solver decides every pose. For a guided pair the follower rule does.
- Steering limits, gears and the tow vehicle's brakes belong to handling. This item fills `steer` only while the player gives none and the reversing help is active.
- E in a seated car always means brake or leave. H is split as in Unhitching.
- Handling alone rolls and pitches the tow vehicle.

### Existing code

|Code|Change|
|---|---|
|`src/traffic.ts`: `follow`, `clear`, `clearsTurn`, `yieldMerge`, `destination`; `Crossings.reserve` and `queue` in `src/junctions.ts`|Read a new optional `Driver.tail` in metres, 0 when absent, as extra length behind the car ahead. `advance` and the junction overlap test hold fixed car lengths, which need it too. Behaviour without trailers is unchanged|
|`src/traffic.ts`: `avoid`|It sizes obstacles by car body, so parked and loose trailers must bring their own boxes|
|`src/driving.ts`: `landing`, `nearby`|They reject height differences over 0.40 and 0.54 m, so nobody could leave or enter a car on the 0.60 m deck. Allow 0.80 m, only for a car standing on a trailer [milestone 6]. Trailer walls already block exit spots through `phys.blocked`|
|`physics.vehicles`, `physics.outdoor`|[Milestone 1.] People and sight lines meet barriers, not bodies. Moving trailers add walls to the first, as `Traffic.refreshVehicles` does, and parked ones to the second, as `Driving.store` does. `world.ts` also makes each wall a static body, so `Cars.proxy` must own these too|
|`src/main.ts`|No change. The item registers its own offers and draws its own H prompt|
|`Cars`, `regions.ts`, `links.ts`|Saved data unchanged. `wheelSet` needs exactly four samples, so trailers are bodies of this item and not `Cars` rows|

`tests/traffic.test.mjs` and `tests/traffic-clock.test.mjs` pass without edits. No saved value or file is removed.

### QA control

`walk.towing` exists only with `?qa` on localhost and works on top of `walk.handling`, whose `surface`, `setWind` and reset it uses. The number in brackets is the milestone that delivers each part.

- `place({id, kind, loaded, tongue, behind, gap, hitched, at, yaw, live})` [1]. `behind` names a vehicle, `gap` is ball to coupler in metres along its axis, and `at` is east, up and south of the reset origin. `live` [2] uses the ordinary world, not the lab. The lab has its own physics service, so the item reads the active one every time.
- `run(towId, [[from, to, {hold, steer, brake, hand, line}]])` [1]. `hold` is a signed speed in km/h, negative for reverse. Steer 1 is right. `line` steers along the starting heading.
- `nudge(id, Nms)` [1] gives the trailer that much angular impulse about the vertical, spread evenly over 0.2 s.
- `trace(id)` [1]: one `read` per step for both bodies, and all events. `view(id, [east, up, south], fov)` [1] renders from an offset to the tow vehicle in world axes, looking at the ball, whatever the player's aim is.
- `bench(tow, kind, options)` [1]: the same model on an analytic pad. `tests/trailers.test.mjs` runs it in Node. `clear()` [1] removes everything.
- `key(code, from, to)` [2] presses a real key at script times. `ramps(id, down)` and `strap(id, on)` [6]. `detail(id, level)` and `failModel(count)` [7]. `trip(kind, date)`, `trips(count, seed, date)` and `placements()` [8].

## Coverage

**Tow balls.** A vehicle has a ball when FNV-1a of `ball:` plus its key, modulo 100, is below its number here. The numbers are chosen.

|Body|Of 100|
|---|---|
|`suv`|35|
|`minivan`|25|
|any pickup|80|
|`boxtruck`|100|
|`sedan`, `oldsedan`|4|
|all others|0|

The map has 1,327 parked `suv` rows, so about 0.35 × 1,327 = 464 of them can tow. The 321 `ev` rows share that body but have no ball. Traffic drivers have no parking key, so hash `ball:driver/<id>`. A vehicle that already has a trailer always has a ball. The ball and its mount are visible, so the player can tell which cars can tow.

**Driveways.** `tools/city-driveways.json` has 533 surveyed driveways as `[kerb x, kerb z, house x, house z, width, …]`. A driveway is chosen when FNV-1a of `trailer:<id>` modulo 100 is below 6. The kind comes from FNV-1a of `kind:<id>` modulo 100. A trailer fits when the driveway is at least 1.2 m longer and 0.3 m wider than it. I ran this rule on the current file with a script:

|Kind|Hash range|Placed|
|---|---|---|
|`utility`|0–44|13|
|`enclosed`|45–64|5|
|`boat`|65–79|3|
|`snowmobile`|80–91|5|
|`hauler`|92–99|1|
|Chosen but too small a driveway| |2|

That is 29 chosen and 27 placed. The 6% is chosen. The file covers part of the city. When `residential-driveways` publishes more, the same rule runs on its list.

The trailer's middle is 0.6 m plus half its length from the kerb, on the centre line. With u the unit vector from kerb to house, its yaw is `atan2(u.x, u.z)`, which points the coupler at the street. If it overlaps a parked car in `site.cars`, a wall or a tree, slide it towards the house in steps of 0.25 m, up to 3 m and never past the driveway's end. If it still overlaps, leave it out and list it in `placements()`. Driveway boat and snowmobile trailers carry their boats and sleds from 15 October to 30 April and stand empty for the rest of the year (chosen: stored over winter, and out of the way in summer). Other driveway trailers are empty.

**On the road.** When a vehicle with a ball starts a trip, it tows with these chances. All are chosen, because no local count of towing exists.

|Who|Trailer|Share of trips|When|
|---|---|---|---|
|Landscapers|`utility`, loaded|6%|1 May to 31 October, Monday to Friday, 7:00 to 17:00|
|Residents|`utility`, half loaded, half empty|1%|April to November, daily, 9:00 to 19:00|
|Movers|`enclosed`, loaded|5%|the last 3 days of April and August and the first 2 of May and September, 8:00 to 20:00|
|Trades|`enclosed`, loaded|2%|other Mondays to Fridays, 7:00 to 17:00|
|Cottagers|`boat`, loaded|5%|Friday before Victoria Day to Thanksgiving Monday: Friday and Sunday 14:00 to 20:00, Saturday 8:00 to 12:00|
|Boating residents|`boat`, loaded|0.5%|May to October, 8:00 to 20:00, outside the cottagers' hours|
|Snowmobilers|`snowmobile`, loaded|4%|15 December to 15 March, in the cottagers' weekend hours|
|Anyone|`hauler`, half with a car|1%|daily, 8:00 to 18:00|

Both holidays come from `clock.at(instant).holidays`. A "trip" today is one `Traffic.spawn`. Each draws once from this item's own seeded generator, because an extra draw from `Traffic`'s would change all later traffic. The shares are laid end to end, so no trip has two trailers. The largest sum is 18%, late on a working Friday afternoon at the turn of August and September. At noon on Tuesday 16 June 2026 it is 6 + 1 + 2 + 0.5 + 1 = 10.5%. With today's vehicles that puts one or two trailers among the 149 awake cars around PLAZA (149 × 0.105 × 0.105 share with balls = 1.6), and more once pickups are common. At most 8 pairs are awake within 250 m of the player. A ninth trip starts without its trailer.

Usual tongue share on the road is 12%. One guided hauler in 20 and one utility trailer in 20 is loaded at 4% (chosen), so a player who takes one may find it unsteady at speed.

When `traffic-population-mix` exists, it owns how many vehicles make trips. This item keeps the shares.

## Art direction

**Silhouettes.** Each kind must be told from the others at 60 m by outline alone.

- `utility`: low open frame of 50 mm angle steel, one top rail 0.38 m above the deck, tall mesh ramp gate at the back, gapped treated-pine boards, black paint with rust at the welds.
- `enclosed`: white aluminium box with a V nose, screw lines along panel edges, side door at the right front, rear ramp door with two cam bars, grey stone guard 0.6 m high at the nose, roof vent.
- `boat`: galvanised V frame, two carpeted bunks, winch post with a yellow strap, tall guide poles, and an open aluminium runabout with an outboard under a tied canvas cover.
- `snowmobile`: flat aluminium tilt deck, clear salt shield 0.55 m high at the front, small 10 in wheels, two sleds under fitted covers.
- `hauler`: low black steel deck, two diamond-plate tracks, steel mudguards, wooden middle, visible slide-in ramps, the yellow load line, four orange ratchet straps when strapped.

All share an A-shaped tongue, a coupler with a latch lever, a swing-up jack with a small wheel, two crossed chains, a coiled plug lead, red and amber side markers, two red tail lamps and a white Ontario plate at the left rear. The invented maker's badge, 220 × 80 mm, reads `longbarrow`. No real maker's name or mark is used.

**Materials** come from `material-library`: painted steel, galvanised steel, brushed and painted aluminium, treated pine, rubber, canvas, carpet and red and amber lens. **Wear:** chips on the tongue and mudguards, grease on the ball, road dust on the lowest 0.4 m, salt bloom there from December to March, and mowed grass on landscapers' decks. Wear is `clean`, `used` or `worn` by `material-library`'s own `bucket`, 20 : 65 : 15, from the hash of the id. Enclosed trailers are white 70%, black 20% and grey 10%.

**Moving parts:** wheels, suspension arms, jack, chains, coupler lever, ramps, rear gate and lamps. Chains hang as two curves between their fixed ends and are never stretched past 0.60 m.

**Detail with distance.** Full, middle (30% of the triangles) and far (6%) levels are registered as parts with `level-of-detail`, whose `choose` picks among qualified levels by projected size; set each `limit` where the geometric error is under 0.5 pixel (chosen). The far level keeps wheels, lamps and outline.

|Kind with its load|Triangles, full|Middle|Far|
|---|---|---|---|
|`utility`|9,000|2,700|540|
|`enclosed`|8,000|2,400|480|
|`boat`|16,000|4,800|960|
|`snowmobile`|18,000|5,400|1,080|
|`hauler`, without the car|11,000|3,300|660|

**Budgets.** The worst case is 12 trailers in view, 8 on the road and 4 in driveways, four at each level, all of the largest kind: 4 × 18,000 + 4 × 5,400 + 4 × 1,080 = 97,920 triangles. Trailers are instanced by kind and level and share one opaque and one transparent material, for at most 16 draw calls plus 5 for shadows. All kinds share one 2,048 × 2,048 atlas with three maps (colour, normal, and roughness with metal and occlusion) as KTX2 UASTC. Each map is 4.00 MB plus a third for mipmaps, 5.33 MB, so the set is 16.0 MB. The atlas is 8 × 8 cells of 256 pixels: 50 for the five kinds, 4 for lamps, 4 for decals, 2 for chains and straps and 4 for tyres, which is 64.

Render each trailer beside `public/assets/sedan.glb` for scale, paint response and finish, a provisional reference until the direction page names an approved vehicle.

## Milestones

```json
[
 {"title":"One trailer on a ball","goal":"The utility trailer exists as its own body with sprung wheels and is pulled, pushed and swung by the current SUV through one ball joint, with the bench, the lab controls and the first Node test."},
 {"title":"Hitch and unhitch in play","goal":"The player backs up to a trailer and it latches by itself, holds H to let it go, can do both on foot, and finds the pair as it was after a reload."},
 {"title":"Five kinds, loads and trailer brakes","goal":"All five kinds run from the table with loads, tongue weight that lowers the car's tail, electric trailer brakes, side wind and the stopping distances in the results table."},
 {"title":"Sway, fold and break","goal":"Tail-heavy trailers sway and can be cured, reversing folds a trailer against its stop, and hard crashes break the joint, then the chain, and set the breakaway brakes."},
 {"title":"Reversing help and towing camera","goal":"Reversing holds the bend when the player lets go of the steering, and the camera makes room for the trailer and shows the coupler while backing up to one."},
 {"title":"Car hauler with real cars","goal":"The player lowers the ramps, drives a car onto the hauler, straps it down and tows it, and where the car stands decides how stable the pair is."},
 {"title":"Models, lamps and sound","goal":"Finished models with wear, moving parts, working lamps, three levels of detail and sounds replace the boxes for all five kinds, inside the budgets."},
 {"title":"Trailers across the map","goal":"Trailers stand in surveyed driveways and follow landscapers, movers, cottagers and others in traffic by hour, weekday and season, and any of them can be taken by the player."}
]
```

## Acceptance checks

None of these checks has been run. The places are those of the handling spec, whose author loaded them in the game.

**Setup for every check.** Open `?qa` in the headless Chrome setup of `tools/things/physics-and-ragdoll/check.mjs`, 960 × 600, scale 1, 55° field of view, with its case `when: '2026-06-16T12:00:00-04:00', seed: 138, sky: 'Clear'`. Reset to the named place with `bodyLab.reset([x, z, yaw, 0.31], 138)`, which sets only noon and Clear and never the date. Call `surface({kind: 'asphalt', wetness: 0, snowDepthM: 0, ice: 0})` and `setWind([0, 0])` unless the check says otherwise. The tow vehicle is placed at the reset origin, seated, and settles for 1 s before script time 0. LOT is x −20, z −952, yaw −1.5708, with the tow vehicle placed at `[35, 0, 0]`, x 15, so the trailer also stands on asphalt. RUN is x −1309.12, z −48.95, yaw −1.1157. HILL is x 705.8, z −758.2, yaw 2.0592. CROSS is x −1035.3, z −198.7, yaw −2.6865. CHASE is the normal player camera. WIDE is `walk.towing.view(id, [12, 8, 12], 55)`. "Bench" means `bench` in Node. "Full brake" is `brake: 1` from a steady speed until the pair stops. Trailers have a 12% tongue share unless stated. Expected values are prototype results unless arithmetic is shown. The tolerance is 10% on distances and times and 0.08 on damping ratios. If a value is missed, record the measured one and look for the fault. Do not retune the tyres to hide it.

1. Milestone 1, player view. LOT, CHASE, `suv` with an empty `utility`. Run `hold: 15, steer: 0.5` for 8 s. Articulation settles at 29° ± 4°, the trailer cuts inside the car's line, and the ball gap in `trace` stays under 0.01 m.
2. Milestone 1, wide view. RUN, WIDE, the same pair at 50 km/h, full brake: 12.1 m. On the bench the loaded trailer takes 14.8 m, and behind `pickup` the empty and loaded ones take 11.9 and 14.0 m.
3. Milestone 1, edge case. HILL, WIDE, the same pair with `hand: 1` for 10 s. Neither body moves more than 5 mm, and a second, unhitched trailer beside them is asleep. Then call `clear()` while hitched. No joint or body with the trailer's id remains.
4. Milestone 2, player view. LOT, CHASE, empty `utility` behind the `suv`, unhitched, gap 3 m, `hold: −5` from 0 s. The ball must travel 3 − 0.35 = 2.65 m at up to 1.39 m/s, at least 1.9 s, so `hitched` arrives between 1.9 and 2.9 s. In `trace` the coupler closes on the ball by at most 0.02 m in any step (1.8/120 = 0.015).
5. Milestone 2, wide view. LOT, WIDE, the same pair hitched and still. `key('KeyH', 4.0, 4.4)` does nothing. `key('KeyH', 5.0, 5.7)` sends `unhitched` at 5.50 ± 0.02 s, and the jack is solid at 5.80 s. Drive forward 1.0 m and back: no latch. Drive forward 2.0 m and back: it latches.
6. Milestone 2, edge case. LOT, WIDE. With a fixed body 2 m wide, 1 m high and 0.1 m thick between ball and coupler at a gap of 0.3 m, `hitch` returns `blocked`. Without it but with the trailer turned 65°, it returns `angle`. At 0° it returns `ok`. The lab's bodies are never saved, so for the reload call `bodyLab.clear()`, use `place` with `live: true` to hitch a `utility` to a parked car with a saved key, call `walk.things.flush()` and reload the page with the same case. `towOf` names the same car, and the gap is under 0.02 m. With 0.20 m added to the saved trailer's position, it returns Parked.
7. Milestone 3, wide view. RUN, WIDE, `suv` with each loaded kind, 50 km/h, full brake: `utility` 14.8 m, `snowmobile` 13.8, `boat` 17.1, `enclosed` 13.1, `hauler` 12.9. With the trailer's brakes unplugged, `enclosed` takes 25.7 m.
8. Milestone 3, player view. LOT, CHASE. Place the `suv` alone, then with the loaded `enclosed`. The body at the rear axle sits 0.067 ± 0.015 m lower, and `tongueKg` is 0.12 × 2,400 = 288 ± 5%. Then `setLoads` with 2,086 kg returns `over`, because 1,090 + 2,086 = 3,176 is above 3,175, and the old load stays.
9. Milestone 3, edge case, bench. `pickup` with the loaded `hauler`, 50 km/h, full brake: 12.6 m dry, 16.3 m at wetness 1, and 37.6 m on 0.05 m of snow, where the trailer's wheels lock. At LOT in WIDE, a 15 m/s side wind for 3 s moves the standing loaded `enclosed` less than 0.05 m.
10. Milestone 4, bench. `suv` with the loaded `enclosed`. Damping is 0.35 at 80 km/h and 0.28 at 100 with a 12% share. With 0% it is 0.14 at 60 and −0.10 at 100. The speed of zero damping is 80 ± 10 km/h at 0% and above 140 at 12%.
11. Milestone 4, wide view. RUN, WIDE, the same pair, `hold: 80, line: true`, `nudge` 2,000 N·m·s at 0 s. At 12% the swing peaks near 3.5° and is under 0.2° after 4 s. At 0% it peaks near 6.4° and is larger in seconds 6 to 8 than in seconds 0 to 2. Repeat at 0% with `brake: 0.3` from 2 s: the swing is under 1° after 8 s.
12. Milestone 4, player view. LOT, CHASE, `suv` with an empty `utility`, `hold: −5.4, steer: 1`. Articulation reaches 75° at 2.4 ± 0.4 s and never passes 85°, with one `folded` event. Then `hold: 8, steer: 0`: it is under 10° within 9 m, and the bodies never pass through each other.
13. Milestone 4, edge case. LOT, WIDE, `suv` with the loaded `boat`, driven at 50 km/h into a fixed body 6 m wide, 3 m high and 1 m thick, 25 m ahead. `broken` and then `chain` arrive in that order, and the kinetic energy of the pair never rises by more than 1% in a step after contact. Then cross the first median kerb at CROSS at 20 km/h with the empty `utility`: no `broken`.
14. Milestone 5, player view. LOT, CHASE, `pickup` with the loaded `hauler`, `hold: −5.4`, `steer: 1` for 1 s, then no steering for 6 s. Articulation peaks at 21° ± 3° and holds 18° ± 3°. The boom reads 7.72 + 7.00 = 14.72 ± 0.1 m.
15. Milestone 5, wide view. LOT, WIDE, the same pair starting at 3.5° of articulation, `hold: −5.4`, no steering. It is under 1° after 2 s. Repeat with `steer: 0.2` from 1 s: the help stops in that update.
16. Milestone 5, edge case. LOT, CHASE, an unhitched `utility` behind the `suv`, reversing at 3 km/h from a gap of 7 m. The pitch is unchanged at 7 m and 0.12 rad higher once the gap is 5 m. With a fixed wall 10 m behind the hitched pair the camera stays in front of it.
17. Milestone 6, wide view. LOT, WIDE, parked `hauler`, ramps lowered with `ramps`. Drive the `sedan` up at `hold: 5` and stop it with its front wheels on the yellow line. Its body never touches the ramps. `tongueKg` is 120 + 1,305 × 0.50/4.30 = 272 ± 10%. E lets the player out onto the ground and back in.
18. Milestone 6, player view. RUN, CHASE, `pickup` with that load, 50 km/h, full brake: 12.6 m. Strapped, the car moves under 0.02 m on the deck. Unstrapped, it moves under 0.10 m.
19. Milestone 6, edge case, bench. `pickup` with the car at s = −1.14, a share of −9.8%, 80 km/h, `nudge` 2,000: the swing in seconds 4 to 6 is at least twice that in seconds 0 to 2 (prototype 17.2° against 5.2°). At 60 km/h it dies away. At s = 0.50 and 80 km/h it is under 0.1° after 6 s. At LOT, unhitch the tail-heavy hauler: it tips back onto its tail with no step faster than 3 m/s at the coupler.
20. Milestone 7, player view. LOT, CHASE, each kind behind the `suv`. After the reset call `walk.waterloo.set({sky: 'Clear', minute: 1290})` for 21:30. Tail lamps are on, brake lamps follow the car's in the same frame, and all go dark in the frame after `unhitched`. At articulations of 0°, 45° and 75° no part of tongue, jack or chains passes through the bumper.
21. Milestone 7, wide view. LOT, WIDE, all five kinds in a row beside `sedan`. Each is recognisable at 60 m, its sizes match the table within 0.02 m, and triangles, atlas size and 16.0 MB agree with the budgets.
22. Milestone 7, edge case. LOT, WIDE. For each kind, at each switching distance, capture both levels from one pose through `detail`. At most 0.5% of the trailer's pixels differ by more than 4/255, and none by more than 16/255. `failModel(1)` shows the model after one retry at 5 s. `failModel(2)` shows grey boxes on a hitched trailer and nothing, with no collision, for a parked one.
23. Milestone 8, player view. Fresh save, the setup's case but no lab reset, `walk.go(−497.83, 877.26, −0.6662, 0.2)`. Driveway 1180362789 holds an empty `utility` at x −494.12, z 872.54, yaw 2.4754, 6.0 m ahead, coupler towards the street. If the overlap rule moved it, `placements()` gives the distance and the trailer stands there.
24. Milestone 8, wide view. The same case, no lab reset, since the lab hides traffic. PLAZA, `walk.go(258.817325, −246.919818, 2.061, 0.3)`. `trip('utility', '2026-06-16T12:00')` starts one guided pair on a route past the camera. Follow it for 60 s in WIDE: the ball gap is 0, the trailer stays on the road, and no car comes closer than 1.3 m behind it. Then push it with a test body: `hitched` and the joint follow in the step after the first contact, without a jump in pose.
25. Milestone 8, edge case. `placements()` reports 29 chosen, 2 too small and 27 placed, less any it lists as overlapping. `trips(10000, 1, date)` counts only trips by vehicles with balls. At noon on 16 June 2026, 10.5% ± 1 tow. At 3:00 none do. On Friday 13 February 2026 at 15:00, 4% ± 0.7 tow `snowmobile`. `trips` takes its date as an argument, so it needs no harness case. The two traffic test files pass unedited.
26. Milestone 8, performance, on Ralph. Nothing was timed for this spec, so first record the median physics step over 600 steps at PLAZA without trailers. Then one hitched trailer adds at most 0.06 ms and 8 free pairs at most 0.60 ms (chosen, 7% of an 8.33 ms step). Joints and body torques stop `islands.ts` splitting the solve, so measure both. With 12 trailers in view, four at each level, trailers draw at most 97,920 triangles in 16 calls, plus 5 for shadows.

## Out of scope

- Landscaping loads, crews and snow plows: `landscaping-and-snow-contractor-rigs`. Travel and tent trailers and motorhomes: `campers-rvs-and-trailers`. Highway tractors with fifth wheels: `semi-trucks-and-trailers`.
- Hooks, flatbeds and impounding: `tow-trucks` and `towing-and-impound`.
- Launching and driving the boat: `small-watercraft`. Riding a snowmobile has no wishlist item.
- Pickup and box truck bodies: `full-size-pickups`, `midsize-pickups`, `heavy-duty-pickups` and `box-trucks-and-moving-rentals`.
- Carrying boxes by hand into a trailer: `moving-boxes-dollies-and-pallets`. Storage screens: `trunk-and-cargo-storage`.
- Dents, burst tyres and lost wheels: `vehicle-damage-and-deformation` and `tyres-wheels-and-mechanical-damage`. Plate design: `ontario-licence-plates`.
- Bicycle trailers, garden tractors, sway bars and weight-distributing hitches have no owner and are not made here.
