# Carrying and dragging people and animals

## Summary

The player can move a living body with their own. They can drag an unconscious person by the arms, put an injured friend's arm over their shoulder and walk them along, hold a small dog or cat in their arms, and lift a child onto their shoulders when the child's guardian agrees.

Holding E for 400 ms on the body picks it up in all four cases. A tap of E keeps its present meaning. While the player carries, E puts the body down with care and Space lets go at once.

A heavy person drags slowly. A dog that does not want to be held squirms, growls and then bites. Its owner calls out, follows and may fight for it. People who see the player hauling a body away report it.

## References

I read code, data and web pages. I did not run the game, a browser or Blender, and I did not play or time any video. The arithmetic was done in Node from the formulas and the map data. Numbers without a source are marked "chosen" and still need to be felt in play.

### Games

|Source|What it shows|What we take|
|---|---|---|
|[Red Dead Redemption 2, Wikipedia](https://en.wikipedia.org/wiki/Red_Dead_Redemption_2), revision 1392711065|"When the player commits a crime, witnesses alert the law; the player can stop them to avoid repercussions."|A report takes time and can be stopped.|
|[Hitman (2016), Wikipedia](https://en.wikipedia.org/wiki/Hitman_(2016_video_game)), revision 1390088060|"Agent 47 can hide the bodies of incapacitated individuals and other evidence to avoid alerting other NPCs."|Others react when they see a body.|
|The Death Stranding slip clip recorded in [held props](held-props-and-grips.md)|A load moves for 0.10 s and settles for 0.50 s.|A squirm takes 100 ms to begin and 500 ms to settle.|

No page I could open gives timings for these carries. Check 26 therefore asks somebody who can play video to compare the motion with footage.

### People and animals

|Source|Fact|Use|
|---|---|---|
|[Fireman's carry, Wikipedia](https://en.wikipedia.org/wiki/Fireman%27s_carry), edited 5 August 2025|"Dragging by the feet can cause head injuries due to the victim's head bouncing on the floor."|We drag head first.|
|CCOHS pushing and pulling, revised 20 December 2022, recorded in [grapple and holds](grapple-and-holds.md)|A person should not pull more than about 225 N with the whole body, or 110 N with the arms stretched out.|An adult needs more, so dragging is slow and tiring.|
|CDC growth charts for [weight](https://www.cdc.gov/growthcharts/data/zscore/wtage.csv) and [height](https://www.cdc.gov/growthcharts/data/zscore/statage.csv)|Median boys and girls: 12.7 and 12.1 kg at 2 years, 20.8 and 20.3 kg at 6, 25.75 and 25.76 kg at 8, 32.1 and 33.1 kg at 10. Heights at 6: 115.7 and 115.0 cm. At 8: 128.1 and 127.8 cm.|The 26 kg limit for a shoulder ride includes a median eight-year-old and not a ten-year-old.|
|[Dog communication, Wikipedia](https://en.wikipedia.org/wiki/Dog_communication), edited 10 December 2026|Dogs lick their lips under stress. Flat ears with bared teeth warn, and leave time to back down.|The order of the signs, and the time from growl to bite.|
|[Cat, Wikipedia](https://en.wikipedia.org/wiki/Cat), revision 1393094082|Adults weigh 4 to 5 kg, are 46 cm long and 23 to 25 cm high. Flat ears show hostility.|The cat's size and its first sign.|

### What the project has today

- **Fallen people.** `Falls` in `src/things/physics-and-ragdoll/falls.ts` owns a fallen resident as 15 rig bodies, solved at 120 Hz. It stays simulated while the person is unconscious.
- **States.** `src/things/damage-model` keeps a person unconscious for 21,000 ms, then gives a quarter of their full health. Residents regain 1 HP per 60 game minutes.
- **Dogs.** The map has 13 dog walkers' routes. By a Node count with `dogRoutes`, all 13 are out at 17:03 and four at 13:00. At most two of these dogs are drawn at once, one on mobile. Two park dogs are built in `park-canine.ts`. The care story has Fern and Moss, who belong to Mina, and only one of them is in the world at a time. Crowd dogs and Fern use `dog.glb`, and Moss `moss.glb`.
- **Missing.** There are no cats and no child bodies. Nobody aged 5 to 17 in `resident-model` is drawn.
- **Dependencies.** [Grapple and holds](grapple-and-holds.md), `block-and-dodge`, `fitness-skills` and `animal-behaviour-framework` are written but not built. `carry-heavy-objects` and `animal-rigs-and-locomotion` have only wishlist entries. Each has a fallback here.

## Player experience

I find Alex face up on the path by the Arts Quad, breathing but not answering. I hold E. I step round to his head, crouch, take both wrists and lean back. His shoulders come up, his head rolls between his arms and his heels stay where they are. I walk backward. He follows a moment later, with a scrape that turns to a hiss on the grass.

I get him behind the hedge and press E. I lower him and open my hands. When he wakes he gets up from there, not from where he fell.

Another time I am the reason he is on the ground. A woman on the path stops. She looks at him, then at me. "What are you doing to him?" She takes out her phone. I have about three seconds. Putting him down will not help now.

Later I hold E beside a friend who is hurt. His arm comes over my shoulders, and we walk in step. He remembers it.

A stranger is walking her dog. I hold E on it without asking. I get both arms under it, and it is up. "Excuse me! Put him down!" The ears are flat now. It licks its lips, twists, and my arms have to give to keep it. I keep walking. It growls. Then its teeth are in my forearm and it is running back to her.

A friend's little girl holds up her arms. Her father nods. I lift her over my head and she puts her hands in my hair. When I go too far her father calls, and further on I set her down and she goes back to him.

## Behaviour and numbers

Times are in milliseconds. "Commit" means the moment when the 400 ms press is complete, and times in the timelines count from it. M is the carried body's mass in kg. P is the player's power from [grapple and holds](grapple-and-holds.md): `P = (100 + 50 × L) × (1 − 0.25 × w)`, where L is trained strength and w is tiredness, both from 0 to 1. P runs from 75 to 150, and is 100 until training exists. `clamp(v, a, b)` keeps v between a and b.

### One control

|Input|With empty hands|While carrying|
|---|---|---|
|Tap E, under 400 ms|What E does today, for example Talk. On a dog, Talk with its owner. On a fallen person, nothing, as today|Put down with care|
|Hold E for 400 ms|Drag, Help walk, Pick up or Lift, by the body aimed at|The same as a tap, at the press|
|Space or the jump button|Jump|Let go at once, without a jump|
|W, A, S, D or the stick|Walk|Walk at the carry's speed, relative to the camera|
|Shift|Run|Nothing, except with an animal of 12 kg or less|
|Left click|Punch or use an item|Stroke the animal; with a person, nothing|
|P, M or a menu|Opens|Let go, then opens|

The 400 ms comes from [grapple and holds](grapple-and-holds.md). A fill on the prompt shows the progress. The words are "Drag", "Help walk", "Pick up", "Lift up", "Put down" and, on the jump button, "Let go".

From 150 to 400 ms of the press the player's head turns to the body and their knees bend by 0.05 m, so that the press has an answer before it is complete. Both are chosen. Releasing before 400 reverses the bend in 150 ms and passes the tap on.

On touch the act button can be held. A touch directly on the view presses and releases at once, so it is always a tap.

**Which offer wins.** The order is the resolver's own: rank, then priority, then aim error, then distance. An offer aimed at directly ranks above one that is only near, and Put down above all.

|Offer|Priority|
|---|---:|
|Put down, while carrying|240|
|Care story steps of Fern and Moss|210|
|Loose satchel|190|
|Grab in a fight|185|
|Vehicle|180|
|Hold E on a living body, this item|170|
|Door|160|
|Talk|100|

170 is chosen so that a satchel beside a fallen person wins at the same rank. A player who aims at the body itself drags it, and one who aims at a dog's owner still gets Talk.

**Movement is never taken away.** Any movement key during the approach or before the hands close cancels the carry, and the player walks in the same step. When a carry ends for any reason, the filter on speed is removed in the same update, except while a child is set down.

### Who can be carried, and how

The first row that fits decides.

|Body|State|Result|
|---|---|---|
|Any living body|In a vehicle, seat, lift, water, mount or another carry or hold|No offer|
|Resident aged 16 or over|Unconscious, critical or dead, lying still|Drag|
|Resident aged 16 or over|Standing with `low` health or a severe leg wound, not in an encounter, and willing. A person who woke up is in one until they are home.|Help walk|
|Child aged 2 to 8, 26 kg or less|Standing or walking, guardian awake, within 8 m and agreeing|Lift up|
|Child in any other case, or anybody aged 9 to 15|Any|No offer|
|Animal up to `25 + 15 × L` kg|Alive, on its feet, within 1.2 m|Pick up|
|Heavier animal, or one that is down|Any|No offer|

The player needs both hands empty, as the present pickup rule demands.

The animal limit is chosen. It allows the 20 kg crowd dogs and Fern to an untrained player. The park retriever at 30 kg needs L of at least (30 − 25) / 15 = 0.33.

### Dragging an unconscious person

**Where the player stands.** The spot is 0.45 m beyond the crown of the head, on the line from the pelvis through the head. It must pass `canStand`. If it does not, try spots on the same circle round the head at 15° steps to each side, up to 90°, nearest first. If none is free there is no offer. The player must be within 1.5 m of the spot, on the same floor, with nothing solid between them and the chest at 0.25 m high.

|Time from commit|What happens|
|---:|---|
|0|The player moves to the spot at 1.93 m/s, the shipped walking speed, through `requestMove`, so without the usual start and stop times, and turns to face the feet. d metres take d / 1.93 s, at most 777 ms.|
|a, the arrival|The player crouches. The person's arms are not moved yet.|
|a + 400|Both hands close round the wrists. The physical joints start. The load kind becomes `person`.|
|a + 700|The hands are 0.55 m above the ground and the shoulders 0.25 m. The player may move at full drag speed.|

Between a + 400 and a + 700 the player may already move at half speed. The 400 and 300 ms are chosen.

If the person rolls or is hit during the approach so that the wrists are more than 0.35 m from the hands, the hands close on nothing and the player stands up in 200 ms.

**Moving.** The player faces the body and walks away from it, normally backward. The keys keep their meaning relative to the camera. Turning is limited to 120° per second, chosen. The body never pulls the player. The two do not collide today, because the controller's sweeps skip actors.

`drag speed = 0.9 × clamp(P / 100 × 75 / M, 0.4, 1.2)` m/s, times 0.8 while the person's pelvis is over grass, soil or snow, and times 0.5 going up a stair or a slope above 8°. All are chosen.

|Player and body|Hard ground|Grass|
|---|---:|---:|
|P 100, Alex, 74.7 kg|0.904 m/s|0.723 m/s|
|P 100, 55 kg|1.080 m/s, at the upper limit|0.864 m/s|
|P 75, 100 kg|0.506 m/s|0.405 m/s|

With about 60% of Alex's weight on the ground, chosen, and a friction of 0.69 on paving from the present materials, the pull is 0.6 × 74.7 × 9.81 × 0.69 = 303 N. On grass at 0.80 it is 352 N. Both are above the 225 N that CCOHS advises. Every rig weighs 75 kg today unless it was bound with a mass, so set the 15 parts to their shares of M when the hands close.

**The pull.** Two small driven bodies sit at the player's palms and touch nothing. A ball joint of at most 600 N, chosen as over three times half of the 352 N, joins each to one of the person's hands. The rest follows through the ragdoll.

- The pelvis normally trails 1.4 m from the player's centre. Below 0.9 m movement toward the body is removed.
- When the joints lag by more than 0.10 m the player slows in proportion, and at 0.25 m stops. When it stays above 0.25 m for 200 ms the grip is lost, with the end reason `snagged`.
- The head must not touch the ground during a steady drag.
- A drag does no damage, because the damage model gives none against fixed ground.

**Tiredness.** Moving costs `4 × M / 75` stamina per second, 3.98 for Alex, and standing costs nothing. At zero stamina the speed is multiplied by 0.6 and the person is not dropped. The values are chosen.

**Ends of a drag.**

|Cause|What the player does|What the body does|
|---|---|---|
|E|Lowers the arms over 400 ms while free to walk after the first step|The shoulders and head reach the ground at under 0.5 m/s|
|Space|Opens the hands in 100 ms|The shoulders fall 0.25 m|
|The person wakes or is helped up|The hands open in 100 ms and the player steps back 0.3 m if there is room|The normal rise of `Falls`, from where they are now|
|The player loses health to a blow, falls, is grabbed or is arrested|That event's own movement|As for Space|
|Snagged, or the floor changes by more than 0.60 m in a step|Stands up in 200 ms|As for Space|

After waking, the resident walks back to their route from the place where they lie. Today the walk ends after 24 s or when the player is 52 m away, and the person appears on their route. For a dragged person allow `distance to route / 0.95 + 5` seconds, and remove them only out of view. 15 m need 20.8 s and 40 m need 47.1 s.

### Being seen with a body

People judge what they can see. While a person is dragged, call `prepare` of `perception` every 500 ms and read its facts without committing them. The points are the fallen person's chest and the player's torso and face. A witness is somebody awake who sees the fallen person's body on two checks in a row, so noticing takes between 500 and 1,000 ms. The rate is chosen. One call looks at the whole population, and its time must be measured first.

Each witness decides once per body, by the first row that fits.

|What the witness knows|Reaction|
|---|---|
|The person is dead|Suspicious|
|This witness saw the player hurt the person: an incident with this victim names them as a witness|Suspicious|
|The person has been moved 8 m or more from where the player took them|Suspicious|
|None of these|Concerned|

The 8 m is chosen, so that pulling somebody out of a road is no crime. A concerned witness who still sees the drag at 8 m becomes suspicious.

**Concerned** people stop, look and ask one line, "Is he breathing?". Nothing is recorded.

**Suspicious** people do this:

|Time from noticing|What happens|
|---:|---|
|0|The head turns to the body, then to the player.|
|300|One line, for example "What are you doing to him?". At most two people speak at once.|
|800|They step back to at least 6 m from the player, or stay if they are already further away.|
|1,500|The phone is at the ear.|
|4,000|The report is made.|

If the witness is knocked down, held or unconscious before 4,000, their report does not happen. Putting the body down or walking out of view does not stop it. The times are chosen. Witnesses stop walking their route while they react.

The first report for a body adds one incident, "Body moved", with a fine of 60, chosen between the shipped 25 for an assault and 160 for a fatal collision. Later reports about the same body add their witnesses to that incident and no fine. As in today's incidents, only a witness who has recognised the player's face counts, which works within 10 m in good light. Without one, or for an unseen drag, there is no incident. The incident names no victim, because `incident` lowers the victim's trust.

When `witness-reporting` exists it owns everything after the noticing.

### Helping an injured friend walk

**Who accepts.** A person with `low` health has at most a quarter of it left, as in the first 60 game minutes after waking up. A `friend`, `close friend` or `partner` in `relationships` always accepts. Another person accepts when their city trust, `state.remember(id).trust`, is 0 or more, the player has not hurt them, and a seeded draw from their ID and the day is below 0.7, chosen. Someone who refuses says so and has no offer again that game day.

The offer is made within 1.5 m. The player goes to the injured person's left, so the person's left arm lies over the player's shoulders. If that side is blocked, everything is mirrored.

|Time from commit|What happens|
|---:|---|
|0–400|The player steps in. The centres end 0.42 m apart, facing the same way. The person lifts their near arm.|
|400–700|The arm goes across the player's shoulders. The player's outer hand takes the wrist, the inner arm goes round the waist.|
|700–900|The person leans over by 6° and the pair may walk.|

`speed = 1.1 × clamp(P / 100 × 75 / M, 0.5, 1)` m/s. Alex gives 1.10, Kiran 1.078, and 100 kg at P 75 gives 0.619. The 1.1 m/s is chosen. The pair turns at up to 90° per second about the point between them. The player's inner foot moves with the person's outer foot.

The pair moves as two bodies. Each step is tested for both with `probeMove` and `canStand` and shortened to what both can do. In a passage narrower than 1.05 m the person moves half a step behind, 0.42 m along the path. Stairs are allowed at half speed.

They part in 300 ms after E and in 100 ms after Space, without falling. If either is hit, they part first and the blow then acts. If the person's health reaches 0, they collapse where they stand and can be dragged.

After 20 m of walking together, chosen, record the outcome `help` once per person per game day through `relationships.apply`, which adds liking 3, trust 2 and a favour today. Health does not change, because `healing-and-treatment` owns that. The person then goes on from that place, by the return rule given for a drag.

### Picking up a small animal

Hands always go under both the chest and the rump. Walked dogs move at 1.1 to 1.6 m/s, so from 150 ms of the press the owner and dog stop. They walk on if the press is given up. A conversation's hold would turn the owner and swing the dog by up to 1.7 m.

|Time from commit|What happens|
|---:|---|
|0–400|The player steps in, crouches and reaches. The animal looks at the hands.|
|400|The hands close. The animal must be within 0.35 m of the planned place and slower than 0.6 m/s, or the hands close on nothing and the player stands up in 200 ms.|
|400–900|The lift. The paws leave the ground at 520.|
|900|The animal is held. Its uneasiness starts to change.|

|Animal|How it is held|Speed|
|---|---|---|
|12 kg or less|Cradled against the chest, the head at the player's left elbow|1.6 m/s, and 3.0 m/s with Shift|
|Above 12 kg|Both arms under it, the back at chest height, legs hanging|`clamp(1.6 − 0.04 × (M − 12) × 100 / P, 1.0, 1.6)` m/s, no running|

A 20 kg dog gives 1.28 m/s, Fern at 25 kg 1.08, and P 75 with 20 kg 1.173. Moving costs `0.1 × max(0, M − 12)` stamina per second, or 0.8 for the 20 kg dog. All are chosen.

Permission is one more choice in the existing conversation, "Can I pick your dog up?". A friend says yes. Others say yes with trust of 1 or more, or with trust of 0 when they are not the protective kind. The permission lasts 10 game minutes, chosen, and one carry.

### How the animal takes it

Every held animal has an uneasiness U from 0 to 100, shown only by its body and voice.

**At the start:**

|Case|U|
|---|---:|
|A care dog whose own `trust` is 50 or more, or an animal that trusts the player by `startUnease`|0|
|A stranger's animal, with permission|20|
|A stranger's or a stray animal, without permission|45|
|The player has hurt this animal or its owner in the last 10 game minutes|70|
|Also, a protective or wary animal, or a cat|+10|
|Also, a curious animal|−10|

**Change per second while held.** All that apply are added.

|What is happening|Change|
|---|---:|
|Standing still|−4|
|Walking|−1|
|Running|+6|
|Its owner is within 8 m and calling|+3|
|A cat, outdoors|+2|

A loud event within 15 m, such as a horn or a crash, adds 15 once. A left click strokes the animal for 600 ms and takes 10 away, at most once every 1,500 ms and not while running. U stays between 0 and 100.

**What it does:**

|U|Name|Body and voice|
|---|---|---|
|0–39|Settled|Ears up, looks about, tail moves, weight rests on the arms|
|40–69|Squirming|Ears back, licks its lips, twists every 3,000 ms|
|70–89|Warning|Ears flat, teeth show, a growl or hiss, twists every 1,500 ms|
|90–100|Bites|One bite, then it jumps free|

A twist takes 100 ms to begin and 500 ms to settle. It moves the animal by up to 0.06 m in the arms and slows the player to 70% for 300 ms.

The bite cannot come within 1,200 ms of the first growl, whatever U is. If the player presses E or Space in this time there is no bite.

|Time from the bite|What happens|
|---:|---|
|0|The head turns to the nearer forearm.|
|150|The teeth meet. `contact('player', animal, 'bite', {dose, zone})` with the zone `leftArm` or `rightArm` and a dose of `clamp(round(M), 4, 20)`.|
|250|The player's arms open. The animal pushes off with its hind legs.|
|600|It lands on its feet up to 0.8 m away, at a place that `canStand` accepts, and runs.|

The dose is 8 for Moss, 5 for a 4.5 kg cat and 20 for a crowd dog, as in the shipped dog bite.

Worked times, each from the moment the animal is held:

|Case|Growl at|Bite at|
|---|---:|---:|
|A protective stranger's dog, U 55, walking with its owner calling, +2 per second|7.5 s|17.5 s|
|The same, after hurting its owner, U 80|0 s|5.0 s|
|Moss, trusted, U 0, carried at a run, +6 per second|11.7 s|15.0 s|
|A small dog at U 88, at a run|0 s|1.2 s, held back by the 1,200 ms|

**Care dogs.** Fern or Moss can be picked up only in the phase `closed` of the care story, which otherwise decides where the dog is. Both begin with a trust of 50, so Fern starts at 10 because she is wary, and Moss at 0. Their owner Mina has no city ID, so there is no permission, trust or incident with her. Beyond 10 m she calls the dog every 5 s, and it runs back to her when it is free. The story's "next dog" step at 210 wins until the player aims at the dog.

### Putting an animal down

E lowers it to its feet in 500 ms and the player can walk after the first step. Space opens the arms: the animal jumps down in 350 ms and lands on its feet. Being let go does no damage. The place must pass `canStand` for the animal. If there is none within 0.8 m, E does nothing and the prompt is greyed, but Space uses the player's own spot.

After it is free, a walked dog runs to its owner at 3.0 m/s and takes its place on the lead again within 1.2 m. A park dog, which has no owner, runs to the spot where it was picked up. `dog-behaviour` may change this.

### Owners

|Time from the hands closing, without permission|What the owner does|
|---:|---|
|400|Stops and calls: "Hey! Put him down!"|
|1,000|Walks after the player at up to 2.55 m/s, the shipped speed of a person in a fight, to 1.2 m away, without a blow, and calls every 2,500 ms|
|4,000|If the dog is still held, or was put down more than 5 m from where it was taken, the incident "Dog taken" is recorded with a fine of 40 and the owner as its witness. As its victim they would not count, and the fine would be 0.|

At 4,000 an owner with a resolve above 0.47 confronts the player: the shipped `fight` starts without the player having struck. Eight of the 13 owners are above 0.47. The other five stay 3 m away, keep calling and follow for up to 30 m.

If the dog is back on the ground within 4,000 and 5 m, the owner's trust falls by 1 and nothing is recorded. The fine is chosen between the 18 for a satchel and the 48 for a car.

An owner who gave permission asks for the dog back after 15 s or at 10 m, and the 4,000 ms then starts. An owner who cannot see the dog, or is unconscious, does nothing.

A protective dog in the player's arms does not also bite through the shipped dog attack.

### A child on the shoulders

No offer exists without a guardian who agrees. A child is never dragged, hurt or dropped, and no crime can start here.

The guardian agrees as a friend of the player, or when another item gives permission, such as a babysitting job. The child lifts both arms when the offer is there.

|Time from commit|What happens|
|---:|---|
|0–300|The player crouches, hands under the child's arms. The child's hands go to the player's wrists.|
|300–900|The lift, over the head and turned to face forward.|
|900–1,200|The legs come down over the shoulders. The player holds both shins, and the child holds the player's forehead or hair.|

The speed is 1.4 m/s, chosen, without running. The child sways up to 4° and leans into turns.

**Height.** With the child's seat at 1.45 m and a sitting height of 0.52 of the child's height, a six-year-old's head is at 1.45 + 0.52 × 1.157 = 2.05 m and an eight-year-old's at 1.45 + 0.52 × 1.281 = 2.12 m. The 1.45 and 0.52 are chosen and must be measured. Below that height plus 0.05 m, the player bends the knees by up to 0.15 m and the child ducks by up to 0.10 m. A ceiling lower than 2.05 + 0.05 − 0.25 = 1.85 m for the six-year-old stops the player like a wall.

**Coming down.** E sets the child on their feet in 900 ms. Space does the same in 600 ms. The player's movement is free after the child's feet touch, at 700 and 450 ms. If the player is hit, the child slides down to a free spot beside them in 450 ms before the player falls, takes no damage and goes to the guardian.

At 15 m from the guardian, the guardian calls. At 25 m the player sets the child down without being asked, and the child walks back. The distances are chosen.

## States and edge cases

|Case|What happens|
|---|---|
|E is released at 399 ms, or at 400|The tap is passed on and nothing is reserved, or the carry starts.|
|E is pressed again before the hands close|The carry is cancelled and the player stands up in 200 ms.|
|Space during the approach|Cancels without a jump. The next Space jumps.|
|A press made while putting down|Kept for 150 ms, then used for a new offer. An older press is dropped.|
|The person wakes before the hands close|No joints are made. The player steps back.|
|The person dies during the drag|The drag goes on. Witnesses then see a dead person.|
|A car hits the dragged person|The normal collision. The player's hands open if the joint lags 0.25 m.|
|A flat of 0.23 m or more, a wall, glass or a closed door|The player's own collision stops them. The body stops at things through its rig.|
|Closed doors worked by hand|No door offer, because Put down wins. Automatic and open doors work.|
|Lifts|Not usable while carrying. The lift is a floor picker opened with E, and E puts the body down. Stairs work.|
|Water|A step into water is refused for the player during a drag, a support or a ride. With an animal the player may wade to 0.4 m, and at more depth the animal swims free.|
|Sitting, vehicle entry, fast travel, fighting and catching a ledge|Refused while carrying.|
|The page loses focus or is hidden, or the phone, map or menu opens|Let go as for Space, from the event itself, because updates stop. A child is on the ground in the same call.|
|Save and reload during a carry|Nothing of the carry is saved. An unconscious person is back at their own place, as today, the animal is with its owner, and incidents remain.|
|A physics joint cannot be made|The drag ends as `lost` in the same step, with one warning.|
|The scene cannot be read by `perception`|Nobody sees anything in that check. The next one starts afresh.|
|A listener throws, or an asset does not load|One warning. The carry goes on, or an animal has no offer.|

**When rules disagree.** A fall or a blow to the player wins over the carry. Waking up wins over dragging. A child's safe descent wins over the player's fall by at most 450 ms. The care story wins over picking up. The fight's Grab wins over Help walk.

## Interfaces

### Files and start

Code goes in `src/things/carry-people-and-animals/`, with `rules.ts` for the pure numbers, `carries.ts` for the state, one file for each kind of carry, `qa.ts` and `thing.ts`. Tests go in `tests/carry-people-and-animals.test.mjs` and tools in `tools/things/carry-people-and-animals/`.

The feature requires `interaction-arbitration`, `player-activity-state`, `player-controller`, `damage-model`, `character-animation`, `physics-and-ragdoll`, `perception`, `resident-model`, `relationships`, `audio-system` and `localized-text-system`. An unknown name stops every feature from starting, so add the dependencies below only when each exists. An error in `setup` also stops every feature and the map, so catch everything there and load assets afterwards. After an error in `update` the cleanups must end the carry and remove every hook.

### What it provides

```ts
type CarryKind = 'drag'|'support'|'animal'|'ride'
type CarryEnd = 'putDown'|'letGo'|'woke'|'collapsed'|'snagged'|'bitten'|'hit'|'missed'|'recalled'|'lost'|'stopped'
interface Carry { id:number, kind:CarryKind, carrier:string, carried:string, mass:number,
  since:number, from:[number,number,number], travelled:number, permitted:boolean,
  state:'approach'|'reach'|'lift'|'carrying'|'lowering', unease?:number }
interface Carries {
  can(carrier:string, target:string): {kind?:CarryKind, reason?:string}
  start(q:{carrier:string, target:string, kind?:CarryKind}): number|undefined
  putDown(id:number): boolean
  letGo(id:number, reason:CarryEnd): void
  read(actor:string): Readonly<Carry>|undefined   // as carrier or as carried
  permit(target:string, by:string, minutes:number): () => void
  startUnease(fn:(animal:string, carrier:string)=>number|undefined): () => void
  afterRelease(fn:(animal:string, carry:Readonly<Carry>)=>boolean): () => void
  subscribe(listener): () => void
}
```

`start` returns nothing for an unknown ID or kind, and `can` gives the reason.

`subscribe` sends `started`, `reached`, `lifted`, `squirmed`, `warned`, `bit`, `stroked`, `noticed`, `reported`, `ownerCalled`, `taken`, `helped` and `ended`. Each has the carry's ID, both actors, the time and the place. `ended` is sent exactly once for every `started`, last, with its reason. Listeners are called at the end of the update and must be short.

`dog-behaviour` is the only item that depends on this one. `startUnease` gives the starting U and replaces the table when it returns a number. `afterRelease` returns true to take over the dog when it is free. `subscribe` tells who carried the dog, for how long and how it ended. `permit` is for `job-babysitter`, `job-veterinary-assistant`, `quest-lost-pet` and `player-pet-ownership`.

### What it uses, and what to do without it

|Need|Owner|Until it exists|
|---|---|---|
|P and M of people|`grapple-and-holds`, `power` and `mass`|The same formulas in `rules.ts`: P 100, and `M = 75 × (scale / 0.97)³ × width` from `Crowd.appearance`|
|L|`fitness-skills`|0|
|Stamina|`sprint-and-stamina`, then the pool of `block-and-dodge`|No costs, never a second pool|
|General rules of two-handed carries|`carry-heavy-objects`|The table under One control. When it exists, use its input filter, and keep the numbers here for living bodies|
|Animal poses|`animal-rigs-and-locomotion`|Matrices on the present nodes of `dog.glb` and `moss.glb`, in the way `groundLegs` in `dog-walk.ts` does it, and on the bones of `park-canine.ts`|
|Control of an animal|`animal-behaviour-framework`, `claim`|A `held` set that the three dog modules ask|
|After a dog is free|`dog-behaviour`|Run back to the owner|
|Reporting|`witness-reporting`|`state.incident` as above|
|Children and guardians|`children-and-toddlers`|No live offers. A stand-in under `?qa` only|
|Cats|`cats`|No live cats. A stand-in under `?qa` only|
|Voices of animals|`animal-vocal-sounds`|One growl, one hiss and one yelp of this item|

### Changes to existing code

|Present code|Change|
|---|---|
|`interaction-arbitration` (no change)|Register one provider, as `held-props-and-grips/loose.ts` does, with `{duration: 0.4, on: 'crossing', tap: true}` at priority 170. Its key and revision must not change during the press. In `release` with `tap` true, call `life.talk(resident)` and report `commit` and `finish`, or `cancel` when there is nothing to call. Otherwise later presses of E are refused. "Put down" is a plain press with `self`, `continuation` and the intent `drop`, or `cancel` with the action's token during the approach. The stroke is an offer on the `primary` slot with the held item and the intent `use`.|
|The Talk offer in `life.ts` (no change)|Aim a standing person's offer at the same space, so that both have the same rank and 170 beats 100.|
|`controls.display` in `main.ts`, line 590|`lift.sync` shows no progress. Append a `progress` element with the winner's `progress`, as `ui-framework` does for its own prompts.|
|`player-activity-state/index.ts`|Add the load kind `animal`, which must have 2 hands like `person`, and the same refusal of travel. Register the owner `carry` with `{pickup: 2, drop: 0, use: 0}`. `sit` and `grab` are not refused by full hands today, so refuse them for both kinds. The action has the movement `cancel-on-move` until the hands close.|
|`controls.reconcile` in `main.ts`, line 342|It rebuilds the hands from a fixed list on every press and clears any other owner's load. Put a new `city.carryHands?.()` first.|
|`hud-core-readouts/sources.ts`|Add a mark for `animal` beside the one for `person`.|
|The input chain in `main.ts`, line 734|Add one filter after `city.satchels.movement`. It scales the movement to the carry's speed divided by 1.93, or by 5.8 with Shift, clears `run` otherwise, and uses up `jump`. Space and the jump button arrive there, so `input.ts` needs no change. `recovery.limit()` overwrites `player.pace` in every step.|
|`target` in `player-controller/drive.ts`|It turns the player toward the travel. Use the stance hook that `grapple-and-holds` asks for to face the body.|
|`physics-and-ragdoll/falls.ts`|Add `part(id, name)` for the live handle of a rig part. Joints and `setMass` compare handles by identity, and `pose()` returns copies.|
|`JointDef` in `physics-and-ragdoll/impulses.ts`|`correct()` skips a joint with a finite `maxForce`, so a lag would never close. Add an optional `correct` flag that allows the usual 5 mm a step while the joint is below its limit.|
|`incident` in `city-state.ts`|Each call is a new incident with its own fine, and returns nothing. Return the ID, and add `addWitness(id, resident)`, which lowers that trust as today and adds no fine.|
|`encounters.ts`, `Reaction`|A helped person is an entry in the mode `return` with the optional `held` mark that `grapple-and-holds` asks for, moved by the carry. Add the mode `follow` with a least and a greatest distance and no blow, for owners and witnesses. Add a public `confront(resident)`, which starts `fight` with `dog` false. Add an optional `moved` point, so that the return walk has the longer time given under Dragging and ends only out of view.|
|`crowd.ts` and `before` in `connections.ts`|Add `crowd.waiting`, a set of IDs whose route stands still and who do not turn. `crowd.hold` is one ID and belongs to conversation.|
|`dog-walk.ts`, `walks.available`|`damage-model/population.ts` already assigns it. Wrap that function and return false for a held dog, so that its slot and lead are not drawn. The carry draws its own from the same asset, size and coat, and gives its place to `walks.body` for cars.|
|The shipped dog bite in `connections.ts`, line 915|Set `e.bites` for the owner to the end of the carry plus 1.35 s.|
|`park-dogs.ts` and `pet-walk.ts`|The two park dogs and their ball share one `time`. Hold it while either is carried and on its way back, and Mina's dog in the same way.|
|`talk()` in `connections.ts`|Add "Can I pick your dog up?" beside "What are you up to?", which needs a trust of 0 or more, when the resident is in `crowd.dogs.visible`.|
|`separate` and `separateContacts`|Skip the helped person, the child and the person being dragged.|
|`phone()` in `connections.ts`|Let go before the `openMenu` test, or P does nothing during the approach. For the map let go from `activity.subscribe` when the focus changes, and for the page from `blur` and `visibilitychange`.|
|After the last `life.pose` in `main.ts`, before `finishResidents`|Draw the pair here, with the player's final position.|
|The `walk` object in `main.ts`|Add the getter `carryQA` beside `gripQA`.|
|Text catalogue|The six words of the prompts and the spoken lines, in English and French.|

New arguments are optional and last, because these callers exist: `tests/dog-walk.test.mjs` builds `DogWalks` in Node, `falls.test.mjs` calls `knockDown`, five tests in `tests/` and six in `src/things` build `Encounters` without hooks, `tests/contact.mjs` waits for the offer `life/100064/talk` from 1.9 m, and `tests/play.mjs` presses E on a satchel beside a fallen Alex, which must win. The Talk key stays `life/<id>/talk`.

### Test control

`walk.carryQA` exists under `?qa` from milestone 1 and grows with each milestone.

|Call|Result|
|---|---|
|`reset({seed})`|Ends every carry and restores health, trust, incidents, positions and animals|
|`down(id, state, {at, head})`|State `unconscious`, `critical` or `dead` puts a resident on their back with the head toward a heading. `low` leaves them standing with a quarter of their health|
|`person(id, {at, yaw})`|Holds a resident at a place, facing a heading|
|`animal(kind, {at, owner, unease, mass})`|Puts out a crowd dog with its owner, by a temporary route at `at` under the owner's own ID, or Moss, Fern in the phase `closed`, a park dog, or a cat stand-in, which is the Moss model at 0.6 of its size and 4.5 kg|
|`child({age, at, guardian})`|A stand-in child: the student body scaled to the CDC median height, with a guardian|
|`block(kind, {at, size})`|A solid stand-in: `post`, `wall`, `gate` with an opening, or `ceiling` at a height|
|`set({L, w, stamina, trust, permit, accept})`|Fixes values and draws|
|`press(code, at)`, `release(code, at)`, `move(x, z)`|Inputs by the game's own handlers, in ms from now|
|`advance(ms)`|Steps the game at 1/60 s|
|`trace()`|Per step: both positions, joint lag, hands, U, speed, offers and events|
|`view(name)`|A picture from the player's camera or from the named wide view|
|`cost()`|Time per frame, joints, bodies and kept memory|
|`fault(name)`|`joint`, `scene` or `asset`: the next joint is refused, `perception` has no scene, or the dog model has not loaded. `off` clears it|
|`enable(on)`|Turns the item off and on again|

Headings are in degrees from south toward east, so 0° is +z, 90° is +x and 180° is north.

## Coverage

|What|Count today|Result|
|---|---|---|
|Residents aged 16 or over who are drawn|All in the crowd, 50.4 to 94.4 kg over the IDs 100000 to 104999|Drag and Help walk|
|Special people with their own builds, 55 to 100 kg|All that `Falls` can own|Drag. Help walk when standing|
|Dog walkers' dogs|13 routes, of which 11 owners have the protective trait|Pick up|
|Care dogs|Fern, 25 kg, or Moss, 8 kg, one at a time|Pick up in the phase `closed`|
|Park dogs, near the dog park only|Collie 20 kg, retriever 30 kg|The collie always, the retriever with L 0.33 or more|
|Cats|0|Ready, tested with a stand-in|
|Children|0 drawn|Ready, tested with a stand-in|

An untrained player can pick up all 17 dogs except the retriever. By `character` in Node, the owners who confront are 104, 1270, 687, 24, 644, 345, 1151 and 76, and the others 74, 1347, 325, 1202 and 1341.

Kitchener uses the same code once its streets can be reached. Drags work wherever a person can fall. On touch the act button is held for 400 ms, the jump button reads "Let go" and the use button strokes the animal.

## Art direction

This is motion on the present bodies, without new models, textures or gauges, from first aid and pet photographs.

- **Drag.** A long low line and a leaning upright one, joined by two straight arms. The player leans back 15° with bent knees and short steps.
- **Support.** One wide shape with three walking legs and one dragging. The heads tilt toward each other by 4°.
- **Animals.** The arms close round a small one, with head and tail outside the outline. A larger dog lies across the player, its legs swinging 60 ms behind the step.
- **Ride.** Two heads, one above the other. The child's shins lie along the player's chest.
- **Contact.** Palms stay within 0.02 m of what they hold and enter it by 0.01 m at most. A planted foot slides 0.025 m at most. An animal's chest and rump rest on the forearms and not in the air.
- **Weight.** At each step the carried body moves last.
- **Uneasiness.** Ears, lips, neck and then the whole back, in this order. The four stages can be told apart at 5 m without sound.

**Sound.** Cloth on paving as a rough scrape and on grass as a soft hiss, both quieter at lower speed. The player's breath at each third step of a drag. One growl, one hiss, one yelp and one landing. At most three of these play at once. Spoken lines have captions.

**Approved reference to render beside it.** The shipped student body and `dog.glb` on its lead, at place A in the same light. The held dog must match it in coat, size and finish.

**Budget.** The held dog replaces its hidden walking copy, so nothing is added to the scene: 10,638 triangles and 75 meshes for `dog.glb`, or 9,072 and 56 for `moss.glb`. The limits are chosen and nothing has been timed: 0.20 ms per frame at the 95th percentile and 0.50 ms at most for one carry, 24 KB of kept memory, two joints and two extra bodies.

**Distance.** People within 19 m of the player are drawn in full, so the carried body always is. Reduced settings may move only fingers and ears at 30 Hz.

## Milestones

```json
[
  {
    "title": "Drag an unconscious person by the arms",
    "goal": "Holding E takes a fallen person by both wrists and drags the physical body at a speed set by weight, E lowers and Space lets go at once."
  },
  {
    "title": "Witnesses who notice and report a moved body",
    "goal": "People who see a drag are concerned or suspicious for a clear reason, a report can be stopped, and one body makes one incident."
  },
  {
    "title": "Pick up, carry and put down a dog",
    "goal": "Every shipped dog within the weight limit can be lifted with two hands, carried and put down on its feet to return to where it belongs."
  },
  {
    "title": "Animals that squirm and bite, and owners who react",
    "goal": "A held animal shows its uneasiness, warns before it bites and calms when stroked, and its owner gives permission, calls, follows, confronts or reports."
  },
  {
    "title": "Help an injured friend to walk",
    "goal": "A willing injured person puts an arm over the player's shoulders and both walk together without entering walls or each other."
  },
  {
    "title": "A child on the shoulders, when allowed",
    "goal": "With a guardian's agreement a child is lifted, carried and always set down safely, tested with a stand-in until children exist."
  },
  {
    "title": "Touch, all bodies, both cities and cost",
    "goal": "Every build and dog, touch play, French text, restarts, the time budget and a comparison with footage pass."
  }
]
```

## Acceptance checks

### Common setup

No check has been run, because nothing here is built. Run them on Ralph with `node tools/things/carry-people-and-animals/check.mjs N ../proof`, where N is the milestone.

- Use a capture-harness case with `when` set to `2026-09-17T17:03:00-04:00`, which is 21:03 UTC, `seed` 12345, `sky` Clear and a 960 × 540 desktop view, on `?qa` with no saved data.
- Wait for `walk.things.ready` and the `ready` class on the body. Call `walk.freeze()`, await `walk.streaming.drain()`, then call `walk.clockQA.pin(1789678980000, 'Clear')` and `walk.carryQA.reset({seed: 12345})`. If `walk.nerve` exists, call `walk.nerve.friends(false)`. The pinned clock also keeps a critical person critical.
- **Place A, Arts Quad**, is the point 46.57 m east and 42.16 m south. Alex, resident 100064, stands there today. By a Node test of the map for a body 0.7 m in radius, the headings 45°, 75° and 180° are clear for 24 m. Paving lasts 18.3 m, 4.1 m and 3.7 m, and then grass begins.
- "Alex down" means `down(100064, 'critical', {at: [46.57, 42.16], head: 45})`. His head points along heading 45°, so his pelvis to crown is assumed to be 0.75 m and the spot is 0.75 + 0.45 = 1.20 m away, at (47.419, 43.009). If the measured crown differs, move the player by the same amount. Then await `walk.go(48.126, 43.716, yaw, 0.22)` with the yaw that faces Alex. This is 1.00 m beyond the spot, or 518 ms.
- **Place W, water.** The pond's edge is at (148.2, −60), 1.8 m west of the wet point (150, −60), and the 12 m west of it are clear by the same Node test.
- Normal view: the player's own camera. Wide view R at A: from (53.57, 10.54, 35.16) to (46.57, 6.0, 42.16) at 72°. I have not seen it. If something covers it, move it and record where. "Capture" means one picture in each view.
- Times in checks are from the press unless they say otherwise. Steps are 1/60 s, so times have a tolerance of 17 ms. Checks marked "in Node" call `rules.ts` and must be exact to 0.001. Costs of stamina are reported as not tested until a pool exists.

1. **Milestone 1, taking the wrists.** Alex down, `press('KeyE', 0)`, `release('KeyE', 450)`. Expect the prompt "Drag" with its fill complete at 400, arrival at 400 + 518 = 918, the hands closed at 1,318 and lifted at 1,618. At 1,618 both palms are within 0.02 m of the wrists and 0.55 ± 0.03 m high. The shoulders are 0.25 ± 0.05 m off the ground. Capture at 300, 918, 1,318 and 1,618.
2. **Milestone 1, drag on paving.** After check 1 walk along heading 45° for 10 m. Expect 0.904 m/s, by 0.9 × 75 / 74.7, so 10 m take 11.07 s, plus at most 0.3 s for the start. The pelvis trails 1.4 ± 0.15 m, the head never touches the ground, and no part of Alex enters the player or the ground by more than 0.02 m. A left click does nothing, and the load `person` stays. Capture R each second.
3. **Milestone 1, grass and weight.** Repeat with the head toward heading 180° and expect 0.904 m/s before the pelvis has gone 3.7 m and 0.723 on the grass. In Node: P 100 and 76.5 kg give 0.882, P 75 and 100 kg 0.506, P 100 and 55 kg 1.080, P 150 and 50.4 kg 1.080, and stairs with 74.7 kg 0.452.
4. **Milestone 1, tap and cancel.** Place Alex standing and well and tap E for 120 ms from 1.9 m: the offer `life/100064/talk` opens the conversation. Alex down: release at 383 and expect no carry and no reserved hands, and at 417 a carry. Press W at 600 and expect a cancel and walking in the same step. Press Space at 1,000 and expect a cancel, no jump, and a jump on the next Space.
5. **Milestone 1, ends.** Carry Alex 3 m. E lowers the shoulders in 400 ms, with a landing under 0.5 m/s, and W moves the player from the next step. Repeat with Space: the hands are open 100 ms later, without a jump. Alex's health does not change.
6. **Milestone 1, waking up elsewhere.** `down(100064, 'unconscious', …)`, wait 5 s, drag him along heading 45° until he wakes. He is due 21,000 ms after he fell. Expect the hands to open within 100 ms of `bodyStateChanged`, a rise from where he lies with 25 of 100 health, and a walk home without a jump in his position of more than 0.1 m per step. In Node 15 m allow 20.8 s and 40 m 47.1 s.
7. **Milestone 1, obstacles.** Drag Alex past `block('post')` so that his body catches it. The player slows from 0.10 m of lag, stops at 0.25 m and loses the grip after 200 ms more, with the reason `snagged`. Walk toward the body: the player stops at 0.9 m. At W put Alex at (144.2, −60) with his head toward heading 90° and drag toward the water: the player stops on land and no part of Alex gets wet. Put `block('wall')` at his crown: the player takes a spot to one side, or there is no offer.
8. **Milestone 1, faults.** `fault('joint')`: the drag ends as `lost` in the same step with one warning, and the player can walk. Open the phone, the map and lose focus during a drag: each lets go. A loose satchel beside Alex wins E when the player aims at neither or at the satchel. Vehicle entry, sitting, punching and fast travel give nothing. Start with an asset that fails: the map opens.
9. **Milestone 2, concerned and then suspicious.** `person(100063, {at: [43.74, 39.33], yaw: 45})`, 4 m from Alex beyond his feet and facing the player. He saw nobody hurt Alex. Drag along 45°. Kiran notices within 1,000 ms of the hands closing, asks one line, and no incident exists. At 8 m, which is 8 / 0.904 = 8.85 s after the first step, plus at most 0.3, he becomes suspicious, and the report follows 4,000 ms later. Expect one incident "Body moved" with a fine of 60, Kiran as its witness and Alex's trust unchanged. Capture at the question, phone and report.
10. **Milestone 2, reasons.** Repeat with Alex dead: suspicious on noticing, before any distance. Repeat after the player knocked Alex out in front of Kiran: suspicious on noticing. Repeat with Kiran facing heading 225°: nothing for 15 m. Let two people see one drag: one incident, one fine of 60 and two witnesses. Drag the same body again: no second fine.
11. **Milestone 2, stopping a report.** Knock Kiran down 2,000 ms after he notices a dead body: there is no report by him. Repeat, but only put the body down and walk out of his sight: the report is made at 4,000. With `fault('scene')` nobody notices for 5 s, and with `off` Kiran notices within 1,000 ms.
12. **Milestone 3, picking up a dog.** `animal('crowd', {at: [46.57, 42.16], owner: 345})` with `set({permit: true})`, the player 1.0 m from the dog and aiming at it. A tap of 120 ms opens Talk with 345. Close it and hold E. Expect "Pick up", the owner still from 150, the hands closed at 800, the paws off the ground at 920 and the dog held at 1,300. The walking copy and the lead are gone in the same step in which the held copy appears. Capture at 600, 800, 1,000 and 1,300. A hand must be seen under the chest and one under the rump.
13. **Milestone 3, speed and size.** In Node: 8 kg give 1.6 m/s, 12 kg 1.6, 20 kg 1.28, 25 kg 1.08, P 75 with 20 kg 1.173 and with 25 kg 1.0. In the page carry the 20 kg dog 10 m along 75°: 7.81 s, plus at most 0.3. Carry Moss: 1.6 m/s, and 3.0 with Shift. Shift does nothing with the 20 kg dog. Outside `closed` Moss has no offer. The retriever has none at L 0 and has one at L 0.34. Capture R with each dog beside `dog.glb` on its lead.
14. **Milestone 3, putting down.** E sets the dog on its feet in 500 ms and Space in 350 ms, without damage. It runs to 345 and is on the lead again within 1.2 m. Stand on a stair and against a wall: the dog lands where `canStand` accepts it, or E is greyed and Space still works. A dog that walks away during the reach at more than 0.6 m/s is missed at 800, and the player stands up in 200 ms. `fault('asset')` gives no offer.
15. **Milestone 4, warning and bite.** `animal('crowd', {owner: 1202})` without permission. This owner is protective with a resolve of 0.123, so they follow and call but do not fight. U starts at 45 + 10 = 55. Walk with the owner within 8 m, so that U grows by 2 per second. From the moment the dog is held, expect the growl at (70 − 55) / 2 = 7.5 s and the bite at (90 − 55) / 2 = 17.5 s, both ± 0.1. The player loses 20 health to one `bite` at an arm, 150 ms after the head turns. The dog is free at 600 and runs to its owner. Capture settled, squirming, warning and biting. Somebody who does not know the item must name the four in order from pictures at 5 m.
16. **Milestone 4, time to answer.** Moss at `unease: 88` at a run: U is 90 after 0.33 s, but the bite comes 1,200 ms after the growl. Put Moss down 1,100 ms after the growl and expect no bite. Repeat check 15 and stroke every 1,500 ms from the start: −10 / 1.5 + 2 = −4.67 per second, so no growl comes in 30 s. In Node, trusted Moss at a run growls at 11.67 s and bites at 15.0 s for 8 health, a 4.5 kg cat bites for 5 and a 3 kg animal for 4.
17. **Milestone 4, owners.** Take the dog of 345, resolve 0.894, without asking. Expect the call at 400 ms after the hands close, steps from 1,000, and at 4,000 one incident "Dog taken" with a fine of 40 and the owner as its witness, then a confrontation. Repeat and put the dog down at 3,000 within 5 m: trust falls by 1 and there is no incident. Repeat with 1202: the incident, but no fight. The shipped dog attack never hurts the player.
18. **Milestone 4, asking.** With trust 0 the choice "Can I pick your dog up?" gives yes from 345, who is not protective, and no from 1202, who is. With 1202 as a friend it gives yes. With permission from 345 U starts at 20. At 10 m the owner asks for the dog, and only 4,000 ms later is the incident recorded. With the cat stand-in outdoors U starts at 55 and grows by +1 per second at a walk without an owner.
19. **Milestone 5, stepping in and walking.** `down(100064, 'low', {at: [46.57, 42.16]})`, which gives him 25 of 100 health, with a friend's trust. Hold E. Expect "Help walk", the arm over the shoulders at 1,100 and walking from 1,300. Walk 20 m along 75°: 1.10 m/s, 18.2 s, plus at most 0.3, centres 0.42 ± 0.02 m apart. Exactly one Alex is drawn. The `help` outcome is recorded once at 20 m and not again in a second 20 m. His health stays the same. Capture at 800, 1,100, 1,300 and in R at 10 m.
20. **Milestone 5, narrow places and ends.** Walk through `block('gate')` with an opening of 0.95 m: the friend falls half a step behind, and neither body enters the frame. In Node: 76.5 kg give 1.078 m/s, P 75 with 100 kg 0.619 and with 140 kg 0.55. E parts them in 300 ms and Space in 100, and Alex stands. Hit Alex to 0 health: he collapses and the offer becomes "Drag". A stranger with the draw at 0.71 refuses and has no offer again that day, at 0.69 accepts.
21. **Milestone 6, lift and carry.** `child({age: 6, at: [46.57, 42.16], guardian: 100063})` with permission. Expect "Lift up", the child off the ground by 1,000, seated at 1,600 with the head at 2.05 ± 0.05 m, and walking at 1.4 m/s. Without permission, with the guardian 9 m away, or with a child of 10 at 32.1 kg there is no offer and no line about a crime. Capture at 600, 1,000, 1,600 and R while walking.
22. **Milestone 6, always safe.** Walk under `block('ceiling')` at 2.00 m: the player bends and nothing touches. One at 1.80 m stops the player. Space sets the child down in 600 ms on their feet. Hit the player during the ride: the child is on the ground beside them within 450 ms with full health. Walk away from the guardian: a call at 15 m, and the child is set down at 25 m. Open the map during a ride: the child stands on the ground when it opens. Without `?qa` no child offer exists anywhere.
23. **Milestone 7, all bodies.** For the builds 50.4, 65, 78, 94.4 and 100 kg run checks 1, 2 and 19. Run check 12 for all 13 crowd dogs, one at a time, Fern, Moss and the collie. Palms stay within 0.02 m and enter by 0.01 m at most. Make one contact sheet of each group.
24. **Milestone 7, touch, language and restarts.** At 844 × 390 with touch, drag Alex, carry Moss, stroke her and let go by the buttons alone. In French every prompt and caption fits. Turn the item off and on during each of the four carries: no joint, body, slot or listener is left, and the dog is back with its owner. After 50 pickups the memory has grown by no more than 24 KB. Once Kitchener's streets can be reached, repeat checks 1, 5 and 12 at two places there that the tester picks and records.
25. **Milestone 7, cost and reduced detail.** On Ralph measure 60 s without a carry, 60 s of a drag with 20 people near, and 60 s with a dog. The item adds at most 0.20 ms per frame at the 95th percentile and 0.50 ms at most, two joints and two bodies. Play checks 2 and 15 at the full and the reduced settings: positions, times and U are the same, and in a blind comparison a viewer cannot tell which is which.
26. **Milestone 7, comparison with footage.** Someone who can play video compares the drag with Red Dead Redemption 2 or Hitman, the pickup with The Sims, and the support with a first aid film. They note the times from press to hands closed, full height and free movement, and which chosen numbers should change.

## Out of scope

- Crates and other heavy things belong to `carry-heavy-objects`, holds on people who resist to `grapple-and-holds`, and escaping from one to `break-free`.
- Carrying an adult over the shoulder, two people carrying one, stretchers and loading somebody into a car are not included. Only the player carries.
- What a dog learns from being carried belongs to `dog-behaviour`, leads to `leash-handling`, and petting on the ground to `pet-and-feed-animals`.
- New animals and bodies belong to `cats`, `dog-breeds`, `animal-rigs-and-locomotion` and `children-and-toddlers`, and hurt animals to `injured-and-dead-animals`.
- Calls to the police and the price of crimes belong to `witness-reporting`, `police-response` and `crime-catalogue`, and the dead to `resident-death-and-aftermath`.
- Healing belongs to `healing-and-treatment` and `paramedic-response`, and friendly contact to `paired-social-touch`.
