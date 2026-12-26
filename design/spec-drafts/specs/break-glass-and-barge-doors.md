# Breaking glass, kicking in doors and forcing through

## Summary

One click with empty hands now does what a body would do to the thing in front of it. The player punches a pane, elbows a car's side window, kicks a shut door beside its lock, or shoulders it at a run. Cheap glass gives at once, laminated glass and good doors take several tries, and every mark stays until somebody repairs it. A bare fist that goes through glass is cut. The noise carries to people and alarms, and only somebody who sees both the act and the player's face can report it.

This item chooses the strike, moves the body, sends one blow to the part it really touched, and tells everyone else. `damage-model` keeps the condition of each part, `door-handling` moves every door of the city, `exterior-door-family` supplies tougher doors that so far stand only in its test bay, and `breakage-and-debris` owns loose glass and splinters.

## References

This spec was written on a computer that could not run the game or play video, and without web search. I timed no footage. Frame counts below were recorded by the other specs named here. All pages were read on 24 December 2026.

- [Fortnite wall strikes](https://tenor.com/view/pickaxe-building-destroying-walls-e11academy-gif-14370290), 19 June 2019, 20 frames per second, counted in [breakage-and-debris](breakage-and-debris.md). From the flash at frame 17 to a readable gap at 22 is 0.25 s.
- [Fortnite axe on a wall](https://media.tenor.com/_Pkba8FXCzIAAAAM/chopping-ax.gif), 13 October 2020, 10 frames per second, counted in [building-destruction-layers](building-destruction-layers.md). Take the 0.9 s between heavy blows.
- [Fortnite door at Tilted Towers](https://tenor.com/view/tilted-towers-fortnite-gif-11680237), 20 April 2018, 6.25 frames per second, counted in [exterior-door-family](exterior-door-family.md). A running player's door stands aside after three frames, 3 / 6.25 = 0.48 s. Take that time for a door that gives way.
- [GTA V street punch](https://media.tenor.com/VsemAiOiyA4AAAAM/gta-punch.gif), 13 November 2020, 25/3 frames per second, counted in [damage-model](damage-model.md). The step at frame 8 leads to contact at frame 10, 240 ms later. The shipped punch, near 225 ms, stays.
- [Door breaching, Wikipedia](https://en.wikipedia.org/wiki/Door_breaching), last edited 20 December 2025. A kick aims "near the locking mechanism" and avoids the knob. American homes usually have doors that open inward, commercial buildings outward.
- [Tempered glass, Wikipedia](https://en.wikipedia.org/wiki/Tempered_glass), last edited 23 November 2026. It breaks "into small granular chunks". Side and rear car windows have historically been tempered.
- [Laminated glass, Wikipedia](https://en.wikipedia.org/wiki/Laminated_glass), last edited 12 December 2026. The layer between the sheets holds the pieces, and a blow that does not go through leaves a "spider web" of cracks.
- [Car alarm, Wikipedia](https://en.wikipedia.org/wiki/Car_alarm), last edited 18 August 2025. A shock sensor answers "a significant impact to the vehicle's body", and another kind hears breaking glass. The page gives no duration.
- Police reports show what is forced locally: a [basement window](https://wrps.ca/news/police-investigating-residential-break-activa-area-kitchener), a [rear door](https://wrps.ca/news/wrps-bear-unit-investigating-kitchener-break) and a [sliding patio door](https://wrps.ca/news/waterloo-regional-police-investigating-residential-break-and-enter-kitchener-2).

## Player experience

I walk up to a parked car on the plaza and click. My right elbow comes up beside my chest and goes straight through the side window. The glass drops as grains onto the seat and the asphalt, and I can see the seat with nothing between me and it. The horn starts, and a woman walking past looks at me and hurries on.

At the back of a house the wooden door is locked. I click and kick it beside the knob. The door shudders, the frame shows a pale split and I hear a low knock. On the fourth kick the split runs, the catch tears out and the door swings in ahead of me. Next time I run at it. My shoulder drops, the door holds and I bounce back one short step. The third run takes me through without stopping.

A shop's glass door needs one punch, but my hand is cut and my health drops by five. A laminated window only turns white with cracks at my first punch.

A good version always shows why a try failed. The mark is where I hit, and bigger than before. A bad version breaks a pane the fist did not reach, lets a foot pass through the door, leaves clear glass where a hole should be, or shows a whole door again after I walk round the block.

## Behaviour and numbers

Distances are metres, times are milliseconds on the game's clock and doses are the damage points (DP) of [damage-model](damage-model.md). Parts have 100 condition points (CP). A value without a named source is chosen. None has been checked in a running game.

### Which strike a click makes

The press decides, once. There is no new button, prompt or label. Apply the first row that fits.

| Order | What is there | Strike |
| --- | --- | --- |
| 1 | An item or satchel owns the click | Its owner's action, unchanged |
| 2 | A standing person within 1.6 m and 50° of the aim | The ordinary punch, unchanged |
| 3 | The player is moving at 3.0 m/s or more and a shut leaf is within 2.4 m and 40° | Shoulder barge |
| 4 | A side window is the first solid, on a car slower than 0.5 m/s, with its side within 0.70 m | Elbow |
| 5 | Any other glass is the first solid | Punch |
| 6 | A shut leaf is the first solid, within 1.15 m of the player's centre | Kick |
| 7 | Anything else, or nothing | The ordinary punch, unchanged |

Rows 4 to 6 use two sweeps of a 0.055 m sphere along the aim, 1.30 m long. The first starts 1.30 m above the feet. The second starts 1.00 m above them and counts only if the first is clear, so that a door whose upper glass is gone can still be kicked. Row 2 is wider than any punch, so a person always wins over a door. Walking is 1.93 m/s and running 5.8 in `player-controller/drive.ts`, so 3.0 separates them.

A shut leaf is one with `q` below 0.05, whether locked, stuck or only latched. A click never tests the lock first.

**The first solid is not always the collision shape.** Two shapes in the shipped world lie in front of the drawn glass, so the choice and the strike both need these rules.

- **Windows in walls.** A building's `walls` barrier runs on through its windows. At Now Tea its face is 0.052 m in front of the glass, so today a punch there marks masonry, and the wall stays when the pane goes. Of 36,864 panes, 12,812 have their middle inside such a barrier and 16,979 within 0.24 m of its middle line. When a sweep meets a `walls` or `headers` face inside a pane's rectangle and within 0.24 m of it, the pane is hit. `audio-system/geometry.ts` already uses that tolerance.
- **Cars.** A car is one box in the solver. Its side stands 0.12 to 0.16 m outside the drawn side glass, and further from the windscreen. More than 0.90 m up, a hit on the box only names the car. Go on along the same line against that car's drawn triangles. Surface 2 is glass, anything else is `panel`. Glass whose normal points mostly sideways is a side window, other glass is `windscreen`, and glass more than 0.89 m from the middle line is a mirror and counts as `panel`.

### Shared timeline

| Phase | Punch | Elbow | Kick | Barge |
| --- | ---: | ---: | ---: | ---: |
| Press and choice | 0 | 0 | 0 | 0 |
| Can touch, from | 133 | 133 | 300 | 120 |
| Can touch, until just before | 320 | 320 | 420 | 700 |
| Usual touch | about 200 | about 210 | about 320 | on arrival |
| Miss is reported | 320 | 320 | 420 | 700 |
| Body free to walk | always | always | 420 | 300 after a failed touch |
| Pose ends | 460 | 520 | 700 | 460 after the touch |
| Next strike | 480 | 600 | 900 | 900 after the touch |

The punch column is the shipped code. The kick's 900 is the interval between the counted axe blows.

- **Hold and release** do nothing. A charged fist from `melee-punching` uses its 40 DP on glass. Other strikes cannot be charged.
- **Buffer.** None. A click before the next strike is ready is dropped, as today. Key repeat is ignored.
- **Cancel.** Being knocked down, grabbed, seated, put in custody, opening a menu, entering a car or losing focus before the touch ends the strike with no damage. After the touch the damage stays and only the pose ends. The shipped `fight` token refuses a second one, so finish it by the last row.
- **Miss.** The strike ends in the air, makes a cloth sound and costs nothing.
- **Contact.** The first touch inside the window counts, once. Its position, time, part and normal come from the sweep of the actual hand, elbow, foot or shoulder since the last frame. A pose made in a layer is read one frame later, at most 17 ms. A wall, railing, person or bag in between takes the blow. No spare damage passes to a second layer.

### Elbow

Aim at the middle of the side glass, halfway between the belt line and 0.105 m under the roof. From `cabins.ts` and `road-contact.ts` that is 1.166, 1.398, 1.235 and 1.137 m for bodies 0 to 3, such as (0.944 + 1.493 − 0.105) / 2 = 1.166. The best distance from the player's centre to the car's side is 0.37 m, which is 0.52 from the drawn glass of body 0. Between 0.31 and 0.70 the feet slide by at most 0.33 m during the first 133 ms. If something refuses the slide, strike from there and allow a miss.

The arm nearer the back of the car strikes. The forearm folds to 45°, the chest turns 40° away and then 55° back, and the point of the elbow travels 0.45 m. The head turns 20° away from the glass from 100 to 350.

The dose is 20, the same as a fist, so tempered glass loses 20 × 5 = 100 CP. The elbow is covered unless the outfit says that the forearm is bare. A bare elbow is cut like a fist.

### Punch on glass

Keep the shipped punch, its four variants and its reach. A fist of 20 DP takes 100 CP from ordinary or tempered glass and 50 from laminated. After the first punch laminated glass shows a web 0.35 m across that hides about half of what is behind it. Every building pane has the profile `glass` today. Laminated glass exists only in windscreens and as an option of the test bay.

When a bare fist breaks a pane, `damage-model` already adds one cut of 5 DP to that hand, and any injury already closes a conversation and bends the chest and head for 430 ms. Keep both. The hand also pulls back 0.12 m and shakes for 250 ms after the pose. A glove or a tool avoids the cut. A fist that only cracks laminated glass is not cut.

### Kick

The right foot lifts to 0.85 m in the first 160 ms, drives forward until about 320, presses for 60 and comes down by 700. The left foot stays planted. Movement keys do nothing before 420, but the token must leave movement free, because `requestMove` refuses an anchored player.

- **Where it lands.** The target is a point 0.05 m in from the closing edge of the leaf, 1.00 m above the floor. If the player stands within 0.60 m of it sideways, the foot goes there. This lies in the zone of `exterior-door-family`, the last 0.10 m of the stile between 0.75 and 1.25 m, clear of the knob. From further aside the foot lands straight ahead and damages the leaf there. The middle of a 0.914 m leaf is 0.41 m from the target, so a player in front of it kicks beside the lock.
- **Distance.** The best distance from the player's centre to the leaf is 0.70 m. During the first 160 ms move the body toward 0.70 m, by at most 0.40, in small steps of `requestMove`, each with its own token and the session, generation and step from `readMotion`. If something behind stops the step back, kick with a bent knee from the nearer place at the same dose.
- **Dose.** 30 DP when the leaf opens away from the player, as `damage-model` and `exterior-door-family` already use. 15 DP when it opens toward the player, because the stop carries half of the blow.

| Fitting that holds the door | Kick, opens away | Kick, opens toward | Barge, opens away | Barge, opens toward |
| --- | ---: | ---: | ---: | ---: |
| Wooden frame | 30 CP, 4 tries | 15, 7 | 40, 3 | 20, 5 |
| Metal frame | 15, 7 | 7, 15 | 20, 5 | 10, 10 |

Metal loses half a CP per DP, rounded down. A metal delivery door that opens outward therefore takes 15 kicks, 14 × 0.9 = 12.6 s of loud work.

- **When it holds.** The leaf moves 6 mm and back in 120 ms and dust falls from the head of the frame. The split or dent grows with each band of `damage-model`: marked, damaged, failing. The player rocks back 0.10 m and has control at 420. Below 25 CP the shipped bay doors are also jammed, but the lock still holds and further kicks still go to it. 0 CP frees both.
- **When it gives.** The leaf opens in 480 ms if it opens away, or stands 0.10 m ajar if it opens toward the player, who then pulls it with E.
- **Unlocked doors.** A kick on the push side of a public door with a push bar presses the bar and opens it in 480 ms with no damage. From its pull side the same kick only thuds, because the leaf is already against its stop. A latched but unlocked door with a knob takes damage like a locked one, because the same latch holds it.
- **City doors.** Every live door of the city is a mount of `door-handling`. Hinged ones swing toward the street, so the street is the pull side. Today they have no part a blow can find, and no shipped system locks them.

### Barge

The shoulder nearer the hinge drops 0.12 m and the chest turns 50° within 120 ms, while the player's own running carries the body. Letting go of the keys can make it miss. It touches when the controller is stopped by the leaf and the shoulder is within 0.06 m of it, at 1.25 to 1.45 m above the floor.

The dose is 40 DP when the leaf opens away and 20 when it opens toward the player. The whole blow goes to the fitting that holds the door, wherever the shoulder lands on the half of the leaf nearer the lock. On the other half it is worth half as much, rounded down.

- **When it holds,** the player moves back 0.35 m in 200 ms by `requestMove`, stays on their feet and can move at 300, with no loss of health.
- **When it gives,** the leaf takes 480 ms and the player keeps half of their speed for 200 ms and then runs on. If the leaf cannot stay ahead of the shoulder, the player slows.
- **Glass doors.** An unlocked push bar opens before the glass takes anything. Otherwise the shoulder takes the pane first: 40 × 5 = 200, capped at 100, so it bursts. The rails remain and stop the player.
- **Speed** changes the choice of strike and never the dose.

### Stuck doors

A door can be stuck without being locked. `stick(key, points, reason)` sets 1 to 100 points of resistance, for the reasons `ice`, `swollen`, `blocked`, `bent` and `test`. An unlocked door jammed by damage below 25 CP has 60, as `bent`.

E on a stuck door gives the short rattle that `door-handling` already has for a refusal. A kick removes 30 points, a barge 40, and half of those against the opening direction. An unlocked leaf loses nothing else. Every blow that counts leaves the leaf open by 0.04 more of its travel until it is free. With 60 points, two barges or two kicks free it, and it opens in 480 ms. It sticks again only when shut while the cause remains. A door that is both locked and stuck loses its lock first.

### Thrown and swung things

`damage-model` gives a hand-thrown thing almost no dose: a 0.5 kg stone at 10 m/s gets floor(10 × √(0.5 / 60)) = 0. So glass needs its own rule. When a solver impact touches a glass part, work out ½mv² from the mass and the closing speed, and send the dose of this table. A contact may carry only one of `dose`, `landing` and `impact`, so this `dose` replaces the `impact`. Use the larger of the two results.

| Energy and material | Dose on glass | Ordinary or tempered | Laminated |
| --- | ---: | --- | --- |
| Below 20 J, or a soft body such as paper, cloth or food | 0 | Knock, no mark | Knock |
| 20 to below 80 J, hard | 20 | Breaks | 50 CP, breaks at the second |
| 80 J and above, hard | 40 | Breaks | Breaks |

The stone above has 25 J. A 2 kg brick at 9 m/s has 81. A shipped coffee of 0.35 kg has about 15.8 J and is soft, so it only makes a mess. The body loses half of its speed when it breaks a pane, and carries on. It keeps its bounce when the pane holds. `impacts.ts` hears of a touch after the bounce, so keep the speed from before and queue the correction with `impulseAt`.

The throw key can throw only food and drink today, and none of it is hard. Until another item provides a hard thing, the rule works for debris that physics moves and for the test control. A held tool sends its own contact with its 50 DP and no cut.

### What broken things look like and still block

- **Windows of buildings.** Damage masks only the thin collision face of a broken pane, and the picture stays whole. Remove the pane's triangles at 0 CP and put a rim of short pieces, 0.02 to 0.12 m long, along the edge that held it. If no room is loaded behind the hole, draw a dark surface 0.12 m inside it.
- **The hole in the wall.** Where a `walls` or `headers` barrier lies within 0.24 m, take it out with `solver.replaceWorld` and put back static pieces around the hole. That call throws if the face is already replaced, so keep one count per face, as `damage-model/world.ts` does. Add the hole to `perception/scene.ts` and, as an `opening`, to `sound.service.surface`. Then sound, sight, hands and thrown things pass. The player's body must not, because climbing belongs to other items, and some sills are lower than a step: 0.24 m at Now Tea against 0.30. Fill the hole with one static body in its own group, `opening`, that accepts only the walker's group `solid`.
- **Two models of one building.** A building becomes a simple model beyond 137 m and a full one within 114. Pane parts are numbered in the order of the drawn list, and only 237 of 2,211 buildings have the same list in both, so `shell:…/pane/3` can mean another window when far. Keep the numbers of the full model, which saves use, and bind no pane parts to the simple one. Save the edges of each broken pane, and in the simple model remove the glass that matches them within 0.05 m. If nothing matches, as at Now Tea, whose simple front is a plain wall, draw nothing.
- **Glass in doors.** `door-handling` and `exterior-door-family` already remove the pane and keep the stiles and rails. In `door-handling` the leaf then stops answering E, which must change. A pane that is gone within 0.65 m of the lock lets the player reach in. The next E works the inside knob or thumb turn through the hole in 600 ms, unless the inside also needs a key.
- **Car windows.** Today a car has one part for all the glass on its left and one for its right. Keep `left` and `right` for the front doors and add `leftRear` and `rightRear` for glass behind z = 0.18 m in the car's own space, where the drawn front door ends. `windscreen` keeps both screens until `vehicle-damage-and-deformation` separates them. A broken side window vanishes and leaves a dark rim. A broken windscreen sags inside its frame. The simple car beyond 43 m has no separate glass, so paint the missing window dark there.
- **Loose pieces** belong to `breakage-and-debris`. Until it exists, show 40 grains that fall within 600 ms and then one patch of glass, 0.6 m across, on the ground under the pane. It follows the saved condition of the pane.

Nothing here repairs itself with time, distance or a reload. `repair(key, actor, job)` passes to the existing repair steps of `damage-model`, which refuse an occupied opening and need authority.

### Noise and people

One blow makes one sound event with one number, even with the sound off. `door-handling` and `exterior-door-family` already send their own events to perception, so for their doors change the kind there and do not send a second one. Use the kinds of `perception/senses.ts`.

| Event | Kind | Heard within |
| --- | --- | ---: |
| Blow that holds | `impact` | 16 m |
| Glass breaks | `glass` | 32 m |
| Door gives | `forced` | 32 m |
| Car horn or building bell | `horn` | 64 m |

Walls, floors, rain and sleep reduce these by the existing rules. A person who only hears knows the kind, a direction and a rough distance, and within half the range also the detail.

Today a witness counts only if they see the act and the face in the same moment, and a face is visible only within 60° of where it points and at most 10 m away in full light. Somebody who breaks a window faces the wall, so use two steps instead.

1. **The act.** Prepare a sample with the torso and the point of contact just before the damage, and commit it with the contact. Everyone who sees both, up to 40 m away in full light, is a possible witness. `perception/population.ts` supplies walkers, seated people, customers and staff, so do not use only `crowd.selected`.
2. **The face.** For the next 10 s ask `perception.probe` twice a second whether each possible witness sees the player's face. The first who does makes the report. Ask at most eight people, nearest first.

Sight today stops at every `walls` barrier, so nobody inside a shop can see the first blow on its window. Once the hole is open they can see through it. Put the points for sight and sound 0.20 m from the surface toward the player, because a point inside a wall or car counts as hidden by it. At Now Tea that is 0.148 m clear of the barrier. Shipped gossip carries only the shove at the station, so a broken window does not spread until `reputation-and-gossip` handles it.

- **Reports.** When a part breaks, record one incident at the moment a witness knows the face, or after the 10 s if nobody does: "Broken window" with a charge of $30, or "Forced door" with $40. If no part broke and the player leaves the target alone for 10 s, record "Attempted break-in" with $15, only if somebody saw it. The amounts lie between the shipped $18 for a taken bag and $48 for a car. Without a witness the shipped `incident` writes its line and charges nothing.
- **Once.** A target is a door with all its parts, one window or one car. Within 60 s of the first blow a target gives at most one report of each kind.
- **Permission.** If the door's owner lets the player in, or the player owns the car, there is noise and damage but no incident. Permission is for that one key, never for a neighbour's door or a similar car.
- **Seen.** A witness within 12 m who walks a route of the crowd hurries on for 6 s by the shipped `crowd.flee`. That call only moves them along their own route at 2.4 times the speed, and does nothing for people who stand, sit or are led. `witness-reporting` and `fight-or-flight-response` replace it when they accept the event.
- **Only heard.** A free, awake person who understood the noise turns to it for 1.5 s at up to 180° a second, if they are standing or walking on open ground. Others ignore it.

### Alarms

An alarm is a listener. Send `noise`, `broken` and `forced`, and let `alarms-and-security-sounds`, `home-security-alarms` and `vehicle-theft-and-security` answer. None exists. Until one binds, use these two:

- **Cars.** Half of the parked cars have an alarm, chosen from the car's key, so the same car always answers alike. It starts when a window breaks or when the body takes a second blow within 10 s. The horn sounds for 30 s, 500 ms on and 500 ms off, and the lamps flash with it, once a second.
- **Shops and institutions.** One bell per building rings for 120 s when a door gives or an outside pane breaks while that door is locked. A house has no fallback bell.

An alarm sends one `horn` noise when it starts and one every 5 s. It ends at its time, when its glass or door is repaired, or by `silence(key)`. A new break while it sounds starts the time again and never adds a second horn.

## States and edge cases

| State | Leaves when | Goes to |
| --- | --- | --- |
| Ready | Click | Preparing |
| Preparing | First touch in the window | Hit |
| Preparing | Window ends | Missed |
| Preparing | Cancel | Ready, after the pose returns in 180 ms |
| Hit | Damage accepted, part above 0 | Recovering, held |
| Hit | Damage accepted, part at 0 | Recovering, through |
| Hit | Damage refused | Recovering, with a dull knock and no mark |
| Missed or Recovering | Next strike time | Ready |

**Order at a touch.** Prepare witnesses, send the damage, change the part, commit the act for those who saw it, send the noise, send the event, start the reaction. All happen in one update. `damage-model` rejects writes while it tells its listeners, so queue any second write until it has finished. A batch needs the current revision and the next serial of its producer, so read both directly before each write.

**Same instant.** If the player is knocked down in the same step as a touch, the touch counts and the pose ends. If a resident opens the door in the same step as a kick, the door's own movement comes first. A kick that finds the leaf open past 0.05 touches whatever is there or misses. If two actors hit one part in one step, only the one that brought it to 0 is named.

**Wrong height.** A target must stand on a floor within 0.30 m of the player's feet for a kick or barge. The foot still goes to 1.00 m above the door's own floor. If that is more than 1.25 m above the player's feet, the click is a punch.

**Closed ways behind.** A leaf that gives stops at a person or thing behind it by the shipped `clearance` and door impact rules, and may knock them down.

**Doors that are only drawn.** Many house and apartment doors are part of a flat front, with the mode `fixed` in `door-handling/mounts.ts` and no opening behind them. A kick there makes the knock, the noise and a report, and the door never opens and shows no split. When another item makes such a door real, these rules apply in full. No real building uses `exterior-door-family` yet.

**Pairs, sliders and garage doors.** Kick the leaf in front of the player. A patio slider takes the kick at its hook, by the existing rule, and opens 0.10 m when the hook fails. A garage section, rolling curtain or automatic slider takes ordinary damage where it is hit and never opens. A barge on any of these has a kick's dose.

**Moving cars.** At 0.5 m/s or more the click is the ordinary punch. An occupied car can be struck, and its driver's answer belongs to `fight-or-flight-response`.

**Water, air, seats, ladders and full hands.** No strike starts while swimming, falling, seated, climbing or carrying a satchel, by the shipped rules.

**Pause, streaming and saving.** Pause freezes every clock. A strike or a sounding alarm is never saved. Conditions are saved by `damage-model` and the two door owners. This item saves only `{version: 1, serial, stuck: [{key, points, reason}], holes: [{key, a, b, base, top}]}`. When a building streams in, apply the saved condition before its first drawn frame. If a target leaves during a strike, end it as a miss. An answer with an old `generation` or `revision` is dropped.

**Failures.** One error in any feature's `setup` stops every feature and the map, so this one never runs without a feature it requires. It must catch and report its own optional parts. An error in `update` releases this feature and those that depend on it. Its cleanup gives clicks back to the shipped punch, removes its blockers and leaves saved conditions alone. If the elbow, kick or barge pose cannot get the body, use the ordinary punch. If the broken picture cannot be made, keep the pane drawn as heavily cracked, report it once, and let the collision be open. If the act cannot be prepared, there is noise and no incident. If an alarm voice fails, its timer and noise events still run.

## Interfaces

### Files and start

Code goes in `src/things/break-glass-and-barge-doors/`: `choose.ts` and `rules.ts` as pure functions, and one file each for strike, pose, glass, cars, doors, noise, alarm, `qa.ts` and `thing.ts`. Tests go in `tests/break-glass-and-barge-doors.test.mjs`.

`requires` names only features that the game registers: `interaction-arbitration`, `player-activity-state`, `player-controller`, `character-animation`, `physics-and-ragdoll`, `damage-model`, `door-handling`, `exterior-door-family`, `perception` and `audio-system`. `melee-punching`, `building-destruction-layers`, `building-access-and-locks` and `vehicle-damage-and-deformation` were not registered when this was written. Add each one that exists by then, and use the fallback below for the rest.

### What it provides

```ts
type Strike = 'fist'|'elbow'|'kick'|'barge'|'thrown'|'tool'
interface Blow { serial:number, incident:string, strike:Strike, actor:string,
  target:string, part:string, dose:number, before:number, after:number,
  result:'held'|'broken'|'forced'|'freed'|'refused', point:Vec, normal:Vec, time:number,
  permitted:boolean, seenBy:readonly string[] }
interface Forcing {
  plan(actor:string, aim:{yaw:number}): {strike:Strike, target?:string, part?:string}
  strike(actor:string, plan, start:number): {id:string}|undefined
  cancel(id:string, reason:string): void
  submit(q:{strike:'thrown'|'tool', actor:string, contact:Hit, dose:number}): Blow|undefined
  stick(key:string, points:number, reason:string): () => void
  reach(key:string): {open:boolean, polygon?:readonly Vec[]}
  registerTarget(def): () => void
  repair(key:string, actor:string, job:string): Result
  bindAlarm(owner:string, fn): () => void
  silence(key:string): void
  subscribe(listener:(b:Blow|Noise|Alarm) => void): () => void
}
```

`seenBy` holds permanent resident IDs, because crowd numbers cover only people who are outside. Listeners run after the damage is written, at the end of the update, in order. One that throws, or takes longer than a chosen 2 ms, is reported by name and does not stop the others. An unknown strike, profile, reason or key throws an error and is never accepted silently. `strike` and `plan` take any actor, so residents, police and robbers use the same rules. A resident's strike never raises the player's incidents.

### What it uses, and what to do without it

| Need | Owner | Until it exists |
| --- | --- | --- |
| Punch, charge, running punch | `melee-punching` calls `plan` before it starts a swing | `punch`, `resolveStrike` and `solidStrike` in `src/connections.ts` |
| Condition, cuts, repair | `damage-model`: `surface`, `contact`, `applyBatch`, `subscribe`, `readPart` | none needed |
| Doors of the test bay | `exterior-door-family.apply` through `door-handling.request` with `phase: 'impact'` and `retention: 'kick'` | none needed |
| Every live city door | `District` in `door-handling`: `apply`, and `breakage(read)`, a single slot that only tests use today | the parts of milestone 3 |
| Walls and windows in layers | `building-destruction-layers.firstSolid` and `openings` | `solver.sweep`, `model.surface` and the wall rules above |
| Locks, permission and incident | `building-access-and-locks`, which will own the single slot `door-handling.access` | locked state from `door-handling.read`, and permission only for owned cars |
| Forearm covered | the wardrobe | covered |

### Changes to existing code

| Present code | Change |
| --- | --- |
| `punch` in `src/connections.ts` | After its shipped refusals call `plan`. For an elbow, kick or barge set `swing.kind` and `strikeRest` to 0.60 or 0.90, in seconds like `strike`. `fist` keeps every line. |
| Other writers of `city.strike`: the satchel swing there, `physics-and-ragdoll/throws.ts`, `player-activity-state/thing.ts`, `interaction-arbitration/qa.ts` | Set `strikeRest` back to 0.48, or a throw after a kick waits too long. |
| `equipment` in `src/main.ts`, which compares with 0.48 | Compare with `city.strikeRest`. |
| `resolveStrike` and `solidStrike` | Read the window and the sweeping bone from the kind, and apply the rules for the first solid. Only a fist tests people first. Other sweeps stop at them. |
| The punch pose in `tick` of the same file | Skip it for the other kinds, which use `playLayer`. In a walking frame `src/main.ts` poses the body again after `tick`, which seems to replace a pose set there. If the shipped punch is lost, move it to a layer too. |
| `feet.ts` in `character-animation` | An optional target for one foot. Only hands have targets, and `Feet.fit` overwrites both legs after the layers. |
| `city.propMotion`, held by `held-props-and-grips/loose.ts` | Chain it, and return no movement while a kick holds the keys. |
| `causes`, `doses` and the cut rule in `damage-model` | Add `elbow` 20 and `barge` 40. An `elbow` can cut when `bare` is true. |
| `impacts.ts` in `damage-model` | Use the energy table when the struck part is glass. |
| `vehicleProfiles` and `panel` in `damage-model` | Add `leftRear` and `rightRear`, tempered. Use the drawn triangles above the belt, because `panel` calls everything within 1.2 m of the middle a side window. Saves without the new parts mean 100 CP. |
| `architecture` and `locate` in `damage-model/world.ts` | Bind panes of the full model only, and find the parts of District doors. |
| `Damage.pick` and `Hit` in `exterior-door-family` | Accept `barge`, which reaches the retaining part from the lock half of the leaf at 0.9 to 1.5 m. Accept `free(key, receipt)`, which lets a jammed leaf open once. |
| `sound.ts` in `exterior-door-family` | Emit `forced` for `torn` and `glass` for `shatter` in place of `impact`, so they carry 32 m. |
| `District.apply` in `door-handling` | Accept a `strike` part with the condition `removed` as well as `pane`, and save it. After `pane` keep the leaf attached and enabled. Give a live leaf of 34 kg a wooden strike and any other a metal one. |
| `Envelope` in `audio-system/panes.ts` | Keep the first and last index of each pane, so its triangles can be removed and put back. |
| `hits` in `perception/scene.ts` | Skip a barrier where the ray passes a hole. It ignores `breached` today. |
| The glass material in `src/motors.ts` | One more number per drawn car with a bit per window, and a `discard` for windows that are gone. `opening()` in `src/cabins.ts` needs the same test. |
| `Action` and `prepare` in `perception/actions.ts` | A new kind `force` that requires the torso and the contact. The list is closed, and `strike` also requires a second person. |
| `src/crowd.ts` | A short-lived map of people who turn toward a point, read where a standing or walking body's heading is drawn. |

These callers must keep working: `src/main.ts`, `src/things/character-animation/actions-court.ts`, `tools/things/damage-model/visits.mjs`, `tools/things/player-activity-state/owners.mjs` and `tools/things/inventory-and-ownership/check.mjs`. Run `damage-model`, `encounters`, `player-activity-state`, `audio-system` and `door-control` `.test.mjs` in `tests/`, the `*.test.mjs` files inside `damage-model`, `exterior-door-family` and `door-handling`, and the replay `tests/contact.mjs`. `door-control` covers only the inner doors of EIT. Saves of the three owners made before this change must load.

### For the items that wait for this one

- `crime-car-break-ins` uses `subscribe` for `broken` on the four side windows, then `reach(carPart)` for the hole a hand can pass.
- `heist-jewellery-store` registers its cases with `registerTarget({key, profile: 'laminated', polygon, owner})`, and binds its own alarm.
- `heist-gallery-art` uses the same registration, `noise` and `silence`.
- `lock-picking` uses `reach` and the shared incident. `kicks` may reuse the kick's pose. `throw-objects` and `improvised-melee-weapons` use `submit`.

### Test control

`qa.ts` adds `walk.forceQA` on `?qa` only: `reset({seed})`, `plan()`, `strike(kind, {contactAt?})`, `set(key, cp)`, `lock(key)` through `doors.access`, `stick(key, points)`, `launch({mass, material, from, velocity})` with a body of the group `thrown`, `block({at, half})`, `observer({at, yaw})`, `walker(id)`, `alarmed(key)`, `permission(key)`, `bay(options)`, `fault(name)`, `enable(on)`, `trace()` and `cost()`.

- `contactAt` moves the clock of the touch only. It never invents a touch that the sweep did not find.
- `observer` stands a member of the crowd at a place with the shipped `crowd.guidance.set`, which draws them and lets perception read them. `walker(503)` takes the only city walk that passes within 14 m of W and sets its route clock to the first moment at which `probe` sees both the torso and the pane.
- `bay` calls the shipped `exteriorDoorsQA.reset` with `host: true` and `liveDamage: true`, without which its doors take no real blows. It first sets the bay's parts to 100 CP, because they outlive a reset.
- A reload removes everything the control added, the bay included, so a test of saving uses real targets.

## Coverage

Counted in Node from `tests/world.mjs` and the shipped builders: 6,663 cars, 6,553 of them parked (1,650, 1,648, 1,672 and 1,583 of the four bodies), and 2,391 buildings with 36,864 outside panes. Of these, 8,008 panes on 1,919 buildings cross the height of a standing player's strike. That does not test whether they can be reached, and the counts of panes near walls test only each middle. The builder must first count the wall cuts within reach and time one.

[exterior-door-family](exterior-door-family.md) counted 404 door openings with 665 leaves in the building shells, and 65 more leaves in rooms.

| Part of the request | Where it is met |
| --- | --- |
| Elbowing a car window | Milestone 2 |
| Punching or throwing something through a glass door | Milestones 1, 3, 5 and 7 |
| Shoulder-barging a stuck door | Milestone 4 |
| Kicking in a locked door | Milestones 3 and 7 |
| Works through the body, several tries | Milestones 1 to 4 |
| Hurts bare hands on glass | Milestone 1 |
| Damage stays until repaired | Milestones 1, 2 and 7 |
| Alarms and witnesses respond | Milestone 6 |

## Art direction

- **Elbow.** The elbow leads and the hand stays near the chest. From behind, its point must leave the outline of the body before it touches.
- **Kick.** The knee lifts first, the sole faces the door and the hips follow. The standing knee stays bent by 10° to 20°. Arms open for balance.
- **Barge.** The head turns away and the shoulder leads.
- **Tempered glass** falls at once as grains of 5 to 10 mm. The rim has a few grains and no long blades. **Ordinary glass** leaves blades at the edge. **Laminated glass** turns white from the point of impact outward, with rays and rings, then sags.
- **Wood** splits along the grain beside the strike, pale inside the paint. **Metal** dents with a soft edge and bright scratches. A sole print of 0.28 by 0.10 m stays on the leaf where it was hit.
- **Colour.** Broken edges take the colour of the glass, but brighter. The dark surface behind a hole is `0x0b0d10`.
- **Sound.** Use the generated sounds of `exterior-door-family` for its doors. For other targets make original one-shots: 0.60 s for a break, 0.25 s for a blow that holds, 0.12 s for cloth. Vary pitch by ±4% from the serial.

Rims, grains and patches are three instanced meshes with one material each. Draw rims within 96 m and grains within 48 m of the camera, and the hole wherever the pane would be drawn.

## Milestones

```json
[
  {"title": "Punched windows really break", "goal": "The strike chooser, the fist on building glass, the rule for glass inside walls, holes that let hands, things and sight through but not the player, the cut hand, and damage that survives streaming and a reload."},
  {"title": "Elbow through a car window", "goal": "The elbow strike with its step, pose and contact on the drawn glass, four side windows per car, webbed windscreens, and broken glass on near, far and opened cars."},
  {"title": "Kick a locked door until it gives", "goal": "The kick beside the lock on the doors of the test bay, the foot target it needs, growing marks, both opening directions, and a pane and strike part on every live city door."},
  {"title": "Shoulder a door at a run", "goal": "The barge with its bounce and its run through, stuck doors with visible progress, and unlocked doors that simply open."},
  {"title": "Things thrown through glass", "goal": "Energy decides whether a hard body breaks a pane, passes on slower or bounces, for shell, room, door and car glass, together with tool contacts."},
  {"title": "Noise, witnesses and alarms", "goal": "One noise per blow, reports only from people who saw the face, people who turn or hurry on, and fallback car and building alarms."},
  {"title": "Every live door, reach-through and repair", "goal": "The counted tries on ordinary doors of every kind, a hand through a broken pane to the inside knob, authorised repair, and hooks for the three waiting items."},
  {"title": "Edges, touch, detail and cost", "goal": "Interruptions, failures, touch input, both detail levels, the comparison with footage and a measured cost against the game without this item."}
]
```

## Acceptance checks

### Common setup

No check has been run, and places were traced only in map and collision data. Run on Ralph with `node tools/things/break-glass-and-barge-doors/check.mjs N ../proof`, where N is the milestone.

- Write `check.mjs` like the shipped `tools/things/door-handling/check.mjs`: a fixed page clock, a seeded `Math.random`, a route that answers `**/conditions`, and a 960 × 540 desktop view on `?qa` with no saved data. Wait for `walk.things.ready`, call `walk.freeze()`, await `walk.streaming.drain()`, then call `walk.clockQA.pin(1789678980000, 'Clear')`, which is 17:03 on 17 September 2026, and `walk.forceQA.reset({seed: 12345})`. Replacing only `Date.now` does not move the game's clock. In a capture-harness case use `when` `2026-09-17T17:03:00-04:00`, `seed` 12345 and `sky` Clear. The sun is then 25° high, almost straight in front of Now Tea.
- **Place C, car.** The parked car with the key `262.47/-248.59/0` near University Shops Plaza, body 0, centre (262.468, −248.586). Await `walk.go(263.849, −249.025, 2.0521, 0.17)`. The player is 0.52 m from its left side and 0.67 m from the front door glass, on ground at 7.444 m, with 0.35 m to the car behind.
- **Place W, shop window.** The shop Now Tea, building 2100280106, has a pane from (507.206, −606.511) to (509.925, −601.492), from 14.071 to 16.467 m high. Await `walk.go(508.353, −603.091, −1.0743, 0.12)`, 0.62 m in front of it on ground at 13.846 m. This is 0.70 m right of the middle, where a drawn post without collision stands.
- **Place D, shop door.** The same shop's door is centred on (510.272, −600.963) and 1.261 m wide. It is a mount of `door-handling`, unlocked unless `lock` is called. Await `walk.go(509.656, −600.630, −1.0743, 0.12)`, 0.70 m in front.
- **Place H, test bay.** `walk.forceQA.bay({stock, locked: true, actor: true})` puts a `wood`, `steel`, `patio`, `french` or `service` door at the shipped test house, or a `shop` door at the bay's shop frame. Wood and steel open inward, service outward. Place the player 0.70 m in front of the middle of the leaf. The run-up is clear to 3 m.
- "Normal" is the player's own camera after `walk.chase.place`. "Wide" is a separate recording camera 5 m to the player's right and 2 m up, looking at the contact, at 56° vertical field of view, which the harness fixes. If a wall is in the way, use the left side. "Capture" means one picture of each.
- Times are milliseconds after the press. The page steps at 1/60 s, so times seen there have a tolerance of 17. Checks "in Node" must be exact.

1. **Milestone 1, the choice in Node.** Give `plan` one case for each of the seven rows and one on each side of every limit: person at 1.60 and 1.61 m, 50° and 51°, speed 2.99 and 3.00, leaf at 2.40 and 2.41 m for a run and 1.15 and 1.16 for a kick, `q` 0.049 and 0.05. Expect the row of the table each time.
2. **Milestone 1, normal and wide view.** At W click once with bare fists. Expect one contact between 133 and 320 on the pane, none on the wall in front of it, the pane at 0, the wall at 100, and player health 100 − 5 = 95. Capture at 0, 225 and 700. At 700 the opening must be clear and its rim present. Someone new to it must call the window broken in both pictures.
3. **Milestone 1, laminated glass and edges.** No real window is laminated, so use `bay({stock: 'shop', laminated: true, locked: true})`. The first punch leaves 50 CP, a web and full health. The second, 480 later, leaves 0 CP and 95 health. Repeat at W from 1.40 m away, at (507.667, −602.721), and expect a miss, no mark and no cut. Put an `observer` between the player and the pane and expect the punch to reach the person only.
4. **Milestone 1, it stays.** Break the pane at W. Go about 150 m away to (376.6, −532.8), where the shop is drawn by its simple model, and expect no rim or hole floating on its plain front. Come back, then save and reload at W. The hole must be there on the first frame of the full model each time. At 15.2 m height a `thrown` sphere of 0.05 m and a perception ray must pass from 0.6 m outside to 0.5 m inside, while the walker holding W for 3 s is stopped at the sill. Beside the pane the wall must stop all three.
5. **Milestone 2, the elbow.** At C click once. Expect an `elbow` contact on `left` between 133 and 320, at 1.166 ± 0.06 m above the ground under the car. `left` goes from 100 to 0. Health stays at 100. Capture at 0, 133, 210, 350 and 600. At contact the elbow must be within 0.02 m of the drawn glass, not of the collision box, and in the normal view it must be outside the outline of the torso at 133.
6. **Milestone 2, the other windows.** Move 1.0 m toward the back of the car, to (263.386, −249.911), and click. Expect `leftRear` to break and the front window of a fresh car to stay whole. Then stand beside the bonnet of a fresh car at C with `walk.go(264.151, −247.998, 1.3521, 0.12)`, from where the windscreen is 0.93 m straight ahead, and punch twice. Expect 50 CP, then 0, and the cut only the second time. Repeat the elbow on bodies 1, 2 and 3: car `264.93/-249.80/1` from (263.754, −248.855) at yaw −1.0579, car `272.20/-253.75/2` from (273.551, −254.180) at 2.0574, and car `250.09/-242.19/3` from (248.694, −241.743) at −1.0908. Expect contacts at 1.398, 1.235 and 1.137 ± 0.06 m. In the wide view no arm may seem to float.
7. **Milestone 2, near, far and opened.** With the front left window broken, view the car from 10 m, from 42 and 44 m, on either side of the change to the simple model, and during the shipped door-opening animation. No whole pane may reappear. Drive the car 100 m, leave it, save and reload, and expect the same window missing on the car with that key. Load a save made before this change and expect 100 CP for the two new parts.
8. **Milestone 3, kicks in both views.** At H with `wood`, click every 900. Expect 70, 40, 10 and 0 CP on the frame's strike and the door open 480 after the fourth contact. The four contacts must lie between 300 and 420 and inside the zone 0.75 to 1.25 m high and 0.10 m wide. Capture at 0, 160, 320 and 700 of the first and the fourth. Someone new to it must put pictures of the states in the right order.
9. **Milestone 3, sturdy doors and sides, in Node and in the page.** In Node expect 4, 7, 7 and 15 kicks, and 3, 5, 5 and 10 barges, for the table under Kick. In the page kick `steel` from outside and expect failure at the seventh. Kick `service`, which opens toward the player, and expect 100 − 14 × 7 = 2 CP after fourteen and failure at the fifteenth, with the leaf 0.10 m ajar.
10. **Milestone 3, places to stand.** Kick from 0.33, 0.70 and 1.15 m in front of the leaf. By 160 the body must be at 0.70, 0.70 and 0.75, each ± 0.03, and the foot must touch at the same height. Use `block` to put a wall 0.35 m behind the player at 0.33 and expect a bent knee, no overlap and the same 30 DP. Stand 0.80 m to the side of the lock and expect the leaf to be damaged and the strike to stay at its value. At D expect the real door to have a pane and a metal strike at 100 CP, and one punch to take the pane to 0.
11. **Milestone 4, the run.** At H with `wood`, start 2.2 m in front and hold W and Shift. Click at 1.8 m. Expect the strike `barge`, a contact between 120 and 700, 60 CP left, a step back of 0.35 ± 0.03 m within 200 and walking possible at 300. The third run must take the player through. Expect no overlap of player and leaf in any step. Capture the dropped shoulder, the contact and 480 later.
12. **Milestone 4, stuck doors.** Use the `wood` bay with `locked: false` and call `stick(key, 60)`. E gives a rattle. One barge leaves 20 points and the leaf at 0.04 of its travel. The second frees it. Repeat with two kicks, 30 and 0 points. The strike must keep 100 CP throughout. Remove the cause, shut the door and expect it to open normally.
13. **Milestone 4, limits.** Keys give only 1.93 or 5.8 m/s, so check 1 tests the limit of 3.0. In separate runs at H walk and click at 1.10 m, run and click at 1.8 m at 41° to the leaf, let go of W just after a click at 2.3 m, open the door from inside while running, and put an `observer` behind the door. Expect a kick, a punch, a miss at 700, a run through the open door, and a leaf that stops at the person or knocks them down, with no body passing through another. From inside the shop at D, at (510.887, −601.297), the unlocked door with its push bar must open at one barge with pane and strike whole. From the street the same barge must burst the pane, leave the strike whole and stop the player at the rails.
14. **Milestone 5, energy in Node.** Expect doses 0, 0, 20, 20, 20, 40 and 40 for 19.99 J hard, 100 J soft, 20 J, 25 J, 79.99 J, 80 J and 81 J, all hard from the third on. Expect 25 J for 0.5 kg at 10 m/s.
15. **Milestone 5, through the glass door.** Stand aside at (508.942, −601.948), because the line of flight crosses place D. Launch a 0.5 kg hard body from 1.4 m height and 3.6 m in front of the door, from (507.106, −599.248), at 12 m/s toward the glass and 1.5 m/s upward. After 3.6 / 12 = 0.3 s it is at 1.40 + 0.45 − 0.44 = 1.41 m, above the middle rail, with 36.5 J. Expect the pane at 0, the body inside with about half of its closing speed, no cut, and solid rails. Set the pane back to 100, repeat with a soft body of the same mass and expect a bounce and 100 CP. Capture before, at the break and 600 later. A shipped coffee thrown with T must make no crack.
16. **Milestone 6, who hears and who sees.** In Node, with an empty scene, put a listener's head 15.9, 16.1, 31.9 and 32.1 m from the sound of a break. Expect kind, direction and detail for the first, kind and direction only for the next two, and nothing for the last. In the page at W put an observer at (504.169, −601.620), 5 m from the pane and facing it. Break the pane and keep facing it for 10 s. Expect a possible witness, one incident "Broken window", $0 and no report. Repeat from `reset`, but turn round 1,000 after the break and walk 1.5 m toward the observer. Expect one report and $30, at the first probe that sees the face. With `permission` for the window expect no incident, and with permission for D alone expect the incident.
17. **Milestone 6, reactions in both views.** At W call `walker(503)`, break the pane and turn to face the walker. Once they know the face, their route clock must gain 1.4 × 6 = 8.4 s on the game's clock within 6 s, then run normally. An `observer` who knows the face stays in place. Put a second one at (505.927, −602.573) with their back to the pane. They must turn to it within 1.2 s, look for 1.5 s and go on. Someone in a conversation must not. Capture before the blow and 1,000 after it. Four kicks at H within 60 s must give four noises, one of them `forced`, and one "Forced door".
18. **Milestone 6, alarms.** Take the nearest parked car for which `alarmed` is true and the nearest for which it is false. Break one window of each. The first must sound from the break for 30 s, with 30 flashes and seven noises, at 0 and every 5 s to 30. The second stays quiet. Break a second window at 20 s and expect the end at 50 s with one horn. Lock D, break its pane and expect one bell for 120 s. Repeat, call `silence` after 10 s and expect quiet at once. With sound off `trace()` must show the same events.
19. **Milestone 7, ordinary doors.** At D with the door locked, punch the glass, then press E. Expect the inside lock to turn after 600 and the door to open. Then lock the nearest live leaf of 34 kg and the nearest of 39 kg, and expect the counts of the table for wood and metal. Kick the nearest mount with the mode `fixed` ten times and expect ten noises, no split and no opening. Reload and expect each broken strike and pane to be as it was. Capture the reach in both views, with the hand not through a rail.
20. **Milestone 7, repair and hooks.** At H ask for a repair as the actor `crew`, which the shipped doors require, with an `observer` on the threshold, and expect a refusal. Move them and expect one new part at 100 CP and no patch of glass. Break D while locked, repair it and expect the bell to stop at once. Register a laminated case with `registerTarget`, strike it twice, and expect `broken` once, one `noise` for each blow and a polygon from `reach`. Deliver an old answer after the repair and expect no change.
21. **Milestone 8, interruptions and failures.** For each strike, in separate runs, open the map, blur the page, sit down, be knocked down and enter custody 50 before and 50 after the contact. Expect no damage in the first set and one blow in the second. Fast clicks for 5 s at a steel door must give six kicks, at 0, 900, 1,800, 2,700, 3,600 and 4,500. Make each named step fail once and expect the behaviour under Failures. A listener that throws and one that takes 5 ms must both be named, and the others must still get the blow. With `enable(false)` expect the shipped punch and timing. Stop and restart the features ten times and expect one set of listeners and blockers.
22. **Milestone 8, touch, weather and light.** At 390 × 844 with touch, tap the strike button at C, W and H and expect the same results as checks 5, 2 and 8, with no new button. Repeat check 5 at 23:00 and check 2 in rain and in snow. Hole, web and marks must be readable in the normal view at night under the existing lamps. Rain must not stay on glass that is gone.
23. **Milestone 8, detail and cost.** Break the pane at W, the window at C and a door at H. Compare full and reduced detail from the same normal and wide camera. Expect the same holes, and rims in the full one. Then stand at W for 60 s after 5 s of warming up, striking whenever ready, with `enable` on and off, and compare the 95th percentile of `cost()`. The target is at most 0.30 ms per frame, which is chosen. Nothing has been timed. First measure the game without this item there, then the single update that cuts the wall. Read `walk.info()` directly after `walk.render()` and allow at most three more draw calls.
24. **Milestone 8, comparison with footage.** A person who can play video finds a car window broken by hand in GTA V, a door kicked or shouldered in Red Dead Redemption 2 or another major game, and a real kick. They record the link, the frame rate and the frame numbers of the first movement, the contact and the return of control, and compare them with 210, 320 and 420 above. A difference above 120 ms goes to the curator. They then play for ten minutes and note every unexpected strike.

## Out of scope

- Blows against people: `melee-punching`, `kicks` and `shove-and-tackle`. Picking and prying locks: `lock-picking`.
- Climbing through a window: `ledge-grab-and-mantle`, `vault-and-hurdle` and `crime-burglary`. Locks and permission: `building-access-and-locks` and `property-access-and-keys`.
- Dents, lamps, mirrors, tyres and the separate rear screen: `vehicle-damage-and-deformation`. Taking the car or what is in it: `vehicle-theft-and-security` and `crime-car-break-ins`.
- Choosing, aiming and holding throwable things: `throw-objects` and `held-item-use`.
- Police, reports by phone, bans, repair crews and plywood: `witness-reporting`, `emergency-dispatch`, `trespass-and-bans`, `damage-repair-crews` and `temporary-repair-props`.
- Final sounds: `destruction-and-fire-sounds`, `doors-and-openings-foley` and `alarms-and-security-sounds`. Loose shards and splinters: `breakage-and-debris`.
