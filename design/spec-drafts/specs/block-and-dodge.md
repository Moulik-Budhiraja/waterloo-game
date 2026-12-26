# Blocking, dodging and countering in fights

## Summary

Every punch thrown at the player now starts with a wind-up that can be seen and heard before it lands. In a fight, holding the right mouse button raises both arms, and a raised guard takes four fifths of a punch off at the cost of stamina. A quick tap of the same button steps to the side, or ducks when no side is chosen. A tap that is timed to the punch leaves the attacker off balance for 700 ms, and a click in that time lands a harder counter punch that puts most people on the ground. A guard that runs out of stamina is knocked open, and tired arms make both sides hit softer, react later and miss more.

Residents use the same rules, for `resident-combat-behaviour` to build on.

## References

I wrote this draft on 24 December 2026 on a computer that cannot run the game or play video, and without web search. I opened only pages whose address was already known, timed no footage and ran no acceptance check. Frame counts below come from the named project documents. The present game was read in its source code.

### How other games do it

- [GTA Wiki, Fist](https://gta.wiki/w/Fist), edited 19 December 2026. In GTA IV "timing elements were introduced into physical combat to allow dodging and melee counters", for combinations "that can deal greater damage". Take the order dodge, attack, stronger blow. The page gives no timing.
- [GTA Wiki, Controls for GTA V](https://gta.wiki/w/Controls_for_GTA_V), edited 17 July 2026, gives Dodge its own button (Space on PC). Our wishlist puts guard and dodge on one button, and Space stays jump as the [direction](../direction.md) says.
- [Gamepressure, GTA V melee fights](https://www.gamepressure.com/gtav/melee-fights/z055e1), updated 29 May 2020: "you can either restrict yourself to performing the dodge itself, or counter the enemy right afterwards."
- [Shacknews, How to fist fight in Red Dead Redemption 2](https://shacknews.com/article/108127/how-to-fist-fight-in-red-dead-redemption-2), 25 October 2018: "block the strike, then throw several punches of your own".
- [Wikipedia, Sifu](https://en.wikipedia.org/wiki/Sifu_(video_game)), edited 21 November 2026. Blocking fills a gauge, and a full gauge breaks the guard, for both sides. Take that rule, on stamina.
- [Wikipedia, Punch-Out!! (1987)](https://en.wikipedia.org/wiki/Punch-Out!!_(NES)), edited 14 November 2026. A tired Mac cannot attack but can still dodge, duck and block. Take the three defences, but not the ban on attacking.

### Timing evidence recorded in this project

- [player-hit-reactions](player-hit-reactions.md) stepped a [Red Dead Redemption 2 wall fight](https://media.tenor.com/oLmB5OHKgBwAAAAM/john-marston-rdr2.gif) (3 February 2021, 10 fps). From "fist back" at frame 0 to "forearm across face" at frame 1 is 0.1 s.
- [damage-model](damage-model.md) stepped a [GTA V street punch](https://media.tenor.com/VsemAiOiyA4AAAAM/gta-punch.gif) (13 November 2020, 25/3 fps). From "attacker steps in" at frame 8 to "arms overlap defender" at frame 10 is 2 × 120 = 240 ms.
- A trial draft, [melee-punching, Astra run](../evals/runs/2026-12-19-astra/specs/melee-punching.md), stepped a [GTA V dock punch](https://media1.tenor.com/m/7xiX0QmtkF4AAAAC/gta-v-gta.gif) (120 ms a frame). The arm draws back at frame 10 and meets the shoulder at 13, 360 ms later.

No project document has counted a block, a dodge or a counter in either game, so those timings are chosen and unverified. Check 20 asks a person with video to compare them.

### People and access

- [Wikipedia, Mental chronometry](https://en.wikipedia.org/wiki/Mental_chronometry), edited 9 November 2026, citing Kosinski (2008), gives college-age people about 190 ms to detect a sight and 160 ms a sound. Choosing an answer takes longer.
- [Wikipedia, Boxing](https://en.wikipedia.org/wiki/Boxing), read 24 December 2026, describes the slip as "moving the head slightly offline of an incoming punch", and says a miss "disrupts his balance". Take both.
- [Xbox Accessibility Guideline 107](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107), updated 2 December 2026, suggests toggles in place of long holds, and a slower game speed for defensive controls. Our two settings follow from it, but lengthen only the warning.

### The present game

On 24 December 2026 I read [encounters.ts](../../src/encounters.ts), [connections.ts](../../src/connections.ts), [input.ts](../../src/input.ts), [main.ts](../../src/main.ts), [the resolver](../../src/things/interaction-arbitration/index.ts), [the damage doses](../../src/things/damage-model/body.ts), [the layers](../../src/things/character-animation/layers.ts) and [the movement requests](../../src/things/player-controller/controller.ts). I ran only the pure number functions named in check 17.

- A click punches. Its contact window is 133 to 320 ms after the click and the next click works at 480 ms. A fist does 20 damage points (DP).
- A resident who fights back sets `counter` to 550 + 300 × resolve ms after being hit. The hand can touch from 80 to 270 ms after `counter`. `reactionPose` moves that arm only from 20 ms before `counter`, about 100 ms before the earliest contact.
- If the player steps into reach while `counter` is passing, the resident can hit with no wind-up at all.
- `respond` also sets `until` to 8 + 7 × resolve seconds after a hit, which is 11.97 s for Alex. Then the resident walks home, whatever they have thrown since.
- `Connections.tick` writes the punch and flinch poses and tests contact at once. When the player controller moves the walker, `main.ts` calls `life.pose` again later in the frame, and that resets the arms. By the code, the shipped punch is tested but not drawn, which only a running game can confirm. Residents' poses are kept.
- The right mouse button does nothing, and the context menu is already blocked.

`melee-punching` is not built and has no spec. Where this spec quotes 133, 320 and 480 ms, use the contact opening, closing and ready times that it publishes.

## Player experience

A man on the Arts Quad squares up after I hit him. His right elbow slides back and I hear him draw a breath. I know which hand is coming. I hold the right mouse button and my forearms come up beside my face. His fist thuds into my sleeve, the stamina line drops, and I have lost almost nothing.

The next time I press D and tap. His fist passes my ear, and for a moment his ribs are open. I click, my rear hand comes across, and he goes down.

If I only cover up, I lose. The ninth punch throws my arms apart and I stand open. If I swing without stopping, my fists drop and my punches slow. He tires as well.

In a good version I can say why I was hit. In a bad version a punch comes without a warning or a fist passes through my face. No flash, icon or slow motion tells me when to press.

## Behaviour and numbers

Every value here without a source is chosen, for the reason beside it or because it should read clearly at the player's camera. None has been seen in motion. Times are milliseconds of active play. DP are the integer damage points of `damage-model`.

### When a fight is on

Outside a fight the right mouse button belongs to other items such as `aim-mode`. A fight is on when:

- a resident in the encounter mode `fight` is within 6 m on the same floor, 2.4 s away at 2.55 m/s;
- or a punch by the player is under way, or its result came in the last 4,000 ms;
- or a blow landed on the player, or was guarded or dodged, in the last 4,000 ms.

The player must also be on foot, on the ground, free to act, and have fists or a carried satchel as the current item. With a drink, a phone, a two-handed load or an aimed item, leave the button alone.

### The wind-up

One wind-up and punch is a stroke. Its clock is 0 when the wind-up begins. T is the wind-up length, 400 ms for a fresh attacker. `counter` is the moment T.

| Time | At T = 400 | What happens |
| --- | --- | --- |
| 0 | 0 | The wind-up starts. The striking elbow moves back, the breath sounds, and the stroke's hand and kind are fixed. |
| 0.6 T | 240 | The aim is set. The attacker's facing and target point stop following the player. |
| T | 400 | The arm starts forward. The stroke can no longer be called off by its owner. |
| T + 80 | 480 | The earliest contact. This and the times below are as shipped. |
| T + 170 | 570 | The arm is fully out. |
| T + 270 | 670 | The contact window closes. |
| T + 510 | 910 | The stroke ends. |

At 400 ms a person who detects the movement in 190 ms and taps for 100 ms still has 190 ms before the earliest contact.

Until the aim is set, the attacker turns to follow the player at up to 720° a second. After that, a player who walks out of the line is missed.

These rules keep the warning honest:

- `counter` is never earlier than 260 ms of recoil plus T after the attacker was last hit without a guard. That is 660 ms when fresh. Shipped fighters have at least 550 + 300 × 0.47 = 691 ms, so this changes only a hot-headed person, whom [personality-traits](personality-traits.md) sets to 550 ms.
- A wind-up starts only when the player is within 1.05 m, in front of the attacker and in clear view, which are the shipped limits. When the player comes into reach, `counter` becomes the later of its old value and now + T.
- If the player is more than 1.25 m away or out of sight before T, the attacker drops the arm at no cost and `counter` becomes now + 730 ms. After T the swing finishes into the air.
- After a stroke ends, the next `counter` is 730 ms later, as shipped, or T + 200 ms later if that is longer.
- Two attackers never start a wind-up less than 500 ms apart. That is longer than the 450 ms dodge. The later one waits with raised hands. Ties go to the lower resident ID. Three attackers repeat every 1,500 ms, one every 510 + 730 = 1,240 ms.
- An unguarded hit on an attacker during the wind-up cancels it, as shipped.
- Each wind-up, and each blow the player guards or dodges, moves the attacker's `until` to at least 8 + 7 × resolve seconds from then.

### Reading the hand

`counterRight` picks the hand today from the clock. Fix it once when the wind-up starts. The poses below are added to the ordinary fighting stance and blend on the smooth curve 3x² − 2x³.

- 0 to 0.6 T: the striking elbow goes back 0.22 m behind the ribs, the chest turns 28° toward the striking side, the chin drops 8° and the weight goes to the rear foot.
- 0.6 T to T: the pose holds and the front foot moves 0.10 m forward.
- T to T + 170: the arm goes forward on the shipped path from the loaded pose, in place of the shipped arm weight. It returns by T + 510.

For a hook the elbow also lifts to shoulder height by 0.6 T and the fist travels on an arc 0.31 m wide, like the player's hook. Residents throw only straights until `resident-combat-behaviour` adds other kinds.

### The right mouse button

Times here are from the button going down.

| Event | Result |
| --- | --- |
| Down at 0 | The arms start up at once. |
| 120 | The guard is up. |
| Released before 200, nothing blocked | It was a tap. A dodge starts at the release. |
| Still down at exactly 200 | It is a hold. The guard stays until the release. |
| A blow is blocked between 120 and 200 | It becomes a hold at that moment, so the release only lowers the arms. |
| Released after a hold | The guard stops at once and the arms are down after 120 ms. |

A press during the player's own punch waits until the punch's contact window has closed, 320 ms after the click in the shipped punch. The guard may then start before the punch is ready again. A tap in that time is remembered once and dodges at 320 ms. A press that began under another owner, before the fight, or while the cursor is free does nothing.

### The guard

While the guard is up:

- The body faces where the camera looks, turning at up to 720° a second. Movement is at the normal walking speed of 1.93 m/s in any direction. The legs turn up to 45° toward the travel and step backwards when it is more than 90° from the facing.
- Shift, or the touch Sprint button, with a movement key lowers the guard and runs. If the button is still held afterwards, the guard comes back in 120 ms. On touch, the rim of the stick does not run while Guard is held.
- Left click punches. The guard is down from the click until the punch is ready, and then returns if the button is still held.
- Jump, a seat, a vehicle, water, a menu or custody ends the guard.

The guard covers up to and including 70° to each side of the body's facing, measured to the attacker at contact. A blow from outside is an ordinary hit.

A blow that meets the guard goes through this rule before any damage is written:

- `cost = ceil(dose × 6 / 10)` stamina.
- `through` is the percentage that still reaches the body. It is 20 for a fresh guard, plus the tired addition below, or 50 plus that addition when one hand holds a load, but never more than 100. A kind of blow can set a higher value.
- `residual = floor(dose × through / 100)`, in whole percentages.

| Kind of blow | `through` | Side step | Duck |
| --- | --- | --- | --- |
| Straight punch, charged punch | 20 | avoids | avoids |
| Hook or wide swing | 20 | avoids only when stepping away from the striking arm | avoids |
| Running punch | 20 | avoids | does not avoid |
| Kick to the body | 50 | avoids | does not avoid |
| Swing of a blunt object | 50 | avoids only when stepping away from the striking arm | avoids |
| Shove | 100, and the push still acts | avoids | does not avoid |
| Grab, tackle, blade, bite | the guard has no effect | avoids | does not avoid |
| Bullet, vehicle, fall, fire, thrown object | not defended here | no | no |

An attacker's right hook comes from the player's left, so a step to the player's right is away from it.

A fist of 20 on a fresh guard leaves 4 and costs 12. The largest dose, 200 DP, costs 120, which always breaks the guard and lets 100 through. A residual of 0 is not sent to `damage-model`.

The guarded blow pushes the player's forearms 0.06 m toward the face over 60 ms and back over 120 ms. The residual then goes to `player-hit-reactions`, which plays its flinch with the arms still up. A carried satchel stays in the hand. Today every blow knocks it away, and an unguarded one still does.

### Guard break

If the cost is more than the stamina left, the guard breaks. Stamina becomes 0. The residual uses 50% or the `through` it would have had, whichever is higher, so a fist does 10 DP. Both arms are knocked 45° outward in 100 ms and hang open. The player cannot guard or punch for 700 ms and cannot dodge for the first 300 ms. If the cost equals the stamina left, the guard holds and stamina becomes 0.

A resident whose guard breaks stands open for 900 ms under the rules of a dodged attacker, and the player's click in that time is a counter punch. A blow on the player's broken guard keeps its ordinary dose.

### The dodge

A tap chooses its direction at the release. A or left alone steps left, and D or right alone steps right, in the camera's view. On touch the stick chooses a side when its sideways part is at least 0.4. Anything else ducks, including W, S, or A and D together. W with A counts as A. Times are from the release.

| Time | What happens |
| --- | --- |
| 0 to 100 | The head and chest lead. In a side step the head leans 0.28 m to that side. In a duck the body starts down. |
| 0 to 260 | The side step travels its distance on the smooth curve. |
| 0 to 120, hold to 260, up by 450 | In a duck the hips go down 0.45 m and the chest bends 40° forward. |
| 50 to 300 | The player is evading. |
| 200 | The earliest a remembered click can start a punch. |
| 260 | Movement keys work again. |
| 300 | A held right button starts to raise the guard. |
| 450 | The dodge ends. |
| 500 | The next dodge can start. One tap made after 200 is remembered for this moment. |

The step is `clamp(d − 0.15, 0.30, 0.60)` m, where d is the distance to the attacker whose stroke is under way, or 0.60 m if there is none. Its top speed is 1.5 × 0.60 / 0.26 = 3.46 m/s. It goes straight sideways from the body's facing.

The student is 1.86 m high and about 0.91 m from hips to crown, so bending 40° lowers the crown by 0.91 × (1 − cos 40°) = 0.21 m. In a duck it is at 1.86 − 0.45 − 0.21 = 1.20 m, below the shipped fist heights of 1.33 to 1.46 m.

**What counts as dodged.** All of these must hold:

- The stroke's aim was set while the player was in its reach.
- The evading time includes any instant from T + 80 to T + 170 of that stroke.
- No contact came before the evading time began.
- The table above lets that dodge avoid that kind of blow.

Decide at the first such instant and close the stroke. It can then never touch the player. On the stroke's clock, a fresh release works from T + 80 − 300 to T + 170 − 50. For T = 400 that is 180 to 520 ms, a span of 340 ms.

An earlier release may still make the fist miss, but opens no counter window. One dodge can avoid several strokes, but only the nearest attacker is opened, then the lowest ID.

**No fist through the face.** When evading starts the body has moved only 0.058 m at the feet plus 0.14 m of lean, or 0.25 m down in a duck. When a stroke is decided as dodged, move the fist's end point away from the player's skin until 0.04 m is clear, by at most 0.20 m, and blend the change over 60 ms. Side steps move it sideways and ducks move it up.

**Blocked ground.** Before the step, sweep the walker's capsule along it with `probeMove`. If less than 0.30 m is clear, or the floor ends or changes by more than 0.20 m, duck instead. Otherwise shorten the step to the clear part. Walls, glass, closed doors, vehicles and furniture block in that sweep. People do not, in it or in `requestMove`, so check them here: stop where the step would come closer than 0.66 m to a fighter or 0.69 m to anyone else standing, the distances shipped for walking.

### The counter punch

When a stroke is dodged, the attacker is open for 700 ms from that moment. They stumble 0.15 m forward, their chest turns 35° too far, their guard hand drops to the waist, and they cannot wind up or guard. After it, `counter` is the end of the opening plus T.

A click starts a counter punch if the attacker is open when it is made. A click remembered during a dodge starts its punch at 200 ms, and counts if the attacker is open then. If a stroke is still arriving it waits for the result, but never past 300 ms. Starting a punch ends the evading time.

The counter punch turns the body from the view toward the open attacker by at most 45°, and only if that attacker is in reach, in clear sight and on the screen. After a side step, with the stumble included, the angles are:

| Distance before | Step | Angle after | Distance after |
| --- | --- | --- | --- |
| 0.66 m, the closest bodies can be | 0.51 m | 45.0° | 0.72 m |
| 0.83 m | 0.60 m | 41.4° | 0.91 m |
| 1.05 m, the farthest a wind-up starts | 0.60 m | 33.7° | 1.08 m, inside the 1.28 m reach |

The base dose of a counter punch is 30 instead of 20. In `damage-model` one blow of 30 puts a standing person down for 2,400 ms. It has the timing and cost of an ordinary punch. It uses the rear hand after a side step, or a rising body blow after a duck. One opening gives one counter.

With `fitness-skills` present, use the `dose` of `blow(30, false)` so that a stronger player's counter grows, and of `blow(20, true)` for a jab.

### Stamina and tired arms

A new player has 100 stamina. A resident has a private pool of 20 × `character(id).stamina`, so 60, 80 or 100, the same number as their health. Tiredness uses the fraction of the person's own maximum, which is 100 for the fallback pool even when running has capped it.

| Action | Cost |
| --- | --- |
| Straight punch or counter that touches something | 5 |
| Hook | 7 |
| Running punch | 8 |
| Charged punch | 10 |
| Any of these that touches nothing | half as much again, rounded up: 8, 11, 12, 15 |
| Dodge | 8 |
| Blocked blow | `ceil(dose × 6 / 10)` |

Take the cost at the contact, the end of a missed contact window, the start of a dodge, or the block. One that costs more than is left takes what is left and is never refused.

Stamina comes back after 1,000 ms without a cost while the guard is down. It returns at 6% of the maximum a second in a fight and 20% a second outside one. From 0 with no opponent near, the first 4,000 ms after the last blow still count as a fight and give 3 × 6 = 18%. The other 82% take 4,100 ms, so it is full after 8.1 s. Holding the guard is free but stops the return.

Let s be the fraction left. The tiredness is `w = clamp((0.25 − s) / 0.25, 0, 1)`. It starts at a quarter, the low mark of the stamina line.

| Effect | Fresh, w = 0 | Empty, w = 1 | Rule |
| --- | --- | --- | --- |
| Damage of a punch | 20 | 15 | `floor(dose × (1 − 0.25 w))` |
| Damage of a counter | 30 | 22 | the same |
| Player's punch: contact, close, ready | 133, 320, 480 ms | 177, 427, 640 ms | divided by 1 − 0.25 w |
| Resident's wind-up T | 400 ms | 560 ms | × (1 + 0.4 w) |
| Aim error of a resident's punch | 0° | up to 15° each way | uniform in ±15° × w, one draw per stroke |
| `through` of the guard | 20% | 40% | + round(20 w) |
| Side step | 0.60 m | 0.42 m | × (1 − 0.3 w) |
| End of the evading time | 300 ms | 220 ms | 300 − 80 w |
| Height of both fists in the stance | 1.46 m | 1.34 m | − 0.12 w |

A tired counter of 22 no longer knocks anyone down. An aim error of 15° at 0.83 m moves the fist 0.22 m. The player's own aim is never moved. A dodge at zero stamina still has a span of 340 − 80 = 260 ms.

**What this gives.** A player who only blocks one fresh fighter falls from 100 stamina to 4 after eight fists. Seven do 4 DP. The eighth meets tired arms (s = 0.16, w = 0.36, through 27%) and does 5. The ninth costs 12 with 4 left, breaks the guard and does 10. The player has 100 − 28 − 5 − 10 = 57 health after 8 × 1.24 = 9.9 s.

### Residents defending themselves

Until `resident-combat-behaviour` sets a policy, use this one. At the start of the fight and at the end of each of their strokes they draw once whether to keep a guard up until their next wind-up. The chance is `0.15 + 0.35 × resolve`, halved when w is above 0. For fighters it is between 0.31 and 0.50, and for Alex, resident 100064, 0.348. The draw is the first number of `random` in `src/geo.ts` seeded with `stableSeed('block-and-dodge/' + strokeNumber, id)`.

A guarding resident holds the fists beside the cheeks at 1.46 m, others at 1.20 m, so the player can see the difference. The guard follows the player's rules for arc, cost, residual and break. It is not used for 600 ms after an unguarded hit. So a run of landed punches, 480 ms apart, is not blocked, and Alex's present answers stay.

A blow that a resident blocks still counts as assault for witnesses. It does the residual, but does not add to `hits`, start the 260 ms recoil or move `counter`. It connects even when the residual is 0, or the shipped code would try the same punch again on every frame. Residents never dodge.

### Sound and settings

| Sound | When | Made from |
| --- | --- | --- |
| In-breath, 180 ms | Start of a stroke, at the attacker's head | noise between 900 and 2,500 Hz with a soft start |
| Forearm thud, 90 ms | Blocked blow, at the point of contact | a 170 Hz tone falling to 90 Hz with filtered noise |
| Scuff and cloth, 140 ms | Start of a dodge, at the feet | noise between 400 and 1,800 Hz |
| Break, 220 ms | Guard break | the thud 4 dB louder, then an out-breath |

The audio service generates these as `instrument` sources without files, until `combat-and-body-foley` replaces them. The in-breath has its own message in the text catalogue, on the `sound` channel, as its `textKey`: "[Sharp breath]". The caption service adds the direction. As shipped, turning the sound off also stops captions, so the pose must warn alone.

Two settings are saved for the device, in this feature's own record with `scope: 'device'`. **Guard: Hold or Toggle** defaults to Hold. With Toggle, holding for 200 ms leaves the guard up and holding again lowers it. A tap still dodges, and the guard then returns. **Longer warnings before punches** defaults to Off. On multiplies T by 1.5, so a fresh wind-up is 600 ms, and a tired one 840 ms. It changes no damage.

## States and edge cases

The player's defence is always in one state:

| State | Leaves when | Goes to |
| --- | --- | --- |
| Down | Button down in a fight | Rising |
| Rising | 120 ms | Up |
| Rising or Up | Release before 200 ms with nothing blocked | Dodging |
| Up | Release, run, jump or punch | Down |
| Up | Cost above the stamina left | Broken |
| Dodging | 300 ms if the button is held | Rising |
| Dodging | 450 ms, or a punch from 200 ms | Down |
| Broken | 700 ms | Down, or Rising if the button is held |
| Any | Knocked down, held, seated, swimming, driving, menu, custody, travel, blur | Down, with every remembered press dropped |

**Order of events**, with T = 400 and contact at 480:

- *Guarded.* Button down by 360, guard up by 480. Order: cost, residual, thud, `guarded`, damage of 4 DP, reaction.
- *Dodged.* Release between 180 and 430, or up to 520 if the hand has not touched yet. Order: decision at 480 or at the start of evading if that is later, `dodged`, attacker pays 8, `opened`. No damage is sent.
- *Countered.* Click during the opening. Order: `counterStarted`, contact by the rules of a punch, damage, cost, `countered`.

**Same instant.** At equal times handle, in order: the end of evading, a block or dodge that starts, contact, then a new press. A guard that comes up at exactly the contact time therefore blocks. Contact at exactly 300 ms after the release is not evaded.

**During a reaction.** A flinch or stagger of `player-hit-reactions` refuses a new tap until it returns control, after 100 or 200 ms. A held button raises the guard at the release. An existing guard stays up through a flinch and drops in a stagger.

**One attacker leaves.** If the attacker falls, flees, is removed or streams out, close the stroke with `ended` and drop its opening. A counter already started becomes an ordinary punch.

**Walls and floors.** Keep the shipped `clearStrike` test. It stops the wind-up too. Neither can start more than 0.72 m higher or lower. The side step follows slopes, stairs and moving floors within the limits above.

**Dogs.** A bite keeps its present 1,350 ms rule and gets no wind-up here. A guard does not stop it. A side step avoids it only by leaving its 0.88 m reach.

**Pause and saving.** A pause or a hidden page freezes all clocks. This item saves only the two settings. `damage-model` saves health, as today. A reload starts with a full fallback pool, the guard down and no strokes.

**Failures.** The host cannot drop one feature at startup. An error in `setup` stops every feature and the start fails, so `setup` may throw only for a missing required service. Catch and report anything optional there: sounds, the HUD line, the touch button and a damaged settings record, which gives the defaults. An error thrown by `update` stops this feature and those that require it, and its cleanups then remove the hooks in reverse order. Fights then work as today. If a pose or layer is refused because another owner has the arms, keep the rules running and report it once. Stopping during a dodge leaves the player at the last accepted position.

## Interfaces

### Files and start

Code goes in `src/things/block-and-dodge/`: `rules.ts` for the pure rules and numbers, `strokes.ts`, `guard.ts`, `dodge.ts`, `pose.ts`, `sounds.ts`, `qa.ts` and `thing.ts`. Tests go in `tests/block-and-dodge.test.mjs` and tools in `tools/things/block-and-dodge/`.

The feature requires `interaction-arbitration`, `player-activity-state`, `damage-model`, `character-animation`, `player-controller`, `audio-system`, `hud-core-readouts`, `localized-text-system`, `touch-hud-layout`, `melee-punching` and `player-hit-reactions`. An unknown name in `requires` stops every feature from starting. The last two do not exist yet, nor does `sprint-and-stamina`, so add each only when it does.

### What it provides

```ts
type Kind = 'straight'|'hook'|'charged'|'running'|'kick'|'bluntSwing'|'shove'|'grab'|'tackle'|'blade'|'bite'
interface Profile { through:number, side:'yes'|'away'|'no', duck:boolean, guard:boolean, hit:number, miss:number }
interface Stroke { id:string, attacker:string, target:string, kind:Kind, hand:'L'|'R',
  start:number, aim:number, commit:number, open:number, peak:number, close:number, end:number }
interface Defence {
  register(kind:string, profile:Profile): () => void
  beginStroke(q:{attacker:string, target:string, kind:Kind, hand?:'L'|'R'}): Stroke|undefined
  cancelStroke(id:string, reason:string): void
  meet(q:{stroke?:string, attacker:string, target:string, kind:Kind, dose:number, from:Vec, time:number}):
    {result:'open'|'guarded'|'broken'|'dodged', dose:number, through:number, cost:number}
  guard(actor:string, on:boolean): boolean
  dodge(actor:string, way:'left'|'right'|'duck'): boolean
  read(actor:string): Readonly<{state:string, fraction:number, tired:number, openUntil:number, stroke?:Stroke}>
  strokeScale(actor:string): number   // 1 − 0.25 w
  setPolicy(fn): () => void
  attachStamina(provider): () => void
  subscribe(listener): () => void
}
```

An attack's owner calls `meet` once at contact, before it sends damage, and sends the returned `dose`. A second call for the same stroke returns the first answer. An unregistered kind returns `open` with the full dose and is reported once, `beginStroke` refuses it, and registering a kind twice throws.

`subscribe` sends `windup`, `aimed`, `committed`, `guarded`, `broken`, `dodged`, `opened`, `counterStarted`, `countered`, `missed` and `ended`. Each arrives once, in order, with the stroke, people, time and point. Listeners run after the damage is written, at the end of the update. One that throws is reported and skipped. They run inside the frame, so they must be short.

### What it uses, and what to do without it

| Need | Owner | Until it exists |
| --- | --- | --- |
| When a punch starts, can touch, stops and is ready, its kind, and a call before damage | `melee-punching` | `punch`, `resolveStrike` and `hit` in `connections.ts` with 133, 320 and 480 ms |
| A base dose and turn for the counter, and slower timing when tired | `melee-punching` accepts `{dose, yaw}` and reads `strokeScale` | the same three functions |
| The reaction to a residual, the lock and its end | `player-hit-reactions`, `reactionResolved` | the shipped 430 ms pose in `fight` |
| `spend(amount, cause)`, `read()` with current and maximum, and `hold(on)` to pause recovery | `sprint-and-stamina` | the pool below |
| Strength | `fitness-skills`, `blow` | 20 and 30 |
| Movement | `player-controller`, `probeMove` and one `requestMove` per 1/120 s solver step, with a new token and the session, generation and step from `readMotion()`. The target height is the probe's floor. Send no walking input during the step. | none needed |
| Arms and chest | `character-animation`, `playLayer` and `stopLayer` with the kind `gesture`. A held satchel owns its arm, so mask only the free arm and the chest. Layers hold rotations only and make `reach` skip the arm, so stop them before a punch. | none needed |
| Settings rows | `settings-menu`, `settings(ui).register` | not built. The one section of `src/map-settings.ts` is taken by the audio mix, so the test control sets both values and the defaults apply in play |
| Touch button | `touch-hud-layout`, `register` with the role `auxiliary`, promised by its third milestone | its service has only `read` and `subscribe`. Draw the button at the reserved rectangle, which it must publish |

**The fallback pool.** The gauge of `sprint-and-stamina` is not a dependency and may come later. Without it keep one pool of 100 for the player with the costs and rates above. Cap it at `100 − 50 × effort / 90`, where `effort` is the running tiredness from 0 to 90 in `src/recovery.ts`. Publish the pool to the HUD with `attach('sprint-and-stamina', 'pool', 'stamina')`, the only owner name that the HUD accepts for this gauge. When `sprint-and-stamina` is present, create neither, and use its recovery rates.

### Changes to existing code

| Present code | Change |
| --- | --- |
| `Slot` and `slots` in `interaction-arbitration/index.ts` | Add `secondary`. Give it the item and self rules that `project`, `sample` and `input` have for `primary`, the binding `Mouse2` and no world target, and return it from `resolve`. `tap()` keeps using only the first two slots. |
| `mousedown` and `mouseup` in `input.ts` | Send button 2 to the `secondary` slot with the control `Mouse2`, under the same tests as button 0. A press that only recaptures the cursor sends nothing. |
| `interaction-arbitration`, `register` (no change) | Register a provider `defence` directly, as `held-props-and-grips/loose.ts` does. `Controls.sources` passes on only `query` and `begin`, so it would lose the crossing and the release. One offer: slot `secondary`, `self`, item equal to the view's own item, so that a satchel works, and policy `{duration: 0.2, on: 'crossing', tap: true}`. `begin` raises the arms. `hold` reports `commit` at the crossing or when a blow is blocked. `release` reports `commit` for a tap and dodges, unless a blow was blocked. A press that never commits blocks the slot. |
| `intents` and `can` in `player-activity-state` | Add `guard`, registered to `combat` with 0 hands. Put it beside `fight` in the support and hands rules, and allow it while the current action is `fighting`. It reserves no action. |
| `target` in `player-controller/drive.ts` | It always turns the body toward the travel. Add a stance that one owner can bind, with the heading to hold while the guard is up. |
| After the last `life.pose` in `update` in `main.ts` | Call `defence.pose(avatar)`. It draws the punch and flinch that the second `life.pose` removed, adds the hip drop and lean, and calls `avatar.feet.refit`. Put the rotations back before the next `city.tick`, which adds to them. |
| The listener in `damage-model/thing.ts` | It closes the phone, starts the flinch and calls `city.impact`, which drops a satchel. Skip `city.impact` while `meet` marks the blow being written as guarded. |
| `bounds` in `touch-hud-layout/thing.ts` | Publish `auxiliary`, which it deletes today, unless its `register` exists by then. |
| `respond` and `step` in `encounters.ts` | Read an optional `defence` hook, which gives `step` the wind-up, the queue, the fixed hand, the frozen facing and `until`. |
| `damage` in `encounters.ts` | Takes an optional dose and passes it as `dose` to `contact`. |
| `strike` in `encounters.ts` | Takes a dose, shared with the change that `fitness-skills` asks for, and a `guarded` flag that keeps `hits`, `counter` and `impact` unchanged and returns the encounter even when the dose is 0, for which `contact` returns nothing. |
| `reactionPose` in `encounters.ts` | Uses the pose of this item for `fight` when the hook is present. |
| `hurt` in `fight`, `hit` and `resolveStrike` in `connections.ts` | Call `meet` before damage. A guarded blow does not call the "Hit" notice. The buffered punch after a satchel reach starts in `fight` and needs the same rules as `punch`. |
| `punch` in `connections.ts` | Takes the counter's turn and dose and refuses while the guard is broken. |
| `p.elapsed - city.strike < .48` in `main.ts` line 569, the 0.48, 0.133 and 0.32 in `connections.ts` and the 0.46 pose | Divide by `strokeScale('player')`. If `melee-punching` has replaced them, change its copy instead. |

Callers that must keep working without change:

- `tests/encounters.test.mjs`, `free-roam`, `recovery`, `phillip-exit`, `driver-return` and `damage-model/model.test.mjs` build `Encounters` without the hook, so they see the shipped timing.
- `tests/play.mjs`, `contact.mjs` and `return-view.mjs` punch Alex every half second, inside the 600 ms in which he cannot guard. His `counter` stays at 720 ms.
- `character-animation/actions-court.ts`, `interaction-arbitration/qa.ts`, `player-activity-state/thing.ts` and `physics-and-ragdoll/throws.ts` use `city.strike` or `resolveStrike`, so keep both names. Add the third slot to `interaction-arbitration/checks.mjs`.
- `satchels.ts` ends a reach when `swing.start` or `hurt` changes, so keep both fields. `held-props-and-grips/grips.test.mjs`, `physics-and-ragdoll/falls.test.mjs`, `tools/things/held-props-and-grips/impact.mjs` and `tools/things/perception/city.mjs` also call or wrap `strike` and `damage`, so new arguments go last and are optional.
- `Cabins`, which calls `strike` with `extraction` true, `crowd.dogs`, `vehicleHit` and thrown objects do not call `meet`.

### Who decides what

- `player-hit-reactions` owns the body's answer to the remaining dose. Its full guard, which ends a combination, means a residual of 0.
- `fight-or-flight-response` owns whether a person fights, and counts a guarded blow with a residual.

### Items that build on this

Only `resident-combat-behaviour` names this item in its dependencies. It gets `setPolicy`, `beginStroke` with other kinds, `guard`, `dodge`, `read` and the events. It may change T for a person between 300 and 600 ms. `beginStroke` refuses less than 300.

`kicks`, `shove-and-tackle`, `grapple-and-holds`, `improvised-melee-weapons` and `sport-martial-arts-boxing` use `register`, `beginStroke` and `meet`. `melee-targeting` reads the strokes, and `exertion-feedback` reads `tired`.

### Test control

Milestone 1 delivers `walk.fightQA` in the `?qa` page. Each later milestone adds the parts its checks use.

- `reset({seed, pool, tells, toggle})` ends every encounter, restores both people to full health and stamina and sets the values. `heal(id)` restores one person. `damage-model` has no call that sets health, so use its `recover` with the cause `professional` for a downed person, then `complete('rest', receipt, 100)` for the player, or `recover` with `rest` for a resident. Each needs a new receipt.
- `place(id, distance, bearing)` puts a selected resident at a distance and a compass angle from the player's facing, turned toward the player, and holds their route. `shift(right, forward)` moves the player at once with `p.teleport`. `pane(metres)` adds one fixed glass body to the player's right, and `pane(null)` removes it.
- `stroke(id, {kind, hand, contactAt})` puts them in the mode `fight` and starts a wind-up now. `contactAt` forces the hand's first touch at that time on the stroke's clock.
- `pool(actor, value)`, `policy(id, 'guard'|'open'|'sidestep'|'duck'|null)` and `aimError(id, degrees)` force each draw.
- `press(ms)`, `release(ms)`, `click(ms)` and `key(code, down, ms)` put real input events on the stroke's clock, at the first frame at or after that time.
- `advance(ms)` steps the ordinary `walk.update` at 1/60 s. `trace()` lists every event with its exact time, dose, cost and stamina.
- `view(position, target, fov)` renders once from a separate recording camera. `cost()` gives the feature's own time. `fault(name)` makes one named step fail. `enable(false)` removes this feature's hooks alone, since `walk.things.stop()` stops every feature.

## Coverage

It works for the player and every resident who fights, outdoors and indoors, across Waterloo, and in Kitchener once its streets can be reached. By the audit in `fight-or-flight-response`, 857 of the 2,021 residents aged 16 or older fight back after a first punch. That item allows three at once. The present code has no limit, so queue any number.

On touch, from milestone 6, one Guard button appears in the auxiliary place only while a fight is on. It never moves another button.

## Art direction

This is motion on existing bodies, with no new models, textures, trails, flashes or icons. Use `public/assets/student.glb` and `public/assets/pedestrian.glb` as they are, with their present materials.

- **Fresh stance.** Fists at 1.46 m, 0.11 m to each side of the chin and 0.27 m in front of the chest. Elbows at the ribs, knees bent 12°, the left foot 0.25 m ahead.
- **Tired stance.** Fists lower, elbows 0.08 m wider, chest bent 6° further.
- **Wind-up.** The elbow must leave the outline of the ribs when seen from the player's camera.
- **Break.** Both forearms open outward, the palms loose, the chest exposed and the chin up 10°.
- **Side step.** Head, shoulder, hip, then feet. The planted foot must not slide more than 0.025 m.
- **Duck.** The rear heel lifts and the eyes stay on the attacker.

Hands may enter the face or the other forearm by 0.01 m at most.

**Cost.** Nothing is added to draw. These limits are chosen and nothing has been timed: 0.15 ms a frame at the 95th percentile and 0.40 ms at most for all of it with three attackers, 32 KB of kept memory and four sounds at once. First measure the shipped fight on Ralph, whose skin contact test may cost more than this.

**Distance.** `crowd.ts` draws every resident within 19 m of the player in full, so fighters have no reduced form. Beyond that only shoe shadows and ground fit change, and joint angles must stay the same.

## Milestones

```json
[
  {
    "title": "Punches that can be seen and heard coming",
    "goal": "Every resident's punch starts with a 400 ms wind-up with a breath, a fixed hand and an aim that stops following, attackers wind up 500 ms apart, and the walk.fightQA test control drives it."
  },
  {
    "title": "A raised guard on the right mouse button",
    "goal": "Holding the right button in a fight raises both arms within 120 ms, takes most of a punch from the front, spends stamina shown on the HUD, and gives way to running and punching."
  },
  {
    "title": "Side steps and ducks",
    "goal": "A tap under 200 ms steps left or right or ducks, a timed one makes the punch miss without a fist passing through the body, and an early or late one does not."
  },
  {
    "title": "The opening and the counter punch",
    "goal": "A dodged attacker stumbles and stays open for 700 ms, and one click in that time lands a 30 DP counter punch at that person only, turning at most 45 degrees."
  },
  {
    "title": "Broken guards and tired arms on both sides",
    "goal": "Residents can guard, guards on both sides break when stamina runs out, and below a quarter of their stamina both sides get slower, weaker and sloppier until they rest."
  },
  {
    "title": "Several attackers, touch, settings and the whole map",
    "goal": "Three attackers, the touch Guard button, the two settings, restarts, equal reduced and full detail, the time budget and a comparison with footage all pass across the map."
  }
]
```

## Acceptance checks

### Common setup

No check has been run in the game, because nothing here is built. `walk.fightQA` and the runner arrive with milestone 1. Run on Ralph with `node tools/things/block-and-dodge/check.mjs N ../proof`, where N is the milestone.

- Use a capture-harness case with `when` set to `2026-09-17T17:03:00-04:00`, which is 21:03 UTC, `seed` 12345, `sky` Clear and a 960 × 540 desktop view, on `?qa` with no saved data. The harness replaces `Date`, `Math.random`, `performance.now` and `setTimeout`. Replacing `Date.now` alone leaves today's date in the game.
- Wait for `walk.things.ready` and the `ready` class on the body. Call `walk.freeze()`, await `walk.streaming.drain()`, then call `walk.clockQA.pin(1789678980000, 'Clear')` and `walk.fightQA.reset({seed: 12345, pool: 100})`. If `walk.nerve` exists, call `walk.nerve.friends(false)`.
- Place A, Arts Quad: await `walk.go(46.57 − sin(2.2) × 0.83, 42.16 − cos(2.2) × 0.83, 2.2 + π, 0.22)`, which is 45.899 m east and 42.648 m south. Alex, resident 100064, stands 0.83 m in front at (46.57, 42.16). Kiran, resident 100063, is 0.64 m behind the player, so `place` him 5 m away unless a check uses him. [fight-or-flight-response](fight-or-flight-response.md) uses the same place with a click at pixel (600, 360).
- Normal view: the player's own camera after `walk.chase.place(2.2 + π, 0.22)`. Wide view Q: from (53.57, 10.54, 49.16) to (46.57, 6.54, 42.16) at 72°, drawn by a separate recording camera after the update. "Capture" means one picture in each view.
- Times are milliseconds on the stroke's clock, where 0 is the start of the wind-up. The page steps at 1/60 s, so times seen there have a tolerance of 17. Checks marked "in Node" call `rules.ts`, or `createResolver` for button times, and must be exact.
- "Fight Alex" means: both at 100 health, click once on Alex, wait for that punch to end, set the player's pool to 100 with `pool` and Alex's policy to `open`, then call `stroke(100064, …)` as the check says. Alex is then at 80 health.

1. **Milestone 1, a real answer.** At A click on Alex and touch nothing else. His resolve is 0.56684 and 550 + 300 × 0.56684 = 720, so expect his wind-up 720 − 400 = 320 ms after the contact. Then expect `aimed` at 240, `committed` at 400, a first contact between 480 and 670, and 20 health lost. The next wind-up starts 510 + 730 = 1,240 after the first one.
2. **Milestone 1, both views.** Fight Alex with a right-hand straight and then a left-hand one. Capture at 0, 120, 240, 400 and 570. At 240 the striking elbow must be 0.22 m ± 0.02 behind its place at 0 and the chest turned 28° ± 2°. Someone new to it must name the hand in nine of ten normal pictures at 240, over five seeds.
3. **Milestone 1, no punch without warning.** Put Alex 3 m away in the mode `fight` and let him walk in 20 times with seeds 1 to 20. Every contact in `trace()` must come at least 480 after its own wind-up began. Heal the player after each. Then `shift` the player back to 1.3 m at 200. Expect `ended`, no cost and the next wind-up 730 − 400 = 330 later. Step back at 420 instead and expect a full swing into the air and `missed`.
4. **Milestone 1, following and queueing.** Start a stroke and `shift` the player 0.5 m to the right at 100. Alex must face the player within 2° at 240. With the move at 260 his facing must stay fixed until 910. Then ask for strokes from Alex and Kiran in one frame with both within 1.05 m. Expect Kiran's first, because the lower ID wins, and Alex's 500 later. With a wall between them, forced by `fault('blocked')`, expect no wind-up.
5. **Milestone 2, the soaked punch.** Fight Alex. Button down at 200, contact forced at 500, release at 900. Expect the arms to move on the first frame after 200, the guard up at 320, `guarded` at 500, 96 health and 88 stamina. The HUD shows the stamina line at 88% and no "Hit" notice. The guard stops blocking at 900. Capture at 320, 500 and 560.
6. **Milestone 2, angles and timing.** In Node, blows from 0°, 69.9°, 70° and 70.1° give 4, 4, 4 and 20 DP. A guard whose 120 ms end exactly at contact blocks, and one that needs 121 does not. In the page, turn the camera 180° away with the guard held for 1 s and force a contact. Expect 20 DP. With a carried satchel expect 10 DP, 12 stamina spent and the satchel still in the hand.
7. **Milestone 2, the button in every state.** Hold the button at A with no fight on and expect nothing for 1,000 ms. In a fight, hold it with W and Shift for 500 ms. Expect the guard down and more travel than the 1.93 × 0.5 = 0.97 m of walking. Release Shift and expect the guard up 120 ms later. Click while holding and expect the guard down until the punch is ready. In separate runs open the map, blur the page, sit, and knock the player down with the button held. Expect no guard until a new press. A press that recaptures a free cursor does nothing.
8. **Milestone 2, doses, in Node.** For a fresh guard expect these residuals and costs: 1 → 0 and 1, 5 → 1 and 3, 10 (shove) → 10 and 6, 20 → 4 and 12, 30 (kick) → 15 and 18, 30 (running) → 6 and 18, 40 → 8 and 24, 50 (tool) → 25 and 30. With 12 stamina a fist is held, does 6 because `through` is 20 + round(20 × 0.52) = 30, and leaves 0. With 11 the guard breaks and the fist does 10.
9. **Milestone 3, side steps.** Fight Alex with a straight, contact not forced. Button down at 260, D down in the same frame as the release at 340. Holding D earlier would walk the player away. Expect `dodged` at 480, no loss of health and 92 stamina. By 600 the player is 0.60 m to the right, at (46.252, 43.134) within 0.02 m, if D is let go again before 600. The camera yaw must not change. Repeat with A and expect (45.546, 42.163). Capture every 60 from 340 to 700 and expect at least 0.01 m between the fist and the player's skin each time. Then place Kiran 0.9 m to the right and expect a duck, because less than 0.30 m is clear.
10. **Milestone 3, ducks and the time span.** With no movement key, release at 340. Expect the crown of the head at 1.20 m ± 0.04 above the ground from 460 to 600, and `dodged`. In Node, with contact not forced, sweep the release from 0 to 700 in steps of 1. Expect `dodged` for exactly 180 to 520, which is 341 values. With an empty pool, T still 400 and evading until 220, expect 260 to 520, which is 261 values. In the page release at 40 and expect no opening. Release at 540 with contact forced at 500 and expect 20 DP.
11. **Milestone 3, kinds of blow and blocked ground.** In Node, run all 11 kinds against left, right and duck for both hands, 66 cases, and compare each with the table. In the page call `pane(0.54)`, which leaves 0.25 m beside the walker's radius of 0.29 m, and tap with D. Expect a duck. With `pane(0.79)` expect a step of 0.50 m ± 0.01 with no overlap. Tap in the air, on a bench and in water and expect no dodge.
12. **Milestone 3, taps and holds.** In Node with `createResolver`, release 199 ms after the press and expect a dodge, and after 200 expect only the guard to drop. Press again each time and expect it to be accepted. In the page use 183 and 217, which are whole frames. Block a blow 150 after the press and release at 190. Expect no dodge. Tap twice with releases 250 apart and expect the second dodge 500 after the first. Tap 100 after a click and expect the dodge 320 after the click.
13. **Milestone 4, the counter.** Continue check 9 to the right and click at 700. The opening runs from 480 to 1,180. Expect the body to turn 41.4° ± 3° to the left toward Alex, one contact, and 80 − 30 = 50 health for Alex, who goes down. The player's stamina is 92 − 5 = 87. Capture at the dodge, the opening and contact. Repeat after a duck and expect a rising blow of the same dose.
14. **Milestone 4, edges.** Click at 1,170 and expect a counter although its contact comes after 1,180. Click at 1,200 and expect an ordinary 20 DP punch. Click at 420 while evading and expect the punch to start at 540, because the release was at 340. Five fast clicks give one counter. Turn the camera 60° away from Alex before clicking and expect no turn and no counter hit. Kiran, also in reach, must lose nothing.
15. **Milestone 5, guard break.** Hold the guard and force contact at 500 for nine strokes 1,240 ms apart. Alex must stay for all of them, 9.9 s and more. Expect stamina 88, 76, 64, 52, 40, 28, 16, 4 and 0, losses of 4 seven times, then 5 and 10, and 57 health. At the ninth both arms open. A click and a new guard are refused for 700 ms and a tap for 300 ms, while W works on the next frame. Capture 100 ms after the break. Set Alex's pool to 5 with the policy `guard` and punch him. Expect `broken`, 10 DP and a 900 ms opening.
16. **Milestone 5, tired arms.** Compare both pools at 0 with 100. Expect a wind-up of 560 instead of 400, a jab of 15 instead of 20, a counter of 22 that does not knock Alex down, a punch ready after 640, a side step of 0.42 m and fists 0.12 m ± 0.01 lower. Capture both stances. With seeds 1 to 200 and his pool held at 0, let Alex punch a still player, who is healed after each contact. Between 10% and 60% must miss. With his pool at 100 none may.
17. **Milestone 5, tiring and resting.** At A, `place` Alex and Kiran 8 m away and punch the air until stamina is 0. Each miss costs 8, so 4 is left after twelve and 0 after thirteen. The player must still walk, punch and dodge. The resting fallback pool is 0 at 1,000 ms after the last cost, 18 at 4,000 and 100 at 8,100. In Node, over strokes 1 to 1,000 of Alex, his guard must be drawn up 365 times. I got 0.348 and 365 in Node from the present `character`, `stableSeed` and `random`.
18. **Milestone 6, three attackers.** At A place Alex, Kiran and a third selected resident at 0.9 m and bearings −40°, 40° and 180°, all in the mode `fight`. Run 20 s without input, calling `heal` for the player after each contact. Expect wind-ups at least 500 ms apart and a contact from each. Capture once. Hold the guard and expect the two in front to be soaked and the one behind to do 20. With the sound on and sound captions chosen, expect "[Sharp breath]" with the correct side for each. With the sound off expect no caption, as shipped.
19. **Milestone 6, touch, settings and places.** At 390 × 844 with touch, start a fight. Expect one Guard button of at least 44 px that covers no other button and leaves when the fight ends. Hold it, tap it, and tap with the stick to each side, and expect the results of checks 5 and 9. Set Guard to Toggle. It must stay up after a release at 300 ms and drop after a second hold. Turn on longer warnings and expect a wind-up of 600. Reload and expect both choices kept. Repeat checks 5, 9 and 13 with a placed resident at University Shops Plaza, `walk.go(268.4, −239.2, 0.534, 0.069)`, in rain at 19:00, on the east side at `walk.go(1404, 415, 0, 0.17)`, and in one room with 3 m clear. If `walk.go` refuses Kitchener, report that.
20. **Milestone 6, comparison with footage.** A person who can play video counts a dodge, a dodge with a counter and a block in GTA V, and a block in Red Dead Redemption 2. They record links, frame rates and frame numbers, and compare the time from the attacker's first movement to contact with 480 ms, the length of the dodge with 450 ms and the opening after it with 700 ms. A difference above 150 ms goes to the curator. They then fight Alex for five minutes and record every unexplained hit.
21. **Milestone 6, failures and old behaviour.** Stop and restart the features 20 times, five of them during a wind-up, a guard, a dodge, an opening and a break. Expect one set of listeners and no held pose each time. Make each named step fail once and expect the behaviour under Failures. With `enable(false)`, expect today's timing and poses. Run the unit tests named under Interfaces and the replays `play.mjs`, `contact.mjs` and `return-view.mjs`. All must pass, with Alex's answers still fight, fight, fight and run.
22. **Milestone 6, detail and cost.** At A stop at 240 of a stroke with the player's guard up. Draw from the normal view, from Q and from 25 m along the line of Q, and expect the same joint angles in `trace()` each time. Pose Alex once more with the `detail` argument of `Person.pose` false, and expect equal rotations of the spine, chest, head and arms. Then run check 18's fight, health restored in the same way, for 60 s after 5 s of warming up, with `enable` on and off. Read `walk.info()` directly after `walk.render()` and expect equal draw calls, triangles and textures. Time this run outside the harness, which replaces `performance.now`. The browser's clock steps by 0.1 ms, so `cost()` averages groups of 100 frames, whose 95th percentile must stay within 0.15 ms. No single frame may exceed 0.40 ms.

## Out of scope

- The punch itself, its combination, charge and hit-stop belong to `melee-punching`. Flinches, staggers, falls and the camera kick belong to `player-hit-reactions`.
- Facing one opponent and switching belong to `melee-targeting`.
- Whether a resident fights belongs to `fight-or-flight-response`. Their skill, style and choices belong to `resident-combat-behaviour`.
- Kicks, shoves, tackles, grabs, escapes, weapons and animals belong to `kicks`, `shove-and-tackle`, `grapple-and-holds`, `break-free`, `improvised-melee-weapons` and `fend-off-animals`.
- The stamina line and its growth belong to `sprint-and-stamina` and hard breathing to `exertion-feedback`.
- Key choice belongs to `control-and-comfort-options`.
