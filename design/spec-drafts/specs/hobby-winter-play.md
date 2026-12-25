# Snowball fights, snow forts and snow angels

## Summary

On snowy ground the player can pack and throw a snowball. The person it hits may throw one back, dodge, brush it off, or take it as an attack. The player can roll balls into a snowman, square them into blocks for a fort, leave a snow angel that lasts until it fills in or melts, and catch flakes on the tongue. Friends and children join in, and residents start snow play of their own across the map.

## References

No video was played. Counts come from decoded GIF frames, numbered from 0, at 10 fps unless shown.

### Feel, counted from decoded frames

|Source |Date and length |Frames counted |Take|
|---|---|---|---|
|[GTA Online snowball throw](https://gifdb.com/images/high/gta-guy-throwing-snow-ball-f87tsd8bl20pkine.gif) |No date shown, 23 frames at 25 fps |Hand overhead at 2, ball free at 5, arm down at 7, idle hold at 20 |Overhead to release 0.12 s, to arm down 0.08 s, to idle hold 0.60 s. No button press is shown|
|[Pack a ball and throw it at the camera](https://tenor.com/view/snowball-throw-throwing-snowball-winter-snow-gif-24409505) |7 January 2022, 101 frames |Two hands pack from 0 to 64. Burst by 78. Powder thins until about 99 |A squeeze every 0.4 to 0.5 s. Powder hangs about 2 s|
|[Man heaves a large lump](https://tenor.com/view/man-throw-snowball-fight-gif-11493239) |27 March 2018, 35 frames |Overhead 11 to 13, arms drive 14 to 16, lump free at 17 |Overhead to free is 6 frames, 0.60 s. Used for heaving a rolled ball|
|[Backward fall at night](https://tenor.com/view/fall-snow-backwards-so-done-why-gif-8069435) |22 March 2017, 17 frames |Lean begins at 3, 45° at 8, back meets snow at 10 to 11, still at 13 |Lean to contact 0.75 s, body straight. Contact to stillness 0.25 s|
|[Backward fall with arms raised](https://tenor.com/view/snow-fall-back-gif-11001638) |6 February 2018, 31 frames |Spray at 13, down at 14, powder gone at 19 |Powder from the fall clears in 0.5 to 0.6 s|
|[Angel sweep B](https://tenor.com/view/snow-angel-gloco-gloco-gaming-maglaro-magenjoy-gif-21276560) |23 April 2021, 51 frames |Repeats every 12 frames |One full sweep in 1.2 s|
|[Rolling a ball](https://tenor.com/view/snowman-making-dog-winter-christmas-dig-gif-4896806) |6 January 2016, 89 frames |Hands replanted at about 20 and 46 |Both hands push, leaving bare ground, and move every 2.6 s|
|[A snowman is kicked](https://tenor.com/view/snowman-gif-21551660) |14 May 2021, 41 frames |Foot at the head at 18, middle falls from 26, at rest at 30 to 31 |Contact to rest is 1.2 s, and the base stays|
|[Head back in the snow](https://tenor.com/view/having-fun-in-the-snow-amleth-the-northman-tasting-the-snow-tongue-out-gif-24293573) |28 December 2021, 19 frames |Head already back in every frame |Pose only: mouth open, tongue out. The onset is chosen|

No clip showed the GTA packing time or getting up from an angel, so both are chosen.

### Facts

- [Japan Yukigassen Federation rules, 4th edition](https://jyf.or.jp/english/member/rule/), 1 December 2019. A ball is 6.5 to 7 cm across.
- [Wikipedia, Snowball](https://en.wikipedia.org/wiki/Snowball), read December 2026. Snow well below 0 °C crumbles, snow near 0 °C binds, and warmer snow is slush.
- From search summaries only: fresh snow is about 0.1 g/cm³ and packed snow 0.4 to 0.6 g/cm³, an adult throws a snowball at 15 to 25 m/s, and GTA Online lets a player carry up to 9.

## Player experience

The Village Green is white. I look down, press E, and my student squeezes snow into a ball. I click, and it bursts on Alex's jacket with a soft thud. Alex laughs and starts packing.

If I hold the click my arm stays cocked, and Alex sidesteps when I let go. A stranger brushes it off. If I keep doing it, somebody comes at me or runs. Children run over to join.

If I hold E on the snow, I push the ball. It grows, leaves a bare green stripe and gets slower. I lift a small one onto a big one and press in a face. A click pats a ball into a block, and blocks make a wall that stops snowballs.

When it is snowing I look up and a flake melts on my tongue. If I press E while looking up, I fall straight back with a puff. A and D sweep my arms and legs, and the angel is still there that evening with softer edges.

In a bad version animations lock the player, a joke throw brings the police, and the angel is a flat sticker.

## Behaviour and numbers

### Snow that can be used

This item reads snow through `snowAt(x, y, z)`. It returns depth `d` in metres, whether the surface is soft (lawn, garden, planted ground or wood floor), and temperature `T` in °C.

- Packing a snowball needs `d≥0.01 m` on any outdoor surface, and rolling `d≥0.03 m`. Both are chosen.
- An angel needs `d≥0.04 m` on soft ground. Chosen, because the game's estimated cover stops at 0.05 m, though a reported depth can be greater.
- Binding quality is `q=clamp((T+15)÷12, 0, 1)`. It is 0.725 at −6.3 °C, the January mean in `design/specs/weather-system.md`. Both ends are chosen.
- Rolling also needs `q≥0.5`, which is −9 °C or warmer. Below that the ball falls apart after 0.3 m, chosen.
- Below −12 °C, where `q` is under 0.25, a thrown ball breaks into powder 0.40 s after release and marks nobody, chosen.
- Above 2 °C the snow is slush. The ball packs normally, the burst is a wet slap and the mark is grey and translucent.

### Scoop, pack and carry

The offer "Scoop snow" appears when the crosshair ray meets usable snow within 1.6 m of the player's feet and the hands are empty or hold snowballs. For 8 s after any scoop, throw, or hit by a snowball, the same action is available without looking down. Anything aimed at wins over it.

|Time from pressing E |What happens|
|---|---|
|0 s |The body starts to bend. Movement stays available at walking speed|
|0.30 s |The hands touch the snow. A crunch plays and a small hollow appears|
|0.35 s |If E is still held and rolling is possible, the act becomes rolling. Otherwise it is a snowball. This choice is final|
|0.30 s to ready |Two squeezes with falling powder, at 0.45 s and 0.80 s|
|1.10 s |The ball is ready in the right hand and can be thrown. This is `ready`|

The chosen formula is `pack=1.18−0.4×skill+0.8×(1−q)` seconds, from 0.78 to 1.98 s. Later times in the table scale in proportion.

Running, jumping, punching or being struck before the ball is ready cancels the act, and the snow falls from the hands. Another tap with a ball in hand packs one more, up to 9 carried. One ball is drawn in the right hand and up to 3 others under the left arm. Indoors above 5 °C the whole stock melts after 60 s with a drip sound, chosen. Changing to another held item drops the stock.

### Throw

The ball has a radius of 0.034 m from the JYF rule and a mass of 0.080 kg. With a drag coefficient of 0.47 in air of 1.20 kg/m³, as in sports-equipment-physics, drag slows it by `0.0128×speed²` m/s². `PhysicsService` has no air drag, so this item works out the flight itself in 1 ms parts and tests each frame's path with `sweep`. Residents are not in that sweep, so it also tests their capsules, 0.29 m in radius as in `targets.ts`. The thrown-food paths in `throws.ts` and `src/connections.ts` end in `Connections.hit`, an assault, so snowballs use neither.

|Quick click, from the press |What happens|
|---|---|
|0 s |The arm rises. Others can see it from here|
|0.12 s |The arm is cocked. If the button is still held it stays cocked|
|0.12 s, or the release if later |The arm starts forward. Throwing is now final|
|0.24 s |The ball leaves the hand. This is `thrown`|
|0.32 s |The arm is down|
|0.84 s |The arm is back at the idle hold. A new throw may start|

When the click is held, the last three rows follow the release by 0.12, 0.20 and 0.72 s. A click in the last 0.20 s of recovery is buffered, and an earlier one is ignored. E while the arm is cocked lowers it in 0.20 s and keeps the ball. The player can walk and run throughout. Left click does nothing while rolling or lying down.

The player throws at 16 m/s, chosen from the low end of the adult range. The launch angle is solved from the release point, 1.75 m above the feet, so that the low arc passes through the point under the crosshair. If that point is out of reach or absent, the angle is 41.0°, which carries 22.4 m on level ground. The table is for a chest 1.2 m high.

|Distance |Launch angle |Flight time|
|---|---|---|
|3 m |−7.0° |0.19 s|
|5 m |−0.6° |0.32 s|
|8 m |5.5° |0.53 s|
|10 m |9.1° |0.68 s|
|15 m |18.1° |1.09 s|
|20 m |31.3° |1.68 s|

Aim error is drawn from a normal distribution with a standard deviation of `1.6−1.2×skill` degrees, cut at two standard deviations. It is 1.6° at skill 0, 1.36° at 0.2 and 0.4° at 1.

### Burst and mark

A ball always bursts at its first contact and never bounces. The solid side does not move.

|What it meets |Effect on the other side|
|---|---|
|A resident |Head or body reaction below, a white patch 0.10 m across on the clothing, no damage points|
|The player |The same patch, a 0.10 s flinch of the upper body only, no camera shake, no loss of control|
|Ground, wall, door, tree or furniture |A round patch 0.12 m across, raised 0.006 m. Perception can hear a thud on a door|
|Window or car glass |A patch that slides 0.15 m in 20 s. Glass never breaks. The ball carries at most 0.5×0.08×16²=10.2 J|
|A moving car |A patch on the panel. The car is not slowed|
|Fort block or rolled ball |The block loses 1 of its 12 strength|
|Water |The ball is gone with a small splash|
|Another ball in flight |Both burst|

The burst is 14 lumps, which fall within 0.6 s, and 26 powder puffs, which fade over 2.0 s as in the packing clip and drift with the wind. Patches last 90 s on a person outdoors and 20 s indoors. On walls and ground they last until the snow there is under 0.005 m or 6 city hours have passed. The sound is a soft thud at 52 dB at 1 m, chosen.

Walls and closed glass stop the ball, so nobody behind them reacts.

### Practice

`skill` runs from 0 to 1 and comes from activity-proficiency under the name `snowball`. Until that item exists this item counts the player's hits, and `skill=0.2+0.6×(1−e^(−hits÷80))`, which is 0.20 at no hits, 0.58 at 80 and never above 0.80. Only hits on people who are playing, fort blocks or snowmen count. Residents have fixed skills: 0.2 under 13, 0.5 from 13 to 25 and 0.3 above that. All are chosen.

### How a person answers a snowball

Each contact is judged once, 0.40 s after it happens. The offence score is the sum of the rows that apply, cut to the range 0 to 100. All points are chosen.

|Input |Points|
|---|---|
|Base, for a stranger hit on the body |+42|
|Acquaintance, friend, close friend or partner, rival |−15, −35, −35, +20|
|Contact above 86 % of their height, which is the head |+20|
|Each earlier hit by the same thrower in the last 60 s while they were not playing |+20|
|Aged under 13, 13 to 19, 65 or over |−25, −15, +15|
|At work, on a call or carrying something with both hands |+10|
|Police officer or paramedic on duty |+25|
|A snowball session is running within 10 m |−15|
|Hot-headed |+15|
|Good humour, from 0 to 1 |−30×humour|
|A miss that passed within 1.5 m and was seen |−25|
|A child under 13 was hit by an adult stranger, judged by the parent within 15 m |+20|

Humour is `interest` from `character(id)` in `src/encounters.ts` until personality-traits provides warmth, when it becomes `clamp(interest+warmth÷100, 0, 1)`.

- **Under 25: play.** They laugh, start or join a session with the thrower and throw back.
- **25 to under 55: shrug it off.** They brush the snow away for 1.2 s, say one line and go on.
- **55 and over: take it as an attack.** The threat is handed to the owner named below.

These are the outcomes over the 1,000 resident numbers 100,000 to 100,999, computed from `character(id)`.

|Case |Play |Shrug |Attack|
|---|---|---|---|
|Stranger, first body hit, 42 |423 |577 |0|
|Stranger, first head hit, or second body hit, 62 |0 |752 |248|
|Stranger, third body hit, 82 |0 |104 |896|
|Friend, first body hit, 7 |1,000 |0 |0|
|Friend, third unwanted hit, 47 |257 |743 |0|
|Person of 65 or over, first body hit, 57 |0 |941 |59|
|Stranger carrying something, first body hit, 52 |104 |896 |0|
|Officer on duty, first body hit, 67 |0 |585 |415|

Alex, resident 100064, has humour 0.7375, so a first body hit scores 42−22.12=19.88 and Alex plays.

In a session, body hits score nothing. Each head hit adds 15 to an annoyance count that falls by 1 every 2 s. At 45 the person leaves with a line, and for 60 s the next hit counts as a second hit.

A reaction outranks ordinary walking and talking. It does not interrupt a person who is driving, riding, serving a customer, in a fight, down, or in custody. They get the patch and at most a line.

### The moment of answering

Times run from contact.

|Time |Play |Shrug |Attack|
|---|---|---|---|
|0 s |Patch, thud and flinch. Others can observe `hit` |Same |Same|
|0.40 s |Outcome is final and `answered` is sent. A laugh starts |A line starts |An angry line starts and the threat is handed over|
|0.70 s |They have turned to face the thrower |They look at the thrower for 0.6 s |They have turned to face the thrower|
|0.70 s onward |They pack, which takes 1.06 s at skill 0.3 |They brush snow off until 1.90 s |The reaction owner is in control|
|1.76 s |Arm cocked, held for 0.50 s so the player can see it |They walk on ||
|2.50 s |Their ball leaves the hand | ||

The last row is 0.40+0.30+1.06+0.50+0.24=2.50 s. Residents throw at 13 m/s, or 10 m/s under 13, with the same error rule. They aim at the chest and lead a moving target by half of the correct lead. They throw from 4 to 12 m, or 3 to 8 m under 13, and first move to a clear spot in that range at up to 3.0 m/s. They do not throw when a person who is not playing, a road with traffic or a window is within 1.0 m of the line.

After a throw they move 1 to 3 m sideways for 0.6 to 2.4 s and pack again. That gives one throw every 3.00 to 4.80 s, which is the move plus 0.60+1.06+0.50+0.24=2.40 s. All resident play values are chosen.

### Dodging

A resident can dodge when they are standing or walking and perception reports the thrower's `motion` to them. That needs a clear line within 55° of where they face, and a range of `4+36×light` m, about 14.9 m in the light of the checks. The `action` detail reaches only 3 m then, so it is not used. Perception's yaw 0 faces north and a resident's `a` of 0 faces south, so pass `a+π`, as `population.ts` does. If the arm was cocked in their view for at least 0.50 s, they start to move at release. Otherwise they notice the ball 0.25 s later. A sidestep moves the body 0.45 m in 0.30 s, so the flight must last at least 0.55 s unwarned, about 8 m, or 0.30 s warned, about 5 m.

If a dodge is possible, the chance is 0.45, or 0.60 under 20 and 0.25 at 65 and over, drawn once at release. All are chosen so that most throws still land. They step to the side with free ground. A dodge that works makes the throw a seen miss. The player dodges by moving.

### Taking it as an attack

fight-or-flight-response decides what the person then does. The call is `threaten(personId, {kind: 'miss', by, at, seen: true})`, a threat without damage. Until it is installed, this item calls a new public method, `Encounters.provoke(r, t)`. Like `strike`, it refuses a person who is `down` or unavailable, registers their body and requires it to be standing. Then it runs the private `respond` with `blow` false. The resident fights when their resolve is above 0.47 and their hits are below stamina minus 1, and otherwise runs. One who fights can hurt the player.

A snowball never causes damage points, an `Assault` incident, a charge or a police call, and never goes through `Connections.hit` or `Encounters.strike`.

### Joining in

A session has an ID, a kind, a centre and participants. It starts when a resident answers by playing, when the player builds or lies down with someone watching, or by the schedule under Coverage. Anyone within 20 m whose perception has reported its `motion` for 3.0 s is asked once.

`join=20+30×humour+tie+age−busy`. Tie is 30 for a friend or closer of any participant and 15 for an acquaintance. Age is 45 under 13, 20 from 13 to 19 and −15 at 65 and over. Busy is 20 if they are at work, on a call or carrying with both hands. They join at 50 or more. All are chosen.

When not busy, children and friends from 13 to 64 always reach 50, acquaintances do in 486 of the 1,000 cases, and adult strangers never do. A child under 10 also needs a guardian within 25 m who is not in a fight.

At most 8 people take part, including the player, chosen. Joiners run in at 3.0 m/s and keep 1.5 m apart. Each stays for a drawn 40 to 150 s, waves goodbye and returns to their plan. A session ends when fewer than 2 people are left for 10 s, the snow is gone, or a real fight, fire or emergency comes within 20 m.

In a fight, joiners throw at the player 30 % of the time and at the nearest other participant 70 %. At a snowman or fort they roll and bring balls. Beside an angel they fall back 2.5 m to the side of it. When it is snowing, 15 % of arriving children tip their heads back for 4 s first.

After a session of 30 s or more, the player and each resident participant gain 1 familiarity and 1 liking, at most once per person per city day, unless that person left annoyed. None of the fixed outcomes of `relationships.apply` means playing together. So this item writes a `relationship` change through the resident model's `commit`, reading the revisions and its next serial again each time. Gossip carries only the station shove story, so nobody else hears of a snowball.

### Rolling

Holding E past 0.35 s places a ball of radius 0.10 m in front of the feet, with both hands on it. The player then steers with the movement keys and E may be released. The ball rolls by its real circumference. A tap of E, a jump or running lets go within 0.25 s.

- Growth is `r²=r₀²+0.2×min(d, 0.15)×s`, with `r` and `d` in metres and `s` the distance rolled over untouched snow. The factor is chosen.
- Speed is `1.4−1.8×(r−0.10)` m/s, which is 1.4 at 0.10 m and 0.5 at the largest radius of 0.60 m.
- Mass is `350×4÷3×π×r³` kg.

|Radius |Mass |Distance and time in 0.05 m of snow|
|---|---|---|
|0.18 m, a head |8.6 kg |2.24 m, 1.7 s|
|0.25 m, a block |22.9 kg |5.25 m, 4.2 s|
|0.28 m, a middle |32.2 kg |6.84 m, 5.7 s|
|0.40 m, a base |93.8 kg |15.00 m, 14.2 s|
|0.60 m, the limit |316.7 kg |34.99 m, 44.9 s|

In 0.03 m of snow both are 5÷3 as large, and in 0.15 m or more a third. At 0.60 m the ball stops growing but still rolls. It strips the snow `1.2×r` wide, down to 0.005 m with ragged edges, and that ground gives nothing until it has snowed 0.03 m more. The crunch falls in pitch with size.

The ball stops at walls, trees, kerbs over 0.10 m, people and parked cars, and neither side is moved. It cannot be pushed up a slope above 25 %. Let go on a slope above 15 %, it rolls down at up to 3.0 m/s, people step out of its way, and it breaks if it meets something solid at more than 2.0 m/s. These limits are chosen.

### Lifting, stacking and snowmen

With empty hands, holding E on a resting ball for 0.35 s starts pushing it again. A tap lifts it if the radius is at most 0.30 m, which is 39.6 kg, and otherwise pats it smooth. Children lift up to 0.18 m radius. Lifting takes 0.90 s, and the carrier then walks at up to 1.2 m/s. E sets the ball down in 0.70 s where the crosshair points within 1.2 m. Left click heaves it instead: overhead, then free 0.60 s after the press, at 4.0 m/s and 30° upward. It lands about 3 m away and breaks. A person it lands on steps back 0.5 m, gets the snow patch, takes no damage, and scores 30 more offence.

A ball set on top of another sinks in by 0.04 to 0.06 m. It stays if its radius is at most 0.9 times the one below and its centre is within 0.10 m of the axis after a snap of up to 0.15 m, and otherwise rolls off. Two balls on a base make a snowman. With radii 0.40, 0.28 and 0.18 m the base is sunk 0.04 m, so its top is at 0.76 m, the middle spans 0.70 to 1.26 m and the head ends at 1.58 m.

The crosshair on a finished snowman gives "Pat snow". Each tap of E takes 0.70 s and adds one stage: two eyes and a mouth, then a nose of packed snow, then two twig arms if a tree stands within 15 m, then a smooth finish. A stage that is not possible is skipped. If the player holds an item no longer than 0.35 m, such as a carrot or a cap, E presses that real item in, and it can be taken back.

### Blocks and forts

With empty hands and the crosshair on a loose ball of radius 0.22 to 0.30 m, left click pats it for 0.90 s into a block 0.50 m long, 0.40 m deep and 0.33 m high. A block is lifted and set down like a ball. Set within 0.25 m of another block, it closes up to it in line, or at the player's facing angle if that is more than 30° off, so walls can turn. An upper block snaps to the half-block bond and needs at least half its length resting on blocks below. A wall is at most 4 rows, 1.32 m, chosen.

A useful fort is 3 rows of 5, 4 and 5 blocks, 2.5 m long and 0.99 m high. It takes one person at least 14×(4.2+2.5)=94 s.

Blocks and balls are solid to people, balls and vehicles. Each one needs a physics body and an entry in a `Bounds` set of `src/physics.ts`, because walking and navigation read `Physics.blocked`, not the bodies. A resident who is playing prefers a spot within 0.8 m behind a wall that is on the line to their nearest opponent, and throws over it. The game has no crouch control, so the player shelters by standing close behind.

### Breaking

A block or resting ball has 12 strength. A snowball takes 1, a punch 6, and a kick, a landing body or a heaved ball 12. A vehicle touching it at 1.0 m/s or more takes all of it and loses 0.3 m/s. A solid block would stop the car, so sweep the car's box in `beforeStep`, remove the block before contact and apply the loss as an impulse. At 0 it breaks into 5 lumps and powder, which vanish within 60 s. Pieces that lose their support fall and break if they drop more than 0.30 m.

A blow to a snowman at head height knocks off the head at contact. The middle follows after 0.80 s, everything is at rest 1.2 s after contact, and the base stays. Items pressed into it drop intact. Breaking something a resident built in the last 30 minutes scores as a body hit for each builder within 20 m, with +20 if a child built it.

### Snow angel

When the player looks up to a camera pitch of −0.30 rad or less on usable soft snow and aims at nothing else, E means "Fall back". A held snowball is dropped.

|Time from pressing E |What happens|
|---|---|
|0 s |The arms begin to rise|
|0.25 s |The straight body starts to lean|
|0.45 s |The fall is final. Before this, any movement key returns the body upright in 0.25 s|
|1.00 s |The back meets the snow. `angel-contact` is sent, with a muffled thump and powder that clears in 0.55 s|
|1.25 s |Still. The camera has moved to a pitch of 0.90 rad by 1.80 s unless the player moves the mouse|

The first 0.25 s is chosen and the rest is counted.

Holding A or D sweeps. One full sweep takes 1.2 s: arms from 15° to 95° from the body and back, legs from 4° to 28° and back. On release the limbs stop within 0.15 s. The print is exactly what the limbs have covered, so half a sweep leaves half an angel.

W, S or Space gets up in 1.30 s, chosen: sitting up at 0.50 s, stepping out past the feet, and standing clear when control returns. A blow other than a snowball, a vehicle within 6 m closing at over 2 m/s, or a fire within 5 m also starts it.

The print needs a free area 2.4 m wide and 2.8 m long behind the player, a slope of 12 % or less and no other print or object in it, or the offer is absent. Residents use the same rules and times.

### Prints that fill and melt

A print starts as deep as the snow, up to 0.12 m, and loses the depth of new snow that falls. With wind above 6 m/s and `q` under 0.6 it also loses 0.01 m an hour, chosen. Its edges soften over the same time, and it gets shallower when the surrounding snow does. It is removed when it is under 0.005 m or the snow around it is under 0.01 m.

The radius of a ball, or each half dimension of a block, shrinks by `1.0 mm×T` an hour above 0 °C, plus 2 mm for each millimetre of rain. A piece is removed when it reaches 40 % of its first size, so at 5 °C a head of 0.18 m goes after 0.108÷0.005=21.6 h and a base of 0.40 m after 48 h. Both rates are chosen. Loss is summed over the whole interval from the segments of `between` and from `effectiveTotals`, so being away changes nothing.

### Catching flakes

When snow is falling and the player is under open sky, stands still, has empty hands or snowballs only, and looks up to −0.30 rad or less for 0.35 s, the head tips back by 38° over 0.45 s, the mouth opens and the tongue comes out. It ends in 0.25 s when the camera drops below −0.24 rad or the player moves.

One close flake at a time drifts down over the last 0.60 m in 0.50 s and lands on the tongue, a cheek or an eyelash. The mean gap is `2.2÷snow` seconds, where `snow` is the environment's strength, raised to 0.27 when lower because it fades through 0 at each end of a snowfall. That gives 8.1 s in the lightest flurry and 2.2 s in heavy snow. Gaps are drawn between 0.5 and 1.5 times the mean. The flake melts in 0.40 s with a tiny tick. After the third the character smiles. The values are chosen.

## States and edge cases

The player's act is one of `none`, `packing`, `holding`, `throwing`, `rolling`, `lifting`, `carrying`, `patting`, `falling`, `lying`, `rising` and `tasting`. Only one can run. Each is held by a player-activity-state token and ends with it.

- **Interruption.** Being hit hard, arrested, run over or teleported, opening the full-screen map or starting fast travel cancels the act in the same step. A snowball burst does so only while packing. A carried ball is set down, and a pushed ball and any print stay.
- **Snow changes.** If the snow is gone when the hands reach it, they come up empty.
- **Indoors.** No scoop, roll, angel or flake offer exists under a roof. A ball may be thrown indoors and leaves a wet patch that dries in 120 s.
- **Floors.** Each session is on one level.
- **Roads.** The player can scoop on a snowy road, and a pushed ball does not grow over bare asphalt. Residents never choose a spot on a road, and children stay 5 m from one.
- **Property.** Residents build on their own lawn or on public ground.
- **Weather.** Scheduled sessions stop below −12 °C, in rain, and in wind above 12 m/s.
- **No snow.** Under 0.01 m there is no offer and no per-frame work, except that remaining pieces melt.
- **Saved.** The hit count, and every piece and print with its position, size, builder, strength, pressed-in item IDs and last update instant. At most 200 pieces made by the player, 200 by residents and 60 prints are kept, and the oldest off-screen one goes first. inventory-and-ownership keeps pressed-in items.
- **Not saved.** Sessions, balls in flight, carried snowballs and annoyance counts. On loading, a pushed or carried ball rests where it was.
- **Damaged save.** A record that fails its bounds check is dropped on its own and reported once. `accepts` checks only the outer shape, because refusing there loses the whole save.
- **Start fails part way.** If a texture or sound does not load, the item starts with plain white or silence and reports it. `setup` must catch this itself, because an error or a missing required service there stops every feature and the map. An error in `update` releases only this feature and those that require it.
- **Stop and restart.** Stopping cancels acts, returns residents to their plans, removes offers, listeners, meshes and sounds, and keeps the save. A load that finishes for an earlier start is disposed of.
- **A participant leaves.** A resident who is unloaded, dies or is taken over by another owner leaves the session at once.

## Interfaces

Code goes in `src/things/hobby-winter-play/`, with the pure formulas in `rules.ts` and the entry in `thing.ts`. Blender sources go in `tools/things/hobby-winter-play/` and exported assets in `public/assets/things/hobby-winter-play/`.

The feature requires only installed items: `physics-and-ragdoll`, `interaction-arbitration`, `player-activity-state`, `character-animation`, `resident-model`, `relationships`, `perception`, `navigation`, `environment-state`, `weather-system`, `surface-weather-layer`, `game-clock`, `inventory-and-ownership`, `audio-system`, `material-library` and `save-state`.

### What this item provides

The service is `hobby-winter-play`, version 1.

- `snowAt(x, y, z)` returns `{depthM, soft, celsius, q, source}`.
- `sessions()` lists running sessions with ID, kind, centre and participants.
- `start(kind, place, people, options)` starts a session and returns its ID or a refusal of `unknown-kind`, `no-snow`, `too-cold`, `no-space`, `nobody` or `full`. `kind` is `fight`, `snowman`, `fort` or `angels`. `options` may raise the limit of 8 to 24 and set a duration. event-first-snow uses this for its fights on the Village Green.
- `invite(sessionId, personId)` and `leave(sessionId, personId, reason)`. outings-with-friends uses the first.
- `answer(personId, contact)` runs the offence decision without moving anyone.
- `pieces(bounds)` and `prints(bounds)` return what stands there.
- `clear(bounds, owner)` breaks or removes pieces and prints. snow-clearing calls it before a plough passes.
- `subscribe(listener)` delivers `scooped`, `ready`, `thrown`, `burst`, `hit`, `answered`, `dodged`, `joined`, `left`, `session-started`, `session-ended`, `rolled`, `set`, `patted`, `broken`, `angel-contact`, `angel-finished` and `flake`. Each comes once, with the instant, place and people.

For one hit that is returned, the order is `scooped`, `ready`, `thrown`, `burst`, `hit`, `answered`, `session-started`, `joined`, then the resident's `scooped`, `ready` and `thrown`. For a dodge it is `thrown`, `dodged`, `burst`. Listeners run after the frame's own work, and one that throws is reported and skipped.

### What it uses, and what stands in until it exists

|Dependency |What is used |Until it is built|
|---|---|---|
|snow-cover-accumulation, wishlist only |Hook needed: depth of snow at a point, and `disturb(shape, depthM)` to remove or press it down |`surface-weather-layer.sample(hit)` gives `snowDepthM`, or null for a face it does not know, which counts as no snow. Its `contribute` can lower the depth, but in 0.5 m cells, and only the nearest 24 changed cells are drawn. So this item keeps and draws rolled snow in its own grid of 0.25 m cells|
|footprints-and-tracks, wishlist only |Hook needed: a print with an outline, depth and instant that fills with the others |This item draws and saves angel prints itself. `trail` in `src/main.ts` draws no footprints while snow lies|
|activity-proficiency, wishlist only |Hook needed: read a 0 to 1 level for `snowball` and add practice |The hit count and fixed resident skills above. That item covers non-physical skills, so the owner of a throwing level must be agreed first|
|weather-system, built |`current()`, `between(from, through)` for past temperature and wind, and `effectiveTotals(from, through, snapshotOverrides())` for new snow and rain. `totals` ignores weather the player has set |None needed|
|environment-state, built |Precipitation, `snow` strength, `celsius`, wind and exposure through `at()` |None needed|
|personality-traits |`modifiers(id).warmth` and `has(id, 'hot-headed')` |Humour from `character(id)`, and nobody is hot-headed|
|fight-or-flight-response |`threaten` |`Encounters.provoke`, added by this item|
|moods-and-emotions |`feel(id, 'played', …)` and `feel(id, 'pelted', …)`. Neither is in its event table, so both return `unknown` until added there |Skipped|
|children-and-toddlers |Child bodies, reach and guardians |The game draws no children, so an adult body stands in, uses the child's rules and is reported|
|player-hit-reactions |The thrown-object flinch, with no stagger |An upper-body layer of 0.10 s|

`Rest` in sitting-leaning-lying-poses refuses snow deeper than 0.05 m and has no falling or sweeping, so this item owns the angel pose. When `HeldUse` in held-item-use exists, this item registers the family `snowball` there.

### Who decides

- **`snowballs`**, a separate wishlist item, later takes over the player's pack, throw, burst and mark through the same events, and calls this item's `answer`. Until then this item ships them.
- **`throw-objects`** later takes over aiming and must keep the times above.
- **Key E** uses `policy {duration: 0.35, on: 'crossing', tap: true}`. `begin` starts the motion and the activity token and returns `pending`. A `release` before 0.35 s reports `commit` for a snowball, and `hold` with `crossed` true reports it for rolling. Until then the provider must return the identical offer every tick, or the arbiter cancels the press.
- **Left click** is offered for the held item only. The load is `{owner: 'hobby-winter-play', id: 'snowball', kind: 'prop', hands: 1}`, with its owner registered through `activity.register`, so fists are not offered. A primary offer placed in the world never wins, so patting a loose ball is a `self` offer for `fists` with a higher priority than the punch.
- **Labels** go through localized-text-system.

### Existing code that changes

|Code |Change|
|---|---|
|`src/encounters.ts` |Add `provoke(r, t)`. `strike`, `vehicleHit` and the shipped tests keep their behaviour|
|`src/crowd.ts` |`crowd.guidance` already sets a resident's position, heading and walk phase, and `navigation.guide` walks them. Add an optional pose, and hide the seated copy of a guided person. Add the `guests` hook that `design/specs/personal-records.md` describes, unless it is there. Rows written to `crowd.selected` are lost, because `Crowd.find` copies them every 0.228 s|
|`src/main.ts` |Add snowballs and carried pieces to the `hands` chain in `controls.reconcile`, which otherwise clears them. Filter movement after `city.propMotion` for rolling, carrying and lying. `city.propHands` and `city.propMotion` belong to held-props-and-grips, so do not replace them. Expose `walk.snowplay` under `?qa` on localhost|
|`src/camera.ts` |No change. A pitch of 0.90 is inside the limits of −0.38 to 1.23|

These tests must still pass: `encounters`, `city-life`, `interaction-arbitration`, `player-activity-state`, `feature-modules` and `relationships`, each `tests/NAME.test.mjs`.

When a `fight` action lands or misses, this item tests a 0.15 m sphere 0.9 m in front of the chest against its own pieces. A punch that touches no resident or wall ends as a failure, so it must listen for both results.

### Test controls

`walk.snowplay` exists only with `?qa` on localhost. Milestone 1 delivers `reset()`, `snow(depthM, celsius, strength)`, `draws(values)`, `equip(count)`, `skill(value)`, `camera(eye, target, fov)`, `playerCamera()`, `shot()`, `events()`, `stats()` and `fail(stage)`. Milestone 2 adds `audit(rows)`, the `crowd.guests` hook and `person(id, {x, z, yaw, age, humour, resolve, hotHeaded, hits, guardian, stage, busy, duty, skill, playing})`. Milestone 4 adds `piece(kind, x, z, yaw, size)`. Milestone 5 adds `join(rows)`. Milestone 6 adds `elapse(hours, celsius, snowCm, rainMm, windMs)`. Milestone 7 adds `schedule(date, hour)`.

`snow` replaces only what this item reads and makes rolled ground fresh again, and `snow()` with no values returns to the world's own. `person` brings that resident to the point through `guests`, wherever they were, and holds them until they answer. `humour` and `resolve` replace the values of `character(id)`, also in `provoke`. `hits` sets how many earlier hits count, and `playing: false` keeps them out of a session. `draws` replaces the random source in order, with 0.5 after the list ends. A draw of 0.5 means no aim error.

## Coverage

The player can play wherever `snowAt` meets the thresholds, on the whole map.

### Places with room

A play site is a point on an 8 m grid whose 6 m circle, sampled every 1 m, is all cover code 1 (lawn). It has no building outline or tree within 6 m, and slopes at most 12 % across the circle in four directions. A script applied that rule to `public/assets/campus.json`, `cover.bin` and `ground.bin` and found 41,727 sites, at least one in each of the 141 tiles of 256 m. The builder also rejects a site whose finished surface is not lawn.

### Residents' own sessions

For each tile and each city hour from 08:00 to 20:00 with at least 0.03 m of snow, one draw decides whether a session starts. The chance is 0.04, times 2 at weekends and on holidays, times 2.5 when 2 cm or more fell in the last 24 hours, so it runs from 0.04 to 0.20. All are chosen.

A draw is the first number from `random(h)` in `src/geo.ts`, where `h` is the 32-bit FNV-1a hash of the text. The texts are `hobby-winter-play|session|DATE|HOUR|TILE`, and the same with `kind` or `site` in place of `session`. The kinds are fight 0.40, snowman 0.35, fort 0.15 and angels 0.10, in that order. The site is the draw times the number of sites in the tile, rounded down, counting west to east and then north to south.

For Friday 15 January 2027 at 17:00 with fresh snow the chance is 0.04×2.5=0.10. The script gives 15 of 141 tiles: `-7_0 -5_-4 -5_4 -3_-1 -2_5 -1_-3 0_-4 0_0 0_5 1_0 2_3 3_-2 4_-2 5_1 5_4`. Tile `0_0` has a snowman at (56, 32) and tile `2_3` a fight at (656, 992).

People come from residents already out within 80 m of the site, families and friends first. If fewer than 2 suitable people are there, the session does not start. The nearest 2 sessions and 12 residents are fully simulated. Others within 400 m are advanced once a second without separate balls, and beyond that only their result is recorded.

### Snowmen on lawns

After each snowfall of 3 cm or more, each house has a chance of 0.04 to have a snowman within 10 m of its walls the next day. The chance is chosen. The map has 949 blocks of kind `house`, `detached`, `semidetached_house` or `terrace`. A spot is a whole-metre point within 10 m of the walls, with lawn to 1.5 m and no trunk or building within 1.5 m. All 949 have one. The text `hobby-winter-play|yard|DATE|BLOCK` decides, and `yard-site` in place of `yard` picks the spot, in the order used for sites. The script gives 36 snowmen in 25 tiles for 15 January 2027.

### Variety

6 body proportions, 8 faces, 5 kinds of arms including none, and 10 dressings give 2,400 combinations. 30 % have plain eyes, mouth and twig arms, and 10 % are unfinished. Forts are a straight wall 50 %, a corner 30 % and a ring with a gap 20 %.

## Art direction

- **Snowball.** Uneven, with finger dents and loose crumbs, recognisable in the hand at 6 m.
- **Rolled ball.** Wound layers, a flat foot, and bits of grass from thin snow.
- **Block.** Edges rounded by about 0.03 m, palm marks and uneven snow-filled joints, never like white brick.
- **Print.** A real hollow with a raised, broken rim up to 0.03 m high and fine fan lines from the sleeves. Today's drawn snow has no height, so this item's snow rises from the ground to the snow depth over the last 0.30 m before the rim, with no hard outer edge.
- **People.** After lying down, snow clings to the back, hair and legs and fades over 60 s.
- **Colour.** Snow uses sRGB (236, 240, 245) at a roughness of 0.85, pressed snow (222, 229, 238) at 0.65 and slush (186, 193, 200) at 0.35. All are chosen.
- **Sound.** Four variants each of scoop, squeeze, throw, burst, wet burst, set-down and collapse, two rolling loops and one body fall, made through sound-asset-pipeline.

All meshes come from one Blender script and share one atlas of base colour, normal and packed roughness, each 1024×1024 in KTX2 with UASTC at 1 byte per pixel. With mipmaps that is 3×1.398=4.19 MB. Its 16 cells of 256 px hold 6 snow surfaces, 4 marks, 3 powder sprites, twig, pebble and flake.

|Part |Triangles each |Worst case at once |Triangles|
|---|---|---|---|
|Rolled ball |720 |300 |216,000|
|Block |300 |100 |30,000|
|Arms and dressings of a snowman |240 |80 |19,200|
|Snowball in a hand or in flight |180 |40 |7,200|
|Angel print |1,800 |20 |36,000|
|Marks |32 |200 |6,400|
|Lumps and powder |4 |480 |1,920|
|Total | | |316,720|

Each row is one instanced draw, so there are 7 in the main view and 3 more for shadows of balls, blocks and dressings. The budget is 10 draw calls, 320,000 triangles in the main view, 4.2 MB of texture and 0.6 MB of downloads. It is chosen and not timed. The builder must first measure today's frame at G, and lower the counts if it leaves no room.

Every piece in the loaded area is drawn in full at all distances, including from the fast-travel flight.

Render the snowman beside `public/assets/campus-bench.glb` on the same lawn in the Snow setting.

## Milestones

```json
[
  {"title":"Pack a snowball and throw it","goal":"The player can scoop, pack, carry, cock and throw snowballs that burst and leave marks on anything they meet, with sounds, the practice rule and the walk.snowplay test controls."},
  {"title":"People answer a snowball","goal":"A resident who is hit throws back, dodges, shrugs it off or takes it as an attack, with no damage or police incident."},
  {"title":"Snow angels and catching flakes","goal":"The player can catch falling flakes, fall back into fresh snow, sweep an angel, get up and leave a real hollow in the snow."},
  {"title":"Roll snow, build snowmen and forts","goal":"Balls grow as they are pushed, become snowmen, blocks and walls that stop snowballs, and break under blows and vehicles."},
  {"title":"Friends and children join in","goal":"Up to eight people who see the play run in, throw, build or lie down, use forts for cover and say goodbye."},
  {"title":"Snow play lasts, fills and melts","goal":"Pieces and prints persist across a reload, fill with new snow, melt with elapsed city time, and survive restarts and damaged saves."},
  {"title":"Winter play across the map","goal":"Scheduled resident sessions and lawn snowmen appear at the stated rates on every tile, looking equal at every distance and within the performance budget."}
]
```

## Acceptance checks

### Common setup

- Use the capture harness with `?qa` at 960×540 and a device scale of 1. Set the case fields `when: '2027-01-15T17:03:00-05:00'`, which is the instant 1800050580000, `seed: 12345` and `sky: 'Snow'`. The harness replaces the clock, the random source and `fetch`. Replacing `Date.now` alone does not set the game's date.
- Wait for `walk.things.ready` and the `ready` class on the body. Then call `walk.freeze()`, await `walk.streaming.drain()`, and call `walk.clockQA.pin(1800050580000, 'Snow')`, `walk.snowplay.reset()` and `walk.snowplay.snow(0.05, -3, 1)`. Advance only with `walk.update(1/60)`. City time stands still while pinned, so all times here are update time, and one frame is 0.017 s. The sun is 0.5° high.
- **Place G, Village Green:** `walk.go(-494, -111, 0, 0.17)`. The ground is 2.96 m high and the player looks north. The map data show grass, no trunk within 16 m and no building or slope above 12 % within 14 m.
- **Alex, from milestone 2:** `person(100064, {x: -494, z: -119, yaw: 0, skill: 0.3, age: 20, stage: 'stranger', hotHeaded: false})` puts resident 100064 on grass at 3.29 m, 8 m in front of the player and facing them. A resident's yaw 0 faces south, and the player's faces north. "Alex at 10 m" is z −121, at 3.37 m, and "Alex at 5 m" is z −116, at 3.17 m. Today Alex stands only at a fixed place in the Arts Quad, about 560 m away, so this needs the `guests` hook. `walk.residents.pin()` does not hold residents. Run one `walk.update` of 0.25 s and require Alex in `walk.city.crowd.selected`.
- **Wide view W:** `camera([-484, 5.7, -105], [-494, 4.0, -115], 60)`. It does not follow the player's aim.
- **Aim** means `walk.chase.place(0, p)`, with `p` set so that the crosshair ray meets the named point.
- Unless a check says otherwise, the player's skill is 0.2 and `draws([])` is in force, so there is no aim error.

No check has been run. Whoever runs one first must confirm the setup, and that the ground at G is drawn white, because `snow` does not change the drawn ground.

1. **Milestone 1, normal view.** At G, call `walk.chase.place(0, 1.0)`. The crosshair ray meets level ground 1.44 m ahead, so expect the label "Scoop snow". At 0.80 it lands 2.25 m ahead, so expect none. Back at 1.0, tap E at 0 s for 0.10 s. Expect `scooped` at 0.30 s and `ready` at 1.10 s, each within 2 frames. Aim at the point 8 m north and 1.2 m above the ground, and click for 0.05 s at 1.50 s. Expect `thrown` at 1.74 s and the ball passing the point 0.53 s later, within 0.05 s and 0.10 m.
2. **Milestone 1, wide view.** From W, repeat check 1 and capture every 0.10 s from 0 to 4 s. The bend, two squeezes, raised arm, flying ball and burst must each be visible. The powder must be gone 2.0 s after the burst.
3. **Milestone 1, edges of packing.** With `snow(0.05, T, 1)` at T = −15, −9, −3 and 3 expect `ready` at 1.90, 1.50, 1.10 and 1.10 s. At −15 a thrown ball must turn to powder 0.40 s after release. Expect no offer at a depth of 0.009 m and one at 0.010 m. Start running at 0.60 s and expect no ball.
4. **Milestone 1, edges of throwing.** Call `equip(9)`, tap E and expect the stock to stay at 9. Hold the click for 2.0 s and expect `thrown` at 2.12 s and 8 balls left. Cock, press E and expect no throw and still 8. Aim at the sky and expect a launch at 41.0°, within 0.3°. Click twice 0.60 s apart. Buffering opens at 0.84−0.20=0.64 s, so the second click must be ignored. Click twice 0.70 s apart and expect a second throw.
5. **Milestone 1, contacts.** Throw one ball each at the ground, a tree trunk, a building wall, a window and a parked car in the nearest places that have them. Each must burst once and leave one mark of the stated size, no glass may break, and the car may not move. Money, incidents and damage values must not change.
6. **Milestone 2, normal view of a return.** At G with Alex at 8 m, call `equip(1)`, aim at the chest, click for 0.05 s at 0 s and stand still. Expect `thrown` at 0.24 s, `hit` at 0.24+0.53=0.77 s, `answered` with `play` and a score of 19.88 at 1.17 s, and Alex's own `thrown` at 0.77+2.50=3.27 s, each within 3 frames. Alex's ball must hit the player at 3.27+0.66=3.93 s, within 0.08 s. The player must keep control throughout.
7. **Milestone 2, wide view of three answers.** From W, run check 6 three times with `humour` forced to 0.7375, 0.20 and 0, and `hits` to 0, 0 and 1. The scores are 19.88, 42−6=36 and 42+20=62, so expect play, shrug and attack. A reviewer who has not read this spec must match the W captures at 2.0 s to the three names.
8. **Milestone 2, audit.** Run `audit` over residents 100,000 to 100,999 for the eight rows of the outcome table. Expect its 24 numbers exactly. A rival, hot-headed officer of 65 hit on the head for the sixth time must score 100.
9. **Milestone 2, dodge.** With Alex at 10 m the flight is 0.68 s. Force the dodge draw to 0.10 and click quickly. That is over 0.55 s, so expect `dodged` and a sidestep of 0.45 m, within 0.03 m. Force 0.90 and expect a hit. At 5 m the flight is 0.32 s, so with a draw of 0.10 a quick click must hit. A click held for 0.80 s must be dodged, because the arm is in view for 0.68 s and a warned dodge needs 0.30 s. Turn Alex 60° away at 10 m and expect no dodge.
10. **Milestone 2, taken as an attack.** Place Alex at 8 m with `hits: 2` and `playing: false` added to the setup call, and hit Alex once on the body. The score is 42+2×20−22.12=59.88. Expect `attack`, exactly one hand-over, no `Assault` incident, no fine and Alex's damage points unchanged. Without fight-or-flight-response Alex's mode must be `fight`, because resolve 0.5668 is above 0.47. Reset, repeat with `resolve: 0.30` and expect the mode `run`.
11. **Milestone 3, normal view of an angel.** At G, call `walk.chase.place(0, -0.34)`. Expect the label "Fall back". Tap E at 0 s. Expect `angel-contact` at 1.00 s and stillness at 1.25 s, within 2 frames. Hold A from 1.50 to 3.90 s, which is 2.40÷1.2=2 full sweeps. Press W at 4.20 s and expect control at 5.50 s. The player must stand outside the print, which must show a head, a body, two arm fans to 95° and two leg fans to 28°.
12. **Milestone 3, wide view.** From W, record check 11 with the camera target at (−494, 3.0, −111). The body must stay straight during the fall. From 1.5 m above, the hollow's shading must turn when the sun is moved.
13. **Milestone 3, edges.** Tap E to fall and press a movement key 0.40 s later. Expect the body upright and no print. Fall again, press it at 0.50 s and expect the fall to go on. Once still, hold A for 0.30 s and expect the arms' print to reach 55°, within 5°, which is half of the way from 15° to 95°. Expect no offer at a depth of 0.039 m, on paving, or with a wall 1.0 m behind the player.
14. **Milestone 3, flakes.** At G with a pitch of −0.34 and strength 1, stand still. The head must start back at 0.35 s and arrive at 38° by 0.80 s. With all draws at 0.5 the gap is 2.2 s, and with strength 0.27 it is 8.15 s, within 2 frames. After the third flake the character smiles. Step sideways and expect the head level in 0.25 s. With snowfall stopped, or indoors, nothing may happen.
15. **Milestone 4, normal view of a snowman.** At G, hold E on the snow for 0.50 s and push the ball once round a rectangle 6.5 m north to south and 1.0 m east to west, starting and ending at G in the middle of a long side. That is 2×(6.5+1.0)=15.00 m of fresh snow. Expect a radius of 0.40 m and 14.2 s of pushing, within 2 %. Call `snow` again before each other ball. Start them 8.0 m and 3.5 m south of the base and push north, for 0.28 m after 6.84 m and 0.18 m after 2.24 m. Lift and set both. The top must be at 1.58 m, within 0.03 m. Pat three times and expect a face, a nose and a smooth finish, with no arms because no tree is within 15 m. The base cannot be lifted.
16. **Milestone 4, wide view of a fort.** With `piece`, place 5, 4 and 5 blocks in rows from (−496.5, −113) to (−494, −113). From W the wall must be 2.50 m long and 0.99 m high, within 0.03 m, with bonded joints. Throw 12 balls at one top block and expect it to break at the twelfth and not before. A ball aimed through the wall 0.5 m above the ground must burst on it. Then place a loose ball of 0.25 m, left click it with empty hands and expect a block 0.90 s later.
17. **Milestone 4, breaking and edges.** Punch the snowman at the head. The head must leave at contact, everything must rest 1.2 s later, within 0.1 s, and the base must stand. Drive a car into a fort at 5 m/s. Each touched block must break and slow the car by 0.3 m/s. Place a ball of 0.40 m on one of 0.28 m and expect it to roll off. Roll over the same strip twice and expect no growth the second time. At −10 °C a rolled ball must fall apart by 0.3 m.
18. **Milestone 5, normal view of joining.** At G with Alex playing at 8 m, use `join` to place a child of 9 with a guardian at 15 m, a friend, an acquaintance and a stranger, all of humour 0.6 and watching from 12 m. The scores are 20+18+45=83, 20+18+30=68, 20+18+15=53 and 38. After 3.0 s the first three must join and the stranger must not. Repeat without the guardian and expect the child to stay out.
19. **Milestone 5, wide view.** From W, record a fight of 8 people for 60 s with seeds 1, 2 and 3. No two may stand within 0.5 m of each other for more than 0.5 s, or walk through blocks. Each must throw 8 to 20 times, from 60÷3.0=20 at most and 60÷4.8=12 less time spent walking in. A ninth person must be refused.
20. **Milestone 5, edges.** End the session by walking 60 m away, by making it rain, and by starting a real fight 10 m away. In each run every resident must return to their plan within 30 s, with nothing left in `stats()`. A session of 40 s must add 1 familiarity and 1 liking once, and a second one that day nothing.
21. **Milestone 6, normal view after time.** Build the snowman of check 15 and the angel of check 11, call `walk.things.flush()` and reload. The pin and the `snow` values are lost, so repeat the common setup without `reset`. Expect both in the same places to 0.01 m. Call `elapse(0.68, -3, 2.5, 0, 0)`. The angel must be 0.05−0.025=0.025 m deep with softer edges. Call it again and expect no angel.
22. **Milestone 6, wide view of melting.** From W, call `elapse(12, 5, 0, 0, 0)` on the snowman. Each radius loses 12×5=60 mm, so expect 0.34, 0.22 and 0.12 m, within 0.002 m, still stacked without gaps. After another 9.5 h the head must remain at 0.0725 m, and after 0.2 h more it must be gone, because 21.7×5=108.5 mm is more than 108 mm.
23. **Milestone 6, edges.** Save with one record given a radius of −1 and expect only that one to be dropped. Add 201 player pieces and expect the oldest off-screen one to go. Stop the feature during a throw, a roll, a fall and a session, start it again and expect no leftover offer, sound or pose. With `fail('texture')` expect a playable game with white snow pieces. With `fail('update')`, which throws once in this feature's `update`, expect only this feature to stop, every act and guest to be released and the game to go on.
24. **Milestone 7, coverage in the normal view.** Call `schedule('2027-01-15', 17)` with fresh snow and expect the 15 tiles printed under Coverage. Visit the snowman with `walk.go(56, 40, 0, 0.17)` and the fight with `walk.go(656, 1000, 0, 0.17)`. Use `guests` to put 4 residents within 80 m of each, because the session does not start with fewer than 2. Then repeat checks 1 and 11 at (53, 33) in the Arts Quad, (497, 418) in Waterloo Park, (1113, −446) on the WLU Quad and (−852, −928) in Ira G. Needles Park, all open grass by the map data.
25. **Milestone 7, wide view of lawns.** For 15 January 2027 expect 36 lawn snowmen in 25 tiles, the first in block order at (182, 768), beside house 155037275. View it from (175.6, ground + 4, 761.6), which no building or tree blocks in the map data. None may overlap a wall, path, driveway or tree. A spot that later lot data rejects is listed, not failed.
26. **Milestone 7, full detail everywhere.** Capture a snowman, a fort and an angel at G from 5, 40, 150 and 400 m and from the first held height of the fast-travel flight, once as the game draws them and once with level-of-detail forced to full. Every colour channel must differ by at most 1 of 255. Differences also present with this feature off do not count.
27. **Milestone 7, performance.** The limits here are chosen. At G from the player camera, read `walk.info()` straight after `walk.render()`, first with no pieces and no session, then with 300 balls, 100 blocks, 20 prints and 8 people in a fight. The difference must be at most 10 calls and 320,000 triangles without the shadow pass, plus the 8 people's own cost. Step 600 frames with the fight and without. The summed update time may differ by at most 300 ms. With no snow it may differ by at most 12 ms, with no extra draw.
28. **Milestone 7, blind review.** Record 10 clips of 8 s from G and W: two each of a returned throw, a shrug, an attack, a snow angel and a fort being built. Shuffle them with seed 12,345. A reviewing agent that has not read this spec must match at least 8 of 10 to the five names.

## Out of scope

- Snow falling, building up, drifting and melting on the ground: snowfall-rendering, snow-cover-accumulation and surface-weather-layer.
- Ordinary footprints: footprints-and-tracks. Throwing other objects: throw-objects.
- Slipping: ice-and-snow-footing. Skating, tobogganing and skiing: sport-tobogganing and winter-recreation-actions.
- What a person does after taking offence: fight-or-flight-response and resident-combat-behaviour. Drivers' answers: the driver items.
- Children's bodies and voices: children-and-toddlers. Winter clothes: winter-outerwear.
- The first snowfall as an event: event-first-snow, which uses `start`.
- Clearing snow: snow-clearing. Dogs chasing snowballs: dog-behaviour, which can subscribe to `thrown`.
