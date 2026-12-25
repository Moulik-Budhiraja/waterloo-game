# Pulling drivers and passengers out of vehicles

## Summary

One press of E beside an occupied car walks the player to the door, opens it, drags the person out and puts the player in the seat. This replaces the three separate presses the game asks for today. Some people tumble out and run, some fight for the car, some hold on to the wheel, and some have locked the door, so the player breaks the window with an elbow and reaches in. A car waiting at a red light is the easy case, because its driver hesitates or is boxed in. A rolling car can leave before the player gets a grip. Passengers get out by themselves, or are pulled out when they are in the way.

## References

The mechanic is named in [the direction page](../direction.md), which points to GTA V for "pulling drivers out of cars". Pages marked "search extract" were read only as the text a search returned. No video was played or timed for this spec.

| Source | Date and how it was read | What it shows | Used for |
|---|---|---|---|
| [GTA V occupied entry clip](https://tenor.com/view/grand-theft-auto-pull-out-of-car-steal-car-get-in-car-gta5-gif-14674605) | 31 July 2019. Frames counted by the author of [vehicle-framework](vehicle-framework.md), not by me | At 20 frames per second the door is wide at frame 16, the driver's torso is in the doorway at 31 and the driver is down outside at 41 | Wide to torso 0.75 s, torso to down 0.50 s |
| [Carjacking, GTA Fandom](https://gta.fandom.com/wiki/Carjacking) | Undated, search extract | One key press near a vehicle runs the whole theft. Some victims turn hostile. A locked window is smashed. Witnesses take out phones | One press, different victims |
| [Pedestrians, GTA Fandom](https://gta.fandom.com/wiki/Pedestrians) | Undated, search extract | At most three people are hostile at once | The limit of three fighters, which fight-or-flight-response owns |
| [Not breaking window to steal car, GameFAQs](https://gamefaqs.gamespot.com/ps3/634490-grand-theft-auto-v/answers/418674-not-breaking-window-to-steal-car) | Undated, search extract | "If a car is locked you break the window with your elbow and open the door from the inside" | The order rattle, elbow, reach in, open |
| [The passengers do stay in the car, GTAForums](https://gtaforums.com/topic/701876-the-passengers-do-stay-in-the-car/) | Undated, search extract | Passengers stay seated while the thief drives and run once it stops. Entering from the passenger side pulls that passenger out first | Passenger rules |
| [Honda automatic door locking](https://www.hondainfocenter.com/Shared-Technologies/Comfort-and-Convenience/Auto-Door-Locking-and-Unlocking-All/) | Undated, search extract | Many cars can lock all doors at about 15 km/h | Why a share of moving cars is already locked |
| [WRPS, youth arrested after Kitchener carjacking](https://wrps.ca/news/police-arrest-youth-kitchener-carjacking) | 2 March 2025, search extract | A Kitchener carjacking led to an arrest | The crime exists here |

No source gave the share of local drivers who lock their doors or carry passengers. Those values are chosen below.

Project files read: `src/cabins.ts`, `src/driver-contact.ts`, `src/encounters.ts`, `src/connections.ts`, `src/city-state.ts`, `src/traffic.ts`, `src/main.ts` and `src/things/junction-control-and-signal-timing/layout.ts`, at commit f70c840. Dependency specs read: [vehicle-enter-and-exit](vehicle-enter-and-exit.md), [vehicle-framework](vehicle-framework.md), [fight-or-flight-response](fight-or-flight-response.md) and [traffic-driver-ai](traffic-driver-ai.md). `grapple-and-holds` has no spec yet, so its wishlist entry was used.

## Player experience

The player stands on Erb Street West beside the first car waiting at the King Street light. The prompt by the door says "Pull driver out", where today the first of three prompts is "Open driver door". The player taps E once. The character steps to the door, swings it open and hauls the driver out by the collar. The driver lands on the road and scrambles away. The character drops into the seat and can drive 2.7 s after reaching the door. Pressing a direction at any point before the hands reach the driver, or after the driver is on the ground, stops the sequence and gives back control.

The next driver has locked the door. The handle rattles, the character drives an elbow through the glass, reaches in, and the lock clicks. The hole stays in the car. That takes 0.90 s longer, and on a clear road a nervous driver uses it to pull away with the window gone.

Another driver wraps both arms round the wheel. The character heaves two or three times before the grip breaks, with the horn sounding. The player can wait, let go by moving, or click to hit the driver and end it sooner.

A bold driver gets up and, if the car is still stopped, pulls the player out in the same way. Driving off prevents it.

A car rolling at walking pace can be caught too, but most timid drivers accelerate away.

## Behaviour and numbers

All times in this section count from arrival at the door unless stated. "Down" means the pulled person's hips are on the ground. Positions beside a car use its own axes: u is metres to the right of the centre line, and v is metres behind the middle, so the driver's door has negative u.

### The offer

The offer uses the range and passages of `vehicle-enter-and-exit`: the feet within 2.41 m of the sill centre and within 0.54 m of its height. It appears for any vehicle with a person inside whose speed is 3.0 m/s or less. That limit is chosen, between the 1.93 m/s walk and the 5.8 m/s run. At exactly 3.0 m/s the offer shows. Once started, the attempt survives up to 3.5 m/s, a chosen margin.

The provider is `vehicle`, slot `interact`, priority 180, and 240 while the action runs, as today. The label is "Pull driver out" or "Pull passenger out". The label never says whether the door is locked or how the person will react.

| Input | Meaning |
|---|---|
| Tap E, released before 0.25 s | Clear the way to the wheel and take the driver's seat |
| Hold E for 0.25 s | Pull the person from the rear seat on this side and take that seat |

Both match the seat rule of `vehicle-enter-and-exit`. There is no press for "pull only". Moving after the person is out has that result. The touch button follows the same rules.

**Which door.** The nearest usable front passage is used. From the left it is the driver's door. From the right it is the front passenger's door: a passenger there is pulled first, and the driver is then dragged across the empty seat and out of the same door. If the near side has no room, the far door is offered when it is within range. If neither has room there is no offer.

**Room outside.** The shipped landing at u −1.87, v 1.02 is tried first, with the shipped clear radius of 0.32 m. It is √(0.543² + 0.574²) = 0.79 m from the player's stance. The shipped second place, v −0.68, is not used: it is only 0.18 m from the fully open leaf. A new second place at v 1.40 is chosen instead. Beside a sedan the landing itself needs 1.87 + 0.32 − 0.907 = 1.28 m, but at v 1.02 the player must also brace clear of the person's path, which raises it to 1.38 m (see "Both bodies"). At v 1.40 the need is 1.28 m. If neither is clear, a new narrow place is tried at 0.45 m outside the body and v 1.60. It needs 0.45 + 0.32 = 0.77 m, and the person comes out upright. There the player hauls while stepping back along the car to v 2.40, because two people cannot pass. The person then stands between the player and the seat, so the sequence ends at `down` and a new press enters once the way is clear. On the right side u changes sign.

A full 1.14 rad opening needs a gap of 1.09 m. From 0.74 to 1.09 m the leaf opens to asin((gap − 0.06) ÷ 1.129), by the entry spec, and below 0.74 m the door is unusable.

### The approach

The player walks to the stance of `vehicle-enter-and-exit`, 0.42 m outside the sill at v 0.446. It is chosen there and is not shipped. The walk uses 1.93 m/s, or 5.8 m/s with Shift. Beside a moving car the character uses the car's speed plus 1.0 m/s when that is faster, up to 5.8 m/s, so one press can catch it. The plus 1.0 m/s is chosen. The approach fails after 6.0 s, as in the entry spec.

### The sequence for an unlocked, stationary car

| Time (s) | Event | What is final | Who can see it |
|---:|---|---|---|
| 0 | `begin`. The player is at the stance | Nothing | Everyone sees the person at the door |
| 0.30 | `grip`. The hand is on the handle and the lock is read | Locked or not | The occupants know |
| 0.30–0.60 | The door swings to 1.14 rad | Door state | Door sound |
| 0.85 | `grab`. Both hands are on the person. The way they resist is read | The player can no longer cancel by moving, except during a cling | Witnesses |
| 1.35 | `commit`. The torso is in the doorway | The seat is empty, the person is on foot, and the assault is recorded | Everyone |
| 1.85 | `down`. The grip opens | The reaction is chosen | Everyone |
| 1.95 | `enterOpen` begins | Nothing | |
| 2.05 | `cross` | Entry can no longer be cancelled | |
| 2.70 | `seated`. The player can drive | The theft is recorded | Witnesses |
| 3.15 | The door is shut | Door state | Door sound |
| 3.30 | `finish`. The pose is settled | | |

The 0.30 s reach, the 0.30 s door swing and the entry (cross 0.10 s after `enterOpen`, seated after 0.75 s, latch 0.45 s and finish 0.60 s after that) belong to `vehicle-enter-and-exit`. The counted clip gives 0.75 s from door wide to torso, split here into 0.25 s to take hold and 0.50 s to haul, and 0.50 s from torso to down. The split and the 0.10 s pause at 1.85 s are chosen.

Today's sequence needs three presses and at least 1.86 + 0.84 + 1.05 = 3.75 s plus the player's own reactions.

**Input.**

- A movement key that was already down when E was pressed is ignored until it is released, as in the entry spec.
- Before 0.85 s, new movement, Space, a click or Escape cancels. The player has control on the same update, the hand lets go, and the door swings shut in 0.30 s if it was open.
- From 0.85 to 1.85 s the haul finishes. That is 1.0 s without control.
- Movement pressed during the haul is remembered. If it is still held at 1.85 s, the player steps away and no entry begins. The car is left empty with its door open.
- Movement between 1.85 and 2.05 s cancels the entry in the same way.
- More E presses do nothing until `finish`. They are not stored.

**Both bodies.** The straight line from the doorway to the landing passes through the stance, so the player cannot stand still. As in the shipped `approach` curve, the player braces outward during the haul and is back at the stance by `down`. Shipped bracing reaches u −2.29, v 0.375, and needs 1.62 m. Here it is shortened to the room there is, but not below u −2.04, where the bodies (radii 0.32 and 0.245 m) just clear each other. That needs 2.04 + 0.245 − 0.907 = 1.38 m. The heading turns 1.2 rad from the car towards its rear, chosen, during the elbow and the haul. The left hand takes the collar and the right hand the near upper arm. The person's pelvis follows a curve from the seat (u −0.374) through the doorway to the landing place. The feet leave the sill at 1.45 s. Hands must stay within 0.03 m of their grip points, chosen as the thickness of a jacket fold. The person takes 0 DP, as today.

**Solids.** Two paths are tested at the offer, at 0.60 s and at 0.85 s. The player's bracing path uses the shipped `clearPull` (29 samples, radius 0.245 m, height within 0.24 m), with its fixed outward reach made a parameter. `clearPull` never tests the pulled person, so the sweep from seat to landing is new and uses the same samples. A wall, pole, person or other car that enters it before 0.85 s cancels. After that the person stops at the obstacle, is placed at the last clear sample and stands. Glass counts as solid until it is broken. The open door blocks other people and cannot pass through anyone.

### Who is inside

Each resident ID gets a lasting set of answers. Today every spawned car creates a new role resident aged 18 to 65, with no build and a household of one, so no driver ever comes back, nobody is frail and a missing build counts as medium. The shares below apply only after `traffic-driver-ai` puts population residents in cars. Traits come from `traffic-driver-ai`: caution `c`, temper `t` and nerve `n`, each 0 to 1. Lasting draws of this item are `random(seed(JSON.stringify(['pull-driver-out', 1, personId, name])))()` with the name `lock` or `cling`. `seed` comes from `resident-model` and `random` from `src/geo.ts`. The 1 is the version of these rules.

The way out is decided at `grab`. The first matching row wins.

| Way out | Who | What it looks like |
|---|---|---|
| Never touched | Anyone under 16 | See "Children" |
| Steps out | Frail people, by the fight-or-flight-response rule: 75 or older, or 65 to 74 with a slight or narrow build | They raise a hand, turn and climb out while the player holds one arm. Same times, but they end standing |
| Clings | Draw `cling` below 0.25 | Both arms round the wheel, or round the seat back for a passenger |
| Is dragged | Everyone else | The table above |

One in four is chosen.

I ran these rules in a script over the 1,760 residents aged 16 or older whom a `fleet` row in `public/assets/population.json` permits to drive. It gave 211 who step out (12%), 395 who cling (22%) and 1,154 who are dragged (66%). The script took `n` as `seed(id + 'nerve') ÷ 2³²`, without the courage shift from `personality-traits`, so the game's own counts will differ slightly.

### Clinging

The person holds for `H = clamp(1.2 + 0.04 × build − 0.02 × max(0, age − 49), 0.6, 1.6)` seconds after `grab`. Build uses the points of fight-or-flight-response: slight −12, narrow −6, medium 0, full 4, broad 8.

Examples of H by build and age: broad 30, 1.52 s; medium 30, 1.20 s; slight 30, 0.72 s; medium 74, 0.70 s; narrow 60, 0.74 s; slight 64, 0.42 s, held at 0.60 s.

In the script the range was 0.60 to 1.52 s with a mean of 1.09 s, so the upper limit of 1.6 is only a guard. The reference has no such wait. The wishlist asks for it.

- The player heaves every 0.40 s, starting at `grab`. On each heave the person's shoulders move 0.12 m towards the door and return 0.08 m. Both are chosen so that progress shows.
- At `grab + H` the hands slip and the haul runs on: commit 0.50 s later and down 1.00 s later. Every later time in the table moves by H.
- Moving during the cling lets go. The person stays in the car, the door stays open and the player has control at once.
- A click during the cling gives one short punch, 20 DP and an assault, and the hands slip 0.35 s after contact if H has not already ended. Contact is 0.133 s after the click, the first moment of the shipped window. The shipped `punch` cannot do this: it is refused while an `enter` action runs, and it never hits a seated person. So this item adds its own `primary` offer under the action token and calls `damage-model` for the driver directly. The punch is optional and is not named in a prompt.
- If the player is hit during the cling, the grip breaks as if the player had moved.
- A driver's chest sounds the horn on each heave.

### Locks

A door can be locked for two reasons.

1. **Habit.** The person keeps the doors locked if the draw `lock` is below `0.05 + 0.4c`. This runs from 5% for the least cautious to 45% for the most. In the script 464 of 1,760 drivers do so (26%). The range is chosen.
2. **Alarm.** A driver with `c` of 0.5 or more who sees the player coming to the door locks it `1.2 − 0.6c` s after first seeing them. That is 0.90 s at 0.5 and 0.60 s at 1. A texting driver takes twice as long. The clock starts when E is accepted or when the driver first sees the player during the approach, whichever is later. Sight is a `perception` probe. Seated drivers are already observers there, with 55° of view to each side, 45° up and down, a range set by light, and their own car's glass and pillars in the way. So a player coming from behind is not seen. Passengers are not observers until this item adds them. In the script 563 drivers who do not lock by habit can do this.

If the lock closes at or before `grip`, the door is locked. The driver's hand visibly goes to the door switch for the last 0.25 s, and all the lock buttons drop with one click. A driver who has seen this player pull someone out or hit someone in the last 60 s locks at any caution. All doors of a car lock together.

### The elbow

The elbow follows by itself, with no second press, as in the reference. The prompt does not change.

| Time (s) | Event |
|---:|---|
| 0.30 | `refusal`. The handle moves 0.08 rad and stops |
| 0.48 | The hand leaves the handle. The shoulder turns and the elbow draws back 0.25 m |
| 0.85 | `elbow`. The elbow meets the pane 0.15 m above the belt line. 20 DP |
| 0.85–1.20 | The arm goes through the opening and finds the switch |
| 1.20 | `unlock`. The lock of this door opens and stays open |
| 1.20–1.50 | The door opens |
| 1.75 | `grab`. All later times are those of the first table plus 0.90 s |

So the person is down at 2.75 s, the player is seated and can drive at 3.60 s, and `finish` is at 4.20 s. The rattle times belong to `vehicle-enter-and-exit`. The 0.37 s swing and the 0.35 s reach are chosen.

- **Tempered glass** loses 20 × 5 = 100 CP under `damage-model`, so one blow clears a whole pane. All side windows are tempered today. `damage-model` has one part for each whole side, `left` and `right`, not one per window. Milestone 4 keeps those names for the front windows and adds `leftRear` and `rightRear`, with the hit split by v in `damage-model/world.ts`.
- **Laminated side glass** loses 20 × 2.5 = 50 CP, so it whitens at 0.85 s and gives way to a second blow at 1.30 s. Everything after that is 0.45 s later.
- **A pane that is already broken, or a window that is open,** needs no blow. The arm goes in at 0.48 s, the lock opens at 0.83 s and the grab is at 1.38 s.
- The elbow is a `fist` contact with `bare: false`, which already gives 20 DP and no recoil. A bare fist on glass costs its owner 5 HP. There is no `elbow` source, and an unknown one is rejected.
- Until the elbow lands, moving cancels and the glass stays whole. After it lands, moving cancels up to 1.75 s, but the pane stays broken and the lock stays as it was at that moment.
- The pane is gone for as long as `damage-model` keeps it broken. Nothing draws a missing pane today: all near cars of a body share one instanced glass mesh in `src/motors.ts`, so milestone 4 must add a per-car, per-window cut there and on the opening door. Own-car glass in `perception/cabins.ts` must also open. The frame stays. Granules are thrown inward and fall on the seat and the sill. `breakage-and-debris` owns them.
- The broken window is recorded at 0.85 s as "Mischief", fine 20, chosen between the shipped 15 for pulling a driver and 25 for a blow.

### Getting away before the grab

A driver who still has a clear road may drive off. While an attempt is live this item makes that decision for the car, with the formula from `traffic-driver-ai`, and gives the command. The driver flees if the severity is above `0.35 + 0.6n`.

| Moment | Severity | Who flees |
|---|---:|---|
| A handle rattled or a door opened while stationary | 0.40 | `n` below 0.083 |
| Glass broken, or a companion pulled out | 0.65 | `n` below 0.50 |
| A hand on a moving car at speed v | 0.40 + 0.15v, at most 0.85 | v 1 m/s: `n` below 0.33. v 2 m/s: below 0.58. v 3 m/s: below 0.83 |

The 0.40 belongs to `traffic-driver-ai`. The other values are chosen. The car starts to move 0.7 s after the moment, which is that item's reaction time. The road counts as clear if 6 m ahead is free, chosen. Drivers do not reverse away, because nothing can reverse a traffic car yet.

**A red light adds 1.0 s.** A driver stopped by a red light needs 1.7 s, chosen as time to look both ways. The results are:

| Case | Driver would move at | Player grabs at | Result |
|---|---:|---:|---|
| Unlocked, stopped on a clear road, `n` 0.05 | 0.30 + 0.7 = 1.00 | 0.85 | Caught |
| Locked, clear road, `n` 0.05 | 0.30 + 0.7 = 1.00 | 1.75 | Escapes, glass broken |
| Locked, clear road, `n` 0.40 | 0.85 + 0.7 = 1.55 | 1.75 | Escapes, glass broken |
| Locked, clear road, `n` 0.60 | Never | 1.75 | Caught |
| Locked, first at a red light, `n` 0.05 | 0.30 + 1.7 = 2.00 | 1.75 | Caught |
| Locked, first at a red light, `n` 0.40 | 0.85 + 1.7 = 2.55 | 1.75 | Caught |
| Boxed in by cars | Cannot | 1.75 | Caught |

If the light turns green during the attempt, a pending departure is moved to 0.7 s after its cause, but never to an earlier time than the present update. A calm driver who is waiting on green drives on by the ordinary rule only if the hand has not reached the handle. After `grip` a driver who does not flee stays still, staring at the player.

A driver about to flee shows it: the eyes go to the road and the brake lamps go out 0.3 s before the car moves.

When the car starts moving under the player's hand, the hand lets go as soon as the car passes 0.30 m/s, or its starting speed plus 0.30 m/s if it was already rolling. The character takes one step back and has control in 0.26 s, chosen to equal the shipped stagger of a struck resident. The player is not dragged or hurt. An open door swings shut when the car passes 3 m/s.

### Moving cars

A car above 0.30 m/s counts as moving. The character needs 0.40 s of matched pace before the handle, and the door takes 0.60 s to open against the motion. Both are chosen.

| Event | Unlocked (s) | Locked (s) |
|---|---:|---:|
| Pace matched | 0.40 | 0.40 |
| `grip` | 0.70 | 0.70 |
| `elbow` | none | 1.25 |
| `unlock` | none | 1.60 |
| Door open | 1.30 | 2.20 |
| `grab` | 1.55 | 2.45 |
| A fleeing driver accelerates | 1.40 | 1.40 |

A fleeing driver therefore always leaves before the grab. At 2 m/s, `n` below 0.583 escapes, which was 1,035 of 1,760 in the script (59%). At a red light with an unlocked door nobody does.

A driver who does not flee lifts off and holds the speed. At `grab` the car brakes at 3.0 m/s². The person is released from the seat only once the car is at 0.30 m/s or less, so `commit` comes at `grab + max(0.50, (v − 0.30) ÷ 3.0)`. At 2 m/s that is 0.57 s and at 3 m/s it is 0.90 s. The later events keep their spacing. A handbrake holds the empty car, so it never rolls away.

### After they are out

At `down`, `fight-or-flight-response` chooses what the person does, with an unarmed blow of 0 DP. In the script, before friends or cornering are counted, 771 of 1,760 drivers have a nerve above 47 and would fight (44%).

- **Flee.** For a pulled driver that spec offers only fight or flee. Backing away, freezing and begging are for passengers. Lying on the ground is new: today `strike` stands the driver up at once. A person on the ground takes 0.80 s to stand (chosen), so a fleeing driver runs from 2.65 s at 3.55 m/s. Once safe they may call the police, by that spec's chances. No call exists today.
- **Fight.** The person is up at 2.65 s. If the player is still on foot, the shipped fight begins.
- **Taking the car back.** If the player is in the seat and the car is at 0.30 m/s or less, a fighter goes to the door, which takes 0.79 ÷ 2.55 = 0.31 s, and pulls the player out by the same sequence. It begins at `finish` at the earliest: begin 3.30, grip 3.60, door open 3.90, grab 4.15, player out 4.65 and player down 5.15 s. The player stands and has control again at 5.95 s. That is 1.80 s without control, and it takes 0 DP. This is new work: `drive.landing` places a leaving player elsewhere, so the commit must place the player, store the car, clear `drive.car` and `moving`, and end the transport activity together.
- Before 4.15 s, driving faster than 0.30 m/s breaks the attempt. The player can drive from `seated`, so has 4.15 − 2.70 = 1.45 s for that. After 4.15 s, reaching 3.0 m/s breaks it.
- The fighter then gets in through the open door and drives away under the `flee` command. Each person tries this once per encounter, chosen.
- **The car is left behind.** If the player walks away, the shipped return stays: a displaced driver who gets back to the car takes 1.46 s to get in and drives on.

### Passengers

At `commit` for the driver, every other person aboard aged 16 or older chooses with `fight-or-flight-response`. Fleeing passengers open their own door with `leave`, 0.40 s after the commit, and run. Those who freeze or beg stay seated, as does anyone whose door has no room. Fighters get out and fight, within the limit of three.

If the player drives off with someone still aboard, they stay seated while the car moves and shout. Once the car has been below 0.55 m/s for 1.0 s, they get out and run. 0.55 m/s is the shipped speed limit for getting out. A passenger never attacks a player who is driving, unlike in the reference.

**From the right side with a front passenger**, one press gives this sequence with doors unlocked: passenger grabbed at 0.85, out at 1.35 and down at 1.85 s. The character leans in and grabs the driver at 1.85 + 0.45 = 2.30 s. The driver is in the doorway 0.85 s later at 3.15 and down at 3.65 s. `enterOpen` begins at 3.75, and the longer crossing of 1.05 s seats the player at 3.75 + 0.10 + 1.05 = 4.90 s. The added 0.20 s to lean and 0.35 s to cross 0.75 m of seats are chosen. On a clear road a driver with `n` below 0.50 leaves at 1.35 + 0.7 = 2.05 s, before the grab. At a red light that is 3.05 s, too late.

With an empty front passenger seat, the driver is grabbed at 0.60 + 0.45 = 1.05, is in the doorway at 1.90 and down at 2.40 s, and the player is seated at 3.65 s.

**Rear seats.** Holding E pulls the person in the rear seat on that side with the first table. The player then sits there. The driver decides as for a companion pulled out. A driver who does not flee gets out only if `fight-or-flight-response` returns a fight.

**Who rides along.** No traffic car carries a passenger today. `traffic-driver-ai` and `traffic-population-mix` own real trips. Until they supply companions, this item places one adult from the driver's household in the front seat of a car when the draw named `companion` is below 0.20 and the household has another person of 16 or older who is not shown elsewhere. With today's one-person driver households this finds nobody, so until population residents drive only the test control adds passengers. The 20% is chosen because no local figure was found.

**Children.** Nobody under 16 is ever grabbed. If one is aboard, all under-16s get out by themselves through the door farthest from the player, starting at `grip` at the normal exit speed, and stand beside the car. Their guardian then follows the shield rule of fight-or-flight-response. Their feet are down 0.95 s after they start, or at 1.25 s, before the driver's commit at 1.35 s. If a child's door has no room, the offer is not made at all. The player can never drive away with a child aboard.

### Crimes and witnesses

| Moment | Record | Fine | Victim |
|---|---|---:|---|
| `elbow` breaks a pane | Mischief | 20 | The driver |
| `commit`, for each person | Assault | 15 | That person |
| A punch during a cling | Assault | 25 | That person |
| `seated` in a car that is not the player's | Car theft | 48 | None |

The three assault and theft amounts are today's. The fine is 0 unless somebody else saw the act and the player's face, as `CityState.incident` and `perception.prepare` work now. A cancelled attempt before `grab` records nothing unless glass broke. The person pulled out is never a witness to their own case in that function. A plain pull and theft, seen, costs 15 + 48 = $63. A locked car costs $83.

## States and edge cases

| Situation | Result |
|---|---|
| The car moves off during the approach | The character follows up to 3.5 m/s, then stops with control. No record |
| The car is hit by another car during the haul | The person is released where they are. The solver takes both bodies. The door stays open |
| The player is hit before `grab` | Cancel, and the hit owns the body |
| The player is hit from `grab` to `commit` | The hands open. The person stays seated |
| The player is hit from `commit` to `cross` | The person is out. No entry follows |
| The person dies or falls unconscious in the seat | They are hauled out with the same times and stay down. No reaction is chosen. An unconscious person cannot cling |
| The player's hands are full | No offer. `player-activity-state` refuses `enter` while a hand is used, as the entry spec keeps |
| Setup of this item fails | The whole game stops loading, because one failed setup stops every feature. So setup only registers, and bad data is caught by the tests |
| An update of this item throws | The attempt is cancelled, the person is left at the last committed place, and the token and reservation are released |
| `want` is unknown | `offer` and `start` throw an error. Nothing is ignored silently |
| The player is arrested, or the map or travel is used | Before `grab` it cancels. After it, the person is placed at the landing first and the seat is freed |
| The game is paused | All clocks stop, including the lock and flight clocks |
| Two people try the same door | The first reservation wins. The second gets no offer |
| The player tries the car of a person they know | The same rules apply. Trust falls through `CityState.incident` |
| The driver is already getting out | The pull is not offered. The person is on foot |
| The person has just been pulled out and has got back in | They may be pulled again. The lock counts them as having seen an attack for 60 s |
| The driver is in an argument on foot with the engine running | The seat is empty, so it is an ordinary entry, as `driver-personalities-and-road-rage` expects |
| Heavy vehicle whose sill is above 0.54 m | The offer needs a passage with a reachable stance. Without one it is not made |
| Bus, ION train, ambulance or fire truck | `pull: false`. The operator sits behind a barrier or a crew owns the response. E keeps its present meaning |
| Police car | `pull: true` with every door locked. The officer's response belongs to `police-response`. Until it exists, police cars use `pull: false` |
| Motorcycle, scooter, open tractor | `doorless: true`. There is no grip, door or lock. The grab is at 0.30 s and all later gaps are the same. A moving one above 0.30 m/s is not offered |
| Convertible with the roof down | The lock is opened by reaching over, with no elbow, as for an open window |
| Snow, rain or night | Same times. Less light shortens the driver's sight, through `perception` |
| Steep street | The landing must be within the shipped 0.42 m of the car's height and the bracing path within 0.24 m of the player's feet, or the next place is tried |
| Frame rate of 24, 30 or 60 per second | Each event happens on the first update at or after its time, and each happens once |

**Late results.** Each attempt has a token made of actor, vehicle, seat and a rising number. A reply from the police, crowd, damage or traffic owner that carries an old token is ignored. If an owner does not confirm a commit on the same update, the whole commit is undone and the person stays seated.

**Save and reload.** An attempt is never saved. A reload makes new traffic, so the same car and driver do not come back. After `commit` only the incident records and the resident's own row are kept. A taken or abandoned car has a `driver/` key, which `physics-and-ragdoll/cars.ts` treats as temporary, so the car, its broken pane and its lock are gone after a reload, today and in this item. They last while the page stays open. Keeping them needs a saved vehicle identity, which `vehicle-framework` owns.

**Restart.** The same car can be tried again at once. Lasting answers do not change. An unlocked door stays unlocked until the person inside locks it again, which takes 2.0 s after the door shuts (chosen).

## Interfaces

### What this item provides

Code goes in `src/things/pull-driver-out/`.

- `rules.ts` has pure functions: `wayOut(person)`, `holdTime(person)`, `locks(person, sight)`, `escape(driver, cause, road)` and `timeline(options)`, which returns every event time.
- The service has `offer(actor, vehicle, want)`, `start(actor, vehicle, {passage, want})`, `cancel(token, reason)`, `read(vehicle)` and `subscribe`. `want` is `drive`, `rear` or `break-in`. Events go into a queue that is sent after the commit, so a slow or failing listener cannot delay or undo it.
- `start` accepts any actor, so a fighter, a police officer or a resident thief uses the same code as the player.
- Events, in order: `begin, grip, refusal, elbow, unlock, open, grab, cling, slip, commit, down, enter, finish`. Endings are `cancelled, escaped, broken`. Each carries the token, both people, the seat and the time.
- `registerCompanions(fn)` lets a trip owner say who is aboard. The first registered owner replaces the household fallback.
- Vehicle rows may set `pull`, `doorless` and `sideGlass`. The defaults are true, false and tempered.

Exact event orders:

- Dragged, then the player drives: `begin, grip, open, grab, commit, down, enter, finish`.
- Locked: the same with `refusal, elbow, unlock` after `grip`. Clings: the same with `cling, slip` after `grab`.
- Escapes after glass: `begin, grip, refusal, elbow, unlock, open, escaped`, where `unlock` and `open` appear only if their time came first.
- Moved away before the grab: `begin, grip, open, cancelled`. After the haul: `begin, grip, open, grab, commit, down, cancelled`.

### What this item needs

| Item | Hook used | Until it exists |
|---|---|---|
| `vehicle-enter-and-exit` | `openDoor`, `enterOpen`, `leave`, the `refusal` event, stances and gap rules | Not built. Milestone 2 supplies its own walk to the stance, because shipped `canOpen` refuses a player beyond v 0.76, and may use the shipped 1.05 s entry. The rest waits |
| `vehicle-framework` | Occupant, lock, pane, hand and landing data, `reserve` and `commit` | Not built. A local table for the four car bodies, with the lock held on the `Driver` record |
| `grapple-and-holds` | `hold(actor, person, 'collar')`, `contest` and `release` | Not specified. This item's own hand targets, `holdTime` and haul curve |
| `fight-or-flight-response` | `decide`, `claim`, `subscribe` and `threaten(id, {kind: 'blunt'})` | Not built. `Encounters.strike` with `extraction` true does no damage and picks fight or run from `resolve` and `stamina` |
| `traffic-driver-ai` | `get`, `request` with `hold`, `setSpeed`, `flee` and `release`, and traits | Not built. Draw `c` and `n` from the seed. Cars above 0.85 m/s are not offered and nobody flees |
| `damage-model` | `contact(pane, 'player', 'fist', {bare: false})` | Built, with `left` and `right` side parts. Rear parts are new. Register them only for cars in an attempt or already damaged: adding two to all 6,663 parked cars is 13,326 more parts, a cost not measured. A laminated side needs its own body profile, because a saved part with other terms is an error |
| `perception` | `probe` for the driver's sight, `prepare` for witnesses | Built. Drivers are observers, passengers are not |
| `breakage-and-debris` | Loose granules | A burst of 40 points for 1.0 s, chosen, leaving no debris |
| `player-activity-state`, `interaction-arbitration`, `localized-text-system`, `subtitles-and-captions` | Action token, offer, labels, the shipped captions `[Glass breaks]` and `[Horn]` | Built. "Pull passenger out" is a new label |
| `driver-personalities-and-road-rage` | Texting state and the seniors' style | Nobody texts |

While an attempt is live, `traffic-driver-ai` must not also apply its own severity for a pulled door. This item takes the car with a `request` at priority 90 that expires after 2 s, renews it each second while the attempt lives, and returns it with `release`. Both numbers are chosen: above ordinary commands, and short enough that a lost attempt frees the car. The two owners must agree on it when they are built.

### What is replaced

| Today | New owner |
|---|---|
| `Cabins.eligibleDoors` and `canOpen` | `offer`. The 0.85 m/s limit becomes 3.0 m/s |
| `Cabins.start`, first press, latch 0.72 s, open 1.08 s | `start`, then `openDoor` |
| Second press at 1.86 s, phase `remove`, commit at 0.84 s | The same press, `grab` and `commit` |
| Third press, phase `enter`, commit at 1.05 s | `enterOpen` |
| `retreat` after 5 s without a press | Gone. Nothing waits for a press |
| `clearPull`, landing at v 1.02 | Kept. The v −0.68 place goes, and the person's own sweep is added |
| `encounters.strike(800000 + d.id, …, true)` | `decide` with the real resident ID. The old ID stays only while the driver has no resident |
| Incident "Assault" 15, theft 48 | Kept, at `commit` and `seated` |
| `returnDriver`, `resume` and `drive.store` | Kept. `traffic-driver-ai` asks for a new route when a driver returns |

Callers to change: `src/main.ts` (the `vehicle` provider at line 510, `cabins.step`, `retreat`, `showDoor`, `cabins.update` and `cabins.cancel`), `src/driver-contact.ts`, `src/encounters.ts`, `src/motors.ts`, and under `src/things/` `damage-model/world.ts` and `catalogue.ts`, `character-animation/owners.ts`, `perception/cabins.ts` and `thing.ts`, `night-light-rendering/thing.ts`, `physics-and-ragdoll/cars.ts`, `car-lab.ts` and `lab.ts`, and `localized-text-system/messages.ts`.

Tests to change: `driver-return`, `free-roam`, `phillip-exit` and `resident-model`, and the play scripts `play`, `driver-contact-play`, `driver-opening-play`, `driver-interrupt-play` and `driver-return-play`. They press E two or three times and read `phase` and 1.86 s, so they must send one press and wait for events. Also check the tools that name cabins: `audio-mix-and-priorities/routes`, `junction-control-and-signal-timing/cases` and `frames`, `navigation/check`, `city` and `interiors`, `perception/check` and `coverage.test`, and `physics-and-ragdoll/cars`.

### Hooks for later items

`vehicle-theft-and-security` is the only wishlist item that depends on this one. It gets `elbow` and `unlock` for parked cars through `start` on an empty seat with `want: 'break-in'`, the `finish` event with the car, the taker and the owner, and the lock state. `police-response` can listen to `commit` and use `start` for a felony stop. A later speech item can listen to every event.

### Test control

Milestone 1 delivers `walk.pullLab` on the `?qa` page and registers a capture fixture named `pull-driver-out`. It has `reset(site)`, `car({x, z, yaw, body, v, light, boxed, glass, lock})`, `person(seat, {age, build, c, n, t, cling, lock, act, child})`, `witness({x, z, yaw})`, `at(time, change)`, `trace()`, `audit()` and `cost()`. Every forced value replaces a draw for that test only. `reset` removes other cars and people from the site. A fixture gets its parameters once, before the case, so a later change such as a green light must be booked with `at` in `prepare`. A LOT car is on no lane, the nearest being 71 m away, so `car` gives it a private straight test lane 50 m long. Without one, traffic would steer it towards its old lane.

## Coverage

Every occupied vehicle in every loaded district follows these rules, because the data comes from the vehicle row. That covers the four traffic bodies (sedan, utility, hatch and sport, spawned with weights 3, 3, 2 and 1 of 9), cars kept as `driver/` cars, and later trucks, taxis and vans. The 6,663 parked cars have nobody inside, so they keep ordinary entry.

King Street has signal poles in the data but no traffic lane yet. The nearest real case is the pair of eastbound lanes of Erb Street West, 36 and 37, which stop at the King Street light. The red light checks are there, and must be repeated on King Street when it gets lanes.

The last milestone walks every signalled approach in `layout.ts` and lists, for each lane, whether the left and right doors have a landing, with the reason where neither works.

## Art direction

- The movement is quick, rough and a little clumsy, not cruel. No blood is shown.
- The person must be readable before and during the pull. A clinging driver hugs the wheel with the head turned away. A frail person raises an open hand.
- Keep the normal follow camera with the entry spec's blend. There is no cut, slow motion, zoom or screen shake.
- The broken window is a clean opening with a thin uneven rim of granules up to 0.03 m wide, chosen. Granules are pale green on the road and catch the light at night.
- Sounds: handle rattle, a dull elbow, one bright burst of glass, lock click, door, scrape of shoes, cloth, and a new original horn on each heave. The game has a `[Horn]` caption but no horn sound today.
- Spoken lines are short and new, such as "Hey! What are you doing?" Nothing is copied from another game.
- There is no meter, countdown or success message.

## Milestones

```json
[
  {"title": "Rules, timeline and test control", "goal": "Pure rules for way out, hold time, locks, escape and event times, the population audit and walk.pullLab. Nothing the player sees changes."},
  {"title": "One press pulls the driver out and takes the seat", "goal": "A tap of E at a stationary unlocked car runs open, grab, haul, down and entry with the cancel rules, and replaces the three presses."},
  {"title": "What pulled people do next", "goal": "Fleeing, fighting, stepping out when frail, taking the car back and returning to an abandoned car all follow the person."},
  {"title": "Locked doors and the elbow", "goal": "Habit and alarm locks, the rattle, the elbow through tempered and laminated glass, the unlock and the lasting broken window."},
  {"title": "Drivers who cling to the wheel", "goal": "Clinging drivers hold for a time set by build and age, with heaves, horn, letting go by moving and an optional punch."},
  {"title": "Rolling cars, red lights and escapes", "goal": "Cars up to 3 m/s can be caught, frightened drivers drive away when the road is clear, and red lights and queues hold them."},
  {"title": "Passengers, right doors and rear seats", "goal": "Companions ride along, react and get out, right side pulls clear the front seats, holding E takes a rear seat and children are never touched."},
  {"title": "Every vehicle, street and device", "goal": "All vehicle rows, narrow landings, touch, frame rates, saving, map audit and performance are complete across the loaded map."}
]
```

## Acceptance checks

None of these checks has been run. The expected numbers were worked out from the rules above and the project data. The capture harness exists today. The `pull-driver-out` fixture, `walk.pullLab` and everything they force do not, and arrive with milestone 1. Each check passes only once its own milestone is built.

**Common setup.** Capture harness, device desktop, viewport [960, 540], `when` `2026-10-06T13:00:00-04:00`, sky Clear, seed 713, wait for game, fonts, terrain and pose. A tap is E down at 0 s and up at 0.05 s. Event times have a tolerance of one update, 0.017 s, plus 0.05 s for arrival. Positions are metres east and south. Each run is its own case, on its own page load. The harness always runs 60 updates per second and cannot reload or travel inside a case, so checks 11, 25 and 26 use a play script.

**Witness.** Nobody stands at LOT, so every fine there would be 0. A face counts only within 60° of where the player looks. Checks that name a fine add two, both facing the stance: at (−2.5, −953.6), who sees the elbow and the haul, and at (8.5, −953.6), who sees the player take the seat. If a probe still says no, the builder moves them. Without them, expect the same records with fine 0.

- **LOT.** The open asphalt that `traffic-driver-ai` uses, with a sedan at (3.2, −952), yaw −1.5708, facing east. The driver's side is north. The stance is at (3.2 − 0.446, −952 − 1.327) = (2.754, −953.327). The player starts at (1.254, −953.327), 1.50 m behind it, camera yaw −1.83, pitch 0.18. Starting and stopping cover 0.48 m in 0.50 s and the other 1.02 m takes 0.53 s, so arrival is 1.03 s after E.
- **KING.** Lane 37 of Erb Street West at the King Street light. The stop bar is at s 1814.25. A sedan with its nose 0.80 m short of it has its centre at (1567.214, 542.473), yaw −1.4350. The stance is (1566.592, 541.219) and the player starts at (1565.106, 541.422), camera yaw −1.83, pitch 0.18. Lane 36 is 3.35 m to the left, which leaves 3.35 − 2 × 0.907 = 1.54 m between two sedans. Arrival is also at 1.03 s.
- **Wide view.** A fixed camera 8 m east, 9 m above and 8 m north of the stance, angles [2.356, 0.633], 56° field of view, so the car does not hide the driver's side.
- Unless stated, the person is 30, medium build, `c` 0.4, `n` 0.6, not clinging and not locked. "Arrival +" means after arrival.

1. **Milestone 1, player view.** At LOT capture 1 s with the feature on and off, with no key pressed. The two captures and the draw and triangle counts must be equal, since nothing visible changes.
2. **Milestone 1, wide view.** Repeat check 1 from the wide camera, then call `audit()` with nerve taken from the seed alone. Expect 1,760 drivers: 211 step out, 395 cling and 1,154 are dragged, with 464 habit locks. 211 + 395 + 1,154 = 1,760.
3. **Milestone 1, edges.** In a Node test expect hold times of 1.52, 1.20, 0.72, 0.70, 0.74 and 0.60 s for the six examples, in order. Severity 0.65 with `n` exactly 0.50 gives a limit of 0.65 and no flight. `n` 0.499 gives flight. The locked timeline has its grab at 1.75 s and finish at 4.20 s.
4. **Milestone 2, player view, LOT.** Add the witnesses. This needs the entry of `vehicle-enter-and-exit`. With the shipped entry as fallback only the times up to `down` apply. Tap E. Expect `grip` at 1.33, `open` complete at 1.63, `grab` at 1.88, `commit` at 2.38, `down` at 2.88, `seated` at 3.73 and `finish` at 4.33 s after the press. There is one press, one "Assault" of 15 and one "Car theft" of 48. Both hands stay within 0.03 m of their grips from 1.88 to 2.88 s.
5. **Milestone 2, wide view, LOT.** Same run. The driver's body never passes through the door, the car or the player. At `down` the driver is within 0.10 m of local (−1.87, 1.02), which is world (3.2 − 1.02, −952 − 1.87) = (2.18, −953.87). Only one driver exists in every frame.
6. **Milestone 2, edge, cancels, LOT.** Use fresh runs. Press W at arrival + 0.80 s: `cancelled`, the driver stays, no record, and the player moves on that update. Press W at + 1.00 s and hold it: the haul finishes, no entry follows, and the player moves at + 1.85 s. Hold W from before E to the end: it is ignored and the player is seated. Tap E five more times during the haul: nothing changes.
7. **Milestone 3, player view, LOT.** Force the act `flee`. The driver stands at arrival + 2.65 s and is more than 3 m away by + 3.60 s (0.95 × 3.55 = 3.37 m, plus the 0.79 m start). Force a frail 80-year-old: they are never on the ground and `down` still comes at + 1.85 s.
8. **Milestone 3, wide view, LOT.** Force the act `fight` and touch no key after the tap. The driver begins at the door at arrival + 3.30 s, grabs at + 4.15, and the player is out at + 4.65, down at + 5.15 and has control at + 5.95 s with no DP lost. `drive.car` is empty from + 4.65 s. The driver then gets in and drives off along the test lane.
9. **Milestone 3, edge, LOT.** As check 8, but hold W from + 3.30 s. The car is above 0.30 m/s before + 4.15 s and the attempt ends with the player still driving. In another run step away after `down` with the act `flee`: the driver later returns, gets in within 1.46 s of reaching the door and drives on.
10. **Milestone 4, player view, LOT.** Add the witnesses. Lock the car and use `n` 0.60. Expect `refusal` at + 0.30, `elbow` at + 0.85, `unlock` at + 1.20, `grab` at + 1.75 and `finish` at + 4.20 s, or 5.23 s after the press. The front left pane goes from 100 to 0 CP and the other panes stay at 100. The player loses no HP. One "Mischief" of 20 is recorded, for a witnessed total of 20 + 15 + 48 = $83.
11. **Milestone 4, wide view, LOT.** Same run. Granules fall at + 0.85 s on the driver's side only. Then, in a play script on one page load, take the car, get out, travel to another district and return. The front left pane is still missing, the other panes and the frame are still there, and a second sedan nearby has all its glass.
12. **Milestone 4, edges, LOT.** Laminated glass: two blows at + 0.85 and + 1.30 s, 100 − 50 − 50 = 0 CP, grab at + 2.20 s. Pane already broken: no blow, grab at + 1.38 s. Press W at + 0.60 s: the glass is whole. Press W at + 1.00 s: the glass is gone, the door is locked and shut.
13. **Milestone 4, edge, alarm lock, LOT.** Use `c` 0.8 and an unlocked car. Start at (5.0, −953.6), ahead of the driver and in view, which is √(2.246² + 0.273²) = 2.26 m from the stance. The lock drops 1.2 − 0.48 = 0.72 s after E, before the grip at about 1.42 + 0.30 = 1.72 s, so the elbow follows. By hand, that start is 34° off the driver's forward line, inside the 55°, and the line of sight passes through the side glass. From the usual start behind the driver, unseen, the door stays unlocked. With `c` 0.4 it stays unlocked from both.
14. **Milestone 5, player view, LOT.** Force a cling with medium build. Expect heaves at + 0.85, 1.25, 1.65 and 2.05 s, `slip` at 0.85 + 1.20 = 2.05 s, `commit` at + 2.55, `down` at + 3.05 and `finish` at + 4.50 s. The slip replaces the heave that falls on the same update. The horn sounds on each heave.
15. **Milestone 5, wide view, LOT.** Force a broad 30-year-old. `slip` is at 0.85 + 1.52 = 2.37 s. The arms stay on the wheel until then and the shoulders move out by 0.12 m and back by 0.08 m on each heave.
16. **Milestone 5, edges, LOT.** Press W at + 1.20 s: the driver stays, the door is open and the player moves on that update. Click at + 1.00 s: contact at + 1.133, 20 DP, one "Assault" of 25 and `slip` at + 1.483 s, not 2.05. Click at + 2.00 s: H ends first, `slip` is at 2.05 s and no blow lands.
17. **Milestone 6, player view, KING.** Red light, a sedan first in line, nothing ahead, locked, `n` 0.40. The driver would leave at 0.85 + 1.7 = 2.55 s, so the grab at + 1.75 s succeeds. Repeat at LOT with no light: `escaped` at 0.85 + 0.7 = + 1.55 s with the pane broken, and the player has control 0.26 s later.
18. **Milestone 6, wide view, KING.** Put four cars in lane 37 and one sedan beside the first in lane 36. Pull the first driver out unlocked. The driver lands between the lanes without touching the other car, since 1.38 m is needed and 1.54 m is there. The player's bracing step does not touch it either. In a second case book the green light with `at` for 2.03 s after E, which is + 1.00 s, with a locked car and `n` 0.40. The driver leaves at + 1.55 s.
19. **Milestone 6, edges, LOT.** Roll the car at 2.0 m/s with Shift not held. `n` 0.50: severity 0.70 is above 0.65, so it escapes 1.40 s after pace begins. `n` 0.60: the limit is 0.71, so the grab comes at 1.55 s and commit at 1.55 + 0.567 = 2.12 s with the car at 0.30 m/s or less. At 3.0 m/s the offer shows and at 3.05 m/s it does not.
20. **Milestone 7, player view, LOT.** Start on the right side at (1.254, −950.673), camera yaw −1.31, with a front passenger, unlocked, both with the act `flee`, driver `n` 0.60. One tap gives passenger `commit` at + 1.35, driver `grab` at + 2.30, driver `commit` at + 3.15, driver `down` at + 3.65 and `seated` at + 4.90 s. Two assaults and one theft are recorded.
21. **Milestone 7, wide view, KING.** Force a passenger with the act `freeze` and pull the driver from the left. The passenger stays in the seat while the player drives 100 m. Stop. The passenger gets out after 1.0 s below 0.55 m/s and runs. Use a wide camera at the place where the car stops as well.
22. **Milestone 7, edges, LOT.** Hold E for 0.30 s with someone in the rear left seat: that person is pulled and the player sits there. Put a child of 8 in the rear seat: the child's feet are on the ground at + 1.25 s and nobody touches the child. Block the child's door with a wall: there is no offer.
23. **Milestone 8, player view, KING.** Repeat check 4's inputs with each of the four car bodies and expect the same event times. Repeat on a phone device with the touch button and expect the same events.
24. **Milestone 8, wide view, KING.** Put a wall 1.00 m from the sedan's left side. The first two landings need 1.38 and 1.28 m and fail. The narrow one needs 0.77 m. The door opens to asin(0.94 ÷ 1.129) = 0.98 rad, the driver comes out upright at v 1.60, the player ends at v 2.40 and no entry follows. With the wall at 0.70 m the right door is used if it is in range, otherwise there is no offer.
25. **Milestone 8, edges.** In a Node test step the service at 24, 30 and 60 updates per second: the event order is the same and each event happens once. In a play script reload at + 1.00 s: no incident is stored. Reload after `commit`: one assault is stored, the pulled resident exists once, traffic is new and there is no `driver/` car. Run the map audit and list every signalled lane with its usable doors. Run every test and tool named under Interfaces.
26. **Milestone 8, performance.** No frame time has been measured, so first record the base at KING: 60 s of live play with normal traffic before this feature. Then repeat with it and no pull. The median and the 95th percentile frame time may each rise by at most 0.2 ms, chosen. During a locked pull with 40 granules the feature may use at most 0.6 ms per frame, also chosen. After 50 pulls and a `reset`, the counts of geometries, textures and listeners equal those at the start.
27. **Milestone 8, reduced detail.** Granules are not drawn beyond 20 m from the camera. At 20 m a 6 mm granule covers about 0.006 × 540 ÷ (2 × 20 × tan 28°) = 0.15 pixel. Capture a broken window at 20.5 m with granules on and off. No colour channel of any pixel may differ by more than 4 of 255. The missing pane itself is drawn at every distance at which panes are drawn.

## Out of scope

- Holding people away from vehicles: `grapple-and-holds`.
- Empty seats and the entry camera: `vehicle-enter-and-exit`.
- Alarms, hot-wiring and breaking into parked cars: `vehicle-theft-and-security`. Keys: `vehicle-keys-and-access`.
- Calls, fleeing and fighting on foot: `fight-or-flight-response`. The police answer: `police-response`.
- Drivers who get out to argue: `driver-personalities-and-road-rage`.
- Pointing a weapon at a driver, and taking a bus or a train.
- Jumping out of a moving vehicle: `bail-from-moving-vehicle`.
- Loose glass and its clean-up: `breakage-and-debris`.
