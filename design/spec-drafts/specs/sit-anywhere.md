# Sitting on chairs, benches, steps, ledges and grass

## Summary

Press E beside any seat and the student walks to it, sits at its real height and settles into a pose that suits it. The same press works on lecture-hall flip seats, library chairs, bar stools, benches, picnic tables, bus seats, stairs, low walls and plain grass. Left alone, the student slouches, crosses their legs, puts their elbows on their knees or leans back on their hands, depending on the seat. A phone, laptop, snack or drink can be used without standing up. Getting up turns the student toward the direction the camera looks, so the first step afterwards goes where the player expects. This replaces today's instant jump into one fixed pose used at every seat height.

## References

I counted no frames. Counted timing is credited to the spec whose author counted it. All other timing is chosen and not timed.

* [Animal Crossing bench exchange](https://media1.tenor.com/m/-k4qPEPgxV4AAAAC/acnh-apollo.gif), counted by [furniture-interactions](furniture-interactions.md) on 19 December 2026 at 20 frames per second. That author found the turn at frame 14, the cushion at 19 and a settled body at 23. That is 5 × 50 = 250 ms from turn to cushion and 4 × 50 = 200 ms to settle. Take both for upright seats.
* [GTA V shared sofa](https://media1.tenor.com/m/sXYWWNPgv64AAAAC/gta-couch.gif), also counted there at 20 frames per second. It shows two people on one cushion holding different relaxed poses. Take the difference between neighbours.
* [Seats for GTA V](https://www.gta5-mods.com/scripts/seats), version 1.2.1 of 19 December 2023. It has separate sit, idle and stand animations for benches, walls and ledges, and users report characters sinking into some objects. Take the three-part sequence. Avoid the sinking by fitting the body to a measured height.
* [Sit Anywhere for Cyberpunk 2077](https://www.gfinityesports.com/gaming-news/cyberpunk-2077-mod-sit-anywhere/), 3 February 2023. Players added sitting on benches, chairs and sofas, and the article says barstools were left out. Include stools.
* [Red Dead Redemption 2 idle animations](https://sidequest.zone/2020/08/27/idle-animations-denying-the-reaper-in-red-dead-redemption-2/), 27 August 2020. A seated man shifts, looks around and starts to speak while the camp carries on. Take small unprompted shifts.
* [Animal Crossing Sit Down reaction](https://www.imore.com/animal-crossing-new-horizons-hip-reaction-collection-how-unlock-winter-update-reactions), 19 November 2020. Sitting on the ground sits behind an unlock, a wheel and a menu.
* [The Sims 4 patch 1.129.39](https://sims4.crinrict.com/eng/2026/10/patch-1-129-39-2-40-2/), October 2026. The notes make people more likely to stay seated while eating at a table. Take the rule that using an item never makes a sitter stand.
* [Postural variability in sitting](https://www.mdpi.com/2076-3417/15/13/7239), 27 June 2025. Mean trunk angle was 111.9° when comfortable and 105.9° when sitting correctly. Mean knee angle was 99.4° and 93.8°. Take the 6° trunk difference and the 5.6° knee difference between slouched and upright poses.
* [Cross-legged sitting and the trunk](https://doi.org/10.3390/ijerph17134621), 27 June 2020. In the abstract, sixty people slouched more and tilted their pelvis more with legs crossed than when erect. Take a rounder back and a tilted pelvis in the crossed poses.
* [Sensorimotor correlates of sit-to-stand](https://doi.org/10.3389/fbioe.2025.1605524), 25 July 2025. In the abstract, standing has a flexion phase followed by an extension phase. Lean the trunk forward before the hips leave the seat.
* [Summary of Whyte's Social Life of Small Urban Spaces](https://braverosie.wordpress.com/2012/02/12/the-social-life-of-small-urban-space-william-h-whyte/), 12 February 2012, citing page 31. People sit almost anywhere between one and three feet up, and a ledge 30 inches deep seats people on both sides. Take both.
* [United States Access Board bench rules](https://www.access-board.gov/ada/ada-ibc-comparison/appendix/), undated, read 23 December 2026. Bench seats are 430 to 485 mm high and 510 to 610 mm deep. This range contains the game's present 0.461 m seat.

## Player experience

A student crosses the Arts Quad with a coffee. They stop at a bench, press E, step in, turn and sit back. One arm finds the top of the backrest. The coffee stays level. A click takes a sip. After half a minute the student crosses an ankle over a knee. The player swings the camera round to the library and presses E. The student leans forward, stands and turns to face the library.

The same press on the Dana Porter steps seats them two treads above their feet with elbows on knees. On a stool in the Student Life Centre the heels hook on the front rung. On a low wall the legs hang or the feet rest, whichever the height calls for. On open grass with nothing nearer to use, the student lowers one hand, sits and leans back on both.

The prompt reads Sit down at furniture, Sit on the steps, Sit on the wall or Sit on the grass. While seated it reads Stand up. Sit down and Stand up exist in the text service. The three new prompts and the refusal lines below need entries in `src/things/localized-text-system/messages.ts`. No meter fills and nothing is gained or lost by sitting.

## Behaviour and numbers

All distances are in metres, angles in radians unless marked in degrees, and times in milliseconds. H is the height of the seat top above the surface under the feet. s is the body's uniform scale, 1 for the standard student. World axes are x east, y up and z south. A seat's facing direction is (sin yaw, cos yaw). The walker's `heading` faces the opposite way, (−sin heading, −cos heading). A sitter's heading is therefore seat yaw + π. A walker whose heading equals `cam.yaw` faces where the camera looks.

### What can be sat on

|Type|Examples|Source of the place|Priority|
|---|---|---|---|
|`flip`|Lecture-hall folding seats|Furniture contract|120|
|`chair`|Library, classroom, dining and patio chairs|Furniture contract|120|
|`lounge`|Sofas, armchairs, booths|Furniture contract|120|
|`stool`|Bar, counter, laboratory and studio stools|Furniture contract|120|
|`bench`|Benches with a back|Furniture contract|120|
|`plank`|Benches without a back, bleachers|Furniture contract|120|
|`picnic`|Attached picnic benches|Furniture contract|120|
|`transit`|Bus and ION seats|Furniture contract and vehicle|120|
|`step`|Outdoor and indoor stairs|Traversal markup|120|
|`wall`|Low walls, planter rims, retaining caps, ledges|Traversal markup|120|
|`ground`|Plain grass|This item|80, or 81 with food in hand, self fallback|

[interaction-arbitration](interaction-arbitration.md) is built and ranks these. Its class order is continuation, direct hit, assisted hit and self fallback. A seat is reached within 1.77 m horizontally by key and 2.344 m by touch, with at most 0.79 m of height difference. Register grass only as a self fallback, so a bench, door, person or service always wins over it.

`Life` already registers self fallbacks at priority 80 for eating, reading and removing optical frames, and its keys sort before `sit-anywhere`. Grass at 80 would lose each tie. With food in hand register grass at 81, because primary already takes the bite. While a guide is held or optical frames are worn, offer no grass, so E keeps its present meaning.

If one physical place appears twice, the furniture record wins over the traversal record. If one step place and one wall place overlap within 0.30 m, the step wins because its feet are already measured. Remaining ties use the arbitration key.

### Height bands

The bands come from [traversal-markup](traversal-markup.md). Compare unrounded heights.

|Band|H|Feet|Hands while sitting down|
|---|---|---|---|
|`ground`|below 0.10|Same surface, forward|One hand reaches back and plants|
|`low`|0.10 to below 0.30|0.60 to 0.95 in front of the edge|One hand brushes the tread behind|
|`upright`|0.30 to 0.56|0.30 to 0.60 in front of the edge|On the thighs|
|`perch`|above 0.56 to 0.85|On a rail, on the floor or hanging|One hand on the seat edge|
|none|above 0.85|No seat is offered|None|

A furniture seat with H below 0.10 is a data error and falls back as described under missing data. Structural tops below 0.10 are not offered. The edge is the front of the top, not the hips.

### Fitting the body

Today the seated pose places the hip joint at 0.461 + 0.098s above the walker's root. Keep the 0.098s flesh offset and measure H from the foot plane. At s = 1, H = 0 gives a hip at 0.098, H = 0.461 gives 0.559 and H = 0.85 gives 0.948. That last value is the standing hip height, so the band ends there. `playLayer` applies joint rotations only and `fitContact` accepts hands only, so the hip height and both sole contacts are new code in this item. `study-terrace.ts` already raises its seated residents by 0.063 through `seatLift`. Keep that and do not add it twice.

I read the joints from `pedestrian.glb`. The leg starts at the thigh joint, 0.014s below the hips. The thigh is 0.423s and the shin 0.411s, so the leg reaches 0.834s. The ankle joint is 0.100s above the sole. For a foot on the surface the drop from thigh joint to ankle is d = H + 0.098s − 0.014s − 0.100s = H − 0.016s. Let f be the forward distance from thigh joint to ankle.

f = min(f wanted, √((0.834s)² − d²))

At s = 1 the greatest f is 0.834 at H = 0, 0.830 at 0.10, 0.784 at 0.30, 0.705 at 0.461, 0.632 at 0.56, 0.387 at 0.755 and 0 at 0.85. Above that the root is undefined. Test d first and use the hanging foot rule when d ≥ 0.834s. The walking solver in `feet.ts` holds the ankle 0.094s above its support, so blend the 0.006 difference when it takes over.

On furniture the wanted ankle is 0.53 in front of the hips. On steps the hips sit 0.15 behind the tread edge, chosen to support the thighs, so add 0.15 to any distance measured from the edge. The upright Dana Porter place is 0.531 in front of the edge and 0.32275 up. It needs f = 0.681 against a limit of 0.776, so the feet land exactly. The bottom tread is 0.161375 up with a limit of 0.821. Its published 0.775 would need f = 0.925, which the leg cannot reach. Those feet rest on flat forecourt, where traversal-markup allows 0.60 to 0.95, so use 0.60. That needs f = 0.75, which fits. On any other low place use the published foot point, shortened to the limit if the same surface continues there. Otherwise refuse the place.

For `perch`, use the first rule that holds:

1. A rail or rung whose top is 0.36 to 0.53 below the seat top takes the heels. The `sideChair` stool in `dining.ts` used at the Student Life Centre has its seat top at 0.755 and a front rung topping out at 0.255, so it is 0.500 below. The 0.53 is chosen.
2. A floor within the reach formula at f of at least 0.20 takes one or both soles. At s = 1 this means H of at most 0.826.
3. Otherwise both feet hang with the shin 0.15 rad behind vertical. The angle is chosen so relaxed heels do not enter the wall.

Hold hip and sole contacts to the contact limits of [character-animation](character-animation.md), 0.005 m and 0.05236 rad. If the fit fails, correct the pelvis by at most 0.13 m. If it still fails, refuse the seat before anything moves.

### Sitting down

Time 0 is the accepted E down. The body first walks to the edge stance at the [furniture-interactions](furniture-interactions.md) speed. For route length L the walk lasts max(300, ceil(1000 × L/1.28)). L = 0 gives 300. A route longer than the selection reach gives no offer, so the longest walks are ceil(1382.8) = 1383 by key at 1.77 and ceil(1831.3) = 1832 by touch at 2.344. Call the end of the walk A. On `ground` there is no walk and A = 0.

The edge stance is where the body, with its back to the seat, starts to lower. For a step or wall it is the published foot point. For furniture take the first of these where the posed legs and trunk clear every solid: 0.45, 0.55, 0.65 or 0.75 in front of the seat point, then the nearer side and the farther side at 0.45 or half the distance to a linked neighbour, whichever is less. These are chosen. The side places serve chairs tucked under a table.

Do not test the edge stance with the standing capsule. Its 0.29 radius does not fit between lecture rows, where the gap is about 0.485, or against a deep chair. Walk with the capsule to the last clear point on the route and record it as the entry stance. From there move to the edge stance as an anchored transfer at the same 1.28 m/s, tested with the posed body. If no edge stance is clear but the entry stance is within 0.95 of the seat, move straight between them during the contact interval and list the seat as `tight` in the census. A present seat that fails even this keeps today's immediate sit and is listed as `immediate`, so no seat becomes unusable. Once furniture-interactions is installed, its authored stance replaces this search.

|Band|Contact after A|Settled after A|
|---|---:|---:|
|`upright`|250|450|
|`perch`|300|500|
|`low`|480|680|
|`ground`|550|900|

The upright values are the counted ones. The hip falls 0.948 − 0.559 = 0.389 in 250 ms, a mean of 1.556 m/s. Keep that mean for longer falls. The deepest `low` seat falls 0.948 − 0.198 = 0.750, giving 482, rounded to 480. Grass falls 0.850, giving 546, rounded to 550. All bands then take 200 to settle, and `ground` takes 150 more because the legs unfold after contact. The perch value is chosen, 50 longer than upright, because the body slides onto the edge.

Turn by the shortest way across the whole walk, so the back faces the seat at A, as furniture-interactions does. An exact half turn goes clockwise. Hip height and travel use u²(3 − 2u) over the contact interval. No part of the body may enter the seat by more than 0.005 m before contact. Draw the first idle pose when E is accepted, so the settle leads into it.

Only the Biology 1 lecture hall has moving pans today, through [folding-seats](../../src/folding-seats.ts). The fixed chairs of MC 2066 do not fold. A pan opens while the body is within 0.335 m, at 12.5 fold units per second. It turns 1.277 × n²(3 − 2n) rad from open, where n runs from 1 shut to 0 open, so 0.05 rad needs n ≤ 0.1186 and (1 − 0.1186)/12.5 = 70.5 ms. From 0.45 ahead the body crosses 0.335 at about 81 ms, so the pan is ready near 152, before contact at 250. It must be within 0.05 rad of open before contact. If a neighbour's bag or a fault stops it, cancel and return control.

### Seat pose variety

The wanted pose depends on seat type and band. Each cell is an integer weight. A dash means never.

|Pose|flip|chair|lounge|stool|bench|plank|picnic|transit|step|wall|ground|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|`upright`|3|3|1|3|2|3|1|4|1|2|-|
|`slouch`|4|3|5|-|3|-|-|3|-|-|-|
|`ankle-on-knee`|1|2|3|-|3|2|-|-|-|1|-|
|`knee-over-knee`|1|2|2|2|2|1|-|1|-|1|-|
|`ankles-crossed`|2|2|2|-|2|2|1|2|2|2|-|
|`elbows-on-knees`|1|1|1|-|2|4|-|1|5|3|-|
|`lean-back-hands`|-|-|-|-|-|2|-|-|3|3|5|
|`arm-along-back`|-|-|2|-|3|-|-|-|-|-|-|
|`forearms-on-table`|3|4|-|5|-|-|6|-|-|-|-|
|`chin-on-hand`|1|2|-|2|-|-|2|-|-|-|-|
|`heels-on-rail`|-|-|-|5|-|-|-|-|-|-|-|
|`legs-hanging`|-|-|-|2|-|-|-|-|-|4|-|
|`one-leg-out`|-|-|-|-|-|-|-|-|3|-|2|
|`knees-up`|-|-|-|-|-|-|-|-|3|-|3|
|`cross-legged`|-|-|-|-|-|-|-|-|-|-|5|
|`side-prop`|-|-|-|-|-|-|-|-|-|-|2|
|`window-lean`|-|-|-|-|-|-|-|2|-|-|-|

The weights are chosen from what each seat supports. Remove a pose before drawing when its condition fails:

* `slouch` and `arm-along-back` need a back. `arm-along-back` also needs the neighbouring place on that side to be free.
* `ankle-on-knee` needs H from 0.38 to 0.56 and 0.25 of clear space beside the raised knee.
* `knee-over-knee` needs 0.12 between the thigh and any table.
* `elbows-on-knees` needs H of at least 0.25 on furniture. Steps allow it from 0.15, since the feet sit lower.
* `lean-back-hands` needs 0.45 of clear top behind the hips, or open turf. Whyte's 0.762 ledge passes.
* `forearms-on-table` and `chin-on-hand` need a table edge 0.15 to 0.45 ahead of the hips and 0.20 to 0.32 above the seat top. A flip seat needs its tablet down.
* `heels-on-rail` needs rule 1 above. `legs-hanging` needs rule 3.
* `window-lean` needs the window place on that side.

If everything is removed, use `upright`. On `ground` use `cross-legged`. Both need nothing.

Sum the remaining weights to W, draw r in [0, 1) and take the first pose, in table order, whose running total exceeds rW. For a full `bench` list the weights are 2, 3, 3, 2, 2, 2 and 3, so W = 17. A draw of 0 selects `upright`. A draw of 0.5 gives 8.5 and running totals 2, 5, 8 and 10, so it selects `knee-over-knee`. A draw just below 1 selects `arm-along-back`.

Hold each pose for 18,000 + 22,000r with a new draw, giving 18 s up to just under 40 s. Then draw again, excluding the current pose if another remains. Change pose over 900. Between changes play a small shift every 6,000 + 8,000r, giving 6 s up to just under 14 s. These durations are chosen to be noticed by someone resting for a minute.

Seed the draws from the save's world seed, the actor ID, the seat ID and the count of sits. The same reset gives the same sequence. If neighbours still match, the later sitter excludes the neighbour's current pose when more than one remains.

### Making hundreds of variants

Author 17 poses. Bake left and right versions of the 11 lopsided poses, which are `ankle-on-knee`, `knee-over-knee`, `ankles-crossed`, `lean-back-hands`, `arm-along-back`, `chin-on-hand`, `one-leg-out`, `knees-up`, `side-prop`, `window-lean` and `heels-on-rail`. That is 6 + 2 × 11 = 28 bases. Three arm arrangements each give 28 × 3 = 84 base poses. Each keeps the pose's stated free hands.

Add per-person offsets from the stable body seed: trunk pitch ±0.05 rad, pelvis yaw ±0.06 rad, knee spread ±0.04 m and sole placement ±0.03 m. All are chosen to stay inside the fit limits. Four clearly separate offset sets give 84 × 4 = 336 distinguishable bodies before clothing and build. Clip the offsets when they would break a contact.

The authored trunk angle is 106° in `upright` and 112° in `slouch`, rounded from 105.9° and 111.9°. The knee is 94° and 99° where the seat height permits. A height fit overrides the knee angle and leaves the trunk angle alone. `slouch` moves the pelvis 0.06 m forward. Crossed poses add 0.05 rad of pelvis tilt and 0.05 rad of trunk rounding. These three amounts are chosen.

Seated breathing is a fixed 2.65 rad/s today. Give it the 2.4 to 2.9 rad/s person rate that character-animation uses for walking. The head may look at people and events through that spec's gaze layer. Seated yaw limits are ±1.0 rad for the head and ±0.35 rad for the chest, both chosen.

### Using things while seated

The held item belongs to [held-item-use](held-item-use.md) and [phone-in-hand](phone-in-hand.md), which are not built, and to the inventory. This item supplies the free hands and a steady socket.

|Pose|Free hands|Phone|Food or drink|Laptop|
|---|---:|---|---|---|
|`upright`, `slouch`, `ankles-crossed`, `heels-on-rail`, `legs-hanging`, `cross-legged`, `one-leg-out`|2|Yes|Yes|Yes if the lap or table rule passes|
|`ankle-on-knee`, `knee-over-knee`, `knees-up`|2|Yes|Yes|Move to `upright` first|
|`forearms-on-table`|2|Yes|Yes|On the table|
|`elbows-on-knees`, `arm-along-back`, `chin-on-hand`, `side-prop`, `window-lean`|1|Free hand|Free hand|Move to a two-hand pose|
|`lean-back-hands`|0|Release one hand|Release one hand|Move to a two-hand pose|

When an item needs hands, call `requestHands` with 1 or 2. If the pose has enough, answer at once. If one more hand is needed and the other can keep supporting the trunk, release it over 300. Otherwise blend to the first compatible pose of `upright`, `cross-legged` or `forearms-on-table` over 300. The item's own timeline starts at the answer. Its later times stay with its owner. Change only among compatible poses until the item is put away.

A laptop uses a table under the forearm rule if one is present. Otherwise it needs a lap: thighs within 0.20 rad of level, 0.30 m clear in front of the trunk, and band `upright`, `low` or `ground`. A `perch` seat without a table refuses with "There's no room for the laptop here". `transit` allows a lap laptop.

A drink stays within 0.09 rad of level while sitting down, changing pose and standing, unless held-props gives that container another limit. Its owner decides any spill.

Primary, touch Use and the controller trigger use the held item. Primary already takes a bite or sip today, also while seated. E while seated today takes a bite first and offers Stand up only when nothing is left, because `Life.offer` returns the consume action before the stand action. Milestone 1 swaps that order for seated bodies, so E always means Stand up while seated and the prompt says so. A standing student keeps today's E bite. `tests/activities.test.mjs` drinks through `act()` while seated and must move to the primary path in the same milestone.

### Getting up

E, movement of magnitude above 0.1 or Space starts standing. Space is consumed and does not jump. In a linked row, A or D shifts instead, and at the end of the row it is consumed and the student stays seated. Where a seat has no neighbour link, A and D stand the student. Touch uses the stick and the interact button in the same way. Let S be the start.

|Band|Unload ends|Standing done|
|---|---:|---:|
|`upright`|S + 150|S + 350|
|`perch`|S + 150|S + 400|
|`low`|S + 150|S + 540|
|`ground`|S + 260|S + 700|

The upright pair is from furniture-interactions. For `low`, 0.750/0.389 × 200 = 386, rounded to 390, plus 150 is 540. Grass gives 0.850/0.389 × 200 = 437, rounded to 440, plus a longer 260 unload for tucking the feet and pushing with one hand, for 700. The perch value is chosen for the step down.

At the end of the unload, read the live camera yaw once. The target heading is that yaw. Let Δ = wrap(target − heading), with wrap returning a value above −π and at most π. Turn from the end of the unload at up to 8 rad/s:

turn time = ceil(1000 × |Δ|/8)

Δ = 0 gives 0. Δ = π/2 gives 197 and Δ = π gives 393. The turn ends at S + 150 + 393 = S + 543 for a full reversal from a bench. The rate is chosen. Turn about the planted feet with small steps.

Movement control returns at the standing-done time, even if the turn is unfinished. Steering then replaces the turn from its current angle. W agrees with the turn, because it travels where the camera looks. With S, or A or D without a neighbour link, the movement direction wins at the standing-done time. The camera does not move.

The exit position and heading have different owners. This item sets the heading in every case, although furniture-interactions and today's `Life.stand` restore the old one. For furniture, the position is the first of these:

1. The aisle place, where the seat has one. Only transit seats do today.
2. The original return pose of furniture-interactions, if it is within 0.95 of the seat and clear.
3. The clear point nearest the seat on the recorded route, if it is within 0.95. Reaching a farther one in 200 ms would be a slide.
4. Otherwise, as in a lecture row, rise at the edge stance by S + 350, or S + 400 on a perch, and walk the recorded route back to the entry stance at 1.28 m/s. Control returns on arrival, so the standing-done time grows by ceil(1000 × length/1.28). A row shift adds its path to the route.

The 0.95 is chosen. For a step, wall or grass, test in order the foot point, 0.35 in front of it, 0.45 to the camera's side, 0.45 to the other side, and the entry stance. Take the first with a clear standing capsule of radius 0.29, dry walkable support, a height change within the controller's 0.20 step limit and a clear swept path. On stairs the seated feet use the drawn tread and the standing body uses `Physics.height`, so blend between them while rising.

If no position is valid, stay seated and say "There's no room to stand here". Test again on the next press. Do not queue a stand. The damage model's two calls to `Life.stand` are synchronous, so keep an immediate forced stand for them.

### Grass

Grass is eligible when all of these hold:

* The body is grounded, outdoors, upright, moving at no more than 0.10 m/s and has no stronger permitted interaction.
* The turf test [lawnAt](../../src/grass.ts) passes at the hips, at both soles and at the four corners of a rectangle 0.60 wide that runs from 0.30 behind the hips to 0.95 ahead.
* The slope is no more than 15°, which is the limit traversal-markup uses for lying down.
* Nine height samples on a 3 × 3 grid over that rectangle stay within 0.06 of their best-fit plane.
* A volume 0.60 wide and 0.95 high over the rectangle is clear of solids and other reservations.
* `snowDepthM` from environment-state is no more than 0.05. The game's own estimate never exceeds 0.05, so only a measured report or a test value can refuse the grass. Wet grass is allowed.

The sitter keeps the body's heading, so the view stays the player's choice. Tilt the pelvis with the ground by at most 0.262 rad, which is 15°. On a slope above 6° where the student faces uphill or sideways, turn them to face downhill during the first 300, because the hips would otherwise slide. The 6° threshold is chosen. `groundAt` returns its slope in degrees.

E works as soon as the place is eligible. The Sit on the grass prompt appears only after 1,000 of standing still, a chosen delay that stops it flashing while a player crosses a lawn. Delay only the drawn label. Arbitration refuses a press whose shown winner differs from the fresh one, so the offer itself must be registered at once.

With Node I sampled the lawn class every 5 m across the 3,400 m square. Of 237,173 grass samples, 198,416 are at 6° or less, 34,410 are above 6° and up to 15°, and 4,347 are steeper. So 232,826/237,173 = 98.2 % passes the slope rule before obstacles are tested. `lawnAt` accepted 204,253.

### Press timeline and event order

|Moment|Result|
|---|---|
|E down|Select, reserve and accept, or refuse. Zero presses are buffered|
|E repeat, hold or release|No effect|
|E down again before settled|Consumed with no effect|
|Movement before contact|Cancel, release the seat and return to normal in 100. From inside a row, walk back to the entry stance first|
|Movement between contact and settled|Start standing from the present pose|
|Contact|Commit the seated body and its support|
|Settled|Start idle poses, item use and row shifts|
|E, movement or Space after settled|Start standing|
|Standing done|Release the seat and return control|

Events carry a sit ID, seat ID, revision, actor and time. The orders are:

* Success is `begin`, `contact`, `settled`, any number of `pose`, `standBegin`, `released`, `stood`.
* Cancellation before contact is `begin`, `cancelled`, `released`.
* A miss at contact, because the seat changed, is `begin`, `missed`, `released`.
* A refusal is `refused` with one reason. No other event follows.
* A forced exit is `interrupted`, `released`. The physical owner then controls the body.

`released` always happens exactly once for each `begin`. A callback after `released` is ignored by comparing the sit ID.

### Camera

Today the seated focus drops 0.375 from the walker's root. Make the seated root the foot plane, and replace the drop with clamp(0.836 − H, 0, 0.836). H = 0.461 gives the same 0.375. H = 0 gives 0.836, 0.32275 gives 0.513, 0.755 gives 0.081 and 0.85 gives 0. On stool S the focus base is 3.459 − 0.375 = 3.084 today and 3.165 − 0.081 = 3.084 afterwards. Code that compares the walker's height with `point.y` while seated must use the seat point. Keep the 11/s ease, the 2.034 m indoor boom and every other term in `camera.ts` that depends on sitting. On furniture keep the existing yaw adjustment beyond 1.94 rad and the lecture-screen framing. On steps, walls and grass do not change yaw or pitch. The third-person camera owns collision.

### Moving along a row

A and D move to a linked free place by the furniture-interactions rule, 328 with a 0.149 rise. D takes `point.right` and A takes `point.left`. The same press on a step or wall run from traversal-markup moves 0.60 to the next free slot with the same timing. The wall points already in the game are 1.215 apart in the Arts Quad and have no links, so A and D stand the student there. There is no shift on grass.

## States and edge cases

States: `free`, `approach`, `sitting`, `settled`, `shifting`, `standing`, `forced`. Only `settled` allows item use to begin. An item already in use continues through `sitting` when its owner permits, such as a phone call.

* **Seat taken.** An occupied place gets no offer, as today, so E there does nothing. If somebody reserves it after the prompt appears, or `sit` is called directly, refuse with "That seat is taken". Residents do not reserve today. The present test reads only `crowd.selected`, within 0.494 m, or 0.441 m where the seat has an aisle. Keep it for residents without reservations. If both actors request in one tick, the lower arbitration key wins.
* **Seat changes.** Compare the revision at begin, at A and at contact. A moved, broken or covered seat before contact gives `missed` and leaves the body standing at its present clear position. After contact a broken seat becomes a forced exit through the physical owner.
* **Snow, spills and fresh paint.** Snow above 0.05 covers an outdoor seat. Other seat surface conditions are allowed and reported in the contact event, so clothing or weather items can mark the clothes.
* **Hit while seated.** A light hit may play a seated reaction from its owner. A knockdown, ragdoll, vehicle strike or explosion cancels the sit at once and the physical owner receives the pose, velocity and support. The seat stays where its own physics puts it.
* **Contact with another body.** A walking person treats a sitter's feet and shins as solid and steps round. A thrown ball strikes the sitter and bounces under its own owner's rule. The sitter does not move a resident who stands in the way. The approach waits at most 500, then cancels.
* **Talking.** While seated, player-activity-state allows only standing, shifting, held-item use, jump, exit and movement, so the student cannot start a conversation.
* **Slides and the piano.** Playground slides and the piano bench also use `life.seat`. They keep today's path until `playground-play` or an instrument item replaces it.
* **Fixed and loose seats.** A fixed seat never moves. A loose chair may slide up to its owner's scoot distance during the approach. If physics moves it more than 0.02 m after A, treat it as changed.
* **Walls and glass.** Any solid between the body and the entry stance removes the offer, including clear glass. The back-of-seat test in [life.ts](../../src/life.ts) stays. During a turn on standing, limbs tuck against a wall within 0.29 m. The heading still completes.
* **Doors.** A place in a door's swept arc is not offered. A closed door blocks the route. If a door opens into the approach, cancel and let the door owner resolve it.
* **Floors.** A seat needs the same level and connected support as the body. A lecture-hall row above or below is never eligible through the slab.
* **Vehicles.** A seated rider keeps the vehicle's frame. Standing on a moving bus uses the vehicle's support and its aisle. If the vehicle despawns, its owner ends the ride before the seat is freed.
* **Lecture seats.** The view turns to the screen as today. When class starts or ends nobody is forced up.
* **Stairs in use.** Sitting on steps never blocks a whole flight. Measure the whole tread across all its bays, and refuse a place unless one continuous clear run of at least 0.90 would remain. A tread narrower than 0.60 + 0.90 = 1.50 therefore refuses everybody. The 0.90 is chosen for one person passing.
* **Roads.** Paths, roads, parking lots, tracks and floors never offer ground sitting.
* **Missing height.** Use the fallback under Interfaces, mark the record `assumed` and count it. Never refuse an existing furniture seat for this alone.
* **Failed animation file.** Catch the error inside this item, because one feature that fails during startup rolls back every feature and stops the map. Use the current procedural pose with the height fit, log once and retry on the next page load. Sitting still works.
* **Teleport, floor change, load or restart.** Release the seat, stop the layers and place the body standing. `life.reset()` clears the seat today but does not move the body, so its caller supplies the place. Ignore an answer from an earlier generation.
* **Saving.** The game does not save the player's position or seat today, so a reload starts standing at the normal spawn. Save nothing here. If a later item saves the position, give it the standing exit pose and never a seat token.
* **Pause.** The simulation clock drives every duration, so pausing holds the pose. Closing a menu leaves the student seated.

No action uses a hold or repeated tap. Reduced motion skips the small shifts and makes pose changes last 1,500.

## Interfaces

### Service

Code lives in `src/things/sit-anywhere/`. The thing registers `ctx.get('sit-anywhere')`. None of these calls exists yet. Milestone 1 delivers all except `registerPose`, `setPose` and the hand requests, which milestone 3 delivers:

* `offers(view)` returns seat candidates for steps, walls and grass. Furniture candidates come from the furniture contract. This item adds only their fitted posture.
* `sit({actor, seatId, revision, input})` returns `{sitId}` or `{refused}`.
* `stand(actor, {cause, yaw})` starts standing. If `yaw` is absent it reads the camera for the player and keeps the seat's facing for a resident.
* `shift(actor, side)` moves along a row.
* `seated(actor)` returns an immutable `{sitId, seatId, type, band, H, heading, state, pose, freeHands, contactAt, settledAt, assumed}` or null.
* `reserve({seatId, actor, revision, until})` and `release(token)` cover steps, walls and grass, and furniture until its contract exists. After that they pass furniture to the contract, so there is a single holder.
* `requestHands(actor, 1 or 2)` returns `{token, readyAt}` or `{refused}`. `releaseHands(token)` ends it.
* `registerPose({id, types, bands, weight, needs, freeHands, clip})` returns a removal function. Weight 0 makes a pose available only by name. An unknown type, band, need or clip throws an error that names it.
* `setPose(actor, id)` lets a social or work item ask for a pose. It is refused if a condition fails.
* `subscribe(listener)` delivers the ordered events after the state change. A listener that throws is logged and skipped, and slow work belongs outside the call.

### What is needed from other items, with fallbacks

The furniture contract, furniture-interactions, traversal-markup, held-item-use, phone-in-hand and the third-person camera have specs but no code yet. The others exist.

|Need|Owner|Until it exists|
|---|---|---|
|Furniture place, facing, feet, entry, exit, occupancy|[furniture-asset-contract](furniture-asset-contract.md) `points` and `reserve`|Read `ActionPoint.seat`|
|Seat type, height, back, table, arms|This item's records, because the contract's points have no such fields|The type table below|
|Contact timing, rows, exits|[furniture-interactions](furniture-interactions.md)|This item runs the same numbers itself|
|Step and wall slots, feet, clearance|[traversal-markup](traversal-markup.md) `near`, `get`, `check`. It has no reservations, so this item reserves|No step or wall is offered beyond the wall points already in `site.activity`|
|Ground height, slope and class|[ground-surfaces](ground-surfaces.md) `groundAt`, with `lawnAt` for turf|Not needed|
|Ranking and prompts|[interaction-arbitration](interaction-arbitration.md) `register`|Not needed|
|Rig, contacts and layers|[character-animation](character-animation.md) `bindBody`, `fitContact`, `playLayer`, `stopLayer`|No body file has a seated clip or a clip loader today, so this item adds the loader|
|Permission and body state|[player-activity-state](player-activity-state.md) `can`, `begin`, `commit`, `recover`, `finish`, `cancel`|Not needed. Only the owners `life` and `transport` may set the seat, so act as `life`|
|Items|held-item-use, phone-in-hand, [held-props-and-grips](held-props-and-grips.md)|The present consume action|

Traversal markup has no query for a place to sit on turf. Its `lieAt` needs a longer body area and would refuse valid sitting places. This item therefore owns the grass rule above.

Today no seat stores its height. Several builders raise the whole base instead, for example by 0.246 in [the diner](../../src/city-diner.ts), and the avatar's feet float. In my Node census I compared each indoor seat base plus 0.461 with its storey's floor. Of 32,145 seats, 19,814 fell in `upright`, 1,438 in `perch`, 5,592 below 0.30 and 5,301 above 0.85. The last two groups are mostly ordinary seats on raked floors, so a floor lookup cannot tell them from true stools. The builder must record the foot plane.

Extend `Activity.seat` and `Room.seat` with an optional `{type, feet, top, rail, back, table}`. In the fallback, H = point.y + 0.461 − feet when `feet` is recorded. When it is not, use H = 0.461 with the feet at point.y, which is today's result. An explicit `top` replaces point.y + 0.461, because wall builders use other offsets: 0.437 in `arts-quad.ts` and 0.446 for the caps in `site.ts`. Fill the records in this order: stools, tiers, picnic tables, walls, transit, then all others.

### Existing code this changes

* [life.ts](../../src/life.ts): `act` stops teleporting, `stand` stops restoring the old heading, `shift` keeps its numbers and calls the service. Add `life.sitting` for the approach, which holds movement. Set `life.seat` only at contact and clear it at `released`. Setting it at `begin` would draw the seated pose and drop the camera during the walk. Step, wall and grass places also need a `point` with x, y and z, because the activity state reads it. Add `life.seatSettled`.
* [actions.ts](../../src/actions.ts), [room.ts](../../src/room.ts) and [site.ts](../../src/site.ts): seat records gain type, feet and top.
* [base.ts](../../src/things/character-animation/base.ts): the seated branch takes H and stays as the failure fallback.
* [people.ts](../../src/people.ts): `seated`, `study` and `dining` keep working for residents.
* [camera.ts](../../src/camera.ts): the focus drop above.
* [main.ts](../../src/main.ts): `use()` begins an anchored `life` action and today commits and finishes it at once. For a sit, hold the token through the approach, commit at contact and finish at settled. `go()` and floor changes call `life.reset()`, which now releases the service's token. Add a `seatQA` getter to the `walk` object, which is a fixed literal.
* [folding-seats.ts](../../src/folding-seats.ts): no change of speed. It exposes no angle today, so add a read-only one for each pan.

These read `life.seat` or call `life.stand` and must keep working: `connections.ts`, `cycles.ts`, `device-services.ts`, `learning.ts`, `neighbours.ts`, `picnic-view.ts`, `recovery.ts`, `repairs.ts`, `damage-model/world.ts`, the bins, live and tables files of food-and-drink-items, the orders, pack, qa-coverage and thing files of held-props-and-grips, the movement test courses, `throws.ts` and `falls.ts` of physics-and-ragdoll, and `capture-harness/browser.mjs`.

Tests that expect an instant seat need a shared helper that advances to `settled`. Search `tests/`, `src/things/` and `tools/` for `.act(` with `.seat`, including `tests/activities.test.mjs`, `tests/shops-seats.test.mjs`, `tests/arts-furniture.test.mjs`, the `tests/west-*`, `tests/eng-*` and `tests/city-*` files that sit, `src/things/player-controller/ownership.test.mjs`, `src/things/physics-and-ragdoll/falls.test.mjs` and `tools/survey/seat-check.mjs`. The shops test and the seat check also expect the exact starting place after standing. Change that to the exit rule and heading.

The lecture case of movement-test-courses presses E at tick 6 and again at tick 48. The new sit settles at least 97 ticks after the first press, because the straight route alone is 1.476 m, or 1,153 ms, plus 450. Its second press must wait for `settled`. Milestone 1 makes that change. No saved value changes.

### Hooks for dependent items

|Item|Uses|
|---|---|
|`transit-rider-body`|`transit` type, `setPose`, vehicle frame, `stand` with an aisle|
|`laptop-and-computer-use`|`requestHands(2)`, lap or table socket, `seated().band`|
|`lie-down-and-sleep`|`seated` as the start of lying on grass or a bench, then `reserve` for the larger area|
|`eat-and-drink`|`requestHands(1)`, table rule, level drink|
|`playground-play`|`registerPose` for swings and slides, with its own moving support|
|`benches`|Types `bench` and `plank`, places at 0.60, back and arm records|
|`sitting-leaning-lying-poses`|`registerPose` and shared clips for residents|
|`lean-and-idle`|The same draw, hold and shift rules, without a seat|
|`picnic-tables-and-firepits`|Type `picnic`, table edge, both-side entry|
|`movement-test-courses`|`reserve`, `seated` readback, the refusal event and an occupied fixture|
|`smart-object-actions`|`sit`, `stand` with a yaw, `subscribe`|

Residents use the same reservation. They choose where and when to sit in their own items.

## Coverage

The map has 35,340 furniture seat points today: 3,195 outdoors and 32,145 indoors. The furniture-interactions census and my Node census agree on both counts. Of the indoor seats 20,800 have a neighbour link. Bus and ION seats are created separately and are not counted.

Every one of these gets a type. Type each seat from its builder and not from the height groups above. Picnic tables contribute four places each.

Steps and walls come from traversal markup across campus, both cities and enterable interiors. That item delivers Dana Porter in its milestone 2 and the city in its milestone 7. On the Dana Porter steps alone there are 12 × 8 = 96 places, 84 upright and 12 low. The passing rule lets fewer be used at once. Grass covers every lawn that passes the rule, including parks, yards the player may enter and residence courts. Sitting adds no permission to be on private ground.

Milestone 4 fails if one placed seat has no type or if one still uses an assumed height without a written reason.

## Art direction

This item draws no new object. Its standard is the approved human figure from the [asset pipeline](asset-pipeline.md) reference set, seated on the approved bench. Render each pose beside both, from the front, the side and the play camera.

The student should look at ease and slightly unposed. Weight is visible: the trunk leans before the hips rise, the thighs press the seat, the hands spread when they carry weight and the shoulders drop after contact. Avoid mirrored arms, locked elbows and hands that hover above the knees. Skirts and long coats limit `ankle-on-knee` and `one-leg-out` through a clothing flag when the wardrobe supplies one.

Author the clips in Blender from scripts at `tools/things/sit-anywhere/` with a `recipe.json` and `build.py`. Export one animation GLB to `public/assets/things/sit-anywhere/seated.glb` on the 17-joint rig. Do not copy or trace any reference clip.

Sounds use the audio system: a cloth brush at contact, a wood, plastic or metal creak by the seat's material, a soft press on grass and the flip seat's own return. Contact is at most 6 dB above the walking footstep on that surface. Vary each among at least four versions.

### Budget

|Cost|Limit|
|---|---:|
|Triangles, draws and texture memory|0|
|Texture format|None, since there are no textures|
|Animation file in memory|1 MiB|
|Player update, seated|0.02 ms on Ralph|
|Each further seated body using the library|0.005 ms|
|Worst visible case, 1 player and 40 bodies|0.02 + 40 × 0.005 = 0.22 ms|
|Grass eligibility test|0.05 ms, at most 5 times per second|

All time limits are chosen. Before milestone 1 changes any code, the builder records today's seated update time in the view of check 13 and writes it in the check output. The grass test runs at 5 Hz, and a press always runs it once more, outside that count.

Estimate the file with 16-bit quaternions, 8 bytes per joint. One second at 30 frames on 17 joints is 30 × 17 × 8 = 4,080 bytes. The 28 bases at 6 s use 685,440. Eight entry and exit clips averaging 0.7 s use 22,848. Twenty small shifts of 2 s use 163,200. The sum is 871,488 bytes. The arm arrangements are single additive frames, 84 × 17 × 8 = 11,424 bytes, making 882,912 bytes, or 0.84 MiB, under the limit.

The crowd owner may simplify distant bodies, but the seated pose must not change then.

## Milestones

```json
[
  {"title":"Sit at the real height and stand toward the camera","goal":"Replace the teleport on furniture with an approach, a height-fitted sit, exclusive places, a safe stand and an exit heading taken from the camera, in upright and perch bands. E stands a seated student even with food in hand."},
  {"title":"Sit on steps, low walls and grass","goal":"Offer step, wall and turf places with the low and ground bands, correct ranking behind real seats, safe exits and refusals for slope, snow, traffic and blocked space."},
  {"title":"Idle poses and using things while seated","goal":"Ship the authored pose library with weighted choices by seat type, small shifts and hand requests for a phone, laptop, food and drink without standing up."},
  {"title":"Cover every seat on the map","goal":"Type every indoor, outdoor and vehicle seat with a measured foot plane, exercise each type across both cities, and hold the performance limits in the busiest seated view."}
]
```

## Acceptance checks

None of these has been run, because the feature is not built. At revision `d59661e5` I visited every start and wide camera below in the game. All are clear. E takes the named seat today at T, M, W, B and S. At B and S a flatter view takes another seat, so keep the pitches given. D and G have no offer today. In M's view one whole update took 28.2 ms, or 31.4 at the 95th percentile, on another Mac than Ralph.

Milestone 1 supplies `node tools/things/sit-anywhere/check.mjs N OUT`, where N is the milestone and OUT is an output directory outside the source. Each milestone adds its own cases. Milestone 1 also delivers `walk.seatQA`, on localhost with `?qa`. None of it exists today:

* `reset(case)` loads a case below. `place(seatId, distance, bearing)` puts the body on clear support facing the seat and fails if the capsule is blocked.
* `draw(list)` supplies the pose draws. `pose(id)` forces a pose. `occupy(seatId)` seats a test body with its own reservation, outside `crowd.selected`, and `vacate(seatId)` removes it. A test body cannot be talked to and is gone after a reload.
* `block(seatId, shape)` and `unblock()` add and remove a named solid. `cover(depth)` pins `snowDepthM`. `revise(seatId)` changes the seat's revision. `seat(record)` adds a test seat, step or wall with a stated top, foot plane, table and links. `grass(sample)` runs the grass rule on supplied heights, turf, snow and speed.
* `advanceTo(ms)`, `snapshot()`, `events()`, `record(camera)`, `measure()` and `dispose()` control the run. Milestone 3 adds `give(item)`, which places a sandwich, a coffee or a test item needing one or two hands.

Register the cases with `registerCapture('sit-anywhere', {prepare, ready, target, observe, dispose})` from the capture harness. Run on Ralph in headless Chrome with Metal at 1440 by 900, scale 1, a new profile, muted, with fixed 1000/60 ms steps. Set the case fields `when: 2026-10-06T13:00:00-04:00`, `sky: Clear` and `seed: 37`. The harness reads the minute, 780, from the local time written in `when`, so a time ending in Z gives the wrong minute. Wait for `walk`, `body.ready`, hidden loading layer, the named room and the adapter's `ready('sit-anywhere/settled-room')`. A missing wait fails after 90 s. Freeze residents and chance events. Allow one step, 16.7 ms, on every stated time. Record the player view and an independent 56° wide camera that never supplies aim. Times below are relative to the accepted E down. Read A and the route length L from the snapshot, and require A = max(300, ceil(1000 × L/1.28)).

Cases, with positions as (x, z) or (x, y, z):

* **T, court chair.** From interaction-arbitration: player (37.209732, 42.022923), ground 5.593823, pitch 0.78, yaw 0.884970, arm 4.85. Use its 960 by 540 view, at minute 780 instead of its 720. Seat base A is (36.028671, 5.664, 41.056408) with seat yaw 0.47556. The walked paving 0.53 in front is 5.631, so record that foot plane and H = 5.664 + 0.461 − 5.631 = 0.494. The straight distance is √(1.181061² + 0.966515²) = 1.526, inside the reach. The capsule is blocked up to 0.60 in front and clear from 0.70. The chair has no neighbour link. Wide from (39, 11, 46) toward (36.57, 6, 40.78).
* **M, lecture hall.** From movement-test-courses: MC 2066, level 2 at (−140.108052, −201.946689), yaw 2.034950. The chair is (−141.364851, 3.973, −201.317494), seat yaw 0.464154, floor 3.973, H = 0.461. Its left neighbour (−140.9115, −201.5445) ends the row and its right neighbour is (−141.8182, −201.0905). Wide from (−139.4, 6.05, −199.9) toward (−140.75, 4.68, −201.8).
* **B, flip seat.** Biology 1 level 1, seat (−107.5801, 2.9120, −105.2394), yaw −1.07551, H = 0.461. Left is (−107.3164, −104.7384) and right is (−107.8547, −105.7349), both free. Use `place` at 0.45, which is (−107.9760, −105.0255) with walked height 3.0405, and pitch 0.75. Wide from (−110.44, 4.81, −106.14) toward (−107.58, 3.40, −105.24).
* **S, stool.** Student Life Centre level 1, stool at (−254.4513, 3.4590, −168.4244), floor 3.1650, seat yaw 1.2796. H = 3.459 + 0.461 − 3.165 = 0.755. The table is directly in front, so use `place` at 0.70 behind the stool, which is (−255.1218, −168.6254), with pitch 0.90. The stool has a ladder back 0.44 high between that place and the seat, and only 0.29 between it and its neighbours. The move is therefore `tight`, and the body may cross that back until furniture-interactions pulls the stool out. The table edge is about 0.205 ahead of the hips and 1.049 − 0.755 = 0.294 above the seat top. Wide from (−251.5, 5.4, −166.0) toward the stool.
* **D, Dana Porter steps.** Slot (−7.7547, 6.2789, 57.7087), yaw 0.46342, feet on the drawn tread at 5.9561. `Physics.height` there is 5.8754, which is where the body stands. Use `place` at 1.10 along the facing direction, which is (−7.2630, 58.6927) with ground 5.6161. Wide from (−3.5, 8.2, 62.5) toward (−7.75, 6.4, 57.7). Until that item's milestone 2 is installed, supply the same slots through `seat(record)`.
* **W, Arts Quad planter wall.** Seat point (16.7872, 5.6450, 50.7671), yaw 0.46492, built in `arts-quad.ts`. The top is 5.645 + 0.437 = 6.082 and the ground at the feet is 5.649, so H = 0.433. Use `place` at 1.20, which is (17.325, 51.840). Wide from (21, 9, 56) toward the seat.
* **G, grass.** Player at (46, 24), ground 5.75, yaw 0, pitch 0.30, on open lawn. The slope is 2.17°, the turf test passes at every point of the rectangle, the nearest tree is 15.2 m away and the nearest seat 16.8 m. Wide from (51, 8.7, 28) toward (46, 6.1, 24).

1. Milestone 1 uses T. Press E at 0 and release at 50, with key repeat at 200. Require one `begin`, `contact` at A + 250 and `settled` at A + 450, and `life.seat` empty before contact. At contact the hip joint is 0.494 + 0.098 = 0.592 above the foot plane within 0.005, both soles are on the paving and no body part is more than 0.005 inside the chair. The student faces the seat yaw. In the player view require a continuous walk and turn. The hips move at most 0.03 per step before A, because 1.28/60 = 0.021, and at most 0.10 after it. A 0.75 travel and a 0.356 fall both peak at 1.5 times their mean, giving 0.075 and 0.036, or 0.083 together.

2. Milestone 1 uses T after settling. Set the camera yaw to the sitter's heading plus 0, π/2 and π in three fresh runs, then press E at S. Require standing at S + 350 on the clear route point nearest the seat, because the start is 1.526 away and exceeds 0.95. Require the heading to equal the camera yaw within 0.02 at S + 350 for 0, S + 150 + 197 = S + 347 for π/2 and S + 150 + 393 = S + 543 for π. In a fourth run at π hold D from S + 100. Require movement control at S + 350 and steering toward D from then on. In a further run tap Space for 50. Require standing and no jump.

3. Milestone 1 uses B and M. On B require A = 300, the pan within 0.05 of open before contact at 550, and the view turned to the screen. On M sit and require the exact chair above, an approach along the row without the body entering a chair, and the turn to the screen. Occupy both linked neighbours and press D. Require no movement and a seated student. Vacate the right neighbour and press D for 50. Require 0.149 of rise at 164 and only the right place held at 328. Press E. Require the body upright at S + 350, a walk back along the row, control at S + 350 + ceil(1000 × return length/1.28) at the entry stance, and the heading at the camera yaw.

4. Milestone 1 uses S. Require band `perch`, `contact` at A + 300, `settled` at A + 500 and a hip height of 0.755 + 0.098 = 0.853 above the floor for s = 1. Heels meet the front rung, 0.500 below the seat top. No part of the body enters the table. The camera focus drop settles at 0.836 − 0.755 = 0.081. Stand at S + 400 at the start, which is within 0.95, with both soles at 3.165.

5. Milestone 1 uses T for refusals and races. Occupy the seat and the other chair within reach, and press E. Require no seat offer, no event and no motion. Call `sit` on the occupied seat and require `refused` once. Vacate and press again. Require one sit. In fresh runs revise the seat at A + 220 and require `missed` then `released`. Move W at A + 100 and require `cancelled`, `released` and free movement within 100. Block every exit after settling, press E and require the message and a seated student. Unblock, press again and require standing at S + 350. Call `walk.go` during the approach and require one `released` and no later `contact`. Make the clip request fail in milestone 3 and later, and require the map to start and the fallback sit to work.

6. Milestone 2 uses D. Require the prompt Sit on the steps, L = 1.10 − 0.531 = 0.569, A = 445, H = 6.2789 − 5.9561 = 0.3228, band `upright`, soles 0.531 in front of the edge, hips 0.15 behind it and contact at A + 250. Press D and require the next slot, 0.60 away, at 328. Stand and require a root height of `Physics.height` at the exit. Repeat on the bottom tread. Require H = 0.161, band `low`, contact at A + 480, settled at A + 680, soles 0.60 in front and standing at S + 540. Then use the tread of D, with one 5.124 bay of 8 slots between two 1.403 bays of 2. Occupy one slot in each side bay, which leaves 0.70 in each, and slots 1 to 5 of the middle bay. Slot 6 leaves 5.124 − 0.162 − 6 × 0.60 = 1.362, so it is offered. Occupy it. Slot 7 would leave 0.762, so it is refused.

7. Milestone 2 uses W. Require L = 1.20 − 0.531 = 0.669, A = 523, contact at A + 250, the feet on the ground and no calf inside the wall. Stand and require the clear place 0.35 in front of the foot point, because the capsule is blocked at the foot point itself. Sit again, press D and require standing, because these points have no link. Put a closed pane across the approach and require no offer. For height, add test walls through `seat(record)` with tops at 0.56, 0.57, 0.85 and 0.86. Require `upright`, `perch`, `perch` and no seat.

8. Milestone 2 uses G. Stand still. Require E to work at once and the label at 1,000. Press E and require contact at 550, settled at 900, hips 0.098 above the turf along its normal and no change of camera yaw or pitch. Stand with the camera a half turn away. Require standing at S + 700 and the heading at S + 260 + 393 = S + 653. Then call `grass(sample)` with a flat dry lawn at rest, changing one value at a time: slope 15° and 16°, snow 0.05 and 0.051, and speed 0.10 and 0.11 m/s. The first of each pair passes and the second does not. Finally pin 0.051 of snow on G and require no offer.

9. Milestone 2 uses G for ranking. Add a test bench through `seat(record)` so that it is an assisted hit while the view centre rests on grass. Require Sit down on the bench. Remove it and require Sit on the grass. With a sandwich from today's food service in hand, require the grass prompt again and one bite on primary. With a campus guide in hand, require the guide's own prompt. Move to the paving at the start of T, occupy its chairs and require no ground offer. Return to G, put a resident from `crowd.selected` in talk range and require the talk action.

10. Milestone 3 uses T, D, S and G. Supply bench draws 0, 0.5 and 0.999 to a bench record with all conditions true. Require `upright`, `knee-over-knee` and `arm-along-back`. Occupy the neighbour and require that `arm-along-back` is never chosen in 1,000 draws. Supply a hold draw of 0 and require a new pose at 18,000 after settling, lasting 900. For each of the 17 poses use every allowed type, a front, side and player view, and both mirrored versions. Use test records for types that these places lack. Require contacts within 0.005 and no hand, thigh or calf passing through the body, seat or table. Put two neighbours on one bench with the same draws and require different poses.

11. Milestone 3 uses G in `lean-back-hands`. Give coffee and press primary. Require one hand free at 300, one supporting hand, then one sip. Require the drink within 0.09 of level throughout. The phone and laptop are not built, so use the test items. Require one free hand for the one-hand item. For the two-hand item require `cross-legged` with two free hands at 300 and a lap socket. Press E and require standing with the item released. Repeat the laptop on S with its table, then on a test stool record of the same height without one. Require the table first and the refusal second. With food in hand, require E to stand and primary to take exactly one bite.

12. Milestone 4 runs the census. Expect the current 3,195 outdoor and 32,145 indoor points, or a reconciled list of changes. Require 0 missing types, 0 duplicate owners and 0 unexplained assumed heights, and list every `tight` and `immediate` seat. Sit and stand once at one seat of every type in each room or street family that has it, and at every seat of the busiest lecture hall and restaurant. Include one parked GRT bus, one ION seat, one picnic place and one sofa. Require exactly one `released` for each `begin`, a clear exit and a heading at the camera yaw. Sample 200 seeded lawn points across both cities and compare each offer with the grass rule.

13. Milestone 4 uses M with the player and 40 bodies from `occupy` on the nearest seats. In the game, 223 seat points lie within 14 m, so 40 fit. Run on the ordinary `?qa` page in real time, because the capture harness replaces the clock. Warm up for 120 frames, then measure 600 with `performance.now` around 100 repeated updates per sample. Require the 95th percentile of the owner's own update at no more than 0.22 ms on Ralph, no draws, triangles or textures added against a paired run with the service off, and an animation buffer under 1 MiB. Print the baseline too. Standing on G, require the grass test at no more than 0.05 ms at the 95th percentile and no more than 5 calls each second. Compare a frozen pose with the crowd owner's full and reduced figures. Joint positions must agree within 0.005 m.

After every milestone run the type check, `tests/activities.test.mjs`, `tests/shops-seats.test.mjs`, `tests/arts-furniture.test.mjs` and the new cases. Record the player view, the wide view and the named edge case each time.

## Out of scope

* Furniture models, their registration and their scooting belong to the furniture items.
* The meaning and effects of eating, drinking, reading, computers and the phone belong to those items.
* Lying down, sleeping, skipping time, leaning on walls and crouching have their own items.
* Where residents choose to sit, and their conversations, belong to routines and social items.
* Boarding, fares, vehicle motion and rider sway belong to the transit items.
* Sitting astride a bench, swinging the legs over a wall to leave on its far side, sitting on another person's lap and sitting on tables, cars or railings are not included.
* Sitting on sand, gravel, leaves, floors and pavement is not included. The wanted ground is plain grass.
* Snow brushing, wet clothes and grass stains belong to the weather and clothing items, which can listen for the contact event.
