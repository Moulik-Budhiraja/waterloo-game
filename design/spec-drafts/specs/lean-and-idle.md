# Leaning, waiting and idle behaviour

## Summary

When the player stands still beside a wall, railing, counter or pole for two seconds, the student leans on it without any key or prompt. When the player stays idle, the student makes small natural movements that fit the place: checking the phone at a bus stop, shifting weight in a line, rubbing cold hands and looking at a crowd. Any movement, jump, punch or other action wins at once and is never delayed by a lean or a fidget. The lean is a fitted pose, with the back, shoulder, elbows or palms on the drawn surface and both shoes on the ground. This item owns the player's leaning and the idle scheduler, and it offers the fitting code to the resident items.

## References

I could not play video on the computer where I wrote this, and I counted no frames. Every animation time below is therefore either taken from a cited study or marked chosen, and none was timed from footage. Where I read only a search summary, the entry says so.

* [Grand Theft Auto V scenario list](https://github.com/DioneB/GTAV-Scenarios), 20 February 2024. The game has separate named behaviours for leaning, standing impatiently, standing with a phone and waiting at a bus stop. Take the idea that waiting looks different in each place.
* [GTAForums idle animation thread](https://gtaforums.com/topic/559011-idle-animations/), date unread. The page refused to load, and a search summary says that a character left idle close to a wall in Grand Theft Auto V leans on it. Take the automatic lean. Confirm it in footage before copying any detail of its behaviour.
* [Red Dead Redemption 2 scenario list](https://www.rdr2mods.com/wiki/pages/list-of-rdr2-scenarios/), 19 November 2019. It lists separate leans for a back on a wall, a left or right shoulder on a wall, a back on a railing, a front on a railing and a post. Take this division by surface and side.
* [Game Rant on Red Dead Redemption idles](https://gamerant.com/red-dead-redemption-better-idle-animations-sequel-2/), 2 May 2021. John Marston shifts weight, dusts his vest, scratches his nose and wipes his brow, while Arthur Morgan mostly stands and shifts weight. Take the variety and avoid the statue.
* [Sidequest on Red Dead Redemption 2 idles](https://sidequest.zone/2020/08/27/idle-animations-denying-the-reaper-in-red-dead-redemption-2/), 27 August 2020. A resting man shifts and looks around while the camp carries on. Take small movements that nobody asked for.
* [Patterns of centre of pressure migration in prolonged standing](https://www.researchgate.net/publication/13365312_Patterns_of_Center_of_Pressure_Migration_during_Prolonged_Unconstrained_Standing), 1999, read through a search summary and [a page that quotes it](https://github.com/samchon/automovie/issues/3216). During 30 minutes of free standing, people shifted from side to side every 199 s and front to back every 316 s, and made quick fidgets every 49 s and 59 s in those directions. Take the overall rate.
* [Energetic cost of weight shifting](https://journals.physiology.org/doi/full/10.1152/japplphysiol.00294.2026?af=R), 27 August 2026, read through a search summary. One shift took 2.76 s with a deviation of 0.63 s, and people waiting for a bus or in a store line rest mostly on one leg. Take the duration and the uneven stance.
* [Where people use cell phones in public](https://link.springer.com/article/10.1007/s41347-017-0012-8), February 2017, with a [plain summary](https://phys.org/news/2017-02-people-cell.html). Of people watched at 18 places including bus stops, 62% used a phone. Of the phone users, 55% began within 10 s and 80% within 20 s. Take all three figures for the bus stop.
* [A bus shelter evaluated by its users](https://www.researchgate.net/publication/278102395_A_bus_stop_shelter_evaluated_from_the_user's_perspective), date unread, read through a search summary. Of those standing, 34% supported their bodies on the sides of the shelter. Take the shelter end panel as an ordinary leaning place.

## Player experience

You walk up to the Arts Lecture Hall and let go of the keys. The student breathes and stands for two seconds. Then the student turns the back to the wall if it was nearly there already, eases against it and folds the arms. If you stopped side-on, a shoulder goes against the wall instead. No text appears and the camera does not move.

Press W and the student walks on that same step. The body peels off the wall during the first stride. You never wait for it, so a lean can never cost you a fight or a bus.

At a bus stop the student often takes out the phone and looks at it, then puts it away. In a line the student changes the resting leg. On a cold morning the student rubs both hands together. Beside a busy crowd or a scuffle the head turns to look. If you stand for a minute in an empty street you still see a few small movements, and never the same one twice in a row.

The student stays an ordinary standing person throughout. You can turn the camera, talk, use a door, open the phone or throw a punch exactly as before.

## Behaviour and numbers

Lengths are in metres, angles in degrees unless stated, and times in milliseconds of game time. Times stop while the game is paused. "Chosen" means that no source fixes the value.

### When idling begins

The still clock T starts at the first physical step on which all of these hold, and returns to 0 on the first step on which any fails:

* The body is grounded, `p.speed` is below 0.10 m/s and there is no movement input. The 0.10 is chosen. The `.1` in `Life.step` is a limit on the stick, not a speed. Motion made by this item's own small step does not count.
* `controls.activity.read()` gives `body` idle, no `action`, `focus`, `restraint` or `seat`. Also require no swim, mantle, meeting, `life.reading.opened`, `life.motion` or `life.anchored`, and no E hold in interaction-arbitration. An aiming state does not exist today. The item that adds one calls `suppress`.
* No punch is active and `p.elapsed - crowd.encounters.hurt`, the time since the player was last hit, is at least 1.0 s. This is chosen so nobody relaxes in the middle of a fight.

Turning the camera does not reset T. Opening the phone does not reset T, but it stops new fidgets. A conversation stops new leans and fidgets, and keeps a lean that has already settled.

At T = 2,000 look for a leaning place. Two seconds is chosen because a player who stops to turn a corner or read a sign has usually moved by then. If no place qualifies, look again every 1,000 while T runs. One second is chosen as frequent enough to notice a railing becoming free and rare enough to cost nothing.

### What can be leaned on

Call `near(point, 0.90, ['lean'], level)` of [traversal-markup](traversal-markup.md). The record kind is `lean`, and `near` throws on an unknown kind, so `lean/back` must not be passed. Read back, rail or pole from the record's `data`. That spec does not name the field, so agree it when its milestone 4 is built. Its size limits apply unchanged:

|Kind|Limits from traversal-markup|Used for|
|---|---|---|
|`lean/back`|Within 10° of vertical, at least 1.35 high and 0.60 wide|Walls, columns with flat faces, glass that bears a person|
|`lean/rail`|Top 0.85 to 1.15 above the feet, at least 0.04 deep|Railings, counters, bars and low walls|
|`lean/pole`|Radius 0.04 to 0.25 and at least 1.50 high|Lamp posts, utility poles, small trunks and any thicker sign post|

A counter has no kind of its own. It is a `lean/rail` whose owner, in the record ID, is a counter. The record's `source` cannot say this, because it only holds `marked`, `contract`, `asset` or `generated`. A counter may refuse the pose that puts the back to it.

Let d be the horizontal distance from the body's centre to the drawn surface, measured along the outward normal n. For a pole, measure to its drawn radius at shoulder height. The reach is 0.29 ≤ d ≤ 0.80. The lower limit is the radius of the body capsule. Solid shapes are often thicker than the drawing, so the body rarely gets that close: about 0.395 at a building wall, whose barrier has a radius of 0.105, and 0.30 at a room block, whose sides have 0.01. The upper limit is chosen as about one small step.

Refuse a place when any of these is true:

* At the contact, `sample` of surface-weather-layer gives wetness above 0.05, ice above 0.05 or `snowDepthM` above 0.005, all chosen. Pass `x, y, z, normal, part, level` and `surface`. Without a normal and a part or surface it returns null, which counts as unknown and refuses an outdoor place. Do not use environment-state `at` for this, because at shoulder height outdoors it falls back to the wetness of the whole city. People do not rest their clothes on a wet wall.
* Its owner marks it as not bearing a person.
* The place is within 0.50 of a door leaf, its sweep or a doorway, or on a route that an access owner marks as an exit. The 0.50 is chosen to leave a doorway usable.
* The ground under the two shoes differs by more than 0.06 or slopes by more than 8°. Both are chosen so the shoes stay flat without a visible hitch.
* The frame moves horizontally above 0.05 m/s. A lift cab that moves only up and down is allowed, but today feature updates stop during a lift ride, so the state only holds until the doors open. Buses and trains belong to their own stance item.
* Another body's centre is within 0.60 along the surface. This is chosen as one shoulder width with clearance.
* The part does not cover both contact points of the pose, with 0.03 to spare at each edge.
* A sill, pipe or frame stands more than 0.04 in front of the contact face anywhere between the hips and the shoulders. The academic windows show why: `academicGround` in [buildings.ts](../../src/buildings.ts) draws the glass 0.067 from the wall and the sill out to 0.096 + 0.128 = 0.224. The sill would press into the back, 0.157 before the glass.

From the places left, take the smallest score d + 0.30 × (turn / 90°). The factor is chosen so that a half turn costs as much as 0.60 of distance. Break a tie by the feature ID, so the same stop always gives the same lean.

### Which way the body turns

Let β be the angle between the direction the student faces and the outward normal n. β = 0 means the back is to the wall and β = 180° means the face is to it.

|Kind|β|Pose family|Final facing|
|---|---|---|---|
|Wall|0 to 60°|`back`|Along n|
|Wall|Above 60° up to 180°|`shoulder`, on the side nearer the wall|80° from n|
|Rail or counter|0 to 60°|`rail-back`|Along n|
|Rail or counter|Above 60° up to 180°|`rail-front`|Along −n|
|Pole|Any|`pole`, on the side nearer the pole|Unchanged, turned at most 45° so that the pole is beside the shoulder|

At exactly 60° the back pose wins. The limits are chosen so the body never turns more than 120°. The largest wall turn is from 180° to 80°, which is 100°. The largest rail turn is from just above 60° to 180°, which is just under 120°. At β = 180° exactly the two sides tie, so use the right shoulder. A pole that is straight ahead or behind needs up to 90° of turn and is refused. The player has walked up to it to look at it, or past it.

The turn runs at 240° per second. This is chosen to match an unhurried turn on the spot, and door handling already turns the player at up to 6 rad/s. It changes `p.heading`, so residents and services read the real facing. It does not change the camera or the meaning of the movement keys.

### The small step

Leaning needs the feet at the right distance. The wanted distance is 0.42 for `back`, `shoulder` and `pole`, and 0.30 for `rail-front` and `rail-back`. Before `begin`, sweep the body capsule toward the surface. The target is the wanted distance or the nearest distance the sweep reaches, whichever is larger. Refuse the place when that is more than 0.06 beyond the wanted distance, which is chosen to allow for solids thicker than the drawing.

* If d is already at or below the target, the body centre does not move.
* If d is above the target, step toward the surface by d − target at 0.60 m/s. That speed is chosen as a slow shuffle. The longest step is 0.80 − 0.30 = 0.50, which takes 834.
* The step uses the same swept capsule and support test as walking. If it stops short of the target, the attempt ends.

The controller has no call for this today. `FlightPlan.groundMove` in [step.ts](../../src/things/player-controller/step.ts) returns `{x, z, heading}` and replaces voluntary movement through the normal sweeps, which is the right mechanism. But `bindFlight` accepts only `jump-and-landing`, and a jump pressed during `groundMove` is ignored. Add a second named slot, `bindIdle`, to the controller. The controller asks it only when the flight owner returns nothing, there is no movement input and no jump is pressed or buffered. Input therefore wins on the same physics step. Shorten the last step to the distance that remains, and end with one step of zero speed. The slot does not run in a moving vehicle.

`groundMove` does not advance the walk cycle, and at rest both shoes are locked to world points. The item must therefore re-plant them: lift one shoe, place it at its new sole position, then do the other, both within A + 350. Only a turn under 10° with no step leaves the shoes in place. The 10° is chosen.

The duration of the approach is A = max(step time, turn time), rounded up to whole milliseconds. For a body already in place and facing the right way, A = 0.

### Fitting the body

Character animation layers rotate joints only. The pelvis shift, the shoe placement and the back, shoulder, elbow and pelvis contacts are new work here, in a fitting pass that runs after `life.pose` and before `finishPose`. `Hips.position` can be moved directly. Then call the existing `Feet.refit(actor)`, which solves both legs again after another owner has moved the hips, as satchels do in [main.ts](../../src/main.ts). `fitContact` fits only hands, through its palm, grip, knuckle, wrist and fingertip sockets. It needs a `sweep` function that leaves out the touched surface, or it returns `missing`. Use it for palms only. Measurements come from the live rig. The numbers below use the shipped student: hips at 0.948, shoulders at 1.464 and ankles at 0.100. That gives a leg of 0.848 and a trunk of 0.516.

**Back.** The shoes stay under the body centre. The pelvis moves back until its rear touches the wall, so the hip joints end 0.12 from the surface. The 0.12 is chosen as the depth of the pelvis and must be replaced by the measured skin depth when the rig is bound. The hips drop by 0.848 − √(0.848² − (d − 0.12)²):

|d|Pelvis moves back|Hips drop|
|---:|---:|---:|
|0.29|0.17|0.017|
|0.42|0.30|0.055|

The drop reaches the rig's pelvis limit of 0.13 only at d = 0.57, so every stance in this item passes. The upper back then rests flat with the shoulders over the hips, at 1.464 − 0.055 = 1.409 when d = 0.42. Where a rail or sill of p ≤ 0.04 stands proud between the hips and the shoulders, end the pelvis p further out and lean the trunk back by atan(p / 0.516). For p = 0.032 that is 3.5°, and the drop at d = 0.42 becomes 0.043.

**Shoulder and pole.** The body rolls sideways about the shoes by asin((d − 0.21) / 1.364). The 0.21 is the chosen half width of the shoulder and is also replaced by the measured skin. The 1.364 is the height from ankle to shoulder. At d = 0.29 the roll is 3.4° and at d = 0.42 it is 8.9°. The limit is 12°, chosen because a steeper roll looks like falling. It would be reached at d = 0.49.

**Front of a rail or counter.** The elbows or palms rest 0.03 behind the front edge, so 0.33 from the ankles at d = 0.30. The table below uses that distance. Solve the triangle formed by hip, shoulder and support point. The trunk leans forward by the angle from vertical to the line from hip to support, minus the triangle's angle at the hip.

* `forearms` puts the hip 0.10 forward and 0.08 lower, at 0.868. The upper arm is 0.30 and the elbow joint sits 0.04 above the top.
* `palms` puts the hip 0.05 forward at its full height. The arm from shoulder to wrist is 0.56, nearly straight, and the wrist sits 0.03 above the top.

|Top above feet|Forearms trunk angle|Palms trunk angle|Choice|
|---:|---:|---:|---|
|0.850|68.9°|20.5°|`palms`|
|0.900|53.0°|9.9°|`palms`|
|0.941|40.01°|1.6°|`palms`|
|0.942|39.7°|1.4°|`forearms`|
|1.036|16.2°|−14.6°|`forearms`|
|1.150|0.1°|−26.6°|`forearms`|

Use `forearms` when its angle is at most 40°, and `palms` otherwise. The 40° limit is chosen because more reads as someone looking for a dropped coin. The two choices together cover the whole range from 0.85 to 1.15. The arm lengths are chosen for this example and the fit must read the real ones.

**Back to a rail.** The rear of the pelvis or the lower back touches the front edge, the trunk leans back 4° and both palms rest on the top beside the hips. A counter that is staffed, or that has goods within 0.30 of its edge, refuses this pose. The game has no staffed flag. Treat a counter as staffed when a `crowd.selected` row with `action` `counter` is within 1.5 of it, which is chosen. The drawn top and the goods must come from the mesh, because one collision box may cover both. If the palms cannot reach, the arms hang.

Every contact must end within 0.005 of the drawn surface, and no part of the skin may be more than 0.005 inside it. This is the tolerance of `fitContact`, used here for every contact. If the fit fails, blend back to ordinary standing during 220 and mark that place refused until its revision changes or the player moves 0.50.

Always fit to the drawn mesh and not to the collision shape. A bus sign post is drawn with a radius of 0.034 but collides at 0.054, and a 0.02 gap at the shoulder is visible. A drawn post under 0.04 is thinner than the pole limit, so refuse it even though its collider passes. The street lamp passes, with a shaft that tapers from 0.136 to 0.072. Its concrete base has a radius of up to 0.244 and stands 0.329 high, so test the shoes against the base. The lamp collides at 0.174, so the body centre can come within 0.464 of its axis. The lean stands at 0.492 to 0.556, which is reachable.

### Lean variety

Draw a variation at `begin` from these integer weights. All are chosen. Remove a row before drawing when its condition fails.

|Family|Variation|Weight|Condition|
|---|---|---:|---|
|`back`|`arms-folded`|4|Both hands free|
|`back`|`hands-low`|3|None|
|`back`|`one-foot-up`|3|Surface solid to the ground, not glass, ground not slippery|
|`shoulder`|`arms-folded`|3|Both hands free|
|`shoulder`|`ankles-crossed`|3|Ground not slippery|
|`shoulder`|`arms-loose`|2|None|
|`pole`|`arms-loose`|3|None|
|`pole`|`ankles-crossed`|2|Ground not slippery|
|`rail-front`|`both-arms`|4|Both hands free|
|`rail-front`|`one-arm`|2|One hand free|
|`rail-back`|`palms-on-top`|1|Both hands free|
|`rail-back`|`arms-hang`|1|None|

If nothing remains, there is no lean. This happens with a two-handed load at the front of a rail. The draw uses the rule from [sit-anywhere](sit-anywhere.md): take r in [0, 1) and select the first row whose running total exceeds rW. For `back` with free hands W = 10, so r = 0 gives `arms-folded`, r = 0.5 gives 5 and so `hands-low`, and r just below 1 gives `one-foot-up`.

Hold a variation for 18,000 + 22,000r and then draw again without the current one, changing over 900. These are the seated values, so a rest looks alike in both items.

### Idle fidgets

The standing study gives four separate rates. Added together they are 1/199 + 1/316 + 1/49 + 1/59 = 0.0455 per second, or one movement every 22 s. Some of those movements may have happened in both directions at once, so the true rate may be a little lower. The gap from the end of one fidget to the start of the next is therefore 14,000 + 16,000r, which averages 22,000.

The first fidget comes sooner, at T = 6,000 + 4,000r. This is chosen because a player rarely stands for long, and would otherwise never see one. If a lean is still entering, wait until it settles.

|Fidget|Length|Always|Stop|Queue|Cold|Crowd|Needs|
|---|---:|---:|---:|---:|---:|---:|---|
|`shift-weight`|2,760|5|0|6|0|0|Nothing|
|`look-around`|2,400|3|2|1|0|0|Nothing|
|`roll-shoulders`|1,800|2|0|1|1|0|Shoulders not in contact|
|`scratch-nose`|1,600|1|0|0|0|0|One free hand|
|`dust-front`|1,500|1|0|0|0|0|One free hand, dry clothes|
|`look-at-person`|2,600|0|0|0|0|8|A visible person or event|
|`check-phone`|6,000|0|8|2|0|0|Phone carried, one free hand|
|`glance-wrist`|1,400|0|4|2|0|0|One free hand, no `check-phone` available|
|`rub-hands`|2,400|0|0|0|10|0|Both hands free|

The length of `shift-weight` is from the energy study. Every other length and every weight is chosen. A row's weight is its `Always` value plus the values of all active situations. Exclude the previous fidget. If the first draw of a stand has any active situation, use only the rows with a weight in an active situation, so the place shows in the first movement.

With no situation the total is 5 + 3 + 2 + 1 + 1 = 12. A draw of 0.5 gives 6, the running totals are 5 and 8, and the result is `look-around`. In the cold alone the later total is 12 + 1 + 10 = 23.

The movements are these:

* `shift-weight` moves the pelvis 0.05 toward the new resting leg, drops the other hip by 3° and frees that knee. Neither shoe slides. While leaning on the back, it changes the raised or crossed foot. The body starts every stand on a leg chosen by the seed.
* `look-around` turns the head to two points within 0.65 rad to each side. This is the present limit of residents' heads.
* `look-at-person` turns the head up to 0.65 rad and the chest up to 0.20 rad toward one chosen person, holds, and returns. The chest value is chosen.
* `check-phone` takes 580 to draw, looks for 4,840 and takes 580 to stow. The 580 is the finish time in [phone-in-hand](phone-in-hand.md). The sum is 6,000.
* `rub-hands` brings the palms together 0.30 in front of the lower chest and slides them 0.04 each way at 3 cycles per second, so 2.4 s gives about seven cycles. The rate and distance are chosen.
* `glance-wrist` raises the free forearm and lowers the eyes. It works with or without a watch.

Play a lean as a layer of kind `personal` and a fidget as kind `gesture`, which has the higher priority. Two layers of one kind with an overlapping joint mask are refused as `occupied`. A fidget eases in over its first 200 and out over its last 200, both chosen. If a needed hand is in contact with a rail, that hand lifts first and returns after. A fidget never makes a sound of its own and never changes a need, a mood or an item count.

### Situations

* **Stop.** The body is within 3.0 of a bus sign post, inside a shelter or within 1.0 of its outline, or on an ION platform. The distances are chosen from the default shelter, whose half length is 1.905. In `streetPlan.posts` use the kinds `bus`, with 62 rows, and `shelter`, with 23. The kind `stop` is a road STOP sign and must not count. [streets.ts](../../src/streets.ts) moves or skips some rows when it draws them, so read the positions after those filters. Shelter size comes from `shelterSize(label)`. Shelters drawn elsewhere, as in `park-plan.ts`, `west-lawn-plan.ts` and `terminal.ts`, need their own records. A shelter counts by its own outline, since the centre of the shelter used in the checks is 4.87 from its nearest sign.
* **Queue.** The body holds a place in a registered line. Until [queues-and-waiting](../wishlist/people-animals.json) exists, use a stand within 1.5 of a `crowd.selected` row whose `action` is `counter`. That distance is chosen as the first two places of a line. Counter depth uses some of it, so measure it at real counters when it is built.
* **Cold.** The body is outdoors and `apparent` from `at` of [temperature-and-comfort](temperature-and-comfort.md) is below 5 °C, where its coat band begins. End it at 6 °C or above, so a value near the limit does not flicker. At exactly 5 °C it does not begin. Indoors that service still returns the outdoor temperature and only removes the wind, so a heated room would read as cold. Therefore require the `exposure` of environment-state `at` to be `open` or `covered`. `inside` and `unknown` are never cold. Read both once each second, because `at` also tests roofs.
* **Crowd.** At least 5 residents in `crowd.selected` are within 8.0 with a clear line to the head, or `crowd.encounters.active` holds an entry with mode `fight`, `run` or `down` within 15.0. The numbers are chosen. For the line use `life.visible`, or a ray against the drawn scene. Eyes are at 1.58 standing and 1.15 seated, as perception uses. `crowd.selected` is rebuilt as copies, so keep the ID and never the object. Look at an encounter first. Otherwise draw one of the five nearest people.

At a stop the phone follows the study. On arrival draw once. Below 0.62 the first fidget is `check-phone`, or `glance-wrist` when no phone is available, and otherwise draw from the other rows. In the first case, a second draw r sets the start time:

* For r below 0.55 it is 10,000 × r / 0.55.
* For r from 0.55 to below 0.80 it is 10,000 + 10,000 × (r − 0.55) / 0.25.
* From 0.80 it is 20,000 + 20,000 × (r − 0.80) / 0.20. The end at 40,000 is chosen because the study gives no upper limit.

The boundary values join at 10,000 and 20,000. Never start before T = 3,500, which is chosen to let a normal lean settle first.

### Timeline

All times count from T = 0. A lean always follows one order.

|Event|Time|What happens|
|---|---|---|
|`candidate`|2,000|The place is checked and the variation is drawn|
|`begin`|2,000|The step and the turn start together|
|`contact`|2,000 + A + 350|The first contact reaches the surface. Report the material once|
|`settled`|2,000 + A + 700|The arms and feet finish. Fidgets may start|
|`released`|The step of the cause|Contact ends and one event names the cause|

The 350 and 700 are chosen for a calm but not slow movement. Recheck the feature's revision at `begin` and again on the step before `contact`. If the second check fails, there is no `contact`, and `released` follows with the cause `gone`.

Everything that ends a lean or fidget runs in the same step as its cause. The visible body then follows:

|Cause|Movement or action|Visible return|
|---|---|---|
|Movement input|Starts on the same step at normal acceleration|Pose offset fades over 220 during the first stride|
|Jump, punch, and later kick and aim|Starts on the same step. The player has no kick or aim today|100, the standard layer fade|
|Hit, fall, ragdoll|Physical pose owns the body|0|
|Door, talk, pickup or other E action|Starts on the same step|220, except that talk keeps a settled lean|
|Surface broken, moved or wet|None|220 to ordinary standing|
|`go()`, floor change, load|None|0, with no event after the reset|
|Phone opened by the player|The phone opens normally|The lean stays and the hands become the phone's|

The 220 is chosen as about half a walking stride. `stopLayer` always fades in 100, so the 220 return is a second layer that starts from the last pose, as `retract` does for doors. The pelvis shift fades over the same time. The root of the body is already where the capsule is, so no return ever moves the player. A punch turns `p.heading` to the camera at once, and the fade must follow that new heading. If the phone key is pressed during `check-phone`, the phone already in the hand becomes the player's phone without a second draw. If movement ends `check-phone`, call `requestStow` and let the arm finish while walking.

A new lean needs a new T of 2,000. If the player taps W once each second, no lean ever starts.

### Reduced motion

The game has no setting of its own for this. Read `matchMedia('(prefers-reduced-motion: reduce)')`, as [atmosphere.ts](../../src/atmosphere.ts) does for lightning. When it matches, keep `shift-weight`, `look-around` and the situation rows, and leave out the other three. Double the fidget gaps to 28,000 + 32,000r. The lean itself is unchanged, because the camera does not move.

### Repeatable results

Seed the draws with `stableSeed('lean-and-idle', player ID)` combined with the world seed and the number of stands since loading. Use the shared generator s = (1664525 × s + 1013904223) mod 2^32. The same reset gives the same sequence.

## States and edge cases

The states are `off`, `still`, `approaching`, `leaning`, `settled` and `returning`. A fidget is a separate value that may be present in `still` or `settled`. There is at most one lean and one fidget for each body.

* **Stopping during the approach.** Movement at any moment returns control on that step. The body stays where the step had brought it and is not put back.
* **Stopping again beside the same wall.** T starts again, and the count of stands gives a new draw.
* **Late result.** A phone draw, a feature load or a clip that finishes after the stand ended is ignored by comparing the stand number. The phone is then stowed by its own service.
* **Pushed by a resident.** If the body centre moves more than 0.05 from its stance, release and restart T. Today nobody pushes a standing player. `separateContacts` in [crowd.ts](../../src/crowd.ts) holds the player 0.69 from a standing resident only while the player moves nearer, and it skips people who are walking a route. A walker may therefore pass closer than that without ending the lean.
* **A resident in the way.** A standing resident holds the player at 0.69, so the step stops short and the attempt ends. Neither person is pushed.
* **Glass.** Intact glass that its owner says can bear a person gives a back or shoulder lean. If it breaks, release in the same step. Whether the player falls through belongs to the ragdoll item.
* **Doors.** A closed or moving leaf never gives a lean. A door that starts to open within 0.50 releases the lean.
* **Corners.** Both contact points must be on the same face. At an outside corner the shoulder must have 0.03 of wall beyond it. At an inside corner the nearer face wins by score.
* **Stairs and slopes.** The 0.06 shoe rule refuses ordinary treads when the two shoes would stand on different ones. A level landing is allowed.
* **Low light, sound and season.** Nothing changes at night. In winter the coat adds depth, so the fit reads the dressed body. A bench or wall under snow is refused until it is cleared.
* **Rain.** A wet wall is refused, and the dry inside of a shelter is allowed. Hoods, umbrellas and hunching belong to weather-body-responses.
* **Cold with a full hand.** `rub-hands` is removed when either hand holds something. The next row is drawn and no item is put away.
* **No phone.** If the player does not carry one, or the service is missing, use `glance-wrist`. Never show an empty hand pretending to hold a phone.
* **Phone in use nearby.** `check-phone` never opens an app, marks a message as read or lights another screen than the lock screen.
* **Two contacts.** The hand contacts of a rail and the hand of a fidget never own the same arm. The fidget waits until the arm is released.
* **Wanted, chased or being spoken to.** An active encounter that includes the player keeps T at 0.
* **Pausing, menus and hidden tabs.** All times stop. After a long frame, process events in order and draw only the last pose. Frame time is already limited to 0.084 s.
* **Floor change, teleport, reload.** The state becomes `off`. `Life.reset()` runs only from `go()`. Sitting, standing up and lifts call `p.teleport`, so also compare the `generation` of the controller's `readMotion()` on every update. Nothing is saved. A loaded game starts standing and may lean again after 2,000.
* **Failed module.** In the feature host an error thrown from `setup` stops every feature and shows the startup failure screen. An error thrown from `update` releases this item and everything that requires it. So catch a failed `idle.json` inside the item, log it once and offer no authored fidgets, and return the player to the present breathing idle before an update error leaves the item.

## Interfaces

### Service

Code lives in `src/things/lean-and-idle/`. It registers `ctx.get('lean-and-idle')`. None of these calls exists yet. The feature host has no optional dependencies: a missing name in `requires` stops startup, and `ctx.get` throws for a name that is not listed. List only `character-animation`, `player-controller`, `player-activity-state`, `interaction-arbitration`, `environment-state`, `surface-weather-layer` and `temperature-and-comfort`, which all exist as features today. Add `traversal-markup` in milestone 6. A later phone or queue item requires this one and registers itself.

* `read(actor)` returns an unchanging `{state, family, variation, featureId, revision, side, contacts, fidget, stand, contactAt, settledAt}`.
* `fit(body, feature, family)` returns `{ok, root, heading, pelvis, soles, contacts}` or `{refused}`. It changes nothing, so residents can use it before they walk.
* `apply(body, fit, variation, weight)` poses any body from that result.
* `release(actor, cause)` ends a lean. It accepts repeated calls.
* `suppress(owner, actor)` returns a function that lifts it. While any owner holds one, T stays at 0.
* `registerPhone({available, draw, look, stow})` lets phone-in-hand supply its calls when it is built. It returns a removal function.
* `registerContext({id, active(actor), weights})` adds a situation. A weight for an unknown fidget throws an error that names it. It returns a removal function.
* `registerFidget({id, duration, mask, needs, weights, sample})` adds a fidget. It returns a removal function. An unknown mask or need throws an error that names it.
* `subscribe(listener)` delivers the events above after the state changed. A listener that throws is logged and skipped. Listeners run inside the player's update, so they must only copy the event and do any work later.

`body` in [player-activity-state](player-activity-state.md) stays `idle`, and this item never calls `begin`. That is what keeps E, the phone, punching and walking available. Anyone who needs the lean reads this service.

### What is needed, with fallbacks

|Need|Owner|Until it exists|
|---|---|---|
|Leaning places|[traversal-markup](traversal-markup.md) `near`, `get`, `check`. Specified and not built|Read a short list of records in this item's folder with the same shape. Milestones 1 to 3 use only these. Elsewhere there is no lean, and fidgets still work|
|Rig, layers, fade, seeds, legs|[character-animation](character-animation.md) `playLayer`, `stopLayer`, `stableSeed`, `Feet.refit`, and `fitContact` for palms|Exists. Fitting the back, shoulder, elbow and pelvis is new|
|Small step and turn|player-controller `bindIdle`|New here. The mechanism behind it, `groundMove`, exists|
|Permission and body state|player-activity-state `read`|Exists|
|Phone in the hand|[phone-in-hand](phone-in-hand.md) `requestDraw`, `requestLook`, `requestStow`. Specified and not built|`glance-wrist`|
|Apparent temperature|temperature-and-comfort `at`|Exists|
|Indoors or outdoors|[environment-state](environment-state.md) `at`, field `exposure`|Exists|
|Wet, ice and snow on a face|surface-weather-layer `sample` and `subscribe`|Exists|
|Lines|queues-and-waiting, not specified|The 1.5 rule at a counter worker|
|Items in the hands|[held-item-use](held-item-use.md). Specified and not built|Read `hands` from player-activity-state, `life.product` and `life.reading`|
|Contact sound|[material-impact-sounds](material-impact-sounds.md). Specified and not built|No sound. The `contact` event carries the material|

### Existing code this changes

* `controller.ts` and `step.ts` in `src/things/player-controller/`: add `bindIdle` as described under The small step. `Life.step` only records input for the controller, so it cannot move the body. `requestMove` moves it at once without a step, so do not use it.
* [life.ts](../../src/life.ts): `reset()` calls `release` with the cause `reset`.
* [main.ts](../../src/main.ts): in ordinary play the controller is pending, and `life.pose` runs after `host.update`. A pose written in this item's `update` would be overwritten. Decide state in `update`, then add one call that applies the fit after that `life.pose` and before `finishResidents` and `finishPose`. Call it in the earlier path too, which runs `life.pose` before `host.update` when no controller is pending or a door reach is active. The isolated test path has its own `life.pose` and `finishPose` and needs the same call. `host.update` does not run on a `snap` frame. Skip the fit while `avatar.body.controlled`. Add a `leanQA` getter to the `walk` object.
* [base.ts](../../src/things/character-animation/base.ts): the hip sway of 0.005 and the head sway of 0.12 rad multiply by one minus the lean weight. Breathing stays.
* `feet.ts` in the same folder: add a call that releases a shoe lock and plants it at a given sole position. `refit` alone keeps the old locks.
* [streets.ts](../../src/streets.ts) and [crowd.ts](../../src/crowd.ts): read only. Stops come from `streetPlan.posts` and people from `crowd.selected`.

Readers of `p.heading` see the new facing after a lean. The body faces away from a wall when the heading is atan2(nx, nz) + π, because this code's forward direction is (−sin h, −cos h).

Rerun `rig`, `transfer` and `coverage` in `src/things/character-animation/`, `controller`, `ownership`, `routes` and `sole` in `src/things/player-controller/`, `tests/player-activity-state.test.mjs`, `tests/activities.test.mjs`, `tests/feature-modules.test.mjs`, and `tools/things/capture-harness/schema.test.mjs`. Any capture that waits more than 2,000 beside a wall now shows a lean. In a page with `window.__take` this item therefore holds `suppress('capture', player)` from setup, and lifts it only when a case names it under `fixtures`. Search `tests/`, `src/things/` and `tools/things/` for cases that stand still for longer. No saved value changes.

### Hooks for other items

|Item|What it gets|
|---|---|
|`weather-body-responses`|`registerFidget` and `registerContext` for shivering, shading the eyes and pockets. It may replace `rub-hands` while gloves or pockets are used|
|`sitting-leaning-lying-poses`, `smart-object-actions`|`fit`, `apply` and the variation table for residents|
|`queues-and-waiting`|`registerContext` for a place in a line|
|`railings-and-handrails`, `bus-shelters-and-stop-amenities`|Automatic use of any part published as a lean|
|`idle-cinematic-camera`|`read` and the events, so it can frame a settled lean|
|`head-look-at`|Its gaze replaces `look-around` and `look-at-person` when it exists|

## Coverage

Leaning works at every published back, rail and pole lean in Waterloo and Kitchener, indoors and outdoors. That includes building walls, room walls, columns, shelters, railings, bars, service counters, lamp posts and trunks of suitable size. No place is chosen by chance. Fidgets work wherever the player can stand.

The last milestone samples the whole map by family and by owner and lists every owner as `complete`, `partial` or `missing`. An owner that publishes no leans is missing and is never counted as complete. Residents get the fitting code but not the automatic rule, because their leaning belongs to the items in the table above.

## Art direction

The student should look like someone waiting for a friend. The weight must be visible: a dropped hip, a loose knee, a shoulder that takes load. Movements are small, uneven and asymmetrical. Avoid the hero stance, constant sway and any gesture that begs for attention. The shoulders never hunch in warm weather.

The approved reference asset is the shipped student rig with seed 37 in the common court pose of character-animation. Match its shoe contact and joint limits. Use the residents who stand at the Student Life Centre as the measure of energy, so the player blends in.

Author the nine fidgets and twelve variations as joint keys in a Blender source in `tools/things/lean-and-idle/`, on the shared 17 joints. Export them by script to `public/assets/things/lean-and-idle/idle.json` and give them to `playLayer` as `sample` functions. There is no body clip loader, and this needs none. The computer that builds this must have Blender. Until the first export is approved, milestones 1 to 3 use poses written in code.

|Budget|Each body|Worst visible case, 44 bodies|
|---|---:|---:|
|Added triangles|0|0|
|Added draw calls|0|0|
|Added textures|0 MB|0 MB|
|Pose data|64 KB shared|64 KB|

The 44 are the desktop limit of 43 residents and the player. On mobile it is 27. The pose data size is chosen: 21 clips × 17 joints × 4 values × 10 keys × 4 bytes is 57,120 bytes as numbers. Text needs more, so round each value and measure the compressed file against the limit.

The player's own update may take 0.03 ms at the 95th percentile on Ralph, and each further body that uses `apply` 0.01 ms. That is 0.03 + 43 × 0.01 = 0.46 ms for 44 bodies. These limits are chosen and not measured. The search for a place runs once per second at most and has traversal-markup's own limit of 0.10 ms. Nothing is drawn at reduced detail, so there is no distance comparison.

## Milestones

```json
[
  {"title":"Automatic wall lean with instant release","goal":"Build the service, the still clock, the test controls and the fitted back and shoulder leans on supplied wall records, with movement and every action taking over on the same step."},
  {"title":"Railings and counters","goal":"Add forearm, palm and back-to-rail leans with the solved trunk angle at every allowed height, and refuse unsuitable tops."},
  {"title":"Poles, lamp posts and the bus shelter","goal":"Add pole leans fitted to the drawn shaft and glass panel leans at a real shelter, with refusals for thin posts, wet surfaces and doors."},
  {"title":"Idle fidgets and lean variety","goal":"Add the authored idle movements, the seeded schedule and the changes between lean variations, with no slide, repeat or hand conflict."},
  {"title":"Bus stop, line, cold and crowd situations","goal":"Make the first idle movement fit the place by reading stops, lines, apparent temperature and nearby people, with fallbacks for services that are not built."},
  {"title":"Whole-map leaning within budget","goal":"Replace the supplied records with traversal markup everywhere, audit every owner across both cities and meet the time limits with a full crowd."}
]
```

## Acceptance checks

I have not run any of these. The expected values come from the rules above and from project data. I tested the start positions of the real places against the map, room and collision data in Node, not by sight. Every camera must be confirmed when its check is first built.

**Setup.** Run on Ralph, the Apple silicon Mac mini, in headless Chrome with Metal at 1440 by 900, scale 1, a new profile and muted. Use steps of 1000/60 ms and allow one step, 16.7, on every stated time. Use capture-harness cases, whose fields are fixed by `tools/things/capture-harness/schema.mjs`. Set `when` to 2026-10-06T13:00:00-04:00, `sky` to Clear and `seed` to 37 unless a check changes them. Replacing `Date.now` alone does not set the game's date. Set `wait` to game, fonts, terrain, pose and `lean-and-idle/case`. The last gate exists only after this item calls `registerCapture('lean-and-idle', {prepare, ready, observe, dispose})`, which milestone 1 delivers. A missing wait fails after 90 s. Name the test case under `fixtures`, which lifts the capture suppression. The harness counts in ticks of 1/60 s and `ticks` must be even. It rejects a start that moves more than 0.1, so begin counting T after it has settled. The harness replaces the page clocks, so check 15 uses the ordinary `?qa` page. Freeze residents by replacing `walk.crowd.tick` with an empty function, and restore it after. For each numbered case save the normal player view, the wide view and the named edge case.

Milestone 1 delivers `node tools/things/lean-and-idle/check.mjs N OUT` and `walk.leanQA`, on localhost with `?qa` only. Its calls are:

* `reset(case)` loads a case. `place({x, y, z, heading})` puts the body on clear support and fails if the capsule is blocked.
* `surface(record)` adds a test solid, mesh and lean record. `revise(id)` and `remove(id)` change it. `wet(id, on)` pins that named surface through `walk.environmentQA.replacePins(owner, {local: [{surface, values: {wetness: 1}}]})`.
* `person({x, z, action})` adds a standing test body, or a counter worker when `action` is `counter`, to a list that this item reads together with `crowd.selected`. Do not push people into `crowd.selected`, because the crowd rebuilds it and they vanish. The harness cannot add residents today. From milestone 5 `encounter({x, y, z, mode})` adds an entry to `crowd.encounters.active`.
* `draw(list)` supplies the next draws. From milestone 4 `fidget(id)` forces one. From milestone 5 `context(list)` pins the active situations.
* `advanceTo(ms)`, `snapshot()`, `events()`, `measure()` and `dispose()` control the run. `dispose` removes every test object and pin. Test objects are not saved, so a reload also removes them and a check that reloads must add them again.

**Cases.** Positions are (x, z) or (x, y, z), and headings are `walk.go` yaws.

* **W, Arts Lecture Hall wall.** The wall runs from (25.51, 99.24) to (9.17, 107.33) and its middle is (17.340, 103.285). Start at (17.096, 102.792), ground 5.331, heading 0.460, which faces away from the wall. The distance is √(0.244² + 0.493²) = 0.550. If `academicGround` draws this wall as one strip of 18.24, it has round(18.24 / 4.2) = 4 bays and the middle is a plain pier 0.4 × 4.56 = 1.82 wide. The sills beside it overhang by 0.066 each, which leaves 1.69. Confirm the pier by sight. Player view pitch 0.18. Wide from (12.0, 8.3, 97.0) toward (17.2, 6.3, 103.0).
* **F, open lawn in Waterloo Park.** Start at (588.2, 172.3), ground −2.1355, heading 0, facing north. Put test solids with their near face at z = 172.3 − 0.55 = 171.75. Side view from (590.4, −0.8, 171.9) toward (588.2, −1.2, 171.9). Wide from (592.5, 1.6, 177.5) toward the start.
* **C, Student Life Centre serving cabinet.** Level 1, floor 3.165. It is the second cabinet drawn by `ledges` in [life-dining.ts](../../src/life-dining.ts). Its stone top is 1.747 by 0.713 and ends 0.891 above the floor. Three appliances stand on it up to 1.0375, and begin 0.188 behind the front edge. The collision box is one block 0.748 deep and 1.036 high, so its height belongs to the appliances and not to the counter. The front of the box runs from (−259.752, −219.329) to (−259.047, −220.934). Start at (−259.903, −220.353), heading −1.985, which faces the drawers. The start is 0.550 from the box and 0.568 from the drawn edge. The capsule reaches 0.374 + 0.01 + 0.29 − 0.3565 = 0.3175 from the drawn edge and no nearer. Nobody works behind this cabinet. The nearest counter worker is 5.3 away. Wide from (−262.5, 5.4, −218.0) toward the edge.
* **S, bus shelter.** Centre (141.250, 150.170), with its right end panel 1.905 from the centre along (0.38084, −0.92464). Start outside it at 2.325, which is (142.135, 148.020), ground 1.437, heading −0.391, facing away. The distance is 0.42. A steel rail centred 1.022 above the ground stands 0.032 proud of the glass. Wide from (146.0, 4.6, 145.5) toward (141.5, 2.4, 149.5).
* **L, street lamp.** The lamp is at (227.22, 161.08). Start at (227.22, 161.63), ground −1.410, heading −π/2, facing east with the lamp at the left shoulder. Wide from (231.5, 1.8, 166.0) toward the lamp.

1. Milestone 1 uses W with a back draw of 0. Send no input. Require `begin` at 2,000. The step is 0.550 − 0.420 = 0.130 and takes 217, and the turn is under 1°, so A = 217. Require `contact` at 2,567 and `settled` at 2,917, `arms-folded`, a body centre 0.42 from the wall, hips 0.055 lower within 0.005 and shoulders in contact within 0.005. Both soles are on the ground and no skin is more than 0.005 inside the wall. The camera yaw and pitch do not change and no prompt appears.

2. Milestone 1 uses F with a wall 2.40 wide and 2.20 high. In fresh runs set the angle β to 0, 60, 61 and 180°. Require `back`, `back`, `shoulder` and `shoulder`. At 180° the turn is 100°, which takes 417, and the step takes 217, so A = 417. Require `contact` at 2,767, `settled` at 3,117, the right shoulder and a roll of 8.9° within 0.5°. Repeat at distances 0.31, 0.80 and 0.81. Require no step, a step of 0.38 in 634, and no lean. Use 0.31 and not 0.29, because a solid with sides of 0.01 stops the body at 0.30.

3. Milestone 1 uses W for release. In fresh runs press W at 2,100, at 2,567 and at 5,000. Require the same speed after 300 ms as in a paired run with the item suppressed, within 0.01 m/s, one `released`, and no pose offset after 220. Repeat at 5,000 with Space, a punch and E on nothing. Require the jump and the punch to start on the same step as in the paired run. E on nothing must leave the lean unchanged. Tap W for 50 every 1,000 during 10,000 and require no `begin`.

4. Milestone 1 uses F for the edge cases. Call `revise` on the wall at 2,200 and require no `contact` and one `released` with `gone`. Remove the wall at 5,000 and require ordinary standing by 5,220. Use a wall 1.34 high and then one 0.59 wide, and require no lean from either. Add a ledge 0.05 proud at hip height and require refusal, then 0.04 and require a lean. Put a person 0.59 along the wall and then 0.61, and require refusal and then a lean. Call `walk.go` during the approach and require state `off`, no later event and no save entry.

5. Milestone 2 uses F with a rail 1.80 long and 0.05 deep. Set its top to 0.849, 0.850, 0.900, 0.941, 0.942, 1.036, 1.150 and 1.151. Require no lean, `palms`, `palms`, `palms`, `forearms`, `forearms`, `forearms` and no lean. With the example arm lengths supplied, require trunk angles of 20.5°, 9.9°, 1.6°, 39.7°, 16.2° and 0.1° within 0.5° for the six that lean. Then use the real arm lengths, report the new angles and require every contact within 0.005.

6. Milestone 2 uses C with a draw of 0. The step is 0.5677 − 0.3175 = 0.250 and takes 417. Require `contact` at 2,767 and `settled` at 3,117, `rail-front` with `palms`, both palms on the drawn top at 3.165 + 0.891 = 4.056 and no hand inside an appliance. With the example arm lengths the trunk angle at this distance is 13.0°, within 0.5°. Turn the start by π and require no lean, because the appliances are within 0.30 of the edge. Give a two-handed test load, face the counter and require no lean. Then use F with a rail 1.036 high whose owner is marked as a counter, face away from it and require `rail-back`. Put a test counter worker 1.49 from it and require no lean.

7. Milestone 3 uses L. Let ρ be the drawn shaft radius at 1.41 above the ground, read from the mesh. It is between 0.072 and 0.136, so the distance is 0.55 − ρ, or 0.414 to 0.478. Require A = max(0, 1000 × (0.13 − ρ) / 0.60) rounded up, the left shoulder in contact, a roll of at most 9.5° and no shoe inside the concrete base. In F use test poles of drawn radius 0.034 with a collider of 0.054, then 0.040 and 0.251. Require no lean, a lean on the drawn face and no lean.

8. Milestone 3 uses S with a record that says the glass bears a person. Require A = 0, `contact` at 2,350, `settled` at 2,700 and `back`, with the shoulders on the drawn panel, the pelvis 0.032 further out for the rail, a hip drop of 0.043 within 0.005 and never `one-foot-up`. Set the panel wet at 5,000 and require release and standing by 5,220. Dry it, let the lean return, break the panel and require release in the same step. In F put a door leaf 0.49 from the contact and then 0.51, and require refusal and then a lean.

9. Milestone 4 uses F with no solids and no situations. Supply the first time draw 0 and the choice draw 0.5. Require `look-around` from 6,000 to 8,400. Supply a gap draw of 0 and require the next start at 8,400 + 14,000 = 22,400. Force each of the nine fidgets from the front and the side. Require no sole to move more than 0.005 except a lifted foot, palms within 0.005 of each other in `rub-hands`, and no hand inside the body. Move at the middle of each and require normal speed as in check 3.

10. Milestone 4 uses F for the distribution. Run the scheduler without drawing for 10,000 fidgets. Require no immediate repeat and a mean gap of 22,000 within 300. The gap has a deviation of 16,000 / √12 = 4,619, so its mean over 10,000 has a deviation of 46 and the allowance is more than six times that. Then use W. Supply a hold draw of 0 and require a new variation at 18,000 after `settled`, lasting 900. Repeat the case after `reset` and require the same list of events. Turn on reduced motion and require that `roll-shoulders`, `scratch-nose` and `dust-front` never occur.

11. Milestone 5 uses S for the stop. Require the Stop situation from the shelter outline. Supply draws of 0.61 and 0.55. Phone-in-hand is not built today, so require `glance-wrist` from 10,000 to 11,400, no phone shape and a settled lean throughout. Supply time draws of 0, 0.80 and 0.999 and require starts at 3,500, 20,000 and 39,900. Supply 0.62 and require another first fidget. Then register a test phone through `registerPhone` that records its calls and shows a plain test box. Require `check-phone` from 10,000 to 16,000 and one draw, one look and one stow. Press the phone key during the look and require one draw only. Repeat with the real phone in the hand when phone-in-hand is built.

12. Milestone 5 uses F for the cold. Call `walk.environmentQA.replacePins('lean-and-idle', {celsius: 5.0})` and then 4.9. Confirm that `apparent` reads the same, because wind chill applies only at 0 °C and below. Require no Cold situation and then one. With 4.9 still pinned, stand at C and require no Cold situation. Require `rub-hands` as the first fidget for a draw of 0.5, because the only situation rows are `roll-shoulders` with 3 and `rub-hands` with 10. A draw of 0.5 gives 6.5, which is above 3. Raise the reading to 5.9 °C and 6.0 °C and require Cold to stay and then end. Give a coffee and require no `rub-hands` in 1,000 draws. Call `clearPins('lean-and-idle')` and require the live weather.

13. Milestone 5 uses F for people and lines, with real residents frozen and more than 15.0 away. Add four test people within 8.0, and then a fifth. Require no Crowd situation and then one, a head turn of at most 0.65 rad toward one of them, and the head back within 2,600. Put a wall between and require no situation. Start a test encounter of mode `fight` at 14.9 and then at 15.1 and require a look at it only from the first. Require none for mode `return`. Remove them, add a test counter worker 1.49 away and then 1.51, and require the Queue situation only from the first. Restore it. Require `shift-weight` for a choice draw of 0 and a loaded leg that changes over 2,760.

14. Milestone 6 removes the supplied records and uses W, S, L and C again with traversal-markup. Require the same family and contact as in checks 1, 6, 7 and 8. Then audit both cities. Sort all ready leans by ID within each of the three kinds, and draw 40 of each with the shared generator from seed 37. For all 120, place the body 0.42 or 0.30 away and call `fit`. Require contact within 0.005 or a listed refusal reason, no skin inside a solid and no body over an unsupported edge. View ten of each kind from the player camera. List every owner as complete, partial or missing.

15. Milestone 6 uses the common court start (17.65, 66.70), height 5.6905, heading 2.45, with 43 residents, on the ordinary `?qa` page in real time. Warm up for 120 frames and measure 600, timing 100 repeated updates in each sample. Require the player's update at or below 0.03 ms at the 95th percentile, and at or below 0.46 ms with `apply` on all 44 bodies. Require 0 added triangles, draw calls and textures against a paired run with the service off, and pose data at or below 64 KB. Print the baseline. The wide view is from (23, 10, 62) toward (16, 6.5, 68). For the edge case, run ten minutes of standing and require no growth in layers or listeners.

After every milestone run the type check, the tests named under Interfaces and this item's own unit tests.

## Out of scope

* Residents' own leaning and choice of place belong to `sitting-leaning-lying-poses` and `smart-object-actions`. Their phone habits belong to `phone-use-behaviours`.
* Forming, joining and cutting a line belong to `queues-and-waiting`.
* Hoods, umbrellas, shivering, visible breath, squinting and hands in pockets belong to `weather-body-responses`. This item owns only the rubbing of hands.
* Sitting and perching belong to `sit-anywhere`. Lying down and crouching have their own items.
* Gestures that the player chooses belong to `emotes-and-gestures`. Taking cover against a wall in a fight is not included.
* Grinding along and vaulting over railings belong to the movement items.
* Standing and holding on inside moving buses and trains belongs to the transit items.
* The drifting camera belongs to `idle-cinematic-camera`, and following the camera with the eyes belongs to `head-look-at`.
* The models of shelters, posts, counters and railings, and the breaking of glass, belong to their owners.
