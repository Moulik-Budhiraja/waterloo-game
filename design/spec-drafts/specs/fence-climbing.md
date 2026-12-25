# Climbing over fences, gates and walls

## Summary

Jump at a fence that is too tall to vault, keep Space held or press it again, and the student grabs it, scrambles up, rolls over the top and drops down the other side. It works on chain-link, wooden privacy fences, iron fences, construction panels, thin garden walls and closed gates, with tops 0.80 to 4.00 m above the takeoff feet. A 1.83 m fence takes 1.21 s from the press to the landing. Each kind of fence has its own hand and foot placement, its own climbing speed and its own sound. Spear points and barbed wire cost health, and razor wire or wire leaning towards the climber blocks the climb. Climbing into closed private land is recorded once as trespass, for the crime items to act on.

## References

Web research was finished on 24 December 2026. Entries marked "extract" were seen only through search results, so they are weaker evidence. Measurements of the game come from its own code and data.

**How it plays**

* GTA V, extracts only. GTAForums, [fence climbing trick](https://gtaforums.com/topic/431928-the-fence-climbing-trick/), [jumping and climbing mechanics](https://gtaforums.com/topic/504191-jumping-climbing-mechanics/) and [ragdoll jumps](https://gtaforums.com/topic/632614-jumping-and-falling-like-a-ragdoll/), and Giant Bomb, [Fence Climbing](https://giantbomb.com/wiki/Concepts/Fence_Climbing), all undated in the extract. The jump button near a fence, while moving, climbs it. Take the single button. No page gives a time.
* Epic, [Player Movements in Fortnite Creative](https://dev.epicgames.com/documentation/en-us/fortnite/player-movements-in-fortnite-creative), 26 August 2025, as cited by the ledge spec. Take the rule that a held or repeated jump press catches, and that movement keys drive the rest.

**How a body does it**

* [Chain-link climbing race, The Titan Games](https://tenor.com/view/climbing-titan-games-chain-linked-fence-climb-race-gif-20034285), 24 stored frames, 0.12 s apart by the file's own delays. All were viewed as still images. The climbers keep one arm high and the opposite knee bent. Take the alternating limbs. There is no scale, so no speed was taken.
* [Fence chase from a Taken film](https://tenor.com/view/bryan-mills-liam-neeson-taken-jump-a-fence-jumps-fence-gif-23570288), 122 stored frames, every fourth viewed. Frames 48 to 60 show both hands on the top rail before the hips rise, and frame 84 shows the body lying across the rail with one leg over. Take those two poses. The film cuts, so it gives no time.
* [Climbing an iron fence](https://tenor.com/view/brichu-dominguez-fence-climbing-bri-brii-brisa-gif-11833113), 51 stored frames, every second viewed. The hands hold the upright bars and one foot stands on the low rail. Take the foot on the rail.
* Police fitness tests, extracts. [Broward College booklet](https://www.broward.edu/academics/public-safety/_docs/motor-skills-testing-booklet.pdf) and [Springfield police guide](https://springfieldmo.gov/DocumentCenter/View/21779/Physical-Agility-Prep-Guide-Rev-Jan-2016?bidId=), January 2016. On chain-link, grasp the top rail and put a foot high on the mesh. On a solid fence, jump to catch the top, press up, hook a leg over and drop with bent knees.

**What the fences are like**

* City of Waterloo, [Fence Bylaw](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/fence-bylaw/), in force since 1 April 2013. Residential fences may be 2.44 m high in rear and side yards and 0.9 m in front yards. A gate may be 0.3 m higher. Barbed wire is allowed only outside residential zones. An extract adds that only the part above 2 m may be barbed.
* Kitchener Chapter 630, [summary](https://govanswers.org/ca/on/kitchener/fences/). The heights match Waterloo's. Commercial or industrial barbed tops must project inward.
* City of Waterloo, [standard drawing CW-805](https://media-002-ca.cdn.govstack.com/waterloo-013-ca/media/s44plagk/805-chainlink-fence-detail.pdf), revision 1 May 2023, extract. The city chain-link fence is 1.5 m high with 38 mm mesh and posts at most 3.0 m apart. A 38 mm opening does not admit a shoe, so the toe presses on the wire.
* Texas DOT, [chain-link standard](https://ftp.dot.state.tx.us/pub/txdot-info/hou/specinfo/2014/pdf/stdg3.pdf), 2014, extract. Three barbed strands on 45° arms.
* [Trespass to Property Act, Ontario](https://en.wikipedia.org/wiki/Trespass_to_Property_Act_(Ontario)), and a [legal guide](http://www.isthatlegal.ca/index.php?name=LFA.8-trespass) seen as an extract. Land enclosed in a way that shows the occupier wants people out needs no sign. Take that a closed fence is enough notice.

**In the game**

* Dependencies: [Ledge grabbing and mantling](ledge-grab-and-mantle.md), [Vaulting and hurdling](vault-and-hurdle.md) and [Jumping, falling and landing](jump-and-landing.md). Both direct dependencies have specs. Neither has code yet.
* `src/park-fence.ts`, `src/site.ts`, `src/west-lawn-plots.ts`, `src/city-lot-a.ts`, `src/construction.ts`, `src/physics.ts` and `src/things/jump-and-landing/flight.ts`, read in December 2026.

**No game footage was timed for this spec.** Every climbing time below is therefore chosen. Check 6 makes the builder count frames from GTA V before milestone 1 is finished.

## Player experience

The student is being chased across a park and a tall chain-link fence closes the way. The player keeps running, jumps and keeps Space down. Both hands hit the mesh with a rattle and the student is already climbing. At the top the chest rolls low over the rail, the legs follow, and the student drops on the other side and runs on. It costs about a second: the pursuer gains ground, but the player never feels stuck.

Each fence reads differently, as Art direction describes. Spear points make the student go over higher and slower, and still leave a scratch. Barbed wire hurts more. A roll of razor wire cannot be passed, and the jump falls back.

The movement keys do the climbing. Let go of them and the student hangs still, perhaps to look over a wooden fence. Pull back and the student drops off. Nothing on screen offers or explains the climb.

A good version keeps the hands still on the real fence and gives control back in the air. A bad version snaps the student to a start point, slides the hands, floats over the top, or grabs a fence the player only wanted to jump beside.

## Behaviour and numbers

Movement runs at 120 solving steps per second. Heights are metres above the takeoff feet unless a position is given. Positions are metres east, height above sea level and metres south. "Chosen" marks a value without a measured source and is followed by its reason. The student is 1.74 m tall with a 0.29 m radius. The pelvis is 0.95 m and the shoulder 1.464 m above the feet.

### Which move the player gets

* On a supported Space press the vault test runs first. It takes tops from 0.25 to 1.40 m at 2.5 m/s or faster. If it refuses, the ordinary jump starts. A fence climb never starts from the ground.
* In the air, one dispatcher asks both the ledge solver and the fence solver. If both accept, the one whose front plane is nearer along the approach wins, and a tie goes to the ledge.
* A top 0.30 m deep or more is a ledge. A thinner one is a fence. A thin rail standing on a wall is refused by the ledge solver as `blocked`, and the rail then belongs to this item.
* A low fence at a walk or from rest is climbed by this item, because the vault needs speed.
### When the catch happens

The input rules are the ledge spec's. A fresh press in the air reaches for 0.29 s. Space held since the jump reaches from 0.10 s after takeoff while movement input exceeds 0.1. A quick tap from the ground is therefore only a jump. The press that catches is spent, and so is a hold. After the climb the player must release and press again before anything else catches, so holding Space cannot bounce the student between two parallel fences. None of this delay or spending exists today: `step.ts` opens `reach` on every airborne step while Space and movement are held. The first of this item and the ledge item to be built adds the 0.10 s delay and a flag in `propose()` that keeps `reach` false, and skips `Walker.grab`, until Space has been released.

The first solving step on which every condition holds is the catch.

| Quantity | Value | Source or reason |
|---|---|---|
| Top height H above the takeoff feet | 0.80 to 4.00 m | Chosen. An ordinary jump of 0.975 m clears anything lower. The highest netting that is not a ballpark backstop is about 3.86 m, and 6 m backstops should stop people. |
| Top height above the feet at the catch | at least 0.30 m | Chosen. Below this the jump is about to clear the top by itself. |
| Grip height above the feet at the catch, on kinds that need the top | at most 2.10 m | The arm reach worked out in the ledge spec, 2.103 m. |
| Distance, body centre to the fence's centre plane | at most 0.60 m | Chosen. The arm reaches 0.652 m, and touching a thin fence already means 0.334 m. |
| Approach angle from straight on | at most 45° | Same as the ledge and the vault. |
| Unbroken fence to each side of the climbing line | at least 0.35 m, after a sideways shift of at most 0.30 m | Chosen. Palms sit 0.22 m to each side and need a little margin. Records that meet end to end in a line count as one fence. |
| Distance from the climbing line to the centre of a post that stands above the top | at least 0.30 m, by the same shift | Chosen. Posts rise about 0.27 m above park netting, 0.10 m above both kinds of panel and 0.17 m above pickets, and are up to 0.06 m in radius. Without this rule the body would roll through them. |
| Depth of the top | under 0.30 m | The boundary with the ledge solver. |
| Fall distance at the catch | under 9 m | Same as the ledge. |
| Fence top above the landing ground | at most 5.00 m | Derived. The lowest release is 2.05 m under the top, and 5.00 − 2.05 = 2.95 m stays below the 3.00 m hard landing. |
| Clear space over the top | 1.10 m above it, 0.29 m around the climbing line | Derived from the crossing height below: the feet are 0.70 m under the top, and 1.74 − 0.70 = 1.04 m, plus 0.06 m. For sharp tops it is 1.25 m. |
| Clear space on the far side | a standing body fits 0.40 m past the plane, from the release height to the ground | Derived from the path. |

The approach direction is the movement input when it exceeds 0.1, and otherwise the body's heading. A held reach is skipped when the current arc would carry the feet over the top with 0.05 m to spare at both faces. A fresh press still catches.

These rules limit which fences can be reached. Chain-link can be gripped anywhere, so any height up to 4.00 m works. Other kinds need the top: an ordinary jump reaches 0.975 + 2.10 = 3.075 m and a sprint jump 1.264 + 2.10 = 3.364 m. The highest legal residential fence, 2.44 m, and its gate, 2.74 m, are both inside the ordinary jump. A 3.00 m board fence is caught later, once the feet are 0.90 m up. That happens at (5.55 − √(5.55² − 4 × 7.9 × 0.90)) / 15.8 = 0.254 s, step 31.

### Kinds of fence

| Kind | Used for | Hands | Feet | Scramble speed |
|---|---|---|---|---|
| `mesh` | Chain-link | Fingers hooked in the wire, one hand at a time | Toes on the wire, opposite the moving hand | 2.4 m/s |
| `screened` | Chain-link covered by a fabric windscreen | Fingers over the fabric into the wire | Toes pressed on the fabric | 1.8 m/s |
| `board` | Privacy fences and pickets | Both palms on the top edge, 0.22 m each side | Soles scrape the boards, or stand on a cross rail when the rails face the climber | 2.2 m/s |
| `iron` | Upright bars with rails, and guard rails | Closed round the top rail between bars | One foot on the low rail, the other sole on the bars | 2.2 m/s |
| `panel` | Construction panels and hoarding | Both palms on the top frame | Soles scrape the sheet | 2.2 m/s |
| `wall` | Masonry under 0.30 m deep | Both palms flat on the coping | Soles on the masonry | 2.2 m/s |

The speeds are chosen. At 2.4 m/s a 2.24 m park fence costs 1.44 s in all, which is slower than running round a short gap. Fabric is slower because it hides the holes. Kinds that need the top are slightly slower because the arms do all the work.

### The path

Let T be the highest drawn surface of the top at the climbing line, without posts and with the rail's own radius, F the ground at the landing point, and o the distance of the body centre past the fence plane, negative on the near side. All four are in world metres. A phase lasts a whole number of steps, rounded up.

1. **Settle, 0.10 s or 12 steps.** Vertical motion stops at the catch. The hands touch by step 6 after the catch and the body turns square to the fence by step 12. The centre moves smoothly from where it is to o = −0.40 m. When caught while falling, the feet sag by 0.06 m × clamp(downward speed / 5, 0, 1). The times match the ledge's plant.
2. **Scramble.** The feet rise at the kind's speed to Z = T − 0.70 m. The phase is skipped if the feet are already that high, and the crossing then uses their current height. The 0.70 m is chosen so that the standing pelvis is 0.25 m above the top while the drawn chest rolls low over it.
3. **Cross, 0.35 s or 42 steps.** The feet stay at the crossing height. With s from 0 to 1, o = −0.40 + 0.80 × (3s² − 2s³) + 0.6755 × (s³ − s²). It ends at +0.40 m moving at 1.93 m/s. The middle speed is (0.80 × 1.5 − 0.6755 × 0.25) / 0.35 = 2.95 m/s. The 0.35 s is chosen so the roll is clearly seen and still quick. The 0.6755 is 1.93 × 0.35, so a slower crossing uses 1.93 × its own time, and a crossing that ends at rest uses 0.
4. **Lower.** If the feet are more than 2.40 m above F, the student holds the top and slides down at 3.0 m/s until they are 2.40 m above F, but never lower than T − 2.05 m. The arms are then straight: 1.464 + 0.589 = 2.053 m. In this case the crossing ends at rest.
5. **Release.** The student lets go, or after a lower pushes off, with 1.93 m/s forward and no vertical speed. The release height becomes `airOrigin`, the last supported height for jump-and-landing, which owns the fall, the landing and the return to walking. From here the ordinary air rules apply. Today that item starts its falling pose only after a launch or a walk off an edge, so it needs a new hand-over, listed under Needed from others. Its landing rule gives `crouch`, 0.40 s, to any drop of 0.75 m or more, unless a late press earns a roll.

The forward speed equals today's walk and the ledge's exit speed, so fences never add speed. The feet fall for √(drop / 7.9) seconds. With W held the body lands about 0.40 + 1.93 × that time past the fence. Without it the air rules slow the body and it lands nearer.

Steps in this table count from the Space press on level ground, with Space and W held.

| Fence | H | Catch | Settled | At the top | Crossed | Release | Land | Total |
|---|---|---|---|---|---|---|---|---|
| Lowest mesh | 0.80 | 12 | 24 | 24 | 66 | 66 | 96 | 0.80 s |
| Mesh | 1.83 | 12 | 24 | 57 | 99 | 99 | 145 | 1.21 s |
| Board | 1.83 | 12 | 24 | 60 | 102 | 102 | 148 | 1.23 s |
| Board, highest legal | 2.44 | 12 | 24 | 93 | 135 | 135 | 192 | 1.60 s |
| Board | 3.00 | 31 | 43 | 120 | 162 | 162 | 227 | 1.89 s |
| Mesh | 3.66 | 12 | 24 | 149 | 191 | 214 | 281 | 2.34 s |
| Screened mesh | 3.66 | 12 | 24 | 190 | 232 | 255 | 322 | 2.68 s |
| Tallest mesh | 4.00 | 12 | 24 | 166 | 208 | 244 | 311 | 2.59 s |

The second row works as follows. At step 12 the feet are 5.55 × 0.10 − 7.9 × 0.10² = 0.476 m up. The top is 1.83 m, so Z = 1.13 m. The scramble is 0.654 / 2.4 = 0.2725 s, or 33 steps. The fall is √(1.13 / 7.9) = 0.378 s, or 46 steps. The sum is 12 + 12 + 33 + 42 + 46 = 145.

### Control during the climb

* **Climb.** Movement input within 75° of straight into the fence scrambles. The camera may look anywhere, because the direction is taken relative to it as in ordinary walking.
* **Hang.** With no movement input, or input between 75° and 120°, the rise stops within 0.05 s and the student hangs for as long as the player likes. There is no stamina. Pushing in again resumes on the next step.
* **Drop off.** Input more than 120° from straight in, held for 0.10 s, lets go. The student leaves with 1.0 m/s away from the fence and no vertical speed. The 0.10 s is chosen so that a flick of the stick does not drop anyone.
* **Commit.** Once the crossing starts it finishes. It lasts 0.35 to 0.60 s, and stopping on top would leave the student lying on a rail.
* **Space** does nothing while climbing. After release a fresh press follows jump-and-landing: only a soft landing, under 0.75 m, passes it on as a jump. On a larger drop, a press less than 0.15 s before contact can give a roll, and otherwise it is cleared.
* **Input today.** While `player.mantle` is set, the activity state is `climbing`, which zeroes the axes and refuses Space and `#jump`. Hang, resume and drop off therefore need the ledge spec's planned `mantleInput` intent.
* The camera keeps its aim, distance and ordinary smoothing, and never takes control.

### Sharp tops

| Top | Example | Result |
|---|---|---|
| `plain` | Rail, board, knuckled mesh, flat or ball-topped bars | No harm. |
| `spear` | Pointed iron tips up to 0.20 m above the top rail | Crossed at Z = T − 0.55 m, where T is the tips, in 0.50 s. Scramble speed is 1.8 m/s. It costs 8 health. The hands grip the rail, and the feet step between the tips. |
| `barbed` | Straight strands, or strands leaning away from the climber | Crossed at Z = T − 0.55 m, where T is the highest strand, in 0.60 s. It costs 15 health. |
| `overhang` | Strands leaning towards the climber | Refused. |
| `razor` | Coiled razor wire | Refused. |

All these values are chosen. Eight health is less than the damage model's shove, 10, and 15 lies between a shove and a punch, 20. Harm is applied once per climb, at the middle step of the crossing, as damage cause `explicit` to one leg. That cause records a bruise, not a cut: light at 8 and moderate at 15. The model ignores a hit during the 1 s of grace after standing up. Health up to 50 returns at 1 point per 0.5 s, starting 5.5 s after a hit. Harm never lowers the walking speed, following the direction page. If health is no more than the cost, the climb is refused as `health`, so a fence can never knock the student out.

A lean is judged from the side the climber is on. The same fence can be `overhang` from the street and `barbed` from inside, so a site is easier to leave than to enter.

### Noise

A catch makes one sound that others can hear. Its radius is 16 m for `mesh`, `screened` and `panel`, 10 m for `board` and `iron`, and 6 m for `wall`. A drop-off repeats none of it, and the landing sound belongs to jump-and-landing. The radii are chosen on the scale in `perception/senses.ts`, where a walking step is 6 m, an impact 16 m and a shout 32 m. Nobody hears the catch until a reader is built.

### Trespass

Every crossing is a fact with two sides. When the body centre passes the fence plane during the crossing, compare the land on both sides. If the far side is closed to this player and the near side is not, send `trespassEntered` once. When the player next stands on open land, by any route, send `trespassLeft`. A second fence inside the same property sends nothing new.

Land is closed when it has a space record and `rights(actor, space, minute)` in property-access-and-keys denies entry. That planned call also denies a space with no record, so check for the record first: unrecorded land is `unknown`, never closed. A visitor who was invited commits nothing. A fence around the land is enough notice, so no sign is needed. Leaving is never an offence. This item sets no fine and calls nobody. Those belong to `trespass-and-bans`, `witness-reporting` and the yard owners. A vault over a low yard fence feeds the same test from its `clear` event.

## States and edge cases

### One timeline

| Moment | What happens | Event |
|---|---|---|
| Press on the ground | Vault test, then the ordinary jump. | from their owners |
| Reach | Each airborne step tests the fence while the reach is open. | none |
| Catch | Fence, line, kind, top and plan are fixed. Space is spent. | `caught` |
| Hang or resume | The rise stops or continues. | `paused`, `resumed` |
| Crossing starts | The climb can no longer be cancelled. | `crossing` |
| Plane passed | Trespass is judged. | `crossed` |
| Middle of a sharp crossing | Health is taken. | `hurt` |
| Release | Control returns, in the air. | `released` |
| Miss | The reach ends with no valid fence. The jump goes on unchanged. | `refused`, once per reach, with the last reason |

### Interruptions

* **The fence breaks or its revision changes.** Before the crossing, let go on that step with no horizontal speed. During the crossing, finish it with the hands off the missing part within 0.10 s.
* **Something new blocks the path.** During the scramble, stop and hang. During the crossing, go back along the path at 3.0 m/s to o = −0.40 m and hang there. During lowering, stop there and release. The body is never pushed through anything.
* **A hit.** A single blow of 20 health or more, a knockdown, an arrest or a teleport ends the climb at once. A smaller hit does not. A knockdown passes the current velocity to the ragdoll. The 20 is chosen because it is one punch in today's damage model.
* **A vehicle striking the fence** counts as a broken fence when the bay fails, and otherwise as nothing. If the vehicle itself touches the student, its own knockdown rules apply.
* **Pause** freezes the step count. Losing focus releases the keys, so the student hangs.
* **A late result.** Each climb has a session and generation number. A sound, pose or record with an old number is dropped.
* **A failed start.** Prepare the plan, the ignored strips and the pose layer first and commit them together. If any part throws, log it once and let the jump go on. `purchase()` hides a provider's error, so `dispatch.ts` must catch and log it. If only the pose fails, run the path with the airborne pose.
* **A record that is not loaded.** While a map area streams in, its fences cannot be caught.

### Contact with other things

* **Collision.** From the catch until the student's body is 0.01 m clear on the far side, or lets go on the near side, the strips of the climbed fence within 0.70 m of the climbing line are ignored for this player only. Everyone else still hits them. A strip's body id in `physics-and-ragdoll/world.ts` is `outdoor/` followed by its ends, radius, base and top, so a query's `test` or `ignore` filter can name it. The step, `valid()` and `separate()` must all use that filter.
* **Walls, doors, glass and floors.** Anything else in the space above the top or on the far side refuses the climb as `blocked` or `headroom`. A glass wall behind a rail blocks it. An overhead net blocks it. Nothing can be climbed through a floor or ceiling.
* **People and animals.** Anyone within 0.40 m of the release point down to the ground refuses the catch as `person`. If they step in later, the student hangs, or once crossing has begun, lands under the ordinary contact rules. The climb pushes no one.
* **The fence** receives no force and no damage. Fences drawn today are merged into static models and cannot shake. `chain-link-fences` may move its mesh from the `caught` event.
* **Gates.** A closed, still gate is a fence. An open leaf is not. A leaf moving faster than 0.05 m/s is refused as `moving`. If a gate starts to move during a climb, let go when it passes 0.05 m/s. The two dog park gates open on approach and have no collision, so they get no record. A latch, lock or chain does not matter to a climber.
* **Slopes.** T is the drawn top at the climbing line, never the collision strip. A strip is a level block as high as the fence's higher end. At site A the strip is about 0.2 m above the drawn rail, and at site F about 1.1 m. At sites D and L it ends about 0.03 m below the rail's top, because the strip leaves out the rail's radius.
* **Hedges** are refused as `soft`. **Ladders, trees and pipes** belong to other items.
* **Hands.** One-handed items stay in the hand, the free hand grips, and the closed fist rests on the fence. A two-handed item is refused as `hands`. A student carrying a person or dragging something is refused the same way.
* **Winter, rain and dark** change nothing in the climb. Landing grip follows the ground's rules.

Touch uses the stick and `#jump` with the same rules. Nothing is saved during a climb. The game does not save the player's position, so a reload starts at the usual start point with no open trespass, and `trespassEntered` is judged again only on the next crossing.

Residents do not climb in this item, and their paths do not change.

## Interfaces

Code goes in `src/things/fence-climbing/`: `fences.ts` for records, `solve.ts` for the pure test and plan, `motion.ts` for the path, `dispatch.ts` for sharing the grip hook, including with later providers such as the pool rims in `backyard-features`, `land.ts` for trespass, `pose.ts`, `qa.ts` and `thing.ts`. Tools go in `tools/things/fence-climbing/`. The feature requires `player-controller`, `jump-and-landing`, `player-activity-state`, `character-animation` and `damage-model`, and the ledge and vault features only once they exist, because an unknown id in `requires` stops the start. An error in any feature's setup stops the map, so skip a bad record with one warning.

### Provided

* `add(record)` returns a function that removes it. A record has a stable id, kind, source, two plan end points, drawn base and top height at each end, depth, top type and the side it leans to, cross rails and the side they face, gate state, revision, surface name, tall posts and its collision strips. Use one record per straight drawn piece, so each level panel of Lot A and `construction.ts` has its own. `main.ts` builds the campus before features start, so `fences.ts` keeps a plain module-level list and imports no feature.
* `near(at, radius, level)` returns at most 64 records.
* `choose(request, records)` is pure and returns a plan or a reason. Reasons, in the order they are reported, are `low`, `high`, `far`, `angle`, `narrow`, `deep`, `soft`, `moving`, `hands`, `overhang`, `razor`, `health`, `fall`, `drop`, `headroom`, `blocked`, `person` and `none`.
* `pathAt(plan, step)` is pure and gives feet, heading and phase, so a later item can move a police officer or a dog handler over a fence.
* `cancel(cause)` ends a climb.
* `onClimb(listener)` sends the events in the timeline with session, generation, fence id, kind, top type, H, position, step and noise radius. `crossed` adds both land owners. Listeners run inside the step, so they only record and return. One listener's error does not stop the others.
* `trespassEntered` and `trespassLeft` carry an entry id, the fence id, the land owner, the place, the game time and whether the move was a climb or a vault.

| Later item | Hook |
|---|---|
| `chain-link-fences`, `yard-fences-and-gates`, `ornamental-and-heritage-fences`, `construction-barriers-and-hoarding`, `railings-and-handrails` | `add` for every bay and gate, with its top type. `caught` for a rattle or sway. |
| `trespass-and-bans`, `crime-catalogue`, `witness-reporting` | `trespassEntered` and `trespassLeft`. |
| `backyard-features` | `caught` with its noise radius, and `crossed`. It keeps its own `yardNoticed` and `callRequested`. |
| `ledge-hang-and-shimmy` | `paused`, for moving sideways along a top. |
| `hobby-urban-exploration`, police pursuits | `choose` and `pathAt`. |
| `player-voice-efforts` | `caught` and `released`, for breath. |

### Needed from others

| Owner | Need | Until it lands |
|---|---|---|
| jump-and-landing | `registerGrip` takes one provider, and `purchase()` then demands a rise of at most 1.84 m, a standing point on top and two clear sweeps, which a thin fence fails. A reply with `kind: 'fence'` must skip those tests, because `choose` has done its own, and keep its plan, which `purchase()` drops today. A release call must take the height, velocity, `launchY` and spent Space, and start the falling pose. `gripAccepted` also fires for a fence, so its readers must check the kind. | This item changes `flight.ts` with that item's tests. |
| ledge-grab-and-mantle | Its provider and its `mantleInput` intent, and the managed climb inside the 120 Hz step. | If it is not built, `dispatch.ts` registers the fence solver alone, and this item makes the same change in `allowed()`, `valid()`, `propose()`, `input.ts` and the `collect` choice in `main.ts`. Whichever item comes second reuses it. |
| player-controller | It calls the old `Walker.grab` before any provider. | Skip that call while a provider is bound, as the ledge spec also asks. |
| vault-and-hurdle | The `clear` event with position. The vault keeps its own records. | Low fences at speed are jumped and then caught by this item. |
| damage-model | `contact('player', 'environment', 'explicit', …)` with a dose, zone, point and normal, and `subscribe` to learn of other hits. | Both exist. |
| character-animation | `playLayer` of kind `recovery` with two palm targets and full arm masks. The built-in fade out is 0.10 s and a finished layer gets none, so the request's own `envelope` must make the 0.12 s fade. | Exists. A second `recovery` layer on the same joints is refused as `occupied`. |
| property-access-and-keys | `rights` for the land on each side. | The table of closed land under Coverage. Any land not listed is `unknown` and never trespass. |
| breakable-street-props | A new revision when a bay fails. | Compare the `breached` flag at each step. |
| noise-and-visibility-profile, perception | A reader for the noise radius. | The event carries it and nobody reacts. |

### Keep, replace and delete

Delete nothing. Keep every drawn fence and collision strip. Each fence builder adds one call to `add`: `Netting.run`, the fence branch of `streetSpan` in `site.ts`, `pickets` in `west-lawn-plots.ts`, `fence` in `city-lot-a.ts` and the two rings in `construction.ts`. `bike-cage.ts` draws its mesh with `panel`, so it needs its own call. `world-streaming/local.ts` and `rail.ts` build streamed pages in private, then publish or dispose them. Add a page's records at `publish()`, remove them at `dispose()`, and add none for a failed build. A repeated id replaces its record.

`player.mantle` is set with `kind: 'fence'` during a climb, so files that ask "is the player climbing" stay right. Its readers are handled as in the vault spec. `recovery.ts`, the capture harness, `food-and-drink-items`, `physics-and-ragdoll/throws.ts` and `player-activity-state/thing.ts` need no change. `prepareGrip` in `held-props-and-grips/orders.ts` drops the hand pose while the field is set, so it must carry on for this kind. `Walker.tick` in `physics.ts` and the mantle drawing in `life.ts` must skip this kind, because both assume 0.52 s. `physics-and-ragdoll/falls.ts` must call `cancel('knockdown')` before clearing the field.

`registerGrip` still has one registrant, now `dispatch.ts`. `jump-and-landing/qa.ts` and `tools/things/jump-and-landing/high-falls.mjs` register their own provider, so they must detach the dispatcher first and restore it afterwards. `high-falls.mjs` registers again after its restart, so it must detach it there too. `flight.test.mjs` builds its own flight and is unaffected. The ledge spec's check 9 at site K expects a railed step to be refused. The ledge solver still refuses it, but the rail may then be climbed, so run that check with the fence solver detached.

## Coverage

The rule covers the whole city, and every fence that has a record can be climbed when it fits the limits. A Node script run in December 2026 over the data that `tests/world.mjs` loads found 2,320 fence strips at least 0.5 m long, 11,965 m in all. It tested each at its middle, moved up to 0.30 m off a tall post, from both sides, with a clear approach from 0.45 to 1.7 m and 1.4 m of clear landing. Heights in the table are the builders' own. Park netting's rail adds 0.028 m.

| Source | Kind | Drawn height | Strips | Length | Climbable from at least one side |
|---|---|---|---|---|---|
| `rail-bed.ts`, along the ION tracks | `mesh` | 1.29 m | 1,519 | 4,648 m | 1,509 |
| `site.ts`, mapped fences | `iron` | 1.35 m, 55 at 2.00 m and 4 at 2.24 m | 545 | 4,198 m | 520 |
| `park-ballparks.ts` | `mesh` | 1.65, 1.83 and 2.23 m, backstops 6.05 and 6.39 m | 89 | 1,114 m | 65 |
| `west-lawn-plots.ts` | `board` picket | 0.957 m | 72 | 143 m | 62 |
| `park-dogs.ts` | `mesh` | 1.52 m | 24 | 163 m | 22 |
| `park-sports.ts` | `mesh`, `screened` | 2.35 to 3.66 m | 19 | 464 m | 17 |
| `city-lot-a.ts` | `panel` | 2.07 m | 18 | 378 m | 16 |
| `park-stadium.ts` | `mesh` | 2.24 m | 17 | 522 m | 13 |
| `park-cricket.ts` | `mesh` | 3.84 m | 9 | 86 m | 9 |
| `construction.ts` | `panel` | 2.12 m | 8 | 249 m | 5 |
| **Total** | | | **2,320** | **11,965 m** | **2,238** |

Of these, 2,225 work from both sides and 13 from one. The other 82 have something in the way at the middle, or are the 12 backstops over 4 m. The move off a post was needed on 91. The script did not know about the roof nets over the cricket cages, so the builder's census must refuse a climb into them. On 456 strips the top is over 1.40 m on at least one side, where a vault is impossible. The bike cage and the thin guard rails on walls, stairs and bridges were not counted. Milestone 6 adds them as `mesh` and `iron`.

The game has no yard board fence, pointed iron, barbed wire or swing gate yet. Milestone 2 supplies fixtures for them. When their items place the real ones, the by-laws above allow barbed tops only on non-residential land.

Until property-access-and-keys has yard and site records, these areas are closed land. The choice of areas is chosen from what each fence is for.

| Closed land | Outline |
|---|---|
| Lot A building site | Inside `lotAYard` |
| Mathematics 4 building site | Inside the `works` and `quad` lines, closed by the building between them. Both are private to `construction.ts` and in the building's own coordinates, so export them turned into world positions. |
| ION tracks | Between the two rail fences |
| Hydro station | The equipment side of `hydroFence` |
| Stadium utilities | Inside the last of the four lines in `utilities()` in `park-stadium.ts`, turned to world positions by `seagramRing`. The other three go round the whole ground, which stays `unknown`. |
| Tennis club | Inside the outer fence that `tennisClub` in `park-sports.ts` draws round `tennis`. Its openings are about 1.72 m wide. |

Parks, ball fields, the dog park, the cricket nets and the garden plots are open. Everything else is `unknown`.

## Art direction

The item adds a body pose, no models, no textures and no shaders. The kinds must be easy to tell apart from the player camera: a spread, alternating body on mesh, two hands together over a hanging body on boards, and a stepped, upright body on iron.

**Mesh.** Each hand holds one spot while the body rises 0.55 m, from 1.85 m to 1.30 m above the feet, then moves up. The arm can reach from 1.464 − 0.589 = 0.875 m to 2.053 m, so both ends are safe. At 2.4 m/s one hand moves every 0.115 s. The opposite foot moves with it. On a scramble shorter than 0.55 m each hand moves once at most.

**Board, panel and wall.** The palms stay on the top edge at ±0.22 m from the settle until the hips pass it. The soles touch the face in turn every 0.35 m of rise. When cross rails face the climber, the foot uses the rail nearest to 0.60 m under the hips.

**Iron.** The hands close round the top rail and the first foot stands on the low rail. Before a `spear` crossing the leading foot steps onto the top rail between two tips, and the body passes upright.

**The top.** On a plain top the chest turns 60° and stays within 0.20 m of it. One hand holds until 60% of the crossing. The leading leg goes over first. Clothing, bags and drawn legs clear the top by at least 0.03 m.

A holding palm stays within 0.01 m of the drawn surface and moves less than 0.005 m between drawn frames. Toes stay within 0.03 m of the face and never pass through it. No joint turns faster than 1,200° per second. The pose blends in over 0.05 s and out over 0.12 s. These limits are chosen to match the vault and ledge specs. Render the poses beside the approved running student from character-animation, in the same light.

**Sound.** Today's `foot(side, surface, run, landing, place, coatings)` in `sound.ts` knows only carpet, tile, asphalt, paving and grass, and has no weight. Use `paving` for wood, metal and stone, with `landing` 0.60 for the catch and 0.20 for each later foot contact. Mesh needs one new rattle recording 0.4 s long and barbed wire one short snag. Neither exists. Keep them mono and under 40 KB together.

**Budgets.** The item adds 0 triangles, 0 draw calls and 0 MB of texture memory, so no compressed texture format is used. Fence records may use 2 MB. Fixtures exist only with `?qa` and use at most 400 triangles each.

**Detail.** The player's body has no reduced model. Fences keep their own detail rules, but a reduced fence must not move its top or its face. Check 14 measures this.

## Milestones

```json
[
  {"title":"Catch chain-link and scramble over","goal":"Add the records for today's mesh fences, the pure test, the shared grip hook, the five-part path, climb, hang and drop-off control, and the test controls."},
  {"title":"Climb boards, iron, panels and sharp tops","goal":"Add the other kinds, fixtures for yard fences, gates and thin walls, and the spear, barbed, overhang and razor rules with their health cost."},
  {"title":"Put hands and feet on each fence","goal":"Draw the mesh, board, iron and spear poses with fixed palms, clear legs, the roll over the top and the surface sounds."},
  {"title":"Handle interruptions, touch and cost","goal":"Finish broken and moving fences, blocked paths, people, hits, held items, touch and drawing rates, keep older movement tests passing and meet the time limit."},
  {"title":"Know when a climb is trespass","goal":"Judge the land on both sides of every crossing, send one entry and one exit, and add the table of closed land."},
  {"title":"Cover the whole map","goal":"Give every fence and guard rail in the city a record and an accept or refusal reason, solve every accepted one, and check a route of real places."}
]
```

## Acceptance checks

### Setup for every check

These checks were worked out from the code and data. None has been run in the game. Milestone 1 supplies `tools/things/fence-climbing/check.mjs`, which takes a milestone number and an absolute output folder outside the source. Follow the [jump checker](../../tools/things/jump-and-landing/check.mjs). Run muted Chrome on Ralph at 640 × 400 pixels and device scale 1, with a fresh local profile and `?qa` on localhost. Pass `when: '2026-06-16T12:00:00-04:00'`, `seed: 138` and `sky: 'Clear'` to `prime` and `settle` from the capture harness. As the jump checker does, answer `**/conditions*` with `{clock: Date.parse(when), report: null}`, use the fixture `player-activity-state: {isolate: true}`, and save the real clock before `prime`, which replaces it. `settle` allows 0.1 m of drift, so call `player.teleport` with the exact start after it. Wait for `walk.things.ready`, the student body, the terrain and the named fence record. Start with 100 health and empty hands.

**Test controls.** Milestone 1 delivers `walk.fenceTest` in `qa.ts`, present only with `?qa`. It removes residents and moving vehicles within 15 m. It places the student at exact feet, heading and velocity, sends keys through the real input handler at chosen solving steps, advances whole steps and returns feet, heading, velocity, phase, reason and events for each. It places a `mesh` fixture of a given height, draws a named camera, and turns `courtDetail.full` and `ground.surfaces.full` on and off. Milestone 2 adds the other fixtures, top types and a set health. Milestone 3 adds a palm, toe, joint and sound trace. Milestone 4 adds a breaking bay, a timed blocker, a moving gate, a resident, a held item and a cost timer. Milestone 5 adds a set right to enter.

Yaw is in radians, and forward is (−sin yaw, −cos yaw). The start is at rest, 0.55 m from the fence plane, facing it squarely. W and Space go down at step 0 and stay down until the landing, unless a check says otherwise. The normal player view has the camera yaw equal to the site yaw and a pitch of 0.18 rad. The wide view has a 55° vertical field of view and looks at the fence top, 0.40 m below it. Capture both at the catch, the top, the middle of the crossing and the landing. Allow 1 step on times before landing, 2 steps on landing, 0.02 m on heights and positions before landing and 0.15 m on landing positions.

| Site | Start feet | Yaw | Top | H | Wide camera |
|---|---|---|---|---|---|
| A, dog park, `mesh` | (335.046, 0.210, 662.424) | 0.5154 | 1.744 | 1.534 | (332.396, 2.810, 667.890) |
| B, ballpark, `mesh` | (590.686, −2.817, 416.617) | −2.6827 | −0.959 | 1.858 | (593.641, −0.217, 411.309) |
| C, mapped fence, `iron` | (−382.833, 2.253, −13.289) | −2.8317 | 4.484 | 2.231 | (−379.123, 4.853, −18.099) |
| D, tennis club, open mesh | (916.365, 3.860, 91.320) | 0.4430 | 7.548 | 3.688 | (922.361, 6.460, 92.294) |
| E, tennis club, `screened` | (938.544, 3.860, 80.796) | 0.4430 | 7.548 | 3.688 | (944.540, 6.460, 81.770) |
| F, Mathematics 4, `panel` | (−67.934, 3.697, −289.629) | 1.1073 | 5.824 | 2.126 | (−67.083, 6.295, −283.614) |
| G, Lot A from outside, `panel` | (397.819, −0.501, 41.970) | −0.3324 | 1.568 | 2.069 | (391.966, 2.089, 43.599) |
| H, garden picket, `board` | (548.914, −1.965, 856.432) | 2.7580 | −1.008 | 0.957 | (554.842, 0.635, 855.104) |
| J, sloping ground, `iron` | (−267.002, 13.266, −1257.630) | 1.6363 | 14.729 | 1.464 | (−263.232, 15.866, −1252.867) |
| K, ION fence, `mesh` | (927.535, −4.725, 475.935) | −0.8336 | −3.424 | 1.301 | (921.620, −2.125, 474.552) |
| L, stadium, `mesh` | (933.392, 3.920, 49.961) | 0.4665 | 6.189 | 2.269 | (926.880, 6.520, 48.146) |
| M, backstop | (768.789, 0.124, 196.940) | 3.1166 | 6.542 | 6.418 | (773.873, 2.749, 193.616) |

Heights, clear paths and wide lines of sight were computed in Node from the collision data, which has no foliage. Tops are drawn tops, and the starts avoid tall posts. At E, F and G the screen or panel hides the landing from the near side, so mirror the wide camera across the fence for that capture. Look at the first capture of each wide view before using it.

The **lab** stands at east 588.2 and south 172.3, on a level test slab 3 m wide, from south 174.3 to 160.3, with its top at −1.900 m. The student starts at (588.2, −1.900, 172.3) with yaw 0. Fixtures are 3 m wide with their plane 0.55 m ahead, and their height is the drawn top T. Each needs a collision body and a record, and is gone after a reload, so place it again. The lab's wide camera is (595.2, 0.700, 173.8).

### Checks

1. **Milestone 1, a park fence.** At B hold W and Space. The catch is on step 12 with the feet 0.476 m up. Expect settled at step 24, the top at 59, crossed and released at 101 and landing at 147. The release height is −0.959 − 0.70 = −1.659 m. The landing is about 1.14 m past the fence. At A the scramble is (1.534 − 0.70 − 0.476) / 2.4 = 0.149 s, so expect 24, 42, 84 and 124. At L expect 24, 79, 121 and 175.

2. **Milestone 1, a tall fence.** At D the scramble is 2.512 / 2.4 = 1.047 s. Expect the top at step 150 and the crossing done at 192. The feet are then 2.99 m up, so they lower 0.59 m at 3.0 m/s and release at step 216, 2.40 m above the ground. The landing is at step 283. It is not a hard landing, because 2.40 m is under 3.00 m.

3. **Milestone 1, running and tapping.** At L start 1.10 m from the plane, at (933.639, 3.920, 50.452), moving at 5.8 m/s with Shift and W held, and press Space at step 0. The vault, if it exists, refuses it as `high`. After 12 steps the student has travelled 0.58 m and is 0.52 m from the plane, so the catch is on step 12. The sprint jump leaves at 6.32 m/s, so the feet are 0.553 m up, and the steps are 24, 75, 117 and 171. At B press Space for two steps only. Expect the ordinary jump and no `caught`. Repeat with a second press at step 20 and expect the catch on step 20.

4. **Milestone 1, hang and drop off.** In the lab use mesh 3.66 m high. Release W at step 60 for 120 steps. The feet stop within 6 steps and then stay within 0.005 m. Press W again and the climb resumes on the next step. In a second run press S at step 60. The student lets go 12 steps later, with 1.0 m/s away from the fence. In a third run hold Space through a climb with a second fence 1.60 m past the first, and expect no second catch until Space is released and pressed again.

5. **Milestone 1, exact limits.** Call `choose` directly for level ground, a mesh of H 1.83, a distance of 0.50 m and feet 0.476 m up, and change one value at a time. Accept H 0.800 and 4.000. Refuse 0.799 as `low` and 4.001 as `high`. Accept a distance of 0.600 and refuse 0.601 as `far`. Accept 44.9° and refuse 45.1° as `angle`. Accept a fall of 8.99 m and refuse 9.00 m as `fall`. Accept a landing ground 5.000 m under the top and refuse 5.001 m as `drop`. Accept a top depth of 0.299 m and refuse 0.300 m as `deep`. With H 4.00 on level ground expect release at step 244 and landing at 311. At M expect `refused` with `high` and an ordinary jump.

6. **Milestone 1, feel against footage.** Find at least three clear GTA V fence climbs at 30 frames per second or more, on fences between waist height and twice the character's height. For each, record the link, timestamp, frame rate, and the frames of the first hand contact, the hips over the top and the first foot contact. Compare the time from hand contact to landing with this spec at B, (147 − 12) / 120 = 1.125 s. If the median for a fence of about head height is shorter than this, raise the scramble speed and shorten the crossing until B matches it within 0.10 s. If the median is longer, keep these values, because the direction asks for speed. Put any change in the milestone notes and rework the tables.

7. **Milestone 2, the other kinds.** At C the scramble is (2.231 − 0.70 − 0.476) / 2.2 = 0.480 s. Expect 24, 82, 124 and landing at 178. At F expect 24, 76, 118 and 169. At G expect 24, 73, 115 and 166. At H the feet are above the crossing height, 0.257 m, so the scramble is skipped and the steps are 24, 24, 66 and 96. At J the ground beyond is 0.26 m higher, and the steps are 24, 40, 82 and 113. At E, `screened`, the scramble is 2.512 / 1.8 = 1.40 s, with steps 24, 192, 234, release 258 and landing 325.

8. **Milestone 2, yard fixtures.** In the lab climb a board fence 2.44 m high and expect 24, 93, 135 and 192. Climb a closed board gate of the same height and expect the same trace. For a board fence 3.00 m high the catch waits for the reach limit and falls on step 31, with 43, 120, 162 and 227. At 3.08 m a jump from rest never catches, because 0.975 + 2.10 is only 3.075 m. Climb a masonry wall 1.83 m high and 0.20 m deep, and expect 24, 60, 102 and 148. Make it 0.30 m deep and expect `deep` from this item.

9. **Milestone 2, sharp tops.** In the lab use an iron fence with spear tips at 1.80 m. The crossing height is 1.25 m and the scramble (1.25 − 0.476) / 1.8 = 0.43 s, or 52 steps. Expect 24, 76, 136 and landing at 184, and health 100 to 92 at step 106. Use mesh with straight barbed strands to 2.44 m. The scramble is (1.89 − 0.476) / 2.4 = 0.589 s, or 71 steps. Expect 24, 95, 167 and landing at 226, and health 100 to 85 at step 131. The bruise is light at 8 and moderate at 15. The health control must also stop regeneration and the grace period. Set health to 15 and expect `health` and no climb. At 16 expect a climb that ends with 1, read before regeneration starts 5.5 s after the hit. Lean the strands towards the student and expect `overhang`, then start from the other side and expect the barbed result. Add a razor coil and expect `razor` from both sides. After each climb hold W for 2 s and expect the ordinary walking speed.

10. **Milestone 3, poses.** Capture B, C, E and G, and the lab's board and spear fences, from both views and from a camera 1.5 m to the side at the height of the top. During each hold the palm stays within 0.01 m of the drawn fence and moves less than 0.005 m between drawn frames. Toes stay within 0.03 m of the face. At the middle of a plain crossing the chest is within 0.20 m of the top and the drawn legs are at least 0.03 m above it. No joint turns faster than 1,200° per second. A person who has not read this spec must be able to match captures of B, C and the lab's board fence to the three silhouettes in Art direction.

11. **Milestone 3, limb timing and sound.** On mesh 4.00 m high in the lab the scramble lasts 142 steps and rises 2.824 m. A given hand moves once per 0.55 m, so expect 5 ± 1 moves by each hand, with the opposite foot moving at the same time. Expect one catch sound with `landing` 0.60 within 1 step of the first palm contact, one landing sound, and foot sounds with `landing` 0.20. The `caught` event gives a radius of 16 m on mesh, 10 m on boards and 6 m on the wall.

12. **Milestone 4, interruptions.** In the lab use mesh 2.44 m high, whose steps are 24, 88, 130 and 187.
    * Break the bay at step 50. The student lets go on that step and falls on the near side.
    * Break it at step 110. The crossing finishes and the hand has left the top within 12 steps.
    * At step 60 put a wall 0.50 m past the fence. The student stops and hangs at that height. Remove the wall, and the climb goes on.
    * At step 110 put in the same wall. The body goes back at 3.0 m/s, hangs at o = −0.40 m and is never inside a box.
    * Send a hit of 19 health through the damage model's `contact` at step 50 and expect no change. Send one of 20 and expect a fall. The climb learns of both through `subscribe`.
    * Knock the student down at step 110. `player.mantle` is empty and the fence blocks a walker on the next step.
    * Swing a climbed gate at 0.06 m/s and expect the student to let go.

    Before milestone 4 ends, repeat the knockdown and a teleport at every tenth step of the climb and expect the same clean state.

13. **Milestone 4, people, hands, touch and drawing rate.** Place a resident 0.70 m past the lab fence and expect `person`. The solid filter leaves actors out, so this needs its own actor query. Move the resident 2.00 m past it and expect a climb. Hold a one-handed item and expect a climb with it still held. Hold a two-handed item and expect `hands`. Repeat check 1 at B with real touches on the stick and `#jump`, and again while drawing at 30, 60 and 120 frames per second. The solving-step traces are identical.

14. **Milestone 4, reduced and full detail.** At B freeze step 80, in the middle of the crossing. Draw it from the normal and wide cameras with `courtDetail.full` and `ground.surfaces.full` on, on again as a control, and then off. The largest difference in any colour channel of any pixel is 1 out of 255, for the control and for the reduced version. Repeat at C at step 103.

15. **Milestone 4, older movement and cost.** Run the jump checker, the controller tests, `tests/free-roam.test.mjs`, `tests/park-roof-contact.test.mjs` and every movement course. All pass with their existing limits, and `slc-ledge` sends no fence event. If the ledge and vault features exist, run their checkers too. At B run 21 paired batches of 120 steps, with Space held during a jump and the fence solver on and off in alternating order. Time them with the saved real clock, because `settle` replaces `performance.now`. Sort the 21 differences per step. The 20th is at most 0.05 ms, a chosen limit. Nothing is timed today, so record the ordinary jump's cost first. The draw call and triangle counts at step 80 equal those of an ordinary jump from the same camera.

16. **Milestone 5, entering and leaving.** At G climb in from outside. Expect one `trespassEntered` with the owner of Lot A on the step the body centre passes the plane, between steps 73 and 115. Then climb out again at feet (398.177, −0.505, 40.930) with yaw 2.8092. Expect `trespassLeft` once and no new entry. At K climb towards the tracks and expect an entry for the ION corridor. At A and B expect `crossed` and no trespass. At C expect `unknown` land and no trespass. Take both views at each crossing.

17. **Milestone 5, rights and edges.** At G give the student a right to enter and expect no trespass. In the lab mark the far side closed. Hang at the top without crossing, drop back and expect no entry. Put two closed fences 3 m apart inside one property and expect one entry for both. Send a vault `clear` event across a closed boundary and expect one entry marked as a vault. Enter by a climb, leave by walking through an opening, and expect one `trespassLeft`. A listener that throws does not stop the climb or the other listeners.

18. **Milestone 6, city census.** Milestone 6 supplies `tools/things/fence-climbing/census.mjs`, a Node script built on `tests/world.mjs`. It prints every record with its id, kind, height on both sides and an accept or a reason. For the ten sources and the rule under Coverage the totals on today's data are 2,320 strips and 2,238 climbable. A difference over 2% must be explained by source in the milestone notes. Then it adds the bike cage, guard rails and overhead nets and prints new totals. The 12 backstop strips report `high`. No climb ends inside a roofed cricket cage. For every accepted strip solve the climb from each accepted side. No path enters any strip other than the climbed fence, and no landing is inside one.

19. **Milestone 6, route.** Visit A to L in order, with both views at each catch, crossing and landing. All eleven are climbed with the steps in checks 1, 2 and 7. K has no earlier steps, so expect settled at 24, the top at 31, crossed at 73 and landing at 107. Then use seed 138 to draw 200 accepted strips in Node, with a start speed drawn evenly from 0 to 5.8 m/s and an angle from −44° to 44°. Every one lands on the far side with a drop under 3.00 m. As the edge case, visit M last and expect `high` and an ordinary jump.

## Out of scope

* Crossing low fences at speed belongs to `vault-and-hurdle`. Standing on tops 0.30 m deep or more belongs to `ledge-grab-and-mantle`.
* Placing and modelling fences, gates, barbed wire and hoarding belongs to their own items, and so do mesh sway, sagging and broken bays.
* Fines, bans, charges, police and what residents say or do belong to `trespass-and-bans`, `witness-reporting`, `crime-catalogue` and `backyard-features`.
* Fences over 4 m, ladders, trees, pipes, rock faces and moving sideways along a fence belong to other climbing items.
* Cutting wire, covering barbed wire with a coat, picking gate locks and crawling under fences are not part of this item.
* Residents, officers and animals that climb are not part of this item.
