# Grabbing, holding and throwing people

## Summary

In a fight, pressing E on a person makes the player step in and take hold of their collar or arm with both hands. From there the player can keep them in place, walk them backward into a wall, turn them round and march them along, throw them to the ground, or pull a satchel out of their hand. The person fights back with tugs that can be seen and heard, and each tug loosens the player's fingers by an amount that depends on both people's strength. Strong people tear loose in a few seconds and heavy people are harder to move and throw. Grabbing a bystander while a fight is on makes them part of it and is an assault that witnesses report. The same service later serves driver pulls, takedowns and residents who grab the player.

## References

I wrote this draft on 24 December 2026 and traced it through the code, on a computer that cannot run the game, a browser or Blender and cannot play video. I opened only web pages whose address I knew, ran only small Node scripts, timed no footage and ran no acceptance check.

### How other games do it

- [Shacknews, How to fist fight in Red Dead Redemption 2](https://shacknews.com/article/108127/how-to-fist-fight-in-red-dead-redemption-2), 25 October 2018. Grapple has its own button beside the punch, and the held person taps a button to break free. Take one grab button, and a hold that is a contest.
- [Wikipedia, Sleeping Dogs](https://en.wikipedia.org/wiki/Sleeping_Dogs_(video_game)), read 24 December 2026. Attacks on the surroundings are "performed by dragging enemies to certain objects". Take a hold that walks, and walls that matter.
- [Wikipedia, Bully](https://en.wikipedia.org/wiki/Bully_(video_game)), read 24 December 2026. Authority figures "grab and subdue the player, who may fight back". Take one system both ways.
- [GTA Wiki, Fist](https://gta.wiki/w/Fist), edited 19 December 2026. It lists no grab for any GTA game, so GTA V sets our standard for weight and response, not for the hold.

### Timing evidence recorded in this project

- [player-ragdoll-and-get-up](player-ragdoll-and-get-up.md) recorded a two-handed catch in PUBG with 0.20 s of reach and then 0.30 s until the hands bear weight. [pick-up-and-hold](pick-up-and-hold.md) recorded a Super Mario 64 grab with both hands on after 180 ms and the load taken 240 ms later. Take that order: reach, close, load.
- [damage-model](damage-model.md) stepped a [GTA V street punch](https://media.tenor.com/VsemAiOiyA4AAAAM/gta-punch.gif) (13 November 2020, 25/3 fps). From stepping in to arms overlapping is 240 ms. The reach below uses the same 240 ms for the same distance.
- [physics-and-ragdoll](physics-and-ragdoll.md) measured a fall of about 0.45 s to the ground and a rise of 0.95 s. Thrown people use both unchanged.

No project document has counted a grab, a hold or a throw in GTA V or Red Dead Redemption 2, so those timings are chosen. Check 22 compares them with video.

### Bodies and strength

- [Wikipedia, Collar tie](https://en.wikipedia.org/wiki/Collar_tie), edited 9 March 2025. A hold with one or two hands behind the neck. Take both.
- [Wikipedia, Clinch fighting](https://en.wikipedia.org/wiki/Clinch_fighting), edited 29 June 2025. Clothing can be used "to gain leverage or unbalance them", and a clinch weakens punches. Take both.
- [Wikipedia, Kuzushi](https://en.wikipedia.org/wiki/Kuzushi), edited 9 September 2026. Unbalancing is the first stage of a throw. Take a throw that works better the way the pair already moves.
- [CCOHS, Pushing and pulling](https://www.ccohs.ca/oshanswers/ergonomics/push1.html), revised 20 December 2022. The limit is 225 N for a push with the whole body and 110 N with the arms extended. So a failing grip shows as straightening arms.
- [CDC, Body measurements](https://www.cdc.gov/nchs/fastats/body-measurements.htm), data from August 2021 to August 2023. Mean weight is 90.3 kg for men and 77.9 kg for women, so 50 to 100 kg is ordinary beside our player at 75 kg.
- [Wikipedia, Assault](https://en.wikipedia.org/wiki/Assault), read 24 December 2026. Canada's section 265 covers force applied "without their consent", so a grab alone is an assault here.

### The present game

The main code is in [encounters.ts](../../src/encounters.ts), [connections.ts](../../src/connections.ts), [crowd.ts](../../src/crowd.ts), [main.ts](../../src/main.ts), [the resolver](../../src/things/interaction-arbitration/index.ts), [the animation layers](../../src/things/character-animation/layers.ts), [falls.ts](../../src/things/physics-and-ragdoll/falls.ts) and [the satchel owner](../../src/things/inventory-and-ownership/live.ts).

- E on a standing person is Talk, with priority 100 and a reach of 2.95 m. People in an active encounter are not offered Talk, so E is free on a fighter.
- `strike(…, extraction = true)` starts an encounter without damage. The driver pull uses it and records an Assault of 15. On a person already fighting it would restart their mode and counter.
- Someone in an encounter who falls and gets up walks home in the mode `return`. They do not fight on.
- While an action is reserved, `can` refuses `jump` and the phone, so Space and P do nothing.
- `chase.encounter` already moves the camera to the right outdoors when anyone in an encounter is within 3.6 m.
- `separate` keeps the walker 0.66 m from anyone in an encounter, and `separateContacts` 0.69 m from others. A hold has to be closer.
- `impacts.ts` ignores a body that hits fixed ground, so a fall costs a resident no health.

[character-animation](character-animation.md) and [physics-and-ragdoll](physics-and-ragdoll.md) are built. `melee-punching` has no code or spec, so use the shipped punch, which can touch from 133 to 320 ms and is ready again at 480 ms. [block-and-dodge](block-and-dodge.md) and [fight-or-flight-response](fight-or-flight-response.md) are specs without code, and each use of them has a fallback.

## Player experience

A man on the Arts Quad has just swung at me and missed. I press E. I step in and both fists close on the front of his jacket. He plants his feet and heaves back. My arms jerk out straighter and I hear the seam creak.

I hold W. He goes back in short, unwilling steps until his shoulders meet the wall of Tatham Centre. Now his heaves are half as good. I click, he goes over my hip and lands on the paving, and his satchel slides away.

The next one is a big man, and I am tired. Two heaves and his collar is out of my fingers.

In a good version I can say why I lost him, and the camera and W, A, S and D still obey me. Space gets me out at once. In a bad version two bodies slide around with hands in the air, a gauge fills up, or my character plays a film that I cannot stop.

## Behaviour and numbers

Every value here without a named source is chosen, for the reason beside it. "Shipped" values are in the present code. Times are milliseconds of game time, distances are metres between the centres of the feet, and DP is damage points, where a fist does 20.

The **captor** holds and the **held** person is held. Until `break-free` exists, the captor in play is always the player.

### When E grabs

E grabs only while a fight is on, by the definition of `block-and-dodge`: someone within 6 m on the same floor is in the mode `fight`, or a player's punch is under way or had its result in the last 4,000 ms, or a blow reached the player in the last 4,000 ms. Until that spec is built, read punches from `encounters.swing.start` + 320 ms, because `city.strike` also marks thrown objects, and blows from damage events with the cause `counter` or `bite`, because any damage sets `encounters.hurt`. A punch into empty air counts, so that is how a player starts on a peaceful person. Outside a fight E is always Talk, so that a conversation never becomes an assault by mistake.

Then a person who can be grabbed is offered as "Grab" in place of "Talk". Beyond 1.15 m Talk stays. The resolver ranks what the player aims at first, as today. For equal aim Grab has priority 185, below a loose satchel (190) and above a vehicle (180).

|Condition|Rule|Reason|
|---|---|---|
|Distance|1.15 m or less|a step of 0.59 m then reaches the closest hold, 0.56 m|
|Height difference|0.23 m or less|the shipped step limit for residents|
|Line|no wall, glass, counter, fence or car between the chests|hands may not pass through things|
|Age|16 or older|children cannot be hurt or held, as in `fight-or-flight-response`|
|Posture|standing, or sitting on an open bench or chair|a sitter is pulled up in 400 ms before the first tug. The crowd draws anyone in an encounter standing at once, so this rise needs its own pose|
|Not offered|people lying down, in a vehicle, train or water, behind a counter, on a bicycle, in a wheelchair, already held|no safe hand targets, or another item owns them|
|Player|on foot, on the ground and free to punch|the same conditions as a punch|
|Player's hands|empty or, from milestone 5, one hand with a carried satchel|see One hand below|

### The grab

Time 0 is the frame that E goes down.

|Time|What happens|
|---|---|
|0|The action is reserved. The player turns to the target at up to 360° a second and steps in. Walking input is not used until 240.|
|0–240|The step speed is the player's own speed toward the target plus 2.5 m/s, at most the shipped run of 5.8 m/s, and it stops at 0.56 m. From standing that is at most 2.5 × 0.24 = 0.60 m. Both hands rise in 120 ms and open.|
|0–160|Space, or a dodge tap, cancels. The arms drop in 120 ms and nothing is spent. After 160 the grab plays out.|
|240|The hands close. This is the only contact test, once.|
|240–440|On a catch, the cloth tightens and the pair turns to its place in the view. Movement already works.|
|240–500|On a miss, the hands close on air and return. A punch, a grab or a guard works again at 500.|

**The contact test.** It catches when the target is 0.66 m or closer, within 35° of the player's facing, within 0.23 m in height, and the line is clear. Only the person who was offered counts.

Before the result is used, call `meet` from `block-and-dodge` with the kind `grab` and a dose of 0. A side step avoids a grab. A guard and a duck do not. If that service is absent, the result is `open`. A catch costs 5 stamina, as a punch does. A miss costs 8.

**A person who moves.** From 1.15 m a runner at the shipped 3.55 m/s escapes a walking player, whose 1.93 + 2.5 = 4.43 m/s gains 0.21 m in 240 ms and leaves 0.94 m. A running player gains (5.8 − 3.55) × 0.24 = 0.54 m, which leaves 0.61 m and catches. A walker catches a runner from 0.87 m or less.

**Buffer.** E pressed in the last 200 ms of a punch waits and starts when the punch finishes, at 480. Earlier presses, and a second E during the reach, are dropped.

**Being hit.** An unguarded blow on the player before 240 ends the reach, with the 260 ms return and no stamina cost. A blow at exactly 240 loosens the new grip instead. If the target has fallen, left the drawn crowd or been grabbed by someone else by 240, it is a miss.

### The two holds

||Collar hold|Arm hold|
|---|---|---|
|When|grabbed from the front 220° of the person|grabbed from the 140° behind them, or after turning them round|
|Player's hands|both on the front of the collar|one round the upper arm, one on the back of the collar|
|Held person|faces the player, one hand on the player's wrist|faces away, the free arm out for balance|
|They can punch|yes|no|
|Used for|pinning and pushing backward|marching along|

The distance is `0.66 − 0.001 × G`, where G is the grip from 100 to 0. That is 0.56 m at full grip and 0.66 at none. With an upper arm of 0.31 m and a forearm of 0.27, the wrists are then 0.458 to 0.558 m from the shoulders and the elbow opens from 104° to 148°. The arm reaches 0.576 m at most, so it never locks.

The held person stands 20° to the right of the camera's forward line, so that their face and hands are visible past the player's shoulder. Judge the angle outdoors, where the camera shift above applies, and indoors, where it does not.

**Turning them round.** From a collar hold, W held for 600 ms turns the person round into an arm hold in 500 ms when they are still, or when their strength ratio q is 0.8 or less. Others stay facing the player and are pushed backward. Against a wall nobody is turned.

### Strength and weight

The player's power is `P = (100 + 50 L) × (1 − 0.25 w)`. L is trained strength from 0 to 1 from `fitness-skills`. w is tiredness from `block-and-dodge`: 0 at a quarter of the stamina or more, 1 at none. P runs from 75, exhausted and untrained, to 150, fresh and fully trained.

A resident's power R is a base from their build, multiplied by each factor that applies.

|Build|R base|Mass M|
|---|---|---|
|slight|70|55 kg|
|narrow|85|65 kg|
|medium|100|78 kg|
|broad|125|92 kg|
|full|110|100 kg|

Builds come from the population record, and a medium person equals an untrained player. The present walking crowd has no build. There the base is 75, 100 or 120 for a stamina of 3, 4 or 5, and the mass comes from the body that is drawn: `M = 75 × (scale / 0.97)³ × width`, with `scale` and `width` from `Crowd.appearance`. Ids 100000 to 104999 gave me 50.4 to 94.4 kg, median 70.9.

|Factor on R|Value|
|---|---|
|Age 16 or 17|0.9|
|Age 50 or more|`1 − 0.012 × (age − 49)`, at least 0.5, which it reaches at 91|
|Combat training, from `resident-combat-behaviour`|1.2|
|Health|`0.6 + 0.4 × DP / full DP`, so 1.0 unhurt and 0.6 near zero|
|Tired, with the same w|`1 − 0.25 w`|

The strongest possible person is 125 × 1.2 = 150. The **strength ratio** is `q = R / P`, held between 0 and 2. R 150 against P 75 is exactly 2.

### The struggle

The person tugs 600 ms after the hands close and then every 1,200 ms. For 200 ms before each tug the feet plant and the shoulders drop. Each tug takes

`loss = round(25 q³)`, at least 1 and at most 100

from G. Against a wall the 25 becomes 12.5, because they cannot swing their weight.

|q|Loss, open|Free at tug|Loss, pinned|Free at tug|
|---|---|---|---|---|
|0.5|3|gives up|2|gives up|
|0.75|11|gives up|5|gives up|
|0.79|12|gives up|6|gives up|
|0.8|13|8th|6|gives up|
|1.0|25|4th|13|8th|
|1.2|43|3rd|22|5th|
|1.5|84|2nd|42|3rd|
|2.0|100|1st|100|1st|

- **Giving up.** After eight tugs that did not free them, for a runner at 600 + 7 × 1,200 = 9,000 ms, a person goes still for the rest of the hold: head down, hands open, no more tugs. G climbs back to 100 at 50 a second.
- **Going still at once.** People whose act is freeze, beg or shield go still when the hands close. Without `fight-or-flight-response`, this is anyone whose resolve is below 0.2, which was 20.5% of those 5,000 ids.
- **Fighters punch.** A fighter in a collar hold spends every third beat on a punch in place of a tug, with the wind-up and rules of `block-and-dodge` and a dose of 10 instead of 20, because there is no room to swing. In an arm hold or against a wall they only tug.
- **Being hit.** Any unguarded blow on the player takes 25 from G. A stagger, a knockdown or 30 DP or more in one blow ends the hold. The player cannot guard with full hands.
- **Other attackers.** A held body counts as a wall in their line test and in their steps, so they walk round it.
- **Stamina.** Each tug costs the player 3 and the resident's own pool 4.

G never appears on the screen. At 30 or less the fingers slip on the cloth and a tearing sound plays at each tug.

**Two worked holds.** Alex, resident 100064, has a stamina of 5, so R is 120, q is 1.2 and each tug takes 43. G is 57 at 600 ms and 14 at 1,800. His third beat, at 3,000, is a punch. If it lands he is free at about 3,500, and if not, at his third tug at 4,200. Hit once first, his R is 120 × 0.92 = 110.4 and each tug takes 34, so a landed punch leaves 7 and he is free at 4,200.

**Breaking free.** At G = 0 the held person throws both arms up and out and knocks the player's hands away. The player cannot grab, punch or guard for 350 ms, but can walk at once. The pair separates to 0.90 m over 200 ms, less if there is no room. A fighter's next punch cannot start its wind-up for 260 ms or touch before 660 ms. Anyone else runs.

### Moving someone

W, A, S and D stay relative to the camera and move the pair. The player's walking speed becomes

`1.4 × m` with `m = clamp(P / 100 × 75 / M, 0.3, 1)`

and × 0.6 while the person resists. During the 300 ms around each tug it is also × 0.25.

|P|M|Still, m/s|Resisting, m/s|
|---|---|---|---|
|150|100|1.40|0.84|
|100|75|1.40|0.84|
|100|100|1.05|0.63|
|75|100|0.79|0.47|

Today m is at least 0.75 × 75 / 100 = 0.56.

Turning the camera swings the pair at up to `120° × m` a second. Shift does nothing in a hold.

Scale the size of the walking input, so that the player controller keeps doing collision, steps and gait. Sweep the held person's body to its new place with `probeMove` and test it with `canStand`: a step of 0.23 m at most, no water, no blocked ground and no map edge. Do not copy the test in `Encounters.step`, which refuses every point inside a building. Both people then move by the smaller of the two distances, which may be 0.

Kerbs and stairs work. The hold ends if their feet are more than 0.45 m apart in height, more than two ordinary steps.

### Against a wall

If the held person's back is pushed toward a solid surface, within 0.10 m of touching it and 40° of facing straight away from it, for 150 ms, they are pinned. The surface must look at least 1.1 m high, so that it reaches the ribs. Walls, shop windows, closed doors and parked cars count. Their shoulders and head go back against it, and no farther. Anything lower only stops them.

Pinning does no damage and never breaks glass. Walking along or away from the wall ends it with a 150 ms move back to the open pose. A door that opens or a car that moves ends the pin and leaves the hold.

The Arts Quad sign has a collision box 2.71 m high round a base of 0.80 m with separate letters above. Let such boxes carry a `pin: false` mark.

### Throwing

A left click throws. The throw goes in the direction of the held movement key relative to the camera, or straight ahead with none.

|Time from the click|What happens|
|---|---|
|0–180|Load: the player turns the hips under and lifts the elbows|
|180|The result is decided|
|180–400|Drive: the held person goes over the hip, or stumbles|
|400|Release: the fall passes to physics|
|700|The player can act again|

The score is `T = P × 75 / M × b − 0.4 R`. The last part counts only while the person resists. b is 1.25 if the pair moved at least 0.2 m within 45° of the throw's direction in the last 500 ms, and 1 if not. **They fall if T is 20 or more.**

|P|M|R|T standing|T with movement|Result|
|---|---|---|---|---|---|
|100|75|100|60|85|falls|
|100|100|150|15|33.8|falls only with movement|
|75|100|125|6.3|20.3|falls only with movement|
|75|100|150|−3.8|10.3|never while resisting|
|150|100|150|52.5|80.6|falls|

At P 75 and M 100 the resisting speed is 0.47 m/s, or 0.24 m in 500 ms, so even that player can earn b between two tugs. After 180 ms of a throw no tug comes.

**They fall.** At 400 set the encounter to `down`, call `bindRig(person, resident, M)`, because the default mass is 75, and then `knockDown(body, undefined, true, velocity)` with a horizontal speed of `clamp(2.6 × 75 / M, 1.3, 3.0)` m/s in the throw's direction and nothing downward. That is 1.95 m/s at 100 kg and 3.0 at 65 kg or less, so the 0.45 s fall carries them 0.9 to 1.4 m. It stays below the 3.2 m/s at which one body knocks another over. At the first `impact` event between `rig/Hips` or `rig/Spine` and the owner `world`, send 10 DP once with the cause `shove`, because landing on fixed ground gives none. Contacts with a car or a person add the present impact rules. `knockDown` drops no satchel, so call `city.impact(resident, 'throw/' + id)`, or `encounters.drop` if that returns false.

**They stumble.** They step 0.5 m, stay up, and the hold ends as if they had broken free.

**Where it may go.** Before the throw, check the 1.5 m ahead for water, blocked ground and a drop of more than 0.5 m. If it is not clear, turn the direction by 15° at a time, up to 60° to each side, nearest first. If nothing is clear, they are put down on the spot at 0.5 m/s. Nothing built today handles a person thrown into water or off a balcony.

A throw costs 10 stamina, whatever the result. With less it still works and stamina goes to 0.

**Getting up.** Physics decides when they rise, and `fight-or-flight-response` what they do next. Until it exists they walk home. `step` removes an encounter 24 s after its `until`, and the person then jumps to their own place. So at `recovered` set `until` to now, and give the walk home as long as its distance needs at 0.95 m/s after a fall and 1.45 otherwise, at least 24 s.

### Taking what is in their hands

While holding someone with something in their hands, the E prompt reads "Take satchel", with the item's name. A tap, released before 400 ms, takes it, and the times below count from the release. Without such an item the prompt is "Let go" and the press lets go at once. Holding E for 400 ms always lets go.

Today only satchels can be taken. A later item in the person's hand works the same.

The player's left hand leaves the collar, reaches the item in 260 ms and pulls for 260 ms. It succeeds if the person is still or if P is at least 0.7 × R, tested at the first touch. For a fresh, untrained player that is R up to 142. On a success the item is in the player's left hand at 520 and the hold goes on with one hand. On a failure G loses 20 and the hand returns. A tug during the 520 ms does 1.5 times its loss.

If the hold ends before 260, nothing changes hands. From 260 to 520 the item falls between them if the hold ends.

**One hand.** With a satchel in the left hand the player can use only the arm hold with the right hand. G starts at 70 and cannot pass it, and nothing more can be taken. A grab from the front then holds the near sleeve.

### Letting go

E with nothing to take, E held for 400 ms, or Space lets go at once. The hands open in 120 ms and the player can move on the same frame. Space does not also jump. This always works, also during a tug, a pin or the first 180 ms of a throw. After 180 the throw ends first, at most 220 ms later.

A fighter who is let go goes on fighting. Someone else runs or backs away.

### What it means to others

- From milestone 1, a catch on a person with no encounter, or in the mode `return`, starts one through the driver pull's call, with no damage. The person then fights or resists and runs by their own resolve.
- The first grab on a person in an encounter records an "Assault" of 15, the driver pull's amount. Grabbing them again in that encounter adds none. A throw that puts someone down records "Assault" of 25, as a punch does. A satchel records the shipped "Bag taken" of 18. Take the evidence with `city.perception.prepare('strike', person)` before the catch or fall and pass the person as the victim to `state.incident`. An unseen grab has no fine but, like every incident today, is listed and lowers the victim's trust to −2 or less.
- Grabbing someone who is calling 911 ends the call through `interrupt(id, 'grabbed')`.
- People nearby react through `fight-or-flight-response` as they do to a punch. Grabbing police belongs to the crime items.

### When a resident holds the player

The service takes any captor and any held person. A resident's hold on the player uses the same distances, beats and formulas with the roles exchanged. `break-free` owns the player's keys and the struggle, and `resident-combat-behaviour` decides who tries it. The player keeps the camera, and walking against the hold shows as a pull.

Until `break-free` exists no resident grabs the player. The test control can start such a hold, which ends by itself after 3,000 ms.

### Sound

|Sound|When|Made from|
|---|---|---|
|Cloth snatch, 110 ms|hands close|noise from 700 to 3,000 Hz with a hard start|
|Strain, 300 ms|each tug, at the held person|an out-breath with cloth noise, louder with q|
|Slipping cloth, 180 ms|each tug at G of 30 or less|rising noise from 1,500 to 4,500 Hz|
|Back on wall, 120 ms|pinned|a 110 Hz thud and the surface's own sound|

The audio service plays them as `instrument` sources without files until `combat-and-body-foley` replaces them. The strain has a message on the `sound` channel as its `textKey`, "[Struggling]", at most once every 4 s for a hold.

## States and edge cases

**Order inside one frame.** The main loop poses the crowd and handles blows before it updates the features. In this feature's update handle the blows since the last one, then tugs, Take, the throw's decision, letting go and movement. Draw the pair later in that frame, as the changes below say.

**One owner each.** A captor holds one person and a person has one captor. If two grabs close in one frame, the lower actor ID wins and the player always wins. The other misses.

|Event|Result|
|---|---|
|Player knocked down, staggered, hit by a vehicle|the hold ends on that frame, both hands open, no break pose|
|Held person knocked down, unconscious or dead|the hold ends and physics owns the body|
|Player opens the map, phone or a menu, is arrested, travels or enters a vehicle|lets go|
|Page loses focus or is hidden|lets go and drops held keys, from the event itself, because updates stop|
|Held person leaves the drawn crowd, changes floor, or their record goes|lets go|
|A door closes between them, or a car drives between|the hold ends as if they broke free, without the arm movement|
|A hand cannot reach its place|move the target to the nearest reachable point before the layer is fitted, because one unreachable target stops both layers at once. After 500 ms of this, let go.|
|On a tram or lift that moves|not offered. A hold carried into a lift continues.|
|Held person's encounter time runs out|`until` is moved to at least 8 s after the release|
|Player's strength, stamina or health changes|used from the next beat|

**Start and stop.** The five states reaching, holding, throwing, taking and ending have time limits of 500, none, 700, 520 and 350 ms. A state that lasts 100 ms beyond its limit ends the hold and both animations. Stopping the feature ends all holds.

**Failures.** An error in `setup` stops every feature and the map, so catch everything there except a missing required service. An error in `update` stops only this feature, and its cleanups must then remove every hook. If the paired animation is refused at 240, it is a miss. If `knockDown` returns false, the person stumbles. If the inventory refuses the satchel, the hand returns empty, and G is not reduced. Listeners must be short, and one that throws is reported and skipped. No failure may leave a person who cannot walk, a reserved action or a scaled walking speed.

**Saving.** The hold is not saved. After a reload it and the encounter are gone. Health, incidents and the satchel's place stay, saved by their owners as today.

**Long frames** process every beat, contact and decision in the order of their times.

## Interfaces

### Files and start

Code goes in `src/things/grapple-and-holds/`: `rules.ts` for the pure numbers, `holds.ts` for the state, `offers.ts`, `move.ts`, `throw.ts`, `take.ts`, `pose.ts`, `sounds.ts`, `qa.ts` and `thing.ts`. Tests go in `tests/grapple-and-holds.test.mjs` and tools in `tools/things/grapple-and-holds/`.

The feature requires `interaction-arbitration`, `player-activity-state`, `player-controller`, `damage-model`, `character-animation`, `physics-and-ragdoll`, `inventory-and-ownership`, `perception`, `resident-model`, `audio-system` and `localized-text-system`. An unknown name in `requires` stops every feature from starting, so add `melee-punching`, `block-and-dodge`, `fight-or-flight-response` and `fitness-skills` only when each exists.

### What it provides

```ts
type HoldKind = 'collar'|'arm'
type Ending = 'released'|'broke'|'thrown'|'stumbled'|'downed'|'lost'|'stopped'
interface Hold { id:string, captor:string, held:string, kind:HoldKind, limb:'collar'|'armL'|'armR',
  hands:1|2, since:number, grip:number, still:boolean, pinned:boolean,
  state:'reaching'|'holding'|'throwing'|'taking'|'ending', q:number, mass:number, canMove:boolean }
interface Holds {
  grab(q:{captor:string, target:string, kind?:HoldKind, unseen?:boolean}): string|undefined
  attach(q:{captor:string, target:string, kind:HoldKind, grip?:number, still?:boolean}): string|undefined
  release(id:string, reason:Ending): void
  throwHeld(id:string, direction:[number,number]): boolean
  take(id:string, item?:string): boolean
  loosen(id:string, amount:number, cause:string): void
  read(actor:string): Readonly<Hold>|undefined   // as captor or as held
  power(actor:string): number
  mass(actor:string): number
  move(id:string, step:[number,number,number]): [number,number,number]
  onUp(fn:(actor:string, by:string)=>void): () => void
  subscribe(listener): () => void
}
```

`grab` runs the whole reach. `attach` starts a hold already in contact and refuses above 0.66 m. `move` returns the step that both bodies can make.

`subscribe` sends `reached`, `missed`, `held`, `tugged`, `pinned`, `unpinned`, `turned`, `stilled`, `taken`, `thrown`, `landed`, `broke`, `released` and `ended`. Each has the hold ID, both actors, the time and the point. `ended` comes exactly once for every `held`, last. Listeners are called at the end of the update.

### What it uses, and what to do without it

|Need|Owner|Until it exists|
|---|---|---|
|Ready time and state of the player's punch|`melee-punching`|`encounters.swing` and the shipped 480 ms|
|`meet`, wind-ups for the held fighter's punch, tiredness|`block-and-dodge`|result `open`, w 0, and the shipped arm swing touching 480 to 670 ms after the beat|
|`spend` and the stamina pool|`sprint-and-stamina`, then the pool of `block-and-dodge`|no costs at all, never a second pool|
|Act of a person, `interrupt`, reactions of others|`fight-or-flight-response`|`respond` in `encounters.ts` and resolve below 0.2|
|L|`fitness-skills`|0|
|Step in, and the walker|`player-controller`, `probeMove` and one `requestMove` per 1/120 s solver step, with a new token and the session, generation and step from `readMotion()`|none needed|
|Collision of the held body|`probeMove` and `canStand` of the same service|none needed|
|Both bodies' animation|`character-animation`, `pairBodies` with the kind `paired`, `setTargets` and `fitContact`|none needed|
|Fall and rise|`physics-and-ragdoll`, `bindRig`, `knockDown` and `on` with `down`, `impact` or `recovered`|none needed|
|10 DP|`damage-model`, `contact(key, 'player', 'shove', …)` with the key from `encounters.register(id)`|none needed|
|Satchel|`inventory-and-ownership`, see the changes|none needed|
|Struggle of a held player|`break-free`|the 3,000 ms limit|

`pairBodies` needs a target on both bodies. In a collar hold the second is the held person's right hand on the player's left wrist, in an arm hold their free hand on their own thigh.

### Changes to existing code

|Present code|Change|
|---|---|
|`interaction-arbitration`, `register` (no change)|Register a provider directly, as `held-props-and-grips/loose.ts` does, because `Controls.sources` passes on only `query` and `begin`. Outside a hold it offers "Grab". In the last 200 ms of a punch `can('fight')` refuses, so offer Grab with the intent `cancel` and the punch's owner and token, as `cabins.pulling` does in `main.ts`, and let `begin` only note the press. In a hold every offer uses the intent `cancel` with `{owner: 'grapple', token}`, `self` and `continuation`: one for E with the priority 240, a plain press for Let go or `{duration: 0.4, on: 'crossing', tap: true}` when there is something to take, and, from milestone 4, "Throw" on the `primary` slot with the view's own item.|
|`life.ts`, the Talk offer (no change)|Put the Grab offer at the same space, 1.34 m high with an allowance of 0.79. The aim then ranks both equally and 185 beats 100.|
|`player-activity-state` (no change)|Register the owner `grapple` with `{fight: 1}`. Call `begin('fight', {owner: 'grapple', hands: 2, movement: 'free'})`, with 1 hand beside a satchel, `commit` at 240 and `finish` at the end. Other fights and `jump` are then refused, but `run` is allowed, so the movement filter must clear it. The load kind `person` belongs to `carry-people-and-animals`.|
|Space and the jump button in `input.ts`|`permits('jump')` returns first today, in `keydown`, `onpointerdown` and `onclick`. Ask the hold before it in all three. It releases and uses up the press.|
|`phone()` in `connections.ts`|Let go before the `openMenu` test, beside `reversePropReach`, or P does nothing. The map does open, so let go from `activity.subscribe` when the focus changes, because updates stop meanwhile.|
|The input chain in `main.ts` line 734|Pass the movement through one more optional filter after `city.satchels.movement`, which scales its size and clears `run`.|
|`target` in `player-controller/drive.ts`|It turns the body toward the travel. During a hold own the stance hook that `block-and-dodge` asks for, or add the same hook.|
|`separate` and `separateContacts`, also through `controller.separate`|Skip the held person and, from 0, the person being reached for. A bystander would otherwise stay 0.69 m away, outside the 0.66 m of a catch.|
|`Reaction` in `encounters.ts`|Add an optional `held` ID. `step` skips walking, `counter` and the end time for that person but still takes `dt` from `route.time`, and `reactionPose` leaves their pose alone. A fighter's steps and `visible` treat the held body as a wall 0.29 m in radius. The 24 s for the walk home become the longer time given under Getting up.|
|`seated` in `physics-and-ragdoll/falls.ts`|`Crowd.find` keeps the action `seated` for a bench sitter, so `bindRig` and `knockDown` refuse them. Add an optional `stood` mark to `Reaction` and let it count as standing.|
|`strike` with `extraction` in `encounters.ts` (no change)|Used for a catch on a person without an encounter or in the mode `return`. Pass `crowd.dogs.visible.has(id)`. If it returns nothing, the grab is a miss.|
|`damage` in `encounters.ts`|It always sends the 20 DP of a `counter`. Add the optional dose that `block-and-dodge` asks for, for the 10 DP punch.|
|`clearStrike` in `connections.ts`|It is private. Make it callable for the line test. It uses both `life.visible` and a solver ray, so glass stops it.|
|`property` in `encounters.ts` and `inventory-and-ownership/live.ts`|Add the action `snatch`, one `take` change that checks that the holder is the owner and puts the satchel in the player's left hand in the same commit. Update `owners`, `carried`, `anchors` and `encounters.carrying`, and give the player's hands to the owner `bag`. Today it needs a drop and a pickup. `connections.taken` records it.|
|Crowd selection in `crowd.ts` (no change)|A person in an encounter within 5 m ranks first and is drawn in full.|
|After the last `life.pose` in `main.ts`, before `finishResidents`|Draw the pair from `controller.presentation()`, and move the held person's group too, because the crowd was posed earlier. Run after `block-and-dodge` if it is there.|
|The text catalogue|"Grab", "Let go", "Take {item}", "Throw" and the caption, in English and French.|

Callers that must keep working:

- `tests/encounters.test.mjs`, `free-roam`, `recovery`, `phillip-exit`, `driver-return` and `damage-model/model.test.mjs` build `Encounters` without hooks, so `held` must be optional.
- `tests/play.mjs` punches Alex and then presses E on his satchel, which must win over a person near it.
- `tests/contact.mjs` waits for the offer `life/100064/talk` after a fight, from 1.9 m, where Grab is not offered.
- `driver-contact-play`, `driver-interrupt-play` and `driver-opening-play` press E at a car, whose driver is never offered.
- `step` and `vehicleHit` are called in `falls.test.mjs`, `strike` in `grips.test.mjs` and `tools/things/held-props-and-grips/impact.mjs`, and `separateContacts` in `tests/city-life.test.mjs`, so new arguments go last and are optional.

### Items that build on this

This item owns grip, distance, the pair's movement and the throw's result. `player-hit-reactions` owns what a blow does to the player.

|Item|What it calls|
|---|---|
|`pull-driver-out`|`attach` at the end of its pull, then throw or let go. It owns the car and the door.|
|`sneak-takedown`|`grab` with `unseen: true`, which skips `meet` and the first beat and starts in the arm hold|
|`carry-people-and-animals`|`mass`, `move` and `power` for dragging and supporting. It owns lying people.|
|`resident-combat-behaviour`|`grab` for a resident, `power`, the training factor and `onUp`|
|`break-free`|`subscribe`, `read` and `loosen` when the player is held|

### Test control

Milestone 1 delivers `walk.grappleQA` on `?qa`, and each later milestone adds the parts that its checks use.

- `reset({seed})` ends all holds and encounters and restores health, by the `recover` steps that `block-and-dodge` gives for its own control, and stamina. `fight(id)` puts a resident in the mode `fight` without damage and stops their own punches until a hold starts.
- `place(id, distance, bearing, facing)` puts a selected resident near the player. `Crowd.find` copies standing residents from their fixed places every 228 ms, so it must hold the new place. `wall(distance, height, {glass, angle})` adds one plain wall across the player's front that both `phys.blocked` and the solver meet, and `wall(null)` removes all.
- `stage(name)` puts the player beside a real case, with a fight on: `lying`, `rider`, `driver`, `counter`, `bench`, `pond`, `drop`, `steps`, `doorway`, `window`, `door` or `car`. It records the place and fails if it finds none.
- `body(id, {R, P, mass, build, age, resolve, act, health})` forces values for this feature. `hold(id, kind, {grip, still})` starts a hold in contact.
- `press(code, ms)`, `release(code, ms)` and `click(ms)` put real input events at times after the call. `blow(ms, dose)` lands a blow on the player.
- `advance(ms)` steps `walk.update` at 1/60 s. `trace()` lists events with exact time, G, distance, both places, the hands' errors, speeds, T, stamina and health.
- `view(position, target, fov)` renders once from a separate recording camera. `cost()` gives the feature's own time. `fault(name)` makes one named step fail. `enable(false)` removes this feature's hooks alone.

## Coverage

The grab works on every standing resident aged 16 or older, outdoors and on indoor floors, across Waterloo, and in Kitchener once its streets can be reached. It works with all five body builds and the present crowd models. Pinning works on every building wall, shop window, closed door and parked car. The pair must fit through a doorway 0.90 m wide.

On touch the present context button reads "Grab", "Take" or "Let go" with the same tap and hold. The attack button or a tap on the view throws, the jump button lets go and the stick moves the pair. No button is added.

## Art direction

This is motion on the present bodies, with no new models, textures, gauges or icons. Animate both bodies as one scene and author at three grips: 100, 50 and 0.

- **Collar hold.** Fists closed at 1.38 m, 0.10 m to each side of the breastbone, thumbs up. Elbows below the wrists. The player's left foot is 0.25 m ahead and between the other's feet. The held person's chin is up 8°.
- **Arm hold.** The player stands behind the person's right shoulder. One hand is round the upper arm 0.12 m above the elbow, the other at the back of the collar at 1.42 m. The held person leans 6° forward.
- **Tug.** Feet plant, hips drop 0.04 m, then the shoulders pull away. The player's arms open first and the feet answer 80 ms later.
- **Slipping.** At 30 or less the fingers slide 0.03 m down the cloth at each tug.
- **Pinned.** Both shoulder blades and the back of the head touch the wall. The player's forearms are nearly upright.
- **Throw.** Hips, shoulders, then arms. The held person's feet leave the ground after 260 ms. The player's planted foot does not slide more than 0.025 m.
- **Broken free.** Both forearms sweep up inside the player's arms and outward. The player's chest rocks back 5°.
- **Still.** Shoulders down, hands open at the hips, eyes on the ground.

Hands stay within 0.02 m of the cloth they hold and enter it by 0.01 m at most. The clothes are part of the body mesh and cannot bunch. Heights scale with the held person's body. If that moves the player's wrists by more than 0.16 m, hold the lapel or the shoulder instead.

**Cost.** Nothing is added to draw. These limits are chosen and nothing has been timed, so first measure the shipped fight on Ralph: 0.20 ms a frame at the 95th percentile and 0.50 ms at most for one hold, 16 KB of kept memory and three sounds at once.

**Distance.** Everyone within 19 m of the player is drawn in full, so a held person has no reduced form.

## Milestones

```json
[
  {
    "title": "Step in, grab with both hands and let go",
    "goal": "In a fight E steps in and closes both hands on a person 240 ms later, a miss and a cancel recover cleanly, E or Space always lets go, and walk.grappleQA drives it."
  },
  {
    "title": "A struggle that strength decides",
    "goal": "Held people tug on a visible beat, grip falls by the strength of both sides, fighters punch from the hold, weak people give up and strong ones break free with a clear movement."
  },
  {
    "title": "Pushing, marching and pinning against walls",
    "goal": "The player pushes or marches the held person at a speed set by their weight, neither body enters anything solid, and a wall behind them halves their tugs."
  },
  {
    "title": "Throwing people to the ground",
    "goal": "A click throws the held person in the chosen direction into a physical fall with one 10 DP landing, movement helps, and people too heavy or strong for the player stumble instead."
  },
  {
    "title": "Taking satchels, bystanders and witnesses",
    "goal": "A tap of E pulls a satchel from a held hand without losing or doubling it, one hand can still hold, and grabs of bystanders are recorded once."
  },
  {
    "title": "All bodies, touch, holds on the player and the whole map",
    "goal": "Every build and age, touch play, a test hold on the player, restarts, the time budget and a comparison with footage pass across the map."
  }
]
```

## Acceptance checks

### Common setup

No check has been run, because nothing here is built. Run on Ralph with `node tools/things/grapple-and-holds/check.mjs N ../proof`, where N is the milestone.

- Use a capture-harness case with `when` set to `2026-09-17T17:03:00-04:00`, which is 21:03 UTC, `seed` 12345, `sky` Clear and a 960 × 540 desktop view, on `?qa` with no saved data.
- Wait for `walk.things.ready` and the `ready` class on the body. Call `walk.freeze()`, await `walk.streaming.drain()`, then call `walk.clockQA.pin(1789678980000, 'Clear')` and `walk.grappleQA.reset({seed: 12345})`. If `walk.nerve` exists, call `walk.nerve.friends(false)`.
- **Place A, Arts Quad:** await `walk.go(46.57 − sin(2.2) × 0.83, 42.16 − cos(2.2) × 0.83, 2.2 + π, 0.22)`, which is 45.899 m east and 42.648 m south. Alex, resident 100064, stands 0.83 m in front at (46.57, 42.16) with a satchel. His stamina is 5, his resolve 0.56684 and, by the formula above in Node, his mass 74.7 kg. Kiran, resident 100063, has a stamina of 4, 76.5 kg and no satchel, and is 0.64 m behind, so `place` him 5 m away unless a check uses him. By a Node test of the map, the 12 m ahead are clear.
- **Place B, Tatham Centre:** await `walk.go(39.215, 72.640, −2.6526, 0.22)`, which is 2.0 m from the middle (40.155, 74.405) of a 13.5 m wide outside wall, facing it. I found it in the map data, not by sight. If something is in the way, move along the wall and record it.
- **Stamina.** No stamina pool exists today. Until `sprint-and-stamina` or `block-and-dodge` supplies one, every stamina number below is reported as not tested, and the rest of the check must pass.
- Normal view: the player's own camera. Wide view Q at A: from (53.57, 10.54, 49.16) to (46.57, 6.54, 42.16) at 72°, drawn by a separate camera after the update. "Capture" means one picture in each view. At B the wide view is from 6 m along the wall, 3 m up, toward the pair.
- "Fight Alex" means `fight(100064)`, both at 100 health, and then `press('KeyE', 0)` at A, so that the hands close at 240, when the hold time h starts. The page steps at 1/60 s, so its times have a tolerance of 17 ms. Checks marked "in Node" call `rules.ts` and must be exact.

1. **Milestone 1, the grab.** Fight Alex. The offer reads "Grab". Expect `reached` at 0 and `held` at 240, once. The player must travel 0.83 − 0.56 = 0.27 m to (46.117, 42.490) ± 0.02 by 240, with 95 stamina and Alex still at 100 health. Both palms are within 0.02 m of his collar from 240 on. Capture at 120, 240 and 440. The normal view must show his face and both hands on his collar.
2. **Milestone 1, wide view and quiet Talk.** Play check 1 again and capture Q every 60 ms from 0 to 440. A planted foot may slide 0.025 m and a body enter the other by 0.01 m at most. Then at A with no fight expect "Talk", and E must open the conversation. Click at the air with Alex 3 m away and `place` him at 0.83 m. The miss is known at 320, so expect "Grab" until 4,320 after the click and "Talk" after it.
3. **Milestone 1, reach and misses.** Place Alex at 1.15 m and expect a catch. At 1.16 m expect no offer. In Node, a target running away at 3.55 m/s from 1.15 m is missed by a walker, at 1.15 − 0.21 = 0.94 m, and caught by a runner, at 1.15 − 0.54 = 0.61 m. In the page shift Alex 1.5 m away at 200. Expect `missed` at 240, 92 stamina, and a click at 480 that does nothing and one at 510 that punches.
4. **Milestone 1, letting go and cancelling.** Press Space at 100 and expect no contact and 100 stamina. Press it at 200 and expect the catch. In four runs let go at h = 100 by E, by Space, by P and by opening the map. The phone and the map must open. Before milestone 5 every press of E lets go, and after it E must be held for 400 here, because Alex has a satchel. Expect one `ended`, the player walking with W on the next frame and no jump from Space. In a hold, blur the page and expect the same.
5. **Milestone 1, who is not offered.** With a fight on try `stage` with `lying`, `rider`, `driver` and `counter`, Alex with a forced age of 15, and Alex behind `wall(0.4, 2.5, {glass: true})`. Expect no Grab offer. The sitter of `stage('bench')` must stand up within 400 ms and be held. Put Alex and Kiran in reach: the one under the centre of the view must be taken in ten of ten tries.
6. **Milestone 2, the numbers, in Node.** Expect the open and pinned losses for q = 0.5, 0.75, 0.79, 0.8, 1, 1.2, 1.5 and 2: 3 and 2, 11 and 5, 12 and 6, 13 and 6, 25 and 13, 43 and 22, 84 and 42, 100 and 100. Eight open tugs at 0.79 take 96 and end in `stilled`, at 0.8 they take 104 and free the person on the 8th. Expect P of 75 and 150 at its limits, R of 120, 110.4 and 72 for Alex at full, 80% and no health, and an age factor of 1, 0.988 and 0.5 at 49, 50 and 91.
7. **Milestone 2, Alex breaks free.** Fight Alex and touch nothing. Expect tugs at h = 600 and 1,800 with G of 57 and 14 and distances of 0.603 and 0.646 m. At 3,000 his wind-up starts. Force its contact at 3,500: 90 health, G below 0 and `broke`. The player's stamina is 95 − 2 × 3 = 89. Force a miss instead and expect the break at 4,200. After it the pair is 0.90 m ± 0.03 apart and the player can walk on the next frame, grab at 350 and not at 330. His next contact is not before 660. Capture at 500, 600, 1,800 and 200 after the break.
8. **Milestone 2, hurt, weak and still people.** Set Alex to 80 health, force his punch to land and expect G of 66, 32, 7 and a break at 4,200. With R forced to 75, the act `run` and P 100, expect eight tugs of 11, G 12, `stilled` at 9,000 and G 100 again at 9,000 + 88 / 50 × 1,000 = 10,760. With the act `freeze` expect no tug. From silent clips of the normal view a new viewer must say which of R 75 and R 150 will get free, nine times in ten.
9. **Milestone 2, blows during a hold.** Hold Alex with G 100 and call `blow(100, 20)`. Expect G 75. A blow of 30 ends the hold. Today the player stays standing, because `player-hit-reactions` is not built. A blow in the frame of a tug counts first. A blow during the reach at 200 ends it without cost. Put Kiran behind Alex in the mode `fight` and expect no blow from him until he has walked round.
10. **Milestone 3, speeds and weight.** At A hold Alex still in the arm hold and hold W. After 500 ms expect 1.40 m/s ± 0.05, and Kiran 1.37. With mass 100 expect 1.05 at P 100 and 0.79 at P 75, and × 0.6 for each while resisting. Turn the camera by 180° at once and expect the pair to take 1.5 s ± 0.1. Capture in both views after 2 s. No foot may slide, and Shift must change nothing.
11. **Milestone 3, pinned.** At B place Alex at 0.83 m, force R to 100 and P to 100, grab and hold W. His back starts 2.0 − 0.83 − 0.29 = 0.88 m from the wall and must come within 0.10 m. Expect `pinned` 150 ms after that, his shoulders and head within 0.02 m of the wall and not inside it, and no damage. Tugs then take 13 instead of 25. Hold S and expect `unpinned` and open tugs. Capture both views when he is pinned.
12. **Milestone 3, walls and edges.** With `wall(1.5, 1.09)` expect no pin and with `wall(1.5, 1.10)` a pin. At an angle of 39° expect a pin and at 41° none. Repeat a pin at `stage` with `window`, `door` and `car`, open the door and move the car, and expect `unpinned` first and no broken glass. The Arts Quad sign must not pin. March Alex round the Arts Quad for 60 s with seeded turns, then over the kerb and up the three steps of `stage('steps')` and through the 0.90 m opening of `stage('doorway')` into a building, where the pair must keep moving. Neither body may enter anything solid or water, or be over 0.66 m from the other.
13. **Milestone 3, turning round.** Force q to 0.8, still resisting, and hold W for 600 ms. Expect `turned` 500 ms later and no gap between hands and body above 0.03 m for longer than 250 ms. With q 0.81 expect him to be pushed backward. After turning, a fighter must not punch.
14. **Milestone 4, the throw.** Fight Alex and click at h = 300. In Node T is 100 × 75 / 74.74 − 0.4 × 120 = 52.3. Expect `thrown` at 400 after the click with 75 / 74.74 × 2.6 = 2.61 m/s, one `landed`, 90 health, his satchel on the ground, and 95 − 10 = 85 stamina. The player can punch at 700 and not at 680. He must get up and, without `fight-or-flight-response`, walk to his own place without a jump. Repeat with the sitter of `stage('bench')`, who must also fall. Capture at 180, 300, 400 and 850, and film both views at 60 frames a second.
15. **Milestone 4, too heavy.** With M 100, R 150 and P 100 expect T = 15, a stumble of 0.5 m and no damage. Then hold W from h = 700, after the first tug, and click at 1,300. The pair moves 0.63 × 0.5 = 0.32 m in the 500 ms before the decision, so expect 33.75 and a fall at 1.95 m/s. With P 75 and b forced to 1.25, expect 10.3 and a stumble. In Node check 20.0 as a fall and 19.99 as a stumble, and that a still person has no R part.
16. **Milestone 4, directions and places.** Throw with W, A, S, D and no key and expect the direction within 5°. With `wall(1.2, 2.5)` ahead expect the nearest clear direction, 15° steps apart, and with four walls a fall on the spot at 0.5 m/s. Repeat at `stage` with `pond` and `drop` and expect nobody in the water or over the edge. Throw Alex into Kiran and expect Kiran to stay standing. Press Space at 100 after the click and expect no throw, and at 200 the throw to finish.
17. **Milestone 5, the satchel.** Hold Alex and expect "Take satchel". Tap E for 100 ms. From the release, expect the hand on it at 260 and the satchel in the player's left hand at 520, with one "Bag taken". The hold goes on with G at most 70. Force R to 142 and 143 with P 100 and expect success and failure, with G 20 lower. End the hold at 200 and at 400 after the tap. Expect the satchel in his hand and on the ground. The inventory must always list it exactly once. Hold E for 400 and expect only "Let go". Capture at 260 and 520.
18. **Milestone 5, bystanders and records.** With Alex in the mode `fight`, grab Kiran, who is not. His resolve is 0.700, so he fights back, with no health lost. Repeat with his resolve forced to 0.3 and expect only tugs, and running after the break. With a witness in view expect one Assault of 15 for two grabs in the same encounter, one of 25 for a throw and one bag record of 18. Inside four `wall(2, 3)` that hide it from everyone, expect the same rows with a fine of 0. If `walk.nerve` exists, grab someone who is calling 911 and expect the call to end.
19. **Milestone 6, bodies, touch and places.** Hold, pin and throw one person with each build and the ages 16, 40 and 80 forced by `body`, because the walking crowd has no build and is 18 to 65, and the smallest and largest of 43 selected people. Hands stay within 0.02 m of the cloth. At 390 × 844 with touch, repeat checks 1, 10, 14 and 17 with the context button, stick and attack button. No new button may appear. Repeat checks 1, 11 and 14 at University Shops Plaza, `walk.go(268.4, −239.2, 0.534, 0.069)`, in rain at 19:00, on the east side at `walk.go(1404, 415, 0, 0.17)`, on a stair landing and in one room with 3 m clear, with `place` for the person and `wall` where no wall is near. If `walk.go` refuses Kitchener, report that.
20. **Milestone 6, a hold on the player.** Call `grab` with Alex as the captor and the player as the target. Expect the same hold with exchanged roles, `read('player')` with its ID, captor and limb, a free camera, and an end after 3,000 ms because `break-free` is absent. In 30 minutes of seeded fights no resident may start one alone.
21. **Milestone 6, failures and old behaviour.** Stop and restart the features 20 times, in each of the five states four times. Expect one set of listeners, normal walking speed and no held pose. Make the paired pose, `knockDown`, the satchel commit and a listener fail once each and expect the results under Failures. Run one update of 1,000 ms across a throw and expect one fall and one landing. Then the tests and replays named under Interfaces must pass.
22. **Milestone 6, comparison with footage.** A person who can play video counts a grapple, a push to a wall and a throw in Red Dead Redemption 2, and a grapple and throw in Sleeping Dogs. They record links, frame rates and frame numbers, and compare the reach with 240 ms, click to release with 400 ms, and a held man's struggle with 3 to 9 s. A difference above 100 ms in the first two, or a struggle outside that range, goes to the curator. They then fight for five minutes and note every hold whose end they cannot explain.
23. **Milestone 6, detail and cost.** At A hold Alex at G 57. Draw from the normal view, from Q and from 25 m along the line of Q and expect the same joint angles and distance in `trace()`. Pose him once with the `detail` argument of `Person.pose` false and expect equal rotations of the spine, chest, head and arms. Then on Ralph march a still person for 60 s after 5 s of warming up, with `enable` on and off. Read `walk.info()` directly after `walk.render()` and expect equal draw calls, triangles and textures. Time this outside the harness, which replaces `performance.now`. `cost()` averages groups of 100 frames, because the browser's clock steps by 0.1 ms. Their 95th percentile must stay within 0.20 ms and no frame may exceed 0.50 ms.

## Out of scope

- The punch belongs to `melee-punching`, guards, dodges and wind-ups to `block-and-dodge`, pushes without a hold to `shove-and-tackle`, choosing between opponents to `melee-targeting`, and dogs on a lead to `leash-handling`.
- How the player gets out of a hold, and police holds, belong to `break-free` and `arrest-and-custody`, and which residents grab to `resident-combat-behaviour`.
- Pulling drivers out, takedowns from behind and carrying belong to `pull-driver-out`, `sneak-takedown` and `carry-people-and-animals`.
- Chokes, joint locks, hostages and fighting on the ground are not built here. Friendly touch belongs to `paired-social-touch`, and fines and police response to the crime items.
