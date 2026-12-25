# Punching with left click

## Summary

Left click throws a punch at whatever is under the crosshair. Quick clicks chain a right, a left and a right hook. Holding the button draws the fist back for a heavier swing, and clicking at a run lunges. A hit stops the fist for a few hundredths of a second, sounds like what it struck, and makes a person flinch, stagger or fall according to their build and the blow. Walls, machines, cars and empty air are all valid things to swing at, and people nearby can see every swing. One owner in `src/things/melee-punching/` replaces the stroke that now lives in `src/connections.ts` and gives other fighting items one stream of stroke events.

## References

This spec was written on a computer that cannot run the game or play video. No footage was counted for it. The counts below were made by other finished specs in this project, and each is credited. No count was found for a three-hit chain, a held swing, a running lunge or hit-stop, so those values are marked chosen and must be judged in the running game.

- [GTA Online, street punch](https://tenor.com/view/gta-punch-bash-biff-clout-gif-19183579), 13 November 2020, 20 frames at 25/3 fps, counted in [perception](perception.md). The arm opens at frame 8 (0.96 s), meets the face at 10 (1.20 s) and is down at 14 (1.68 s). That is 2 × 0.12 = 0.24 s to contact and 4 × 0.12 = 0.48 s to recover. It supports a contact near 0.2 s and a recovery that is longer than the attack.
- [GTA V, dock fight](https://tenor.com/view/gta-v-gta-punch-shoot-railgun-gif-27263463), 18 December 2022, 43 frames at 25/3 fps, counted in an earlier project spec. The arm draws back at frame 10 (1.20 s), lands at 13 (1.56 s) and the other person is down at 19 (2.28 s). The drawn-back blow takes 0.36 s against 0.24 s for the plain one, which supports a heavy swing with a longer path.
- [Red Dead Redemption 2 at a wall](https://media.tenor.com/oLmB5OHKgBwAAAAM/john-marston-rdr2.gif), 3 February 2021, 10 fps, counted in [player-hit-reactions](player-hit-reactions.md). Contact is at frame 1, the chin is highest at 2 and the face is forward at 5. That is 0.10 s to the peak of a flinch and 0.40 s to its end.
- [Red Dead Redemption 2 on a ridge](https://media.tenor.com/Uejl6lf08i8AAAAM/off-cliff-red-dead2.gif), 16 June 2021, 10 fps, counted in the same spec. The weight shifts in 0.20 s and the body is square again after 0.60 s. This is the stagger reference.
- [GTA V, modified models](https://media.tenor.com/fb5y-Jgvb-kAAAAM/grand-theft-auto5-grand-theft-auto-v.gif), 16 August 2022, 10 fps, counted in the same spec. Contact at 2.9 s, flat at 3.9 s, feet under at 5.3 s. It supports the 2.4 s fall that [damage-model](damage-model.md) already uses.
- [Hit Feedback in Frames](https://gamedesignerx.com/blog/hit-feedback-in-frames-designing-impact-with-hit-stop-shake-and-knockback), 11 October 2026, read 23 December 2026. It suggests a freeze of 33 to 50 ms for a light hit and 8 to 12 frames for a heavy one, with attacker and target frozen for about the same time and input still accepted.
- [Hit Stop Game Feel](https://sharik.fr/game-feel/blog/en/hit-stop-game-feel/), undated, read 23 December 2026. It suggests 35 ms light, 70 ms heavy and 90 ms critical, and says that more than 120 ms reads as a lag spike. Both are advice, not measurements.
- [Fighting controls guide](https://www.gtabites.com/guides/fighting-controls-and-melee-combat), undated, read 23 December 2026. It describes tap for quick blows, hold for a heavy blow and sprint plus attack for a charging move. It gives no timing.
- The shipped stroke in `src/connections.ts` and `src/encounters.ts`, read at commit f70c840. A click is followed by a contact window from 0.133 s up to 0.32 s and by a 0.48 s lock. The shipped chain has four styles and restarts at the first while anyone within 2.4 m is running away. Those values are kept for the plain punch. Run again at 798aef1e from 0.83 m, the first contact came at 0.183, 0.133 and 0.200 s for styles 0, 1 and 2.

## Player experience

I click and the right fist goes out at once. It lands with a dull thump, both of us stop dead for an instant, and his shoulder turns. I click again before my arm is back, and the left follows without a gap. The third click is a hook that takes longer to recover from. A slight man goes over. A broad one takes one step back and looks at me.

I hold the button instead. My elbow goes back, my hips turn and my walk slows. He can see it coming and so can the woman at the bus stop. When I let go, the whole body follows the fist and he lands on his back. If I change my mind, I keep holding and the arm comes down by itself.

I run at someone and click. I travel the last step faster than I ran, the fist arrives with my weight behind it, and I come out of it at a walk.

I hit a brick wall and my fist bounces off it. I hit a vending machine and it booms. I hit nothing, and the arm still goes all the way out. A passer-by who saw me shadow-box moves aside. A passer-by with their back to me does not.

A bad version pulls me to someone I was not looking at, freezes the camera and traffic with every hit, throws a jab when I wanted to hold, drops my second click, lets the fist pass through a machine, slides a victim backwards on still feet, or lets me hold everyone still by clicking fast.

## Behaviour and numbers

### Words used here

A **stroke** is one swing of one fist. A **chain** is up to three strokes. **DP** is a damage point and **CP** is a condition point of a material, both from damage-model. **S** is the stroke's start on the game clock `player.elapsed`. **u** is the stroke's age, time − S. **h** is how long the button has been down. **c** is charge from 0 to 1.

### One press

A press is accepted when `activity.can('fight', {owner: 'combat', target: 'aim'})` allows it, the player is on the ground, the previous stroke has finished, and the selected item is fists or a satchel is carried. That is the shipped rule of the `equipment` source in `src/main.ts`, including its other refusals: seated, reading, in a life motion, or inside the closed repair shop. The same frame begins the fight action and raises the guard. Nobody but the player's body shows anything yet, and nothing is final.

All presses use one rule for the start:

```text
h ≤ 0.083 s    S = press time
h > 0.083 s    the stroke clock waits at u = 0.083 s until release, so S = release time − 0.083 s
c = clamp((h − 0.25) ÷ 0.60, 0, 1)
```

Times are sums of 1/60 s steps, so every comparison allows 10⁻⁶ s. Fifteen updates sum to 0.24999999999999997 and must count as 0.25.

The shipped straight right starts to extend at 0.083 s, so waiting there costs nothing that can be seen. The shipped second and third styles start at 0.012 s and are already 29% and 24% extended at 0.083 s. Their extension therefore starts at 0.083 s here too, with the farthest times unchanged. The extension at which each touched Alex in the game is then reached at about 0.165 and 0.217 s instead of 0.133 and 0.200 s, well inside the window. A 0.06 s click keeps today's timing. A 0.12 s click lands 0.12 − 0.083 = 0.037 s later than today's. The 0.25 s start of charging is chosen because it is about twice a normal click. The 0.60 s to a full charge is chosen so that a full charge, ready at 0.25 + 0.60 = 0.85 s, takes longer than two quick punches.

|h (s)|c|Dose (DP)|Kind|
|---|---|---|---|
|0 to 0.249|0|20, or 25 as the third of a chain|quick|
|0.25|0|20|heavy, uncharged|
|0.40|0.25|25|heavy|
|0.55|0.50|30|heavy|
|0.70|0.75|35|heavy|
|0.85 to 3.0|1|40|heavy, full|

The heavy dose is `20 + floor(20c + 10⁻⁹)`. The 20 and the 40 are damage-model's fist and charged doses.

A fist held for 3.0 s comes down with no swing, and the press ends as a cancel. The value is chosen. The button must then go up before a new press counts.

While h is 0.25 s or more the run input is ignored, so the player moves at walking speed, 1.93 m/s. No service does this today. The only place that filters movement is the line in `src/main.ts` that calls `city.satchels.movement(p, city.propMotion?.(raw) ?? raw)`. The feature adds `punching.movement(input)` around it, which clears `run` and nothing else. Turning is free. The crosshair is read at the launch, the moment the stroke clock passes 0.083 s, so a held swing goes where the player is looking when they let go.

### Four strokes

|Value|Quick 1 and 2|Quick 3|Lunge|Heavy|Source|
|---|---|---|---|---|---|
|Window opens, u (s)|0.133|0.133|0.133|0.133 + 0.07c|shipped, 0.07 chosen for the longer path|
|Fist farthest, u (s)|0.225, 0.213|0.237|0.225|0.225 + 0.07c|shipped styles 0, 1 and 2|
|Window closes, u (s)|0.32|0.32|0.32|0.32 + 0.07c|shipped|
|Dose (DP)|20|25|30|20 to 40|damage-model; 25 chosen between jab and lunge|
|Hit-stop (s)|0.05|0.07|0.08|0.07 + 0.03c|chosen inside the cited 0.033 to 0.12|
|Finish after a hit, u (s)|0.40|0.90|0.70|0.48 + 0.27c|chosen, see below|
|Finish after a miss, u (s)|0.48|0.90|0.70|0.48 + 0.27c|0.48 shipped|
|damage-model cause|`fist`|`fist`|`runningPunch`|`charged`|damage-model|

The window is open at its first value and closed at its last. After a hit at age a, no stroke may finish before a + 0.21 s. This matters only for late contacts: a = 0.183 gives 0.393, so 0.40 stands, and a contact just before 0.32 s gives 0.53 s. A full heavy has its first possible contact at 0.203 s and finishes at 0.75 s, which is 0.547 s later and close to the counted 0.48 s recovery.

The 0.40 s after a hit is chosen so that a hit feels faster than a miss. The third stroke finishes at 0.90 s so that a fighter can answer. A new first stroke then lands 0.90 s after the hook. A resident's counter opens 0.55 + 0.3 × resolve + 0.08 s after the blow, or 0.63 s for a hot-tempered one. Only a person whose `temper` is above 0.47 fights back, and only while the hits taken are fewer than stamina − 1. `temper` comes from personality-traits when known, and otherwise is `resolve`. So the opening comes between 0.63 and 0.93 s. A fighter with resolve below 0.90 has a chance first. The shipped counter also needs the two to be less than 1.05 m apart.

### The chain

The next quick stroke is number 2 or 3 of the same chain when it starts within 1.15 s of the start of the one before, which is the shipped limit. A miss also advances the chain, so three clicks in empty air show all three moves. Today the chain also restarts while anyone within 2.4 m is running away. That rule is removed, because it would stop a chain on any victim who runs. After number 3, after a lunge or heavy, after a cancel, after the player is staggered or knocked down, or when the item in hand changes, the next stroke is number 1.

Number 1 is the shipped straight right, number 2 the shipped left and number 3 the shipped right hook. The shipped fourth style is no longer used. When the left hand carries a satchel all three use the right hand, with the straight, the straight and the hook.

One press can be remembered. A press that is refused only because the current stroke has not finished is kept if it arrives in the last 0.30 s before the finish as it is known at that moment. For a quick punch that is from u = 0.18 s while nothing has been hit, because 0.48 − 0.30 = 0.18. After a hit the finish is 0.40 s, so any press after a normal contact is inside the last 0.30 s. A newer press replaces the older one. At the finish the remembered press starts a quick stroke with the crosshair of that moment, even if the button is still down. It never starts a charge. The memory is emptied by any cancel, the map, a lost focus or a change of item.

On touch, a tap on the scene sends press and release together when the finger lifts, so it is always a quick stroke. Holding works only on the on-screen `#primary` button, which sends a real press and release. A scene tap on something with an `interact` offer uses that offer and never punches.

### Lunge

A press is a lunge when, at that moment, the run input is held and the player's speed is at least 3.87 m/s, halfway from the shipped walk of 1.93 to the shipped run of 5.8 (7.73 ÷ 2 = 3.865). If it is held to 0.25 s or more it becomes a heavy instead and the player slows to a walk.

The player keeps their own velocity and gains 0.35 m along the aim between u = 0.083 and 0.225 s, eased with `smooth`. The extra travel is asked for with `requestMove`, which today has no caller outside its tests. Each request needs `owner`, a new `token`, the `session`, `generation` and `step` from `readMotion()`, and a `delta` whose vertical part follows the floor. It is refused off the ground, when blocked and without clear standing room. The largest extra step at 60 Hz is 1.5 × 0.35 ÷ 0.142 ÷ 60 = 0.062 m, below the controller's 0.1 m segment. From press to the farthest reach the body travels 5.8 × 0.225 + 0.35 = 1.66 m. The 0.35 m is chosen, about half a stride.

The extra travel ends at contact, at 0.32 s, when the controller refuses a step, or when a person ahead is 0.80 m away. From then until the finish `punching.movement` clears the run input. By the controller's braking rule 5.8 falls to 1.93 m/s in (3.87 ÷ 5.8) × 0.2 = 0.133 s. Movement never stops and steering is free.

### Step-in

A stagger opens a gap that would make the next stroke of the chain miss. When stroke 1 or 2 hit a person and the next stroke starts, the player steps towards that same person by `clamp(gap − 0.83, 0, 0.30)` m between u = 0.012 and 0.15 s. The 0.83 m is the distance at which contact is recorded at the Arts Quad. After a full 0.24 m stagger from there, the step is 0.24 m. There is no step if the person is outside the 0.65 forward test, if the move input points away from them, or if the previous stroke missed. It never turns the player. A victim who chooses to run leaves at 3.55 m/s from 0.26 s after contact, faster than a step-in can follow, so a chain on a runner usually ends in a miss.

### Aim, reach and what is hit

At launch the yaw is the camera's yaw, or is worked out from the touch point on touch, exactly as `punch` does now. The heading snaps to it, as it does now. The centre ray of the camera, or the ray through the touch point, gives the fist its height. That part is new. If it meets something within 1.60 m of the player's chest, the fist aims at that height, limited to 1.05 to 1.60 m above the feet for a person and 0.95 to 1.70 m for an object. Otherwise the heights are 1.38, 1.48 and 1.32 m for strokes 1 to 3 and 1.38 m for a lunge or heavy. The first three are shipped. The limits are chosen to keep the posed arm within the shipped peak of 0.77 m. That is a pose target: in the game the hand joint gets 0.61 m from the player's axis for stroke 1 and 0.70 m for strokes 2 and 3, so a flat front must be within about 0.66 and 0.75 m. Something wholly lower than 0.95 m, such as a bench seat, is missed.

On every tick inside the window the owner decides once:

1. Take people who are drawn, not seated, not already down, no more than 1.28 m away, within 0.72 m of the player's height, and inside the shipped forward test. The shipped test needs a forward part above 0.65 of the distance, or a distance under 0.25 m. Remove anyone behind a solid by the shipped `clearStrike`.
2. Put the person under the crosshair first, then the nearest, then the lowest ID. Test the posed hand against the posed skin with the shipped `touches`, for at most the first two. The first that touches is hit.
3. If nobody was touched, use the shipped sweep of a 0.055 m sphere from 1.3 m above the feet to the hand. The first solid 0.18 to 1.28 m ahead is hit.
4. Otherwise nothing has happened yet. At the close of the window the stroke is a miss.

One stroke hits one thing. If a long frame jumps over the whole window, the owner poses the arm at its farthest point and decides once.

A person whose `age` in the resident record is under 16 is never struck. Every resident has an age today. Generated city residents are 18 to 65, or 5 to 17 when their duty is `school`. The fist stops short, the stroke is a miss, and [fight-or-flight-response](fight-or-flight-response.md) already defines how someone under 16 reacts to a miss. This limit is chosen. Someone without a record counts as an adult.

### What the blow does to a person

The dose goes to damage-model once, with the contact point, the direction and the zone. The zone is the head when the contact is at or above 0.82 of the target's height (1.43 m on a 1.74 m body), and the torso below that. The zone changes the wound record and the pose, not the dose.

The reaction depends on the dose and the build:

|Build|Staggers from (DP)|Falls from (DP)|Quick, 20|Third, 25|Lunge, 30|
|---|---|---|---|---|---|
|slight|16|22|stagger|fall|fall|
|narrow|18|24|stagger|fall|fall|
|medium|21|26|flinch|stagger|fall|
|full|23|28|flinch|stagger|fall|
|broad|25|30|flinch|stagger|fall|

These thresholds are chosen. The upper end is fixed by damage-model, which puts anybody down at 30 DP. A heavy therefore drops a slight person from c = 0.10 (h = 0.31 s), narrow from 0.20 (0.37 s), medium from 0.30 (0.43 s), full from 0.40 (0.49 s) and broad from 0.50 (0.55 s). At zero health everyone falls whatever the build.

The build is `appearance.build` from the resident record. Only the 2,493 people of `public/assets/population.json` have one. Generated city residents, including Alex and Kiran below, do not. They use `character(id).stamina`: 3 is narrow, 4 is medium and 5 is full.

- **Flinch:** the feet stay. The struck side turns to its peak at 0.10 s and is back by 0.34 s, the shipped recoil length.
- **Stagger:** the body moves 0.24 m along the blow in 0.20 s, stepping with the walk cycle by adding to the reaction's `phase`, as a shipped encounter step does. The upper body is square at 0.60 s. `Encounters` owns the position, so the move is a new branch of its `step`, which today moves nobody before impact + 0.26 s. The stagger is over by then, so it never competes with a run or a counter. The counter is due no sooner than 0.63 s. A fighter left at 1.07 m walks back to 1.05 m by itself. If the person starts any act first, the upper body fades out over 0.10 s.
- **Fall:** physics takes the body. At 30 DP or more, or at zero health, damage-model has already set the body down and owns its return. Below 30 DP the owner calls `falls.residentDown`, which leaves the health record alone. On the next physics step the solver's `down` event sets the encounter to `down`, so the person cannot be punched. They get up after 0.2 s at rest. The encounter then becomes `return` with 0 hits, so somebody knocked over this way neither counters nor runs afterwards. That is the shipped rule. `residentDown` has no direction today. It gains an optional impulse, passed to the existing `impulse` parameter of `knockDown`: 75 kg × 1.2 m/s = 90 N·s along the blow, chosen. Physics refuses a seated person and a person without a body. The fall pose is then used until 2.4 s after contact.

Each direction points from the player to the victim. A victim struck from behind goes forward. A stagger into a wall, water, a drop of more than 0.23 m or another solid stops at the last clear position, using the checks that already guard an encounter's step.

After that, the choice to fight, run or beg belongs to fight-or-flight-response, or to today's `respond` until it ships.

### Hit-stop

Only two things stop: the striking pose and the victim's reaction pose. The game clock, camera, physics, traffic, sound, other people and the player's input all continue. A lunge's extra travel has already ended at contact.

The pose waits for the listed time and then runs slightly fast, so that it reaches its end at the unchanged finish. For a finish F, contact age a and stop s the rate is `(F − a) ÷ (F − a − s)`. A usual jab gives (0.40 − 0.183) ÷ (0.217 − 0.05) = 1.30. The latest jab gives 0.21 ÷ 0.16 = 1.31. A full heavy at its first contact gives 0.547 ÷ 0.447 = 1.22. A stop therefore never lengthens a move or drops a press. The victim's flinch, stagger and fall begin when the stop ends. Their deadlines above are still counted from contact, so a stagger has 0.20 − 0.05 = 0.15 s for its step after a jab. The longest stop before a stagger is a heavy just under c = 0.5 on a broad person, 0.085 s. That leaves 0.115 s and a peak of 1.5 × 0.24 ÷ 0.115 = 3.1 m/s.

A miss has no hit-stop. Glass uses 0.03 s, because a pane gives way. Reduced motion keeps hit-stop.

### What the blow does to an object

The dose goes to the surface that damage-model finds. Its loss is `floor(DP ÷ divisor)`:

|Surface, 100 CP when whole|20 DP|25 DP|30 DP|40 DP|
|---|---|---|---|---|
|masonry, steel (4)|5|6|7|10|
|sheet metal (2)|10|12|15|20|
|wood, plastic (1)|20|25|30|40|
|drywall (0.5)|40|50|60|80|
|upholstery (0.5)|40|50|60|80|
|laminated glass (0.4)|50|62|75|100|
|ordinary and tempered glass (0.2)|100|100|100|100|

An unknown profile counts as masonry. Ordinary glass breaks at once, and a bare hand takes damage-model's 5 DP cut in the same batch. Today that cut is given only for the causes `counter`, `fist` and `runningPunch`, so `charged` must be added to the list in `src/things/damage-model/model.ts`. Nothing else hurts the player. Against anything that does not break, the fist stops at the surface, springs back 0.06 m in 0.05 s after the hit-stop and then recovers. The body does not move. The fist is never drawn inside the surface by more than 0.01 m.

Today `solidStrike` returns nothing for a solid with no damage record, so it is treated as air. That changes: it stops the fist, sounds, is seen and counts as a contact with no loss.

The two vending machines in the physics foyer are collision blocks 1.967 m high. `interior` in `src/things/damage-model/catalogue.ts` makes every `Room.block` wooden furniture. In the game the first machine is `room:43250631/1/bay/1654`, loses 20 CP to each quick punch and breaks on the fifth. The machines must say that they are sheet metal, so a quick punch costs 10 CP and booms. The profile of a saved part cannot simply change: `registerPart` throws when a saved part's terms differ, and an error during setup stops every feature. A player who has already hit a machine would lose the game at the next load. The machines therefore get new keys, `…/machine/…` instead of `…/bay/…`. The old record stays in the save unused, and the machine starts whole. A parked car already gives a surface, and its panels are sheet metal. [vehicle-damage-and-deformation](vehicle-damage-and-deformation.md) says that no player action strikes a car today, but the code at f70c840 does. This spec follows the code.

### What others see and hear

|Moment|What is published|
|---|---|
|c first above 0, h just over 0.25 s|`charge`, a new action: a raised fist, visible, silent|
|launch|`swing`: visible, for every stroke, wherever it goes|
|contact with a person|`strike`, as shipped: visible contact and an `impact` sound, with the victim|
|contact with an object|`strikeObject`, a new action: visible contact and an `impact` sound with the material as `subtype`, with no victim|
|close of the window|nothing in perception. `onStroke` sends `miss`, which fight-or-flight uses for people within 2.0 m and 60°|

Today the swing is published on the press. It moves to the launch, so a cancelled press leaves no memory. The perception service decides who sees or hears each event. Four of its rules matter here:

- `strike` cannot be reused for objects. Without a target it has no contact point and no sound, and `src/things/perception/senses.ts` recognises a `strike` only when contact, torso and the other person are all seen. `strikeObject` requires `torso` and `contact`.
- The sound kind must be one that perception knows. An unknown kind is dropped with no error. `impact` carries 16 m, and its `subtype` is told apart only within 8 m.
- The contact point is published 0.05 m back towards the player, because a point on the face itself can be hidden by that same solid.
- A person sees an action up to 40 m away, within 55° to each side, less in poor light. They count as a witness only if they also identify the player's face, which must be turned towards them, lit, and within 10 m at best. Indoors the light is read from the room and can be 0. Then the movement is noticed within 4 m and nobody is a witness.

Each event writes one observation for each person who perceives it, and a resident keeps only 32 ordinary memories. `charge` is therefore sent once for each press and never for a quick click.

A blow to a person records the shipped `Assault` incident with its witnesses, once. A blow to an object records no crime until crime-vandalism ships. Air records none.

### One timeline for a quick hit on a full-build person

|Time (s)|What happens|Final?|
|---|---|---|
|0.000|Press accepted. Guard rises.|No|
|0.083|Released by now, so it launches. Yaw and height are fixed. `swing` is published.|Aim is final|
|0.133|The window opens.|No|
|0.183|The fist touches. In order: the witnesses are prepared; the fight action is committed, and the dose is applied inside that commit as its `effect`, as today; `strike` is published and the incident recorded; `contact` then `commit` go to the press handle; `onStroke` sends `contact`; the sound starts; the hit-stop begins.|Dose, reaction and target are final|
|0.233|The poses move again. The victim's shoulder turns.| |
|0.400|`finish`. A remembered press starts stroke 2 in the same tick.|Yes|
|0.443|The victim may act (0.183 + 0.26).| |
|0.523|The flinch is over (0.183 + 0.34).| |

For a miss the order at 0.32 s is: action committed without an effect, `miss` to the handle, `miss` from `onStroke`. At 0.48 s it finishes. For a cancel before contact the handle gets `cancel`, `onStroke` sends `cancel`, and the arm comes down over 0.10 s. Nothing else follows.

## States and edge cases

|State|Leaves on|To|
|---|---|---|
|ready|accepted press|raised|
|raised|release, or 0.083 s with the button already up|swinging|
|raised|3.0 s, or any cancel|ready|
|swinging|contact, or window closed|recovering|
|swinging|any cancel|ready|
|recovering|finish|ready, or swinging with a remembered press|

- **Cancels before contact:** the player falls, is knocked down or reaches zero health, enters a vehicle, leaves the ground, enters water, opens the map, loses window focus, is detained, travels, or changes the item in hand. A flinch or stagger cancels when player-hit-reactions asks for it. The dose is never applied.
- **The same events after contact** end the pose, but the hit, sound, wound and incident stay.
- **The phone.** The activity owner refuses to open the phone from the accepted press until the finish, as it does today. The map may open. With either open, a press is not a punch.
- **Leaving the ground or entering water** does not end an activity by itself. The feature watches the player's state and cancels.
- **Jump during a stroke** is refused by the activity owner, as today. Walking off an edge cancels a stroke that has not hit.
- **A held press while the crosshair moves.** On every tick the interaction resolver samples the offer again and cancels the press if its key, owner, generation, revision or `target` differs. Today no primary offer has a `target`, so looking around is safe if the feature returns exactly the same offer from press to finish. It must do so, although the shipped source stops offering during the 0.48 s lock. As a guard for later items, the comparison of a held offer without a `space` must also ignore `target`, as `input` already does.
- **Both land in one tick.** The player's stroke is decided first, then the resident's counter, as in today's `fight`. If the player's blow drops the resident, there is no counter.
- **Two attackers, one victim.** Each contact is separate. A later flinch, stagger or fall replaces a weaker one from its displayed pose. A weaker one never replaces a stronger one that is still running. A person who is down cannot be punched, which keeps the shipped rule.
- **The victim disappears** between choice and contact. The dose call returns nothing, and the stroke goes on looking until the window closes.
- **Walls and doors.** A closed door is a solid. A door that is opening uses its position on that tick. Glass between two people is hit first, and the person behind it is untouched by that stroke.
- **Stairs and slopes.** The 0.72 m height limit stands. The step-in and lunge follow the ground through the controller, and stop if it refuses.
- **A victim falls and gets up during a chain.** They are out of the choice while `falls.owns(id)` is true.
- **Tight rooms.** If a wall is closer than 0.18 m the sweep finds nothing and the stroke is a miss, with the hand held at the wall.
- **Dogs** stand below the fist and are missed.
- **A failed listener** is caught and reported, and the other listeners still run. If the damage call throws, the stroke ends as a cancel with no sound, reaction or incident.
- **Errors.** An error in setup stops every feature and the start of the game, so setup only registers things and does no work that can fail on player data. An error in `update` releases only this feature and those that require it. There is then no punch until the page is reloaded.
- **Stop and restart.** One feature cannot be unloaded alone. `walk.things.stop()` and `walk.things.restart()` stop and start all of them. Stopping cancels the live stroke, removes its layer and provider and empties the memory. Starting again begins at ready with stroke 1. Late sound loads or late physics results that carry an old stroke number are ignored.
- **Pause and reload.** Paused time does not advance a stroke. Nothing in this feature is saved.
- **Large and invalid times.** Two contacts can never come from one stroke, whatever the frame rate. A tick of zero length changes nothing.

Who decides when rules meet: the activity owner decides whether the player may swing. This feature decides the stroke, contact, dose, hit-stop, resident flinch, stagger and fall below 30 DP. damage-model decides health and falls at 30 DP or more. physics decides how a falling body moves. player-hit-reactions decides everything about the player being hit.

## Interfaces

### Offered

```ts
type Kind = 'quick' | 'lunge' | 'heavy'
type Stroke = Readonly<{
  id: number, chain: number, index: 1 | 2 | 3, kind: Kind, heavy: boolean, charge: number
  attacker: string, generation: number, hand: 'left' | 'right', style: string, yaw: number
  phase: 'charge' | 'launch' | 'contact' | 'miss' | 'finish' | 'cancel'
  time: number, reason?: string
  target?: string, surface?: string, material?: string
  point?: Vec, direction?: Vec, zone?: Zone, dose?: number
  receipt?: Resolution, reaction?: 'flinch' | 'stagger' | 'fall', guard?: 'none' | 'blocked' | 'evaded'
}>

punching.onStroke(listener: (s: Stroke) => void): () => void
punching.read(): { state, stroke?: Stroke, held: number, charge: number, remembered: boolean }
punching.primary(terms, edge): boolean          // down, aim, hold or release from held-item-use
punching.observe(token, listener): () => void
punching.cancel(token, reason): boolean
punching.resolveDefence(owner, fn): () => void  // one owner, asked before the dose
punching.takeRunningPress(owner, fn): () => void // one owner, asked before a lunge begins
punching.strike(attacker, options): Stroke | undefined // for residents, same strokes and doses
punching.pose(avatar): void      // called by city.tick, writes this tick's stroke
punching.resolve(avatar): void   // called by fight, where resolveStrike is now
punching.movement(input): Input  // called by main.ts, may clear run only
```

None of this exists yet. Milestone 1 delivers `onStroke`, `read`, `primary`, `observe`, `cancel`, `pose` and `resolve`. Milestone 2 adds `resolveDefence` and `strike`, 3 adds `movement` and 4 adds `takeRunningPress`. A registration for an owner that is already taken throws. A listener must return quickly.

`onStroke` is synchronous and in order. Every stroke that sends `launch` or `charge` also sends exactly one `finish` or `cancel`. `chain` is unique in the session, and `index` is 1 for a lunge or heavy.

### Needed from others

All of these are shipped in `src/things`. Each one is in the feature's `requires`. If one is missing or fails in setup, the whole host stops. The last column says what happens when a single call is refused.

|Owner|Used today|Change needed|If a call is refused|
|---|---|---|---|
|player-activity-state|`begin`, `commit`, `finish`, `cancel` for `fight`|none|no stroke|
|interaction-arbitration|`register` with the policy `{duration: 0.85, on: 'release', tap: true}`. `tap` keeps a short release from being cancelled. A provider registered directly must call `controls.afterAction` itself.|ignore `target` for a held offer with no `space`; add `slot` and `control` to a refusal notice, which is how a remembered press is learned|press ignored|
|character-animation|`playLayer`, `stopLayer`, kind `held` for the player and `physical` for a victim|none|stroke continues without the drawn layer|
|damage-model|`contact` with an explicit `dose`, `surface`, `readPart`|`charged` in the glass cut; keys for the machines|no hit, and the stroke goes on|
|player-controller|`readMotion`, `requestMove`|none|no lunge travel or step-in|
|physics-and-ragdoll|`falls.residentDown`, `falls.owns`, `sweep`, `ray`|optional impulse|fall pose for 2.4 s|
|perception|`Actions.prepare`, which returns a function that publishes and gives the witnesses|`charge` and `strikeObject`|`city.witnesses`, as `hit` does now|
|audio-system|`register(owner, key, source)` on `effects` with role `player`. It throws on a bad source or a repeated key, and is silent until sound is enabled.|none|silent stroke|
|resident-model|`age`, `appearance.build`|none|build from stamina, adult|

#### Drawing and testing the same arm

Two facts in the code decide how the stroke must be drawn.

1. `city.tick` writes the shipped arm pose straight to the bones and then calls `fight`, which tests the contact. While the player is on foot, `controller.pending` is true, so `src/main.ts` calls `life.pose` again after `city.tick` and `host.update`. That call sets the arm, chest and hip rotations afresh. So the shipped arm is right for the contact test but is wiped before the frame is drawn. This was measured in the game: the tested hand reaches 0.61 to 0.70 m, while the drawn hands stay at 0.26 and 0.28 m through the whole punch. Today no punch is drawn on foot.
2. A layer survives that second call, because `applyLayers` runs inside it. A layer is not yet on the bones when `fight` tests the contact.

So `punching.pose(avatar)` replaces the shipped writes at the same place in `city.tick`, and stores the joint rotations it made. The feature's one `held` layer returns those stored rotations from `clip.sample`. The layer must not already own the arm when `pose` runs, because `reach` does nothing on a joint that a layer owns. `pose` therefore uses its own copy of the arm calculation without that check.

A layer holds joint rotations only and cannot move the hips or plant a foot. A layer of equal or higher rank that holds one of the same joints makes `playLayer` answer `occupied`. A satchel, a carried prop and a hand on a door are also `held`, so the mask leaves out any arm that one of them owns.

### Files and callers that change

- `src/connections.ts`: `punch`, `solidStrike`, `resolveStrike`, `combination` and the arm pose in `tick` move to the feature. `clearStrike` stays and is shared, because counters and dog bites use it. `hit` accepts a dose, cause, zone and contact line. `strike` and `encounters.swing` stay as copies written by the feature, because `src/main.ts` reads `strike`, `src/satchels.ts` reads `swing`, and `src/things/damage-model/thing.ts`, `src/things/physics-and-ragdoll/falls.ts` and `src/things/player-activity-state/thing.ts` clear `swing`. A cleared `swing` must also cancel the stroke. `throwItem` and `src/things/physics-and-ragdoll/throws.ts` also set `strike`: the shipped arm pose is the throwing motion too. That motion and its 0.48 s lock stay when `strike` is newer than the feature's stroke.
- `src/encounters.ts`: `strike` passes the dose, cause and zone on, and `step` gets the stagger. `reactionPose` keeps only the counter, crash and fall poses. `src/cabins.ts` and `src/things/physics-and-ragdoll/falls.ts` use the same reactions and must be checked for a changed pose.
- `src/main.ts`: the fists branch of the `equipment` source is removed, and the provider is registered directly because the adapter forwards only the beginning of a press. `inventoryPrimary`, `fistsReady` and `hud.recordInput('strike')` are still called. The movement line gets `punching.movement`. The isolated path, which calls `city.resolveStrike(avatar, true)` and never hits anyone, calls `resolve` in the same way.
- `src/satchels.ts`: a press during a satchel move is still kept by that move. The code in `fight` that turns the kept press into a swing then calls the feature for a quick stroke.
- `src/things/perception/actions.ts` and `senses.ts`, `src/things/interaction-arbitration/index.ts`, `src/things/damage-model/catalogue.ts` and `model.ts`, `src/things/physics-and-ragdoll/falls.ts` and `src/eng-physics-study.ts`, as described above. `src/things/feature-modules/catalog.ts` lists the new feature.
- Tests and scripts: `src/things/character-animation/actions-court.ts`, `src/things/interaction-arbitration/qa.ts` and `checks.mjs`, `src/things/held-props-and-grips/impact.ts` and `grips.test.mjs`, `src/things/damage-model/model.test.mjs`, `src/things/inventory-and-ownership/index.ts`, `tests/play.mjs`, `tests/contact.mjs`, `tests/encounters.test.mjs`, `tests/touch-hud-layout.test.mjs`, `tests/driver-return.test.mjs`, `tests/phillip-exit.test.mjs`, `tools/things/perception/city.mjs`, `tools/things/jump-and-landing/high-falls.mjs`, `tools/things/held-props-and-grips/impact.mjs`, `tools/things/damage-model/visits.mjs`, `tools/things/player-activity-state/owners.mjs`, and `tools/world/findings/spec-touch-hud-layout/replay.mjs`. The last and the touch test expect the key `equipment/fists/swing`. The new key is `melee-punching/fists/swing`.

### Hooks for items that build on this one

None of these items has code yet.

- **melee-targeting** replaces the order in step 2 of the choice. It cannot extend reach.
- **block-and-dodge** uses `resolveDefence`. The result can lower the dose or evade it.
- **player-hit-reactions** listens to `onStroke`. `chain`, `index` and `heavy` give it the three connected blows and the heavy tag.
- **resident-combat-behaviour**, **sport-martial-arts-boxing** and **job-door-security** call `strike` for a resident. Until then the shipped counter remains.
- **fight-or-flight-response** receives each contact and each `miss`.
- **held-item-use** uses `primary`, `observe` and `cancel`, and may bind its own chain times.
- **kicks**, **improvised-melee-weapons** and **grapple-and-holds** reuse the stroke states, hit-stop and reactions, with their own clips and doses.
- **shove-and-tackle** uses `takeRunningPress`. It is asked once on the press, and if it takes the press there is no lunge. A walking press stays a punch unless that item is given the press by the same call.
- **break-glass-and-barge-doors**, **crime-vandalism** and **vehicle-damage-and-deformation** read `surface`, `dose` and `receipt`.
- **combat-and-body-foley** replaces the sounds by `material` and `kind`. **dynamic-score** and **hearing-stun-effects** listen only.
- **fitness-skills** counts strokes with `phase: 'contact'` and a person as target. **difficulty-and-assists** may scale the dose given to `contact`, within damage-model's 0 to 200.
- **crime-street-robbery**, **quest-revenge-request** and **quest-random-street-events** read target, reaction and receipt.
- **sports-rules** treats any contact during play as flagrant.

## Coverage

The feature runs wherever the player can stand with free hands, in Waterloo and Kitchener, outdoors and in every enterable room. It works for all residents in `crowd.selected`, at most 43 people on desktop and 26 on mobile, the five builds in `public/assets/population.json` and residents without a build. Bodies made by an activity outside that list are not people to a punch today, and stay so. That file has 495 slight, 518 narrow, 470 medium, 508 full and 502 broad people, 2,493 in all, of whom 404, 422, 386, 399 and 410 are 16 or older, 2,021 in all.

Objects are covered by collision group: `world`, `solid`, `car` and `home`. Every one of them stops the fist, sounds and is seen, with or without a damage record. The last milestone lists each damage profile and one unrecorded solid in both cities.

Not covered are punches from vehicles, seats, water, ladders or the air, which the activity owner refuses.

## Art direction

The body leads and the fist follows. Hips turn first, then the chest, then the arm, so the blow reads from the silhouette at 25 m.

|Pose|Fist: right, up, forward (m)|Chest turn (rad)|Hips turn (rad)|Other|
|---|---|---|---|---|
|Guard|0.21, 1.32, 0.32|0|0|both hands, shipped|
|Held, c = 1|0.30, 1.22, −0.12|0.42 back|0.18 back|trunk 0.06 rad forward|
|Stroke 1, farthest|0.15, aim, 0.72|0|0|shipped|
|Stroke 2, farthest|0.14, aim, 0.77|0.25|0.14|left hand, shipped|
|Stroke 3, farthest|0.14, aim, 0.77|0.25|0.14|elbow out, arc of 0.31 m, shipped|
|Heavy, c = 1, farthest|0.12, aim, 0.77|0.34 through|0.20 through|trunk 0.10 rad forward|
|Lunge, farthest|0.12, aim, 0.77|0.25|0.14|trunk 0.22 rad forward, legs keep the run cycle|

The new rows are chosen, and scale with c from the guard to the held pose. All poses are original keyframes.

A flinch turns the chest 0.29 rad and the head 0.46 rad, the shipped amounts. A stagger uses 1.5 times that, with the walk cycle under it. The face shows effort or pain only through facial-expression-and-speech.

There is no flash, star, speed line, number, blood or screen shake.

Sound is made in code until combat-and-body-foley supplies recordings. All values are chosen.

|Sound|Recipe|Gain|
|---|---|---|
|Swing|noise, 300 to 900 Hz, 0.11 s, from launch|0.12, heavy 0.12 + 0.08c|
|Body|sine falling from 90 to 55 Hz over 0.12 s, with noise under 1.2 kHz for 0.04 s|0.50 quick, 0.60 third, 0.70 lunge, 0.50 + 0.30c heavy|
|Masonry|sine at 180 Hz for 0.05 s, with noise under 2.4 kHz for 0.03 s|as body|
|Metal|partials at 210, 347 and 562 Hz fading over 0.35 s|as body|
|Wood, plastic, drywall|partials at 140 and 230 Hz fading over 0.12 s|as body|

The reference distance is 2 m and the limit 32 m. Pitch varies by up to 4% from the stroke number, so a test hears the same thing twice.

## Milestones

```json
[
  {"title":"One owner for every quick punch","goal":"Move the shipped stroke into the feature with its provider, state machine, crosshair aim and height, three-stroke chain, remembered press, onStroke events, a drawn arm that matches the tested arm, and the punchQA control. Reactions, damage and sound stay as shipped."},
  {"title":"Hits with weight","goal":"Hit-stop, the third stroke's dose, body sounds, and flinch, stagger and fall by build, with the step-in that keeps a chain in reach."},
  {"title":"Hold for a heavy swing","goal":"Charging, walking speed while held, the 3 second lowering, the heavy stroke and dose, the held pose, the walking filter in main.ts and the resolver guard that keeps a press while the aim moves."},
  {"title":"Running lunge","goal":"The lunge with its extra travel, contact, exit at walking speed, refusal by walls and the hook for a later tackle."},
  {"title":"Walls, machines, air and witnesses","goal":"Contact on every solid with rebound and material sound, sheet metal vending machines that load over an old save, and separate perception events for a raised fist, a swing, a hit on a person and a hit on an object."},
  {"title":"Prove it across both cities","goal":"All builds, damage profiles and ground types in Waterloo and Kitchener, equal full and reduced detail, the time budget, restart, and a blind review of the feel."}
]
```

## Acceptance checks

### Common setup

F, M, L, Q, the physics foyer, Lester Street, the park and the east side were opened in the game at 798aef1e on 24 December 2026, with today's punch. Nothing this spec adds exists yet, so its own times and reactions are worked out by hand.

- **Harness.** Use the capture harness with `?qa`, viewport 960 × 540, `when` `2026-09-17T17:03:00-04:00`, `sky` `Clear` and `seed` 12345. The harness replaces `Date`, `Math.random`, `performance.now` and `setTimeout` from those fields.
- **Input.** Use its `inputs` rows: `buttonDown` and `buttonUp` at pixel (600, 360), `down` and `up` for KeyW and ShiftLeft. A row at tick n is sent after update n, so it acts in update n + 1. Always click the same pixel, because the harness moves the mouse there first. Every held input must be released before the case ends. All times below may be late by one update, 0.0167 s.
- **Test control.** `punchQA` does not exist today. Milestone 1 delivers it on `walk` and as the harness fixture `melee-punching` through `registerCapture`, with `trace()` in its `observe`. It has these parts:
  - `reset()` and `trace()`, which lists strokes, candidates in order, and reactions.
  - `person(id, {x, z, a, build, age, hp})` places, turns and holds a selected resident. The hold ends at the first contact. `walk.residents.pin()` only freezes the page's own loop and holds nobody.
  - `view()` renders from a separate camera. `detail('auto' | 'full')`, `cost()` and `bypass(true)`, which skips the feature's update and layer for one frame, come with milestone 6.
  - `fixture(material, distance)` puts a temporary 1.2 × 2.2 m registered panel ahead of the player, and `fixture('unrecorded', distance)` one without a damage record. They come with milestone 2. A panel and its record are gone after `reset()` or a reload, so each run makes its own.
  - `place('machine')`, from milestone 5, enters the physics foyer on level 1 as the game does and stands the player at room point (−41.983, 196.661) by `Room.world`. The player faces the first machine's front at −40.921 − 0.462 = −41.383, 0.60 m away. Today's straight right touches it from there at 0.183 s and misses from 0.66 m or more. The point is clear, and “Get a snack” is offered there.
- **F:** `walk.go(45.899, 42.648, 2.2 + π, 0.22)`. Alex, resident 100064, is 0.83 m ahead at (46.57, 42.16), with 100 DP, stamina 5, resolve 0.567 and no recorded build, so Alex counts as full. Alex fights back after hits 1 to 3. The counter opens 0.55 + 0.170 + 0.08 = 0.80 s after the latest hit.
- **M:** `walk.go(46.151, 44.320, 2.95 + π, 0.22)`. Alex is 2.2 m away, facing the player. Kiran is 1.58 m away, facing away. Nobody is in reach.
- **L:** `walk.go(43.438, 47.038, 5.8469, 0.22)`, 4.5 m from Kiran, resident 100063, at (45.34, 42.96). Kiran has stamina 4, so 80 DP and a medium build. The run-up is clear, and Alex stands beyond Kiran and to the right. Do not start on the line from Alex through Kiran: a raised bed blocks it.
- **Q, wide view:** a `fixed` harness camera with `at` (53.57, 10.54, 49.16) and `angles` (0.785, 0.384), which looks at (46.57, 6.54, 42.16) from 10.68 m. Harness cameras always use 56°, which covers 2 × 10.68 × tan 28° = 11.4 m from top to bottom. The view is clear: all three people are visible beside a lamp post. Retake and report a black frame.

### Checks

1. **Milestone 1, normal view.** At F, click for 0.05 s at 0. Record the player camera for 1 s. Expect `launch` at 0.083 s and one `contact` with Alex from 0.133 to under 0.32 s, near today's 0.183 s. Alex has 100 − 20 = 80 DP. `finish` is at 0.40 s if contact is by 0.19 s, or otherwise contact + 0.21 s. The drawn right arm must be extended in the frame of the contact, and its hand must be within 0.01 m of the hand used for the test. In a second run hold for 0.12 s and expect each time 0.12 − 0.083 = 0.037 s later.
2. **Milestone 1, wide view.** At M, click at 0, 0.30 and 0.70 s and record Q. Expect no contact. The second press is remembered, because 0.30 ≥ 0.18, and starts at 0.48. The third is remembered at u = 0.22 and starts at 0.96. Indices are 1, 2, 3, misses are at 0.32, 0.80 and 1.28 s, and the last finish is at 0.96 + 0.90 = 1.86 s. Three different moves must be seen.
3. **Milestone 1, edges.** At M, click at 0 and 0.10 s. The second is refused and forgotten, because 0.10 < 0.18, so there is one stroke. Click again 1.16 s after a start and expect index 1, and after 1.14 s index 2. Press the phone key 0.05 s after a press and expect it to be refused and the stroke to go on. Open the map 0.05 s after a press and expect `cancel`, no `launch`, no `swing` in perception and no damage. Set Alex to 15 years at F and expect a miss and 100 DP. Throw a held item and expect the shipped throwing motion. Call `walk.things.stop()` during a stroke, then `await walk.things.restart()`, and expect no live stroke and index 1.
4. **Milestone 1, crosshair.** At F, use `person` to put Kiran 0.72 m ahead and 0.25 m to the left, and Alex 0.85 m ahead and 0.25 m to the right. They are 0.76 and 0.89 m away and 35.5° apart, so both pass the forward test (cos 35.5° = 0.81). Turn the camera to Alex and click. Expect the candidates in the order Alex, Kiran, although Kiran is nearer, and Alex hit. Move Alex to 1.4 m on the same line and click. Alex must not be a candidate or be hit, Kiran is the only candidate and is hit only if the hand touches, and the player's position is unchanged within 0.001 m. Turn to Kiran and expect Kiran hit.
5. **Milestone 2, normal view.** At F, click at 0 and click again 0.25 s after each launch, twice. Expect 100 − 20 − 20 − 25 = 35 DP, reactions flinch, flinch and stagger, and indices 1, 2, 3. Alex moves 0 m on the first two and 0.24 m, within 0.02 m, by 0.20 s after the third. Alex must still be standing and may step back in from 0.26 s. No counter may open before 0.80 s after the third contact. For the first contact the fist pose must be the same for 0.05 s, three updates, while a passing walker's position changes on each of them.
6. **Milestone 2, builds, from Q.** At F, in five fresh runs, set each build on Alex and throw the same chain with 100 DP. Expect the last reaction to be fall, fall, stagger, stagger, stagger for slight, narrow, medium, full and broad. The slight and narrow bodies must be on the ground in Q 1.0 s after contact, with the head farther from the player than the feet were, the health record still `standing`, the encounter `down` and 35 DP left. A click then must not hit them. After they get up they must neither counter nor run. Their second stroke must land after a stagger of 0.24 m and a step-in of up to 0.30 m.
7. **Milestone 2, edges.** Set Alex to 20 DP and click once. Expect zero health, unconscious and one fall. Put a `fixture('masonry', …)` panel 0.10 m behind a slight Alex and expect the stagger to stop there with no overlap and no second loss. Make `residentDown` return false in a unit test and expect the fall pose until 2.4 s after contact. In a unit test with contact at 0.31 s the finish must be 0.52 s.
8. **Milestone 3, normal view.** At F, hold for 0.85 s. S is 0.767. Expect c = 1, `contact` from 0.767 + 0.203 = 0.970 to under 1.157 s, 100 − 40 = 60 DP, one fall and `finish` at 0.767 + 0.75 = 1.517 s. The hit-stop is 0.10 s, six updates.
9. **Milestone 3, wide view of charge.** At M, hold for 0.40, 0.55 and 0.70 s in fresh runs. Expect c of 0.25, 0.50 and 0.75, within 0.028 (one update, 0.0167 ÷ 0.60), and doses of 25, 30 and 35, within 1, in the `launch` event, since nobody is hit. In Q the held fist must be behind the chest at 0.70 s. Walk forward with Shift while holding and expect no more than 1.93 m/s after 0.25 + 0.133 = 0.383 s. On a phone case, hold `#primary` for 0.70 s and expect the same c, and tap the empty scene and expect `quick`.
10. **Milestone 3, edges.** Hold for 3.1 s and expect one `cancel` at 3.0 s, no launch and no swing. Keep holding for another second and expect nothing. Hold for 0.5 s while turning from Alex to open ground and back, and expect the press to live. In a unit test give the held offer a changing `target` and expect the same. Hold for 0.5 s, lose focus, and expect a cancel and no stroke on return. Release after exactly 15 updates and expect `heavy` with 20 DP.
11. **Milestone 4, normal view.** At L, hold W and Shift from 0 and click at 0.50 s. The player has moved 2.03 m, so the gap is 2.47 m, as measured today. Today's punch from there misses. The gap falls to 1.28 m at about u = 0.167 s and to 0.80 m at about 0.225 s. Expect `lunge`, contact with Kiran from 0.667 to under 0.82 s, a dose of 30, 80 − 30 = 50 DP and a fall. Speed must be 1.93 m/s or less from 0.133 s after contact, within one update, until 0.50 + 0.70 = 1.20 s, with W and Shift still down. Then it must rise again.
12. **Milestone 4, wide view.** Repeat 11 from Q with both residents moved away by `person`. Expect a miss, and an extra 0.35 m, within 0.03 m, against a run with no click, measured at u = 0.225 s. Measure how far a planted foot slides in the run with no click, and allow at most 0.05 m more.
13. **Milestone 4, edges.** In a unit test, press at 3.86 and at 3.87 m/s with run held, and expect quick and lunge. Lunge at a `fixture('masonry', 1.5)` and expect 7 CP lost, no body overlap and no movement past the panel. Register a test owner with `takeRunningPress` that returns true and expect no stroke. Walk off a step 0.05 s after the press and expect a cancel.
14. **Milestone 5, normal view.** Use `place('machine')`. Click once. Expect one contact with material `metal`, 100 − 10 = 90 CP, the metal sound, a 0.05 s stop, and a fist never more than 0.01 m inside the front. No person's health and no incident may change. Buy a snack afterwards from the same place and expect it to work. Then load a save made before this milestone in which the machine was punched, and expect the game to start and the machine to be whole.
15. **Milestone 5, wide view of witnesses.** At M, click once and record Q. Read `walk.residents.service.recall(id, {kind: 'perception'})` before and after, where `id` is `walk.residents.service.resolve('city', 100064)` for Alex. Each `outcome` is JSON. Expect one new `swing` for Alex, none for Kiran and no `miss`, as today. Hold for 0.4 s and expect one `charge`, then one `swing` for Alex. At F, click once and expect Kiran to gain one `swing` and one `strike`, and one `Assault`. Alex, the victim, gains one `swing` and one seen and heard `impact` with no action named, because a victim does not see the “other” person. Its witnesses must be exactly those whom perception reports as seeing the contact and identifying the player's face, which today is nobody.
16. **Milestone 5, edges.** At 0.60 m, punch fixtures of masonry, metal, wood, drywall, laminated, ordinary and tempered glass and an unrecorded solid. Expect losses of 5, 10, 20, 40, 50, 100 and 100 CP and none, each with one `strikeObject` for a resident who faces the player and sees the panel's front. The ordinary pane must break and cut the player for 5 DP, and also with a full heavy. Put a pane between the player and Alex and expect 100 DP on Alex after the first stroke. Force a single update of 0.40 s from u = 0.10 and expect exactly one contact.
17. **Milestone 6, performance.** On the checking Mac today's `solidStrike` costs 0.001 ms, choosing among 43 residents 0.03 ms and one skin test with `touches` 1.6 to 1.8 ms. The skin test is therefore the whole budget. At F with 43 selected residents and four of them placed in reach, run 600 updates of repeated chains in a plain `?qa` page, because the harness replaces `performance.now`. That is about 18 strokes of three to four tested updates. The chosen limits for `cost()` are 300 ms in total, 5 ms in one update, and 60 ms in total without the skin tests. No stroke may test more than two bodies in an update. For one frozen frame at rest, `walk.info()` must give the same calls and triangles with `bypass(true)` and without. Around `walk.render()` and a one-pixel read, 20 warm frames should have a median of at most 16.7 ms on Ralph. If the frame with `bypass(true)` is already slower, report both and allow 0.2 ms more.
18. **Milestone 6, full against reduced detail.** The player and a struck resident have one model. The game reduces a resident only beyond 19 m from the player, where ground fitting and foot shadows stop, and hides those behind the view beyond 17 m. `detail('full')` lifts both limits for people only. Freeze the held pose at c = 1, the farthest point of each of the five strokes and the peak of a stagger. From the line through Alex towards Q, at 3, 12, 25 and 44 m and 50°, render `view()` with `auto` and `full`. Inside the outlines of the player and Alex no colour channel may differ by more than 1 of 255.
19. **Milestone 6, coverage.** Repeat 1, 2, 8 and 11 with a selected adult placed by `person` 0.83 m or 4.5 m ahead at Lester Street `walk.go(461.62, -688.55, -0.32, 0.17)`, Waterloo Park `walk.go(388.976, 421.801, 1.5708, 0.2)`, the east side `walk.go(1404, 415, 0, 0.17)`, one room, one stair, and one Kitchener street. For 11 use the headings 1.57 at Lester Street, 0 in the park and 1.92 on the east side, which are clear for 5.6 m. At the first and last the usual headings are blocked after 2.75 and 2.0 m. For the room use the physics foyer on level 1, from room point (−47.5, 196) towards −x, clear for 5.2 m. For the stair use its flight beside the machines, from (−43, 195), which rises 0.3 m every 0.5 m towards +x, with 1, 2 and 8 only. Do one place in rain, one in snow and one at night. Kitchener is not loaded today: (3840, 2050) and seven points towards it answered "Unavailable destination". Try again, and report that part as not passed if it still does. Doses and times must equal those at F for the same build.
20. **Milestone 6, blind review.** Give a reviewer who has not read this spec unlabelled player-camera clips of a jab, a chain, a full heavy, a lunge, a wall and a miss, with sound. They must name all six, order jab, third stroke and full heavy by weight, and report no clip that seems to stutter. Then let them play for five minutes. They must report no lost click and no unwanted jab.

## Out of scope

- Choosing whether a resident fights, runs, freezes or begs, and residents who start fights.
- Blocks, dodges, lock-on, kicks, shoves, tackles, grapples and weapons.
- How the player reacts to being hit, and camera kick.
- Health totals, wounds, treatment, death and waking.
- Dents, cracks, dust and broken glass, and repair.
- Police response, charges for vandalism and gossip.
- Recorded combat sounds, music, controller vibration and gamepad bindings.
- Strength training, difficulty options and boxing rules.
