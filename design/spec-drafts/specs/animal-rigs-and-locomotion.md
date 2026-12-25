# Rigs and movement for quadrupeds and birds

## Summary

This item gives every animal a skeleton, a way to move and a way to fall. Four rig families cover dogs and cats, small mammals, hoofed animals and birds. One controller takes a velocity and a heading from the animal's owner and produces walk, trot, gallop, hop, waddle, climb, swim, take-off, flight and landing. Feet stay fixed to the ground, tread or bark while they bear weight. A hard hit turns the body into a jointed physics body, and a living animal then gets up where it lies.

The first owner is this item's own test stage, `walk.rigLab`. `animal-behaviour-framework` has a spec but no code, and no milestone here needs it.

## References

Read on 23 December 2026. "Read" means the page itself; "abstract" and "search summary" mean only that text was available. No timing was counted from footage.

**Gait and speed**

- [Heglund and Taylor 1988, speed, stride frequency and energy cost](https://journals.biologists.com/jeb/article/138/1/301/5532/Speed-Stride-Frequency-and-Energy-Cost-Per-Stride) (abstract, plus a [read summary page](https://www.originalwisdom.com/tracking-literature/1988-heglund-taylor-speed-stride-frequency-energy/)). Trot becomes gallop at 1.54 M^0.216 m/s and 4.19 M^−0.150 strides per second, with M in kg. The two coefficients come from a search summary.
- [Gait transitions in dogs, 2013](https://journals.biologists.com/jeb/article/216/12/2257/11423/Gait-transitions-and-modular-organization-of) (read). Dogs of 29.8 kg, hip height 0.56 m. Gallop above 4 to 6 m/s. Transitions change the swing of the feet in the air.
- [Criollo horse gaits](https://www.scielo.br/j/cr/a/78nBthf7XrxbTZFn6jjWJVt/?lang=en) (read). Walk 1.79 m/s with a 0.90 s stride, trot 3.82 m/s with 0.60 s, canter 5.61 m/s with 0.51 s. Ground share 0.54 to 0.55 at walk, 0.28 to 0.30 at canter.
- [Rabbit slow hop](https://www.biorxiv.org/content/10.1101/2022.02.02.478798v1.full) (read). The heel loads first.
- [Grey squirrels on narrow supports](https://onlinelibrary.wiley.com/doi/abs/10.1002/jez.2242) (search summary). They bound along narrow supports. Another summary says they turn the hind feet backward to descend head first.
- [Barnacle geese walking on gradients](https://journals.biologists.com/jeb/article/215/15/2579/10940/The-metabolic-cost-of-walking-on-gradients-with-a) (read). Strides are shorter and quicker downhill; stance is longer uphill.

**Flight and swimming**

- [Pigeon take-off and landing, Berg and Biewener 2010](https://journals.biologists.com/jeb/article/213/10/1651/9685/Wing-and-body-kinematics-of-takeoff-and-landing) (read). Source of the pigeon wingbeats and body angles below. Peak acceleration 9.14 m/s², final braking 8.50 m/s².
- [Barnacle geese in flight, Butler and Woakes 1980](https://journals.biologists.com/jeb/article-abstract/85/1/213/22776/Heart-Rate-Respiratory-Frequency-and-Wing-Beat) (abstract). The nearest measured stand-in for a Canada goose.
- [The dog paddle](https://sicb.org/abstracts/the-dog-paddle-stereotypic-swimming-gait-pattern-in-different-dog-breeds/) (read). A diagonal sequence of single strokes, with recovery longer than power and larger dogs slower. A search summary of a second study gives about 2.5 Hz.
- [Duckling paddling](https://pubmed.ncbi.nlm.nih.gov/9319469/) (search summary). 3.78 Hz.

**Games**

- [Red Dead Redemption 2 horses](https://www.pcgamer.com/the-mind-boggling-work-that-went-into-red-dead-2s-incredibly-lifelike-horses/) (read). Take continuous gaits and stops that fit the stride.
- [Overgrowth, procedural animation from few poses](https://www.gamedeveloper.com/design/video-an-indie-approach-to-procedural-animation) (search summary). Movement first, with a few key poses laid over it.

**This project**

- `tools/dog.py` (walk cycle), `src/dog-walk.ts` (two-part leg solver), `src/park-canine.ts` (one-draw skinned dog and gallop), and the stair and lake files named under Foot placement.

## Player experience

**At a distance.** The outline alone shows what an animal is, by a squirrel's bound, a goose's roll or a deer's floating leap, and whether it is calm, alarmed or about to bolt.

**Up close.** A dog walks down the Coutts steps beside the player. Each paw lands flat on a tread and stays while the body passes over it. When the dog breaks into a run the legs do not snap to a new pattern.

**In a scare.** A squirrel crouches, bounds to a tree and goes up the trunk with its claws on the bark. A goose runs, beats hard and leaves the ground. It lands reared, wings braking and feet forward.

**In an accident.** A struck animal goes limp from the pose and speed it had. If it lives, it rolls onto its chest and rises in the way of its kind. If not, it stays where it came to rest.

This item has no controls and never moves the player or camera.

## Behaviour and numbers

### Ownership and clock

The owner decides where to go and how fast; this item decides how the body does it. Poses advance with game time on each rendered frame. Physics runs at its own 1/120 s step. A long frame is divided into at most four steps of 1/30 s, the framework spec's rule, so 0.1333 s is the longest time in one frame. When the game is paused the pose holds.

An owner that requires this item updates after it, so its `move` takes effect on the next update. `rigLab` commands are applied at the start of this item's own update and have no such delay.

Frequencies are in strides or beats per second (Hz). **h** is hip height: the hip joint's height above the ground in the standing pose.

### Rig families

Every rig has an identity root at the centre of its support footprint and faces +Z in the exported file, as `asset-pipeline` requires. Joint IDs become `joint__ID`. Left and right joints end in `-l` and `-r`.

|Family|Trunk and head|Fore limb, each side|Hind limb, each side|Tail|Joints|
|---|---|---|---|---|---|
|`paw` (dogs, cats, foxes, coyotes, raccoons)|pelvis, spine-1, spine-2, chest, neck-1, neck-2, head, jaw, ear-l, ear-r|scapula, upper-arm, forearm, forefoot, fore-toes|thigh, shank, hindfoot, hind-toes|5|10+10+8+5 = 33|
|`small` (squirrels, rabbits, groundhogs, rats, mice)|same 10|same 5|same 4|1 to 6|29 to 34|
|`hoof` (deer, horses, cattle, goats)|same 10|same 5, toes are the hoof|same 4, toes are the hoof|3|31|
|`bird`|body, neck-1 to neck-4, head, bill, tail-fan|wing: humerus, forearm, hand, tip|leg: thigh, shank, tarsus, toes|in trunk|8+8+8 = 24|

Short-necked birds use two neck joints and so have 22. Cats have six tail joints and so have 34. Joint counts are chosen.

Each family has the sockets `mouth`, `collar`, `back`, `carry` (the balance point), and `foot-lf`, `foot-rf`, `foot-lh`, `foot-rh`, or `foot-l` and `foot-r` for birds. `hoof` adds `harness-l`, `harness-r` and `halter`. `bird` adds `perch`. An asset socket belongs to a part, not a joint, so the profile names the joint that each socket follows and `socket(name)` adds the rest offset.

Each straightened leg must be at least 1.18 h long from hip or shoulder pivot to sole, with the shoulder pivot treated as if at hip height. This is chosen so the stride limit below, which needs 1.141 h, never locks the knee. The profile check rejects a shorter leg.

### Species profile

A species item supplies `profile.json` beside its model with mass, h, family, limb lengths, foot size, joint limits, socket joints, a `style` record and optional measured overrides. `style` has these chosen ranges: stride scale 0.85 to 1.15, bounce 0.5 to 1.5, roll 0.5 to 1.5, head carriage −20° to 20°, tail carriage −60° to 90°, stiffness 0 to 1 and limp 0 to 1 for one named leg. At stiffness 1, for old animals, joint swing is multiplied by 0.7 and lift by 0.6. At limp 1, that leg's stance is halved and its body dip doubled. Values outside a range, and unknown family, action, gait or event names, are rejected by name when the profile loads, not clamped in play.

### Speeds and strides

The body speed v always comes from the owner. The gait follows from it.

- Walk ends at v1 = √(0.5 × 9.81 × h), a chosen Froude number of 0.5.
- Gallop begins at v2 = 1.54 M^0.216 (Heglund and Taylor). Dogs, foxes and coyotes instead use 4.0 × √(h/0.56), from the lowest measured gallop in the dog study.
- Stride frequency at v2 is f2 = 4.19 M^−0.150. The horse uses the Criollo study's 1.96 Hz.
- Stride frequency at v1 is f1 = 0.72 f2, chosen because it comes within 7% of the measured horse walk and 2% of its trot.
- From rest to v1, f = f1 √(v/v1). From v1 to v2, f runs in a straight line from f1 to f2. From v2 to the sprint speed it rises in a straight line to 1.10 f2, a chosen factor. Above that f stays at 1.10 f2 and the profile check warns.
- Stride length is v/f, or 0 at rest. Phase advances by f × time.

Masses and hip heights below are chosen typical adults unless a source is named. Walking and sprint speeds come from the framework's spec, except the horse's 12 m/s sprint, which is chosen until `horses` supplies one. Stride is at sprint speed.

|Animal|M (kg)|h (m)|v1 (m/s)|f1 (Hz)|v2 (m/s)|f2 (Hz)|Sprint (m/s)|Sprint f (Hz)|Stride (m)|
|---|---|---|---|---|---|---|---|---|---|
|Dog, large|30|0.56|1.657|1.811|4.000|2.516|9|2.767|3.25|
|Cat|4|0.25|1.107|2.450|2.078|3.403|10|3.744|2.67|
|Coyote|14|0.50|1.566|2.031|3.780|2.820|14|3.102|4.51|
|Red fox|5|0.35|1.310|2.370|3.162|3.291|11|3.620|3.04|
|Raccoon or skunk|7|0.22|1.039|2.253|2.345|3.129|5|3.442|1.45|
|Grey squirrel|0.5|0.09|0.664|3.347|1.326|4.649|6|5.114|1.17|
|Chipmunk|0.1|0.04|0.443|4.261|0.936|5.919|5|6.510|0.77|
|Cottontail rabbit|1.2|0.13|0.799|2.935|1.602|4.077|9|4.485|2.01|
|Groundhog|4|0.13|0.799|2.450|2.078|3.403|4|3.744|1.07|
|Rat|0.3|0.05|0.495|3.614|1.187|5.019|3|5.521|0.54|
|White-tailed deer|70|0.90|2.101|1.595|3.855|2.215|13|2.437|5.34|
|Horse|400|1.30|2.525|1.411|5.618|1.960|12|2.156|5.57|
|Canada goose|4.5|0.25|1.107|2.408|2.131|3.344|4.5|3.678|1.22|
|Duck|1.1|0.12|0.767|2.974|1.572|4.131|2.5|4.544|0.55|
|Hen|2.0|0.16|0.886|2.719|1.789|3.776|3|4.154|0.72|
|Pigeon or gull|0.35|0.10|0.700|3.531|1.228|4.905|2|5.395|0.37|
|Songbird|0.03|0.03|0.384|5.105|0.722|7.090|1|7.799|0.13|

Within one species, a differently sized animal multiplies v1, v2 by √(h/h₀) and f1, f2 by √(h₀/h), where h₀ is the table value. Young animals use their own h in the same way.

### Share of the stride on the ground

The share is called β. It is 0.68 at rest and falls in a straight line to 0.60 at v1. Trot starts at 0.50 and falls to 0.40 at v2. Gallop starts at 0.35 and falls to 0.22 at sprint speed, where the existing park gallop uses 0.218. The horse overrides walk to 0.55 and canter to 0.29 from the Criollo study. The trot values are chosen.

A foot on the ground travels β × stride relative to the body. That may never exceed 1.10 h, so β is the smaller of the value above and 1.10 h f/v. A sprinting large dog is allowed 0.616 m, so β becomes 0.189. A sprinting chipmunk gets 0.057, or 8.8 ms on the ground, less than one 60 Hz frame. Plants are worked out in continuous time between frames and none is lost.

### Footfall patterns

Each foot lands at this fraction of the stride. LH, RH, LF and RF are left hind, right hind, left fore and right fore.

|Gait|LH|RH|LF|RF|Used by|
|---|---|---|---|---|---|
|Walk|0|0.50|0.25|0.75|all four-footed animals below v1 (horse study order)|
|Trot|0|0.50|0.50|0|`paw` and `hoof` between v1 and v2 (dog study)|
|Pace|0|0.50|0|0.50|profiles that ask for it instead of trot|
|Canter|0|0.30|0.30|0.60|`hoof` from v2 to 1.4 v2, three beats|
|Gallop, crossed|0|0.10|0.50|0.60|`hoof` above 1.4 v2, and cats|
|Gallop, rotary|0|0.10|0.60|0.50|dogs, foxes, coyotes|
|Half-bound|0|0.03|0.45|0.55|`small` above v1|
|Slow hop|0|0|0.50|0.55|rabbits below v1 in place of walk|

The gaps inside the gallop, canter and half-bound pairs are chosen; the order and grouping follow the cited studies. The leading side mirrors to the inside of a turn. It changes only while all feet are off the ground, at most once each 1.0 s (chosen). The 1.4 canter limit is chosen.

A gait changes up at 1.05 times its limit and down at 0.95 times, chosen to stop hunting at a steady speed. A foot on the ground never moves during the change. Feet in the air swing for 0.6 to 1.4 times their normal time until their landing fraction matches the new gait. One stride can correct 0.16 and the largest walk to trot shift is 0.25, so it finishes within two strides. The shorter shift is used, and an exact half goes later.

### Birds on the ground

Birds step LH and RH as left and right at 0 and 0.50, using the same speed rules. Pigeons, hens and ducks walk; songbirds hop, landing both feet together at 0, unless their profile asks for a walk.

- **Waddle.** The body rolls toward the standing foot by 6° for geese, 9° for ducks and 2° for others, chosen from their relative leg spacing. Tail yaw follows at half that angle, opposite in sign. Roll scales from 0 at rest to full at 0.3 v1.
- **Head bob.** Pigeons and hens hold the head still in the world for the first 60% of each step, a chosen share, then move it forward to its next resting point. The bob fades out between v1 and 1.2 v1.
- **Running.** Above v1, β drops below 0.5 and both feet are briefly off the ground. Geese open their wings by 30% above 80% of sprint speed.

### Body motion over the feet

- Height bob, half the full travel: 0.015 h at walk (`tools/dog.py` has 0.007/0.452), 0.04 h at trot and 0.08 h at gallop or bound. The last two are chosen.
- Back flex at gallop: ±15° for `paw`, ±25° for `small`, ±5° for `hoof`, all chosen.
- Lean into a turn: atan(v × turn rate/9.81), at most 20°.
- Pitch under acceleration: 0.15 × acceleration/9.81 radians, at most 8°.
- Foot lift: 0.11 h at walk, 0.16 h at trot and 0.22 h at gallop, all chosen.
- Ears, tail and loose skin follow with springs whose error halves each 0.08 s, chosen to settle within one stride. The spring is solved exactly at any frame rate.
- `look(point)` turns head and neck by at most 80° to the side, 50° up and 60° down, at no more than 360° per second, and stops at the limit. These are chosen; owls and other exceptions may raise the side limit to 135°.

### Foot placement

1. When a foot leaves the ground, predict where it lands: the place its hip will be at landing, plus half the coming ground travel in the direction of motion.
2. Ask the support provider for the surface there and at eight points along the swing path.
3. Move the point along the heading, by at most a quarter of the stride, until the whole foot lies on one surface at least 0.02 m from any edge. If no point works, take the nearest one within reach that holds the foot centre.
4. Swing the foot along a smooth path. Its height is the larger of the normal lift and 0.015 m clear of every sampled surface.
5. For the first 80% of the swing the target may be corrected when the owner changes speed or heading. For the last 20% it is fixed.
6. On contact, lock the foot's position and turn. While locked, its pivot may move no more than 0.005 m and its sole points must be within 0.002 m of the surface. The toes bend and the heel rises in the last 30% of stance.
7. Solve the leg from hip to foot. If the foot would be beyond 0.99 of leg length, lower the hips. If still out of reach, lift the foot early and report it.

**Support provider.** Outdoor walking heights on stairs are smooth ramps that differ from the drawn tread by up to half a riser, 0.084 m at the Coutts steps. `phys.height` and `phys.flightAt` also follow the player's building, floor and height, so they are wrong for an animal elsewhere. Paws use this item's own `support(x, z, near, room?)`:

|Place|Source of true height|
|---|---|
|J.R. Coutts steps|`landings[i] − riser × k` from `src/coutts-steps.ts`|
|Arts steps|`stepTop(x, z)` in `src/arts-steps.ts`|
|Silver Lake|`silverFloor`, `sandY` and the stepped `stairY`; `sandRamps` are smooth, used as they are|
|Indoor floors and flights|the animal's own loaded room, as described below|
|Vehicles and moving platforms|the platform's own provider, in its local axes|
|Everywhere else|`ctx.ground.surfaces.groundAt(x, z)`, whose result includes the normal, or `supportsAt` where levels overlap; if the service is absent, `plan.floor(x, z)` with a normal from samples 0.05 m apart|

*Indoors.* The key is `room:BUILDING:LEVEL`, as in `src/things/navigation/rooms.ts`. That `Room` gives floor height `y`, `floorVoids`, `barriers` and `stairs`, whatever floor the player is on, and `stairProgress(stair, x, z)` finds the place on a flight. A flight record today is only a smooth ramp: `flight()` in `src/stairs.ts` draws steps without storing their count. Milestone 3 adds an optional `steps: [first, second]` to `Flight`, filled by `flight()`. With k whole treads climbed, the tread height is `y + rise × k/(first + second)`. The existing `treads` field also changes people's feet, so it is not used. Flights pushed directly by other files are filled in Milestone 9; until then they use the ramp and are listed as missing.

Only rooms near the player are loaded. If an animal's room unloads, `support` returns null, the rig freezes and its owner receives `unloaded`; the owner stores or removes it.

A surface must be within 0.75 h of the animal's present support. On a registered stair an animal that bounds or hops may reach one riser, up to 3 h. Otherwise the point has no support. A provider that throws falls back to the ground source for that level and is logged once for each place.

**Slopes.** The trunk pitches to the line between the fore and hind supports and rolls at half the side slope, both smoothed with a 0.10 s half-life. The feet align to the surface up to 35°. Uphill stride length is multiplied by 1 − 0.5 × slope and downhill by 1 − 0.8 × slope, where slope is rise over run, with a floor of 0.6. Frequency rises to keep the owner's speed. The factors are chosen.

**Stairs.** A foot lands on a whole number of treads: the free stride divided by the tread, rounded to the nearest, and at least one. A large dog at 0.9 m/s has a free stride of 0.674 m. The Coutts treads are 0.300, 0.3067 and 0.308 m deep on the three flights, or 2.25 to 2.19 treads, so each foot moves two, 0.600 to 0.616 m, at 1.50 to 1.46 Hz. If the riser is higher than 0.6 h the animal takes one tread at a time, gathering all four feet, or both feet for a bird. A squirrel with h 0.09 m bounds up a 0.1675 m riser. If the riser is higher than 3 h there is no route and the owner is told. The 0.6 and 3 limits are chosen.

**Standing.** Below 0.05 m/s the animal stands with all feet locked. If the owner turns it, a foot steps when it is more than 0.25 h or 35° from its place under the body. One foot or one diagonal pair steps at a time, for 0.24 s. Breathing moves the ribs by 0.01 h at 53.5 M^−0.26 breaths per minute, a common rule for mammals, unchecked at its source and so labelled chosen.

**Stopping and starting.** A stop finishes the current swings and adds at most one shortened step for each foot. A start lifts the hind foot nearest its rear limit. Only the owner's `crouch` precedes a start from rest to a flee speed.

**Slip.** A profile's `push` is the strongest acceleration its feet can pass to dry grass, by default 1.1 times the acceleration in the framework spec's table. The 1.1 is chosen. The ground scales it by `response` from `ground-material-behaviour`, 1 on dry grass and paving, 0.7 on wet grass or snow and 0.2 on dry ice. A dog's 8 m/s² allows 8.8, 6.16 and 1.76 m/s². If the whole horizontal acceleration, turning and braking included, is above that, one planted foot slides up to 0.15 h along the push direction for 0.25 s, then steps under the body in 0.35 s. At equality it holds. Times are chosen. This is the only case in which a planted foot may slide, and the trace marks it.

### Actions

An action is laid over the current gait, using a few key poses with springs between them. Times are seconds from its start. F marks values from the `animal-behaviour-framework` spec; the rest are chosen to fit between them and must be checked in play. "Free" is when the owner may start another action or resume its full speed.

|Action|Families|Anticipation ends|Contact or peak|Free|Body owned|
|---|---|---|---|---|---|
|`alert`, head up, body turned at most 45° (F)|all|0|0.12|0.24 (F)|head, neck|
|`crouch` before a bolt|all|0|0.06, birds 0.05 (F)|same|hips|
|`lower` or `raise` head to feed|all|0.05|0.40|0.45|head, neck|
|`peck` or `bite` at food|all|0.04|0.10|0.25|head, bill or jaw|
|`sit`|`paw`, `small`|0.10|0.60|0.70|hind body|
|`lie`|all|0.15|1.10, `hoof` 1.80|1.20, `hoof` 2.00|whole|
|`rise` from lying|all|0.10|0.50|0.60 (F)|whole|
|`stand-tall` on hind legs|`small`|0.05|0.30|0.35|whole|
|`strike`, goose bite and wing|`bird`|0.30 (F)|0.30 to 0.45 (F)|0.90 (F)|whole|
|`lunge` with replanted fore feet|`paw`, `small`, `hoof`|0.10|0.22|0.60|fore body|
|`pounce`|`paw`|0|0.20 (F)|0.45, or 0.80 on a miss (F)|whole|
|`kick`, both hind feet|`hoof`|0.18|0.30|0.75|hind body|
|`paw-ground`|`hoof`, dogs|0.12|0.30|0.60|one fore leg|
|`groom`, `scratch`, `preen`|all|0.25|repeats at 3 Hz|0.30 after stop|head and one leg|
|`shake`|`paw`, `hoof`, `bird`|0.15|repeats at 4.5 Hz for 0.9|1.10|spine|
|`call` (bark, honk, chatter)|all|0.05|0.10|0.25|jaw or bill, ribs|
|`wings` at 0, 0.5 or 1 open|`bird`|0|0.20|0.20|wings|
|`burrow` in or out|`small`|0.04|0.24 (F)|0.24|whole|
|`leap` over a gap or fence|all but `bird`|0.12|flight time|landing + 0.10|whole|
|`flinch`|all|0|0.08|0.35|trunk|

A missed pounce is free at 0.80 s: the framework's 0.20 s pounce plus its 0.6 s recovery. Its goose must stop with a 0.35 m gap, so the strike's step uses the distance the owner supplies and never moves the root past it.

A new action replaces one that has not reached contact. After contact it waits until the current action is free. `flinch`, `knock` and a flee may interrupt any action at once. Each action returns one `contact` and one `end` event, or one `cancelled` event if it never made contact.

A leap uses gravity of 9.81 m/s². For a rise H, vertical speed is √(2 × 9.81 × (H + 0.05)) and air time follows from it. A deer clearing 1.2 m needs 4.95 m/s and spends 1.01 s in the air. The owner checks that there is room. A leap over 0 m still clears 0.05 m, at 0.99 m/s and 0.20 s.

The framework needs eight outlines that differ at 15 m: head down, head up, crouched, neck low, wings half open, wings full, sitting and lying. Each pair must differ by at least 12% of the larger outline's pixels. The limit is chosen and has not been measured on any model.

### Climbing

`climb(tree)` moves the animal along bark at up to the framework spec's 2.5 m/s straight up and 1.0 m/s round the trunk. Other values are chosen for a quick, readable mount.

- **Mounting.** The animal gathers for 0.06 s, leaps no more than 4 h, plants its fore claws first and its hind claws 0.08 s later. The body turns from ground to bark over 0.20 s.
- **Surface.** Today the only source is the cylinder from `trunkRadius(tree)` in `src/canopy.ts`. It covers the main stem, not limbs, and can stand off a leaning stem. Once `tree-framework` is built, the provider casts toward the trunk's axis against the drawn trunk instead. Belly clearance is 0.45 h.
- **Gait.** A squirrel half-bounds with a 0.50 m stride at 5.0 Hz, giving 2.5 m/s. Each pair holds for 0.38 of the stride, or 0.19 m of body travel. With the hip 0.04 m from the bark, the furthest reach is 0.103 m, inside the 0.106 m leg. Below 0.6 m/s only one foot moves at a time. Larger climbers use a stride scaled by h.
- **Turning over.** Head-down travel turns the hind feet back through 160°. Turning round takes three steps in 0.45 s. All four feet hold when the animal stops.
- **Leaving.** Below 1.0 m the animal may walk off or leap clear. Cats and raccoons use the same rules and descend tail first unless the profile allows head first.
- **Thin stems.** Below 0.06 m in radius, left and right feet wrap round to at most 80° from the centre line. `trunkRadius` is never below 0.085 m, so this is tested on a QA pole now and used on limbs once `tree-framework` supplies them.

### Swimming

`water-bodies-system` has no code. Until it exists, Silver Lake uses `silverLevel`, −6.267 m, and other water is entered only when the owner gives a level. The code holds no lake bed, so in Silver Lake an animal starts to swim where `coveClearance(x, z)` is above 0. The depth rules below apply where a provider gives a bed, today only the QA basin.

- An animal wades until water is 0.75 h deep and then swims. It stands again below 0.65 h. While wading, lift rises to clear the surface up to 0.45 h deep; beyond that the feet stay under.
- Mammals swim with strokes LH 0, RF 0.25, RH 0.50, LF 0.75, the study's diagonal sequence. Power takes a chosen 0.4 of the stroke and recovery 0.6.
- Stroke rate is 2.5 × (M/30)^−0.15 Hz at any speed, the search-summary rate with a chosen size exponent. Below 0.1 m/s the strokes shorten by half to tread water.
- The trunk pitches 12° head up, with the waterline at the shoulder joint and the nose at least 0.05 h above water. The spine bends ±6°. These are chosen.
- Ducks and geese float with one quarter of the body's height under water and paddle left and right in turn, at 2.5 Hz for ducks and 1.8 Hz for geese, chosen below the ducklings' 3.78 Hz. At rest the feet drift and the body turns no more than 5° per second.
- Leaving the water needs a slope of 35° or less, or an edge no higher than 0.5 h above it. The fore feet plant first, then the chest rises, then the hind feet. If the bank is higher the owner is told that there is no exit.
- On leaving, a dog plays `shake` once it is 1 to 2 m from the edge, unless it is fleeing.

### Flight

`fly(path)` takes points with a wanted speed, and a landing point with its surface normal. The rig travels along a smooth curve through them.

|Bird|Beat at take-off (Hz)|Beat in cruise (Hz)|Beat at landing (Hz)|Run before lift|Basis|
|---|---|---|---|---|---|
|Pigeon|8.88, falling to 7.68 by the fourth beat|6.57|7.78 to 6.81|none|measured|
|Goose|5.93|4.78|5.7|to 4.5 m/s|barnacle goose, landing chosen|
|Duck|9.5|7.5|9.0|none on land or water|chosen|
|Gull|4.0|3.0|3.8|none|chosen|
|Songbird|18|14, with 0.15 s folded pauses|17|none|chosen|

- **Push-off.** Legs extend for 0.08 s, then feet fold under the body over 0.35 s, both chosen. Legs supply a quarter of the first acceleration, as measured in pigeons.
- **Speed.** Flight starts at 1.52 m/s, or 4.5 m/s after a goose's run, and gains at most 9.0 m/s², just under the pigeon's peak. It reaches the framework's 12 m/s in 1.16 s and 7.87 m. The goose first runs 1.69 m in 0.75 s at its 6 m/s². From water it uses the same run.
- **Climb.** The path may rise at 35°, the framework's angle. The body angle moves from −13° at push-off to 19° by the fifth beat.
- **Cruise.** The down stroke takes 0.55 of a beat. The wing folds at elbow and wrist by 40° on the up stroke. Beats are joined by glides only when the path descends by more than 5°. Banking is atan(v × turn rate/9.81), at most 60°. The stroke share, fold and bank limit are chosen.
- **Landing.** Braking is at most 8.50 m/s². From 12 m/s to 0.97 m/s it takes 1.30 s and 8.42 m. The body rears from 19° to 78.3° over the last four beats, the tail fans and the feet reach forward for the last 0.30 s. On contact the legs bend by 0.35 h and the wings fold over 0.40 s. A goose landing on water skids 2.0 m on its feet. The reach, leg bend, fold time and skid are chosen.
- **Perch.** On a branch or wire up to 0.04 m across, the toes close round it and the centre of mass stays over it. On anything wider the foot lies flat. No branch or wire provider exists yet; a QA rod stands in.
- **Refusals.** A path that passes through a solid, has less than the braking distance before its landing point, or turns more tightly than 60° of bank allows is refused before take-off with a reason. If the landing place becomes blocked in the air the bird climbs away and asks its owner for another.

Bats reuse this controller through the `membrane` wing option: four finger joints on each hand, and a 12 Hz cruise rising to 15 Hz over the last 2 m, from a search summary on big brown bats. They use a `hang` pose in place of perch.

### Fall and recovery

`knock(hit)` changes the animal from animated to physical. The owner may force it. Otherwise it happens when the hit offers a velocity change of 3.2 m/s or more, the limit for people in `physics-and-ragdoll`. Below the limit the animal plays `flinch` and takes a recovery step.

An animated animal is a driven body, infinitely heavy to the solver, so its impact impulse does not measure the hit. This item uses the event's closing speed with `offered(closing, mass, inverse, restitution)` from `falls.ts`: the animal's mass, and the inverse of the striker's mass from `service.read(handle).mass`. A hit given directly to `knock` is impulse divided by the animal's mass.

**The swap.** Impact events arrive at the end of a physics step, and bodies registered during a step are queued. The swap therefore runs in this item's next `update`: remove the trunk capsule, register the bodies, then add the joints once every handle is live. Bodies start from the drawn pose and its last speeds, then take the hit. `bindRig` accepts only people, so this uses `registerBody`, `release` and `joint`.

`registerBody` refuses a body that overlaps an accepted one by more than 0.02 m. On refusal everything added is removed, and the next update tries again with the pose moved out by the overlap, at most 0.10 m. After three refusals the animal uses one capsule body. Both limits are chosen.

Jointed bodies use group `actor` and accept `world`, `solid`, `car` and `thrown`. Leaving out `actor` keeps limbs from refusing each other; it also means a fallen animal does not collide with people or other animals.

Mass shares of the whole animal are chosen from relative body volume and add to 1.

|Rig|Bodies|Mass shares|
|---|---|---|
|`paw`|14|pelvis 0.26, chest 0.36, neck 0.07, head 0.08, tail 2 × 0.01, upper fore 2 × 0.025, lower fore 2 × 0.02, thigh 2 × 0.045, lower hind 2 × 0.015|
|`hoof`|17|pelvis 0.28, chest 0.38, neck 0.08, head 0.04, tail 0.01, each fore leg 0.040 + 0.012 + 0.008, each hind leg 0.030 + 0.010 + 0.005|
|`small`|8|pelvis 0.38, chest 0.34, head 0.12, tail 0.04, fore 2 × 0.02, hind 2 × 0.04|
|`bird`|9|body 0.80, neck 0.04, head 0.04, inner wing 2 × 0.03, outer wing 2 × 0.01, leg 2 × 0.02|
|Bird below 0.1 kg|2|body 0.92, head 0.08|

A rig of N bodies has N − 1 main joints. Joints without a body follow with springs. Shapes are capsules and boxes with the physics item's inset and least size. Left parts end in a capital `L`, for example `ThighL`, because `damage-model` reads the side that way.

- **Hinges.** Elbow, stifle, hock, carpus and wing elbow use the service's limited hinge. Ranges from straight are: elbow 0° to 130°, stifle 0° to 135°, carpus −10° to 100°, hock 0° to 110°, wing elbow 0° to 140°. The service measures `min` and `max` in radians from the pose at creation, with the axis in the first body's frame, so the joint's current angle is subtracted from each limit.
- **Balls.** The service's ball joint has no limits, so shoulder, hip, neck, back and tail joints add two slack ropes. One joins points a distance a along the limb's rest axis; its length 2a sin(θ/2) stops swing at θ. The second joins points a distance a along the main bending axis, left to right for legs. It leaves fore and aft swing free, and stops twist and sideways swing at its smaller angle. At θ = 0 a fixed joint is used. The two limits are: shoulder 60° and 25°, hip 70° and 20°, neck 55° and 45°, back 30° and 15°, tail 60° and 40°.
- **Friction.** A second hinge between the same bodies has `target` 0, a speed in radians per second, and a small maximum force, so limbs do not swing freely. The main joint leaves its maximum force unset, because the service otherwise stops correcting its anchors.

All joint ranges are chosen and may be replaced in the profile. Anchors must stay within 0.01 m, as in the physics spec. No animal rig has been solved yet, so Milestone 8 measures this first.

The rig is settled when the pelvis moves below 0.35 m/s and the trunk turns below 1 rad/s for 0.20 s, the same rule as for people. After 6 s, a chosen limit, it is treated as settled when it has support. The owner then passes on the `damage-model` state:

- `dead`: it stays physical until asleep, then holds its pose with no solving. `injured-and-dead-animals`, not yet written, takes the pose from there.
- `down`, `unconscious` or `critical`: it breathes and does not rise. In `down` and `critical` it may lift its head by up to 30°. `damage-model` returns `down` to `standing` after 2.4 s and `unconscious` after 21 s.
- `standing`, or no damage record: it rolls to its chest by the shorter side in 0.35 s, checks for room to stand, and rises. `paw`, `small` and horses raise the fore body first; deer, cattle, sheep and goats the hind body. Birds push with their feet and half open the wings. The rise takes 0.40 s for `small` and `bird`, 0.60 s for `paw` and 1.20 s for `hoof`. These times are chosen.

If there is no room above, it stays on its chest and tries again each 0.50 s. Each foot is planted before weight goes onto it. The root moves to the pelvis when the fall begins, and the owner's position follows it, so the animal never jumps back to where it was hit. A second hit during recovery starts the fall again from the current pose.

At most eight animals may be physical at once, with 8 × 17 = 136 bodies at worst. Eight is chosen; its cost is unmeasured. When a ninth falls, the longest settled animal starts its recovery, or holds its pose if it may not rise. If none has settled, the ninth uses one capsule body, with its joints held by springs, until a place is free.

### Being carried, held and harnessed

`hold(carrier, socket)` puts the `carry` socket in a person's arms. Legs hang with springs, the head stays level and `squirm` adds effort from 0 to 1. At 1 the trunk twists ±20° at 2 Hz. `letGo` gives the animal the carrier's velocity and lands it on its feet if it has at least 0.30 s of fall, enough for a cat to turn; otherwise it lands as posed. `harness(load)` takes a force in newtons at the harness sockets, and the body leans forward by atan(force/weight), up to 12°. `leash` exposes the collar position and speed and accepts a pull in newtons. A pull above 0.3 of body weight makes the animal brace and step toward it. All values are chosen. Until callers exist, `rigLab` supplies a carrier and loads.

### Detail and cost

All levels of detail share one skeleton. `level-of-detail` picks the drawn level only when a species item registers its parts with proofs; otherwise it draws the full level. This item skips work only where the result cannot be seen:

- An animal outside the view, whose shadow is also outside, keeps its root, phase, planted feet and events but does not solve joints. It is solved fully on the first frame in which its padded bounds enter the view. Padding is 2 m plus the length of its shadow, chosen to exceed a coyote's 1.87 m in the longest frame.
- A joint is held at rest when all points it moves would shift by less than 0.25 pixel. At 720 pixels high and a 72° view, a 0.10 m ear is skipped only beyond 198 m.
- No animal is updated at a lower rate while visible.

The target at 120 animals is 1 ms on the laptop and 2 ms on the phone at p95, the whole allowance for a new item in `performance-budget`: 0.0083 ms and 0.0167 ms for each. It is a target, not a measurement: Milestone 2 first records the cost of one solved rig. At a mean 2 Hz, four feet and nine samples, 120 animals ask for 144 heights per 60 Hz frame. Each holds up to 34 matrices of 64 bytes, twice, plus 2 KB: 0.77 MB for 120.

This item draws nothing in normal play. Six plain reference animals, used only with `?qa`, each have at most 6,000 triangles, one draw and no textures: 36,000 triangles and 6 draws together. The limits are chosen.

## States and edge cases

|State|Enters when|Leaves when|
|---|---|---|
|`loading`|`bind` is called|model, profile and body are ready, or 10 s pass (the framework's limit)|
|`ground`|ready on support, landed or recovered|any row below begins|
|`climb`|the first claw holds bark|walks off, leaps, or loses hold|
|`swim`|water reaches 0.75 h, or the Silver Lake edge is crossed|water falls below 0.65 h with footing, or it leaves by a bank|
|`air`|the last foot leaves on a leap, push-off or drop|a foot meets support|
|`perch`|toes close on a branch or wire|`fly`, `knock`, or the perch goes|
|`held`|`hold` is accepted|`letGo`, or the carrier is removed|
|`physical`|`knock` is accepted|settled, then `recover`, or stays by damage state|
|`recover`|settled and allowed to rise|feet hold the full weight, or a new hit|
|`removed`|`dispose`|never|

- **Load failure.** `ready` rejects once and frees all it had made. The owner decides whether to try again. A result that arrives after `dispose` is discarded by its generation number. `bind` never throws: from a feature's `setup` that would stop every feature and the map, and from `update` it would remove the feature and its dependents.
- **Two binds with one ID.** The second handle's `ready` rejects.
- **Slow or failing listeners.** Events are queued and sent after all rigs are solved. A listener that throws is logged and removed.
- **Support vanishes** under a standing animal. It enters `air`, falls at 9.81 m/s² and lands on its feet from up to 3 h, a chosen limit; cats use 12 h. From higher it uses `knock`, unless it is a bird able to fly. `damage-model` ignores contact with fixed ground, so a fall alone causes no injury today.
- **Drop edges.** A foot target over a drop greater than 0.75 h, other than a stair the animal can bound, has no support. The foot holds at the edge, the body stops within one stride and the owner receives `no-support`.
- **Walls, glass and closed doors.** An animated body never passes through them. It is swept against the room's `barriers`, and against `phys.blocked`, which includes moving doors, closures and furniture near the player. Head, tail and wing points that would enter a solid are turned aside. If a turn of 40° is not enough, the owner receives `blocked`.
- **A door that closes on an animal.** `door-handling` waits only for the player, residents and QA occupants. Milestone 9 adds animated animals to its `volumes()`, so the leaf stops and its owner decides whether it reopens. Moving leaves do not collide with any `actor` body, so a leaf still passes through a fallen animal until the door owner changes that.
- **Level changes.** Every support query includes the present height and room, so an animal on a bridge does not find the ground below.
- **Vehicles and trains.** Locked feet are stored in the platform's axes, so they ride with it. The lean rule uses its acceleration. No vehicle supplies a platform yet; a QA platform stands in.
- **Long pause or hidden tab.** Time over 0.1333 s in one frame is dropped, and feet are placed again only if the owner has moved the animal.
- **Teleport or a far jump by the owner.** More than 2 m beyond the expected travel in one frame is a placement: feet are set for standing at the new place, springs are reset and no plant sound is sent. The driven capsule is registered again, because `drive` must start within 0.00001 of its present pose.
- **Leaving range.** `dispose` removes joints, then bodies, then listeners, and cancels any open action. The physics service suspends bodies in unloaded regions. The owner stores the animal's own state. This item saves nothing and sets no `persistenceOwner`, so its joints are not saved either.
- **The physics lab opens.** `physics-and-ragdoll` swaps its `service` while `bodyLab` is active. The service is read again on each update. If it changed, animated capsules are registered again and physical animals hold their pose.
- **Invalid values.** A velocity, point or path with a value that is not finite is refused and the last good one stays. A speed below 0 is refused; backing up is a velocity opposite to the heading, at most 0.5 v1.
- **Lost graphics context.** State lives outside the renderer.

## Interfaces

Code goes in `src/things/animal-rigs-and-locomotion/`, Blender sources in `tools/things/animal-rigs-and-locomotion/` and exported reference animals in `public/assets/things/animal-rigs-and-locomotion/`. `thing.ts` requires `asset-pipeline`, `physics-and-ragdoll`, `world-streaming` and `ground-material-behaviour`. Others list this item in `requires` and call `ctx.get('animal-rigs-and-locomotion')`, which throws for an item not listed.

```ts
bind(id: string, rig: string, mass: number, pose?: {x,y,z,yaw}, size?: number): AnimalRig // without a pose, call place() first
support(x, z, near, room?): {y, normal, surface, material, level, platform?} | null
provideSupport(id, bounds, query): () => void
validateProfile(profile): string[]

interface AnimalRig {
  ready: Promise<void>
  root: {position, yaw}; state: State; gait: string; phase: number
  body: Handle | null // trunk capsule, or the chest while physical
  move(velocity, yaw): void
  place(pose): void
  look(point | null): void
  play(action, options?): {contact: Promise, end: Promise, cancel(): void}
  climb(tree | null): boolean
  swim(level | null): void
  fly(path): {accepted: boolean, reason?: string}
  knock(hit?): boolean
  recover(allowed: boolean): void
  hold(carrier, socket): boolean
  letGo(): void
  harness(load): void
  leash(pull?): {position, velocity}
  socket(name): Matrix4
  on(event, listener): () => void
  dispose(): void
}
```

`move` is called once per game update. The rig moves `root` and the owner reads it back. Events are `plant`, `lift`, `stroke`, `wingbeat`, `takeoff`, `land`, `contact`, `end`, `cancelled`, `blocked`, `no-support`, `no-exit`, `unloaded`, `body`, `settled` and `recovered`. `plant` carries the foot, time, point, normal, surface, speed and share of body weight.

**Dependencies, all built**

- `asset-pipeline`: `readAsset`, `shapesFor`, `socketsFor` and `loadLevel` supply joint names, sockets, collision shapes and levels of detail. Bind matrices are only in the loaded GLB. `loadLevel` keeps no cache, so this item shares one load for each model and level. The six reference animals are its first skinned recipes.
- `physics-and-ragdoll`: `registerBody`, `drive`, `release`, `joint`, `sweep`, `ray`, `read`, `beforeStep` and `afterStep`. An animated animal has one driven trunk capsule in group `actor` which accepts `car` and `thrown`; the present dogs use a sphere with the same settings. Each `drive` starts at the last driven pose and ends later than the last. No change to that item is needed.
- `world-streaming`: which regions are loaded.
- `ground-material-behaviour`: `at(contact)` gives the ground's `response`, wetness, snow and ice. A read that throws counts as 1.

`ctx.ground.surfaces` gives height, normal and surface name, and may be absent. The room keys follow `navigation`, whose service is not called.

**Changes outside the folder**

- `src/main.ts`: one `rigLab` getter beside `bodyLab`, inside `if(qa)`.
- `src/physics.ts` and `src/stairs.ts`: the optional `steps` field and its two counts (Milestone 3). Room files that push a flight directly add their counts in Milestone 9.
- `src/things/door-handling/world.ts`: animated animals in `volumes()` (Milestone 9).

**Items that use this one.** The first six name it as a direct dependency in the wishlist. Only `damage-model` is built.

- `animal-behaviour-framework`: `bind`, `move`, `look`, `play`, `climb` and `fly`.
- `dog-breeds`: size, `style`, stiffness, limp, and profile fields for ears and tails.
- `cats`: six tail joints, climbing and a 12 h safe drop.
- `horses`: canter, `harness`, `halter` and `kick`.
- `bats`: the `membrane` wing option and `hang`.
- `carry-people-and-animals`: `hold`, `squirm`, `bite` and `letGo`.
- `leash-handling`: `collar` and `leash`.
- `damage-model`: the owner registers the animal's key there, then calls `bindPhysics(rig.body, key)`, and again on each `body` event. Only one body may be bound, or one crash counts several times. The physics owner name must be exactly `animals`, because the 3.2 m/s `down` rule in `impacts.ts` tests for it; `rig/` means a person. The owner may call `holdPhysical`, `releasePhysical` and `returned` by animal ID; `holdPhysical` does nothing until a damage record exists.
- Sound and footprint items: `plant`, `stroke` and `wingbeat`.

**Gaps and fallbacks**

- `water-bodies-system`: water level and depth at a point. Fallback: `silverLevel`, or the owner's level.
- `tree-framework`: a ray against the drawn trunk and limbs. Fallback: the `trunkRadius` cylinder.

**Existing code.** `src/dog-walk.ts`, `src/park-canine.ts`, `src/park-dogs.ts`, `src/pet-walk.ts`, `tools/dog.py` and `tools/moss.py` keep working as they are, with their tests and the save key `oak.care.1`. `dog-breeds` and `dog-behaviour` move those dogs to this rig and remove their old sphere in the same change. New tests go beside the new code.

**Local QA.** On localhost with `?qa`, `walk.rigLab` offers `reset(seed)`, `spawn(id, species, pose)`, `command(time, id, method, ...args)`, `advance(seconds, hz)`, `trace()`, `camera(name)`, `solve('full' | 'normal')`, `cost()`, `stairs()` and `ready`. It hides the present dogs while it is active and restores them on `reset`. It also makes the QA bars, walls, roof, ramp, basin, pole, rod and platform used below. All of it is new work. Lab animals and props do not survive a page reload, so each check spawns its own.

For `capture-harness` the lab calls `registerCapture('animal-rigs-and-locomotion', adapter)` with `prepare`, `ready`, `target`, `observe` and `dispose`. A case sets test time and chance with its `when` and `seed` fields; changing `Date.now` alone is not enough. Cases have no field of view and no look-at point, so views that name either use `rigLab.camera(name)`, and a moving view uses a `follow` camera on the animal.

## Coverage

The rig works wherever the game has ground, and places no objects. Kitchener follows when that ground exists. A new outdoor stair registers with `provideSupport`; until then it uses the walking ramp and `rigLab.stairs()` lists it.

## Art direction

This item adds nothing visible to normal play. The six reference animals are a dog, cat, squirrel, deer, goose and pigeon in plain mid-grey, with darker feet. A Blender script builds them. Motion should have the weight and small constant life of Red Dead Redemption 2's horses: no pops, no frozen pauses, and heavier animals slower.

## Milestones

```json
[
  {"title": "Four rig families on a stage", "goal": "Six reference animals load in rigLab with checked profiles, stand, breathe and look at a point."},
  {"title": "Walk, trot, gallop and bound with planted feet", "goal": "Four-footed animals move at every speed on level ground without sliding a planted foot. The cost of one rig is recorded."},
  {"title": "Slopes and stairs", "goal": "Feet land on true treads and slopes outdoors and on indoor flights that record their steps, and small animals bound up steps."},
  {"title": "Birds on the ground", "goal": "Geese and ducks waddle, pigeons walk with a head bob, and songbirds hop, all with planted feet."},
  {"title": "Actions laid over movement", "goal": "Every listed action plays over movement with exact contact and end events."},
  {"title": "Climbing and swimming", "goal": "Small mammals and cats climb trunks, and mammals and waterfowl swim and leave the water."},
  {"title": "Take-off, flight and landing", "goal": "Birds run or leap into the air, climb, cruise, bank, brake and land on ground, water or a perch."},
  {"title": "Falling and getting up", "goal": "A hard hit turns any animal into a jointed physical body, and a living one gets up where it lies. Holding, harness and leash forces work."},
  {"title": "Every animal across the whole map", "goal": "Scripted rigLab routes work across the map, indoors and out, with 120 animals inside the cost limit, every stair on true treads and doors that wait."}
]
```

## Acceptance checks

Expected results are worked out from the rules above and from code. The poses were visited in the game at revision d59661e5 and are clear. Today the places, doors, physics service, `walk.go` and capture harness exist; each milestone delivers the rig and `rigLab` parts its checks name. Unless a check says otherwise, use Chrome at 960 × 600, scale 1, `when` `2026-06-16T12:00:00-04:00`, Clear, seed 138, and wait for `walk.rigLab.ready`. Positions are metres east and south. Yaw 0 faces north, and positive pitch looks down. "Absolute" camera heights are world heights. Speeds are steady from the start unless a check gives an acceleration.

**View F** is the player at `walk.go(588.2, 172.3, 0, 0.18)` on the east soccer pitch in Waterloo Park. **F wide** has its eye 10 m east, 9 m up and 9 m south of the player's feet, looks at 0.7 m up and 3 m north of them, and uses a 72° field of view set by `rigLab.camera`. The **lane** runs east along 166.3 m south, at yaw −1.5708.

1. Milestone 1, view F. Spawn the six reference animals 1.5 m apart along the lane, from 584.45 to 591.95 m east. Joint counts are dog 33, cat 34, squirrel 34, deer 31, goose 24, pigeon 22. Lowest foot points are within 0.002 m of the pitch. After 3 s breathing has moved the ribs and no foot has moved more than 0.005 m.
2. Milestone 1, F wide. Show them from the front, the side and at 15 m. A person who has not seen them names each family from its outline. They add 6 draws and at most 36,000 triangles, not counting shadow passes.
3. Milestone 1, view F, edge. Call `look` at a point directly behind the dog. The head stops at 80° and takes at least 80/360 = 0.22 s. Load a profile whose leg is 1.10 h: it is refused with one message, `ready` rejects once, no body or joint remains, and the other animals and the map still update.
4. Milestone 2, view F. Walk the dog from 584.2 m at 1.5 m/s for 4 s. It ends 6.00 ± 0.02 m further east. At 1.723 Hz it completes 6.89 strides and each foot plants 6 or 7 times. Stance lasts 0.608/1.723 = 0.353 ± 0.01 s. Order is LH, LF, RH, RF. Planted pivots move at most 0.005 m.
5. Milestone 2, F wide. Start the dog at 583.2 m at 9 m/s for 1.0 s. It travels 9.0 m in 2.77 strides, lands in the order LH, RH, RF, LF, and every stride has a time with no foot down. Repeat with the deer at 5.0 m/s and the squirrel at 2.5 m/s, whose frequency is 4.77 ± 0.05 Hz.
6. Milestone 2, view F, edge. From 1.5 m/s raise the dog's speed to 3.0 m/s at 8 m/s². Trot begins at 1.740 m/s and is complete within two strides. No planted foot moves. Then hold 1.657 m/s for 5 s: it still trots because the lower limit is 1.574. Replay at 30, 60 and 144 Hz; plant times agree within 0.001 s.
7. Milestone 3, normal view. Stand at `walk.go(118.926, -11.091, 2.0299, 0.05)`, below the Coutts steps. Send the dog from (117.133, −10.205) to (108.886, −6.128) at 0.9 m/s. The 9.2 m take 10.2 s. On the flights each foot moves two treads at a time. Every planted sole is within 0.002 m of `landings[i] − 0.1675 k`, at least 0.02 m from a nosing, and no foot passes through a step.
8. Milestone 3, wide view. Put the eye at (116.02, −2.07), 8.0 m absolute, looking at (113.01, −8.17), 3.7 m absolute, with a 60° field of view. Repeat check 7 upward and downward, then with the squirrel, which bounds one tread at a time. Height changes by 20 × 0.1675 = 3.35 m each way.
9. Milestone 3, edge. Stand at `walk.go(1105.954, 363.645, -2.5404, 0.2)` on the Silver Lake quay. Walk the dog at 1.0 m/s from (1106.520, 364.470) to (1108.782, 367.768), 4.0 m down the smooth sand ramp and onto the beach. The height falls 0.56 m. Trunk pitch never exceeds the steepest slope, 15.1°, by more than 2°. Then ask for a step off the 0.98 m rock face: the dog stops and `no-support` is sent once.
10. Milestone 4, view F. Walk the goose from 584.2 m at 0.9 m/s for 4 s. It travels 3.60 m in 8.68 strides and rolls 6.0 ± 0.5° each way. Planted feet do not slide.
11. Milestone 4, F wide. Walk the pigeon at 0.7 m/s beside the goose. Each step lasts 0.142 s and its head stays within 0.003 m of one place for 0.085 s of it. A songbird profile on the pigeon model hops with both feet landing within 0.001 s of each other.
12. Milestone 4, edge. Run the goose at 4.5 m/s, stop it in 0.75 s at 6 m/s² and turn it 180° on the spot. No foot crosses the other, and the wings close again. On the Coutts steps, using check 7's camera, the 0.1675 m riser is above 0.6 × 0.25 = 0.15 m, so the goose takes each tread singly with both feet, without sinking.
13. Milestone 5, view F. Play each action on every family it lists. Contact and end times in the trace are within 1/120 s of the table. The goose strike has contact between 0.30 and 0.45 s, is free at 0.90 s and leaves the asked gap of 0.35 m.
14. Milestone 5, F wide. Capture the eight outlines at 15 m from the animal. Every pair that one species can show differs by at least 12% of the larger outline's pixels.
15. Milestone 5, edge. Leap the deer over a 1.2 m QA bar at 5 m/s. It rises for 0.505 s, clears the bar by 0.05 m and covers 5.05 m. Interrupt a dog's `sit` at 0.30 s with a flee: one `cancelled` event is sent, no contact event follows and no planted foot slides.
16. Milestone 6, normal view. Stand at `walk.go(70.29, 25.7, 0, -0.15)`, 6 m south of the 8.59 m tree at (70.29, 19.71). Send the squirrel 4.0 m up at 2.5 m/s. The gather and mount take 0.26 s, the climb 1.60 s and eight strides. Held claws are within 0.005 m of the `trunkRadius` cylinder. Record their greatest distance from the drawn bark; the same limit applies to it once `tree-framework` is built.
17. Milestone 6, wide view. Put the eye at (62, 17), 3 m above the ground there, looking 2.5 m up the same trunk. Circle it once at 1.0 m/s, then come down head first with the hind feet turned back. The body never enters the trunk. On a QA pole of 0.05 m radius the feet wrap to at most 80°.
18. Milestone 6, edge. Stand at `walk.go(1108.782, 367.768, -2.5404, 0.2)` at Silver Lake. Swim the dog at 0.9 m/s from (1109.703, 374.413) to (1114.651, 371.019), 6.0 m in 6.67 s. It makes 16.7 strokes in the order LH, RF, RH, LF with its nose at −6.239 m or higher, 0.028 m above the water. Ask it to leave at the rock, 0.98 m above the water: `no-exit` is sent. In a QA basin with a 30° ramp it begins to swim at 0.42 m of water, stands again at 0.364 m, leaves fore feet first, and shakes.
19. Milestone 7, view F. Stand the goose at (588.2, 166.3) facing north and give a path that climbs at 35° to 12 m/s and lands 30 m north at (588.2, 136.3), 8 m from the nearest tree. First confirm that `fly` finds the path and landing clear. It runs 1.69 m in 0.75 s, reaches 12 m/s 0.83 s later, and is then 3.94 m up. Beats go from 5.93 to 4.78 Hz.
20. Milestone 7, F wide, then a `follow` camera on the bird. It brakes over at most 8.42 m, meets the ground at 0.97 m/s or less with both feet, and folds its wings in 0.40 s. Repeat with the pigeon: body angle is −13 ± 2° at push-off, 19 ± 2° in cruise and 78 ± 3° at landing.
21. Milestone 7, edge. Offer a path through a QA wall, then one whose landing point is 5 m away at 12 m/s. Both are refused before take-off, the second because 5 m is less than 8.42 m. Block a good landing point in the air: the pigeon climbs away without touching it.
22. Milestone 8, view F. Call `knock` on the standing 30 kg dog with 96.6 N s east at the chest, which is 3.22 m/s. It falls. Bodies start within 0.001 m of the last drawn pose. Anchors stay within 0.01 m, hinges within 1° of their limits. With no damage record, it settles, rolls in 0.35 s and stands 0.60 s later. The root never jumps.
23. Milestone 8, F wide. Repeat with 95.4 N s, which is 3.18 m/s: the dog flinches and stays up. Drop one of each family from 2 m, face up. Each folds naturally. The deer rises hind end first and the dog fore end first. Release the cat from the stand-in carrier at 1.2 m: it lands on its feet after 0.49 s.
24. Milestone 8, edge. Knock nine dogs down in one update. At most eight have jointed bodies, and the ninth gets its own when a place is free. Put a 0.3 m high QA roof over a fallen dog: it stays on its chest, tries each 0.50 s and rises after the roof goes. Dispose one in mid-fall: all its bodies and joints are gone.
25. Milestone 9, normal views. At 1152 × 720, `when` `2026-10-13T13:00:00-04:00`, Clear, seed 73, run scripted `rigLab` routes for the reference animals within 15 m of `walk.go(70, 41, 0, 0.12)`, `walk.go(-525.6, -84, 0, 0.12)`, `walk.go(388.976, 421.801, 1.5708, 0.2)` and `walk.go(1404, 415, 0, 0.17)`. Watch each for 60 s. None slides, sinks, floats or freezes.
26. Milestone 9, wide view and detail. At `walk.go(70, 41, 0, 0.12)` put the eye at (48, 42), 9 m above the ground there, looking 0.5 m above the ground at (70, 26). Call `walk.freeze()` and hold time, light and seed. Capture `solve('full')` and `solve('normal')` from the same pose. No pixel differs by more than 2 of 255 in any channel. Repeat with animals 90 m away.
27. Milestone 9, performance. Place 120 mixed animals within 90 m of `walk.go(-525.6, -84, 0, 0.12)`, all moving, with seed 73. Run outside the capture harness, because `cost()` needs the real `performance.now`. On the laptop at 1280 × 720 and the phone at 844 × 390 from `performance-budget`, record 600 frames three times. Sort each run's frame costs and take entry 570. The middle of the three is at most 1 ms on the laptop and 2 ms on the phone. Memory for the 120 rigs is at most 1 MB. After removal, bodies, joints and listeners return to their starting counts.
28. Milestone 9, edge, in three parts.
    - *Flight.* Load and enter level 1 of the building whose `ref` is `PSE` (Engineering 7) with `walk.rooms.load` and `walk.rooms.enter`, as `tools/things/navigation/interiors.mjs` does for the library. In that room's `stairs` find the red entrance flight, rise 2.757 m, and place the player beside its foot. Send the dog up and down at 0.9 m/s. It has 16 risers of 0.1723 m and treads of 0.304 m, so each foot moves two treads. Move the player outdoors to a point where the room stays loaded: the dog's height does not change.
    - *Door.* Stand inside the Arts Lecture Hall entrance as in `tools/things/door-handling/check.mjs`, near (5.488, 111.527), with the leaves shut. Send the dog at a leaf: it stops and `blocked` is sent. Open the leaf and send it through: it touches nothing. Stop it in the opening: the leaf waits.
    - *Snow and stairs.* With `when` `2027-01-20T13:00:00-05:00`, sky Snow, at `walk.go(461.62, -688.55, -0.32, 0.17)`, soles rest on the ground surface within 0.002 m. Snow is drawn as colour and roughness only, so no depth is added. Run `rigLab.stairs()` over all registered stairs: its list of those without a true tread source is empty.

## Out of scope

- Decisions about where and why an animal moves: `animal-behaviour-framework`, `dog-behaviour` and the species items.
- Finished models, coats, young and species profiles: `dog-breeds` and the species items. Flocks: `canada-geese`.
- Injury, death and carcasses: `damage-model` and `injured-and-dead-animals`.
- Leash rope: `leash-handling`. The person's side of lifting: `carry-people-and-animals`.
- Water levels, waves and splashes: `water-bodies-system`.
- Moving doors that push a fallen body: `door-handling`.
- Other body plans: `turtles-frogs-and-snakes`, `fish` and `insects-and-small-creatures`.
- People's movement: `character-animation`. Riders: `horses`.
