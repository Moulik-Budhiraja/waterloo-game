# Spinning, rolling and racing in office chairs

## Summary

Any chair on casters becomes something the player can ride. They sit down, tap sideways to spin, hold a direction to scoot with their feet, and lift their feet to coast. The chair rolls far on tile, slowly on carpet and away on its own down a ramp. Someone else can push it. A door sill or a hard turn can tip it and spill the rider.

Residents who are up late join races down long hallways. Office staff and librarians ask the player to stop, then walk over and take the chair back.

This item owns caster rolling, seated foot movement, tipping, chair races and the staff response. It does not own furniture models, the general sit action, falls or record tables.

## References

All pages were read on 23 December 2026. The basis is feel. **No footage was timed for this spec, and nothing was run in the game.** Numbers come from a named source, arithmetic shown here, project code, scripted measurements of project room data, or solver runs. A solver run used the project's physics solver alone in Node, with one rigid 89 kg chair on five frictionless casters. That is not the game, so milestone 2 must repeat the runs with the real chair. Every other number is marked chosen.

- [SS3D pull request 1826](https://github.com/RE-SS3D/SS3D/pull/1826) is the closest mechanical reference. Movement keys roll the chair at 0.6 of walking speed, spin has inertia, and the torso lags while feet lift. A chair shoved at 2.2 m/s travels about 1.8 m. We take the separate spin and roll and the lagging body, but let chairs roll much farther, because the wish asks for it.
- [Chair Up!](https://williamsxue.itch.io/chair-up) has legs that push, pull or brake. We take visible feet as the cause of every change in speed.
- [Chair Chasing](https://tali.kr/en/chair-race) describes momentum, sliding round corners and tipping. We take that trade between speed and tipping.
- [Need for Seat](https://store.steampowered.com/app/4364150/Need_for_Seat/) shows office chair drifting as a race game. We do not use its boosts.
- [Office chair racing](https://en.wikipedia.org/wiki/Office_chair_racing) records a German downhill championship from 2008 and a Japanese endurance series in which riders push with their legs.
- [Guinness World Records](https://www.guinnessworldrecords.com/world-records/chair-race-fastest-100-metres) lists 100 m in an office chair in 31.92 s by André Ortolf on 15 August 2014. That is `100 / 31.92 = 3.13 m/s` on average and sets our upper bound.
- [CasterHQ on rolling resistance](https://casterhq.com/blogs/engineering-specifications/rolling-resistance) gives push force as coefficient times load, 0.025 to 0.035 for hard polyurethane, and a multiplier of 2.5 to 3.5 for industrial carpet.
- [RESNA 2018, Dickey](https://www.resna.org/sites/default/files/conference/2018/wheelchair_seating/Dickey.html) measured non-pneumatic wheelchair wheels at 0.0147 on tile and 0.0203 on carpet. Small casters roll worse, so our values are higher.

Project sources are `design/direction.md`, `design/guides/curator.md`, and in `design/specs/` the files `art-reference-set.md`, `player-ragdoll-and-get-up.md`, `door-handling.md`, `capture-harness.md` and those of the items under Dependencies. `sit-anywhere`, `push-wheeled-things`, `office-furniture` and `desks-and-office-chairs-home` have only wishlist entries today.

Stroke period and strength, spin per tap, spin decay, time to tip, staff delays and rival speeds still need timing against footage or by feel in the game.

## Player experience

The player finds a task chair in an empty office and presses E to sit. A tap to the left swings the chair most of a half turn. Three quick taps make the room whirl past while the camera stays level and steady. Holding forward makes the feet paddle, and Shift turns the paddling into long, hard kicks. They let go, the feet lift, and the chair glides on with its casters rattling.

On carpet the same kicks give less speed. In the sloping passage under Engineering 2 the chair creeps off by itself. At a raised sill, a gentle roll bumps over, while a fast one throws the rider forward and the empty chair rolls on.

In the Library, the person at the Help Desk asks the player not to ride the chairs. Stopping ends the matter. Carrying on brings them out from behind the desk.

After ten at night, someone studying nearby hears the casters, fetches a chair and pulls up alongside: "To the far doors?" The player lines up and the race starts, or simply rolls away.

Nothing here has a menu, meter, boost or race button.

## Behaviour and numbers

### Controls

| Input | On a caster chair |
|---|---|
| E near an upright chair | Sit |
| Stick or WASD, held | Scoot in the camera-relative direction |
| Shift with a direction | Hard scoot |
| Side tap of 0.20 s or less | Spin that way |
| Stick more than 120° from travel | Plant the feet and brake |
| No input | Feet lift, chair coasts |
| E or Space | Brake if needed, then stand |

Today any stick movement stands the player up from a seat. **On a caster chair the stick must scoot instead.** One press of E or Space replaces the automatic stand, because the same stick cannot both ride and leave. While the player holds food or an open book, E uses that item, as it does on every seat today, and Space still leaves the chair. Fixed chairs keep today's rule. Touch uses the same stick and the existing context button.

The camera never spins or rolls with the chair. It follows the chair's position and keeps the player's own yaw and pitch. Phone, food and other items allowed while seated still work.

### Body and mass

The office chair has five casters on a 0.30 m radius circle, 0.030 m wheel radius and a 14 kg mass, all chosen as ordinary task-chair proportions. The default person is 75 kg in the physics item. Occupied mass is `14 + 75 = 89 kg`. With the person's centre at 0.70 m and the chair's at 0.40 m, the combined centre is `(75 × 0.70 + 14 × 0.40) / 89 = 0.653 m`, used as 0.65 m.

Each definition supplies its own values. The rolling classroom chair from `classroom-kit` has four 0.025 m wheels, 6 kg and no swivel. **This item owns rolling resistance for every caster chair, occupied or empty.** The values below replace the single 0.06 in `classroom-kit`.

### Rolling

| Finish | Rolling coefficient | Needed to start from rest | Coast from 2.0 m/s |
|---|---:|---:|---:|
| Tile, concrete, wood | 0.025 | 0.035 | 8.15 m in 8.15 s |
| Carpet | 0.0625 | 0.0875 | 3.26 m in 3.26 s |

Tile is the low end of the CasterHQ range, and carpet is `0.025 × 2.5`. The starting value is 1.4 times the rolling value, chosen so that a chair does not creep on a floor that looks level. Coast distance is `v² / (2 × coefficient × 9.81)`: on tile `4 / 0.4905 = 8.15 m`.

The solver sees caster contacts with zero friction. Before each 1/120 s step, this item applies rolling resistance, foot force and braking at floor height with `forceAt`. Resistance opposes velocity and never reverses it within a step. A chair lying on its side uses ordinary material friction. Register the body with `resistance` 0, because the default of 3 rad/s² would slow every spin.

A body sleeps only after 60 quiet steps, and each `forceAt` call restarts that count. When a chair is below 0.03 m/s with no input on a grade under its starting value, stop applying forces and give the casters ordinary friction until the next input, push or contact.

When casters stand on two finishes, use the share of supported load on each. Grass, gravel and snow use a coefficient of 0.20, chosen so that feet can barely move the chair.

### Scooting

Strokes repeat while a direction is held. Speed gain falls as the feet have to move faster.

| | Easy scoot | Hard scoot with Shift |
|---|---:|---:|
| Stroke period | 0.70 s | 0.50 s |
| Foot on floor | 0.30 s | 0.25 s |
| Gain per stroke | `0.6 × (1 − v / 1.6)` m/s | `0.9 × (1 − v / 3.2)` m/s |
| Peak on tile | 1.24 m/s | 2.82 m/s |
| Peak on carpet | 0.70 m/s | 2.26 m/s |
| 20 m on tile | 18.2 s | 8.6 s |
| 20 m on carpet | 37.3 s | 10.6 s |

These peaks and times come from integrating the table at 1/120 s outside the game. Hard scooting covers 100 m of tile in 37.4 s, slower than the 31.92 s record. The greatest foot force is `89 × 0.9 / 0.25 = 320 N`, shared by two legs. At 3.2 m/s and above, feet add nothing.

One scoot timeline:

- **Press.** The foot reaches for the floor at once. Force starts by the next physics step. If a foot is already down, reuse it.
- **Hold.** Push, lift, reach and push again. Shift changes the next stroke.
- **Release.** The current push ends within one step and both feet lift over 0.12 s.
- **Change direction.** Stick changes steer the current push. A direction more than 120° from travel changes to braking within one step.
- **Miss.** If a foot has no floor within its reach, that stroke gives no force.
- **Recovery.** There is none. The next press may start immediately.

Body yaw turns toward the direction of travel at up to 4 rad/s while scooting. It does not turn while the player only coasts, so a spinning chair can glide.

### Steering and braking

Planted feet redirect travel with a sideways acceleration of up to 3.0 m/s² without Shift and 4.0 m/s² with Shift. Cap the vector sum of pushing, braking, rolling resistance and steering at 3.4 m/s² without Shift and 4.0 m/s² with Shift. Without that cap, braking at 2.245 while steering at 3.0 tipped the chair in a solver run. Braking is 2.0 m/s² plus rolling resistance. From 2.76 m/s on tile it stops in `2.76² / (2 × 2.245) = 1.70 m`, plus up to 0.10 m while the feet land.

### Spinning

A side press twists the seat straight away. If released within 0.20 s, the tap adds 2.4 rad/s, up to 9 rad/s. If held longer, the feet cancel the twist within 0.15 s and begin a sideways scoot. An opposite tap subtracts the same amount.

Spin slows at `0.6 + 0.25 × spin` rad/s². One tap gives 2.95 rad, which is 169°, in 2.77 s. From the 9 rad/s cap, the chair makes 21.0 rad, or 3.35 turns, in 6.2 s. Finish does not matter, because the casters do not turn.

A rolling classroom chair has no swivel. The whole chair turns on its casters and slows at `2.5 + 0.25 × spin` rad/s². One tap gives about 1.0 rad, or 57°, in 0.86 s.

There is no dizziness penalty.

### Ramps

A chair starts moving when the grade is above its starting value.

- On tile it rolls away on the E2 level 0 passage (0.0576), both C2 level 1 ramps (0.0455 and 0.1003) and the HLTH level 1 south ramp (0.0673).
- On carpet it would roll away only on the short C2 ramp (0.1003).

On the E2 passage, acceleration is `9.81 × (0.05762 − 0.025) / √(1 + 0.05762²) = 0.320 m/s²`. From rest, the first 7 m take 6.6 s and reach 2.12 m/s. The slope is 15.79 m long, but the passage bends about 10 m below its top, so a chair left alone hits the wall there at about `√(2 × 0.320 × 10) = 2.5 m/s`. An empty chair does the same. A seated player holds the chair still by pulling uphill or braking.
### Being pushed

A resident, or the player pushing a resident, holds the chair back and applies up to 250 N, up to 1.4 m/s when walking and 4.0 m/s at a run, all chosen. Letting go at 4.0 m/s leaves a 32.6 m coast on tile and 13.0 m on carpet: `16 / 0.4905` and `16 / 1.226`.

One shove gives 180 N s. For an occupied chair that is `180 / 89 = 2.02 m/s` and about 8.3 m on tile. An empty 14 kg chair is capped at 3.0 m/s, because hands leave it once it outruns them. Apply the shove at 0.65 m above the floor on an occupied chair and at 0.40 m on an empty one, whatever height the hands are drawn at. In solver runs, shoves spilled the occupied chair at 0.95 m and the empty one at 0.60 m. The rider can still scoot, steer or brake while pushed. `push-wheeled-things` owns the player's grab input. Until it ships, only residents push, plus the test control.

Residents push the player only as part of a race warm-up. A seated player cannot talk, because `src/connections.ts` refuses while `life.seat` is set. The resident offers aloud, and the player accepts by staying below 0.2 m/s with no input for 1.0 s. The resident then says "Hold on!" and waits 0.8 s, and the player may stand or brake during that time.

### Tipping on a hard turn

The nearest tipping edge lies between two casters, `0.30 × cos 36° = 0.243 m` from the centre. The chair starts to lift at `9.81 × 0.243 / 0.65 = 3.66 m/s²` sideways. Ordinary steering at 3.0 stays below it, so **a rider who does not hold Shift never tips by turning on a level floor**. Shift steering at 4.0 is above it.

The balance point is `atan(0.243 / 0.65) = 20.5°`. In solver runs at 4.0 m/s², a chair reached it after 0.40 s to 0.65 s, depending on which way the casters lay. At 2.76 m/s the direction turns at `4.0 / 2.76 = 1.45 rad/s`, so that is 33° to 54° of hard turn. A 25° turn recovered for every caster direction. A 90° turn spilled at both 2.0 and 2.76 m/s. Easing the stick or releasing Shift before the balance point lets the chair drop back.

The solver decides the result from the real contacts. These figures predict it and must not become a scripted angle test. The lifting casters, a rising squeak and the rider's outflung arm are the warning.

### Door sills and edges

For edge height `e` and wheel radius `r`, the share of speed the edge stops is `s = 1 − (1 − e / r)²` when `e < r`, and 1 otherwise. On a crossing, this item removes the momentum `mass × s × v` once, half at the hub of the leading caster and half at the combined centre height. In solver runs the chair then spilled once `s × v` reached 1.17 m/s with the edge between two casters, and 1.58 m/s with one caster leading.

| Edge, 0.030 m wheel | `s` | Never spills below | Always spills above |
|---|---:|---:|---:|
| Stock exterior sill, 0.012 m | 0.64 | 1.83 m/s | 2.47 m/s |
| Patio slider sill, 0.0397 m | 1.00 | 1.17 m/s | 1.58 m/s |

A flush interior divider costs nothing. Between the two speeds, the caster direction decides. An easy scoot of 1.24 m/s crosses the stock sill, keeps `1 − 0.64 = 0.36` of its speed and tilts less than 4°. A hard scoot above 2.47 m/s spills. At the patio sill, slower chairs stop.

**The sill must not also be a solid box to a caster chair.** Today `Bodies.install` in `src/things/exterior-door-family/bodies.ts` registers each sill as a solid part. In solver runs that box stopped the chair up to about 1.24 m/s and spilled it by 1.5 m/s. Give sills their own body in a new group, `sill`. A chair's `accepts` list omits `sill` while upright and includes it once fallen. Add `sill` to each existing `accepts` list that names `home`, because a contact needs both sides to accept.

Carpet faces from `Room.carpet`, at 0.013 m, and the 0.018 m entrance mats have the same problem, because `src/things/physics-and-ragdoll/world.ts` builds the room collider from every room triangle. Put them in a separate `finish` group on the same terms. A mat or carpet edge changes the finish and costs no speed.

If a sill leaves the chair below 0.30 m/s and the player keeps holding toward it for 0.40 s, they walk it over at 0.30 m/s.
A smaller 0.025 m classroom wheel gives `s = 0.73` at the stock sill. Its narrow base is estimated to tip at about 1.24 m/s, so even an easy scoot is close to the limit. Milestone 5 must measure it. The biology task chair's 0.038 m wheels give `s = 0.53`, and the instructor's chair's 0.041 m wheels give `s = 0.50`.

Apply the lost speed once for each crossing, when the leading caster reaches the edge. A second crossing counts after all casters have cleared the edge. Do not add an invisible collider at a flush doorway.

### Hitting things

Objects at seat height or above are met with hands and feet up to an approach speed of 3.2 m/s, chosen to match the figure in the physics item. The rider absorbs the hit over 0.20 s and the chair keeps 0.15 of its approach speed as a rebound. Give the chair's upper body restitution 0.15, because the default material rebounded at about 0.7 m/s. Hits up to 3.1 m/s tilted the chair 6.8° at most in solver runs. Above 3.2 m/s this item starts the spill itself, because a seated player is not a physics actor and the fall service cannot notice the hit. Anything lower than the seat, such as a kerb or a box, counts as an edge of its real height.

A chair striking a person uses the shared rule in `src/things/physics-and-ragdoll/falls.ts`. That rule divides the closing speed by `1 + 75 / 89 = 1.84` before comparing it with 3.2 m/s, so an occupied chair knocks a 75 kg person down only from about 5.1 to 5.9 m/s, depending on bounce. Below that they stagger. An empty chair never reaches the speed to knock anyone down. Both chairs and people receive equal and opposite impulses. Glass, doors and small objects use their owners' contact rules with the full 89 kg.

### Spills

When the tilt passes the balance point and is still increasing, or a contact causes a knockdown:

1. In the same step, clear the seat without moving the body, set the person's velocity to the chair's velocity at the seat, and start the shared fall.
2. The chair drops to 14 kg and keeps its own momentum. It may roll on, or lie where it falls.
3. The person hits the floor, settles for 0.20 s and rises over 0.95 s through the existing fall. Lost control is at most 3.0 s once supported.
4. Movement held during the fall takes effect when the get-up ends. E presses during the fall are discarded.

The spill deals no lasting injury. A fallen chair is stood up with the two-hand pickup that `classroom-kit` describes. It is never righted by a timer.

### Sitting and standing

All timings here are chosen and new, because today both actions are instant. Sitting is an approach, a commit 0.25 s after arrival, and settled at 0.45 s. The seat must be within 10° of upright and moving slower than 0.55 m/s. If the chair rolls more than 0.15 m during the approach, follow it. Cancel if it moves more than 0.60 m or another person takes it.

Standing takes 0.35 s and ends beside the chair at its **current** place. At or above 0.55 m/s, E first plants the feet. From 2.76 m/s this takes about `2.76 / 2.245 = 1.2 s`. A second press during braking changes nothing. If no standing place is clear within 0.60 m of the seat, the player remains seated and sees a new message, "No room to stand here." The empty chair may roll on.

### Late-night races

Races are possible from 22:00 to 05:00, a chosen range.

**How one starts.** The player rolls at least 5 m at 1.0 m/s or more on a race course. Awake student residents within 25 m who saw or heard it may join. For this, rolling has a sound range of 28 m on tile and 14 m on carpet, both chosen. Present study residents sit in rooms beside the hall, and perception adds 16 m for each wall, so on tile someone behind one wall hears it from 12 m. On carpet only people with no wall between notice. The chance is 0.35, plus 0.15 for each race already held in that building that night, up to 0.80. At most three people race. Each resident walks to a free caster chair within 20 m by a clear route, rides it over and stops 0.9 m to one side. One says "To the far doors?" With fewer free chairs, fewer residents join.

**Accepting.** The player accepts by staying within 2 m, bringing the chair within 1.2 m of the line and facing within 30° of the course for 1.0 s below 0.2 m/s. Standing up, rolling more than 2 m away or doing nothing for 20 s declines. A refusal gets one comment at most, and nobody asks again for 30 minutes.

**The start.** A racer says "Three, two, one, go" at 0.8 s intervals. Crossing the line by more than 0.30 m before "go" brings one "Too early" and a new line-up. A second early start counts, but the result is not clean.

**The race.** Two start abreast. A third starts 1.0 m behind, because the E2 hall is only 1.80 m wide at its narrowest and three 0.72 m chairs need `3 × 0.72 = 2.16 m`. Residents use the same strokes, steering, contacts and spills as the player. Their zero-gain speed is drawn from 2.6 to 3.4 m/s by seed. That gives 45.2 s to 35.4 s over 100 m. They get no speed help when behind.

**The finish.** The chair centre must cross the line with its rider seated. Interpolate the crossing inside the 1/120 s step and round to 10 ms. A spilled rider may get back on the same chair. Arriving on foot does not finish. The race closes 60 s after the first finisher, or when all have finished or left. The player is never held there.

**The result.** Send time and placement to `personal-records` once it exists. Until then keep them in memory for the session. With three starters the places are gold, silver and bronze. With two they are gold and silver. Being pushed, or a second early start, marks the result as not clean.

**Memory.** Each resident who raced, or saw the finish, gets one fact through `residents.commit`, written by this item: `{kind:'fact', id, provider:'office-chair-riding', key:'last-race', version:1, value}`, where `value` holds the race ID, building and winner. If the commit returns `stale`, read the new revision and try once more. The next time the player talks to that resident, who must be in `crowd.selected` with a numeric city ID, this item supplies one line about the winner. Gossip carries only the station shove story today, so the news does not spread.

**Without the player.** Once per night, by building seed, two or three residents race one another when at least two suitable people and chairs are present. The player may line up with them before "go".

**A course** is a level indoor run of at least 20 m with at least 0.7 m clear on each side of its centre line and no closed door. Its length is the longest whole multiple of 10 m, up to 100 m, that leaves 5 m to stop.

### Staff who say stop

Office staff act in offices and reception areas. Librarians act anywhere on a Library floor. Their zone is their room or desk area plus 12 m. A lecturer, cleaner or student does not enforce this.

**Noticing.** The rider must move at 0.5 m/s or more for 2 m, or spin at 4 rad/s or more for 2.0 s. Staff must see it, or hear it. For staff, casters carry 10 m on tile and 4 m on carpet, and a spill carries 16 m. All are chosen.

The existing perception rules decide both. Sight covers 55° to each side and 45° up and down. Movement is seen to `4 + 36q` m, where `q` falls with light, so at zero light it is seen only to 4 m. Desks block sight as walls do. Each wall or desk adds 16 m to hearing distance, so neither caster range passes one. Report the rider at 0.70 m to 1.20 m above the floor, because a counter hides the wheels. Sitting still, or shuffling up to a desk, is ordinary use and is never challenged.

| Stage | When | Staff do | Line |
|---|---|---|---|
| First request | 0.8 s after noticing | Look up and speak from where they are | "Please don't ride the chairs in here." |
| Second request | Still riding 4 s after the line ends | Stand, speak while setting off, walk over at 1.4 m/s and stop 1.2 m away | "I did ask. Park it, please." |
| Taking the chair | Still riding 6 s after the second line ends and staff within 1.2 m, whichever is later | Hold the chair back | "That's enough. Up, please." |

From the Library Help Desk to view L the way round the desk is about 17 m, so at least 12 s. If there is no walking route, as from behind the closed counter in the Engineering Undergraduate Office, staff stay where they are, say the second line once and never hold the chair.

Librarians speak the first line quietly: "Not in the library, please." French versions are "On ne roule pas avec les chaises ici, s'il vous plaît.", "Je vous l'ai déjà demandé. Garez-la, s'il vous plaît.", "Ça suffit. Levez-vous, s'il vous plaît." and "Pas dans la bibliothèque, s'il vous plaît."

**Stopping** means standing up, or staying below 0.2 m/s and 1 rad/s. It ends the current stage at once. After 20 s the staff member returns to work. Riding again in the same building before 05:00 starts at the second request.

**Holding the chair** applies up to 250 N against rolling. The player can always stand, look around and use items, and is not removed from the seat. When they stand, the staff member rolls the chair to its home place and lets go. If the player outruns them, they follow only to the edge of the zone. This item gives no fine, ban or police call.

A staff member speaks only if really present and awake. A race that enters a staffed zone is stopped in the same way, and resident racers obey the first request.

### Sound

Caster rattle follows caster speed, finish and load. Tile joints add a click for each caster that crosses. Silent below 0.05 m/s. Feet use the existing footstep finish sounds at each planted stroke. The bearing has a faint whirr above 2 rad/s. Tipping squeaks from first caster lift. All are positional and use at most four voices per moving chair and 16 in total, nearest first. Both limits are chosen. The whole game has 48 voices, so a builder must measure a busy hall before keeping 16.

What residents notice is sent separately. Perception has no caster sound kind and returns `invalid` for an unknown kind without a range, so send each caster event with an explicit range `R`. Use the existing `impact` kind, 16 m, for a spill, not `crash`, which means a vehicle and carries 64 m.

## States and edge cases

A chair is `parked`, `rolling`, `held`, `tipping` or `fallen`. It separately has zero or one rider and zero or one pusher. A race is `inviting`, `lining-up`, `counting`, `running`, `closing` or absent.

| Case | Result |
|---|---|
| Two people choose one chair | The first claim wins. The other cancels before sitting |
| Rider enters another room or floor zone | Scan rooms and update level from the chair every frame, even though the player is seated |
| Swing or sliding door | Pass the full chair and rider to door passage. Knees may push a door that a walking body may push |
| Automatic door closes | Its sensor accepts the `solid` group, so a chair registered as `solid` holds it open |
| Elevator | A chair may roll in. Sills there use their real gap, and landing is handled by the lift owner |
| Stairs or an open edge | Casters lose support, the chair tips and the rider falls through the shared fall |
| Escalator | The entrance comb counts as a full edge. The chair does not ride the steps |
| Tight gap | The chair needs a 0.72 m wide path. It stops at the first contact and can back out |
| Chair wedged among furniture | E stands to any clear side. If none exists, the player can still scoot |
| Player holds a two-handed object | Sitting follows the owner's rule. Scooting is allowed because it uses feet |
| Phone or a menu opens while moving | The chair coasts. Movement input returns when the owner releases it. A conversation cannot open while seated |
| Pause or lost focus | Release strokes and tap timers. Physics pauses with the game, and no input is stored |
| Large frame gap | Physics runs its normal capped steps. A tap uses event times |
| Travel, vehicle entry or loading a save | Cancel race, push and staff approach, clear the seat and park the chair at its last supported pose. `go()` in `src/main.ts` clears the seat without a stand, so handle that too |
| Chair leaves the loaded area | The solver suspends the body. When `location(handle).suspended` becomes true, store pose and finish, drop its velocity and stop forces |
| A bad save, a missing model or a refused body at startup | Catch it inside `setup`, report it and continue without that chair. A `setup` that throws stops every feature and the map |
| `CasterChairs` gets an unknown finish, event name or chair ID | Refuse with a named reason. Never accept it and do nothing |
| Chair owner is replaced while occupied | Keep the body until the rider leaves, then hand over its pose |
| Fire or damage breaks a chair | The breaking owner ends the ride through a spill if supported height changes by more than 0.05 m |
| Staff member is knocked down or leaves | End the stage. Another staff member may notice afresh after 4 s |
| Race chair or resident disappears | That entrant has not finished. The others continue |
| Late finish after the race has closed | Ignored. A race ID and entrant ID are accepted once |
| Game restarts during a race | The race is gone and no result is stored |
| 05:00 arrives during a race | Finish it. Do not start another |
| Alarm or emergency | Residents leave the race and follow the emergency owner |
| Every caster chair is in use | No invitation is made. Do not create a chair |

Save version 1 stores the pose of moved fallback chairs, and the building and expiry of a staff warning. It does not store velocity, a race or an invitation. Bad entries are dropped one at a time. A chair saved inside something moves to its home pose. Furniture owners save their own chairs.

## Interfaces

### Service

Put code in `src/things/office-chair-riding/`, with separate files for definitions, ride forces, floor finish, races, staff response and test control. Register it with the feature host and offer this service:

```ts
interface CasterChairs {
 register(owner: string, chair: CasterChair): Handle
 release(owner: string, id: string): void
 read(handle: Handle): Readonly<ChairState>
 mount(handle: Handle, person: PersonId): MountResult
 leave(handle: Handle, reason: 'stand' | 'spill' | 'owner'): void
 push(handle: Handle, point: Vec3, force: Vec3, steps: number): boolean
 hold(handle: Handle, person: PersonId): Release
 course(id: string, course: ChairCourse): Release
 on(event: ChairEvent, reader: Listener): Release
}
```

`CasterChair` gives an ID, building, level, home pose, collision parts, mass, caster positions, wheel radius, swivel or none, seat pose, foot reach, centre heights and a visual binding. `ChairEvent` is `mounted`, `stroke`, `spun`, `lifted`, `sill`, `spilled`, `stood`, `noticed`, `requested`, `parked`, `invited`, `go`, `finished` or `closed`. Handles include a revision, so a late call to a replaced chair returns false. Deliver events after the physics step, and remove and report a listener that throws.

`push` is the hook for `fire-extinguisher-use`. Its force adds to foot force and gives no speed cap of its own. A racer who uses it has a result that is not clean.

### Present code to change

| Code | Keep | Change |
|---|---|---|
| `src/life.ts`, `Life.step` | Fixed seats stand on movement | Let a seat point supply a drive reader. If present, pass it the input and skip the automatic stand |
| `src/life.ts`, `Life.stand` | Instant return from fixed seats | Add an optional `leave` hook on the seat point for the brake, the 0.35 s and the clear-place search. Do not use `aisle`, which also marks a transit seat and changes the camera, arms and offers |
| `src/life.ts` and `src/main.ts`, seat points | Static grid, identified by position | Offer caster chairs through their own entry in `controls.sources`, with a stable chair ID |
| `src/main.ts`, update order | Life, room scan, camera and crowd run before physics | After the solve, refresh the rider and camera from the chair, or they lag one frame |
| `src/main.ts`, room scan | Skip scanning on fixed seats | Scan from the chair while riding |
| `src/main.ts`, floor and camera | Lower seated eye height | Read height from the chair and keep camera yaw independent |
| `src/room.ts`, `Room.carpet` | Drawn result | Also store rectangle, turn and finish, so a point can be looked up. Today it stores nothing |
| `src/room.ts`, `shell()` | Base floor material | Store the base finish of each floor too. Most upper floors, LIB and DC are carpet, and E2 levels 1 to 3 are tile |
| `src/sound.ts`, `floorType` | Its Library rule as the last fallback | Read the stored finish first. Today it calls only the Library carpeted |
| `src/things/physics-and-ragdoll/world.ts` | Room colliders | Put stored finish faces in the `finish` group |
| `src/things/exterior-door-family/bodies.ts` | Sill size and place | Register sills in the `sill` group |
| `src/quantum-classrooms.ts` | QNC room poses | Replace the static chairs in milestone 5 |
| `src/biology-seats.ts` | 49 task chair poses and appearance | Give each a movable visual and a caster definition |
| `src/biology-rostrum.ts` | Instructor's chair design | Take the chair out of the merged room batch |
| `src/crowd.ts`, patrons | Current study and counter people | Let a race or staff response borrow a resident and return them. Patrons do not walk today. While borrowed, write the pose each frame to `crowd.guidance` under the numeric ID, with a route from `src/things/navigation`, and delete the entry on return |

At most 43 people are drawn at once, 26 on mobile, so a borrowed resident must be kept in that selection.

Delete the static collider and seat for each converted chair in the same change.

### Two physics rules that must be followed

`setMass` keeps momentum. Changing 89 kg to 14 kg without a load would multiply chair speed by `89 / 14 = 6.36`. On leaving, pass the rider's momentum as a negative load, `−75 × v`, and the matching turning share. On mounting, add the arriving person's momentum.

The fall service refuses to start while a seat is set. A spill must clear the seat, write the person's velocity, then call `falls.playerDown(true)`, or `falls.residentDown(resident)` for a resident, all in one step. Do not call the ordinary stand first, because it moves the body.

The player's activity stays `seated`, owned by `life`, one of the two owners allowed to set it. It does not become vehicle `riding`, so food and phone rules still apply.

### Dependencies

| Item | Used for | Until it exists |
|---|---|---|
| `sit-anywhere` | Sit offer, posture and stand direction | `src/life.ts` seat points with the drive reader |
| `push-wheeled-things` | Player's grab and steering | Residents and test control call `push`. That item connects its handle to `hold` and `push` |
| `office-furniture` | Office chair models and places | One task chair design at four places on E2 level 1, listed under Coverage |
| `desks-and-office-chairs-home` | Task, gaming and kitchen chairs at home | Its author calls `register` for each caster chair |
| `classroom-kit` | Rolling classroom chairs | Its caster chairs register here. If not yet built, QNC keeps static chairs until milestone 5 |
| `furniture-interactions` and `sitting-leaning-lying-poses` | Shared seat claims and fitted poses | This item keeps its own claims and poses |
| `furniture-asset-contract` | Model part names | The fallback chair names its own parts |
| `physics-and-ragdoll` | Bodies, contacts and falls | Built service, required |
| `perception` and `resident-model` | Noticing and facts | Built services, required |
| `personal-records` | Times, places and boards | Keep results in memory for the session and submit nothing |
| `ground-material-behaviour` | Finish and drag | Stored finish list, then `floorType` |
| `business-hours-and-staffing` | Who is on duty | Present `counter` residents, who have no hours today, so a desk may be staffed at night |
| `daily-routine-planner` | Who is awake and free | Present `study` residents between 22:00 and 05:00 |
| `trespass-and-bans` | Lasting consequences | Emit `requested` and do nothing more |

The feature host has no optional lookup: `src/things/feature-modules/index.ts` refuses any service not listed in `requires`, and a missing listed ID stops the host. Do not list an unbuilt ID. Each later item lists `office-chair-riding` in its own `requires` and registers here. If it cannot, add its ID to `requires` here in the change that ships it.

When `office-furniture` supplies E2 level 1, delete the four fallback chairs and migrate their saved poses to its nearest matching chairs.

### Tests and tools

Put unit tests in `tests/office-chair-riding.test.mjs` for strokes, coasting, spin, edge loss, momentum on leaving, finish lookup, race order and staff stages. `npm test` does not run deeper folders. Extend `tests/home-life.test.mjs`, `tests/rooms.test.mjs`, `tests/sound.test.mjs`, `tests/biology.test.mjs`, `tests/quantum.test.mjs` and `tests/eng-two.test.mjs` for their changed rules. Put the course finder and chair census in `tools/things/office-chair-riding/`, a new folder.

In QA only, expose `window.walk.chairLab` with `reset(pose, seed)`, `place(definition, pose, velocity)`, `fixture(kind, value)`, `command(time, action)`, `advance(ms)`, `trace()` and `record(camera)`. Milestone 1 delivers it, and later milestones add the fixtures for their own checks. Fixtures are `sill`, `finish`, `flat`, `wall`, `block`, `staff`, `racer`, `pusher` and `warning`, which writes a saved staff warning. An unknown fixture throws. Fixtures vanish on reload, so set them again in `prepare`.

Register the lab with `registerCapture('office-chair-riding', {prepare, ready, target, observe, dispose})`, or the harness stops with `Missing fixture`. Commands use the real input path. `trace` returns poses, speed, forces, finish and events at 1/120 s.

## Coverage

A script that built all 346 present floors found these chairs on casters:

- QNC has 144 black classroom chairs on level 1 and 42 green ones on level 2, all replaced by `classroom-kit`.
- B2 has 49 biology task chairs, and the Biology lecture room has one instructor's chair.
- The total is 236.

The 2,040 `swivel` seats and the DC and MC pivot seats are fixed lecture seats. They must not roll. Eight files use the same `swivel` model where a real office chair is possible: `city-icon-service.ts`, `eng-two-foyer.ts`, `eye-clinic.ts`, `shops-east.ts`, `west-grebel-lobby.ts`, `west-grebel-peace.ts`, `west-v1-commons.ts` and `eng-weef.ts`. `office-furniture` decides these from photos and registers any that have casters.

Every later chair with casters must register. A census test compares caster model IDs with registrations and names each one missing.

The biology task chair has four legs and no centre column, so it turns on its casters as the classroom chair does. The instructor's chair has five casters and swivels, on a carpeted stage.

The four fallback chairs stand on E2 level 1, at floor height 2.067 m. All four places have 0.60 m clear around them in room data.

- Two are on the public side of the Engineering Undergraduate Office, at (137.432, −100.962), which is view O, and (138.818, −100.981).
- Two are in study room 1732 beside the race start, at (92.295, −81.556) and (92.965, −80.214).

The staff side of that office has no walking route to the hall, so no rideable chair goes there. The office is about 54 m from the start line, beyond the 20 m that residents search, so three can race only if the player arrives on an office chair.

The first race course is the E2 level 1 hall. In room measurements it is level tile, clear from 5 m to 120 m along its length, where an entrance mat 0.018 m high begins. The 100 m course runs from (90.000, −73.841) to (179.470, −118.507), metres east and south. It leaves 6.2 m to stop before the mat, against the 1.70 m braking distance.

Milestone 5 checks candidate runs from a coarse 0.6 m search:

| Course | Building and level, with longest clear run |
|---:|---|
| 100 m | DC 2 and 3 (128 m), E2 3 (117 m), PHY 1 to 3 (107 to 109 m) |
| 90 m | HH 1 to 3 (103 m) |
| 80 m | E2 2 (92 m) |
| 70 m | PSE 3 (81 m), E3 2 (77 m) |
| 60 m | B1 1 to 3 (65 to 68 m) |
| 50 to 60 m | MC 1 to 6 (55 to 68 m) |
| 50 m | QNC 1 (58 m) |
| 40 m | C2 1 (52 m) |
| 30 m | RCH (42 m) |

Most of these floors outside E2 are carpeted, including DC 2 and 3. There the hard peak is 2.26 m/s, so each course keeps its own records. The final tool searches every floor at 0.10 m, rejects slopes above 0.01, and lists each reason for rejection. Homes, shops and care rooms get riding but no races.

Staff response covers every non-shop floor with a staffed office, desk or library. There are 106 present `counter` residents on 52 non-shop floors, including LIB levels 1 and 2, DC 1, SLC 1, V1 1, REV 1, REN 1 and UTD 1. Food servers, lifeguards and shop clerks among them are excluded unless their owner marks the area as an office. E2 has no `counter` resident today, so nobody objects there until a staffing item adds one.

## Art direction

### Fallback task chair

Follow the approved campus Bench in `design/specs/art-reference-set.md`. Make an original, unbranded chair. The seat is 0.49 m wide and 0.46 m deep, at 0.46 m high with 0.03 m of compression. The back tops out at 0.95 m. The five-spoke base has twin casters at 0.30 m, with clear gaps between wheel, hood and floor.

Use charcoal woven fabric, dark nylon and a satin steel column, with pale rubbing on the seat front, dust in the hoods and scuffs on spoke tops. Each caster swivels to trail its travel within 0.15 s and its wheels turn by the distance rolled. The base turns only when casters scrub or feet drag it.

### People

A push starts with the heel ahead, passes under the seat and ends on the toe. A planted sole moves less than 0.02 m over the floor. While coasting, feet hover 0.06 m to 0.10 m high. The torso leans back at a push, forward under braking, and trails spin by about 0.12 s, all chosen. Hands grip the seat edge or armrests unless holding something.

At first caster lift, the outside foot reaches down and the inside arm rises. In a spill the hands reach for the floor. The rider does not float upright beside the chair.

### Race and staff marks

There are no banners, cones or painted start lines. Racers point to a door frame or a floor joint. Staff raise a palm, then put a hand on the chair back.

### Budgets

| Per fallback chair | L0 | L1 | L2 |
|---|---:|---:|---:|
| Triangles | 2,400 | 960 | 480 |
| Draw calls, one chair | 4 | 3 | 2 |
| Visible size at 1080p | Above 180 px | 60 to 180 px | Below 60 px |

These chosen limits match `classroom-kit`. The worst fallback view has four office chairs plus three racers: `7 × 2,400 = 16,800` triangles and `7 × 4 = 28` draw calls. Texture memory is one shared three-map 512 × 512 set with mip levels, 1.05 MB in BC7 or ASTC 4 × 4. Furniture owners budget their own models.

Wheels keep turning at every level, and a change of level keeps outline, column gap and colour.

## Milestones

```json
[
 {
  "title": "Ride one office chair down the E2 hall",
  "goal": "Build the fallback task chair, seated drive, spin, scoot, coast, brake, stand, stored floor finish, room scan while riding and the QA chair lab. Until milestone 2 ships, Shift steering also stays at 3.0 m/s² and a chair stops at every sill, because no spill exists yet. Deliver a normal player view, a wide hall view and an edge case for tap against hold and a blocked stand."
 },
 {
  "title": "Slopes, pushes, sills, hard turns and spills",
  "goal": "Add rolling away on grades, pushes by residents, edge loss, tipping, contacts and the shared fall with correct momentum. Deliver a normal view on the E2 slope, a wide view of a spill and edge cases on both sides of the sill and turn limits."
 },
 {
  "title": "Office staff and librarians tell the player to stop",
  "goal": "Add noticing by sight and sound, both requests, holding and returning the chair, memory until 05:00 and an absent-staff rule. Deliver a normal Library view, a wide office view and an edge case for stopping in time and quiet seated use."
 },
 {
  "title": "Late-night hallway races",
  "goal": "Add resident invitations, line-up, countdown, fair rivals, finish timing, records and resident-only races on the E2 course. Deliver a normal racer view, a wide finish view and edge cases for refusal, early starts, spills and a late finish."
 },
 {
  "title": "Every caster chair and hallway on the map",
  "goal": "Register all present and dependency-owned caster chairs, publish every valid course, cover all staffed offices and libraries, and finish performance and reduced-detail comparisons. Deliver normal and wide views in each chair family and an edge case for fixed swivel seats."
 }
]
```

## Acceptance checks

**None of these checks has been run**, and nothing in this item is built. Each needs the lab, fixtures and features that its own milestone delivers. Places and sight lines come from project room data. Camera poses are calculated and must be confirmed in the game.

**Shared setup.** Use the capture harness with `?qa` in desktop Chrome on Ralph, the Apple silicon Mac mini, at 1920 × 1080 and scale 1. Set the case fields `sky` to Clear and `seed` to 12345. Set `when` to `2026-10-06T13:00:00-04:00` for Day and `2026-10-07T01:00:00-04:00` for Night. Another time needs a separate case with its own `when`. The harness fails if the player is blocked or over 0.10 m from `pose`, so `pose` is a clear place 0.8 m beside the chair. Wait for `body.ready`, `walk.things.ready` and drained streaming, then call `chairLab.reset`. Wait on named chair events with a time limit, never a fixed delay. The recording camera does not change simulation. Keep the video, trace and a still at each named event.

**Views.** Positions are metres east and south, then eye height. Angles are radians. In the harness `cameras` field a positive pitch looks down.

- **H, hall start.** E2 level 1. Chair at (90.894, −74.288), floor 2.067, yaw −1.108.
- **HW, hall wide.** Player as H. Camera at (89.105, −73.394), height 4.267, yaw −1.108, pitch 0.12.
- **HF, hall facing.** Camera at (115.051, −86.347), height 3.567, yaw 2.034, pitch 0.05, looking back at the start from 27 m. The chair in check 1 stops about 2 m short of it.
- **R, slope.** E2 level 0. Chair at (93.125, −49.557), floor 1.364, yaw 0.463, facing downhill. The way is straight and clear for about 10 m.
- **RW, slope wide.** Camera at (93.572, −48.662), height 3.321, yaw 0.463, pitch 0.20.
- **L, Library.** LIB level 2. Chair at (−28.003, 46.271), floor 6.788, yaw 0.463, facing the Help Desk. The clerk stands behind the counter at (−29.063, 44.123), 2.4 m away and facing the chair, with a clear line to the rider above 0.7 m.
- **LW, Library wide.** Camera at (−23.978, 44.930), height 8.488, yaw 1.670, pitch 0.15. Rider and clerk are both in clear line.
- **O, office.** E2 level 1 Engineering Undergraduate Office, public side. Chair at (137.432, −100.962), floor 2.067, yaw −2.678, facing the open door and the hall. A straight roll of 2.1 m fits through the door.
- **OW, office wide.** Camera in the hall at (137.921, −96.956), height 3.767, yaw 0.040, pitch 0.15, looking in through the door. The chair, the hall outside the door and the staff place at (136.717, −102.952) are all in clear line.

1. **Milestone 1, normal view.** Day, H, player camera. Press E and wait for `mounted`. Hold forward and Shift for 5.0 s, then release until the chair is below 0.03 m/s. Speed at 5.0 s is 2.66 m/s ± 0.15 and distance is 10.2 m ± 0.6. The coast after release is `2.66² / 0.4905 = 14.4 m` ± 1.0. Feet leave the floor within 0.12 s of release. The camera yaw does not change.
2. **Milestone 1, wide view.** Record check 1 from HW and HF. The rider stays on the seat, casters trail, wheels turn without sliding, and planted soles move less than 0.02 m. The player remains assigned to E2 level 1 for the whole run, and rooms along the hall load normally.
3. **Milestone 1, spin.** Day, H. Tap left for 0.10 s. The chair turns 2.95 rad ± 0.15 and stops after 2.8 s ± 0.2. After reset, tap four times at 0.25 s intervals. Spin never exceeds 9 rad/s. Tap for 0.20 s and for 0.21 s after separate resets: the first spins and the second begins a sideways scoot.
4. **Milestone 1, floor finish.** Day, H. Use the `finish` fixture to lay carpet over the first 21 m, with no height change. Set speed to 2.0 m/s and coast. Carpet gives 3.26 m ± 0.15 and tile gives 8.15 m ± 0.30. With `Room.carpet` areas in the present map, the stored finish at each rectangle's centre matches its drawn finish.
5. **Milestone 1, leaving.** At 2.7 m/s press E. The rider brakes, stands beside the chair's current position and is not returned to H. The chair's speed does not rise when the player leaves. Repeat with the `block` fixture closing every side within 0.60 m: the player remains seated and can still scoot. On a fixed seat, moving the stick still stands the player up.
6. **Milestone 2, normal view.** Day, R, player camera. Sit with no input. The chair rolls away by itself and covers 7.0 m in 6.6 s ± 0.4, reaching 2.12 m/s ± 0.12. Repeat empty with the same result. Repeat with the carpet finish: it moves less than 0.02 m in 10 s. Repeat while pulling uphill: the rider holds or climbs.
7. **Milestone 2, wide view and sill.** Day, H, with the 0.012 m `sill` fixture across the hall at (97.157, −77.414). Record from HW. With an easy scoot the chair crosses, keeps 0.36 ± 0.08 of its speed and does not spill. With a hard scoot, crossing speed after the 7 m run is about 2.6 m/s, above the 2.47 m/s limit, and `spilled` occurs. With `place`, repeat at 1.7 and 2.6 m/s with the base turned 0° and 36°: the slower runs cross and the faster ones spill. The player falls forward, the empty chair keeps at most its earlier speed, and control returns within 3.0 s of support. RW separately shows an empty chair leaving R.
8. **Milestone 2, hard turn edges.** Use the `flat` fixture, a 20 m square of tile. At 2.76 m/s with Shift, hold a 25° turn, then a 90° turn after reset. The first recovers without a spill. The second lifts casters and spills. Repeat both without Shift: neither lifts a caster. Brake and steer together without Shift: no spill. Repeat the first in both directions with the trace mirrored within 0.05 m.
9. **Milestone 2, pushes and contacts.** Day, H, with the `pusher` fixture. One shove gives an occupied chair 2.02 m/s ± 0.10 and 8.3 m ± 0.5 of travel. During a held push the player brakes and then stands. Roll into the `wall` fixture at 2.5 m/s: hands and feet meet it, there is no fall and the rebound is 0.38 m/s ± 0.15. With speeds set by `place`, roll into the standing `pusher` resident at 2.5, 3.4 and 6.2 m/s: they stagger, stagger, then fall. The rider stays seated in the first and spills in the other two. Bodies and chairs do not pass through each other.
10. **Milestone 3, normal view.** Day, L, player camera, with the `staff` fixture placing the present Help Desk resident awake and facing the chair. Tap left four times at 0.25 s intervals and wait for `noticed`. The chair stays above 4 rad/s for about 2.6 s, past the 2.0 s limit. The first line starts 0.8 s ± 0.1 later. Tap right until spin is below 1 rad/s. No second request comes in the next 20 s.
11. **Milestone 3, wide view.** Record L from LW while tapping to keep spin above 4 rad/s. The second request starts 4.0 s ± 0.2 after the first line ends. The clerk says it while setting off, walks about 17 m round the west end of the desk and stops 1.2 m away, 11 s to 16 s after setting off. Riding continues, so the clerk then holds the chair, never before arriving. The player can still stand. The clerk then returns the chair to its home place without crossing furniture.
12. **Milestone 3, office and edges.** Day, O, with one `staff` fixture behind the counter at (136.717, −102.952), facing O and recorded from OW. Start each roll at 0.6 m/s with `place` and keep it there. Roll 1.9 m and stop: nobody speaks. Roll 2.1 m: staff notice. Keep riding: the second line comes once, the staff member stays behind the counter and nobody holds the chair. Remove the staff member and repeat: nobody speaks. In a case with `when` at 13:05 and a `warning` fixture for E2 that expires at 05:00, ride and hear the second request first. In a case with `when` at `2026-10-07T05:01:00-04:00` and the same fixture, the first request returns.
13. **Milestone 4, normal view.** Night, H, with two `racer` fixtures using present study residents from rooms beside the hall, each given a chair by `place`. Force both to join, with zero-gain speeds of 2.8 and 3.4 m/s. Roll 5 m, wait for `invited`, return to the line and wait for `go`. Hold forward and Shift to the finish, steering straight. The player finishes in 37.4 s ± 2.0. The rivals finish in 42.2 s ± 2.0 and 35.4 s ± 2.0 if nobody touches. The player is second and one silver result, rounded to 10 ms, is held in session memory, or in `personal-records` if that item has shipped. Each rival has one `last-race` fact, and one spoken to on foot mentions the winner once.
14. **Milestone 4, wide view.** Repeat check 13 with a camera at (180.365, −118.954), height 4.267, yaw 2.034, pitch 0.10. Every chair crosses the same door-frame line, still occupied, and no racer changes speed without a stroke, slope or contact. At 1.80 m, the narrowest part, chairs touch or yield and do not overlap.
15. **Milestone 4, refusal and late results.** From fresh night resets, decline by standing, by rolling 2.1 m away and by waiting 20 s. Each ends the invitation once. Make two early starts: one restart, then a result marked not clean. Spill, remount and finish. Walk across the line and get no result. Finish 60.1 s after the winner and get no late result. In two cases with the joining chance forced to 1 and `when` at `2026-10-06T21:50:00-04:00` and `2026-10-06T22:00:00-04:00`, roll 5 m: the first gives no invitation and the second gives one.
16. **Milestone 5, normal view and census.** Sit, tap, scoot, coast and stand in one chair of each family: fallback office, both QNC chairs, B2 task and Biology instructor. The census accounts for all 236 present caster chairs, by registration or by its named replacement, and for every caster model from finished furniture items. No converted place has a second static chair or collider.
17. **Milestone 5, wide view and courses.** Record each course from behind its start. The course report covers every floor. Each published course is level, clear for 0.7 m each side and leaves 5 m to stop. One resident completes each course by day in the lab. Every staffed office or library floor names who responds.
18. **Milestone 5, fixed seat edge.** Sit in one `swivel`, one DC and one MC pivot seat. Moving the stick stands the player up, and none of these seats rolls or accepts `push`.
19. **Milestone 5, performance and reduced detail.** Night, HF, with three racers, four office chairs and one empty rolling chair. Over 60 s on Ralph, this item adds at most 0.25 ms of processor time per frame at the median and 0.60 ms at the 99th percentile. At most 48 chair bodies are registered and 24 are awake. All sleep within 0.55 s of coming to rest. Compare L1 with L0 at 180 px and L2 with L1 at 60 px in still and moving pairs. A blind observer picks out the reduced chair in at most 12 of 20 pairs.

The processor budget and body limits are chosen and not timed. A builder must first measure this view without the item, and the cost of one empty `beforeStep` reader, because the solver copies every body for its readers in each step. Register a chair body only within 30 m of the player or while it is moving, keep it static until touched, and never reduce steps for a visible moving chair. If more than 24 would wake, put the farthest unoccupied chair outside the view to sleep first. Never remove an occupied chair from simulation.

## Out of scope

- New furniture ranges, desks and home layouts belong to the furniture items.
- The player's grab controls belong to `push-wheeled-things`. Wheelchairs use their own item.
- Extinguisher spray and thrust belong to `fire-extinguisher-use`, which calls `push`.
- General injury, falls and get-up belong to the physics and ragdoll items.
- Bans, police and lasting discipline belong to `trespass-and-bans` and the constable item.
- Championships, betting, boosts and outdoor downhill courses are not included.
- Fixed lecture seats, bar stools and armchairs without casters do not roll.
