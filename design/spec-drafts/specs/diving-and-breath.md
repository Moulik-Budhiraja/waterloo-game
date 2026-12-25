# Diving underwater, holding breath and drowning

## Summary

The player can go under wherever water is at least 1.45 m deep, and swim freely in three dimensions with the same keys and mouse as everywhere else. A breath lasts 15 s at first and grows to 40 s with practice, as lung capacity does in GTA V. When it runs out the player keeps full control but loses 10 health points each second until the mouth reaches air or health reaches zero. While under, the player can take things off the bed, let things go so that they sink, and swim beneath docks. A player who drowns is pulled out by a lifeguard or a passer-by when one can get there in time, and otherwise wakes on the nearest bank within seven seconds. Nobody is ever stranded or left slower than before.

## References

I read the pages below on 24 December 2026, or a search engine's summary of them where stated. This computer cannot play video, so **no footage was timed**. Every timing without a source is marked chosen and is listed for confirmation after the acceptance checks.

**The benchmark, GTA V**

- [Steam discussion, posts of 19 to 30 April 2015](https://steamcommunity.com/app/271590/discussions/0/611703999976974162/). One player reports drowning after about 25 s. Another writes that every minute under water raises Lung Capacity by 1 percent. With 15 s of breath and ten losses of 10 HP, this spec also gives 25 s for a beginner.
- [Skills in GTA Online](https://gta.fandom.com/wiki/Skills_in_GTA_Online), search summary only, because the page refused to load. It gives about 15 s at 0 percent, about 40 s at 100 percent and 5 s more for each 20 percent. Health falls after the air is gone.
- [Swimming controls, 25 January 2024](https://www.mejoress.com/gta-5-swimming-controls-pc-playstation-xbox/). On a PC, Space dives and Left Shift swims forward. This spec takes the dive press and not the forward key, for the reason given under Controls.
- [Grand Theft Wiki, Swimming, last changed 9 February 2015](https://www.grandtheftwiki.com/Swimming). GTA V shows an oxygen bar only in this situation.

**Real people in water**

- [Donoghue and Minnigerode, July 1977](https://store.astm.org/jfs10628j.html), search summary. All 98 men tested would float with full lungs. With a normal breath let out, 7 percent would float in fresh water. A living diver therefore drifts up, and a drowned one sinks.
- [WIRH on the 10:20 standard, 31 December 2021, updated 12 May 2023](https://www.thewirh.com/blog/10-20). A guard should spot a swimmer in trouble within 10 s and reach them within 20 s. In a 2001 study of 90 pools, 91 percent of guards had not seen the test manikin within 10 s. Good guards here meet the standard, but not instantly.
- [Lifesaving Society pool lifeguard guide](https://www.lifesavingsociety.com/media/126798/98nlsawardguide_pool-1.pdf), search summary, because the file could not be read. A guard recovers a manikin 25 m away and carries it 25 m within 90 s. Carrying is much slower than swimming out.
- [Instinctive drowning response, revision of 25 January 2025](https://en.wikipedia.org/wiki/Instinctive_drowning_response). Drowning people are upright and quiet and do not wave or call. The distress look follows this.
- A search summary of breaststroke studies gave 1.58 to 1.65 m/s under water, with peaks of 3.29. No primary paper was opened, so these only guide the chosen speeds.

**This project**

- [surface-swimming](surface-swimming.md), [water-bodies-system](water-bodies-system.md) and [damage-model](damage-model.md) are dependency specs. Only the damage model has code. `sprint-and-stamina` has only its wishlist entry.
- Code read: [physics.ts](../../src/physics.ts), [camera.ts](../../src/camera.ts), [life.ts](../../src/life.ts), [input.ts](../../src/input.ts), [connections.ts](../../src/connections.ts), [the damage service](../../src/things/damage-model/model.ts), [loose props](../../src/things/held-props-and-grips/loose.ts) and [falls](../../src/things/physics-and-ragdoll/falls.ts).

## Player experience

**A good version.** You are treading water in Columbia Lake. You press Space, fold at the waist and slide under. The world turns green and close. You look down, hold W and swim down. Something pale lies on the bed. You press E, and your hand closes on it without your body stopping. A small breath reading in the corner turns to a warning. You look up, hold Space, and break the surface with a loud gasp. After a few weeks of this you can stay longer.

**When it goes wrong.** You come up against the underside of a dock. The air runs out. Your health drops in steps you can count, but your arms still answer, and two strokes to the side would save you. If you do not make it, the picture dims, and you come round on the deck, coughing, with a lifeguard beside you. In an empty lake at night you wake alone on the bank. Either way you are running moments later.

**A bad version.** The player sticks at the surface and flickers between two states. A dive starts a fixed animation that ignores the mouse. The camera shows only brown. Running out of air takes the controls away, or kills without warning. A drowned player waits on a black screen, or wakes in the lake and drowns again. A dropped key vanishes.

## Behaviour and numbers

Underwater movement runs in `Walker.tick`, in the same equal steps that `surface-swimming` keeps: `ceil(72 × frame time)` steps per frame. Distances are in metres, and "depth" is the full depth of water at a point. The **body centre** is the middle of the chest, and its height is `c`. "Centre depth" means the surface height minus `c`.

### Where the player can go under

| Rule | Value | Reason |
|---|---:|---|
| Water depth to go under | ≥ 1.45 m | chosen; leaves 0.65 m of vertical room between the two limits below |
| Water depth that ends a dive | < 1.10 m | chosen; 0.35 m less than entry, so a sloping bed causes no flicker |
| Highest centre while under | 0.45 m below the surface | chosen; keeps the back covered |
| Lowest centre while under | 0.35 m above the bed | equals the collision radius |
| Speed of flow | any | the flow is added to the movement, as at the surface |

`waterAt` supplies the body, surface, bed and flow. A body with status `pending`, `solid` or `covered` cannot be entered. At exactly 1.45 m the vertical range is 1.45 − 0.45 − 0.35 = 0.65 m. At 1.10 m it is 0.30 m, and the player is then handed back to `surface-swimming`, whose own rule lets them stand below 1.25 m.

### Controls

| Input | At the surface | Under water |
|---|---|---|
| W, S | swim as before | forward along the camera's look, including up and down; back |
| A, D | swim as before | sideways, level |
| Space | treading: go under; swimming: the existing jump-dive | rise, straight up |
| C | go under from any stroke | sink, straight down |
| Shift | crawl | swim faster |
| E | nothing today, because `interact` is denied while swimming; the climb rule of `surface-swimming` is unchanged | take the thing that is in reach |
| T | nothing today, because `drop` and `throw` are denied; milestone 4 lets go of the held thing | let go of the held thing |

GTA V holds Shift to move and steers with the movement keys. This game keeps mouse look and WASD because `direction.md` fixes them for all movement. Space has no use while treading in `surface-swimming`, so no present action is lost.

C is not used today. This item adds a held `sink` value to `Input`, and a sink button for touch, which has only a jump button now. When `control-and-comfort-options` delivers its `crouch` action, that action supplies the value, and C remains its default. A controller uses its crouch and jump commands, and touch shows the active vertical commands, as those specs already say.

**The press that starts a dive cannot also start a rise.** Space counts as "rise" only after it has been released once. If Space is still held at the lowest point of a jump-dive, 0.765 s after its press, and the depth is at least 1.45 m, the player stays under. Releasing earlier gives the ordinary jump-dive. Near a pool edge the climb rule of `surface-swimming` is tested first, so Space there still climbs out. C still dives there.

### Dive, steer and surface timeline

All times are chosen.

| Moment | What happens |
|---|---|
| 0 s, press | The press is accepted in the same step. Present horizontal speed is kept. The hips fold. |
| 0 to 0.70 s | The centre follows a smoothstep from its float height to 1.20 m deep, or to the lowest allowed height if that is nearer. Steering changes horizontal movement from the first step. |
| 0.25 s | The mouth goes under and breath starts to fall. |
| 0.70 s | Free movement begins. Held keys act at once, with no new press. |
| Cancel | A new press of Space after 0.25 s reverses the dive from the present height, with no jump in position. |
| Surfacing | When the centre reaches 0.45 m deep while moving up, the body turns upright and floats over 0.30 s. The mouth is in air 0.15 s into this. |
| After surfacing | Swimming accepts movement from the first step. A dive press in the last 0.20 s is kept and used at the end. |

A press made in water that is too shallow, or in a dive that has already begun, is forgotten. It plays no failed animation. The depth is read again on each step of the dive.

### Movement

- **Speeds, chosen.** Normal 2.2 m/s and fast 3.4 m/s. They sit below surface breaststroke (2.75) and crawl (4.65), so the surface stays the quick way to travel. In one beginner's breath they cover about 33 m and 51 m.
- **Direction.** Add the look direction × forward, the level right vector × sideways and straight up × (rise − sink). Limit the sum to length 1 and multiply by the speed. Three keys together are therefore no faster than one.
- **Response.** Velocity approaches the request by 1 − e^(−4·dt) with input and 1 − e^(−2.5·dt) without. Release from 2.2 m/s coasts 0.88 m, and from 3.4 m/s 1.36 m.
- **Load and clothes.** Multiply speed by the load and clothing factors of `surface-swimming`, but never below 1.0 m/s. The lowest combined factor, 0.6 × 0.85 = 0.51, gives 1.12 m/s. A two-handed carry multiplies this again by 0.6, to 0.67 m/s, and there the 1.0 m/s floor applies.
- **Stamina.** Shift asks the stamina owner in the same way as crawl. At zero the player swims at 2.2 m/s and never stops. Until `sprint-and-stamina` exists, fast swimming has no limit apart from breath. Breath falls at one rate at every speed (chosen, so that the reading is simple to trust).
- **Idle.** After 0.50 s without movement input, a living player rises at 0.25 m/s. Letting go of everything is therefore slowly safe. This does not happen while a two-handed object is held, when the body sinks at 0.30 m/s. A drowned body sinks at 0.35 m/s and stays on the bed.
- **Collision.** `Physics.blocked` tests an upright cylinder, so call it with y = `c` − 0.35, radius 0.35 and height 0.70, in moves of at most 0.10 m. It does not test the bed or anything overhead: the bed comes from `waterAt`, and undersides from `Physics.roof` and the registered decks. A blocked move keeps its part along the surface it met, so the player slides along walls, piles and the bed. The body's pitch is limited so that head and feet stay 0.10 m clear of the bed.
- **Heading.** The body turns to the direction of movement at 6 per second times the remaining angle, as at the surface.

The feet value `p.y`, which many callers read, equals `c` − 0.35 while under and blends over the 0.30 s surfacing. It is never below the bed.

### Breath

`breath` counts seconds of air. It falls by the elapsed simulation time while the mouth is under, and never below 0. The mouth is under from 0.25 s after the start of a dive until 0.15 s into surfacing. This is one timed state, not a sampled bone, so frame rate and pose cannot change it. An ordinary jump-dive is under for only a moment and does not use breath.

**Practice.** `practice` is the total number of seconds spent with the mouth under and breath above 0, from 0 to 6,000. It is saved.

- Level = floor(practice / 60), from 0 to 100.
- Capacity = 15 + 5 × floor(level / 20) seconds.

| Practice | Level | Capacity |
|---:|---:|---:|
| 0 to 1,199 s | 0 to 19 | 15 s |
| 1,200 s | 20 | 20 s |
| 2,400 s | 40 | 25 s |
| 3,600 s | 60 | 30 s |
| 4,800 s | 80 | 35 s |
| 6,000 s | 100 | 40 s |

A new capacity applies to the next refill and does not add air during a dive. The game shows one ordinary notice at the surface: "You can hold your breath for 20 seconds." The skill never decreases.

**Refill.** In air, breath rises by capacity / 3 each second, so a full refill takes 3.0 s at any level (chosen, so that practice never means more waiting). The player may dive again at any time with what they have.

**Gasp.** On reaching air with less than half the capacity, the player gasps once. The strength is 1 − breath / capacity. It lasts 0.9 s, moves only the head, chest and shoulders, and never affects movement. Above half, there is one quiet breath.

**Reading.** While breath is below capacity, publish one row through `hud-core-readouts`, with the name "Breath", whole seconds rounded up, and the fraction left. At 5.0 s or less it becomes a warning. Clear it 1.0 s after breath is full. This is a reading for the situation and not a permanent needs meter.

### Running out of air

| Time after breath reaches 0 | What happens |
|---|---|
| 0 s | Call `expose('player', 'breath', source, 10)`. A burst of bubbles leaves the mouth. The `distress` event fires. |
| 1.0 s | First loss of 10 HP, and one more each full second |
| before 0 HP | Movement, looking and items work at full speed |
| mouth reaches air | Call the same function with dose 0. The unused part of a second is dropped. Gasp at full strength. |
| 10.0 s from 100 HP | 0 HP: the player is unconscious |

The damage model makes every loss. This item never subtracts health itself. A player who starts with less than 100 HP has less time: at 35 HP, zero comes with the fourth loss. In each frame `city.advanceDamage` runs before movement. A loss that is due in a frame therefore lands even if the mouth reaches air later in that same frame. Air reached one frame earlier prevents it. Recovery to 50 HP then follows the damage model's present rule: 1 HP each 0.5 s, the first 5.5 s after the last loss.

**A breath loss does not knock things away.** Today every loss calls `city.impact`, which throws whatever is held, and the loss at 0 HP does the same or calls `city.drop`. Milestone 3 skips both calls in `damage-model/thing.ts` when the cause is `breath`. The phone still closes. A blow under water keeps today's rule.

`expose` throws while a damage listener is running, so a listener only marks the dose for removal, and the next step sends dose 0.

### Drowning

This path starts when the player reaches 0 HP while the mouth is under, from any cause. A person knocked out at the surface still belongs to the ragdoll owner. Time T is the moment of 0 HP.

1. In the `bodyStateChanged` listener, call `acceptWake` with a unique episode name. This holds the damage model's own four-second wake. Movement input stops because the player is unconscious. Mouse look still works.
2. If a rescuer is already on the way and will arrive by T + 8.0 s, show the rescue live. Otherwise use the short path.
3. **Short path, all times chosen.** The body sinks until T + 4.0 s. The picture fades out by 4.5, is black until 5.0 and is clear at 5.5 s. The player lies on their side on the bank and coughs. At 6.7 s they begin to rise.
4. **Live path.** The rescuer grips the body, lifts it at 1.5 m/s, tows it at 1.5 m/s to the nearest way out and lays it down in 2.0 s. The player coughs for 1.2 s and begins to rise. If this has not finished by T + 20.0 s, use the same fade and finish on the bank.
5. When the rise begins, set breath to full and call `finishWake(episode, true)`. The damage model wakes the player at 25 HP. Movement input during the rise takes over after 0.35 s. No slowness follows.

Holding Space or E for 0.50 s at any time after T + 1.0 s skips to the fade. `Input` ignores Space, and activity state denies E, while the player is unconscious, so this module reads those two keys itself during this path. Its reader is removed when the path ends.

**The place to wake** is the nearest dry point from `shore`, 0.8 m inland, or a registered pool deck. The controller's `canStand` must accept it, and it must be reachable from the street or room without swimming. Try the 16 nearest shore points, then the last dry place where the player stood, then the game's start place. The search has no unlimited step.

Nothing is taken, billed or lost. `knockout-and-wake-up` may add consequences later. When it is bound and has accepted the wake first, `acceptWake` returns false, and that owner runs steps 2 to 5.

### Rescue

**Who.** At a guarded pool in public hours, each guard on duty can respond. Elsewhere a passer-by must be an awake adult resident on foot, not on duty, within 40 m of the player and with a clear view of the water above them. Children never enter the water.

`perception.probe` answers the view question, for a sample point 0.3 m above the surface, because the ground check hides points below it. The 40 m is only its outer limit. Its motion range is 4 + 36q metres, where q is light × weather × transmission, and the point must lie within 55° sideways and 45° up or down of the head's direction. In full daylight that reaches 40 m; at night without lamps it is about 4 m, so help at a dark lake is rare. Indoor light comes from the loaded room and reads 0 when none is loaded.

| Value | Lifeguard | Passer-by |
|---|---:|---:|
| Time from `distress` to noticing, seeded | 3 to 10 s | 5 to 15 s |
| Chance of going in | 1 | 0.5; 0.9 when the `relationships` stage is friend, close friend or partner |
| Run to the water | 5.0 m/s | 5.0 m/s |
| Enter the water | 0.8 s | 0.8 s |
| Swim out | 3.0 m/s | 2.2 m/s |
| Swim down | 1.5 m/s | 1.5 m/s |

The guard's upper limit is the 10 s of the 10:20 standard. All other values are chosen. The lower guard limit keeps the danger real. The passer-by limits come after the guard's because nobody is paid to watch a lake.

The random seed is the game seed, the resident ID and the number of the distress episode. Each person decides once per episode. The earliest predicted arrival wins, with the lower resident ID on a tie. One person enters the water. One more may wait at the way out. Prediction uses the path to the edge, the entry, the distance swum and the depth.

On land a passer-by is moved through `crowd.guidance`, and only if no other owner already holds that resident there. In the water `drive` of `surface-swimming` moves them. Remove the guidance entry at the end, so that they walk on.

**A conscious player keeps control.** A rescuer who arrives before 0 HP swims alongside. They take hold only if the player gives no movement input for 1.0 s, and then swim up at 1.5 m/s. Any movement input breaks the hold within 0.20 s. If the player reaches air first, the rescuer asks if they are all right and goes back to what they were doing. The question is one localized line shown by `city.notify`, not a conversation.

At 0 HP the grip starts as soon as the hand is within 0.75 m of the chest. Both bodies are then moved by the rescue: the rescuer leads and the player's chest follows, 0.45 m from the rescuer's. Neither collides with the other. Both still collide with walls, piles and the bed. Rescuers do not run out of air and cannot drown in this item.

On the short path, a resident who was already coming appears kneeling beside the player if they could have reached the bank by then at 5.0 m/s. Otherwise the player wakes alone. No person is created for the scene.

### Things under water

**Taking.** A loose thing can be taken when its centre is within 1.20 m of the body centre and in the front half of the body, with nothing solid between. The usual interaction prompt appears. Movement continues throughout.

| Time after E, chosen | What happens |
|---|---|
| 0 to 0.25 s | The nearer arm reaches. The other keeps swimming. |
| 0.25 s | Contact. If the thing is within 0.75 m of the shoulder and its revision is unchanged, the inventory commits the move once. |
| 0.25 to 0.55 s | The hand brings it to a pocket, bag or carrying grip |
| Miss | The arm returns by 0.55 s. The thing does not move. |
| Buffered E | A press in the last 0.20 s is kept |
| Cancel | 0 HP, surfacing or a menu before contact cancels with no change. Release of E does nothing. |

A small thing goes to a pocket or bag, or to a free right hand. With neither, the existing "hands full" notice appears, and the thing stays. A two-handed thing of up to 10 kg is held against the chest. The legs do the swimming and speed is multiplied by 0.6. Above 10 kg the prompt does not appear. The 10 kg limit is chosen.

At the surface a two-handed thing stays at the chest and `limitSpeed` applies the same 0.6. `swimming` stays true through a dive, so `swimStarted` does not fire again and its rule that leaves two-handed things ashore does not take it. Climbing out first puts it on the deck or bank beside the edge. If that place is blocked, the player climbs with nothing in the hands and the thing sinks where it was.

**Letting go.** T lets go of the held thing at the hand, with the body's velocity. It is given to the physics body defined by `water-bodies-system`. More than 1,000 kg/m³ sinks and rests on the bed. Less floats up. At the surface, T while swimming does the same, so a player can drop a thing and dive for it. Dry-land throwing does not change.

**Staying.** A thing on the bed keeps its inventory ID, place and rotation, and is saved like one on the ground. It never expires because it is under water. If flow moves it, the resting place is saved when it sleeps. A satchel, phone and food follow the same rule. Getting wet does not break them.

### Docks, decks and ice

`shorelines-and-docks` and `footbridges` register decks. The player swims beneath any deck whose water is deep enough, between its piles. Under a deck, a boat hull or ice, the highest centre is 0.45 m below the surface.

Air is available only where at least 0.45 m lies open between the water and the underside, which is the treading rule of `surface-swimming`. With less, Space presses the player gently against the underside. They can slide sideways, breath falls, and no surface state starts. At the outer edge, held Space completes the surfacing without a new press.

Ice counts as solid when `waterAt` reports it closed. An open hole is ordinary surface. `falling-through-ice` decides where holes are.

### Camera

- The lens goes under 0.15 s after the mouth, and comes back when the mouth reaches air. It crosses the surface in 0.20 s and never rests within 0.10 m of it (chosen, so that waves cannot make it flicker).
- Under water the arm is 3.2 m in pools and lakes, and 2.0 m in ponds and rivers. The lens is a sphere of radius 0.15 m. It stays at least 0.20 m above the bed and 0.20 m below the surface. Walls, piles and decks shorten the arm, as on foot.
- Pitch runs from −1.2 to 1.2 rad. Today it is limited to about −0.38 to 1.22 in `Chase.rotate`, `Chase.tick` and `Controls.tick`, so all three limits change while under. On surfacing, pitch returns inside the old range over 0.30 s. The aim point is the chest. There is no roll, shake or change of lens angle.
- A press of W always moves toward the crosshair as drawn after collision.

`waterline-camera` replaces the lens rules when it exists.

## States and edge cases

The states are `surface`, `diving`, `under`, `surfacing`, `drowned`, `rescued` and `waking`. Only `diving`, `under` and `surfacing` accept movement. Two systems could claim one press, and the order is: a drowned or waking state, an open menu, an edge climb, this item, then the jump-dive.

- **Menu or map opened under water.** If the game pauses, breath pauses with the simulation. If it does not pause, as with the phone, breath keeps falling. The status strip is hidden while the phone is open, so the row is hidden too, and `breathLow` closes the phone so that the warning is seen. The phone also blocks movement, Space and C, so the player drifts up.
- **Focus lost.** Held keys are released, as today. The player then drifts up.
- **Very long frame.** Breath, practice and damage use elapsed simulation time. A single step cannot pass a floor or deck, because movement is split into 0.10 m parts.
- **Water level falls.** Below 1.10 m the dive ends. If the player is left above the surface they are lowered to standing over 0.30 s. Rising water changes only the upper limit.
- **Body disappears or changes ID.** Two touching bodies hand over without a new dive. If no body is found, release the player to the nearest standing point.
- **Spawned inside something solid.** Move to the nearest free centre within 1.0 m. If none exists, use the wake places, with no loss of health.
- **Hit under water.** Damage applies as usual. A blow that takes the last health starts the drowning path. A smaller blow does not empty the lungs.
- **Custody, seats and vehicles.** None starts while under. A sinking car still releases its occupants to the surface, under the water spec's rule, until `vehicles-in-water` calls `begin`.
- **Rescuer is hit, blocked or unloaded.** They let go at once. If the player is unconscious, the short path starts from that moment with its first 4.0 s skipped.
- **Nobody helps.** This is the ordinary short path and not an error.
- **Pool closes during a dive.** The player may finish and climb out. Closing never removes the water around them.
- **Item taken by someone else, or removed.** The changed revision makes the reach miss.
- **Inventory refuses.** The thing stays on the bed and one notice appears. A two-handed carry is checked again before the climb.
- **Save.** The feature declares `version: 1` and saves `{practice}`; the store adds the version. Practice is written on surfacing and with the game's ordinary checkpoints. Breath, depth and an unfinished rescue are not saved. The game starts on land with full breath.
- **Bad saved practice.** If `accepts` returns false, the store protects the record and drops every later write, so practice would never save again. `accepts` therefore takes any plain object, and `setup` corrects the value: missing, negative or not a number becomes 0, and more than 6,000 becomes 6,000.
- **Reload while drowned.** The damage model saves the open wake. Alone, it would leave the player unconscious for up to 4.0 s and then stand them up. Instead, `setup` binds this owner and, if the saved `wakeEpisode` is its own, calls `finishWake(episode, true)`. The player stands on land at 25 HP.
- **Stop and restart.** Features cannot be stopped singly: `walk.things.stop()` and `walk.things.restart()` act on all of them, and the host saves before it tears down. On stop, set the dose to 0. If drowned, place the player on the bank and call `finishWake`; the saved wake is then ended by the `setup` rule above. If under, call `resume` of `surface-swimming`. Remove the owner, listeners, row and test bodies. A late animation or path result from the old run is ignored by its episode number.
- **A required module is missing, or `setup` throws.** The host then starts no feature at all, and the game does not open. There is no fallback for one feature. This item therefore merges only after `water-bodies-system` and `surface-swimming` are in the game, and its `setup` must not throw on bad saved data.

## Interfaces

Code goes in `src/things/diving-and-breath/`, tools in `tools/things/diving-and-breath/` and assets in `public/assets/things/diving-and-breath/`.

### What it provides

`ctx.get('diving-and-breath')` returns:

- `read(actor)`: a frozen record with state, body ID, centre, centre depth, velocity, mouth under or not, breath, capacity, level, and ear height.
- `on(listener)`: ordered events with a number and simulation time. They are `wentUnder`, `cameUp` (with breath left), `breathLow`, `distress`, `drowned`, `rescueStarted`, `rescueEnded`, `woke`, `itemTaken`, `itemReleased` and `strokeUnder`.
- `begin(actor, {centre, velocity, breath, cause})`: starts under water after a high dive, a sinking car or broken ice. It returns false if the place is not deep enough.
- `limitBreath(owner, factor)`: a refill and capacity factor from 0.3 to 1, for cold water. The lowest wins. It returns a remover.
- `offerRescue(owner, handler)`: `job-lifeguard` and `onlookers-and-helpers` supply a rescuer in place of the simple selection.
- `tow(actor, target, path)`: moves a rescuer and a limp person along a path. It returns a handle with `stop()`. The player can be the rescuer.
- `poseDiver(person, sample)`: the same underwater strokes for any person.

Unknown actors return `undefined`. An unknown event or owner name throws.

### What it uses, and what happens without it

| Service | Use | Until it exists |
|---|---|---|
| `water-bodies-system` | `waterAt`, `shore`, floating bodies | required; this item waits for its milestones 3 and 4 |
| `surface-swimming` | `offerVertical`, `resume`, `limitSpeed`, `drive`, pool records | required; this item waits for its milestone 4 |
| `damage-model` | `bindOwner`, `expose`, `acceptWake`, `finishWake` | present now |
| `sprint-and-stamina` | permission to swim fast | fast swimming is always allowed |
| `hud-core-readouts`, `localized-text-system` | the breath row and notices, in English and French | present now |
| `perception`, `resident-model`, `relationships` | who can see, a guard's identity, and who is a friend | present now |
| `player-controller`, `player-activity-state`, `inventory-and-ownership`, `held-props-and-grips`, `physics-and-ragdoll` | standing test, permissions, items and falls | present now |
| `shorelines-and-docks`, `footbridges` | decks and piles | a lab dock proves the rule; mapped docks stay solid |
| `job-lifeguard`, `public-swimming-pools` | guards, chairs, hours | two guard posts, below |
| `waterline-camera`, `underwater-and-swimming-audio` | finished picture and sound | the simple look below; the present muffling |
| `knockout-and-wake-up` | later consequences | the short path |

`ctx.get` returns only services named in `requires`, and a name with no feature stops the game from starting. So `requires` lists the two required specs and every service marked "present now". The others are not listed. When they are built, they require this item and call its hooks.

**Guard posts.** Until those owners exist, register one post on the PAC deck at (−312.082, −301.948) and one on the WMRC deck at (731.762, 629.957). `resident-model` supplies only an identity, through `role`, and no body or work shift. This module therefore makes, poses and removes each guard's body, and keeps the public hours itself. In those hours one adult stands at each post and scans the water. Outside them the posts are empty. These guards are not in `crowd.selected`, so the player cannot talk to them. Both are removed when `job-lifeguard` registers a post in the same pool.

**`offerVertical`.** The surface spec names this hook but gives no arguments. This item fixes them: the handler receives `{kind: 'space' | 'sink' | 'lowPoint', held, depth, body}` and returns true to take the player. `lowPoint` is offered once, 0.765 s into a jump-dive. The edge climb is tested before any offer.

### Existing code

| Today | Change and new owner |
|---|---|
| `Walker.tick` forces `y` to the surface while `swimming`, and receives yaw but no pitch | leave `y` to this module while an `under` record is present, and pass the pitch in; `swimming` stays true |
| `src/camera.ts` keeps the lens at least 0.86 m above `silverLevel`, and treats a swimmer specially in several other places in `Chase.tick` | skip each of them while `read` reports under; the rule here owns the lens |
| `src/life.ts` poses a swimmer | call `poseDiver` while under |
| `main.ts` draws the Silver Lake wake for any swimmer | off while under |
| `Input` has no sink value | add `sink`, from C and the new touch button, cleared in `Input.clear` |
| `can()` in `player-activity-state` denies `interact`, `pickup`, `use`, `drop` and `throw` to every owner while swimming | add a rule that allows `interact`, `pickup` and `drop` for this owner only, while swimming or under; other requests stay denied |
| `damage-model/thing.ts` calls `city.impact` or `city.drop` on losses | skip both when the cause is `breath` |
| `loose.ts` handles only the phone, food orders and the pack, and refuses or hides them in wet places, at height differences of 0.65 m or more, and for a player who is not grounded | this module draws the things on the bed and performs the reach through the same inventory `preview` and `commit`; `diveLab.item` registers its own item definitions; dry reaching is unchanged |
| T in `connections.ts` drops a satchel or throws a held thing, and `encounters.drop` refuses wet places | while swimming, ask this module first; it handles the satchel too |
| `submerged()` in `audio-mix-and-priorities` compares `player.y + 1.6` with `silverLevel` | use this module's mouth state and ear height |
| `falls.ts` refuses a player fall while `swimming` | keep this; the drowned body is posed and not a ragdoll |
| `damage-model/thing.ts` calls `returned()` each frame when no fall is active | no change; `acceptWake`, and not `holdPhysical`, holds this wake, so that call cannot end it early |

Existing tests to keep passing are `model`, `parts` and `population` in `src/things/damage-model/`; `grips` and `orders` in `held-props-and-grips/`; `controller` in `player-controller/`; `falls` and `throws` in `physics-and-ragdoll/`; `store` in `save-state/`; and `silver-stroke`, `player-activity-state`, `hud-core-readouts` and `audio-mix-and-priorities` in `tests/`, all ending in `.test.mjs`. The `pac-swim` and `pac-interrupt` courses do not exist yet. Keep them passing once `surface-swimming` milestone 3 adds them.

### Hooks for dependent items

- `diving-board-jumps` calls `begin` with its entry velocity, and scores the entry itself. This item applies no entry damage.
- `underwater-and-swimming-audio` uses the events, breath fraction and ear height for bubbles, heartbeat and the filter. `player-voice-efforts` replaces the gasp sound on `cameUp`.
- `vehicles-in-water` calls `begin` for each occupant and replaces the present release rule.
- `falling-through-ice` calls `begin` below the hole and `limitBreath` for the cold. `body-temperature` uses the same limit.
- `fish` reads the centre and velocity to flee. `personal-records` uses `wentUnder` and `cameUp`.

### Test control

`walk.diveLab` exists only in the QA build on a local address. It offers `breath(seconds)`, `practice(seconds)`, `health(hp)`, `drown()`, `item({grams, mm, density, at})`, `dock({gap, width, length})`, `shelf()`, `ice(on)`, `rescuer({role, at, notice, goes})`, `refuseCommits(count)`, `enabled(on)`, `trace()` and `reset()`. `rescuer()` makes a body owned by this module and skips the sight test; `reset()` removes it. `drown()` applies the real damage event. `shelf()` is a tank with a half 2.0 m deep and a half 1.05 m deep. `trace()` returns every step with state, position, breath, health and events. Milestone 1 delivers `shelf`, `trace` and `reset`, and each later milestone adds the controls that its checks use.

## Coverage

The rules apply to the one player in every registered water body in Waterloo and Kitchener. There is no list of allowed dive places. Depth alone decides.

| Place | Depth | Going under |
|---|---:|---|
| Columbia Lake | up to 4.0 m | yes, where 1.45 m or more |
| Silver Lake | 1.8 m | yes |
| Laurel Lake | up to 1.5 m | only in the deepest part |
| PAC main pool | 1.6 m, inferred | yes, everywhere |
| WMRC deep section | 3.8 m, inferred | yes, everywhere |
| WMRC shallow section | 0.91 m | no |
| Clair Lake, Strauss pond | 1.2 and 1.0 m | no |
| Laurel Creek Reservoir, Victoria Park Lake | up to 3.0 m | yes, when their terrain is ready |
| Storm ponds | recorded depth, otherwise 1.0 m | only where the record gives 1.45 m or more |
| Grand River, creeks | from their own records | only pools of 1.45 m or more |
| Pools added later | from `register` | by the same rule |

Residents use the underwater movement only as rescuers. Off screen, no resident starts a rescue and no breath is counted. A resident already coming keeps their promise if the camera turns away, because the player is always the one in the water.

`tools/things/diving-and-breath/report.mjs` lists every body as open, too shallow or pending, with its largest depth, area of 1.45 m or more, nearest wake point and guard posts. An open body with no valid wake point is an error.

## Art direction

**Body under water.** The normal stroke is a long kick and glide: arms sweep from ahead to the thighs, legs snap together, and the body holds a straight line. One cycle takes 1.30 s. The fast stroke keeps the arms ahead and uses a two-legged kick through the hips every 0.55 s. Both cycle times are chosen. The body lies along its direction of travel. A stopped diver hangs upright with sculling hands. Joint rotation relative to rest, in radians, is below. All angles are chosen.

| Normal stroke, part of cycle | Shoulder | Elbow | Hip | Knee | Look |
|---|---:|---:|---:|---:|---|
| 0.00 | 2.90 | 0.10 | 0.05 | 0.05 | long glide |
| 0.30 | 1.60 | 1.10 | 0.10 | 0.10 | arms pull |
| 0.45 | 0.25 | 0.20 | 0.15 | 0.20 | hands at the thighs |
| 0.65 | 1.30 | 1.70 | 0.90 | 1.60 | arms and knees recover close to the body |
| 0.80 | 2.60 | 0.40 | 0.10 | 0.10 | kick closes |

**Out of air.** The head tilts back, one hand goes toward the throat between strokes, and movement stays readable. Following the reference on real drowning, there is no waving or shouting. An unconscious body is loose, with the arms drifting ahead of the chest.

**Bubbles.** Going under leaves 14 bubbles. A steady diver lets out 3 every 1.6 s. Running out lets out 24 at once. They have radii of 3 to 14 mm, rise at 0.35 m/s and end at the surface, a deck or 6 s. At most 96 exist, in one instanced draw. The numbers are chosen.

**Water seen from inside.** Until `waterline-camera` takes over, light falls by e^(−k × distance) toward a body colour.

| Water | k per metre | Linear colour | Light left at the player |
|---|---:|---|---:|
| Pool | 0.10 | 0.20, 0.52, 0.58 | 73 % at 3.2 m |
| Lake | 0.40 | 0.10, 0.17, 0.09 | 28 % at 3.2 m |
| Pond, river | 0.80 | 0.13, 0.13, 0.07 | 20 % at 2.0 m |

These values are chosen so that the player and a thing in reach are always visible. The water spec's lake value from above, 1.2 per metre, would leave 2 percent at 3.2 m. Multiply the colour by the present daylight. At night, keep at least 0.02 linear light on the player so that the body is not lost. The surface seen from below is a bright moving sheet, dark under a dock. Use the fog values of materials already drawn and add no full-screen pass.

**Rescue.** A lifeguard wears a red shirt and shorts with no real mark. They enter feet first, swim down, take the player under one arm and swim backwards with the face held up. On the deck they kneel and turn the player onto one side. Water runs from hair and clothes through the wet look of `surface-swimming`. The fade uses the interface's ordinary black.

Nothing is drawn at reduced detail with distance. A rescuer uses the same body, pose and update rate at every distance, so no parity image is required.

## Milestones

```json
[
  {"title":"Go under, swim freely and come up","goal":"Let the player dive in any registered water at least 1.45 m deep, steer in three dimensions, surface at will and keep a steady underwater camera, with strokes, the simple murk and the dive lab."},
  {"title":"A breath that runs down and grows with practice","goal":"Add 15 to 40 s of air, the breath row and warning, refilling, gasps, bubbles and saved practice."},
  {"title":"Running out of air, drowning and waking ashore","goal":"Connect empty lungs to the damage model without taking control, and always wake a drowned player on a valid bank or deck within seven seconds."},
  {"title":"Take things from the bed and let them sink","goal":"Add the moving underwater reach, pocket and two-handed carrying, release by density and things that stay saved on the bed."},
  {"title":"Swim beneath docks, decks and ice","goal":"Make overhead surfaces solid from below, allow air only in open gaps and let the player slide out to open water."},
  {"title":"Rescue by a lifeguard or passer-by","goal":"Let a guard or a willing resident notice distress, swim down, bring the player ashore and return to their day, with safe endings for every interruption."},
  {"title":"Every deep water body in both cities","goal":"Prove diving, breath, waking and items in all ready bodies, report pending ones, and pass restart, save and performance checks."}
]
```

## Acceptance checks

**Shared setup.** Use the setup of `surface-swimming`: Ralph, Chrome with Metal, capture harness, 1440 × 900, pixel ratio 1, seed 713, `when` 2026-10-06T13:00:00-04:00, sky Clear, ticks of 1/60 s, residents and traffic frozen except those named. Observer views have a 56 degree lens, and the player view uses the game's own. Yaw 0 is north, π/2 is west, and positive pitch looks down. Time 0 is the step that receives the first input. The player starts with 100 HP, full breath, 0 practice, swimwear and no load. "Treading" is a fixture that this module registers through `registerCapture`; `surface-swimming` supplies the state. The harness rejects the key code `KeyC` today, so milestone 1 adds it to `tools/things/capture-harness/schema.mjs` and `schema.test.mjs`. A case's own pitch must lie between −0.38 and 1.22; steeper views use its `look` input.

- **Columbia pose:** treading at (−1080.1, −510.8), yaw π/2, pitch 0. The surface is 2.57 and the depth 4.0 m.
- **WMRC pose:** treading at (723.714, 620.587), yaw 5.2453, pitch 0, which is 5 m from the middle of the deep section. The surface is −3.216 and the bed −7.016.
- **WMRC observer:** at (723.955, 611.159), y −4.716, yaw 3.6745, pitch 0. It is under water, 8 m to the side of the player's line. At that distance the view is about 13.6 m wide.

Expected values were calculated from the equations and plans. None of these checks has been run. None can be set up before `surface-swimming` milestone 4, and items need `water-bodies-system` milestone 4.

1. **Milestone 1, player view, Columbia Lake.** From the Columbia pose tap Space for 0.10 s and touch nothing else. The centre is 1.20 ± 0.05 m deep at 0.70 s. The idle rise starts at 1.20 s. It covers 1.20 − 0.45 = 0.75 m, which takes 0.75 / 0.25 + 1 / 2.5 = 3.4 s, so surfacing begins at 4.6 ± 0.2 s. The lens crosses the surface once each way and is never within 0.10 m of it for more than 0.10 s. The player's body is visible in every still under water.
2. **Milestone 1, wide view, free swimming.** From the WMRC pose and observer, tap Space at 0 s and hold W from 0.70 to 5.70 s. The distance is 2.2 × (5 − 0.25) = 10.45 ± 0.3 m. Release W and hold Space: surfacing begins 0.57 ± 0.08 s later, because 2.2 × (t − (1 − e^(−4t)) / 4) = 0.75 at t = 0.565. Repeat with pitch 0.5 and W held for 1.0 s: the centre falls by 2.2 × sin 0.5 × 0.755 = 0.80 ± 0.08 m. The body points along its path. Kick, glide and hanging still are recognisable in stills.
3. **Milestone 1, edge case, depth, held keys and frame rate.** In `waterLab` tanks 60 m long, Space while treading does nothing at 1.40 m. At 1.45 m the centre stops 1.10 ± 0.01 m deep. On `diveLab.shelf()`, swim under water from the deep half into the 1.05 m half: the player stands, with one change of state. In a 4 m tank, crawl, press Space at 3.00 s and hold it: the player stays under at 3.77 ± 0.02 s, and does not rise until Space is released and pressed again. Released at 3.50 s, the ordinary jump-dive ends at 4.00 s. In a Node test run check 2 at 30, 60 and 120 frames per second: final positions agree within 0.05 m. Holding W, D and Space together never exceeds 2.2 m/s.
4. **Milestone 2, player view, one breath.** From the Columbia pose tap Space, then hold C from 0.70 s. The mouth is under at 0.25 s. The row reads 15 and turns to a warning at 10.25 ± 0.03 s. Breath reaches 0 at 15.25 ± 0.03 s. At this milestone there is no health loss. At 16.0 s release C and hold Space. The centre rises from 3.65 to 0.45 m deep in 3.20 / 2.2 + 0.25 = 1.70 s, so the mouth is in air at 17.85 ± 0.1 s. One full gasp plays, breath is full 3.0 s later, and the row clears 1.0 s after that.
5. **Milestone 2, wide view, light and strong gasps.** Put the observer at (723.955, 611.159), y −1.716, yaw 3.6745, pitch 0.185, in the air. From the WMRC pose, dive and come up so that the mouth is under for 5.0 s, and in a second run for 14.0 s. The first gives one quiet breath, because 10 / 15 is above half. The second gives a gasp of strength 0.93 for 0.9 s. In both, hold W on surfacing: forward speed follows the ordinary swimming curve within 0.05 m/s, so the gasp costs no movement.
6. **Milestone 2, edge case, practice and saving.** From the Columbia pose, stay under for 9.0 s, take air for 1.0 s and go under again: breath is 6 + 5 = 11.0 ± 0.1 s. Set `practice(1199)` and stay under for 2.0 s: capacity becomes 20 on the refill, not before, and the notice appears once. Save, reload and read 1,201 ± 1 s. In a Node test, load −5, a text value and 9,000: they become 0, 0 and 6,000 with a capacity of 40 s, and a later write is still saved. Spend 3 s under with no air: practice does not rise. An ordinary jump-dive uses no breath.
7. **Milestone 3, player view, a near miss.** Repeat check 4, but release C and hold Space at 20.0 s. Losses come at 16.25, 17.25, 18.25, 19.25, 20.25 and 21.25 s, leaving 40 HP. The mouth is in air at 20.0 + 1.70 + 0.15 = 21.85 s, before the next loss is due. Speed is unchanged between 15.25 and 21.85 s. The first point of health returns at 26.75 s, which is 5.5 s after the last loss, and health reaches 50 at 31.25 ± 0.6 s. No wound is recorded. Repeat with a small object put in the hand before the water: it stays in the hand through all six losses.
8. **Milestone 3, wide view, drowning alone.** From the WMRC pose and observer, tap Space, and at 1.0 s call `drown()`. The body sinks 0.35 × (4.0 − 0.4) = 1.26 ± 0.1 m in 4.0 s. The fade is complete 4.5 s after `drown()`, and the picture is clear at 5.5 s. The player lies on the deck and begins to rise at 6.7 ± 0.05 s with 25 HP and full breath. Hold W: they run at the ordinary speed 0.35 s after that. In a second run hold E from 1.0 s after `drown()`: the fade begins at 1.5 s.
9. **Milestone 3, edge case, races and bad banks.** In a Node test, let the mouth reach air one frame before the tenth loss is due: no loss occurs, and 10 HP remain. Let it reach air in the frame of that loss: the loss lands, and the drowning path runs once. Start at 35 HP: zero comes at the fourth loss. Reload while drowned: the player is on land, standing, at 25 HP, with no four-second wait. Call `walk.things.restart()` at each second of the short path: the player is ashore and awake, and no dose remains. Bind a test `knockout-and-wake-up` that accepts first: this module does not move the player. Make 16 shore points unusable: the last dry place is used. The damage model's `returned()` call each frame does not end the wake early.
10. **Milestone 4, player view, a key from the bed.** From the WMRC pose, place `item({grams: 60, mm: 80, density: 7800})` on the bed 0.5 m ahead. Tap Space, then hold C until the centre is 0.35 m above the bed. Aim at the key and press E. Contact is at 0.25 ± 0.02 s and the key is in a pocket at 0.55 s. Hold W through the reach: speed does not dip. The key exists exactly once in the inventory.
11. **Milestone 4, wide view, heavy thing and release.** From the WMRC pose and observer, put an 8 kg object, 300 mm long, of 2,000 kg/m³ on the bed 0.5 m ahead. Take it and hold Space. The centre rises from 3.45 to 0.45 m deep at 2.2 × 0.6 × 0.896 = 1.18 m/s, where 0.896 is the 8 kg load factor, in 3.00 / 1.18 + 0.25 = 2.8 ± 0.15 s. Swim to the edge and climb out: the object is on the deck first. In a second run press T halfway up: it leaves the hands with the body's speed, sinks and rests on the bed. Repeat with 300 kg/m³: it floats up.
12. **Milestone 4, edge case, misses and saving.** Move the key 1 m away 0.10 s after E: the arm misses, and the key stays there. With full pockets and hands, it stays and one notice shows. With `refuseCommits(1)` the first reach leaves it and the second takes it. An 11 kg object gives no prompt. Press E twice within 0.10 s: one commit. Drop a satchel, a phone and a drink of more than 1,000 kg/m³ in Columbia Lake, reload, and find each at its saved place within 0.05 m. A key 0.5 m below a dry dock is not offered to someone standing on it.
13. **Milestone 5, player view, under a dock.** In a 4 m deep `waterLab` tank set `dock({gap: 0.10, width: 4, length: 12})`. Start 3 m from its long side, facing it, 1.2 m deep, and hold W with pitch 0. After reaching speed, the player crosses the 4 m in 4 / 2.2 = 1.8 ± 0.1 s. The camera stays under the deck and shows no part of it from inside.
14. **Milestone 5, wide view, blocked from above.** Use the same dock with an observer under water, 8 m from its short end, looking along it. Hold Space at the middle: the centre stops 0.45 ± 0.02 m deep, breath keeps falling, and no surface state starts. Add D. After the 2 m to the side, the player surfaces without a new press. Head, hands and feet do not pass through the deck or piles in stills taken every 0.10 s.
15. **Milestone 5, edge case, gaps and ice.** With a gap of 0.44 m there is no air, and with 0.46 m the player treads and refills. Turn on `ice(true)` above a diver: it acts like the dock. Drown under the middle of the dock: the short path ends on the bank and never on the bed. Remove the dock while the player presses against it: they surface normally.
16. **Milestone 6, player view, PAC lifeguard.** Use `level: '1'`. Tread at (−315.367, −313.821), yaw 2.850396. Set `rescuer({role: 'guard', at: [-312.082, -301.948], notice: 4, goes: true})`. Tap Space, then hold C. Distress is at 15.25 s and the guard starts at 19.25 s. They have 12.3 m to go: 0.27 + 0.8 + 11.0 / 3.0 + 1.25 / 1.5 = 5.6 s, so they arrive at 24.8 ± 0.5 s. C is still held, so they do not take hold. At 25.25 s health is 0, and they grip within 0.2 s. The player is on the deck and rising by 33.4 s at the latest, with 25 HP.
17. **Milestone 6, wide view, a passer-by.** In a 4 m deep tank 60 m long and 12 m wide, tread in the middle. Put a passer-by 4 m from the edge with `notice: 5, goes: true`, and an observer 12 m beyond the opposite edge and 6 m above the water, facing the player. Dive and hold C. The passer-by starts at 20.25 s and arrives after 0.8 + 0.8 + 6 / 2.2 + 3.65 / 1.5 = 6.8 s, at 27.0 ± 0.6 s, which is 1.8 s after 0 HP. Lift takes 2.1 s, tow 4.0 s, laying down 2.0 s and coughing 1.2 s, so the player rises at 36.3 ± 1.2 s. The swimmer keeps the player's face above water during the tow. Afterwards the passer-by walks on.
18. **Milestone 6, edge case, interrupted help.** Repeat check 16 and release all keys at 23.0 s: 1.0 s after the later of release and arrival, the guard takes hold and swims up. Tap W: the hold ends within 0.20 s. Come up before the guard arrives: they stop, the localized question shows once, and they return to the post. Remove or hit the rescuer during the tow: the player is ashore within 2.7 s. Set `goes: false`: the short path runs. Offer two guards: one enters. At 03:00 the post is empty. Run 1,000 seeded episodes in Node: every one ends with an awake player within 22.7 s of 0 HP, which is the 20.0 s limit plus the 2.7 s from the start of the fade to the rise.
19. **Milestone 7, player view, one visit to each water.** At the deepest point of Columbia, Silver and Laurel lakes, the PAC pool and the WMRC deep section, dive, hold C for 3 s and surface. All five work. The lowest centre is 0.35 ± 0.02 m above each bed. In Clair Lake, Strauss pond and the WMRC shallow section, C does nothing. Repeat Columbia at 23:00 in rain: the player's body is still visible.
20. **Milestone 7, wide view, a full story.** At the PAC pool put the observer at (−313.043, −296.895), y 4.485, yaw 0.147, pitch 0.446. Start on the deck at (−312.082, −301.948), yaw 1.2796, holding the key of check 10. Walk in, press T, dive, take the key from the bed, surface and climb out. One recording shows no jump in position above 0.10 m between frames and no flicker at the surface. The player leaves with the key at their ordinary walking and running speeds.
21. **Milestone 7, edge case, restart.** Call `walk.things.restart()` ten times, which restarts every feature: at the surface, under, out of air, drowned and in a tow, twice each. Each time the player ends awake in a valid place. There is one owner, one row and one bubble mesh, and memory is within 1 MB of the first. Raise and lower a pond across 1.10 and 1.45 m: each crossing gives at most one change.
22. **Milestone 7, report.** Run `node tools/things/diving-and-breath/report.mjs`. Every registered body in both cities is listed once as open, too shallow or pending. The five waters of check 19 are open. Every open body has a wake point that `canStand` accepts.
23. **Milestone 7, performance.** On an ordinary `?qa` page, measure `walk.render()` with a one-pixel readback, 5 warm-up frames and 20 measured frames. Use the WMRC pose under water with 96 bubbles, a rescuer and ten loose things, and compare with the same scene after `walk.diveLab.enabled(false)`, with the camera at the same place. That control removes this module's meshes and skips its step, because one feature cannot be stopped alone. First record the unchanged game there, because no figure exists. Sorted samples 10 and 19 rise by at most 0.5 and 0.8 ms. The simulation step costs at most 0.10 ms more. Bubbles add one draw. These limits are chosen.

**To confirm in the running game.** All speeds, response rates, dive and reach times, stroke cycles, joint angles, camera distances, murk values and bubble counts above were chosen without footage or a live look. So were the 3.0 s refill, the 5 s warning, the short path's seven seconds, the noticing times and the help chances. The 15 to 40 s capacities come from reports by players and not from a timed recording. The PAC depth of 1.6 m and the WMRC depth of 3.8 m are inferred.

## Out of scope

- Strokes, jump-dives and climbing out at the surface: `surface-swimming` and `water-entry-and-exit`.
- Board jumps, flips and painful entries: `diving-board-jumps`.
- The finished waterline, caustics and murk: `waterline-camera`. Muffling, heartbeat and voice: `underwater-and-swimming-audio` and `player-voice-efforts`.
- Hospital bills, lost time, theft and hospital beds after a knockout: `knockout-and-wake-up`.
- The lifeguard as a job, whistles, chairs and rescues made by the player: `job-lifeguard`, which can use `tow`. Crowds and CPR: `onlookers-and-helpers`.
- Residents who swim under water for pleasure or drown by accident. A later owner can use `poseDiver` and `tow`.
- Cars, ice breaking and cold: `vehicles-in-water`, `falling-through-ice` and `body-temperature`.
- Diving gear, spear fishing, fighting under water and underwater vehicles. Nothing in the wish asks for them.
- The shape of docks and beds: `shorelines-and-docks` and the owners of each water body.
