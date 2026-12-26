# Body skills that improve with use

## Summary

The player's body gets better at what it does. Six skills, which are stamina, strength, swimming, lungs, climbing and stealth, each run from 0% to 100% and rise slowly with real use, such as landing punches, swimming in Silver Lake or sneaking, and with training at the CIF, the PAC or a city gym. A better skill changes what happens in the world: a strong player can lift a box that the game refused before, and knocks out a man with 100 health with four jabs instead of five. A skill that goes unused for more than a week slips a little, never by more than 10 points, and comes back twice as fast. A new player starts at 0%, and 0% is exactly how the game plays today, so no player is ever made worse than the present game. This item supplies the numbers, the saving and the rules, and other items own the animations, places and meters. Most of those items are not built, so each milestone says what works without them.

## References

All pages were opened on 24 December 2026 unless a line says otherwise. I wrote this on a computer that cannot run the game or play video, so I timed no footage. Every number without a source below is marked chosen.

### Games

- [GTA Wiki, Skills in GTA V](https://gta.wiki/w/Skills_in_GTA_V), last edited 24 May 2026. Stamina rises 1% for each 175 m run or minute swum. Strength rises 1% for each 20 punches landed, adds melee damage and raises ladder climbing speed. Stealth rises 1% for each 40 yards (36.6 m) sneaked and 1.5% for two stealth takedowns. Lung capacity rises 2% for each minute underwater, starts at about 15 s of breath and adds 5 s for each 20%. The page gives no loss from disuse.
- [Gamepressure, GTA V character skills](https://www.gamepressure.com/gtav/characters-skills/z455b8) and [Game8, GTA V skills](https://game8.co/games/GTA-5/archives/377846), read only as search extracts. They agree on strength but give slightly different stealth distances and lung rates. Where they differ this spec uses the wiki. They also say that stealth makes the character quieter and faster while sneaking.
- [GTA Wiki, Gyms in GTA San Andreas](https://gta.wiki/w/Gyms_in_GTA_San_Andreas), last edited 4 November 2026. Treadmills and bikes raise stamina, and benches and dumbbells raise muscle. After a gain of 20% in one game day, training ends until the next day. This is the source of the daily training limit.
- [GTA Wiki, Muscle](https://gta.wiki/w/Muscle), last edited 29 November 2026. Gym machines raise muscle many times faster than running does. At 50% muscle the character's walk and run change.
- [Steam discussion of GTA Online skill loss](https://steamcommunity.com/app/271590/discussions/0/451848854984531238), read as a search extract. Players report that skills fall when unused. It is a player report and no value is taken from it.

### Real bodies

- [Halonen and others, 2024, "Does Taking a Break Matter"](https://pubmed.ncbi.nlm.nih.gov/39364857/) and the [University of Jyväskylä summary](https://jyu.fi/en/news/breaks-in-resistance-training-do-not-impair-long-term-development-in-strength-and-muscle-size), read as search extracts. After a 10-week break from lifting, strength came back within 5 weeks of new training. This is the source of the double rate while regaining: 10 ÷ 5 = 2.
- [Mujika and Padilla, 2000, detraining review](https://pubmed.ncbi.nlm.nih.gov/10966148/), read as a search extract. Strength is mostly kept through about four weeks without training, while endurance falls sooner. This is why strength has a longer grace period than the other skills.
- [Apnea training pilot study](https://pmc.ncbi.nlm.nih.gov/articles/PMC11209488), read as a search extract. Eight weeks of practice lengthened breath-holds, which supports a lung skill that grows with practice.

### Places

- [Waterloo Athletics, Facility Hours](https://athletics.uwaterloo.ca/sports/2010/7/21/Facility_Hours.aspx). The PAC and CIF fitness centres are closed from 24 December 2026 to 3 January 2027 and reopen on 4 January. From 11 January to 11 April 2027 the PAC is open 6:00 to 00:30 and the CIF 15:00 to 00:30 on weekdays, and both open 7:00 to 00:30 at weekends. The venue owns these hours, not this item.
- `tools/things/landmark-register/city.json` in this repository, which is an OpenStreetMap extract. It has 10 places tagged as fitness centres: six in Waterloo (Fit4Less, Orangetheory, Foundation Fitness, Anytime Fitness, GoodLife and Movati) and four in Kitchener (Personal Edge Training, F45, Cyclone Spin Studio and Midtown Yoga KW). Grand River Rocks is listed separately as a climbing gym. The wishlist counts 27 fitness centres, so the extract is not a complete list. The playable map ends about 1.3 km from campus (`insideWorld` in `src/geo.ts`), or up to 1.52 km towards Silver Lake. All of these places are outside it.

### Dependencies

`design/specs/save-state.md` exists and is built. `sprint-and-stamina` and `melee-punching` have no spec and no code on 24 December 2026, so this spec works from their wishlist entries and states below what it needs from each.

### Still needed from footage

Nobody has yet timed these. A person who can play GTA V, or watch it at a known frame rate, should count them before milestone 3 is accepted, and should add the counts to this section. None of them stops the build.

- Seconds to climb one ladder at 0% and 100% strength.
- Metres sneaked in 10 s at 0% and 100% stealth.
- Punches needed to put down the same kind of pedestrian at 0% and 100% strength.

## Player experience

1. A new player punches a man on Arts Quad. Every blow lands as it does today and nothing about skills appears.
2. After 20 landed punches a small row appears in the player readout for 3.2 s: "Strength 1%", with a thin bar. The game does not stop and there is no sound.
3. The player keeps fighting, or lifts at the gym, or carries heavy boxes on moving day. More rows appear at 5%, 10%, 15% and so on.
4. At 50% strength a 29 kg box that used to be refused can be lifted, and Alex, who needed five jabs on the first day, goes down on the fourth.
5. The player swims in Silver Lake. Each minute of real swimming adds 1%. Later the same stretch of water takes visibly less time.
6. The player climbs, dives and sneaks. Pulling up onto a ledge gets quicker. When the diving, sneaking and gaze items exist, dives last longer, and a person who would hear a sneaking step at 1.2 m no longer does.
7. At a gym the player uses a machine for a minute and gains 1%. After five minutes of work for one skill the row says that strength is done for today. The player can go on using the machine for pleasure, without gain.
8. The player spends three weeks of game time studying and never swims. Swimming drops from 40% to 33%, one half point a day after the first week. One row appears when it drops below 40% and one more when it drops below 35%.
9. The player swims again. The lost 7 points come back at twice the normal rate, and after that the normal rate returns.

The controls do not change. There is no menu, skill point, level-up screen or choice. A skill never takes control away, never slows the player and never blocks an action that works in the present game.

## Behaviour and numbers

### Points

Each skill is a whole number of points from 0 to 100,000. 1,000 points are 1%. Whole numbers are chosen so that small gains add up exactly and a save compares exactly. In formulas `L` is `points / 100000`, from 0 to 1.

A new player has 0 points in every skill. An existing save without this record also starts at 0. Starting at 0 is chosen because every effect below is then exactly the present game.

The displayed percentage is `floor(points / 1000)`.

### How practice raises a skill

|Skill|What counts|Gain|Points per unit|Practice from 0% to 100%|
|---|---|---|---|---|
|Strength|A punch, kick or other bare blow by the player that takes health from a standing resident|1% per 20 blows, from GTA V|50 per blow|2,000 blows|
|Strength|Walking with a two-handed load of at least half the player's lift limit|1% per 100 m, chosen: at 1.93 m/s this is 52 s, close to a minute at the gym|10 per m|10 km|
|Stamina|Running and swimming|1% per 175 m run or minute swum, from GTA V. `sprint-and-stamina` awards it|5.714 per m|17.5 km run|
|Swimming|Moving at the surface at 0.5 m/s or faster|1% per 60 s, chosen to match GTA V's stamina gain for swimming|16.667 per s|100 min|
|Lungs|Time underwater holding breath|2% per 60 s, from GTA V|33.333 per s|50 min|
|Climbing|Height gained by the player's own arms and legs on a ladder, wall, fence, tree, rope or ledge|1% per 25 m, chosen: two climbs of the PAC's 12.518 m wall give 25.036 m|40 per m|2,500 m|
|Stealth|Distance moved while sneaking|1% per 36.576 m, from GTA V's 40 yards|27.340 per m|3,658 m|
|Stealth|A completed stealth takedown|0.75%, from GTA V's 1.5% for two|750 each|134 takedowns|

Real use has no daily limit, as in GTA V.

These rules decide what does not count:

- A blow counts once, whatever number of zones it hurts. Its target must be a resident who was standing before the blow, its actor must be `player`, the cause must be `fist`, `kick`, `runningPunch` or `charged`, and the damage model must report health lost greater than 0. A person was standing before if the `resolved` event leaves them `standing`, or if the same batch has a `bodyStateChanged` event for them that starts from `standing`. A miss, a blocked blow with no loss, a wall, glass, furniture, a vehicle, an animal, a thrown object and a person already down give nothing. Animals are left out so that hurting them is never a way to train.
- A blow in a sport bout counts in the same way, because the sport sends it through the same damage model. A punching bag is training, described below.
- Worn bags do not count as a carried load, so a full backpack is not free strength.
- Standing still, being carried by a current, riding a lift, bus, car or bike, falling, and being moved by a script or fast travel give nothing.
- The 1 s surface dive that exists today, `Walker.dive`, is not time underwater. It counts as swimming at the surface. Lungs gain nothing until `diving-and-breath` reports real dives.
- Climbing down gives nothing. A mantle counts the height between the feet at the grab and the ledge, which today is 0.13 to 1.84 m, so 5 to 73 points. The jump before the grab does not count. A mantle that is cut short, for example by a fall, gives nothing.

A practice owner reports a running total for one session, not a gain. The service computes `floor(total × rate) − floor(previous total × rate)`. This makes a repeated or late report worth nothing and loses no fractions during a session. For example, reports of 1.0 s and then 2.0 s of swimming give floor(16.667) = 16 and floor(33.333) − 16 = 17. When a session ends, the fraction of a point that is left is dropped.

One report may add at most 2 s of time, 2 m of height or 12 m of distance. These limits are chosen to be just above the longest honest step: a slow frame, the 1.84 m of the highest mantle, or 2 s of running at 5.8 m/s, which is 11.6 m. A larger step is treated as a jump in position. It gives nothing, and the session continues from the new total.

### Training

A training session names a station and reports active seconds and form. Active means that the body is doing the exercise, not resting, waiting or adjusting the seat. Form is a number from 0 to 1 that the activity decides. An activity that does not judge form reports 1.

`gain = 1000 / 60 × active seconds × share × form`

The service adds up `active seconds × form` for the session and rounds down the running total, as for practice.

So a perfect minute gives 1%, chosen because San Andreas gym work is also several times faster than ordinary use, and because a minute is a reasonable length for one set in this game.

|Station kind|Skill and share|
|---|---|
|`treadmill`, `cycle`, `elliptical`, `stairClimber`|Stamina 1|
|`rower`|Stamina 0.5, strength 0.5|
|`weightRack`, `flatBench`, `handWeights`, `kettlebell`, `cable`, `bodyweight`|Strength 1|
|`punchBag`, `pads`|Strength 0.5, stamina 0.5|
|`climbingWall`|Climbing 1, only while the player's weight is on the wall|
|`poolLane`|Swimming 1|
|`underwaterLength`|Lungs 1|
|`yoga`, `footwork`|Stealth 0.5, chosen because balance and light feet help sneaking but are not sneaking|

An unknown kind is rejected with the reason `unknown-station`. The six names that `gymEquipment` in `src/fitness.ts` already uses, `treadmill`, `cycle`, `weightRack`, `flatBench`, `handWeights` and `cable`, keep their spelling.

**Daily limit.** Training can add at most 5,000 points (5%) to one skill on one Toronto calendar date. This is chosen. San Andreas stops at 20% per day, which would fill a skill in 5 days. At 5% a player needs at least 20 training days, which matches the wishlist's "visible fitness gains over weeks". At perfect form the limit arrives after 5 minutes of active work. The gain that reaches the limit is cut to fit. After that the station reply is `done-for-today`.

**Never both.** An activity reports a movement either as training or as practice. A lane swim at the PAC reports `poolLane`, and while that session is open the swimming sampler is off. If both arrive for the same skill at the same time, training is used and practice is ignored. Stamina is the same: while a `treadmill` session is open, `sprint-and-stamina` must not also award running distance.

### Getting it back

`peak` is the highest number of points the skill has ever had. While `points` is below `peak`, gains count double. With a base gain `g` and `room = peak − points`:

- If `2 × g ≤ room`, add `2 × g`.
- Otherwise add `room + g − ceil(room / 2)`.

At `room = 0` this adds `g`. At `room = 100` and `g = 50` it adds 100. At `room = 101` and `g = 60` it adds 101 + 60 − 51 = 110. Points never pass 100,000. The daily limit counts the base gain, so a returning player can recover up to 10% by training in one day.

### Losing it

A date is a day of use for a skill when that date's base gains, from practice and training together, reach 500 points. 500 is chosen: it is 10 landed blows, 30 s of swimming or 12.5 m of climbing, so a short outing is enough to keep a skill but a single punch is not. Base gains count towards this at 100% as well, even though the points cannot rise.

At each Toronto midnight that passes in play:

- `grace` is 21 days for strength and 7 days for the other five. Strength is longer because real strength lasts for about four weeks. Both numbers are chosen, and are shorter than life so that a player can notice them.
- `lost days = max(0, new day − max(old day, last use + grace))`.
- `points = max(points − 500 × lost days, peak − 10000, 0)`, but never higher than the points before the calculation.

The loss is 0.5% a day and never more than 10 points below the best. Both are chosen to be small, because the wishlist asks for "a little".

Worked example for strength at 50,000 points, last used on day 0: nothing changes through day 21, day 22 gives 49,500, and day 41 gives 50,000 − 20 × 500 = 40,000, which is the lowest it goes. The same skill from day 20 to day 25 in one skip loses 25 − max(20, 21) = 4 days, which is 2,000 points. For swimming the first loss is on day 8 and the last on day 27.

Skipped time counts. Today the game skips time for a course, a work shift, a delivery, a repair, rest at a clinic, and when the player chooses a time in the weather panel. Sleeping and prison have no skip yet. They will count when they use the same clock.

Time away from the game does not count. The game clock saves its own position and continues from there on the next load, whatever the real date is. So a load alone loses nothing. The real days away arrive later, all at once, when the player chooses Live in the weather panel, and the clock then sends a receipt with the reason `live`. For that receipt, move every last-use date and the saved day forward by the number of days skipped, and take nothing off. Do the same, in either direction, when the clock's day at load differs from the saved day. This happens only if one of the two records was lost or is older.

The feature subscribes to `game-clock` and compares `service.now().dayKey` with the saved day after each event and receipt. When the player has chosen a fixed time, that clock stands still, so no midnight passes.

### What each skill changes

Every formula gives the present value at `L = 0`.

|Effect|Formula|0%|50%|100%|
|---|---|---|---|---|
|Health taken by a blow|`floor(base × (200000 + points) / 200000)`, and a single bare jab is at most 29|20 for a jab|25|29|
|Push of a blow, a value for `melee-punching`; nothing pushes today|`base × (1 + 0.5 L)`|1.00|1.25|1.50|
|Limit on everything carried and worn|`20000 + floor(points / 5)` g|20 kg|30 kg|40 kg|
|Surface swimming speed, slow and fast, as the average of a stroke|`base × (1 + 0.2 L)`|2.75 and 4.65 m/s|3.025 and 5.115 m/s|3.30 and 5.58 m/s|
|Breath underwater|`15 + 25 L` s|15 s|27.5 s|40 s|
|Climbing speed|`base × (1 + 0.4 L)`|1.0|1.2|1.4|
|Stamina spent climbing|`base × (1 − 0.4 L)`|1.0|0.8|0.6|
|Time to pull up onto a ledge|`0.52 / (1 + 0.25 L)` s|0.520 s|0.462 s|0.416 s|
|Hearing range of a sneaking step|`base × (1 − 0.2 L)`|2.0 m|1.8 m|1.6 m|
|Sneaking speed|`base × (1 + 0.25 L)`|1.00|1.125|1.25|

Reasons for the values:

- **Blows.** GTA V says only that strength adds damage. Half again is chosen because it changes the number of blows without making any fight trivial.
- **The limit of 29.** The damage model puts a standing person on the ground for 2.4 s when one blow takes 30 or more, and calls that a severe injury. A jab must not do that at any strength, so it stops at 29. Kicks, running punches and charged punches already start at 30 or more and have no limit.
- **Lift.** 20 kg is today's limit, and it counts everything on the player. A new player already carries a 600 g backpack, a 120 g wallet and a 180 g phone, so the heaviest box is about 19.1 kg at 0%, 29.1 kg at 50% and 39.1 kg at 100%, and less with keys, cards or food. 40 kg is chosen as a heavy but believable load for one trained person walking with a box. The one-hand limits of 5 kg and 600 mm and the greatest length of 1,200 mm do not change, because they come from the size of a hand and a body.
- **Swimming.** 20% is chosen. A fast swim then averages 5.58 m/s, just below the 5.8 m/s run. The surface dive on Space is separate. Repeated without a pause it already averages about 6.8 m/s, by calculation from `src/physics.ts:583`, which is faster than running. The skill does not make it faster. `surface-swimming` decides whether that should stay.
- **Breath.** This is GTA V's own line: 15 s, plus 5 s for each 20%.
- **Climbing, ledges, sneaking and noise.** All are chosen. GTA V says only that they improve. `src/things/perception/senses.ts` measures the range in three dimensions from the listener's head, which is 1.58 m above the feet of a standing person, to a sound 0.1 m above the ground. The 1.48 m of height uses most of the range. On flat ground in dry weather, 2.0, 1.8 and 1.6 m therefore mean 1.35, 1.02 and 0.61 m along the ground. A range below 1.48 m would never be heard by a standing person, which is why the skill takes off only a fifth. Rain adds 2 to the cost, so in rain no sneaking step is heard, even at 0%.

GTA V also lets strength reduce the damage that the player takes. This item does not copy that, because the damage model's five-blow rule for the player is already accepted.

Jabs needed to bring a resident to 0 health, from `ceil(health / damage)`:

|Strength|Damage|60 health|80 health|100 health|
|---|---|---|---|---|
|0%|20|3|4|5|
|45%|24|3|4|5|
|50%|25|3|4|4|
|70%|27|3|3|4|
|90% to 100%|29|3|3|4|

The damage rises by 1 at every 10% from 10% to 90%. The hardest charged punch, 40 in the damage model today but with no control to throw it yet, takes 50 at 50% and 60 at 100%. That puts a 100-health person out in two instead of three, and a 60-health person out in one instead of two.

**Order of effects.** The skill gives the healthy, sober value first. Then the owner of drink, injury, food, cold, wet clothes or load applies its own factor. If a limit from an injury conflicts with a skill, the injury decides. If `melee-punching` chooses another base for a blow, the same formula applies to its base.

### Stamina is shared

`sprint-and-stamina` owns the stamina meter, the highest stamina, its recovery and the gain from running. Its wishlist entry says the ceiling rises with use, and `save-state` says that it saves lasting stamina training. This item must not keep a second number. It keeps only stamina's peak, last-use date and today's totals, and reaches the number through one connection:

```ts
interface StaminaTraining {
  read(): number                              // 0–100000 points
  adjust(delta: number): number               // whole points, returns the new value
  watch(fn: (e:{points:number, practised:number}) => void): () => void
}
```

`watch` reports running and swimming with the base gain in `practised`, even at 100%, and does not report calls to `adjust`. The service then marks use, raises the peak, and if the value is still below the peak calls `adjust` with the extra regained part. Gym work and loss also go through `adjust`. `sprint-and-stamina` is a dependency, so it is built before milestone 1 starts. If it was built without this connection, add it to that feature in milestone 1. That feature must not list `fitness-skills` in its own `requires`, because two features that require each other stop the game from starting. If that feature stores percent or another unit, convert inside the connection. What 100% stamina does to running is decided by `sprint-and-stamina` alone.

`src/recovery.ts` still has the old rule in which 60 s of running brings a notice and 90 s brings exhaustion. `sprint-and-stamina` replaces it. This item does not touch it.

### The row on screen

The service attaches one `status` publication through `hud-core-readouts`. It shows when a skill's shown percentage goes from 0% to 1% or crosses a whole multiple of 5% in either direction. The row has the skill's name, the current shown percentage and a bar. The bar's fraction is `floor(points / 1000) / 100`, the same number as the text, because the HUD also reads the fraction aloud as a percentage. The row is `ordinary` and `change`, so the HUD's own 3.2 s time applies.

The HUD drops a `change` row that is published while it is suppressed, still answers `true`, and ignores a row that is the same as the one before. So the service keeps its own queue. It publishes only while `read().suppressed` is false, calls `clear` before each new row, and puts a row back in the queue if suppression begins during its 3.2 s.

- If several skills cross together, rows follow each other in the order stamina, strength, swimming, lungs, climbing, stealth. A waiting row for the same skill is replaced by the newer value. At most six wait.
- A gain of more than one step shows one row with the final value.
- If a value moves back and forth across a multiple on the same date, the second and later crossings of that multiple are not shown.
- The "done" row shows once for each skill and date. It goes before waiting percentages.
- Rows wait while the HUD is suppressed for a cutscene or photo, and are dropped if they are more than 60 s old. 60 s is chosen because an older row no longer relates to what the player did.

Add these messages in English and French in `src/things/fitness-skills/messages.ts`, and join them to the list in `src/things/localized-text-system/messages.ts`, as `hud-core-readouts` does. Each ID is `fitness-skills.skill.` or `fitness-skills.row.` and the key. The French is not yet reviewed by a French speaker. Say so in the report if nobody can review it.

|Key|en-CA|fr-CA|
|---|---|---|
|`stamina`|Stamina|Endurance|
|`strength`|Strength|Force|
|`swimming`|Swimming|Natation|
|`lungs`|Lungs|Souffle|
|`climbing`|Climbing|Escalade|
|`stealth`|Stealth|Discrétion|
|`percent`|`{percent}`, with the text system's `percent` format|The same|
|`done`|Done today|Fini auj.|

The name goes in the row's `name` and the percentage or `done` in its `value`. The panel is narrow. With a bar, about 144 px is left for name and value on a desktop and about 62 px in the touch layout. When both do not fit, `strip.ts` shows "›" in place of the name and keeps the whole text for screen readers and for the wallet review. That rule stays. The "done" row has no bar, which leaves about 176 px on a desktop. These widths come from the code, and the drawn text has not been measured.

## States and edge cases

- **Not ready.** Until the feature starts, and in tests that never start it, `bodySkills(player)` returns the 0% values. Nothing waits for it.
- **The feature fails to start.** An error thrown in any feature's `setup` stops every feature and the game does not open. So `setup` must catch a refused HUD row and a missing or failing stamina connection, report each once, and go on without it. An error in `update` stops only this feature until the page reloads, and `bodySkills` then returns the 0% values.
- **Strength changes in the middle of an action.** A blow reads strength at contact. A lift reads it when the hands close. A mantle fixes its length at the grab. A dive fixes its breath at the start and does not change until the player has surfaced.
- **A skill falls while the player holds a heavy load.** Nothing is dropped. The lower limit applies only to a change that makes the carried total greater. Putting down, moving between hands and pockets, eating and spending cash always work. Taking anything more, even a 5 g card or a coffee, is refused with `carried` until the load is below the limit, just as at 20 kg today.
- **An old save has a load over 20 kg.** The record is checked against 40 kg, so it loads. See Interfaces for why this matters.
- **The player dies, faints or is arrested.** Points stay. An open session ends and keeps what was already reported.
- **A session is left without an end.** Teleport, fast travel, entering a vehicle, unloading a room or stopping the owner ends it. A later report for that session returns `ended`.
- **A session total goes down.** The report is rejected with `stale`, and nothing changes.
- **A wrong value.** NaN, infinity, a negative number, an unknown skill or a form outside 0 to 1 is rejected with `invalid`. The service never throws at a caller in play.
- **Midnight during training.** The gain belongs to the date on which it is reported. The new date has a new 5% limit.
- **Clock moves backward.** Daylight saving moves the hour, not the date, so nothing changes. The clock itself never goes back to an earlier date.
- **The player is at 100%.** Gains are thrown away, but use is recorded, so the skill does not fall.
- **Pause.** The game sends no reports while paused, and the clock does not pass midnight.
- **Two tabs.** `save-state` decides which tab may write. The other tab plays on, and its progress is not saved.
- **No storage, a damaged record or a record from a newer version.** `save-state` keeps the old bytes and the feature runs from 0 in memory. Progress in that session is not saved.
- **A listener throws.** It is removed and reported once. The gain stands, and the other listeners still run.
- **A resident trains.** This record is only for the player. Residents keep their own `skill` values in `resident-model`, and `sports-rules` will own their results.

## Interfaces

Code goes in `src/things/fitness-skills/` and tools in `tools/things/fitness-skills/`. There are no assets.

### For systems that need a value

`src/things/fitness-skills/body.ts` exports `bodySkills(player)`. It imports no game system, so physics, encounters and inventory can use it without a loop of dependencies. It looks the player up in a `WeakMap`, as `player-controller` does, and returns the 0% values when it finds nothing. The object is updated in place, so reading it each frame makes no garbage.

```ts
type Skill = 'stamina'|'strength'|'swimming'|'lungs'|'climbing'|'stealth'
interface BodySkills {
  level(skill: Skill): number                 // 0–1
  blow(base: number, jab: boolean): {dose: number, push: number}
  readonly liftLimit: number                  // g
  readonly swim: number                       // 1–1.2
  readonly breath: number                     // s
  readonly climb: number                      // 1–1.4
  readonly climbCost: number                  // 1–0.6
  readonly mantle: number                     // s
  readonly sneakNoise: number                 // 1–0.8
  readonly sneakSpeed: number                 // 1–1.25
}
```

`blow` returns the same object each time, so a caller must read it at once and not keep it.

`body.ts` also exports `carryLimit(player)` for the inventory. Until the feature has started for the first time it returns 40,000, so nothing done during start-up is refused. After that it returns `liftLimit`, or 20,000 if the feature has stopped.

### For systems that report

```ts
type Result = {gained: number, reason?: 'invalid'|'stale'|'jump'|'ended'|'full'|'done-for-today'|'unknown-station'}
practise(kind: 'carry'|'swim'|'underwater'|'climb'|'sneak', session: string, total: number): Result
takedown(id: string): Result
train(session: string, station: string, place: string, activeSeconds: number, form: number): Result
end(session: string): void
read(): Readonly<Record<Skill, {points, peak, last, trainedToday}>>
watch(signal: AbortSignal, fn: (e:{skill, before, after, cause:'practice'|'training'|'loss'}) => void): void
```

`gained` is the change after doubling, and `form` applies to the seconds added by that report. For a station with two skills `gained` is the sum. `done-for-today` is returned only when all of its skills are at the limit. A takedown ID is accepted once. The last 64 IDs are remembered in memory, which is chosen because takedowns take seconds each and a repeated message arrives at once.

The feature requires `save-state`, `game-clock`, `damage-model`, `hud-core-readouts`, `localized-text-system`, `inventory-and-ownership` and `sprint-and-stamina`. An unknown name in `requires` stops every feature from starting, so check the generated feature list for the exact ID of `sprint-and-stamina` before adding it. The harness fixture and `walk.fitness` exist only with `?qa`. `melee-punching` is not in the list. It reads `bodySkills`, and this feature hears its blows through the damage model.

### Code to change

|Present code|Change|
|---|---|
|`hit` in `src/connections.ts:844` and `strike` in `src/encounters.ts:125`|`hit` has the player, so it reads `blow(20, true).dose` for a bare blow and passes it to `strike` in a new last argument. `strike` adds `dose` to the details of the `fist` contact when it differs from 20, and leaves it out at 20, so present records stay identical. Thrown objects use the cause `impact` and do not change. The other caller, `src/cabins.ts:248`, pulls a driver out without a blow and does not change. If `melee-punching` has replaced this call, change its call instead|
|`solidStrike` in `src/connections.ts`|No change. Walls, glass, furniture and vehicles still take 20, so the damage model's repair costs stay as accepted|
|`graph.ts:114` in `inventory-and-ownership`|The check of 20,000 g becomes 40,000 g for the actor `player` and stays 20,000 g for all others|
|`createInventory` and `stage` in `inventory-and-ownership/index.ts`|`createInventory` takes one more optional argument, a function that gives the player's limit in grams. Without it the limit is 20,000. In `stage`, after `graph(next)`, refuse with the present reason `carried` when `fresh.carried` for `player` is greater than `index.carried` and above that limit. Skip the rule while a saved journal is replayed and in every `reconcile`, which repeats changes that were already accepted. `stage` does not know about either today, so `execute` must pass it its `replay` value. `city.ts` calls it at start-up and after a failed save|
|`inventory-and-ownership/thing.ts:140`|Pass `() => carryLimit(ctx.player)` for the real inventory. The isolated one at line 97 gets no function, so it keeps 20,000 g unless a test passes one|
|`qa-loads.ts:42` in `held-props-and-grips` and `tools/things/inventory-and-ownership/cases.mjs:34`|Both call `createInventory` without a limit, and both expect 20,000 g to be lifted and 20,001 g to be refused. They stay as they are and must still pass. Add 40,000 and 40,001 g with a limit of 40,000 to `cases.mjs`|
|`waterSpeed` in `src/physics.ts:583`|Multiply the 4.65 and 2.75 m/s branch by `swim`. The dive arc keeps its speed. `surface-swimming` takes this over when it replaces the line|
|The mantle: `src/physics.ts:504` and `:560`, `src/life.ts:559`, `src/things/player-controller/step.ts:99`|A mantle begins in two places: `Walker.grab` at `:504`, and `step.ts:99`, which takes a grip from `jump-and-landing`. Both store the length from `mantle` on the mantle object as an optional `seconds`. The movement at `:560` and the body pose at `life.ts:559` divide by `seconds ?? 0.52` in place of 0.52. If only the movement changed, the arms would still be reaching when the body had arrived. `ledge-grab-and-mantle` takes this over later|

The inventory order matters. Inventory starts before this feature, replays its whole saved journal through `graph`, and then settles any sale that was not confirmed. If the current limit were used there, a player who lifted 35 kg and saved would have the whole inventory record refused at the next load, because the skill is not yet known. The fixed 40 kg check avoids this. The specs for `inventory-and-ownership`, `held-props-and-grips` and `pick-up-and-hold` state 20,000 g. This item replaces that number for the player only.

### Who reports and who reads

|Item|Reports|Reads|
|---|---|---|
|`damage-model`|Its `resolved` events. This feature subscribes and never applies damage from inside the listener, which the model forbids|Nothing|
|`melee-punching`|Nothing directly|`blow`, with `jab` true for one uncharged punch. It uses `push` for stagger|
|`sprint-and-stamina`|Running and swimming through `StaminaTraining`|Nothing|
|`carry-heavy-objects`|`carry`|`liftLimit`. The load divided by the limit sets how far the body leans, how slowly it walks and how fast stamina goes, so the same 20 kg box looks heavy at 0% and easy at 100%|
|`carry-people-and-animals`|`carry`|`level('strength')`. An adult is heavier than 40 kg, so that item decides its own rule|
|`surface-swimming`|`swim`. Until it exists, this feature samples `Walker.swimming` and speed|`swim`|
|`diving-and-breath`|`underwater`|`breath`|
|`ladder-climbing`, `fence-climbing`, `tree-climbing`, `ledge-grab-and-mantle`|`climb`. Until the last exists, this feature samples `Walker.mantle`|`climb`, `climbCost`, `mantle`|
|`crouch-and-sneak`, `noise-and-visibility-profile`|`sneak`|`sneakNoise` multiplies the 2 m range of perception's `quietStep`, passed as the sound's own range `R`. `sneakSpeed`. Nothing makes a `quietStep` today|
|`sneak-takedown`, `pickpocket-and-snatch`|`takedown`|`level('stealth')`|
|`gym-equipment`, `sport-gym-workouts`, `sport-martial-arts-boxing`, `sport-yoga`, `sport-swimming-lanes`, `sport-rock-climbing`, `outdoor-fitness-equipment`|`train`|`level` for the weight on the bar|
|`activity-proficiency`|Nothing|Watches for changes. It owns skills of knowledge and craft. A sport uses both|
|`stats-and-skills-screen`|Nothing|`read` and `watch`|
|`exertion-feedback`|Nothing|`level`, for breath and sweat|

Of these, only `damage-model` exists today, and `sprint-and-stamina` and `melee-punching` will be built before this item. Until the others exist, their reports and values are only tested, and the game shows no effect from them. Each other item connects in its own work if it is built later. The audit in milestone 5 finds any that forgot.

### Saving

The record is `fitness-skills`, version 1:

```json
{"day":20806,"skills":{"strength":{"points":25050,"peak":25050,"last":20806}},
 "today":{"strength":{"used":1050,"trained":1000}}}
```

`skills` always holds all six. Stamina has `peak` and `last` and no `points`. `today` belongs to `day` and is emptied when the day changes. A valid record has whole numbers with `max(peak − 10000, 0) ≤ points ≤ peak ≤ 100000`, `last ≤ day` and `0 ≤ trained ≤ 5000`. If stamina's own number is above its saved peak, the peak is raised to it.

Ask for a checkpoint when a shown percentage changes and after a day of loss. The host saves the rest when the page closes. A crash can therefore lose less than 1% of each skill.

### Test control

With `?qa` on a local address, milestone 1 adds `walk.fitness` with `reset()`, `read()`, `set(skill, points)`, which also sets the peak and marks today as used, `practise`, `takedown`, `train`, `end`, and `days(n)`, which runs the midnight rule `n` times without moving the game clock. It does not exist in the public game. Milestone 1 also registers a capture fixture called `fitness-skills` with `registerCapture`. Its parameters are the points of each skill to set before the first tick, and its observation is `read()`.

## Coverage

The rules apply to the player everywhere on the map, indoors and out, by day and night and in all weather. No place is written into the code, so a blow in Kitchener will count as much as one on campus. The playable map does not reach Kitchener today. It ends about 1.3 km from campus, so everything in Kitchener waits for the map to grow.

Training must work at every station that another item makes usable:

- **Campus.** The CIF Fitness Centre has weight racks, benches, treadmills, cycles, cables and hand weights in `src/fitness.ts`. The PAC has a fitness centre on two levels, a climbing wall and a pool. There are also fitness rooms in room 1606 of `src/health-hallman.ts` and in the St. Jerome's residence. The WMRC has a pool and an activity court, but no exercise machines.
- **City.** The private gyms, city recreation centres, YMCA branches, Grand River Rocks and pools of Waterloo and Kitchener, including the 10 fitness centres found in the map data and the rest of the wishlist's 27. All 10, and Grand River Rocks, are outside the playable map today, so the audit lists them as waiting for the map.
- **Other.** Outdoor fitness equipment, apartment gyms and home equipment.

The equipment stands in the campus rooms today but none of it can be used. `gym-equipment` and the sport items give it actions and animations. This item does not add a temporary button to it. Until those items are built, a player raises strength by fighting, swimming in Silver Lake, the only water that can be swum in today, and climbing by pulling up onto ledges. `train` is checked with test sessions. The same is true of heavy loads: the inventory can hold a heavy box, but the game has no model for one and no control to lift one until `pick-up-and-hold` and `carry-heavy-objects` are built.

`tools/things/fitness-skills/audit.mjs` lists every source of practice and every station kind with its owner, and the places in each city. Each row is `connected`, or `waiting` with the ID of the item that is not built or the word `map`. A built item that is not connected is an error. A station kind placed in the world and missing from the table is an error. The file is rerun when any of those items is accepted.

## Art direction

This item has no model, texture, light, sound or animation of its own. Its cost is 0 triangles, 0 draw calls and 0 texture bytes. The only thing to see is the existing status row of `hud-core-readouts`, with that item's font, colours, spacing and text sizes, in English and French. The bar uses the row's own fraction style. Do not add an icon, a flash, a burst or a level-up picture. Visible changes to the body, such as larger arms, belong to `human-body-generator` and `sport-gym-workouts`, which may read `level('strength')`.

## Milestones

```json
[
  {"title":"Six skills that grow from landed blows and are saved","goal":"Store the six skills and share stamina with sprint-and-stamina through one connection. Landed punches raise strength by 1% per 20. The status row shows growth in English and French, the record survives a reload, and the test control works. No effect on play yet."},
  {"title":"A stronger player hits harder and lifts more","goal":"Strength raises the damage of blows and the player's carried limit from 20 to 40 kg. A 100-health resident falls on the fourth jab at 50%. Heavy loads survive a reload and are never dropped when strength falls. The push value is ready for melee-punching. At 0% every present result is unchanged."},
  {"title":"Swimming, lungs, climbing and stealth","goal":"Swimming in Silver Lake and pulling up onto ledges raise their skills and become faster. Diving, ladders and sneaking have tested reports and values, and are connected where those features exist."},
  {"title":"Training, the daily limit and loss without use","goal":"Every station kind trains the right skills at 1% per active minute, up to 5% per skill per day. Unused skills fall slowly after a grace period to at most 10 points below their best and come back twice as fast. Skipped game time counts and time away, including the jump back to Live, does not."},
  {"title":"Every source across Waterloo and Kitchener, audited","goal":"Connect every built activity, gym, pool and climbing place that the playable map reaches, and list the rest, including Kitchener, as waiting. The audit has no unconnected item, a long session stays within the performance limits, and the whole path from a new player to 100% is checked."}
]
```

## Acceptance checks

No check below has been run. This spec was written by reading the code and data. The places marked "reported" are used by other specs that say they were reached in the running game. Nobody has confirmed them for this spec.

**Shared setup.** Use the capture harness with `?qa` in desktop Chrome on the Mac mini at 960 × 540, scale 1. Set the case's `when` to `2026-12-19T12:00:00-05:00` and its seed to 12345. Replacing `Date.now` alone does not change the game's date, because the game clock keeps its own time. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()`, await `walk.streaming.drain()`, then call `walk.fitness.reset()`. Weather is Clear. In the harness the clock is pinned, so waiting never passes midnight. To pass it, call `walk.clockQA.unpin()`, then `walk.city.waitUntil(dayKey × 1440 + minute, 'test')`, where 2026-12-19 is day 20,806. A course check has its own date and seed, given below.

**Places.**

- F, Arts Quad, reported, and used by `tests/play.mjs`: `walk.go(45.899, 42.648, 5.341593, 0.22)`. Alex, resident 100064, stands 0.83 m in front with 100 health. A click in the middle of the picture hits him.
- FW, the wide view of F: the player as in F, with an independent camera 6 m above and 9 m south of the player, aimed at the player's chest.
- W, Silver Lake: `walk.go(1075.7175, 397.1314, -2.540395, 0.18)`, the start of the `lake-return` route in `movement-test-courses`. The lake outline in `campus.json` begins 2 m ahead, and the line ahead stays in the water for at least 60 m. The water is deep enough for a full stroke from about 3.1 m. The wide camera is at (1070.7, 1.2 up, 400.1), aimed at (1077, −5 up, 399.6), as in the course. The lake does not freeze in the game.
- G, a ledge: the case `slc-ledge` that `courses()` returns in `tools/things/movement-test-courses/routes.mjs`, with the `fitness-skills` fixture added. The course puts a test rim 1.18 m above the ground at the SLC, and it refuses any other date or seed. So keep its own `when`, 2026-06-16T12:00:00-04:00, its seed 138 and its 640 × 400 view. Its wide camera is about 5 m from the rim.
- P, Waterloo Park, reported: `walk.go(388.976, 421.801, 1.570796, 0.2)`.
- E, the east side, reported: `walk.go(1404, 415, 0, 0.17)`.
- K, downtown Kitchener: `walk.go(3840, 2050, 0, 0.17)`. This point is outside the playable map, so today the call fails with "Unavailable destination". Until the map reaches it, K is checked by its row in the audit, `waiting` for `map`.

1. **Milestone 1, normal view.** At F, set strength to 950 points and click once. Between 0.133 and 0.320 s one blow lands, strength becomes 1,000 and the row shows "Strength", or "›" if the name does not fit, and "1%". Capture the player view at 1 s. The row does not cover the health bar, the hand row or the aim point. At 3.1 s after it appears it is still there, and at 3.3 s it is gone.
2. **Milestone 1, wide view.** Capture the same blow from FW with strength at 0 and at 950. The two sets of pictures show the same punch, reaction and distance. Only the player readout differs.
3. **Milestone 1, what does not count.** At F, turn away from Alex and punch the air. Strength stays 0. In a Node test over `DamageModel`, send the contact that `solidStrike` sends for a wall and for a car, one blow to a resident who is already down, and one thrown object with the cause `impact`. Strength stays 0. One blow that gives several events from one contact adds 50, not more. 19 landed blows give 950 points and 0%, and 20 give 1,000 and 1%.
4. **Milestone 1, stamina.** With the finished `sprint-and-stamina`, run 175 m on the paths around F. Turning is allowed, and the distance is the sum of the horizontal steps. Its number and `read().stamina` both rise by 1,000 ± 6, which is one metre. Search both saved records. Only the record of `sprint-and-stamina` holds the points.
5. **Milestone 1, saving.** Set 25,050 points of strength, reload and read 25,050. Test an empty, unavailable, conflicting, damaged and newer record with the `save-state` fixtures. Protected bytes do not change and play continues from 0. In a separate start, make the HUD refuse the row and then make the stamina connection fail. The game still opens, and each fault is reported once. Test `practise` with NaN, −1, a repeated total, a smaller total and a step of 13 m. The reasons are `invalid`, `invalid`, none with a gain of 0, `stale` and `jump`.
6. **Milestone 1, languages and small screens.** Show all six names with "100%", and the "done" row, in English and French at 960 × 540 and in the touch layout at 844 × 390. The value is never cut. Where the name does not fit, the row shows "›", and the row's accessible text has the whole name and value. No row covers a control. Report which names are drawn in full in each layout. Suppress the HUD, cause two rows, and wait 10 s. After release both rows appear in order.
7. **Milestone 2, blows.** In a Node test over `DamageModel`, count the jabs that bring 60, 80 and 100 health to 0 at each strength in the table. Every cell matches. At 100% one jab takes 29 and the target stays standing. A charged base of 40 takes 60 at 100% and puts a 60-health person out. `push` is 1, 1.25 and 1.5 at 0, 50% and 100%, and nothing in the game uses it unless `melee-punching` does.
8. **Milestone 2, a real fight.** At F with 0% strength, click four times 0.5 s apart. Alex answers fight, fight, fight and run, as today, with 20 health left. `character(100064)` gives him stamina 5 and resolve 0.567, so he fights until his fourth hit. Reset, set strength to 50,000 and repeat. After the fourth landed blow he has 0 health and is on the ground unconscious. If he moves out of reach, step to him again and keep counting landed blows. Record both fights from the player view and FW. Nothing slides, and the two punches have the same timing.
9. **Milestone 2, lifting.** In a Node test, create an inventory with a limit function and a box of 400 × 400 × 400 mm, and give the player nothing else. At a limit of 20,000 g, 20,000 g is lifted and 20,001 g is refused with `carried`. At 30,000 g, 30,000 g is lifted and 30,001 g is refused. At 40,000 g, 40,000 g is lifted and 40,001 g is refused. A one-hand lift still stops at 5,000 g. A resident still stops at 20,000 g with the player's limit at 40,000 g. Then, at F in the game, add boxes with `walk.inventoryQA.seed` and lift them with a `hold` change through `walk.inventoryQA.command`. First read the total the player already carries. By the code it is 900 g, for the backpack, wallet and phone. If the reading differs, use the limit minus the reading in place of the box masses here. With 900 g, a 19,100 g box is lifted at 0% and a 19,101 g box is refused. At 50% the numbers are 29,100 and 29,101 g. The box has no model yet, so this part reads `walk.inventoryQA.service` and is not a picture.
10. **Milestone 2, a load and a weaker body.** At F in the game, set strength to 100,000 and lift a seeded box of 35,000 g, which makes 35,900 g with the starting items. Save and reload. The box is still held, and all other items are present. Set strength to 0. The box stays in the hands. Moving the wallet, spending cash and putting the box down all work. Taking a 5 g card while the box is held is refused with `carried`. After the box is put down, lifting it again is refused.
11. **Milestone 2, unchanged at 0%.** Run `tests/encounters.test.mjs`, `tests/damage-model.test.mjs`, `tests/inventory-and-ownership.test.mjs` and the satchel fight in `tests/play.mjs`. Also run the cases in `tools/things/inventory-and-ownership/cases.mjs` and the load limits of `held-props-and-grips`. All pass without changed expectations.
12. **Milestone 3, swimming.** At W, hold W for 6 s of game time with swimming at 0 and again at 100,000. The first 2 m are on the shore. Take the average horizontal speed over the last whole stroke, which is π of `swimPhase`. A calculation with the formulas in `physics.ts` gives 2.75 and 3.30 m/s, a ratio of 1.20. Accept 1.20 ± 0.02. Repeat with Shift. The calculation gives 4.65 and 5.58 m/s, and the average stays below 5.8 m/s. In every run the arms, kick, splash and wake stay joined to the body. Capture the player view and the wide view. Then hold S, and the player is ashore within 15 s.
13. **Milestone 3, swimming practice.** At W from 0, swim until `Walker.swimming` with speed of at least 0.5 m/s has been true for 6.0 s. The gain is 100 ± 2. Float still for 6 s. The gain is 0. Use the surface dive once. It adds only swimming time, and lungs stay at 0.
14. **Milestone 3, ledges.** At G, run the course with climbing at 0 and at 100,000. The time from owner `climb` to owner `walker` is 63 ± 1 steps of 1/120 s at 0%, as `assert-route.mjs` already requires, and 50 ± 1 at 100%, from 0.416 × 120 = 49.9. In both runs the body pose ends its reach when the movement ends. The end position is the same to 1 mm, both hands meet the rim, and no foot goes through it. The gain is `floor(40 × (top − feet at the grab))`. The player grabs during a jump, about 0.26 m up by calculation, so expect about 36 points and not 47. Capture the player and wide views. Then run `movement-test-courses` unchanged at 0%.
15. **Milestone 3, values for other items.** In a Node test, compare all fields of `bodySkills` at 0, 1, 25,000, 50,000, 99,999 and 100,000 points with the formulas. Breath is 15, 27.5 and 40 s at 0, 50% and 100%. 60 s underwater gives 2,000 points, 25 m climbed gives 1,000, 36.576 m sneaked gives 1,000 and two takedowns give 1,500. A repeated takedown ID gives nothing. Send a `quietStep` 0.1 m above the ground with ranges of 2.0, 1.8 and 1.6 m to the hearing test in `perception`, on flat ground in dry weather with a standing listener and no background noise. It is heard at 1.3, 1.0 and 0.6 m along the ground and not at 1.4, 1.1 and 0.7 m. For each consumer that exists by now, repeat its own basic check at 0% and 100% in the running game.
16. **Milestone 4, training.** For every row of the station table, train 60 s at form 1 and at form 0.5. The gains are 1,000 and 500 times the share. An unknown station is rejected. Train strength for 301 s from 0. The result is exactly 5,000, the reply is `done-for-today`, and one "done" row is shown. Fight after that and strength still rises. On the next date training works again.
17. **Milestone 4, loss.** From strength 50,000 used on day 0, call `days`. Day 21 gives 50,000, day 22 gives 49,500, day 41 gives 40,000 and day 60 gives 40,000. From swimming 40,000, day 7 gives 40,000, day 8 gives 39,500, day 17 gives 35,000 and day 21 gives 33,000. Exactly two rows are shown, for 39% on day 8 and for 34% on day 18. Unpin the clock, skip five days at once with `walk.city.waitUntil`, and compare with five separate one-day skips. Results are equal.
18. **Milestone 4, coming back.** From 40,000 with a peak of 50,000, 100 landed blows give exactly 50,000, and the next one gives 50,050. Test the three examples under "Getting it back". Nine blows on one date do not reset the grace period and ten do.
19. **Milestone 4, time away.** Set strength to 50,000 and save. Load again with the case's `when` 40 days later. The game clock is still on 19 December and nothing changes. Then choose Live with `walk.waterloo.select()`. The clock jumps 40 days with the reason `live`. Strength is still 50,000, its last use is 40 days later than before, and the grace period continues from where it was. A 40-day `waitUntil` from the same save takes 40 − 21 = 19 days, or 9,500 points. Load once with the clock's record removed and `when` 40 days earlier. Again nothing is lost. Unpin the clock, train for 60 s before midnight, call `waitUntil` for 00:01 and train for 60 s more. Each date has 1,000 points of training.
20. **Milestone 5, coverage.** Run the audit. No built item is unconnected, and Kitchener and every place outside the playable map are listed as `waiting`. At F, P and E, stand 0.83 m from the nearest resident in `walk.crowd.selected` who is standing and not in a seat, land one blow and confirm 50 points. If nobody is within 45 m at P or E after 60 s of game time, report that. Repeat at K when the map reaches it. Then use one real station in the CIF, one in the PAC, one private gym in each city, one pool, one climbing wall and one outdoor station, for each that exists and can be reached by now. Report every place that is still waiting and what it waits for. Look at each from the player camera: the row appears during the exercise and never hides its controls.
21. **Milestone 5, the whole path.** In a Node test, give each skill one 5-minute training session on every second game day. All six reach 100% on the 20th training day, which is day 39 if the first is day 1. Then stop. 27 days after the last session the five short-grace skills are at 90% and strength is at 97%, because 27 − 21 = 6 days × 0.5% = 3%.
22. **Milestone 5, performance.** On the Mac mini at 960 × 540, compare F with the feature on and off for 60 s each. Draw calls, triangles and texture memory are the same. Outside the harness, which replaces `performance.now`, time 1,000 idle updates in a batch. The average is at most 0.02 ms, and one midnight with all six skills takes at most 1 ms. Both limits are chosen so that the feature cannot be noticed in a 16.7 ms frame. After 10,000 reports the number of listeners, sessions and remembered IDs is the same as after 100.

## Out of scope

- The stamina meter, sprint speed, recovery and tiredness: `sprint-and-stamina` and `exertion-feedback`.
- Punch animations, combos, blocking and stagger: `melee-punching` and `block-and-dodge`.
- Swimming strokes, breath meter and drowning: `surface-swimming` and `diving-and-breath`.
- The crouched walk, noise in general, takedowns and stealing: `crouch-and-sneak`, `noise-and-visibility-profile`, `sneak-takedown` and `pickpocket-and-snatch`.
- Ladders, fences, trees and new ledges: their own items.
- The look and gait of a carried load, and two people carrying: `carry-heavy-objects`.
- Gym rooms, machines, classes, opening hours, memberships, spotters and form: `gym-equipment`, `fitness-centre-interiors` and the sport items.
- A visible change in the player's build: `human-body-generator` and `sport-gym-workouts`.
- Driving, cooking, music, sport technique and other learned skills: `activity-proficiency`.
- The list of all skills: `stats-and-skills-screen`.
- Weight gain, diet, hunger and starvation. The direction page says the player never has to manage these.
- Skills for residents.
