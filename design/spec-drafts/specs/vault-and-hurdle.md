# Vaulting and hurdling low obstacles

## Summary

Run at a low obstacle, press Space, and the student goes over it and keeps running at the same speed. It works on fences, stair railings, bike racks, benches, picnic tables, planters, hedges, car hoods and concrete barriers from 0.25 to 1.40 m high. A low obstacle is stepped over, and a higher one gets a side vault at a jog or a speed vault at a run. The hand stays on the real top while the body passes. When a vault is not possible, the same press gives the ordinary jump on the same solving step, so Space never feels dead. The item adds no prompt, meter or key.

## References

Web research was finished in December 2026. Web pages supply design direction only. Measurements of the game come from its own code and data.

* [Fortnite Wiki, Movement](https://fortnite.weirdgloop.org/w/Movement), last edited 11 September 2026. It says "When running up to short obstructions or an exposed window the player can choose to hurdle over it, putting them past the object" and "Hurdling does not drain stamina". It records that hurdling arrived in v23.00, was switched off in December 2022 and returned in v28.00 with "Now requires pressing Jump to perform". Take the required press, the free stamina and the end point past the object.
* Epic, [Player Movements in Fortnite Creative](https://dev.epicgames.com/documentation/en-us/fortnite/player-movements-in-fortnite-creative), undated in the copy read. It says "When players are running towards a wall or other obstacle, they can press the jump control to automatically hurdle". It gives no height, distance or duration.
* [Fortnitenews, v23.00 Creative patch notes](https://fortnitenews.com/patch-notes-for-creative-v23-00/), 4 December 2022, seen only as a search extract. The first version was automatic when sprinting. The v28.00 rule replaced it, so do not copy it.
* Human Movement, [110 m hurdle kinematics](https://hummov.awf.wroc.pl/Efficiency-factors-in-110-metre-hurdle-clearance-techniques-kinematics-among-specialist,183131,0,2.html), 22 March 2024. Specialists take off 1.95 ± 0.19 m before the hurdle, land 1.65 ± 0.16 m after it and fly for 0.373 ± 0.030 s. Take the scale of the takeoff and landing distances.
* [Perceptive Humanoid Parkour](https://arxiv.org/html/2602.15827v1), February 2026. It treats a speed vault and a dash vault as separate skills, uses obstacles of 0.36, 0.58, 0.76, 0.94 and 1.25 m, and reaches 3.41 m/s during a vault. Take the height range and the separate styles.
* [Study of parkour coaches on the kong vault](https://www.researchgate.net/publication/355038350_Using_the_Expertise_of_Parkour_Coaches_to_Understand_Parkour_Movement_The_Kong_Vault), 2021, seen only as a search extract. Waist height is the most common vault height, and approach speed matters.
* Utility Structures, [OPSD and MTO barriers](https://utilitystructures.com/highway-security-barriers/opsd-mto-barriers/), © 2024. An Ontario Type T concrete barrier is 0.815 m high and 4.000 m long. A search extract of the [OPSD 911.180 drawing](https://mconpipe.com/wp-content/uploads/2025/05/Type-T-OPSD-911.180-1.pdf), which could not be opened, gives a base 0.600 m wide and a top 0.230 m wide. The widths are weaker evidence.
* University of Waterloo, [Daily Bulletin](https://uwaterloo.ca/daily-bulletin/2026-07-09), 9 July 2026. It reports a lane closure on Ring Road. No dated source placing concrete barriers there was found.
* Game data: `src/site.ts`, `src/park-fence.ts`, `src/park-kit.ts`, `src/west-lawn-plots.ts`, `src/cycle-parking.ts`, `src/graduate-steps.ts`, `src/site-stairs.ts`, `src/stalls.ts` and the car models, all read in December 2026.
* Dependencies: [Ledge grabbing and mantling](ledge-grab-and-mantle.md), [Locomotion gaits](locomotion-gaits.md) and [Jumping, falling and landing](jump-and-landing.md). Traversal markup has no spec. Its wishlist entry asks every asset to declare "vaultable tops", but promises generation from geometry only for "ledges and seats".

**No footage was timed for this spec.** Every duration below is therefore chosen. The builder must count frames from Fortnite hurdles before finishing milestone 1, as check 7 describes.

## Player experience

The player runs across a lawn towards a park fence and presses Space a stride away. The student gathers, drives up, plants one hand on the rail, throws both legs over beside it and lands running. The fence passes under the body without a bump, a pause or a change of camera. The whole move takes about half a second.

Speed and height decide how it looks. A knee-high rail is stepped over with no hands. A picket fence gives an upright side vault at a jog and a tilted speed vault at a run. On a picnic table or a car hood the hips glide across and the hands walk along the top. A hedge gets no hand plant, because leaves hold no weight. It rustles as the legs brush through.

Nothing on screen offers the move. The player learns it because the press works. If the fence is too tall, too far away or has a wall behind it, the student makes the ordinary jump at once.

A good version feels like running with an extra beat in it. In a bad version the student stops, snaps to a start point, floats along a rail, plants a hand in the air, walks after landing, ignores Space, or vaults a fence the player was only jogging beside.

## Behaviour and numbers

Movement runs at 120 solving steps per second. Positions are metres east, height above sea level and metres south. Other heights are metres above the takeoff feet. "Chosen" marks a value with no measured source and is followed by its reason. The standing body is 1.74 m tall with a 0.29 m radius. Its pelvis is 0.95 m and its shoulder 1.464 m above the feet.

### When Space becomes a vault

**Speeds that exist today.** The keyboard gives 1.93 m/s with W and 5.8 m/s with W and Shift. Nothing gives 3.0 or 7.0 m/s until locomotion-gaits is built, and that spec keeps the old speeds on `?qa` pages. Until then only runs at 5.8 m/s, and players still speeding up or slowing down, can vault. The test control sets other speeds directly.

The test runs once, on the solving step that receives a Space press while the feet are supported. A buffered press that jump-and-landing would spend on the landing step runs the same test there. Every condition must hold.

| Quantity | Value | Source or reason |
|---|---|---|
| Entry speed V | at least 2.5 m/s towards the obstacle | Chosen. Walking is 1.4 m/s, or 1.93 m/s in today's profile, and jogging is 3.0 m/s, so walking always gives the ordinary jump. |
| How V is read | the greatest horizontal speed towards the obstacle in the last 0.10 s, capped at 9.0 m/s | Chosen. A press just after bumping the fence still works. No gait reaches 9.0 m/s. |
| Movement input | held, and within 60° of the travel direction | Chosen. It separates running at the fence from sliding past it. |
| Height H, obstacle top minus takeoff feet | 0.25 to 1.40 m | Chosen. The controller already steps over 0.20 m. The city's most common fences are 1.30 and 1.35 m, and 1.40 m still covers them on gently sloping ground. |
| Distance d, capsule centre to the near face along the travel direction | from contact up to 0.45 s × V | Chosen. This is 1.125 m at 2.5 m/s, 1.350 m at 3.0, 2.610 m at 5.8 and 3.150 m at 7.0. A runner takes about one stride in 0.45 s. |
| Approach angle from straight on | at most 45° | Same limit as the ledge grab. |
| Crossing length D, along the travel direction | at most 2.20 m, or 1.20 m when H is 0.60 m or less | Chosen. 2.20 m covers the widest hood, 1.93 m. A longer low object is something to step onto, and the ordinary jump does that. |
| Unbroken width of the top, across the path | at least 0.50 m, with the path at least 0.25 m from each end | Chosen. Single posts, tree trunks and bollards are therefore refused. |
| Post or finial near the path | none higher than H + 0.15 m within 0.35 m of the path | Chosen. The hip and trailing leg need that width. |
| Landing ground | from less than 3.00 m below the takeoff feet up to the smaller of 0.30 m and Z − 0.05 m above them | Chosen. Jump-and-landing turns a drop of 3.00 m or more, closing at 7 m/s or more, into a hard landing. Today's `floorAt` finds built floors only down to 1.8 m below the feet it is given, so repeat the query from lower feet until 3.00 m is covered. |
| Water and the map edge | the landing point is dry or `swimmable`, and inside the map edge | From code. `fence()` in `sweep.ts` stops the walker at any other water and at the edge, so such a path is refused as `blocked`. Only Silver Lake is swimmable. |
| Support | not riding a vehicle or train, and not sliding on steep ground | From code. `step.ts` allows no launch there. |
| Clear space | the crouched body fits along the path to the clear point, with 1.74 m of headroom above height Z | Derived. At the greatest height that is 0.795 + 1.74 = 2.535 m above the takeoff feet. |

H is taken from the highest point of the drawn top within 0.25 m to each side of the path. This matters on stairs. The collision strip of a sloping handrail is a flat block as high as its upper end, so it must not be used for H. At the graduate steps the strip stands at 8.310 m, but the drawn rail halfway down is at 7.861 m.

Only the first obstacle along the path is considered. The solver never looks past an obstacle it refuses. When two objects overlap or stand less than 0.25 m apart along the path, treat them as one obstacle, with the higher top and the combined crossing length. This covers bikes standing in a rack.

For every refusal, the ordinary jump starts on the same step with its own speed, lift and rules. A held Space never starts a vault. A vault never starts without a press, because the current Fortnite rule needs one.

### Which rule decides

* A supported press goes to the vault first and to the ordinary jump if the vault refuses. A supported press never mantles.
* A press in the air belongs to ledge-grab-and-mantle and never vaults.
* The press that starts a vault is spent. If Space stays down, the ledge grab must not treat it as a held reach after release. The player must press again. Today `propose()` sets `reach` from `input.jumpHeld` and calls `Walker.grab` before it asks any registered plan, so the vault must hold `reach` false there until Space has been released once.
* Swimming, sitting, driving, custody, a knockdown or a full-body activity blocks a vault as it blocks a jump.

### The path

The horizontal speed is V in the entry direction for the whole move. Four parts follow one another.

1. **Approach.** If d is greater than 0.30 s × V, keep running until the distance left is 0.30 s × V. This takes d/V − 0.30 s, which is at most 0.15 s. The body starts to gather on the step of the press.
2. **Rise.** The rise takes t_r = max(min(d, 0.30 s × V)/V, 0.16 s). With s running from 0 to 1, the feet height is Z × (2s − s²). It ends at the near face with no vertical speed. When d is under 0.16 s × V, the forward speed during the rise is d/0.16 s, and V returns at the near face. The 0.30 s and 0.16 s are chosen so that a late press is quick but the body never appears to jump in one frame.
3. **Cross.** The feet stay at height Z for D/V.
4. **Drop.** The feet fall as Z − 7.9t², which is the gravity jump-and-landing uses. Control returns fully at the **clear point**, where the body centre is 0.30 m / cos(approach angle) past the far face. That is 0.300 m straight on and 0.424 m at 45°. From there jump-and-landing owns the fall and the landing. If the feet touch ground before the clear point, the student runs on along it.

The crossing height Z is the height of the feet root above the takeoff feet. The drawn legs are lifted over the top separately.

* For H up to 0.60 m, Z = 0.100 + 0.50 × (H − 0.25).
* For H above 0.60 m, Z = 0.275 + 0.65 × (H − 0.60).

The two lines meet at 0.275 m. The slopes are chosen so that the standing pelvis is always above the top and the body rises no more than it must.

| H, m | 0.25 | 0.60 | 0.815 | 1.00 | 1.20 | 1.30 | 1.35 | 1.40 |
|---|---|---|---|---|---|---|---|---|
| Z, m | 0.100 | 0.275 | 0.415 | 0.535 | 0.665 | 0.730 | 0.763 | 0.795 |
| Standing pelvis above the top, m | 0.800 | 0.625 | 0.550 | 0.485 | 0.415 | 0.380 | 0.363 | 0.345 |

These are the timings on level ground. An event happens on the first step at or after its time, so its step number is its time × 120, rounded up. The columns count steps from the press. The last column assumes that forward and run stay held after the clear point, with today's 5.8 m/s target.

| Case | H | D | V | d | Rise starts | Near face | Far face | Clear | Land | Landing past far face |
|---|---|---|---|---|---|---|---|---|---|---|
| Fence at a run | 1.00 | 0.094 | 5.8 | 1.16 | 0 | 24 | 26 | 33 | 58 | 1.51 m |
| Latest press at a sprint | 1.40 | 0.094 | 7.0 | 0.29 | 0 | 20 | 21 | 26 | 59 | 2.09 m |
| Earliest press at a sprint | 1.40 | 0.094 | 7.0 | 3.15 | 18 | 54 | 56 | 61 | 94 | 2.09 m |
| Slowest and deepest | 1.40 | 2.20 | 2.5 | 1.125 | 18 | 54 | 160 | 174 | 198 | 1.00 m |
| Lowest and slowest | 0.25 | 0.094 | 2.5 | 0.29 | 0 | 20 | 24 | 39 | 38 | 0.28 m |
| Concrete barrier | 0.815 | 0.60 | 5.8 | 1.16 | 0 | 24 | 37 | 43 | 64 | 1.33 m |

The last row is 1.16/5.8 + 0.60/5.8 + √(0.415/7.9) = 0.533 s. The fastest upward speed is 2 × 0.795/0.16 = 9.94 m/s, and it lasts for only the first step. The largest time lost to a late press is 0.16 − 0.29/7.0 = 0.119 s.

### Speed carried through

The speed at the clear point equals V. Releasing the movement keys or turning during the move changes nothing until then, and afterwards the ordinary air and ground rules apply. In the air, `arc.ts` closes the gap to the held target by 1 − e^(−4t). A student vaulting at 5.8 m/s with run held therefore lands at 5.8 m/s. From 7.0 m/s today's 5.8 m/s target gives about 6.2 m/s at landing, and from 3.0 m/s with run held the student gains speed. Once locomotion-gaits supplies 3.0 and 7.0 m/s targets, those speeds are kept too, and the landing distances change with them.

The held keys can be read during a vault only through the `mantleInput` intent described under Interfaces. While the body is `climbing`, `can()` refuses move, run and jump, `Controls.tick` zeroes the axes, and the Space and `#jump` handlers drop the press. No stamina is spent, following Fortnite. The camera keeps its aim, distance and ordinary height smoothing. The player can look around freely, and the body faces the travel direction until the clear point.

A Space press in the last 0.15 s before landing is buffered by jump-and-landing. On the landing step it becomes another vault if an obstacle qualifies, and an ordinary jump otherwise. This works only after a `soft` landing. A drop of 0.75 m or more from the takeoff feet grades as `crouch` or worse, and `resolve()` in `controller.ts` then clears the buffered press.

### Styles

| Style | When | What the body does |
|---|---|---|
| Step-over | H up to 0.60 m, at any allowed speed | The lead leg goes over first, then the trailing leg. No hand touches. If D is over 0.60 m, one foot touches the middle of the top. |
| Side vault | H above 0.60 m and V below 4.50 m/s | One hand plants. The body stays within 35° of upright and both legs swing through together on the other side. |
| Speed vault | H above 0.60 m and V of 4.50 m/s or more | One hand plants. The body tips sideways by 61° at the middle of the crossing, and the lead leg reaches forward to land first. |

The 4.50 m/s boundary is where locomotion-gaits changes the name from jog to run. The 0.60 m boundary is chosen because a 1.74 m person can lift a foot over knee height without a hand.

* **Deep firm tops.** When D is over 1.00 m and H is over 0.60 m, both hand styles add a hip glide. The drawn pelvis comes down to 0.12 m above the top, the legs go forward, and the torso leans back 35°. Only the pose changes, never the path.
* **Soft tops.** A hedge keeps the style of its height and speed, but the hand passes 0.10 m above the leaves and never plants.
* **Lead side.** The lead leg is the foot that `read()` in locomotion-gaits says will plant next. The planting hand is on the opposite side. If that hand holds an item, mirror the move and use the free hand.
* **Full hands.** If both hands hold something, keep it against the chest and run the same path with no plant. `held-props-and-grips/orders.ts` drops its hand pose while `player.mantle` is set, so milestone 4 must let it continue for `kind: 'vault'`. A student carrying a person or an object that limits speed below 2.5 m/s cannot vault, because the speed rule already refuses it.

### Hand contact

In a hand style, the pose lowers the drawn pelvis to 0.30 m above the top and tips the torso, so the shoulder is 0.30 + 0.514 × cos 61° = 0.549 m above the top. The 0.514 m is the distance from pelvis to shoulder. A side vault reaches the same shoulder height by bending at the waist while its hips stay under the body. The arm reaches 0.640 m to the palm with the elbow almost straight, so the palm can stay on one spot while the shoulder is within √(0.640² − 0.549²) = 0.329 m before or after it. That is 0.658 m of travel, or 0.219 s at 3.0 m/s, 0.113 s at 5.8 and 0.094 s at 7.0.

The palm is placed at the middle of the top when D is up to 0.65 m. For a deeper top the first palm goes 0.15 m past the near edge and the other palm 0.15 m before the far edge. The palm sits 0.20 to 0.35 m to the side of the path, and at least 0.05 m from the end of the top. While planted it stays within 0.01 m of the drawn surface and moves less than 0.005 m between drawn frames. It lets go when the arm reaches its limit.

### Cars

Only a parked or stopped car qualifies. The path crosses the hood or trunk, never the cabin. The whole path, with 0.25 m to each side, must lie inside one of these regions, where forward is local −z.

| Model | Hood region, local z | Height of hood on the centre line, front to back | Trunk region, local z | Trunk height |
|---|---|---|---|---|
| sedan and visitor sedan | nose to −1.30 | 0.75 to 0.92 m | 1.80 to tail | 0.97 m |
| utility | nose to −1.30 | 0.95 to 1.11 m | none | none |
| hatch | nose to −1.30 | 0.75 to 0.93 m | none | none |
| fleet | nose to −1.30 | 0.73 to 0.88 m | 1.80 to tail | 0.94 to 0.88 m |

The heights were measured from the car models. The cars' half widths are 0.907 m for the sedan, 0.965 m for the utility, 0.880 m for the hatch and 0.920 m for the fleet car, so a straight crossing is 1.76 to 1.93 m long. A path along the car from nose to tail meets the cabin and is refused as `deep`. The car does not move, dent or sound its alarm.

### Sound

On the plant, call `foot(side, surface, run, landing, place, coatings)` on the sound engine with `run` 0, `landing` 0.35 and the palm position. The engine has no plain weight. Its gain is 0.136 + 0.072 × run + 0.109 × landing plus a random part of up to 0.024, so the plant is 0.174. That is quieter than a running step at 0.208 but louder than a walking step at 0.136. A hedge calls it with `grass` and `landing` 0.50 between the near and far face, which gives 0.191 × 1.197 = 0.228 against 0.249 for a running step on grass. Both values are chosen.

The surfaces today are only `carpet`, `tile`, `asphalt`, `paving` and `grass`. No metal or wood recording exists. Keep the obstacle's own surface name in the event, and pass `paving` for every firm top until the sound owner adds more. The landing sound comes from jump-and-landing. Ordinary steps stay silent during the crossing, because `Sound.tick` needs `grounded`.

## States and edge cases

### One timeline from the press

| Moment | What happens | What others can see |
|---|---|---|
| Press, step 0 | The test runs. On success the obstacle, path, style and planting side are final. | `accepted`, or `refused` with a reason followed by the ordinary jump. |
| Hold or release | Neither changes the vault. | Nothing. |
| Second press before the clear point | It is remembered for 0.15 s, once `mantleInput` lets the press through. The vault passes it to the ordinary buffer at the clear point. | Nothing. |
| Near face | The hand plants, or the foot or body begins to cross. | `contact`. |
| Clear point | The obstacle becomes solid again and the player regains control. | `clear`. |
| Landing | Jump-and-landing resolves it. | `landed`, with speed and drop. |

A started vault cannot be cancelled by the player, because the longest lasts 1.65 s. A refused press is a jump, so a miss does not exist.

If the landing comes before the clear point, `landed` is sent first and `clear` second. Each is sent once.

`propose()` can run more than once for one solving step, for example when a door moves or a step is suspended. The test and the path must therefore change nothing there. Final choices, `accepted`, `refused` and every other event are published only when the controller commits the step.

### Interruptions

* **The obstacle breaks or disappears.** During the approach, end the vault and start the ordinary jump on that step. After the rise begins, finish the path. The hand leaves the missing top within 0.10 s. No fence, bench or rail can break in today's game. Only door leaves and removable damage-model pieces set `breached`, so the test fixture supplies the break.
* **Something new blocks the path.** Test the next step before moving. If it is blocked, go back along the path already travelled at 3.0 m/s to the last place where the body can fall freely, then release with no horizontal speed. If that place is on the near side, the student drops there. The student is never pushed through or left inside anything. The 3.0 m/s is chosen to look like a stumble back.
* **A knockdown, arrest, teleport or fast travel.** End the vault at once, restore the obstacle's collision and drop the hand target. A knockdown passes V and the current vertical speed to the ragdoll. `Walker.teleport` clears `player.mantle` itself and then calls `onTeleport`, so `advance` must also cancel whenever its own mantle object is no longer on the player. Losing window focus calls `clearEdges`, which drops a remembered press but does not end the vault.
* **Pause.** The solving steps stop and later resume from the same step.
* **A late or stale result.** Each vault has a session and generation number. A sound, layer or index result with an old number is dropped.
* **A failed start.** Prepare the path, the ignored set and the body layer first and commit them together. If any part throws, log it once and give the ordinary jump. If only the pose layer fails, run the path with the ordinary jump pose.
* **An index that is not ready.** While a map area is still loading, its obstacles do not exist for the solver, and a press gives the ordinary jump.

### Contact with other things

* **Walls, glass, doors and floors.** Any of them inside the swept path refuses the vault as `blocked`. This includes a closed glass door behind a railing. An open door leaf is an obstacle too. Vaults work indoors by the same rules, and a low ceiling refuses them as `headroom`. An open window with a sill between 0.25 and 1.40 m high and 2.54 m of clear height above the floor passes the same test, once whichever item opens windows supplies a record for the sill. This item supplies none.
* **People and animals.** If anyone stands within 0.40 m of the path up to the landing point, the press is refused as `person`. If someone steps in after the vault starts, neither body is moved during the crossing, and the ordinary contact rules take over at the clear point. A person sitting on a bench makes it `person`. The controller's world casts leave people out, so this needs its own distance test against the walking and seated residents in `crowd.selected`, active encounters, picnic groups and animals. The `separate` callback that `main.ts` gives the controller pushes the player away from people, and must be skipped until the clear point.
* **The obstacle.** It receives no force and no damage. A movable object qualifies only when it is at rest and has a mass of 40 kg or more. A lighter one is refused as `loose`, because a hand plant would tip it. An obstacle moving faster than 0.5 m/s is refused as `moving`. A slower one is taken as it stands at the press.
* **Two obstacles close together.** The path has to be clear only up to the clear point. A second rail farther on is met with ordinary collision, or with another press. This is common on footbridges, whose two rails stand about 2.1 m apart. A student who vaults onto such a deck at a run is stopped by the far rail.

### Time, weather and saving

Darkness, rain and temperature change nothing. On snow or ice the vault is the same, and the ground's own grip rules apply after landing. Snow lying on a top does not change H until an item supplies a new top height. Injury and drunkenness do not refuse a vault. Nothing is saved. A reload during a vault places the player at the last saved position by the existing rules.

Residents do not vault in this item. Their pathfinding does not change.

## Interfaces

Code goes in `src/things/vault-and-hurdle/`. Use `obstacles.ts` for records, `solve.ts` for the pure test, `motion.ts` for the path, `pose.ts` for the body layer, `qa.ts` for test controls and `thing.ts` for registration. Tools go in `tools/things/vault-and-hurdle/`. The feature requires `player-controller`, `jump-and-landing`, `player-activity-state` and `character-animation`. An error in any feature's setup stops the map, so skip a bad obstacle record with one logged warning instead of throwing.

### Provided

* `near(at, radius, level)` returns obstacle records. A record has a stable id, a kind, a source, a centre line or box in plan, a top line with a height at each end, a depth, the surface name, `firm` or `soft`, `spiked` or not, mass if movable, a revision, and the barriers and physics body that form its collision.
* `choose(request, records)` is pure and returns a vault plan or a reason. Reasons are `slow`, `input`, `low`, `high`, `far`, `angle`, `deep`, `narrow`, `post`, `drop`, `rise`, `blocked`, `headroom`, `person`, `moving`, `loose`, `spiked` and `none`. When several apply, the first in that order is reported.
* `begin(plan)`, `advance(step)` and `cancel(cause)` run it.
* `onVault(listener)` publishes `accepted`, `contact`, `clear`, `landed`, `interrupted` and `refused`. Each event has the session, generation, obstacle id, kind, style, H, D, V, position and step. Listeners run inside the solving step, so they may only record and return. An error from one listener is logged and does not stop the others.

| Later item | Hook it uses |
|---|---|
| `sport-parkour` | `accepted`, `clear` and `landed`, with style, speed and step, to time and score lines. |
| `fence-climbing` | The `high`, `spiked` and `slow` refusals with the obstacle record. That item owns every fence crossing above 1.40 m, over spikes, or from below 2.5 m/s. |
| `railings-and-handrails`, `yard-fences-and-gates`, `benches`, `bike-racks`, `picnic-tables-and-firepits` | They supply records with drawn tops for new pieces. |
| `construction-barriers-and-hoarding` | It places concrete barriers and supplies records with the profile under Coverage. |
| `climb-onto-vehicles` | It owns getting onto a car. A press at a hood within the vault rules crosses it. |
| `slope-slide` | It reads the `landed` speed. |
| Trespass and yard owners | They read `clear` to learn that a fence was crossed. This item sets no crime. |

### Needed from others

| Owner | Need | Until it lands |
|---|---|---|
| traversal-markup | Records of vaultable tops with the fields above and a change signal. | The adapter in `obstacles.ts` builds them from today's `Barrier` strips and boxes, the drawn rail profiles and the parked cars. |
| locomotion-gaits | `read()` for speed and the next planned plant. It is specified but has no code yet. | Use the controller's horizontal velocity, and the lower of the two feet as the one that has just planted. |
| ledge-grab-and-mantle | A managed climb that runs inside the 120 Hz commit, and the `mantleInput` intent that lets movement and Space through while `climbing`. It has no code yet. | This item makes the same change in `allowed()`, `valid()`, `propose()` and the `collect` choice in `main.ts`, for `kind: 'vault'`, and adds `mantleInput` in milestone 1 to player-activity-state's `index.ts` and `live.ts` and to `src/input.ts`. Whichever item is built second reuses it. |
| player-controller | A branch in `propose()` in `step.ts`, after the support test and before the ordinary launch. It must keep horizontal speed. Today's `answer.grip` path works only in the air and sets the velocity to zero, so it cannot be used. Casts already take `ignore` handles and a `test` filter. Every cast in the path and final validation must use them for all strips of the obstacle. `valid()` accepts any mantle at once, so the vault checks its own overlap. | This item makes the change with that item's tests. |
| jump-and-landing | A way to hand over a fall with height, velocity and the last supported height (the takeoff feet), and to mark Space as spent. It must also start the airborne layer, which today needs a `launch` event or a supported state, and `observe()` must not send `gripAccepted` for a vault. | This item adds the entry in `flight.ts` with that item's tests. |
| character-animation | `playLayer` of kind `recovery` with palm targets and a `sweep` that ignores the chosen obstacle. Without `sweep` the target is `missing`. Mask only the planting arm when the other hand holds an item, because a mask over a held arm stops its `held` layer. | These exist. Clips carry only joint rotations, so `pose.ts` must lower `Hips.position` itself, as the mantle does in `life.ts`. |
| damage model | A new revision when a fence breaks. | Compare `breached` each step. Only door leaves and removable pieces have it today. |

### Keep, replace and delete

Delete nothing. Keep the ordinary jump, the mantle and every collision strip. The only collision change is that the chosen obstacle is ignored for this player between the press and the clear point. Every other body still hits it.

While a vault runs, `player.mantle` is set with `kind: 'vault'` and the existing `start`, `x`, `y`, `z`, `tx`, `ty` and `tz`, plus `duration`. A second flag would have to be added to every reader. Each current reader is handled as follows.

* These read it only as "climbing" and stay unchanged: `src/recovery.ts`, `src/things/capture-harness/browser.mjs`, `food-and-drink-items/live.ts` and `tables.ts`, `physics-and-ragdoll/throws.ts`, `player-activity-state/thing.ts` and `fixtures.ts`, `tools/things/player-activity-state/check.mjs`, `tools/things/movement-test-courses/assert-route.mjs`, and the ground-snap line in `src/main.ts`.
* `held-props-and-grips/orders.ts` changes in milestone 4, as Full hands says.
* `src/physics.ts` moves a mantle over 0.52 s in `Walker.tick`. It must leave `kind: 'vault'` alone, because `advance` moves it.
* `src/life.ts` draws the mantle arms with the same 0.52 s. It must skip that drawing for a vault, and keep the foot shade and shadows it hides for a mantle. Until milestone 3 it uses the ordinary jump pose.
* `player-controller/controller.ts` and `step.ts` change as described above. The reported owner stays `climb`.
* `physics-and-ragdoll/falls.ts` clears the field directly and must call `cancel('knockdown')` first.
* `movement-test-courses/sites.ts` and `thing.ts` report the field. Their courses must still pass, and `slc-ledge` must report no vault.
* `jump-and-landing/qa.ts`, `flight.test.mjs`, `tools/things/jump-and-landing/high-falls.mjs`, `tests/free-roam.test.mjs` and `tests/park-roof-contact.test.mjs` start from the air or from rest, so no vault can begin. Run them again unchanged.

No saved value refers to a vault.

## Coverage

The rule is city-wide. Any obstacle record that meets the limits can be vaulted, with no list of places. The counts below came from a Node script run in December 2026 over the data that `tests/world.mjs` loads. It read 89,077 barrier strips and 8,910 solid boxes, merged the strips of one object, and tested each object straight on at its middle. It counted an object when its collision top is 0.25 to 1.40 m above the ground, with 7 m of clear run-up and 5 m of clear landing on at least one side.

| Kind | Source | Vaultable objects |
|---|---|---|
| Park fences, mostly 1.30 m | `src/park-fence.ts` | 1,325 |
| Mapped fences and hedges, 1.35 m and 1.00 m | `src/site.ts`, line 547 | 360 |
| Benches | `src/site.ts`, line 439 | 158 |
| Bike racks | `src/site.ts`, line 441 | 68 |
| Cream wood picket fence, 1.009 m | `src/west-lawn-plots.ts` | 61 |
| Garden planters | `src/park-gardens.ts` | 44 |
| Station and terminal pieces | terminal sources | 35 |
| Bridge rails | `src/site.ts`, line 507 | 34 |
| Picnic tables | `src/park-kit.ts` | 31 |
| Park benches | `src/park-kit.ts` | 16 |
| Arts courtyard furniture | arts sources | 7 |
| Stair railings | `src/graduate-steps.ts` and `src/site-stairs.ts` | 3 |
| About 60 other sources, 1 to 23 each | several | 222 |
| **Total** | | **2,364** |

Stair railings are undercounted. The script used the flat collision tops, and there are 127 strips from `site-stairs.ts` alone. The builder's census uses the drawn tops, so its stair count must be higher. Bridge rails are overcounted, because the script missed the partner rail about 2.1 m away. A recount that respects it found 7, so the total is about 27 (1.1%) too high.

Cars are counted separately. Of 6,663 parked cars, 705 have 5 m of clear run-up and 4 m of clear landing across the hood on at least one side. They are 175 sedans, 185 utilities, 162 hatches and 183 fleet cars. The number changes as cars come and go.

Two obstacles from the wishlist do not exist in the game today. This item still supports them, and milestone 2 supplies a test fixture for each.

* **Concrete barrier.** The record is 0.815 m high, 4.000 m long and firm, with a crossing length of 0.600 m at the base. The top is 0.230 m wide, and the palm goes on the top. `construction-barriers-and-hoarding` places real ones along Ring Road.
* **Split-rail fence.** The record is 1.00 m high, 0.12 m deep and firm, with posts 0.10 m above the top rail every 2.40 m. These sizes are chosen as ordinary garden sizes. `yard-fences-and-gates` places real ones.

Styles have no random share. They follow only from height, speed, depth and surface.

## Art direction

The item adds a body pose and no models, textures or shaders. The silhouettes must be easy to tell apart. A step-over is upright with one high knee. A side vault is a bent body over one straight arm. A speed vault is a long, tilted line from planted hand to leading foot.

The arms and legs move without pops. No joint turns faster than 1,200° per second, a limit chosen as fast but still readable at 60 frames per second. The gather starts on the press step and is complete in 0.10 s. The legs clear a firm top by at least 0.03 m. Clothing, bags and held items follow the body and must not pass more than 0.02 m into a firm top. The last pose blends into the running or landing pose over 0.12 s, with the leading foot down first. Both times are chosen to match the ledge grab's blend.

Render the poses beside the approved running student from character-animation, using the same materials and light.

**Budgets.** The item adds 0 triangles, 0 draw calls and 0 MB of texture memory, so no compressed texture format is used. Only one player vaults at a time, so the worst case is one body layer. The obstacle index may use at most 4 MB of memory, a chosen limit that nobody has measured. The test fixtures are plain boxes with 12 triangles each, and they exist only with `?qa`.

**Detail.** The player's student has no reduced model, so the pose cannot change with distance. Obstacles keep their own detail rules. The palm target comes from the full-detail top, and a reduced obstacle must not move its top away from the hand. Check 14 measures this.

## Milestones

```json
[
  {"title":"Run over thin fences without slowing","goal":"Add the obstacle records, the pure test, the four-part path and the controller branch for fences, pickets, bridge rails and sloping stair rails, with climbing input, the ordinary jump on every refusal and the test controls."},
  {"title":"Cross deep, soft and parked objects","goal":"Add benches, bike racks, planters, picnic tables, hedges and car hoods, plus fixtures for the concrete barrier and split-rail fence."},
  {"title":"Show the three styles with a real hand plant","goal":"Draw the step-over, side vault, speed vault and hip glide with fixed palms, clear legs, mirrored sides and surface sounds."},
  {"title":"Handle interruptions, touch and cost","goal":"Finish broken and blocked paths, people, knockdowns, two-handed items, touch and every drawing rate, keep the older movement tests passing and meet the time limit."},
  {"title":"Cover the whole map","goal":"List every obstacle in the city with an accept or a refusal reason, solve a vault over every accepted one, and check a route of real places."}
]
```

## Acceptance checks

### Setup for every check

These checks were worked out from the code and data. None has been run in the game. Milestone 1 supplies `tools/things/vault-and-hurdle/check.mjs`, which takes a milestone number and an absolute output folder outside the source. Follow the [jump checker](../../tools/things/jump-and-landing/check.mjs). Run muted Chrome on Ralph at 640 × 400 pixels and device scale 1, with a fresh local profile and `?qa` on localhost. Pass `when: '2026-06-16T12:00:00-04:00'`, `seed: 138` and `sky: 'Clear'` to `prime` and `settle` from the capture harness, with fixture `player-activity-state: {isolate:true}`. Answer `**/conditions*` with the same clock, as the jump checker does. The harness replaces `performance.now`, so save the real clock first for check 19. Wait for `walk.things.ready`, `player-activity-state/ready`, the student body, the terrain and the named obstacle record. Start with 100 health and empty hands.

**Test controls.** Milestone 1 delivers `walk.vaultTest` in `qa.ts`, present only with `?qa`. It removes residents and moving vehicles within 15 m of the site. It places the student at exact feet with `player.teleport`, because `settle` allows 0.1 m of drift. It sets a horizontal velocity along the yaw, fills the 0.10 s speed history with it, holds W and Shift unless a check says otherwise, and sends Space through the real input handler at a chosen solving step. It advances whole steps and returns feet, heading, velocity, phase, style, obstacle and events for each. It draws a named camera, places static boxes, and turns the vault feature, `courtDetail.full` and `ground.surfaces.full` on and off. Each box needs both a physics body and an obstacle record. Today's `walk.jumpTest` supplies only the body, and only at the lab. Fixtures vanish on reload. Milestone 2 adds a parked or moving car of a chosen model at a chosen pose. Milestone 3 adds the palm, joint and sound trace, a forced planting side, a forced held item and a picture comparison like `controllerTest.compare`. Milestone 4 adds a breakable box, a timed blocker, box masses, a placed resident, a two-handed item and a cost timer.

Yaw is in radians, and forward is (−sin yaw, −cos yaw). Step 0 is the step that receives Space, with the student already moving at V. Release Space after two steps. The normal player view has the camera yaw equal to the site yaw and a pitch of 0.18 rad. The wide view has a 55° vertical field of view and looks at the obstacle centre at 1 m above the start height. Capture both at the press, near face, far face and landing. Allow 1 step on times before landing, 2 steps on landing, 0.02 m on heights, 0.02 m on positions before landing and 0.15 m on landing position. The landing allowance covers small bumps in the ground.

| Site | Start feet | Yaw | V | H | D | Wide camera | Obstacle centre, east and south |
|---|---|---|---|---|---|---|---|
| A, mapped fence | (−814.869, 9.985, −579.922) | 0.4375 | 5.8 | 1.356 | 0.094 | (−821.09, 12.58, −576.69) | −815.380, −581.015 |
| B, park fence | (583.198, 0.119, 109.937) | 2.4704 | 5.8 | 1.308 | 0.088 | (588.86, 2.72, 114.06) | 582.449, 110.880 |
| C, picket fence | (552.394, −1.989, 857.732) | 2.7577 | 3.0 | 0.998 | 0.096 | (559.20, 0.61, 859.56) | 552.151, 858.333 |
| D, bench | (−307.264, 3.070, −182.987) | 2.8816 | 5.8 | 0.860 | 0.530 | (−300.48, 5.67, −181.26) | −307.630, −181.610 |
| E, bike rack | (445.981, 9.337, −374.759) | −2.6516 | 5.8 | 0.975 | 1.350 | (452.32, 11.94, −377.76) | 446.845, −373.140 |
| F, picnic table | (1119.432, −4.555, 311.018) | −1.4536 | 5.8 | 0.765 | 1.605 | (1119.07, −1.96, 304.01) | 1121.381, 310.789 |
| G, sedan hood | (−755.745, 15.710, −852.605) | −2.7011 | 5.8 | 0.888 | 1.814 | (−750.98, 21.71, −854.22) | −754.864, −850.735 |
| H, low rail | (24.660, 5.369, 22.241) | −2.2417 | 3.0 | 0.472 | 0.050 | (28.33, 7.97, 16.21) | 25.150, 22.630 |
| J, planter | (690.195, −4.120, 469.464) | 0.3796 | 5.8 | 0.489 | 0.911 | (683.65, −1.52, 471.95) | 689.596, 467.964 |
| K, hedge | (101.043, 8.091, 85.935) | 0.4124 | 5.8 | 0.982 | 0.540 | (94.66, 10.69, 88.80) | 100.470, 84.625 |
| L, stair rail | (96.845, 6.865, 27.774) | −2.4999 | 5.8 | 0.996 | 0.116 | (92.67, 9.46, 30.54) | 97.574, 28.750 |
| M, bridge rail, from the deck outward | (−425.094, 6.512, 133.138) | 3.0182 | 7.0 | 1.179 | 0.120 | (−432.41, 9.09, 135.21) | −425.274, 134.587 |
| N, tall fence | (818.578, 0.433, 121.572) | −3.1022 | 5.8 | 1.672 | 0.088 | (825.56, 3.03, 121.00) | 818.625, 122.775 |

Heights, floors and clear paths at these sites were computed from the collision data in Node. The wide lines of sight were clear in that data, except that the line at G ends on the target car's own collision box. Foliage is not in the collision data, so look at the first capture of each wide view before using it. The car at G is a parked sedan centred at (−753.401, −851.425) with yaw 2.0113. Place the same car with the test control so that a change in parking cannot break the check.

The **lab** stands at the jump field, at east 588.2 and south 172.3. The control places a level slab 3 m wide from south 174.3 to 160.3 with its top at −1.900 m, which is above the ground everywhere under it. The student starts on it at (588.2, −1.900, 172.3) with yaw 0. Fixture boxes are 2 m wide unless stated. Place each so that its near face is d in front of the start. The lab's wide camera is (595.2, 0.700, 173.8).

### Checks

1. **Milestone 1, fence at a run.** At A press at step 0 with d = 1.16 m. Z = 0.275 + 0.65 × 0.756 = 0.766 m. Expect the near face at 1.16/5.8 = 0.200 s, step 24, the far face at step 26, clear at step 33 and landing at step 64, about 1.81 m past the far face. The style is `speed`. Horizontal speed is 5.80 ± 0.01 m/s on every step up to the clear point and at least 5.70 m/s on the tenth step after landing. At B expect steps 24, 26, 33 and 63 and a landing 1.77 m past the fence.

2. **Milestone 1, side vault, step-over and sprint.** At C, with d = 0.60 m, Z = 0.275 + 0.65 × 0.398 = 0.534 m, the style is `side` and the steps are 24, 28, 40 and 60. At H, with d = 0.60 m, Z = 0.100 + 0.50 × 0.222 = 0.211 m, the style is `step` and the steps are 24, 26, 38 and 46. At M, with d = 1.40 m, Z = 0.275 + 0.65 × 0.579 = 0.651 m, the style is `speed` and the steps are 24, 27, 32 and 62. C and H land about 0.90 and 0.51 m past. M lands about 1.93 m past at about 6.2 m/s, because today's target is 5.8 m/s.

3. **Milestone 1, stair rail.** At L press with d = 1.16 m. The drawn rail is at 7.861 m, so H = 7.861 − 6.865 = 0.996 m, Z = 0.532 m and the vault is accepted. The steps are 24, 27 and 33. The ground beyond is about 0.057 m higher than the takeoff, so the fall takes √(0.475/7.9) = 0.245 s and the landing is on step 56, about 1.43 m past the rail. A solver that uses the 8.310 m collision strip finds H = 1.445 m and wrongly refuses it as `high`.

4. **Milestone 1, refusals give a jump.** At N press with d = 1.16 m. Expect `refused` with `high`, because 1.672 m is over 1.40 m. The whole trace must equal a run at N with the vault feature turned off. At A repeat with only W, at V = 1.93 m/s, and expect `slow`, with the ordinary jump on step 0. At A run with W held and no press. The fence stops the student and no vault event is sent. At the ledge spec's site K, feet (208.000, 1.510, −61.100) and yaw 0, press from rest with W held and expect `slow` and an ordinary jump.

5. **Milestone 1, exact limits.** Call `choose` directly on level ground, starting from H 1.00, D 0.094, V 5.8, d 1.16 and angle 0, and change one value at a time. Accept speed 2.500 with d 0.500 and refuse 2.499 as `slow`. Accept H 0.250 and 1.400, and refuse 0.249 as `low` and 1.401 as `high`. Accept d 2.609 and refuse 2.611 as `far`. Accept 44.9° and refuse 45.1° as `angle`. Accept D 2.199 and refuse 2.201 as `deep`. With H 0.60, accept D 1.199 and refuse 1.201. Accept a width of 0.501 and refuse 0.499 as `narrow`. Accept a landing 2.999 m below and refuse 3.000 m as `drop`. Accept a landing 0.299 m above and refuse 0.301 m as `rise`. V of 4.499 gives `side` and 4.501 gives `speed`. H of 0.600 gives `step` and 0.601 gives a hand style.

6. **Milestone 1, early, late and spent presses.** In the lab use a fence with H 1.40 and D 0.094. At V 5.8 and d 2.60, the approach lasts 2.60/5.8 − 0.30 = 0.148 s. Expect the rise to start at step 18 and the near face at step 54. At V 7.0 and d 0.30, expect 0.30/0.16 = 1.875 m/s during the rise, the near face at step 20, and 7.0 m/s from the next step to the clear point. Then, at V 5.8 and d 1.16, place a box 1.60 m high and 1 m deep, with its near face 2.50 m past the fence. The landing 1.84 m past the fence is in front of it, and its edge is within an arm's length just before that. Hold Space from step 0 to the end and expect no mantle. In a separate run with H 1.00, release Space and press again 0.10 s before landing. Expect one ordinary jump on the landing step.

7. **Milestone 1, feel against footage.** Find at least three clear Fortnite hurdles recorded at 60 frames per second, from version 28.00 or later. For each, record the link, timestamp, frame rate, and the frames of the first body response, the frame over the obstacle and the first foot contact. The hidden button press cannot be seen, so measure from the first body response. Set them beside A, B and M in the normal player view. At A this spec gives 0.20 s to the obstacle and 0.53 s to landing. If the median differs by more than 0.08 s, change the 0.30 s and 0.16 s rise terms, rework the tables here in the milestone notes, and update the expected steps.

8. **Milestone 2, deep objects.** Press with d = 1.16 m at each site, and expect the near face at step 24.
   * D has Z = 0.444 m and steps 35, 42 and 64.
   * E has Z = 0.519 m. The crossing takes 1.35/5.8 = 0.233 s, so the steps are 52, 59 and 83.
   * F has Z = 0.382 m and steps 58, 64 and 84.
   * J has Z = 0.100 + 0.50 × 0.239 = 0.220 m, the style `step` and steps 43, 50 and 63.
   * K has Z = 0.523 m, a `soft` surface and steps 36, 42 and 68.

   Speed is 5.80 ± 0.01 m/s throughout each crossing. In the wide view the body never sinks through a top.

9. **Milestone 2, car hoods.** At G expect Z = 0.275 + 0.65 × 0.288 = 0.462 m and steps 24, 62, 68 and 91. The car's position is unchanged to 0.001 m. In the lab place each of the four models across the path with its hood centre line on the path at local z −1.75, and expect an accepted vault. Repeat with the path at local z −0.50 and expect no vault, because the cabin is in the way. Set the sedan moving at 0.6 m/s and expect `moving`.

10. **Milestone 2, barrier and split rail.** In the lab place the concrete barrier with H 0.815, D 0.600, d 1.16 and V 5.8. Z = 0.275 + 0.65 × 0.215 = 0.415 m. Expect steps 24, 37, 43 and 64 and a landing 1.33 m past the base. Place the split rail with H 1.00 and D 0.12, and cross halfway between two posts. The near face is at step 24 and the far face at (1.16 + 0.12)/5.8 = 0.2207 s, step 27. Cross again 0.20 m from a post. The post is only 0.10 m above the rail, so the vault is accepted, and because the post is within 0.25 m of the path, H becomes 1.10 m and Z becomes 0.600 m. Raise that post to 0.20 m above the rail, cross 0.30 m from it, and expect `post`.

11. **Milestone 3, poses.** Capture C, A, H, F and G from the normal view, the wide view and a camera 1.5 m to the side at the height of the top. At the middle of the crossing the torso is within 35° of upright at C and tipped 61 ± 5° at A. At F and G the drawn pelvis is 0.12 ± 0.03 m above the top. Every leg point is at least 0.03 m above the top at A, C and H. No joint turns faster than 1,200° per second. A person who has not read this spec must be able to name which of three captures is the step-over, the side vault and the speed vault from the descriptions under Art direction.

12. **Milestone 3, hand contact.** At A, C, D and G trace the planted palm. It stays within 0.01 m of the drawn top and moves less than 0.005 m between drawn frames. At A the longest possible contact is 0.658/5.8 = 0.113 s, and the measured contact is at least 0.08 s. At C the longest is 0.219 s and the measured contact is at least 0.15 s. At K no palm target is set. Force the left and then the right side at A and expect mirrored poses. Force an item into the right hand and expect the left palm to plant.

13. **Milestone 3, sound.** At A, F, G and K record the calls to the sound engine. A has one `paving` call with `landing` 0.35 within 1 step of the first palm contact. The deep tops at F and G have two. K has one `grass` call with `landing` 0.50 and no plant. Each vault has one landing sound.

14. **Milestone 3, reduced and full detail.** At C freeze step 26, in the middle of the crossing, with the palm on the fence. Draw it from the normal and wide cameras with `courtDetail.full` and `ground.surfaces.full` on, on again as a control, and then off. The largest difference in any colour channel of any pixel is 1 out of 255, for the control and for the reduced version. Repeat at A.

15. **Milestone 4, interruptions.** In the lab use H 1.00, D 0.094, d 1.16 and V 5.8.
   * Break the breakable box at step 10 and at step 25, by removing its body and record. The path finishes, and the hand has left the top within 12 steps.
   * With d 2.32, whose approach lasts 0.10 s, break the fence at step 6. The ordinary jump starts on that step.
   * At step 20, before the near face, put a wall 2.50 m high 0.10 m past the fence. The student stops at the wall, moves back at 3.0 m/s, lands on the near side, and is never inside a box.
   * Knock the student down at step 25. One `interrupted` event is sent, `player.mantle` is empty, and the fence is solid on the next step.
   * Teleport at step 25 and expect the same clean state at the new place.

   Afterwards run at the fence without pressing Space and confirm that it blocks.

16. **Milestone 4, people and held items.** In the lab place a resident 1.00 m past the fence on the path and expect `person` and an ordinary jump. Place the same resident 1.00 m to the side of the path and expect a vault. Hold a two-handed item and expect the vault with no palm plant and the item still held. Place a box of 20 kg and expect `loose`, then one of 60 kg at rest and expect a vault that does not move it.

17. **Milestone 4, touch and drawing rate.** Repeat check 1 with real touches on `#jump` and the stick, pushed past 0.91 so that it runs, and again while drawing at 30, 60 and 120 frames per second. The solving-step traces are identical.

18. **Milestone 4, older movement.** Run the jump and player-activity-state checkers, the controller tests, `tests/free-roam.test.mjs`, `tests/park-roof-contact.test.mjs` and every movement course. All pass with their existing limits. `slc-ledge` sends no vault event. If the ledge grab has been built, run its checker too.

19. **Milestone 4, cost.** These limits are chosen, and nothing has been measured. `jumpTest.cost` works only on an empty field, so use the new cost timer. At B run 21 paired batches of 120 solving steps, with the vault feature on and off in alternating order and no press. Sort the 21 differences per step. The 20th is at most 0.05 ms. Then time 100 repeated calls of the whole press test, repeat that 21 times, and expect the 20th sorted mean to be at most 0.25 ms. A query returns at most 64 records, and the index uses at most 4 MB. The draw call and triangle counts at step 25 equal those of an ordinary jump from the same camera.

20. **Milestone 5, city census.** Milestone 5 supplies `tools/things/vault-and-hurdle/census.mjs`, a Node script built on `tests/world.mjs`. It prints every record with its id, kind, H, D and either an accept or a reason. First run it with collision tops and the rule stated under Coverage. On today's data the total is 2,364, and a difference over 5% must be explained by source in the milestone notes. Expect about 27 fewer bridge rails if partner rails are respected. Then run it with the drawn tops, which is the shipped rule. The number of stair railings must be above 3. For every accepted obstacle solve a vault at 5.8 m/s with d = 1.16 m. No path may enter a collision strip other than the chosen one, and no landing may be inside one.

21. **Milestone 5, route.** Visit A to M in order, taking the normal and wide views at each press and landing. All twelve are accepted with the styles in checks 1, 2, 3, 8 and 9. Then use seed 138 to draw 200 accepted census records in Node, with V drawn evenly from 2.5 to 7.0 m/s and d from 0.29 m to 0.45 s × V. Every one reaches the clear point at its entry speed, and lands past its obstacle outside every strip unless a second object stops it. As the edge case, visit N at the end and expect `high` and an ordinary jump.

## Out of scope

* Fences above 1.40 m, barbed or spiked tops, crossings from a walk or a standstill, and trespass belong to `fence-climbing` and the crime items.
* Catching an edge in the air and standing on top of things belong to `ledge-grab-and-mantle`. Climbing onto cars belongs to `climb-onto-vehicles`.
* Placing concrete barriers belongs to `construction-barriers-and-hoarding`. Placing split-rail fences and new pickets belongs to `yard-fences-and-gates`.
* Sliding along rails belongs to `railings-and-handrails` and the board-riding items. Sliding down slopes belongs to `slope-slide`.
* Timed lines, scores and parkour groups belong to `sport-parkour`.
* Residents who vault, breath sounds from `player-voice-efforts`, and diving through closed windows are not part of this item.
