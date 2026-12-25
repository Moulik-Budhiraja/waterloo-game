# Pickpocketing and bag snatching

## Summary

The player can walk up behind anyone in Waterloo or Kitchener, hold the interact control and slide a hand into a pocket or bag for up to four seconds. How soon the victim feels it depends on their attention, the crowd, and the player's steadiness and skill. A running player can press the same control while passing someone to tear a bag, phone or coffee out of their grip. The player gets the actual belonging that person was carrying, never a random reward. The victim may notice at once, seconds later or much later. Some chase the player and take their property back.

## References

Pages were read in December 2026. No footage was timed, so every timing here is chosen. The builder must count the intervals ending this section from footage before tuning.

**How other games do it**

- [How to pickpocket in Assassin's Creed Mirage](https://www.pcgamer.com/ac-mirage-how-to-pickpocket/), PC Gamer, 11 October 2023. A second press must land in a window that is smaller for alert targets. Take the short attempt and alertness, not the timing diamond: the direction page asks for no meters.
- [Tips for pickpocketing in Kingdom Come: Deliverance 2](https://www.thegamer.com/kingdom-come-deliverance-2-easy-pickpocketing-thievery-minigame-guide/), TheGamer, 2025, read only through its search extract. Take the hold and the choice to leave or reach deeper, not the loot wheel, which stops the world.
- [Picking apart Skyrim's pickpocketing](https://blog.alexbeals.com/posts/picking-apart-skyrims-pickpocketing), Alex Beals, 25 September 2026. The chance falls with value, weight and detection, rises for sleepers and is capped at 90%. Take the factors, not the hidden roll.
- [Random events in GTA V](https://gta.wiki/w/Random_Events_in_GTA_V), GTA Wiki, edited 3 December 2026. Take the pursuit on foot and the choice to return or keep a wallet.

**How it happens in life**

- [Theft of customers' personal property in cafés and bars](https://popcenter.asu.edu/content/theft-customers-personal-property-cafes-and-bars), Johnson and others, Problem-Oriented Policing guide 60, 2010. In London bars 89% of victims did not notice the theft and 35% found out only when about to leave. Take its two actions, dipping and snatching, and the late discovery.
- [Phone snatching](https://en.wikipedia.org/wiki/Phone_snatching), Wikipedia, undated. Take the absorbed victim and the chase that a thief who keeps moving will win.
- [Pickpocketing](https://en.wikipedia.org/wiki/Pickpocketing), Wikipedia, undated. Take the crowd factor.
- [Distraction theft in Kitchener](https://wrps.ca/news/police-issue-public-safety-reminder-following-distraction-theft-kitchener), Waterloo Regional Police, on an event of 23 July 2026. Victims usually realise after the thief has gone. Take the delayed discovery.

**The game's own files**

- [Noise and visibility](noise-and-visibility-profile.md), [inventory and ownership](inventory-and-ownership.md), [pick up and hold](pick-up-and-hold.md), [fight or flight](fight-or-flight-response.md), [shove and tackle](shove-and-tackle.md), [held props and grips](held-props-and-grips.md) and [perception](perception.md), and the code they name.
- The wishlist entries for `give-and-take-items` and `bags-and-carried-belongings`. Neither has a spec yet.

**Intervals still to count from footage.** (1) First arm movement to hand in the pocket, and hand out to arm at rest. (2) Hand jerked back to the victim facing the thief. (3) Snatch: first arm movement to contact, and contact to normal running arms. (4) Bag leaving the victim to their first running step.

## Player experience

I fall in behind a student on Ring Road until the prompt adds reaching into her pocket. I hold the control, and my fingers go into her back pocket. While I hold W I match her pace.

Half a second later the prompt reads "Wallet". If I let go now, it goes into my own pocket. She shifts her weight, starting to feel something. If I stay, her head turns, then she spins round and shouts.

Running is the loud way. I sprint past a man with a satchel, press as I come level, and the strap jerks off his arm. He chases me. If I keep running he drops back. If I stop, he pulls his bag back.

If I got away clean, nothing happens. A quarter of an hour later the victim stops and pats a pocket.

**A good version** lets me read the victim's body and decide when to stop, and the arm meets the pocket.

**A bad version** shows a bar filling up, freezes me in place, rolls a hidden die, or gives me $37 from a person who had no cash. It fails if talking from behind becomes harder, if every victim chases, or if someone I never touched accuses me.

## Behaviour and numbers

### Who can be robbed, and of what

Any conscious or sleeping resident with a visible body can be a target, with three chosen exceptions: children under 16, uniformed officers until `police-response` opts them in, and people inside a vehicle.

The things to take are read from the inventory at the press and again at the transfer: `held(victim)`, filtered by `place` because that list also holds nested units and a driver's car, and `contents(bag)` for a bag.

- Only units that exist can be found. This item never creates a unit or invents cash. Money moves only when the economy has tied it to the wallet that is taken.
- Units that are fixed, sealed or already gone are skipped.
- A unit carried for somebody else can be taken. The theft is recorded against its owner.
- A unit longer than 300 mm or heavier than 1,500 g cannot be drawn out of a pocket or worn bag (chosen). It leaves with the whole bag, or from a bag that is set down.
- Taking a wallet or bag takes everything inside it, because the inventory's `take` moves the whole tree.

|Place on the victim|Point from the body centre: right, up, back (m)|Hand used|Feel factor `L`|
|---|---|---|---|
|`pocket1`, the right back pocket, where wallets are today|0.10, 0.92, 0.13|right|1.0|
|`pocket2`, the left side pocket|−0.18, 0.92, 0.02|left|1.3|
|Bag worn on the back|0.00, 1.35, 0.28|right|0.6|
|Bag held or hung on the left arm|−0.37, 0.95, −0.12|left|0.6|
|Bag set down within 1.0 m of its owner|its opening|right|0.25|

All values are chosen, except that the left-arm bag position follows the wrist point (−0.37, 0.84, −0.12) in `src/satchels.ts`, with the opening 0.11 m above it. When `bags-and-carried-belongings` publishes a real opening for a bag, use that instead.

A seated person's `pocket1` cannot be reached, because they are sitting on it. Their `pocket2` and their bag can.

### When the reach is offered

The reach is offered when all of these are true. All limits are chosen.

- The player is on foot, on the ground, not running (speed at most 2.2 m/s), and both hands are empty. `can('pickup')` counts loaded hands but does not know left from right, and refuses while either is loaded.
- The player is behind the victim: the direction from victim to player is at least 90° away from the way the victim faces. Perception sees 55° to each side. For a sleeper any side is allowed.
- The horizontal distance from the player's shoulder to the point is at most 0.88 m, and their floors differ by at most 0.30 m.
- The player faces the point within 35°.
- The victim's notice stage is `unaware` or `noticing`.
- A line from the shoulder to the point is clear. Walls, glass, closed doors, counters and fences all block it. An open doorway does not.
- The victim has not caught the player in the last 10 game minutes, is not in an encounter, and is not being talked to by the player.

When several places are in reach, the one nearest the camera's aim wins, and ties go to the first row of the table.

The prompt shares the interact control with talking. Behind a person, **a tap still talks and a hold reaches**. The hold threshold is 0.25 s (chosen). While a reach is offered, the conversation opens on release instead of on press, at most 0.25 s later. From the front, or when a condition above fails, talking opens on press as it does today. A nearer seat, door, bag on the ground or vehicle offer has a higher priority than a reach and still wins. The label is "Talk · Hold: reach into pocket", or "bag" for a bag. It appears for people carrying nothing as well.

### The reach, on one timeline

Times are in seconds from the press. All are chosen.

|Time|What happens|
|---|---|
|0.00|Press. One victim and one place are fixed. Nothing is visible yet.|
|before 0.25|A release opens the conversation.|
|0.25|The hold crosses. The arm starts forward. The activity begins and `reach` is sent.|
|0.55|The fingers enter the opening and `touch` is sent. The feel level `F` starts to rise. This happens only if the hand is within 0.06 m of the opening.|
|pocket 1.05|The fingers close on the first thing in the pocket and the prompt names its kind.|
|bag 1.65|0.60 s after touch the zip or flap is open, and 0.50 s later the fingers close on the first thing.|
|each further 0.50|The fingers let go of that thing and close on the next.|
|4.55|The limit, 4.00 s after touch. The hand withdraws by itself with whatever it holds.|

**Release.** Letting go starts the withdrawal, which takes 0.25 s and ends when the hand leaves the opening. That instant is `clear`, and the unit changes hands then and at no other time. The hand needs 0.35 s more to stow the item, and then the arm is free.

**One item per reach.** The order inside a pocket or bag is lightest first, and equal weights are ordered by unit ID (chosen). A bag holding six things or more shows six at most, at 1.10, 1.60, 2.10, 2.60, 3.10 and 3.60 s after touch. If the fingers pass the last thing, they keep hold of it.

**An empty place.** The label reads "Empty" when the first thing would have been found. Release sends `empty` and creates no theft.

**Cancelling.** Jump, opening a menu, a hit on the player, or the start of a fall ends the reach. The hand comes out empty in 0.25 s. A left click also ends it, and the punch starts when the hand is out. Today a running `pickup` allows a punch or a menu only for the subtype `satchel` and a jump only for `cancel-on-move`, and `Connections.punch` keeps a click only while `satchels.move` is set. Milestone 1 extends each to `reach`. Interact does nothing until the arm is free.

**Moving with the victim.** The player is never locked. While the forward control is held during a reach, the walking pace is capped at `v + 1.5 × (d − d₀)` metres per second, limited to the range 0.05 to 1.93. Here `v` is the victim's speed, `d` the distance between the two bodies and `d₀` is 0.80 m, or 0.76 m for a bag on the left arm. At `v` = 1.2 and `d` = 0.90 the cap is 1.35 m/s. This uses `Walker.pace`, with three limits from the code. `Recovery.limit` resets `pace` to infinity in every physics step, so the cap must be applied there. A `pace` of exactly 0 divides zero by zero when the player is still, hence the 0.05. A finite `pace` also clears the jump input, so the jump that cancels a reach is read before `Walker.tick`. Releasing the control stops the player. Turning the camera is free.

**Losing the pocket.** The reach breaks when the shoulder is more than 0.96 m from the point, when the player leaves the rear 90°, or when the line is blocked. The hand comes out empty in 0.25 s, 0.20 is added to `F`, and `broken` is sent.

**Leaning.** The upper body leans by the shoulder distance minus 0.52 m, between 0 and 0.36 m. For the back pocket at `d` = 0.80 the shoulder is 0.67 m away, so the lean is 0.15 m and the arm spans √(0.52² + 0.46² + 0.08²) = 0.70 m.

### How the victim feels it

The feel level `F` starts at 0 at `touch`. While the hand is inside it rises every second by

`r = 0.90 × L × A × N × C × S × M`

During the withdrawal it rises at half that rate. The victim catches the player when `F` reaches their threshold `H`.

|Factor|Value (all chosen)|
|---|---|
|`L`, place|From the table above|
|`A`, attention|0.4 asleep. 0.7 when absorbed in a phone, a conversation, a meal or a performance. 1.0 walking. 1.2 standing or sitting with nothing to do|
|`N`, notice stage|1.0 for `unaware`, 1.25 for `noticing`|
|`C`, crowding|`1 − 0.10 × n`, where `n` is the number of other people within 1.5 m of the victim, counted up to 4. The range is 1.0 to 0.6|
|`S`, skill|`1 − 0.4 × s`, where `s` is stealth skill from 0 to 1|
|`M`, steadiness|`1 + min(1, u ÷ 0.6)`, where `u` is the player's speed relative to the victim in m/s|
|`H`, the person|0.80 to 1.20, drawn once per person per game day from a seed of their resident ID and the date|

There is no other chance in the attempt.

|Case|`r` per second|`F` when the first item is clear|Result|
|---|---|---|---|
|Lone walker, back pocket, steady, unskilled|0.90|0.90 × (0.50 + 0.125) = 0.5625|Taken, victim uneasy|
|Same, absorbed in a phone|0.63|0.394|Taken, clean unless `H` is below 0.788, so always clean|
|Idle person who is `noticing`, back pocket|1.35|0.844|Caught when `H` is 0.844 or less, which is 11% of people|
|Worst case: side pocket, idle, `noticing`, `u` at least 0.6|3.51|would be 2.19|Always caught, 0.23 to 0.34 s after touch, before any item|
|Best case: sleeper, bag set down, full skill, four people around|0.032|0.0324 × 1.225 = 0.040|Clean, and only 0.13 after the full 4 s|
|Worn backpack, lone walker, first, second and third item|0.54|0.66, 0.93, 1.20|The third is always caught|

No factor reaches zero, so nobody is impossible to wake.

After a reach, `F` falls by 0.05 per second and is kept per victim.

### What the player can read

The game shows no bar and no percentage. It shows the victim. Let `f` be `F ÷ H`.

- **`f` = 0.5.** The victim shifts their weight or shortens one step, and a soft rustle plays. The hip moves 0.03 m over 0.30 s.
- **`f` = 0.8.** The victim's head turns 25° toward the hand over 0.20 s and they draw a breath that can be heard from 3 m.
- **`f` = 1.** Caught.

At the ordinary rate of 0.90 with `H` = 1, the two cues come 0.56 s and 0.89 s after touch, and the victim turns at 1.11 s. The second cue leaves 0.22 s, and releasing then halves the rate, so a release within (1 − 0.8 − 0.1125) ÷ 0.9 = 0.097 s of it still escapes. The victim always shows the cues in this order, even when `F` passes both in one frame.

Once the noise item is built, a reach also calls its `watch`, so its marks show anyone else who is beginning to notice.

### Being caught

At `f` = 1 the hand is thrown off. Nothing is transferred, even if the fingers held an item. The victim turns to face the player within 0.35 s, steps back 0.50 m if there is room, covers the pocket or bag with a hand and speaks one line. The player's arm returns in 0.25 s, and movement is never taken away.

The victim has now seen the player's face and counts as a witness. They do not pursue, because nothing is gone. They face the player for 3 s, and then the existing `flee` timer is set for 14 s. `flee` hurries only a resident who has a walking route. One who was standing stays and refuses to talk until it ends.

**Being followed.** The game already reacts to a player who follows a walker within 4 m at over 0.65 m/s for more than 8 s: a warning, `flee` for 14 s and trust set to −1. That rule still applies, ends the offer, and breaks a reach without the added 0.20. It must now store `min(trust, −1)`, or it would raise a robbed person's −2.

### Feeling it a moment later, or much later

When an item is clear, the value of `f` at that instant decides what the victim does next.

- **Uneasy, `f` from 0.5 to below 1.** The victim pats that place after 3 to 8 s of play time, drawn uniformly.
- **Clean, `f` below 0.5.** The victim finds out when they would next need the item. The delay is drawn uniformly in game minutes: 2 to 20 for a phone, 15 to 240 for a wallet, card or watch, 30 to 480 for keys, and 30 to 600 for anything else. One game minute is one real minute unless the player skips time. While the player has chosen a fixed time of day, the clock stands still and no discovery falls due.
- **A bag that was set down** is missed when its owner gets up, or after 5 to 60 game minutes, whichever is first.
- **A sleeper** finds out no sooner than 1 minute after waking.

The draw uses a seed of the victim, the unit and the theft's serial, so a reload does not change it.

At the discovery, a victim with a visible body stops for 2.4 s, pats both pockets and says a line, then looks back the way they came for 6 s. If the game is not showing them, only the memory is written.

**Suspicion.** The victim blames the player only when they have a reason: they saw the player's face (`visible`, not `noticed`, which also counts hearing footsteps) or, once the noise item is built, reached its `curious` stage within 60 s before or after the theft, or a witness who recognised the player is within 8 m. If the player is then within 12 m and visible, the victim points, says so, and confronts them as described under Pursuit. Otherwise the memory says that the item is gone and that the thief is unknown.

### The running snatch

The snatch is offered to a player who runs at 3.5 m/s or faster (chosen, between the 1.93 m/s walk and the 5.8 m/s run). It needs something exposed: a phone or cup in the hand, or a bag held in the hand or on one shoulder. A backpack on both shoulders and a bag worn across the body do not come off and are never offered. Both of the player's hands must be empty, which also rules out a player already carrying a satchel.

The path must pass the grip with the grip 0.30 to 0.80 m to the side of the player's centre. The offer appears when the player will be level with the grip in 0.12 to 0.35 s. At 5.8 m/s that is 0.70 to 2.03 m before it. The label is "Snatch bag", "Snatch phone" or "Snatch drink". There is no other prompt on that person while it shows.

|Time from the press (chosen)|What happens|
|---|---|
|0.00|The press takes effect at once, with no hold. The arm swings out. `lunge` is sent.|
|0.12 to 0.35|Contact is possible. It happens on the first step in which the hand is within 0.25 m of the grip with a clear line.|
|contact|The item changes hands in that step. `snatched` is sent.|
|contact + 0.30|The arm is back in the running pose with the item. `src/satchels.ts` draws a carried satchel only in the left hand, so one caught with the right passes across the body in this time, and this feature draws it until then.|
|0.35|With no contact, it is a miss. The arm returns by 0.60 s, and `missed` is sent.|

A release does nothing. Jump or a fall before contact cancels the act. Another snatch must wait until the arm is back.

A snatch does not use `F`. It succeeds when the hand meets the grip, with one exception. A victim who, at the press, has been at the `noticed` stage for at least 0.60 s and faces the player within 60° **guards**: they pull the item to their chest and the hand slides off. That counts as a miss that the victim saw.

**Both bodies.** At contact the player's speed falls to 85% for 0.30 s, so 5.8 m/s becomes 4.93 m/s. For a bag, the victim's upper body is pulled 35° toward the player and they take one step of 0.25 m if there is room. For a phone or cup only the arm is pulled. The snatch does no damage and never knocks anyone down. The bodies stay 0.69 m apart, as described under Changes to shipped code. A cup keeps its remaining portions, and a phone its screen state.

### Pursuit

After a snatch, or a discovery with suspicion, the victim decides once.

- They **pursue** when their resolve is 0.35 or higher. Resolve is `temper(id)` when `personality-traits` is built, and otherwise `character(id).resolve`. This threshold is chosen. In a run over the resident numbers 100000 to 100999, 618 of 1,000 qualify.
- Otherwise they shout and stay.
- People who are asleep, or still in a fixed seat 0.9 s after the theft, never pursue. Nor do people over 75, using a mobility aid or minding a child, once an item adds them. Today's data has none, and drawn ages stop at 65.
- Nobody pursues indoors. `Encounters.step` refuses any point inside a building footprint and any floor change above 0.23 m, so an indoor victim shouts and stays until an item adds indoor pursuit.

The pursuer starts 0.45 s after the contact. Their speed is `2.9 + 0.5 × stamina` metres per second, which gives 4.4, 4.9 or 5.4 for the stamina values 3, 4 and 5, all chosen to be below the player's 5.8 m/s. The pursuit lasts at most `6 + 8 × resolve` seconds, which is 8.8 s at 0.35 and 14 s at 1. It also ends when the distance passes 20 m, when the pursuer has not come closer or moved for 2.0 s, when they have not seen the player for 4.0 s, or when the player goes through a building's outer door or into a vehicle.

**Taking it back.** When the pursuer is within 0.95 m, they take hold of the item if it is in the player's hand. If the player is still within 1.30 m after 0.40 s and has not hit them, the item returns to its owner through the inventory's `recover`. The player can move the whole time.

**When the item is stowed**, the pursuer cannot take it. They stop 1.1 m away and demand it for up to 10 s, walking along if the player walks. `Connections.talk` refuses anyone in an encounter, so during the demand the interact control itself offers "Give it back". Doing so returns the unit and ends the confrontation.

A pursuer never punches first. If the player hits them, the existing encounter rules take over.

### Consequences

|Event|Name and fine through `city.state.incident`|Who counts as a witness|
|---|---|---|
|Item clear or snatched|"Pickpocketing", or "Bag taken", "Phone taken" or "Drink taken", $18|Residents who saw both the hand and the object at action detail and identified the player's face, plus the victim if they identified it|
|Caught in the act, or a guarded snatch|"Attempted theft", $12|The same, always with the victim|
|`empty`, `broken`, or a miss nobody saw|none|none|

The $18 is the game's present fine for a taken bag, and the $12 is chosen. With no witnesses, the function sets the fine to zero but still writes a receipt and a history row. It returns nothing, so the receipt ID is read from `state.data.incidents.at(-1)`. It takes numeric city IDs. The victim is passed in the witness list and never as its `victim` argument, because that argument removes them from the witnesses and counts a hit.

In clear full light perception reads a face or a hand only within 10 m, inside 55° of the watcher's facing, and a face only within 60° of the way it points. Dim light, fog and rain shorten this. Light is 0 in every room except the active one, and can be 0 there too, and then nobody identifies the thief. Bodies never block sight today, so a crowd only dulls touch, through `C`.

A victim who knows who did it loses 2 trust in the player, down to at least −2. The witness step already removes 1 and stops at −1, so this item sets the final value to `min(−2, old − 2)`.

Returning the item in conversation, or dropping it, before the victim has discovered the loss cancels the discovery. Returning it afterwards adds 1 trust and does not remove the incident.

### Skill

Stealth skill belongs to `fitness-skills`. Until that item is built, this one keeps a count `k` of clean lifts and uses `s = k ÷ (k + 20)`. That gives 0.5 at 20 and never reaches 1. Each lift with `f` below 0.5 on an awake person counts once, and the same victim at most once per game day (chosen). When `fitness-skills` registers, it receives the count once and owns the value from then on.

## States and edge cases

**States.** `offered`, `pressed`, `reaching`, `inside`, `withdrawing`, `stowing`, `done`. A snatch goes `offered`, `lunging`, `pulling` or `missing`, `done`. Only one attempt exists at a time.

**Event order for each outcome.** Every event carries the serial, the victim's resident ID, the place, the time and `F`.

- Taken: `reach`, `touch`, `found` (one for each item met), the inventory change, `clear`, the incident, `stowed`.
- Caught: `reach`, `touch`, any `found`, `caught`, the incident.
- Empty: `reach`, `touch`, `empty`.
- Broken: `reach`, `touch`, `broken`, and also `caught` if the added 0.20 passes `H`.
- Snatched: `lunge`, the inventory change, `snatched`, the incident, and later `pursuit` or `shout`.
- Missed: `lunge`, `missed`, with the incident only if it was guarded.
- Found out: `discovered`, with the suspect or nothing.

**When `F` reaches `H` in the same step as `clear`,** caught wins, because the hand is still in the pocket.

**Transfer fails.** The change is previewed at `found` and committed whole at `clear`. If it is refused because the owner used, dropped or gave away the unit meanwhile, `empty` is sent, there is no incident and nothing is retried.

**Where it goes.** The item is offered in turn to the player's `pocket1`, `pocket2`, the backpack's main space and the hand. The first place that a preview accepts is used. A unit over 5,000 g or 600 mm, which one hand cannot hold, or one that would pass the player's 20,000 g limit, is skipped. Snatched items go to the hand. A satchel uses the `left` slot, as it does today.

**The victim changes.** If they start running, sit down, fall, get into a car, enter a lift or are removed from the scene, the reach breaks without the added 0.20. If their body is removed after `clear`, the discovery still runs on their record. Hold the resident's numeric ID and never the `Resident` object, because `Crowd.selected` is rebuilt about every 0.23 s.

**The player changes.** Being hit, knocked out or arrested ends an attempt before `clear` with an empty hand. After `clear` the item belongs to the player's inventory, and custody and its search rules apply.

**Reload.** An attempt or pursuit in progress is not saved. A reload before `clear` leaves the item with the victim. A reload after it leaves the item with the player, with the discovery still waiting. At most 64 discoveries are open, and when a 65th is added, the oldest is settled at once as found out with no suspect. A skipped night settles every discovery whose time has passed, in order of time, without showing them. An unknown save version is ignored and starts empty, and never touches the items. Setup must not throw on bad data, because one feature's setup error stops every feature and the map.

The feature and the inventory save separately, so one can be older than the other after a crash. The open row is written before the item moves, and setup drops any row whose unit does not carry that theft case.

A snatched satchel needs one repair. On load, `satchels()` restores `carrying` and the owner only from a history entry that has a `drop` with an anchor. A bag snatched from its owner has none, so today the player would hold a bag that no code draws or drops. The loader must also accept a `take` whose `location` is that satchel's key.

**Late results.** Every asynchronous reply carries the attempt's serial and is dropped if that serial has ended. If the wallet model fails to load, the transfer still happens.

**Stopping and restarting the feature.** An error in this feature's update releases it and everything that requires it, and the rest keep running. On teardown, the reach ends with an empty hand, the pace cap, `watch` and offer are released, and pursuers fall back to the existing `return` state.

**Time, weather and season.** Darkness, rain and noise act through the notice stage and through perception only. At 10 °C or below, people wear coats that cover trouser pockets, so `L` for both pockets is multiplied by 1.2 (chosen). Gloves are not modelled. In deep snow the pursuer and player use whatever speed limit the ground items set.

**Mobile and gamepad.** The context button and the gamepad interact button use the same tap and hold. On touch the snatch button shows for at least 0.35 s, even when the window is shorter, and a press counts from the finger's first contact.

**First person, vehicles and water.** The reach works in first person. Neither act is offered from a vehicle, a bicycle, a ladder or while swimming.

## Interfaces

### Module

Code goes in `src/things/pickpocket-and-snatch/`: `rules.ts` for the pure formulas, `attempt.ts` for the state machine, `take.ts` for the inventory side, `pursuit.ts`, `discovery.ts` and `thing.ts`. Tools go in `tools/things/pickpocket-and-snatch/` and the models in `public/assets/things/pickpocket-and-snatch/`. The feature requires `resident-model`, `inventory-and-ownership`, `perception`, `player-activity-state`, `interaction-arbitration`, `game-clock` and `save-state`. It provides the service `pickpocket-and-snatch`, version 1.

```ts
reachable(victimId): {place: string, units: string[]}[]     // what exists there now
read(): Attempt | undefined                                 // frozen current attempt
subscribe(fn: (e: TheftEvent) => void): () => void          // events in the order above
thefts(filter?: {victim?, unit?, open?}): Theft[]           // unit, victim, owner, case, minute, place, seen, discovered
source(producer, {take(unit, place, theft), exposed?(unit), after?(unit)}): () => void
offerVictim(owner, {allows(id): boolean}): () => void       // police, children's or quest items may refuse
steal(actorId, victimId, unit, 'reach' | 'snatch'): Result  // for residents who steal
settle(caseId, 'returned' | 'dropped'): boolean             // ends a waiting discovery
```

Actor and victim IDs here are the numeric city IDs that `Crowd`, `incident` and `character` use, or the string `'player'`. Resident-model calls take the string ID from `residents.resolve('city', n)`, so convert at that boundary. A failing listener is isolated and logged. Listeners run after the step, not inside the commit, and must start slow work on their own. `Result` is `{ok: true}` or `{ok: false, reason}`. An unknown act, victim or unit returns `ok: false` with a reason and never passes silently.

### How a theft is committed

The inventory refuses a `take` from any producer except the one that issued the unit. The draft's author ran `createInventory` in Node with one resident wallet. A `take` sent as `pickpocket-and-snatch` was refused with the reason `authority`. Sent as `resident-model` it was committed, with the theft case recorded, and a later `recover` cleared it.

This item therefore never commits under its own name. `source` registers an adapter for each producer. Milestone 1 delivers two.

- **`resident-model`** covers wallets. It uses `provider(inventory, 'resident-model', minute).commit` from `src/things/inventory-and-ownership/providers.ts`. The resident model reads the holder back from the inventory, so no second write is needed.
- **`satchels`** covers today's shoulder bags. The `property` function in `src/things/inventory-and-ownership/live.ts` accepts `drop`, `pickup` and `return`, and its `pickup` refuses a bag that is still on its owner. Add the action `snatch`. It requires `old.holder` to be the owner, commits a `take` to the player's `left` slot, sets `carried` to false and records the owner, exactly as `pickup` does afterwards. `Encounters` then sets `carrying`. Dropping with T and returning in conversation then work, because they read the same fields. Reload needs the repair described under Reload.

A unit from any other producer is not offered until that producer registers, because several owners write their own state back and would undo a blind `take`. List every skipped producer in the coverage report.

### What it uses, and the fallback now

|Need|Source|Fallback until it is built|
|---|---|---|
|Notice stage|`notice(id)` and `watch` from noise-and-visibility-profile, which has a spec and no code|Perception `probe(...).visible`: a victim who can see the player is `noticed`. Hearing alone does not count, because a walk is heard from 6 m. A player running within 3 m behind them makes them `noticing`. Otherwise they are `unaware`. `watch` is skipped|
|Bags, openings, wear style, contents|bags-and-carried-belongings, which needs to register a `source` and give `opening(unit)` and `wear(unit)` with the values `hand`, `shoulder`, `cross`, `both` or `down`|Satchels only, with `wear` equal to `shoulder` and nothing inside|
|Handing an item back|give-and-take-items, which needs a paired hand-over with the stolen unit|The existing "return satchel" choice, shown today only when `encounters.carrying` is that resident, extended to any stolen unit|
|Phones and cups in residents' hands|held-props-and-grips `inspect(actor)`, with units from their owners|None are offered. The checks use staged units|
|Absorbed people|gaze-and-attention|`action` equal to `talk`, `dining` or `seated` with a study activity counts as absorbed. The passenger phone pose does as well|
|Voice lines|voice-pipeline and localized-text-system|Subtitles only. French text goes in `tools/things/localized-text-system/fr-CA-pending.json`|

### Changes to shipped code

- **`src/main.ts`.** Add an offer with ID `theft` to `controls.sources`, slot `interact` and priority 110, above talk at 100 and below seats, doors and pick-up (120 to 190). Aim rank is compared before priority, so the offer must use talk's own space, `space(r, 2.95, .79, 1.34)`, and test its shoulder and pocket rules separately. Its generation and revision must stay constant: talk's generation changes with each new `Resident` object and would cancel a 0.25 s hold. The reach uses `policy {duration: 0.25, on: 'crossing', tap: true}` and calls `report('commit')` at the crossing. On `release` with `tap` true, it reports the commit and then calls `Connections.talk`. The snatch has no policy and is only offered while the player runs. Also add the `walk.theft` getter here.
- **`src/recovery.ts`.** Apply the pace cap and the 0.30 s snatch slowdown in `Recovery.limit`.
- **`src/things/player-activity-state`.** Register the owner `theft` in `live.ts`. Begin the operation as `pickup` with owner `theft`, subtype `reach` or `snatch`, and movement `free`, with the same intent, owner and target as the offer. The satchel's `cancel-on-move` would stop the player following a walking victim. Extend `can` in `index.ts` for punch, menu and jump, as described under Cancelling. The `commit` effect runs the inventory change and passes no `hands`, because `controls.reconcile` derives a bag's hand from `carrying` and a commit cannot set another owner's hands. An empty or missed attempt commits with `success: false`.
- **`src/crowd.ts`.** A walking resident steps up to 0.78 m aside from a player within 2.71 m, away from the hand, and turns their head toward one within 4.35 m. Add an optional `steady` ID. While a reach is offered or active, that one unaware resident skips both. `separateContacts` skips anyone with a `route` or `seat`, so it must keep 0.69 m from the `steady` resident and a walking snatch victim too.
- **`src/encounters.ts`.** Add `pursue(resident, time, {speed, until, stop})`. It creates a `Reaction` with mode `fight` and an optional `pursuit` field. In `step`, a reaction with `pursuit` uses that speed, skips the punch block below 1.05 m, and stops at `stop`. `reactionPose` must skip its raised fists and counter punch too. The four modes do not change. When fight-or-flight-response is built, register the same movement through its `claim`.
- **`src/connections.ts`.** `taken` reads the bag's position from `satchels.move`, which a snatch never sets, and leaves the victim out. Give it optional evidence and use it for a snatched satchel. Store `min(trust, −1)` in the following rule. Extend `punch` and the return choice as above. `near` and `drop` do not change.
- **`src/things/inventory-and-ownership/live.ts`.** Add `snatch` and the load repair.
- **`src/things/perception/actions.ts`.** Add a kind `theft` to `prepare`, called before the change for both acts and published once after `clear` or contact. The kind `bag` describes the right transfer and 2 m rustle, but it ignores its `contact` argument and puts the hand 0.76 m and the object 0.38 m above the target, for a bag on the ground. `theft` uses the real hand and unit points. `prepare` never returns the excluded victim, so add them when `following(victim).known` is true at that instant. Without perception, use `Connections.witnesses(exclude)`, which takes everyone `near` within 13 m.

**Existing tests and scripts that must still pass.** `tests/encounters.test.mjs`, `tests/contact.mjs`, `tests/play.mjs`, `tests/response-play.mjs`, the tests in `tests/` for inventory-and-ownership, player-activity-state, interaction-arbitration and resident-model, `tools/things/inventory-and-ownership/property.test.mjs`, `tools/things/held-props-and-grips/impact.mjs`, and `perception.test.mjs`, `accounts.test.mjs` and `coverage.test.mjs` in `tools/things/perception/`. A script that presses interact behind a resident and expects a conversation on the press must release first. Before milestone 1 the builder checks `tests/play.mjs`, `tests/contact.mjs`, `tests/household-play.mjs`, and the live scripts under `tools/things/` for interaction-arbitration, messaging-backend and localized-text-system.

### Who decides

- Pick-up-and-hold owns every loose item. This item owns things in another person's hands, pockets, worn bags, or a bag within 1.0 m of a conscious owner who is not looking.
- Perception decides who saw it. Notice decides whether a reach may start. `F` alone decides whether the victim feels it.
- If a reach is running and the victim's stage becomes `curious` or `noticed`, they catch the player at once.
- An encounter, a fall, custody or a vehicle always beats an attempt.
- Shove-and-tackle keeps the click, and interact snatches.

### Hooks for other items

|Item|Hook|
|---|---|
|watcard, card-fraud-and-identity-theft|`subscribe` for `discovered`, when the owner can deactivate the card. `thefts({unit})`|
|stolen-device-contents|`thefts({unit})` for the owner and whether they know|
|quest-random-street-events, ambient-resident-crime|`steal(actor, victim, unit, 'snatch')`, `subscribe`, and shove-and-tackle's `registerThief` to make the runner drop the unit|
|crime-street-robbery|`source`, so that a threat hands over the same units|
|crime-catalogue, witness-reporting, police-response, wanted-level|`subscribe` with the witnesses, the case ID and `seen`. When they are built they replace the direct incident call|
|victim-aftermath-and-retaliation|`thefts({victim})` and the memory described below|
|stolen-goods-and-pawn, lost-and-found|The `thefts` marks on the unit, and `settle` when it is handed in|
|fitness-skills|`subscribe` for clean lifts, and one transfer of the count|

### What is saved

The feature saves `{version: 1, lifts, days, open: [{unit, victim, case, minute, due, place, seen}]}`. `due` is a game-clock instant in epoch milliseconds, because whole minutes could fire up to a minute early.

At discovery it writes one resident-model `observation` with `subject` and `source` both the victim's string ID, `actor` `'player'` or null, channel `direct`, event `theft`, a non-empty `place` and `outcome`, `case` set to the theft case so that the memory is kept, and `objects` empty, because only the resident model's own item IDs are accepted there. The commit names `pickpocket-and-snatch` as producer with serial `serial(producer) + 1`, and waits a step if a resident-model notification is running, which would return `invalid`. Witnesses need no second write: `incident` already gives each an `incident` observation. Gossip carries only the station shove story, so no other resident hears of a theft.

### Test controls

Milestone 1 delivers `walk.theft` on loopback pages with `?qa`.

- `stage(id, {x, z, yaw, speed, action, items, age, resolve, stamina})` holds one resident at a pose, or walks them in a straight line at `speed`. The resident is placed in `crowd.selected`, so talk and perception use the staged pose. `items` lists real units (`wallet`, `satchel`) or test units (`phone`, `keys`, `card`, `cup`, `backpack` with contents) from a test-only producer. It is an exact filter: units not listed are neither drawn nor reachable, and the inventory is not changed. Without it, the satchel the game issues to 100064 would compete with the pocket. `unstage()` removes everything. A reload also ends the staging, while the units stay saved.
- `force({attention, stage, crowd, skill, slip, threshold, delay, warm})` fixes any factor. A missing key uses the live value.
- `read()` returns the attempt, `F`, `H`, every factor, the event list with times, and the distances from shoulder to point and from hand to point.
- `press(seconds)` holds interact on the simulated clock from the next step. `run(on)` holds forward and run. `follow(on)` holds forward.
- `advance(seconds)` steps the simulation at 60 steps per second. `skip(minutes)` uses the game clock.
- `population(false)` removes unstaged residents from `crowd.selected` and calls `walk.perception.observe(false)`, because perception reads simulated walkers and seats even when they are not drawn. `held(id)` lists the units a person holds.
- `census()` reports coverage. `cost()` gives the feature's own time per frame. `fill(n)` steals `n` test units to open `n` discoveries. `partition()` stages a glass wall with a door. `chase(ids)` starts pursuits and restarts each one that ends, without a grab.

## Coverage

The item applies to every resident body in Waterloo and Kitchener, indoors and outdoors, on every level, and on platforms and in vehicles where people stand. It places nothing on the map. `src/crowd.ts` selects at most 43 on a desktop and 26 on a touch device.

|What people carry|Now|When its owner is built|
|---|---|---|
|Wallet in `pocket1`|Every resident the crowd selects, from the resident model|Unchanged|
|Satchel on the left arm|Residents who walk or stand talking and whose draw is below 0.34. A run over resident numbers 100000 to 100999 gave 362 of 1,000|Replaced by the bag shares in bags-and-carried-belongings|
|Backpack, purse, laptop bag and contents|None|bags-and-carried-belongings|
|Phone, keys, cards|None on residents|Their owners, through `source`|
|Coffee or other drink in the hand|Only food the player has given a resident, from the producer `food-and-drink-items`, with no adapter yet|food-and-drink-items and held-props-and-grips, through `source`|

Milestone 6 adds `tools/things/pickpocket-and-snatch/census.mjs`, which lists each producer's units on residents. The item is finished when every such producer has an adapter or is listed with the item that owes it.

## Art direction

**Motion.** The reach is low and quiet. The elbow stays close to the ribs, the shoulder dips and the other arm keeps swinging. The snatch is a flat sideways swing from the shoulder, with the torso turning 20° into it. Use `playLayer(body, request)` with kind `held` and a request `token` that starts with `theft`, and check that it was accepted. The fingers must be within 0.06 m of the opening at `touch`, and the sleeve must not pass through the victim's body by more than 0.02 m.

**Victim.** The weight shift, head turn, pocket pat and arm pull are layers on the existing body. The pocket pat uses the hand on the same side.

**Objects.** Anything already modelled uses its own model. The satchel, `/assets/satchel.glb`, is the approved asset to render beside the new ones. This item adds three small models: a folded wallet, a ring of three keys and a plain card. The wallet is 110 × 85 × 20 mm, the inventory's own size, in worn dark brown leather. The card has no readable text and no logo.

|Model|Triangles at most|Draw calls|
|---|---|---|
|Wallet|400|1|
|Keys|600|1|
|Card|44|1|

All three share one 512 × 512 colour texture and one normal map of the same size, in KTX2 with ASTC 4×4 or BC7 at one byte per texel. Each is 0.33 MB with mipmaps, so the total is 0.67 MB. At most two are visible at once, so the worst case is 1,200 triangles and 2 draw calls. There is no reduced version. They are drawn at full detail in a hand and not at all when stowed.

**Sound.** A rustle at `touch` and at `clear` (heard to 2 m), a zip of 0.60 s for a bag, a breath at `f` = 0.8, and a strap snap at a bag snatch (heard to 12 m). All go through the audio system's existing foley group.

**Text.** Six victim lines each for being caught, a snatch and a discovery, and four for a demand, in Canadian English with French entries pending. No line uses a slur or names a real person.

## Milestones

```json
[
  {"title": "Reach into a pocket and take the real wallet", "goal": "Hold interact behind a standing person and release to bring out the wallet they carry, with the hold and tap split, the inventory adapters, the three models and the walk.theft controls."},
  {"title": "Attention, crowds, skill and body cues", "goal": "Add the feel level with every factor, both body cues, bags with several items, and following a walking person."},
  {"title": "Caught in the act", "goal": "Make the victim turn, speak and remember, with witnesses, incidents, trust and the ten-minute refusal."},
  {"title": "Running snatch and pursuit", "goal": "Snatch a satchel, phone or cup while running past, and let the victim guard it, pursue and take it back."},
  {"title": "Finding out later", "goal": "Add the pocket pat, the delayed discovery, suspicion, giving the item back, and saving across a reload and a time skip."},
  {"title": "Everyone in both cities", "goal": "Turn the item on for every resident, publish the hooks and the census of producers, and meet the performance budget."}
]
```

Until milestone 6 the offers appear only on staged residents, so no player meets a theft without its consequences. In milestone 1 `F` stays 0. In milestone 2 a catch only ends the reach empty-handed.

## Acceptance checks

None of these checks has been run. None can be set up today, because `walk.theft` and the feature do not exist. Each names the milestone that delivers it. The arithmetic comes from the rules above.

**Common setup.** Desktop Chrome on Ralph at 1152 × 720, scale 1, empty storage, `?qa`. Start through the capture harness with `when: '2026-10-13T13:00:00-04:00'`, `sky: 'Clear'` and `seed: 73`. The harness sets the clock by answering `**/conditions` from `when`, so do not block it. Travel with `walk.go(x, z, yaw, pitch)` and wait until `walk.things.ready` is true. Positions are metres east and south, and angles are radians. Call `population(false)` unless the check says otherwise. Times allow one step, 0.017 s, and `F` allows 0.02.

**Place LOT.** This is a car park north of the campus, on the line `z = −952`. In `public/assets/campus.json` one asphalt parking area covers that line from x = −79 to x = 60, and between x = −30 and x = 60 there is no tree, prop, marked parking bay or building within 6 m of it. Yaw −1.5708 faces east.

**Victim V** is resident 100064, staged at `(−10, −952)` with yaw −1.5708, standing with the action `talk`, resolve 0.567, stamina 5, and `items` set to their own wallet unless a check says otherwise. Those are that resident's own drawn values. The player pose P is `(−10.80, −952, −1.5708, 0.18)`, 0.80 m behind V.

PLAYER is the normal following camera. WIDE is a separate fixed harness camera at `(−10, 2.2, −947)`, with its height above the ground, looking at `(−10, 1.0, −952)`.

**NEUTRAL** means `force({attention: 1, stage: 'unaware', crowd: 0, skill: 0, slip: 0, threshold: 1, warm: true})`, which gives `r` = 0.90 for the back pocket.

1. **Milestone 1, player view, taking the wallet.** At P with V and NEUTRAL, call `press(1.10)` and advance 2.0 s. The events are `reach` at 0.25, `touch` at 0.55, `found` with the wallet at 1.05, `clear` at 1.10 + 0.25 = 1.35 and `stowed` at 1.70. `held(V)` no longer lists the wallet and `held('player')` lists the same unit ID, still owned by V. At `touch` the hand is within 0.06 m of the opening. The player camera shows the hand go to the pocket and return with a wallet.
2. **Milestone 1, wide view, the pose.** Repeat check 1 from WIDE and save frames at 0.25, 0.55, 1.05, 1.35 and 1.70 s. The lean at `touch` is 0.67 − 0.52 = 0.15 m, within 0.03 m. The arm reaches the pocket, neither body passes through the other, and the feet stay on the ground. Beside the hand, render the wallet next to `/assets/satchel.glb` in the same light.
3. **Milestone 1, edge cases, tap, empty and blocked.** Reset before each part. (a) `press(0.20)` opens the conversation with V at 0.20 s and sends no theft event. (b) Stage V with no items and call `press(1.10)`: the label reads "Empty" at 1.05 s, `empty` is sent, and there is no incident. (c) `press(0.80)` releases before the first item. The hand is out at 1.05 s and nothing moves. (d) From the front, at `(−9.20, −952, 1.5708, 0.18)`, no reach is offered and a press opens the conversation at once. (e) A `take` of the wallet with the producer `pickpocket-and-snatch` is refused with `authority`.
4. **Milestone 2, player view, reading the victim.** At P with NEUTRAL, stage V with a wallet, call `press(1.40)` and advance. The weight shift starts when `F` = 0.5, at 0.55 + 0.5 ÷ 0.9 = 1.106 s. At release `F` = 0.9 × 0.85 = 0.765. The withdrawal adds 0.45 × 0.25 = 0.1125, so `F` is 0.8775 at `clear`. The head turn starts at `F` = 0.8, which is 1.40 + 0.035 ÷ 0.45 = 1.478 s. The wallet is taken. Both cues are visible in the player view.
5. **Milestone 2, wide view, a crowd.** Stage V absorbed in talk and four more residents at 1.2 m from V to the north, south, north-east and south-east: `(−10, −953.2)`, `(−10, −950.8)`, `(−9.15, −952.85)` and `(−9.15, −951.15)`. Force only skill 0, slip 0, threshold 1, stage `unaware` and `warm`. `read()` shows `n` = 4, `C` = 0.6 and `A` = 0.7, so `r` = 0.90 × 0.7 × 0.6 = 0.378. After `press(1.10)`, `F` at `clear` is 0.378 × (0.55 + 0.125) = 0.255. No cue plays. Capture from `(−14, 4, −946)` looking at V.
6. **Milestone 2, edge case, following and greed.** (a) Stage V walking east at 1.2 m/s from `(−10, −952)`, with the wallet, and NEUTRAL but with `slip` live. Start at P, call `follow(true)` and `press(1.30)`, and advance 2.5 s. By the release the player's speed is within 0.10 m/s of 1.2. The distance stays between 0.69 and 0.96 m until `clear` at 1.55 s, the reach does not break, V does not step aside, and the wallet is taken. With no slip `F` would be 0.9 × 0.75 + 0.1125 = 0.7875. With live slip it must stay below 1. (b) Repeat, calling `follow(false)` at 0.60 s. V moves away at 1.2 m/s, `broken` is sent, and the wallet stays with V. (c) Stage V with a worn test backpack holding a card, keys and a phone. With NEUTRAL, `r` = 0.54. `press(3.00)` finds the card at 1.65, the keys at 2.15 and the phone at 2.65 s. `F` reaches 1 at 0.55 + 1 ÷ 0.54 = 2.402 s, so V catches the player before the phone and nothing is taken.
7. **Milestone 2, edge case, the limits of the formula.** Call the pure rule with every combination of the lowest and highest factor values. All results are finite. The largest rate is 0.9 × 1.3 × 1.2 × 1.25 × 2 = 3.51 without a coat and 4.212 with one. The smallest is 0.9 × 0.25 × 0.4 × 0.6 × 0.6 = 0.0324. Raising any one of attention, stage, slip or time never lowers `F`, and raising crowd or skill never raises it.
8. **Milestone 3, player view, caught.** At P with NEUTRAL, call `press(2.0)`. V catches the player at 0.55 + 1 ÷ 0.9 = 1.661 s. Within 0.35 s V faces the player, and a line is shown. The wallet stays with V, although it was found at 1.05 s. One incident "Attempted theft" with a $12 fine lists V as a witness, V's `hits` does not rise, and V's trust is min(−2, 0 − 2) = −2. Hold forward from 1.70 s and confirm that the player moves on the next step.
9. **Milestone 3, wide view, who saw it.** Stage two more residents: B at `(−6, −949)` with yaw 1.012, facing the player from 5.66 m and 32° off the way the player's face points, and D at `(−4, −952)` with yaw −1.5708, facing away. Run check 1 with a successful theft. The incident "Pickpocketing" lists B and does not list D or V, and the fine is $18. V may hear the rustle, which does not identify anyone. Capture from `(−16, 3, −944)` looking at `(−9, −952)`.
10. **Milestone 3, edge case, refusal and ties.** (a) After check 8, call `advance(20)`, so that the 3 s stare and the 14 s of `flee`, which run on play time, have ended. Stage V again at the same pose. Talk is offered and no reach is. `skip(10)` makes the reach available again. (b) With NEUTRAL and `threshold` set to the value of `F` that `read()` reported at `clear` in check 1, repeat check 1. The result is `caught` and not `clear`. (c) During a reach, force the stage to `noticed`. V catches the player on that step.
11. **Milestone 4, player view, snatching a satchel.** Stage V at `(−10, −952)` with yaw −1.5708 and a satchel, whose grip is at about `(−9.88, −952.37)`. Travel to `(−20, −952.90, −1.5708, 0.18)`, which passes the grip at 0.53 m to the player's right. Call `run(true)`, wait for the snatch offer, and call `press(0.05)`. Contact is 0.12 to 0.35 s after the press. The satchel is in the player's left slot, `carrying` is 100064, and "Bag taken" is recorded with no witness and no fine, because at contact V is about 77° off the way the player's face points, beyond the 60° limit. V still pursues. The speed is 5.8 × 0.85 = 4.93 m/s for 0.30 s. The right hand catches the satchel and has passed it to the left by contact + 0.30 s. It is never drawn on V after contact. Save, reload and press T: the satchel drops.
12. **Milestone 4, wide view, the pursuit.** Repeat check 11 without its reload, still running. V has resolve 0.567, so they pursue at 2.9 + 0.5 × 5 = 5.4 m/s from 0.45 s after contact, for at most 6 + 8 × 0.567 = 10.5 s. After 3.0 s the player has covered 4.93 × 0.3 + 5.8 × 2.7 = 17.14 m and V 5.4 × 2.55 = 13.77 m. The gap along the line is 3.37 m, within 0.5 m. The player is then at about x = 7, inside the car park. Record from a camera at `(0, 9, −935)` looking at `(0, 1, −952)`. V runs and does not slide.
13. **Milestone 4, edge case, getting it back and guarding.** (a) Repeat checks 11 and 12, and call `run(false)` 3.0 s after contact. V closes the gap, holds the bag at 0.95 m, and 0.40 s later the satchel is back with V and its theft mark is cleared. (b) Stage V facing west at yaw 1.5708, which moves the grip to about `(−10.12, −951.63)`, and force `noticed` for 1.0 s. Start from `(−20, −951.10, −1.5708, 0.18)`, so the grip passes 0.53 m to the player's left. The snatch ends in a guarded miss, and "Attempted theft" lists V. (c) Repeat check 11 from `(−20, −953.60)`. The grip is 1.23 m to the side, and no snatch is offered. (d) Stage V with a test backpack worn on both shoulders. No snatch is offered. (e) Repeat check 11 with a test cup in V's left hand. The cup keeps its three portions.
14. **Milestone 5, player view, the uneasy pat.** At P with NEUTRAL and `delay` forced to 5 s, take the wallet with `press(1.10)`. `F` at `clear` is 0.9 × 0.55 + 0.1125 = 0.6075, which is above 0.5. The pat starts at 1.35 + 5 = 6.35 s and lasts 2.4 s. V never saw the player, so the observation has no actor.
15. **Milestone 5, wide view, the late discovery.** With NEUTRAL but `attention: 0.7`, and the delay forced to 20 game minutes, take the wallet with `press(1.10)`. `F` is 0.63 × 0.675 = 0.425, a clean lift. Walk the player 15 m west, about 8 s. `skip(19)` shows nothing. `skip(1)` passes the saved `due` instant and starts the pat and the look back. Record from WIDE. The lift count is 1 and `s` = 1 ÷ 21 = 0.048.
16. **Milestone 5, edge case, reload and return.** (a) Take the wallet as in check 15, wait until `walk.inventoryQA.trace().status` is `durable` and the feature's own save is too, and reload. The wallet is with the player, one discovery is open and its `due` is the same. (b) Stage V again and give it back through conversation. The wallet is with V, `thefts({open: true})` is empty and `skip(600)` causes no pat. (c) Reload at 1.00 s into a reach, before `clear`. V still has the wallet. (d) Call `fill(65)`. 64 remain, and the oldest has been settled with no suspect.
17. **Milestone 6, player view, an ordinary person.** Call `unstage()` and `population(true)`. Travel to the Arts Quad at `(45.899, 42.648, 5.342, 0.22)`, where the fight-or-flight spec places resident 100064 at `(46.57, 42.16)` talking to 100063. Move behind either one, aim at the right back pocket and hold interact for 1.10 s with nothing forced. The reach finds that resident's own wallet, `read()` lists the live value of every factor, and the result follows from them. If they have moved, use the nearest talking pair and report their IDs.
18. **Milestone 6, wide view, indoors and across the city.** Run `census()` at the Arts Quad, inside the Dana Porter Library, on a platform in Uptown Waterloo and on King Street in Kitchener. The last two were not confirmed in the map data, so use the nearest place with residents and report it, or report that none loads. At each place, every visible resident who stands or walks and is not excluded has a reachable wallet, and those seated do not, because they sit on `pocket1`. Each satchel in view is offered to a running player outdoors. The report lists producers without an adapter and the item that owes each one. Take one wide picture at each place.
19. **Milestone 6, edge case, walls and glass.** Travel to a room with a glass partition and door that `census()` names, or call `partition()` at LOT if it names none. Stand against the glass with V 0.80 m away on the other side, facing away. No reach is offered. Open the door, stage V 0.80 m beyond the opening and stand in it. The reach is offered.
20. **Milestone 6, performance.** At LOT, stage 43 residents with wallets in three rows 6 m apart, at `z` −958, −952 and −946 from x = −28. Call `follow(true)` behind one walking at 1.2 m/s with a reach held, and `chase` for four others. Restage the walker and the player every 7 s, because following for more than 8 s triggers the existing warning. First measure the same scene with the feature idle, since no frame time has been measured for this spec. Warm up for 10 s and measure for 60 s. The feature's own time from `cost()`, taken with the browser's real clock and not the harness's virtual one, has a median of at most 0.30 ms and a 95th percentile of at most 0.80 ms per frame (both chosen, to be confirmed after that first measurement). At most 1,200 triangles and 2 draw calls are added, and the textures take at most 0.67 MB.

## Out of scope

- Threats belong to crime-street-robbery, and knocking someone down first to the existing encounter and pick-up items.
- Bags, phones, keys and drinks belong to their own items.
- Reading a stolen phone, using a stolen card, selling goods, and when residents steal belong to the items under Hooks.
- Calls, police, searches and charges belong to witness-reporting, police-response, wanted-level and custody, and grudges to victim-aftermath-and-retaliation.
- Crouching belongs to crouch-and-sneak, stealth training to fitness-skills, and snatching from a bicycle to bicycle-riding.
- Planting an item in someone's pocket, cutting straps and working with a partner are not included.
