# Sprint stamina that drains, recovers and grows with fitness

## Summary

Holding Shift makes the player sprint and spends a reserve called stamina. The stamina gauge appears when the reserve starts to change and disappears the moment it is full. The reserve refills after a pause of 2.5 seconds. At zero the player drops to a jog of 3 m/s, breathes hard for a few seconds and can then sprint again. Swimming, punching, climbing and carrying heavy things spend the same reserve through one service that later items also use. Every 175 m run on foot and every minute swum adds one training point out of 100, which raises both the size of the reserve and its refill rate and survives a reload. A new player sprints for 5 seconds, and a player who has run about seven laps of Ring Road sprints for 180 seconds, enough to cross the campus.

## References

This draft was written on 24 December 2026 on a computer that could not play video or run the game. No gameplay footage was timed for it. The curator guide asks for frame counts for a feel item, so every value that such a count should confirm is listed under "Values that need footage or play" below. Written sources establish rules and published settings, never on-screen timing.

- [Epic Games, Player Movements](https://dev.epicgames.com/documentation/en-us/fortnite/player-movements-in-fortnite-creative), undated, read December 2026. It says that holding left Shift sprints, that an energy bar shows while sprinting, that sprinting stops when the energy runs out, and that the bar refills by itself and disappears. Take the whole loop: hold, drain, stop, refill, hide.
- [Epic Games, Island Settings in Unreal Editor for Fortnite](https://dev.epicgames.com/documentation/fortnite/island-settings-in-unreal-editor-for-fortnite?lang=en-US), undated, read 24 December 2026. It lists the defaults Energy Max 100, Sprinting Energy Cost Per Second 20, Energy Recharge Amount 45 per second and Energy Recharge Delay 4 s. Take the first three as the untrained player's values. These are creative-island defaults and may differ from Battle Royale.
- [Turtle Beach, Fortnite 20.10 patch notes](https://uk.turtlebeach.com/blog/fortnite-20-10-update-release-date-patch-notes-changes-leaks-news-rumors-ps4-xbox-one-series-x-pc-ps5-switch-mobile-android), 5 April 2022. This secondary source reports that the recharge delay went from 1 s to 2.5 s and that the recharge amount doubled. Take the 2.5 s pause.
- [Inverse, How to Tactical Sprint in Fortnite](https://www.inverse.com/gaming/fortnite-how-to-tactical-sprint-how-long-is-building-gone-white-blue-lines), 21 March 2022. It says the meter depletes very quickly and lasts only a few seconds at a time. It supports a short untrained sprint.
- [GTA Wiki, Skills in GTA V](https://gta.wiki/w/Skills_in_GTA_V), last edited 24 May 2026. It says stamina rises by 1% for every 175 m run or minute swum, and that a maxed skill never runs out. Take the training rate. The health loss that GTA V applies to an exhausted runner is deliberately left out, because the direction page allows exhaustion to slow the player for a few seconds and nothing more.
- [Game direction](../direction.md), read December 2026. It fixes Shift to run, forbids needs meters and lasting slowness, and gives coffee a burst of stamina.
- [HUD readouts](hud-core-readouts.md) and [save state](save-state.md), December 2026. They define the gauge and the saved record used here.
- `public/assets/campus.json`, the project's current map data, read 24 December 2026. It supplies the Ring Road loop measured under Coverage.

## Player experience

I hold Shift on Ring Road and the student goes from a walk into a sprint. A small blue bar with a lightning mark appears low on the screen and shortens steadily. If I let go early, the bar waits for two and a half seconds, fills quickly and vanishes. If I keep holding, the bar empties after about five seconds. The student drops to a jog within a tenth of a second or so, the chest and shoulders heave, and I hear quick breaths. I can still steer, jump, punch and climb. About three seconds later the breathing starts to ease and a new press of Shift sprints again. If I never let go of Shift, the student jogs until the bar is full and then sprints by itself.

The same bar moves when I do other hard work. Front crawl empties it more slowly than sprinting. Each punch and each climb onto a ledge takes a visible bite. Walking with a heavy box shortens it a little with every step, and standing still with the box lets it come back.

I notice training because the same stretch of road becomes easier. On the first day I sprint 29 m before I am winded. After three laps of Ring Road I can sprint for about 40 seconds. After seven laps I can sprint from one end of the campus to the other. No message announces this. The bar simply shortens more slowly.

A good version feels like Fortnite's sprint on the first day and like a fit GTA V character after a week. The speed change is firm and clean, the bar never flickers, and the breathing starts at the same moment as the jog. A bad version does one of these things:

- The student stutters between sprint and jog while Shift is held.
- The bar stays on screen when full, or drains while the student pushes against a wall.
- Exhaustion takes away the jump, costs health, leaves the student slow for a minute, or books a recovery visit on the phone. Today's code does the last of these and never slows the student.
- The breathing sound loops as one obvious recording or continues while the student stands rested.

## Behaviour and numbers

### The reserve

The reserve is measured in units. An untrained player has a ceiling of 100 units. `T` is training in points from 0 to 100, and `q = (T / 100)²`.

| Quantity | Rule | T = 0 | T = 50 | T = 100 | Source |
|---|---|---|---|---|---|
| Ceiling | `100 + 3500 q` units | 100 | 975 | 3,600 | Base from Epic. Growth chosen so that full training crosses the campus. |
| Refill rate | `45 + 255 q` units/s | 45 | 108.75 | 300 | Base from Epic. Growth chosen so that a full refill never exceeds 12 s. |
| Sprint time from full | ceiling / 20 | 5 s | 48.75 s | 180 s | Derived |
| Refill time from empty | ceiling / rate | 2.22 s | 8.97 s | 12 s | Derived |

Both formulas rise with every point of training. The square is chosen because the first laps then feel earned and the largest gains arrive late, when the player is running daily. Refill time also rises with training, but the refill gives more sprint seconds per second of rest at every step: 45 / 20 = 2.25 at T = 0 and 300 / 20 = 15 at T = 100.

GTA V makes a maxed character tireless. This item uses 180 s instead, so that the gauge keeps a meaning. That is a chosen difference.

### What spends stamina

| Activity | Cost | Condition | Source |
|---|---|---|---|
| Sprint on foot | 20 units/s | See the sprint rule below | Epic |
| Fast swimming (Shift in water) | 10 units/s | Swimming, movement input above 0.075 and speed at least 0.5 m/s | Chosen: a swim burst lasts twice as long as a run |
| Ordinary swimming | 3 units/s, only while the reserve is above 30% of the ceiling | Same movement condition without fast swimming | Chosen: swimming always tires, but always leaves a burst |
| Surface leap in water | 6 units per leap | On the frame `Walker.dive` becomes positive | Chosen: about half a second of fast swimming |
| Punch, including one thrown while a satchel changes hands | 6 units per accepted punch, hit or miss | Once per new `crowd.encounters.swing.start` | Chosen: about 17 punches from full |
| Mantle | 10 units per accepted mantle | Once per `Walker.mantle.start` | Chosen: half a second of sprinting |
| Carrying a heavy load | `0.4 × (kg − 5)` units/s, at most 12 | Held load above 5 kg and accepted speed at least 0.3 m/s | Chosen: the grips code already treats 5,000 g as the two-handed limit |
| Continuous climbing (ladder, fence) | 8 units/s | Reported by its owner while moving | Chosen: 12.5 s of climbing untrained |
| Hanging from a ledge | 5 units/s | Reported by its owner | Chosen: 20 s of grip untrained |

The carry rate is 0 at 5 kg, 2.8 units/s at 12 kg and 6 units/s at 20 kg. The inventory graph refuses more than 20,000 g on one person in total, so the cap of 12 units/s, which needs 35 kg, matters only if `carry-heavy-objects` raises that limit. Loads of 5 kg or less cost nothing. Throwing an object costs nothing here. The game has no satchel swing today: `city.satchels.move` is the reach that picks up or hands back a bag. An ordinary jump costs nothing, because the item's want line does not name jumping.

Simultaneous costs add up, with a limit of 40 units/s for continuous costs. The limit is chosen so that a stack of effects cannot empty an untrained reserve in under 2.5 s. A single cost larger than the reserve takes what is left and empties it. Except for sprinting and fast swimming, this item never refuses an action. An item that wants a tired failure asks `can(units)` first.

### The sprint rule

Sprint is requested while `input.run` is true and movement input is above 0.075. `src/input.ts` sets that one value from either Shift key, from the touch stick beyond 0.91 of its radius, or from the touch Sprint button that `touch-hud-layout` adds through `bindSprint`. The button is held, unless `sprintToggle` is on or an assistive tool presses it. Then one press switches sprint on and the next switches it off. Sprint is granted when the player is not winded and the reserve is above zero.

A granted sprint uses the controller's nominal `run` speed, called S here. S is 5.8 m/s today and becomes the sprint speed of about 7 m/s when `locomotion-gaits` binds its profile. This item never sets S.

The 20 units/s cost applies to each 1/120 s controller step in which sprint is granted and the accepted stride speed is at least 3.5 m/s. The threshold is chosen to sit above the 3 m/s jog. A player held at a wall covers no ground and pays nothing. If the player leaves the ground during a granted sprint, the cost continues in the air while Shift is held and horizontal speed is at least 3.5 m/s. `stride` is 0 in the air, so this test uses the horizontal length of the motion sample's `relative` velocity. Repeated jumps therefore cannot avoid it.

### Winded

The player becomes winded at the instant the reserve reaches zero. While winded:

- Requested ground speed is limited to 3 m/s, the jog speed in the `locomotion-gaits` wishlist entry. The controller's normal braking applies. From S = 5.8 it takes (5.8 − 3) × 0.20 / 5.8 = 0.097 s, and from S = 7 it takes 0.114 s.
- Fast swimming becomes ordinary swimming at 2.75 m/s.
- Walking, steering, jumping, mantling, punching and carrying keep their normal response. The higher running jump in `liftFor` needs at least 4 m/s of accepted speed, so a jogging player gets the ordinary jump without any change. Pushing a door open still reads the held Shift, which this item leaves alone.

Winded ends when the reserve reaches 30% of the ceiling. From empty that takes 2.5 + 30 / 45 = 3.17 s untrained and 2.5 + 1080 / 300 = 6.1 s at full training. The 30% value is chosen so that the next sprint lasts at least 1.5 s.

After winded ends, a new press of Shift sprints at once. If Shift has been held the whole time, the jog continues until the reserve is full and sprint then resumes without a new press. Untrained, that is 2.5 + 100 / 45 = 4.72 s after the reserve emptied. This rule is chosen because resuming at 30% would alternate between 1.5 s of sprint and 3.17 s of jog. The rule reads only `input.run`: a new press is a controller step in which it is true after at least one step in which it was false. A touch player gets that by releasing and pressing the Sprint button, by switching a toggled one off and on, or by moving the stick inside the 0.91 ring and out again. While winded, this item never changes the button's own state.

### Refill

The pause clock restarts at 2.5 s whenever any cost is charged. When it reaches zero the reserve refills at the rate above until full. Walking, jogging, standing, sitting, riding in a vehicle and treading water all count as rest. Airborne time does not advance the pause clock.

Time comes from one function, `advance(to)`, on the gameplay clock `p.elapsed`. On foot, each accepted motion event advances it to that step's time. Once per outer frame, `update(frame)` advances it to `frame.elapsed`, which covers every case that sends no motion event: cars, bicycles, seats, swimming, mantles and physical falls. Time already counted is never counted again. The choice must not depend on `readMotion().owner`, because that still reads `walker` in a car, on a bicycle and in a seat.

Ordinary swimming counts as rest only below 30% of the ceiling, and it refills only to 30%. At exactly 30% it neither spends nor refills. Treading water refills to full.

### Training

- On foot, each accepted metre at 2.5 m/s or faster adds 1/175 point. This includes the winded jog and excludes walking at 1.93 m/s. The threshold is chosen between those two speeds.
- In water, each second that meets the swimming movement condition adds 1/60 point.
- Only `readMotion().stride` counts on foot. Travel on a moving platform, a vehicle, a fall, a push from a crowd or a teleport adds nothing. A single step longer than 0.1 m, which is 12 m/s, is ignored.
- Points stop at 100.

New points are stored at once, but the ceiling and refill rate change only when the reserve next becomes full. The gauge therefore never moves because of training. When the new ceiling applies, the reserve is set to it, so the gauge stays hidden.

The full loop measured under Coverage is 2,642.1 m, or 15.10 points. The table shows a player who runs it repeatedly.

| Laps | Points | Ceiling | Sprint time | Distance at 7 m/s |
|---|---|---|---|---|
| 0 | 0 | 100 | 5 s | 35 m |
| 1 | 15.10 | 180 | 9 s | 63 m |
| 2 | 30.20 | 419 | 21 s | 147 m |
| 3 | 45.29 | 818 | 41 s | 286 m |
| 4 | 60.39 | 1,376 | 69 s | 482 m |
| 5 | 75.49 | 2,094 | 105 s | 733 m |
| 6 | 90.59 | 2,972 | 149 s | 1,040 m |
| 7 | 100 | 3,600 | 180 s | 1,260 m |

The two farthest points of the loop are 958.9 m apart. At 7 m/s that takes 137 s, so the sixth lap is the first after which the player can cover that distance in one sprint. At today's 5.8 m/s it takes 165.3 s and needs the seventh.

### Breathing

Breathing has a level `b` from 0 to 1. It is 1 while winded. After winded ends it falls in a straight line to 0 over 8 s. When the player is not winded and the reserve is below 25% of the ceiling, `b` is at least `0.5 × (1 − fraction / 0.25)`. These values are chosen so that a warning breath starts when the HUD's low mark appears.

One breath lasts `2.4 − 1.2 b` seconds, which is 1.2 s when winded and close to 2.4 s as it ends. The first 45% is the breath in and the rest is the breath out. No new breath starts when `b` is below 0.05, and a breath in progress always finishes, with one exception. At `winded`, a warning breath still in progress fades out in 0.08 s and the first winded breath starts on that same step. The chest blends from its present pose over the same 0.08 s. Without this exception, the warning breath that starts about 1.1 s before `winded` would run more than a second past it.

- **Seen.** The chest pitch swing grows from today's 0.01 to `0.01 + 0.04 b` radians, and the head takes the opposite extra pitch so that the gaze stays level. Both shoulders rise by up to 0.030 m × `b`, which is about 10 pixels at 1080p from 3 m. All follow the phase of the audible breath. Chest scale stays at today's 1.2%, because the head and both arms are children of the chest bone and a larger scale would stretch them. Write each shoulder as its rest position plus the offset every frame, because `base.ts` does not reset arm positions. Hands may rise with the shoulders unless a grip sets the wrist. Feet do not move because of breathing.
- **Heard.** Each breath is a short filtered-noise sound made in code. The breath in is centred at 1,800 Hz and the breath out at 1,100 Hz, each with a band width of 900 Hz. Linear gain peaks at 0.10 × `b` in and 0.16 × `b` out, with fades of 0.08 s at each end. Vary centre frequency and length by up to 6% per breath from a seeded generator. All of these are chosen.

### One timeline from the press

This is an untrained player with S = 5.8 m/s, holding W and Shift from rest at time 0. The controller reaches S in 0.30 s.

| Time | What happens |
|---|---|
| 0 s | Sprint is granted. `sprintStart` is sent. |
| 0.181 s | Speed passes 3.5 m/s (0.30 × 3.5 / 5.8). Cost begins and the gauge appears. |
| 5.181 s | 100 units are spent after 5 s. `winded` and `sprintEnd` are sent in that order. Distance is 0.87 + 5.8 × 4.881 = 29.2 m. |
| 5.278 s | Speed has fallen to 3 m/s. |
| 7.681 s | The pause ends and the refill begins. |
| 8.348 s | 30 units. `recovered` is sent. A new press sprints from here. |
| 9.903 s | 100 units. `full` is sent, the gauge hides, and a Shift that was never released sprints again. |

Releasing Shift or W before 5.181 s sends `sprintEnd` and starts the 2.5 s pause from the last charged step. A release and press inside the pause resumes the sprint at once with whatever is left. There is no buffered sprint input, because the held value is read every step. With S = 7 the cost begins at 0.150 s and the reserve is empty at 5.150 s after 35.0 m.

### Values that need footage or play

The builder uses the values above and then compares them with reference footage if a person supplies it. The candidates for change are the 2.5 s pause, the 5 s untrained sprint, the 0.1 s drop to a jog, the 1.2 s breath and the per-punch and per-mantle costs. No milestone waits for that comparison.

## States and edge cases

| State | Enters when | Leaves when |
|---|---|---|
| Rested | The reserve is full | Any cost is charged |
| Spending | A cost is charged | No cost is charged for one step |
| Pausing | Spending stops above or at zero | 2.5 s pass without a cost |
| Refilling | The pause ends | The reserve is full, or a cost is charged |
| Winded (overlaps pausing and refilling) | The reserve reaches zero | The reserve reaches 30% |

- **Costs while winded.** A punch or mantle still works. It takes what is in the reserve and restarts the pause. A player who keeps punching while winded stays at a jog by choice, and recovers 3.17 s after the last punch.
- **Falling and being knocked down.** A physical fall ends the sprint. Time on the ground counts as rest. Injury never changes the ceiling, the refill rate or the sprint grant.
- **Vehicles, seats, buses and trains.** The sprint ends on entry. Time inside counts as rest, counted by `update(frame)` because no motion event arrives there. Bicycles cost nothing until `bicycle-riding` reports a cost.
- **Menus, pause and hidden tabs.** Stamina uses gameplay time, so it stands still when the game does. Opening the phone during play releases Shift, which ends the sprint.
- **Fast travel, custody and sleeping.** The reserve fills when a `travel` action in `player-activity-state` ends after the player's motion `generation` rose during it, so a cancelled journey fills nothing. It also fills when `restraint` changes from `detained` to `free`. `generation` alone is not a sign of arrival, because a physical fall raises it too. A bare `walk.go` in a test has no `travel` action and fills nothing. The player cannot sleep in the game today. The item that adds sleep calls `boost` with the whole ceiling on waking.
- **Leaving or entering water.** The reserve carries over unchanged. A player who enters water winded swims at the ordinary speed. The player never sinks or drowns because of this item.
- **Slippery ground, mud, stairs and carrying.** Another item's lower speed limit always wins. If that limit is below 3.5 m/s, the sprint costs nothing because the player is not sprinting.
- **Walls, doors and contact with people.** The cost depends only on accepted distance. Contact between the player and a wall, door or resident is settled by the controller and the crowd exactly as before, and this item moves neither body.
- **Weather, season and time of day.** None of them change stamina. `temperature-and-comfort` may show cold or heat on the body but receives no hook to slow the refill.
- **Reload.** Training is saved. The reserve, winded state, pause and breathing are not, so the player always loads with a full reserve.
- **Bad saved data.** A value that is not a finite number from 0 to 100 is refused by `accepts`, and the player starts at 0 points. The store protects a refused, corrupt or newer record and never overwrites it. Training therefore counts for that session but is not saved, and is lost on every reload until the bad record is removed. This item does not remove it. The save-state item decides what the player is told.
- **Failure and restart.** An error in this item's `update` makes the feature host release only this item and anything that requires it. Its cleanup removes the sprint gate, the speed limit, the gauge, the breath sound and the chest movement, and the player can then sprint without limit while the rest of the game keeps running. An error in its `setup` is different: it stops every feature and the map does not start, so `setup` must not throw for bad saved data or missing audio. The host cannot restart one item. Stopping the host stops all features, including the one that permits movement, so the player cannot move until it starts again. After a whole-host restart this item reads the last checkpoint and begins full. Calls from a handle made before then return `stale` and change nothing.
- **Audio not ready.** The visible breathing still plays. A breath that could not start on time is dropped and never played late.

### Replacing today's exhaustion

`src/recovery.ts` has an older system. It counts `effort` from 0 to 90 seconds above 3 m/s, shows "Getting tired" at 60, and at 90 starts an "Exhaustion" episode that sends the player to the phone's Recovery page. The episode never slows the player, because `limit()` always sets `pace` to infinity. This item replaces it in milestone 1.

| Existing piece | What happens to it |
|---|---|
| `effort`, its 60 and 90 thresholds and its use in `start`, `step`, `finish` and the constructor | Delete. The reserve is the only fatigue value. |
| `Exhaustion` in the `Cause` type and on the Recovery page | Delete the cause, its remaining-seconds line and its early finish after a rest. |
| Snow slip detection, light-activity walking, helper release in `step()` | Keep. `step()` still runs from `src/main.ts` after each substep. The early return for a current episode must now apply to every cause. |
| `limit()` and `Walker.pace` | Keep unchanged. This item does not use `pace`, because a finite value disables jumping and `limit()` resets it on every substep. |
| Fall, Slip and Injury episodes | Keep unchanged. |
| A save whose `health.cause` is `Exhaustion` | Convert it at the start of the `Recovery` constructor, before the check that deletes any save whose cause is not in its list. Otherwise that check would delete a booked appointment. Delete the episode if it has no `slot`. If it has a booked `slot`, change the cause to `Injury` so the appointment still works. The later checks on `latest`, `rest`, `walk` and `slot` then run as today. The damage model gives both causes the same 100 health. |
| Messages `recovery.notice.getting-tired-slow-down-to-catch-your-breat` and `recovery.line.walk-or-pause-for-count-seconds` | Delete both from `src/things/localized-text-system/messages.ts` and from the list in `tools/things/localized-text-system/fr-CA-pending.json`. Neither has a French translation yet. |
| `tests/recovery.test.mjs` | Remove `Exhaustion` from the cause list in the full-speed test. Replace the fatigue test with one that runs for 91 s and expects no episode, and add tests for both save conversions. |
| `src/things/damage-model/model.test.mjs` | Keep its `Exhaustion` row. In the game, `Recovery` is built before the features start, so the damage model never adopts an unconverted save. The row still proves that `adopt` adds no damage for a cause it does not know. |
| `tests/recovery-play.mjs` | No change. It never uses exhaustion. |

A search on 24 December 2026 of `src`, `tests` and `tools` for `Exhaustion` and `.effort` found no other user of the old system. The matches in `tests/world-queue.test.mjs` are an unrelated queue setting.

## Interfaces

Put the code in `src/things/sprint-and-stamina/` and the check driver and tests in `tools/things/sprint-and-stamina/`. The Thing declares `requires: ['player-controller', 'player-activity-state', 'hud-core-readouts', 'audio-system', 'character-animation', 'inventory-and-ownership']`, scope `world` and version 1.

### Hooks this item adds to built code

- **Sprint gate in `player-controller`.** Add `bindEffort(owner, read)`, which accepts only the owner `sprint-and-stamina`, once, and returns a release function. `read()` returns `{sprint: boolean, limit: number}`. When `sprint` is false, `target()` replaces the profile's `run` speed with the smaller of `run` and `limit`, which is 3 m/s. When `locomotion-gaits` adds analogue speeds, the same limit applies to any requested speed. Jump, buffers and `pace` are untouched. The gate is read once per numbered controller step and kept for that step, because a door or moving platform can make the controller solve the same step again.
- **Two new fields in the motion sample.** Today's sample does not say whether running was requested. Add `run` (running was requested with movement above 0.075) and `sprint` (the gate granted it) for the step just accepted. Without them this item cannot tell a sprint from a fast slide.
- **Swim gate in `Walker`.** Add a boolean field `fastSwim`, true by default. The swim speed uses `input.run && this.fastSwim`. This is a stopgap that `surface-swimming` replaces with its own call to `read().sprint`.
- **Breathing in `character-animation`.** Add an optional `labour: {phase, level}` on the body, read in `base.ts` where the idle breath is calculated. It drives the chest pitch, the opposite head pitch and the shoulder offset. Absent means today's motion exactly.
- **Caption inventory.** `tools/things/subtitles-and-captions/inventory.mjs` rejects any audio registration it does not know. Milestone 2 adds one exact rule for this item's breath file, recorded as uncaptioned "unimportant player breathing" like the existing breath in `src/things/voice-pipeline/effort.ts`, and a test that a second registration in that file is still rejected.

### What this item provides

`ctx.get<Stamina>('sprint-and-stamina')` returns:

- `read()`: a frozen object with `revision`, `current`, `ceiling`, `fraction`, `refillRate`, `sprint` (granted now), `winded`, `resting`, `training` and `breath` (the level `b`).
- `can(units)`: true when not winded and `current` is at least `units`.
- `spend(owner, token, units, kind)`: a one-time cost. It returns `{status, spent, short, winded}`. A repeated owner and token returns `duplicate` and charges nothing.
- `draw(owner, key, read)`: a continuous cost. `read()` returns units per second, or zero. The returned handle has `stop()`. A negative or non-finite rate counts as zero and is logged once. A reader that throws is stopped.
- `boost(owner, token, {units, costFactor, refillFactor, seconds})`: adds units up to the ceiling and scales costs and refill for a time. Factors are limited to 0.25 to 4 and time to 120 s. A new boost from the same owner replaces its old one.
- `setCostScale(owner, factor)`: accepted only from `difficulty-and-assists`, from 0 to 2. At 0 nothing costs stamina and training still counts.
- `train(owner, token, points)`: accepted only from `fitness-skills`, positive or negative, and the result stays within 0 to 100.
- `claimBreath(owner)`: accepted from `exertion-feedback` or `player-voice-efforts`. While claimed, this item stops its own breath sound or motion, named by an argument of `sound` or `motion`, and the owner uses `read().breath`.
- `subscribe(listener)`: events `sprintStart`, `sprintEnd`, `spent`, `winded`, `recovered`, `full` and `trained`. Each carries `revision`, gameplay time and the `read()` object. Within one step they are sent in this order: `spent`, `winded`, `sprintEnd`, `recovered`, `full`, `trained`, `sprintStart`. `trained` is sent when a whole point is crossed.

Saved record: `waterloo.thing.1.sprint-and-stamina` holding `{version: 1, data: {training: number}}`, rounded to 0.001 point. Request `ctx.checkpoint()` each time training crosses a multiple of 0.25 point, which is 43.75 m of running, and rely on the host's flush when the page closes. A crash loses at most that much.

### What this item uses

- **`hud-core-readouts`.** Call `attach('sprint-and-stamina', id, 'stamina')` and `publish(revision, {current, maximum})`. Publish the first sample at full, which is silent. After that publish when the fraction has changed by at least 0.005, at most 30 times per second, and always at zero, at 25%, and at full. While the reserve is changing, also publish at least once a second, because at full training a 2.8 units/s cost takes 6.4 s to change the fraction by 0.005. The HUD decides colour, position and hiding. Above 25% it hides the gauge 3.2 s after the last change, even when the reserve is not full. The 2.5 s pause is shorter than that, so the gauge stays visible from the last cost to the start of the refill. During ordinary swimming the reserve holds at 30%, so the gauge hides after 3.2 s and returns with the next change.
- **`player-controller`.** Use `onMotion` and `readMotion()` for accepted `stride`, `relative`, `state`, `generation` and the two new fields. Count each step once by `session`, `generation` and `step`. Listeners run inside the controller's solve, so the listener only adds up costs and sends its own events afterwards from `update`. No motion event arrives in vehicles, seats, water, mantles or physical falls. `update(frame)` advances the clock there, as described under Refill.
- **`player-activity-state`.** Use `subscribe` for the end of a `travel` action and for `restraint`.
- **`save-state`.** Use only `ctx.saved`, `save()` and `ctx.checkpoint()`. No runtime dependency is needed.
- **`locomotion-gaits`.** It has no spec or code yet. This item needs its sprint speed bound as the profile's `run` value and an animation for a 3 m/s jog. Until then S is 5.8 m/s and the existing blend between walk and run plays at 3 m/s.
- **`audio-system`.** Register the breath with `{instrument}` on the `effects` bus at the player's mouth. No recorded file is needed. The game already has `prepareBreath` in `src/things/voice-pipeline/effort.ts`, but it accepts only `player-voice-efforts` and needs a reviewed recording, so this item cannot use it. `player-voice-efforts` later uses it to replace this sound with the character's own voice through `claimBreath`.
- **`inventory-and-ownership`.** Read the `gross` grams of the unit in the player's hands. A held thing without a unit costs nothing.
- **Existing fighting and climbing code.** Observe a new value of `crowd.encounters.swing.start`, a new `Walker.mantle.start` and the rise of `Walker.dive`. Do not use `city.strike`, because throwing an object sets it too. When `melee-punching`, `ledge-grab-and-mantle` or `surface-swimming` calls `spend` or `draw` itself, it registers its owner first and this item stops observing that activity, so nothing is charged twice.

### Who uses this item

A query of the wishlist on 24 December 2026 for items that depend on this one returned 9. None of the 9 is built, so every hook below is for later code.

| Item | Hook |
|---|---|
| `surface-swimming` | `read().sprint` for front crawl, `spend` for leaps, and the swimming rates above |
| `diving-and-breath` | `draw` for underwater strokes. Its breath meter is its own. |
| `health-and-injury-effects` | `subscribe`. When low-health breathing and tired breathing overlap, the higher level plays. |
| `break-free` | `read().fraction` and `spend` per struggle press |
| `carry-heavy-objects` | Its own `draw`, which replaces the load observer. It alone decides walking pace and blocks sprint and jump. |
| `exertion-feedback` | `read().breath`, `winded` and `claimBreath('motion')` for the hunched pose, sweat, bob and aim |
| `fitness-skills` | `read().training` and `train` for gym work and decay |
| `camera-feel-effects` | `sprintStart` and `sprintEnd` |
| `wall-scramble` | `can` before the move and `spend` when it starts |

`kicks`, `block-and-dodge`, `ledge-hang-and-shimmy`, `ladder-climbing` and `fence-climbing` use `spend` or `draw`. `food-and-drink-effects` uses `boost`. `impairment-effects` listens for `winded`.

When two rules could decide the same outcome, this item alone decides whether sprint is granted for stamina. The input permits and `player-activity-state` decide first whether running is allowed at all. The controller decides the resulting movement. The HUD never decides exhaustion.

## Coverage

Stamina follows the player, so it applies everywhere the player can walk or swim: outdoors, inside every building, on stairs, on platforms and in Silver Lake, which is the only water that `Physics.swimmable` accepts today. There is one instance, for the player. Residents have none.

The Ring Road loop comes from `public/assets/campus.json`. A read-only query of `drives` for closed entries named "Ring Road" printed two loops of 845 points: index 24, 2,642.1 m starting at (170.55, 123.83), and index 25, 2,618.6 m starting at (167.45, 121.61), in metres east and south. Index 0 is Columbia Street West. The first is used for all lap numbers. Its longest nearly straight part runs 308.8 m from (−161.42, −530.26) to (−438.86, −394.68), with no point more than 0.96 m from the straight line.

There are no visual variants. Breath variation comes from the seeded 6% range.

## Art direction

The item adds no model, texture or new HUD art. The gauge keeps the HUD item's colour `#8cdafe`, lightning mark and sizes.

The visible part is the heaving chest. It must read from the normal following camera about 3 m behind the player: shoulders and upper back rise and settle about 50 times a minute when winded. The movement is chest pitch and a shoulder rise of at most 0.030 m, never a larger chest scale, so the head and arms keep their size. Clothing and backpacks follow the chest bone, with no gap at the collar or shoulder and no stretched seam. The reference beside it is the present idle student with ordinary breathing. There is no hunched pose, sweat or steam here.

Budgets for the single player are 0 added triangles, 0 added draw calls and 0 MB of texture memory in any compressed format. Audio adds one live voice and no downloaded file. The item's own update may average at most 0.05 ms per frame. That limit is chosen and nothing has been timed. The player is never drawn at reduced detail by this item, so it needs no reduced-detail comparison.

## Milestones

```json
[
  {
    "title": "Sprint spends a reserve, empties to a jog and refills",
    "goal": "Add the reserve, the sprint gate in the controller, the winded jog, the refill, the HUD gauge and the test controls, and remove the old Exhaustion episode with its save conversion."
  },
  {
    "title": "The winded player breathes hard",
    "goal": "Drive the visible chest movement and the procedural breath sound from one breathing level that starts when winded and eases over eight seconds."
  },
  {
    "title": "Swimming, fighting, climbing and carrying share the reserve",
    "goal": "Charge swimming, leaps, punches, mantles and heavy loads through the public service, and prove its spend, draw, boost and refusal rules."
  },
  {
    "title": "Training raises the ceiling and refill rate and is saved",
    "goal": "Count accepted running and swimming, grow the reserve when it is next full, checkpoint training and restore it after a reload."
  },
  {
    "title": "A full Ring Road lap and a campus-length sprint",
    "goal": "Prove the whole loop, the trained campus-length sprint, water, stairs and interiors across the map within the performance budget."
  }
]
```

## Acceptance checks

The stamina checks cannot be run before the item exists. Its starting poses and today's movement were tested in the running game at revision d59661e5. Pose R is grounded and clear. A run there passes 3.5 m/s at 0.18 s and 5.8 m/s at 0.30 s, covers 29.09 m in 5.18 s and 68.7 m in 12 s, and stops in 0.2 s. All 17 clicks of check 11, 0.5 s apart, start a punch. Pose L swims from the start: 4.64 m/s on average from 1 to 9 s with Shift, 2.75 m/s without it, and 60 s of slow swimming stays in open water. Pose S is clear. The wide cameras in checks 3, 8, 15 and 19 are unblocked, though a tree trunk stands beside the student at the start of checks 3 and 8. The builder first confirms every pose again. If a pose is blocked, move it along the same named road or lake, record the new coordinates and keep the expected numbers. Nothing fixed and no water lies on the drive 24 loop, by a scan of the collision data. A scripted run that steps the game faster than real time can outrun loading there: the student stops on open road while the speed still reads 5.8 m/s, and goes on about 4 s later once the next physics region has loaded. Run checks 6, 17 and 18 in real time, or wait for that region before each step.

**Driver.** Milestone 1 delivers `node tools/things/sprint-and-stamina/check.mjs N ../proof`, where N is the milestone. None of it exists today. It opens the game with `?qa` through the existing capture harness in `tools/things/capture-harness/`, as a desktop case at 960 × 540, writes images and `report.json` to the proof folder, and exits non-zero on any failed assertion.

**Test controls.** Milestone 1 delivers `walk.staminaQA`, available only with `?qa` on a loopback address:

- `reset({training, reserve})` sets points and units, clears the pause, winded state, breathing and trace, and applies the ceiling at once.
- `read()` and `trace()` return the current state and every event with gameplay time.
- `clear(true)` removes traffic, residents, pets and buses within 60 m of the player and stops new ones from appearing.
- `follow(index, metres)` steers along a `campus.json` drive with W held, turning the aim toward a point 4 m ahead. Other key presses use the harness case's own `inputs` list, which counts in ticks of 1/60 s.
- `setCostScale(factor)` sets the cost scale without the owner check that the public method makes.
- `fail()` makes this item's next `update` throw, so the host releases this item alone. Reload the page afterwards, because the host cannot start one item again.
- `load(grams)` puts a fixture unit of that gross mass in the player's hands (from milestone 3). The total carried, including the wallet and keys, must stay within 20,000 g.
- `box({x, z, width, depth, top})` adds a temporary solid through `Bounds.box` at yaw 0 and restores the exact previous grid on `reset`.
- `profile(run)` replaces the controller's `run` speed for tests. The public `bindGaits` accepts only one binding, so once `locomotion-gaits` exists this control must release that binding first and restore it on `reset`.

**Common setup.** Set the harness case's `when` to `2026-06-16T12:00:00-04:00`, its `seed` to 138 and its `sky` to Clear. The harness reads minute 720 from the local time in that string and replaces `Date`, `Math.random`, `performance.now` and `setTimeout`. Replacing `Date.now` alone does not set the game's date. Use no saved data unless named, the default student and empty hands. Wait for `walk.things.ready`, the HUD and the audio service, then advance by harness ticks of 1/60 s. The HUD's 3.2 s hold follows the replaced timers, so gauge visibility is exact in ticks too. Call `profile(5.8)` so results do not change when `locomotion-gaits` arrives. One frame is 0.017 s, and time tolerances are ±0.05 s unless stated.

**Wide views.** Use the harness's existing `follow` camera with target `player`. It has a 56° lens, an `offset` in world metres (east, up, south) from the player's feet, and fixed `angles` (yaw, pitch down). For a player facing `yaw`, a camera R metres to the right uses offset (R cos yaw, height, −R sin yaw) and camera yaw `yaw + π/2`.

**Pose R**, Ring Road: `walk.go(-161.42, -530.26, 2.025349, 0.1)`, on the road, facing southwest along the 308.8 m straight. The yaw is atan2(277.44, −135.58) with forward equal to (−sin yaw, −cos yaw). Call `clear(true)`.

**Pose L**, Silver Lake: `walk.go(1263.9, 429.83, 1.658063, 0.1)`, in open water, facing west. A calculation from the lake outline and pier found 300 m of water ahead that stays 5 m from shore. It did not test bridges or live collision. `walk.go` leaves the player out of the swimming state, so step until `walk.p.swimming` is true before calling `reset`.

**Pose S**, the Student Life Centre patio: `walk.go(-303.5, -198, 0, 0.1)`, facing north, base height 3.07 m. The pose, base height and working 1.18 m test box come from [movement test courses](movement-test-courses.md), which reports a mantle there.

1. Milestone 1, normal player camera, pose R. `reset({training: 0, reserve: 100})`. Hold W and Shift from 0 to 12 s. Expect `winded` at 5.18 s after 29.2 m ± 0.5 m. Expect speed 5.8 ± 0.05 m/s at 5.0 s and 3.0 ± 0.05 m/s at 5.4 s. Expect `recovered` at 8.35 s, `full` at 9.90 s and a second `sprintStart` in the same or next frame. Speed never changes direction between 5.4 s and 9.8 s.
2. Milestone 1, normal player camera, pose R. From full, hold W and Shift for 2 s, then release both. The gauge is absent before the press, visible within 0.3 s, and reads 100 − 20 × (2 − 0.181) = 63.6 ± 2 units after release. It stays still for 2.5 s, fills in 36.4 / 45 = 0.81 s and hides when full. All times are within ±0.15 s.
3. Milestone 1, wide view, pose R. Use a `follow` camera 12 m to the player's right and 3 m up: offset (−5.27, 3, −10.78), angles (−2.687, 0.165). Repeat check 1 and save images at 2 s, 5.1 s, 5.4 s and 7 s. The first two show a sprinting pose and the last two a slower jog on the road, with no jump in position between frames larger than 5.8 / 60 = 0.097 m plus 0.01 m.
4. Milestone 1, edge case, fresh press, pose R. Repeat check 1 but release Shift at 6 s and press it again at 8.5 s. Expect `sprintStart` at 8.5 s ± 0.02 s. With Shift up the student walks at 1.93 m/s, and the reserve at 8.5 s is 45 × (8.5 − 7.681) = 36.9 units. Passing 3.5 m/s takes (3.5 − 1.93) × 0.30 / 5.8 = 0.081 s, and the refill continues until then and adds 3.7 units. The 40.5 units last 40.5 / 20 = 2.03 s. Expect `winded` 2.11 s after the press, at 10.61 s.
5. Milestone 1, edge case, jump and wall. From full at pose R, hold W and Shift for 5.5 s, then press Space at 6 s. The winded player leaves the ground within 0.05 s. Next, at pose S add a box centred at (−303.5, −199.6), 2.0 m by 1.2 m, with its top at 6.07 m, which is 3 m high and cannot be mantled. Its face is 1 m ahead. Hold W and Shift for 5 s from a full reserve. After the first 0.5 s, the reserve loses 0 units.
6. Milestone 1, old exhaustion. Start at (170.55, 123.83), the first point of drive 24, call `clear(true)` and the test control `setCostScale(0)` and run `follow(24, 580)` with Shift held, which is 100 s at 5.8 m/s. No Recovery message appears and `walk.city.state.data.health` stays undefined. Then, in the headless test and in the game, load a save with `cause: 'Exhaustion', rest: 0, walk: 0`, `latest` equal to the present game minute, `city.workDay() × 1440` plus the whole minute of `city.clock()`, and no slot, and expect no episode. Load the same save with `slot` equal to `latest + 20`, and expect cause `Injury` with the same slot. The constructor drops a slot more than 30 minutes after `latest`.
7. Milestone 2, normal player camera, pose R. Repeat check 1 with W and Shift released at 5.3 s. A warning breath starts at about 4.06 s, when the reserve passes 22.5%. It is silent by 0.08 s after `winded`, and the first winded breath starts within 0.05 s of `winded`. Breath starts are 1.2 ± 0.08 s apart while winded, which includes the 6% variation. The level is 1 until 8.35 s and 0.5 ± 0.02 at 12.35 s, and no breath starts after 15.95 s, when the level falls below 0.05. Images at the fullest and emptiest chest of one breath show a clear difference at the shoulders and upper back.
8. Milestone 2, wide view, pose R. Repeat check 7 with a `follow` camera 5 m in front and 1.6 m up: offset (−4.49, 1.6, 2.20), angles (−1.116, 0.06). Once the student stands still and winded, the chest pitch swings by 0.050 ± 0.003 rad either side of its middle and the shoulders rise by 0.030 ± 0.002 m at the fullest. After the level returns to 0, the swing is 0.010 ± 0.001 rad and the rise is 0. Chest scale stays within 1 ± 0.012 throughout, and head and arm lengths change by no more than they do today. Feet move less than 0.005 m because of breathing.
9. Milestone 2, edge case. Start check 7 with the driver holding the game's audio context suspended. The chest still moves, no error is logged, and when the driver resumes audio at 7 s the next breath starts on its own schedule with no burst of late sounds. Then repeat check 1 and call `fail()` at 6 s, while winded. The host logs one error and releases this item. Sound, extra chest movement and gauge all end within 0.1 s, holding Shift sprints at 5.8 m/s for 10 s without a jog, and `walk.things.ready` is still true. Do not use `walk.things.stop`: it stops every feature, and the player can then no longer move.
10. Milestone 3, normal player camera, pose L. From a full untrained reserve hold W and Shift for 16 s. Expect `winded` at 10.0 ± 0.15 s. Average speed from 1 s to 9 s is 4.65 ± 0.15 m/s and from 11 s to 13 s is 2.75 ± 0.15 m/s. The player stays at the surface. Expect `recovered` at about 10 + 2.5 + 0.67 = 13.2 s, after which the reserve holds at 30 ± 0.5 units. The gauge hides 3.2 ± 0.15 s after the reserve stops changing, and stays hidden while it holds.
11. Milestone 3, normal player camera, pose R. After `clear(true)`, from full with empty hands, click every 0.5 s from 0 to 8 s, which is 17 clicks. The first 16 punches cost 96 units and leave 4. The 17th, at 8 s, reports 4 spent, 2 short and `winded`. Click again at 8.5 s: the punch still plays. The clicks work because the shortest gap between punches is 0.48 s. In the headless test, a throw that sets `city.strike` without a new `swing.start` costs 0.
12. Milestone 3, wide view, pose R. `load(12000)`, use a `follow` camera 8 m to the right and 2 m up, offset (−3.51, 2, −7.19) and angles (−2.687, 0.124), and walk with W for 20 s without Shift. The cost is 0.4 × (12 − 5) = 2.8 units/s, so the reserve is 100 − 56 = 44 ± 1. Release W. The refill starts 2.5 s later and the load stays in the hands. With `load(5000)` the same walk costs 0.
13. Milestone 3, edge case, service rules, in the headless test file and the game. A repeated `spend` token charges once. Three `draw` handles of 20 units/s cost 40 units/s together. A reader that returns NaN costs nothing. `can(10)` is false while winded. A boost of 50 units at 80 of 100 gives 100. At pose S add the same box with its top at 4.25 m, hold W, tap Space at 0.28 s and press it again at 0.33 s. The accepted mantle costs exactly 10 units. The same input without the box is a missed grab and costs 0.
14. Milestone 4, normal player camera, pose R. `reset({training: 40})` gives a ceiling of 100 + 3500 × 0.16 = 660. Sprint 175 m of accepted distance and stop. Training reads 41.00 ± 0.02. After the reserve is full, the ceiling is 100 + 3500 × 0.1681 = 688.4 ± 1.5 and the refill rate is 45 + 255 × 0.1681 = 87.9 ± 0.2. The gauge fraction never jumps by more than 0.01 in one frame.
15. Milestone 4, wide view, pose L. Use a `follow` camera 10 m behind and 4 m up: offset (9.96, 4, −0.87), angles (1.658, 0.38). From `training: 0`, swim with W for 60 s without Shift. Training reads 1.00 ± 0.02. The reserve reaches the 30-unit floor at 70 / 3 = 23.3 ± 0.3 s and stays there, and the gauge hides about 3.2 s later.
16. Milestone 4, edge case. After check 14, reload the page. Training is within 0.25 point of the value before the reload and the reserve is full. Then load records holding −1, 101 and a string. Each starts at 0 points, and the rest of the game becomes ready. Sprint 175 m with each: training reads 1.00 ± 0.02 in that session, the stored bad record is unchanged, and the next reload starts at 0 again. Remove the record and repeat: training now survives the reload.
17. Milestone 5, normal player camera, whole loop. From (170.55, 123.83) with `training: 0`, `clear(true)` and Shift held, run `follow` once around drive 24, which is Ring Road. Accepted distance is within 1% of 2,642.1 m. Training equals that distance divided by 175 within 0.05 point, or about 15.1. Sprint and jog alternate without any speed change shorter than 0.5 s.
18. Milestone 5, normal player camera, campus-length sprint. From (170.55, 123.83) after `clear(true)`, `reset({training: 100, reserve: 3600})` and `follow(24, 1000)` with Shift held. At 5.8 m/s it takes 0.3 + 999.13 / 5.8 = 172.6 s and costs 20 × (172.6 − 0.18) = 3,448 units. Expect no `winded` event and 152 ± 40 units left. The same run at `training: 0` is winded after 29.2 ± 0.5 m.
19. Milestone 5, wide view and coverage. Outdoors, use a `follow` camera 15 m to the right and 6 m up with pitch 0.32: offset (0, 6, 15) and yaw 0 at the Arts steps, offset (14.10, 6, −5.13) and yaw 1.920 at the Arts Quad. In MC 2066 that offset lies outside the room, so use the normal player camera. Set the harness case's `level` to the string `"2"` there, because `walk.go` alone puts the player on the ground, not on an upper floor. Run check 1's first 6 s at three more places: the Arts steps from (−13.25, 105) at yaw −1.570796, the back aisle of MC 2066 on level 2 from (−140.108052, −201.946689) at yaw 0.9878, and the paved Arts Quad from (57.8, 58.1) at yaw 0.349. The first two positions are from movement test courses and the third is from the HUD spec. Their old yaws in MC 2066 and the Arts Quad met a chair after 0.39 m and a low wall after 21 m, so both were changed. Today's run stays at or above 3.5 m/s for 5.83 s at the steps, for about 4.4 s and 25.7 m in MC 2066 before a wall, and for 4.83 of its first 5 s in the Arts Quad. At each place the units spent equal 20 × the time that accepted speed was at least 3.5 m/s, within 1 unit, and `winded` is sent only if that time reaches 5 s. Report any place where the player was blocked, with its charged time.
20. Milestone 5, edge case, performance. At pose R with sprint, gauge and breathing active, time 10 batches of 1,000 item updates with `performance.now()` around each batch. Do this outside the capture harness, which replaces that clock. The median is at most 50 ms per batch, which is 0.05 ms per update. This limit is chosen; the builder records the first measured value. `renderer.info` shows 0 added triangles and draw calls compared with the same frozen frame after `fail()` has released the item, with the HUD excluded.

## Out of scope

- `locomotion-gaits` owns walk, jog, run and sprint speeds, their animations and footwork on stairs.
- `exertion-feedback` owns the hunched pose, sweat, camera bob, aim wobble and the half-minute visible recovery.
- `player-voice-efforts` owns breathing in the character's own voice.
- `fitness-skills` owns the other skills, gym training and slow decay without use.
- `carry-heavy-objects`, `surface-swimming`, `ladder-climbing`, `fence-climbing`, `melee-punching`, `kicks` and `block-and-dodge` own their moves. This item only charges them.
- `diving-and-breath` owns the underwater breath meter and drowning.
- `food-and-drink-effects` owns the strength and length of the coffee burst and the dip after it.
- `difficulty-and-assists` owns the stamina setting shown to the player.
- Residents' tiredness belongs to `sports-rules` in games and to `resident-model` elsewhere.
