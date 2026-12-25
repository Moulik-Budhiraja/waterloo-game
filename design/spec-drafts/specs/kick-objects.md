# Kicking balls, cans and loose things

## Summary

Walking into a ball or a pop can nudges it along, and a kick sends it off in the direction the camera faces, higher when the camera looks up. The same kick knocks a traffic cone over, throws open a door that was left ajar and bursts a pile of leaves. Every object keeps its own weight, so a can skitters, a ball carries and a full bin only rocks. Kicking a shop's things over is vandalism, while bumping into them is an accident. Whatever moved stays where it stopped, through a reload, until someone has a reason to move it.

## References

I read the web sources on 24 December 2026. I timed no footage. Timings marked "counted elsewhere" were counted frame by frame for other specs in this project.

- [FIFA 23 free kick](https://tenor.com/view/fifa-23-fifa23-futebol-football-gif-27481448), 29 January 2023, 20 frames a second, counted elsewhere in [sports-equipment-physics](sports-equipment-physics.md): the other foot plants at frame 38, the boot meets the ball at 43 and the weight is back at 48. That is 0.25 s to contact and 0.25 s to recover. Take both.
- [GTA V kick beside a car](https://media.tenor.com/rYo6_l5nZ5EAAAAM/grand-theft-auto-v-grand-theft-auto.gif), 7 July 2025, counted elsewhere in [player-hit-reactions](player-hit-reactions.md): knee up at 0.5 s, foot on the target at 0.7 s, foot down at 1.2 s. The 0.2 s from knee to contact supports a quick strike.
- [Keepie-Uppy Beach Ball](https://gta.fandom.com/wiki/Keepie-Uppy_Beach_Ball), undated wiki page on GTA Vice City. Walking into the ball is enough to set it going. Take contact by walking, with no prompt.
- [How stunning visual effects bring Ghost of Tsushima to life](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/), Matt Vainio, 12 January 2021. Leaves are simple discs that lift when a character moves through them fast enough, settle gradually and can be disturbed again. Take the speed threshold, the settling and the repeat.
- [Gridfall pull request 24](https://github.com/KunalSiyag/gridfall/pull/24), 22 October 2026, a small open project. A punch with nobody in reach goes to the prop in front. Take that as a second opinion for the context kick.
- [IFAB Law 2](https://www.theifab.com/laws/latest/the-ball/), season 2026/27: a ball is 68 to 70 cm around and weighs 410 to 450 g.
- [Drink can](https://en.wikipedia.org/wiki/Drink_can), undated: a North American 355 mL can is 12.3 cm high and 6.60 cm wide, and weighs about 14 g empty.
- [TC-51B cone, Ramudden](https://ramudden.ca/cone-28-orange-7lbs-black-base-with-4-collar.html), undated: 28 inches high, orange, with a 7 lb black base and a 4 inch collar. A search result for [Ontario Traffic Manual Book 7](https://otc.org/wp-content/uploads/2023/01/OTM-Book-7-Temporary-Conditions-Office-Edition-April-2022.pdf), April 2022, gives sizes of 450, 700 and 1000 mm.
- [Instep kicks, Journal of Sports Science and Medicine 6, 2007](https://www.jssm.org/volume06/iss2/cap/jssm-06-154.pdf). I could not open the text. Search results gave ball speeds of 22.5 to 29.8 m/s and a striking mass averaging 3.2 kg for trained players. Take the mass, and stay below those speeds.
- Leaf figures came from search results only: maple leaves of about 0.5 to 1.4 g falling at 1.67 to 2.7 m/s, and broadleaf litter of 7 to 23 kg/m³.
- Project specs joined here: [physics](physics-and-ragdoll.md), [toys](toys-and-kids-items.md), [punching](melee-punching.md), [damage](damage-model.md) and [door handling](door-handling.md).

`kicks`, `fallen-leaves`, `traffic-cones-and-drums` and `crime-vandalism` have wishlist entries and no specs, so every hook on them has a fallback.

## Player experience

**Good.** I walk down the sidewalk and my toe catches a pop can. It tinks and rolls a little way. I click, my right foot swings through, and the can goes rattling along the concrete and bounces off a planter. On the pitch I look at the top of the goal, kick, and the ball rises toward it. I look down and it stays low. A cone goes over with a rubbery thud and slides. I kick a leaf pile and leaves go up in front of me and settle on my shoes. My friend's door is ajar and my hands are full, so I kick it, and it swings round and bangs against its stop. In the shop I put my foot through a wet-floor sign, and the clerk looks straight at me.

**Bad.** The can blocks me like a kerb. The ball leaves before the foot arrives, or always at the same height. A cone flies like a balloon. I click to hit a man and my character kicks a cup instead. A bin of concrete skids away. Leaves pop out of existence, or the pile is whole again when I look back. I brush a display and get fined. A prompt says "Press C to kick can".

## Behaviour and numbers

Units are metres, seconds, kilograms and degrees. "Chosen" marks a design decision. One solver step is 1/120 s.

### Which objects take part

An object takes part when its owner registers a profile for its physics body. There is no guessing from a mesh name. Weight and height decide the class.

|Class|Limits|Walking into it|Kicking it|
|---|---|---|---|
|light|up to 2.0 kg and up to 0.40 m high|nudged, never blocks|flies|
|medium|up to 12 kg, and not light|pushed as a solid by the player controller|slides or tips|
|heavy|over 12 kg, up to 60 kg|pushed as a solid, slowly, as today|rocks or slides a little|
|fixed|over 60 kg, or anchored|blocks if static. A free one is pushed as today|thud, does not move|

The light limits are those of the toys spec. The 12 kg limit is chosen, since it is the light bin in [breakable-street-props](breakable-street-props.md), and 60 kg because a kick moves such a body at under 0.7 m/s. Exactly 2.0 kg and 0.40 m is light, and exactly 12 kg is medium. Limits are read from the current mass, so a bin that fills up can change class while nobody touches it.

|Profile|Mass|Shape|Rebound e at the foot|Base lift|Air drag k/m|Nudge factor and cap|
|---|---|---|---|---|---|---|
|soccer ball|0.430|sphere, radius 0.110|0.50|12°|0.0170 per m|1.10, 6.4 m/s|
|empty can|0.014|capsule in a 0.066 × 0.123 cylinder|0.20|18°|0.345 per m|1.00, 1.5 m/s|
|thrown food item|0.15, 0.35 or 0.65, from `products` in `throws.ts`|its food item shape|0|18°|0.00483 ÷ mass: 0.0322, 0.0138 or 0.0074 per m|1.00, 1.5 m/s|
|cone, 700 mm|3.2|hull, 0.36 square base|0|8°|0|solid|
|cone, 450 mm|1.4|hull, 0.28 square base|0|8°|0|solid|
|wet-floor sign, 0.62 m|1.0|two hinged boxes, treated as one hull|0.10|8°|0|solid|
|any other light thing|its own|its own|0.10|10°|0|1.00, 1.5 m/s|
|any other medium or heavy thing|its own|its own|0|0°|0|solid|

Ball size, mass, rebound and drag come from sports-equipment-physics. The can's drag is 0.5 × 1.2 × 1.0 × 0.066 × 0.122 ÷ 0.014 = 0.345 per metre, taking 1.0 as the drag coefficient of a tumbling can (chosen). The 450 mm cone, the sign, the lift angles and the nudge caps are chosen. A full can weighs about 0.37 kg and uses "any other light thing".

### The nudge

Light bodies are registered by owner `kick-objects` in the existing physics group `thrown`, with no `accepts` list. Door leaves, home doors, resident rigs, animals, throw targets and damageable glass already accept `thrown`. A new group name would pass through all of them, because `accepts` in `body.ts` needs both sides to agree.

Two shared changes are needed first, and neither exists today:

- **The controller must pass over them.** Its shared `solid` filter in `cast.ts` meets every body that has no `accepts` list, so a resting cup blocks the player today. `Filter.test` sees a handle and a part, never a group, and callers replace it. Add `exclude?: string[]` to `Filter` in `space.ts`, tested against `b.group` beside `accepts`. Put `exclude: ['thrown', 'toy']` in `solid`, and add it to the direct queries in `safety.ts`, which do not use that constant. `support.ts`, `feet.ts` and `controller.ts` spread `solid` and inherit it. The toys spec asks for the same rule, so whichever item ships first makes it, keyed on group and not on one owner.
- **Walking legs must not kick by themselves.** `Falls.prepare` enrols the rig of anyone near a moving body, the player included, and those driven bones accept `thrown`. Add an optional `avoid?: (other: Handle) => boolean` to `Definition`, consulted in `accepts`. A body of this item avoids every bone of the person who last nudged or kicked it until 0.25 s after the last impulse and until it is 0.05 m clear of them (both chosen). While it moves at 1.0 m/s or less it also avoids the feet and lower legs of anyone upright. A faster body strikes legs.

Each step, in `beforeStep`:

1. Take the walker's horizontal velocity. Below 0.30 m/s, stop here. A standing player pushes nothing.
2. Find light bodies with `overlap` on the walker's capsule, with its lower end at the feet, that lie ahead of the walker. "Ahead" is a positive dot product of travel direction and the vector from the feet to the body.
3. The wanted speed is the walker's speed times the profile's factor, up to its cap. A walker at 1.93 m/s gives a ball 2.12 m/s and a can 1.5 m/s. A runner at 5.8 m/s gives a ball 6.38 m/s and a can 1.5 m/s.
4. The direction is the direction of travel, turned toward the side the body is already on by up to 20°. The turn is 20° × (sideways offset ÷ 0.29), limited to 20°.
5. The target of a stroke in progress is not nudged by the kicker. If the body is already moving that way at the wanted speed or faster, do nothing. Otherwise call `impulseAt` with mass × the missing speed. For a ball the point is 0.4 × radius = 0.044 m above the centre, which gives exactly rolling spin. Through the centre it would skid and settle at 5/7 of the speed. Everything else is pushed through its centre. The next step in contact only tops up what was lost, so the cap is never passed. A walker faster than the cap walks over the body, and the "ahead" test then ends the nudge.

A ball nudged at 2.12 m/s on turf slows at 1.32 m/s², so by itself it rolls 2.12² ÷ 2.64 = 1.70 m. On pavement the figures are 0.33 m/s² and 6.8 m. Surfaces and weather explains how to get those rates. The 1.5 m/s cap also holds for every toy, balls included, because check 11 of the toys spec requires it. The 6.4 m/s cap is for the soccer ball only. A light body pinned against a wall gets no impulse into the wall. It slides out sideways, or the walker steps through it. The player's own speed never changes.

Residents nudge by the same rule. It runs for the 8 nearest walking residents within 20 m of the player (chosen, since a farther can is a few pixels). They nudge by accident only and never kick.

A medium, heavy or free fixed-class body is an ordinary `solid`. The controller already pushes every free solid body in `moving.ts`, with no upper mass limit, and this item leaves that alone.

### Choosing the kick

The modifier belongs to `kicks`, which has a wishlist entry and no code. Its planned key is C on the keyboard and B on a gamepad during a fight. This item supplies what a kick does when it meets an object.

- **Modifier.** A kick asked for through `kicks` always kicks. If a person is in reach, `kicks` keeps the stroke. Otherwise it offers it to `kickObjects.begin`.
- **Context.** A primary press with bare hands becomes an object kick when a target is in the zone below and no living person is within 2.0 m and 60° either side of the camera direction, with a clear line. People are read from `throws.targets.residents`, or `crowd.selected` when that is unset, and the line is a `ray` like the one in `clearStrike`. Today's fist sweep in `solidStrike` starts 1.3 m above the feet, well over the zone's 0.55 m ceiling, so a punch can rarely reach these objects. A person behind a wall or closed door does not count.
- **Hands full.** A primary press uses the held item as always. C still kicks, because the feet are free.
- **Touch and gamepad.** Primary follows the context rule. No new button and no prompt appear.

Until `kicks` ships, this item reads C itself and lets go when `kicks` binds. Interaction arbitration has only the slots `interact` and `primary`, so C cannot come through a provider. `input.ts` merely adds `KeyC` to its key set, and nothing reads it. Milestone 1 adds a branch to that keydown handler, after its paused return, which ignores repeats and typing in a field and calls an optional `controls.kick()`. The game has no gamepad input today.

A stroke takes the player's activity. Register a new owner `kick-objects` with intent `use` at priority 0 in `player-activity-state/live.ts`, and call `begin('use', {owner: 'kick-objects', subtype: 'kick', hands: 0, movement: 'cancel-on-move'})`. `hands: 0` keeps a full pair of hands from refusing it, and `cancel-on-move` is the only policy that lets a jump through. The owner `combat` with intent `fight` will not do, because it is refused when both hands are full. `begin` is refused while any other action runs, which also keeps a punch out of a kick. `use` is allowed when seated and in other body states, so this item checks the body itself. Finish or cancel by the returned token.

The target zone, measured from the feet along the camera's horizontal direction, runs 0.15 to 0.95 m forward, 0.35 m to either side and from 0.10 m below to 0.55 m above the feet (chosen to fit the reach of a straight leg). A body counts if its nearest surface point is inside and nothing solid lies between it and the shin. The lowest score wins, where score = forward distance + 2 × sideways distance. Equal scores go to the lower object ID. Living people, animals, vehicles and held items never count.

With C and no target, the foot swings through air. With a primary press and no target, the press is a punch as today.

### The stroke

|Time after the press|What happens|
|---|---|
|0|Target, camera direction, camera pitch and walking speed are recorded. `begin` is sent. The body starts to turn to the camera direction.|
|0.12|The turn is finished. The left foot is planted beside the target.|
|0.20|Last moment for a cancel.|
|0.25|Contact. The boot is swept once and the first body hit takes the kick.|
|0.36|The leg reaches the end of its follow-through.|
|0.50|Finished. `finish` is sent and the next kick may start.|

The 0.25 and 0.50 s come from the football count. The others are chosen to fit between them. The right foot always kicks.

The stroke is timed in `beforeStep`, by solver ticks, so contact falls on tick 30 at any frame rate. The player keeps moving under their own input for the whole stroke, at walking speed at most. No such filter exists yet, for punches either. Add `kickObjects.movement(input)`, which sets `run` false during a stroke, around the `city.satchels.movement` line in `main.ts`. The recorded walking speed is the one before that filter acts. Turning the camera after the press does not bend the kick. A press between 0.35 and 0.50 s is remembered and starts the next kick at 0.50 s. Earlier presses are dropped. Holding the button does nothing more than a tap.

Jump, crouch once an item provides it, E, the pause menu or a knockdown before 0.20 s cancels, and the leg comes down over 0.10 s. Player activity refuses E while any action runs, so this item sees the press first and finishes its token before the press is offered. After 0.20 s only a knockdown stops it, and `movement` also holds back a jump until the finish. A stroke that has touched is never undone.

At contact the boot is a sphere of radius 0.06 m. It is swept from 0.10 m to 1.05 m forward of the feet, 0.12 m above the ground, on the line toward the recorded target, whose current position is used if it is still inside the zone widened by 0.10 m. If something else is in the way, that takes the kick. If nothing is hit, `miss` is sent.

### How hard and which way

The foot acts as a mass M of 3.2 kg moving at u.

- u = 13.6 m/s + 0.5 × the walking speed along the camera direction at the press, never less than 13.6. Standing gives 13.6, walking 14.57 and running 16.5 m/s.
- J = (1 + e) × u ÷ (1/M + 1/m). The speed given to the centre of mass is J ÷ m.
- Fatigue, injury or drunkenness may scale u between 0.5 and 1 through `kicks`. Without it the factor is 1.

The 13.6 is chosen so that a ball leaves at 1.5 × 13.6 × 3.2 ÷ 3.63 = 17.98 m/s. Sports equipment gives 12 × 1.5 = 18 m/s for the same kick, so both agree to 0.02 m/s.
|Object|Standing, 13.6|Running, 16.5|
|---|---|---|
|ball, 0.430 kg|17.98 m/s|21.82 m/s|
|empty can, 0.014 kg|16.25|19.71|
|wet-floor sign, 1.0 kg|11.40|13.83|
|450 mm cone, 1.4 kg|9.46|11.48|
|700 mm cone, 3.2 kg|6.80|8.25|
|light bin, 12 kg|2.86|3.47|
|sheet cabinet, 40 kg|1.01|1.22|
|60 kg limit|0.69|0.84|

Thrown food with e = 0 leaves at 12.99 m/s for 0.15 kg, 12.26 for 0.35 kg and 11.30 for 0.65 kg, standing.

Horizontal direction is always the camera's. An object off to one side does not veer. Lift is

lift = base lift + 0.8 × (camera elevation + 10.3°), limited to 4° to 38°,

where elevation is −`chase.pitch` in degrees, positive looking up, and −10.3° is the normal view, pitch 0.18 rad. The camera limits pitch to −0.38 rad (+21.8°) at the top. Read `chase.pitch` and not the drawn camera, which slopes and close walls can move. In the normal view a ball leaves at 12°. At 10° above the horizon it leaves at 12 + 16.2 = 28.2°. At +20° it reaches the 38° limit (12 + 24.2 = 36.2 for a ball, 42.2 limited to 38 for a can). At −45° it stays at 4°. Medium and heavy things with base lift 0 get no lift at all and ignore this formula.

A light body takes the impulse through its centre, plus spin. A ball gets backspin of 2 turns a second. A can gets 6 turns a second about an axis across the kick, with a tilt of up to 15° drawn from the stroke's seed, so it tumbles. Physics has no call that sets the spin of a free body, so apply `torque(handle, I × Δω ÷ dt, 1)` for one step. For the ball I is 0.4 × 0.430 × 0.110² = 0.00208 kg·m², Δω is 12.57 rad/s and the torque 3.14 N·m. A medium or heavy body takes the impulse at the real contact point, 0.12 m above ground or at its lowest exposed face. The solver decides whether it slides or tips. The formula then adds the usual turning term, (r × d)² ÷ I, to 1/m.

Apply drag −(k/m) × m × |v| × v with `forceAt` each step while the body moves faster than 0.50 m/s (chosen). Every `forceAt` and `torque` call wakes the body and restarts its quiet time, so drag without a lower limit would keep it from ever sleeping. Worked out step by step with these numbers, a standing kick at normal pitch carries a ball 11.5 m to its first bounce in 0.73 s, rising 0.65 m. At 36° it carries 22.9 m and rises 4.8 m. A can at 18° travels 4.1 m before it touches down at 4.3 m/s. A 700 mm cone that slides from 6.80 m/s on road, with friction √(0.6 × 0.7) = 0.648, stops in 46.24 ÷ (2 × 0.648 × 9.81) = 3.64 m if it never tips. Tipping changes that, so the test range is wider.

**One launch only.** Physics says this item applies foot impulses. Sports equipment says a struck object must never get a separate impulse, because its driven boot makes the hit. The rule is: an object registered with a loaded SportsEquipment goes to its `act` with motion `kick`, boot speed 12 × u ÷ 13.6 and this item's direction and lift, and this item applies no impulse. Everything else gets one `impulseAt`. The object's owner is looked up at the press and kept for that stroke.

### Condition of what is kicked

The foot does no damage to a free light or medium body, because 30 damage points per kick would shatter a cone in four kicks. It is harmed only by what it hits afterwards, through the damage model. Anchored or heavy things get a blow of 30 points, damage-model's figure for a kick, sent once to their owner. If that owner releases a part, the part's motion comes from that owner. This item does not kick it a second time.

A can hit by the player's foot takes a dent at the first kick and stays dented. A car wheel flattens it. Neither can be undone. These are looks, not condition points.

### After it flies

Impact damage is damage-model's floor(speed × √(mass ÷ 60)). A ball at 17.98 m/s gives floor(1.52) = 1 point, a can at 16.25 gives floor(0.25) = 0 and a cone at 6.80 gives floor(1.57) = 1. No kicked ball or can breaks a window in one hit, since ordinary glass needs 20 points. One ball hit marks it.

|Hits|What the object does|What the other side does|
|---|---|---|
|wall, tree, post|rebounds by the solver|nothing, or a mark from the damage model|
|closed glass|rebounds|damage points as above, sound of glass knocked|
|open doorway|passes|nothing|
|person|rebounds, and the body stops part of it|flinch, a look toward the kicker, the damage points above. At 1.0 m/s or less only a glance, and it passes the feet|
|parked car|rebounds|thump, and the car alarm rule of its owner if one exists|
|moving car|the solver decides, the object may be flattened|car keeps going|
|water|floats if its owner says so, otherwise sinks and is removed below 0.5 m depth when out of view|a small splash from the water owner|
|storm grate|cannot fall through|nothing|

**What a person does today.** `damage-model/impacts.ts` already bills any free body that meets a resident at 0.75 m/s or more, so the points need no new code. The actor it records is `kick-objects:` and the object ID, not the kicker. Nothing makes the person react. Milestone 3 adds three things:

- On the solver's `impact` event, call the existing `gesture` of `door-handling/response.ts` with `flinch`, turned to the player. At 1.0 m/s or less, turn the head only.
- In `impacts.ts`, ask this item for the kicker of a body it owns and use that as the actor, and skip the contact when `residents.get(id).age` is under 16.
- For a deliberate kick, prepare and commit the existing `projectile` evidence at that first `impact`, never later, since perception refuses samples older than its own clock.

Do not call `city.hit` or `state.incident` for it. `city.hit` records a $25 assault and starts a fight, and `crime-vandalism` or `kicks` must decide that. A thrown cup keeps its owner `throws`, and `impacts.ts` ignores that owner against people, so a kicked cup draws a flinch and no points. A nudge never counts as deliberate.

### Surfaces and weather

Rolling resistance and friction come from sports equipment and ground-material behaviour. Neither has code. Sports equipment lists 3 rad/s² on hard ground, 12 on grass and 45 on sand and snow. Physics takes one `resistance` per body, fixed at registration, and applies it to spin alone, so a rolling sphere slows at only 2/7 of rate × radius. To get the 0.33, 1.32 and 4.95 m/s² that those figures mean as linear slowing, this item works at 3.5 times them:

- Register the ball with `resistance` 10.5 rad/s². On hard ground that is 10.5 × 0.110 × 2/7 = 0.33 m/s².
- While it is supported on turf and faster than 0.10 m/s, add a torque against its spin of I × 31.5 = 0.0655 N·m, for 42 rad/s² and 1.32 m/s². On sand or snow add I × 147 = 0.306 N·m, for 157.5 rad/s² and 4.95 m/s². Take the surface from `service.support`.
- Below 0.10 m/s add nothing, so the body can sleep.

When sports equipment takes the ball over, its own rule decides, and a plain 12 rad/s² would roll 3.5 times as far. Physics takes the lower rebound of two surfaces, so the ball's 0.50 on turf and road needs its own pairs through `service.surface`. Snow deeper than the body's half height multiplies u by 0.6 (chosen) and throws up a puff. On ice, friction is that of the ice owner. Rain changes sound and leaves only. Wind moves light bodies only when `wind-blown-debris` ships.

### Doors left ajar

A door takes part when its leaf is more than 0.02 and less than 0.98 open, it is on a hinge, and nobody's hand is on it. The kick refuses whatever `request` refuses: a disabled leaf, a leaf in a `fixed` district group, a locked leaf at 0, a leaf another hand grips and a transfer under way. For a linked pair such as the Domtar doors it first calls `linkage?.disengage()`, because an active linkage would keep the kick from moving the leaf. A latched or locked door gets a thud and the 30 point blow, which belongs to `break-glass-and-barge-doors`. E never kicks.

The impulse is taken at the point struck, no less than 0.3 of the leaf width from the hinge. For a leaf of mass m and width w its inertia about the hinge is I = m w² ÷ 3. With r the distance from the hinge and θ the angle between the kick and the leaf's face normal,

J = 13.6 × cos θ ÷ (1/3.2 + r²/I), spin = J r ÷ I, opening rate = spin ÷ the leaf's arc, limited so that the leaf's outer edge moves at most 3.2 m/s. That is 26.7 mm in a solver step, inside the 27 mm that `hinge.ts` states for its fastest stroke. For a 0.86 m leaf with arc 1.5 rad the limit is 3.2 ÷ 1.29 = 2.48 per second.

The leaf then coasts, slowing at 1.5 per second each second (chosen to stand for hinge and closer). It turns away from the foot, so a kick from the far side shuts it. For the 28 kg, 0.86 m Domtar leaf with arc 1.5 rad and r = 0.8 w, J is 35.69 N·s and the rate 2.371 per second. From 0.30 open, it reaches its stop at √(2.371² − 2 × 1.5 × 0.70) = 1.88 per second after 0.33 s. Kicked shut from 0.30, it arrives at √(5.62 − 0.90) = 2.17 per second. Its edge moves at 2.17 × 1.29 = 2.80 m/s, above the 2.5 m/s at which `seating` says slam. At a wide angle of 60° the rate halves to 1.19 per second. That leaf coasts 1.19² ÷ 3 = 0.47, so from 0.30 it stops at 0.77 open. A leaf that runs out of speed short of its stop calls `rest()`, which waits 2 s, or the leaf's own `timing.hold`, before its closer takes over if it has one. Door handling plays its seat sound only at 0, so reaching the open stop is silent today. Milestone 3 adds a bang there for kicked leaves, louder above the same 2.5 m/s edge speed. The saved door record has no speed, so a reload in mid-swing leaves the leaf at rest where it was saved.

A person or thing in the way is hit by the leaf, not by the foot. Door handling already hands a blocked leaf to the solver in `impact.ts`, and reacts for the player. Its `blocked` event carries `subject`, `incident`, `speed`, `gap` and `point`, and no cause. This item adds an optional `cause` with the kicker's ID. A sliding or powered leaf on its motor gets a thud and does not move.

### Leaf piles

A pile is a height field and not a heap of bodies. It has a 16 × 16 grid over its width, a volume, a wetness from 0 to 1 and a colour mix. A typical pile is 1.2 m wide and 0.35 m high (chosen as an armful from one yard tree). Its volume is ½ × π × 0.6² × 0.35 = 0.198 m³. At 20 kg/m³ that is 4.0 kg, some 5,700 leaves of 0.7 g, which is why leaves are not simulated one by one.

- **Kick.** A dry kick takes 18% of the volume present, a soaked one 8%, and wetness blends between them. The volume comes from cells within 0.45 m ahead of the foot. After five dry kicks 0.82⁵ = 37% is left.
- **Flying leaves.** 160 dry or 40 wet leaves are drawn per kick, wet ones in clumps of three. They leave within 35° of the camera direction, at 35° to 70° above the ground, at 5 to 10 m/s dry and 2.5 to 5 m/s wet. They slow by drag to a falling speed of 1.9 m/s dry or 3.0 m/s wet, and rock from side to side by up to 0.15 m. Most land within about 1 m in under a second.
- **Landing.** The volume taken is laid down where the drawn leaves land, so total volume is conserved. Thin cover under 0.02 m does not slow or hide anything.
- **Walking through.** Above 0.5 m/s, feet plough a track 0.35 m wide, move 6% of the local volume per step outward and lift 8 leaves per footfall. Running doubles both. A pile never blocks or slows the player.
- **Hidden things.** A light body inside a pile is kicked too, with u × 0.6 (chosen).
- **Spent.** Below 10% of its first volume the pile is only scattered cover.

A leaf passes through people and stops at walls, by one ray per leaf at launch and the floor height at landing. Leaves never cross a closed door or enter a vehicle.

### Shops and vandalism

An act is vandalism when all of these hold:

1. It was a kick, not a nudge, a push or a leaf-strewn walk.
2. The struck thing, or anything it knocked within 5 s, belongs to someone other than the player and stands inside a shop or on its frontage.
3. Something came of it: a thing moved more than 0.30 m, tipped past 45° or lost at least 1 condition point.

One kick is one act, however many things fall. Its value is the sum of condition lost and stock spoiled, from the owners of those goods. An owner who said yes, such as a shop's own demonstration ball, makes it not vandalism. Unowned litter is never vandalism. A city cone in the street sends the same report with place `street`, and `crime-vandalism` decides whether it matters.

A witness must see it. `Actions.prepare` in `perception/actions.ts` takes a closed list of kinds, so add `strikeObject` with its own branch: points `torso`, `foot` at 0.12 m, `object` with detail `action`, and the player's face, with `torso` and `object` required. Put the `object` point 0.05 m above the thing's highest point, since a point on its surface can be hidden by the thing itself. The sound is the known kind `impact`, heard at 16 m.

Prepare before the impulse and commit at contact. Evidence cannot wait for condition 3, because perception refuses samples older than its own clock. The commit returns the numbers of residents who saw the action and could identify the face. Keep that list with the act. When condition 3 is met, report with it. After 5 s without condition 3, drop the act. Identification needs the player's face within 60° and in range, and light. Where the room's light reads 0 there are no witnesses, so the act is reported with none.

Until `crime-vandalism` binds, a shop act calls the existing `state.incident('Things kicked over', 6, witnesses)`. The $6 fine is chosen, a third of the 18 for a taken bag. With no witness that function still records the incident, with a fine of 0. With witnesses it also lowers each one's trust to −1 or less and adds a police report, as for other offences. Fists still record no crime for objects. The want line asks for it here, so shops get this one stopgap, removed when the owner binds.

Walking into a display or sign is an accident. Staff within 6 m who see it look over, once in 20 s, and nothing is recorded. After a deliberate act the staff member who saw it faces the player and says one line, shown as a caption. Gossip carries only the station shove today, so nobody passes this on. "Staff" means a resident the shop owner names as working. No shop does so yet, so until then the nearest witness reacts, using `gesture` with `guarded`. Whether they throw the player out belongs to their own items.

## States and edge cases

- An object is `resting`, `nudged`, `kicked`, `settling` or `gone`. It is `kicked` from contact until it sleeps by the solver's rule, 0.50 s below 0.03 m/s and 0.05 rad/s.
- **Kicking a moving object.** A ball rolling in is met where it is at 0.25 s. Its own speed along the kick is replaced. Its sideways speed is halved (chosen, a boot does not trap a ball).
- **Someone else's ball.** A ball in play in a match belongs to that session. Without its permission the stroke becomes a miss, and the ball keeps its flight. The authored practice ball in `src/park-games.ts` keeps its own trajectory and is not a target until registered.
- **Object taken or removed during the stroke.** Handle and revision are checked at contact. A mismatch is a miss.
- **Refused impulse.** Inside `beforeStep`, `impulseAt` is queued and answers `ok` even if the body is gone or suspended. So call `read(handle)` first, and count the impulse as refused unless the mode is `awake` or `sleeping`. The stroke then still ends normally, the object stays, and the refusal is logged once per object. If promotion of a static prop fails, it stays static and gives a thud.
- **In water, on ladders, seated, in a car, carrying a person, mid-jump or, once crouching exists, crouched:** no kick.
- **On stairs or a slope** the zone follows the feet. A can kicked down stairs bounces by the solver.
- **Moving floor.** On a bus or lift, speeds are relative to the floor. The object keeps the floor's motion.
- **Stacks.** Kicking the bottom of a stack moves the struck piece. The rest fall by the solver.
- **Under age 16.** Resident children are never harmed by this item. A kicked ball rebounds, with a flinch and no points. Today it would cost 1 point, so milestone 3 must ship the exception in `impacts.ts`.
- **Pause and menus** freeze a stroke. It resumes where it was. Opening a menu before 0.20 s cancels.
- **Saving.** The feature declares `version` 1, `scope`, `accepts` and `save()` like other saved features, and reads `ctx.saved` at setup. A saved list it does not accept is dropped and the starter set used. Each moved object is saved under `kick-objects` with ID, profile, city, room, level, position, orientation, look and the game time, once it sleeps or on a flush. A save in mid-flight stores velocity too. Food items keep the record in `throws.ts`, and this item writes none for them. The list keeps 256 records. Beyond that, the oldest unowned thing that nobody can see goes first. Owned things are never dropped.
- **Tidying.** Unowned cans and cups that nobody can see go at 04:00. Street cones return to their post at 04:00 if nobody can see either place. A moved ball stays 7 days, then returns to its pitch. A shop's things are set right by staff after 10 minutes while open and unseen, or at opening. These times run through game-clock `participate`, so a jump in time settles them once. All are chosen, and give way to `street-cleaning-and-litter` and the shop owners.
- **Streaming.** `regions.ts` already suspends a body whose ground unloads and lets it go on when the ground returns, with its speed kept. The object saves when it is suspended. It is restored only when its floor is loaded, by the same `canRestore` gate as thrown food. Room and level are tracked only for bodies whose owner is `throws` (`regions.ts`, line 102). Widen that test to `kick-objects`, or indoor signs and cans lose their floor.
- **Stop and restart.** Stopping cancels the stroke, frees bodies and leaf buffers and unbinds C. Restarting restores from the save. A late model or sound with an old generation number is discarded.
- **Setup failure and missing models.** If any feature throws while the game starts, the host stops every feature and the map does not open. So setup must not throw for a missing model or sound, a bad saved record or a blocked place. It logs the fault, does not register that object and goes on.
- **Season and time.** Leaf piles exist from the first to the last day their owner sets, or 15 October to 30 November in the fallback. Rain raises wetness by 1 in 20 minutes, and dry weather lowers it by 1 in 24 hours. Frozen or snow-covered piles behave as wet. Night changes nothing but witnesses' sight.

## Interfaces

Code goes in `src/things/kick-objects/` with a `thing.ts` that requires `physics-and-ragdoll`, `player-controller`, `character-animation`, `interaction-arbitration`, `player-activity-state`, `perception`, `resident-model`, `damage-model`, `door-handling`, `game-clock` and `save-state`. The solver is always read from `ctx.physics.bodies`, because the body laboratory swaps it. Tools go in `tools/things/kick-objects/`, models in `public/assets/things/kick-objects/`.

```
kickObjects.profile(name, values): () => void          // throws on a duplicate
kickObjects.register({handle, profile, owner, place, promote?}): () => void
kickObjects.begin({source: 'modifier' | 'context', yaw, elevation}): 'started' | 'busy' | 'none'
kickObjects.target(yaw): {id, class, score} | undefined
kickObjects.pile({id, centre, radius, height, wetness, colours, take, lay}): () => void
kickObjects.movement(input): input                      // no run during a stroke, no jump after 0.20 s
kickObjects.kicker(handle): string | undefined          // for impacts.ts
kickObjects.onKick(fn: (e) => void): () => void
kickObjects.bindVandalism(fn): () => void               // retires the stopgap fine
```

`register` throws on an unknown profile, a stale handle or a handle already registered. A listener that throws is logged and skipped, and the others still run. Listeners run after the solver step and must only record.

`onKick` events carry stroke, time, object, owner, class, contact point, impulse and place. A hit sends `begin`, `contact`, `finish`, and later one `settled`. A miss sends `begin`, `miss`, `finish`. A cancel sends `begin`, `cancel` only. At contact the order is: evidence prepared, impulse queued, evidence committed, `contact` sent, sound started. The impulse queued in `beforeStep` acts in that same step. `settled` comes from the solver's sleep event, or with cause `removed`.

**Shipped code that changes**

- `src/main.ts`, the fists branch of the `equipment` source: ask `target` before offering the punch. If punching has replaced that branch, its provider asks instead. The label becomes `interaction.action.kick`, with its French text, shown only on the touch button. Its cooldown, `recordInput` and `inventoryPrimary` calls stay for punches. A kick never calls `city.punch`. That source offers nothing for 0.48 s after a punch, so a context kick waits as long. The `city.satchels.movement` line gains `kickObjects.movement`.
- `src/input.ts`: the C branch and `controls.kick`.
- `src/things/player-activity-state/live.ts`: register owner `kick-objects`.
- `src/things/physics-and-ragdoll/`: `Filter.exclude` in `space.ts`, `Definition.avoid` in `body.ts`, and the owner test in `regions.ts`.
- `src/things/damage-model/impacts.ts`: the kicker as actor and the exception under age 16.
- `src/things/player-controller/`: `cast.ts` and `safety.ts` exclude groups `thrown` and `toy`, and `support.ts`, `feet.ts` and `controller.ts` inherit it. Tests to keep green: `controller.test.mjs`, `routes.test.mjs`, `sole.test.mjs`, `ownership.test.mjs`.
- `src/things/door-handling/world.ts`: a new `kick(key, revision, serial, rate, cause)`. It checks revision and serial like `request`, sets motion `coast` with that speed and stores a slowing of 1.5 on that leaf. `next()` in `hinge.ts` applies it only while the leaf coasts from a kick, and `rest()`, `request` or a hand clears it. An ordinary push also ends in `coast`, in `world.ts` and `residents.ts`, and must keep its constant speed. `manual` is also called from `district.ts`, so the slowing must live on the leaf and not in one caller. Prove it with `hinge.test.mjs`, `operator.test.mjs`, `district.test.mjs` and `admission.test.mjs`.
- `src/things/physics-and-ragdoll/throws.ts`: a thrown item that is asleep registers with profile `thrown food item`. It stays in group `thrown` with material `paper`. `flights` and `capture` are private, so add one small public accessor for resting items and their handles, and give these bodies the same `avoid` rule. `finish()` already captures them again each frame, so their saved record follows by itself.
- `src/things/perception/actions.ts`: the `strikeObject` kind and branch. The service itself needs no change.
- `src/park-games.ts` and `tests/park.test.mjs` do not change.

**Hooks and fallbacks**

|Item|Needed from it|Until then|
|---|---|---|
|`kicks`|calls `begin` when no person is in reach, supplies stamina and the scale on u|C read here, no stamina, scale 1|
|`sports-equipment-physics`|`act` with boot speed, direction and lift|own ball body and impulse|
|`fallen-leaves`, `activity-leaf-piles`|`pile` with `take` and `lay` on their own store|own piles, listed under Coverage|
|`traffic-cones-and-drums`, `street-prop-instancing`|registration, and `promote` for static instances|own cones as bodies|
|`street-litter`, `food-and-drink-items`|cans and cups with the profiles above|own cans|
|`waste-bins`, `breakable-street-props`|registration with current mass, and spilling past 60°|not kickable, thud only|
|`retail-shelving-and-displays`|accepts one blow with cause `deliberate kick`|thud and evidence only|
|`crime-vandalism`|`bindVandalism`|the $6 incident, shops only|
|`damage-model`|impact points on people and glass|shipped, without the kicker or the age rule, which milestone 3 adds|

No wishlist entry lists `kick-objects` in its `deps`, but `sport-soccer`, `toys-and-kids-items` and `everyday-pranks` can use `onKick` and `register`. The toys spec's check 11 needs milestones 1 and 2.

## Coverage

The rules hold everywhere the player can stand, in both cities, indoors and out. Kitchener's downtown cannot be reached in the current game, so its places follow when its map does.

Until the owning items ship, this item places a starter set. It is labelled `inferred` in the data, since nobody surveyed it, and each part disappears when its owner registers.

- **Balls.** One ball on each of the 9 areas of type `pitch` whose sport contains `soccer` in `public/assets/campus.json` (8 `soccer` and 1 `canadian_football;soccer`, counted by script for this spec). It lies on open ground 3 m inside the edge nearest a path, from 1 April to 15 November. Pitches added later get theirs by the same rule.
- **Cans.** 60 a day in each city, on sidewalks within 150 m of a shop, by a seed from the date. At most 12 are bodies at once.
- **Cones.** Groups of three 700 mm cones at 24 of the 370 parking areas, at the edge, chosen by hash of the area.
- **Wet-floor signs.** One in half of the shops on any day by seed, off the walking line, owned by the shop. The other half have none.
- **Leaf piles.** One per 40 deciduous trees on grass, never on a path, at most 8 loaded.
- **Doors.** Every hinged leaf that door handling lists, with no list of its own here.

If a place is blocked, the thing is left out and logged. It is never moved onto a road.

## Art direction

- **Ball.** White with dark pentagons, as in `park-games.ts`, scuffed grey-green on the panels. Under 1,000 triangles.
- **Can.** Fictional brand with invented names only, four colours, in whole, dented and flattened forms. Brushed aluminium shows on the ends and dents. Under 500 triangles each.
- **Cones.** Orange with a black base and one white collar. Three states of wear: clean, scuffed, sun-bleached. Under 500 triangles.
- **Wet-floor sign.** Yellow folding board with a simple slipping figure and the words in English and French. Under 300 triangles.
- **Leaves.** Cards bent along the vein, two triangles each, in maple, oak, linden and locust outlines, coloured from the trees nearby. Dry ones are light and curl. Wet ones are dark, flat and shiny. The pile's surface has loose cards on it, so its edge is ragged and never a smooth dome.
- **The kick.** Hips turn, the left knee bends, the arms balance, and the foot meets the object on its instep. The left foot must not slide more than 0.02 m between 0.12 and 0.33 s when standing still. The foot is on the object's surface at 0.25 s, within 0.03 m.
- **Sound.** Can on concrete: a bright, hollow tink with quieter bounces. Ball: a short thump. Cone: rubber slap, then scrape. Leaves: a dry rush, or a dull flop when wet. Door: the boot, then whatever door handling plays. Loudness follows impulse, and bounces below 0.5 m/s are silent.
Models are Blender scripts in `tools/things/kick-objects/`, exported as GLB through the asset pipeline. A distant object may use a simpler mesh only where check 14 cannot tell them apart.

**Budget.** At most 32 awake bodies of this item and 320 flying leaves. When over, the oldest leaf lands at once and the slowest unseen body sleeps. Added cost is at most 1.0 ms an update at the 95th percentile (chosen, never measured). The physics spec sets a separate limit of 3 ms for 76 bodies. The builder measures an empty baseline first and records both. Leaves are one instanced draw, and each loaded pile is one more.

## Milestones

```json
[
  {"title":"One kick, one ball","goal":"Build the stroke with its timeline, target zone, context and C input, the activity owner and movement filter, camera direction and lift, the foot impulse, the soccer ball with drag and roll, the controller rule that lets feet pass light things, onKick events and the kickQA control. A ball on the east pitch can be kicked low, high and at a run."},
  {"title":"Cans, cones and the nudge","goal":"Add the light, medium, heavy and fixed classes, nudging by the player and nearby residents, the can and cone models with their looks, thrown cups as targets, and surface effects."},
  {"title":"Doors left ajar and what gets hit","goal":"Add the door kick with its coast and slam, exclude latched, held and powered leaves, and give people, glass, cars and walls their reactions to a kicked object with evidence for deliberate hits."},
  {"title":"Leaf piles that scatter","goal":"Add piles as height fields with kicks, ploughing, dry and wet behaviour, conserved volume, flying leaves in one instanced draw, seasonal fallback piles and the hook for fallen-leaves."},
  {"title":"Shops, witnesses and vandalism","goal":"Add shop-owned wet-floor signs, the deliberate and accidental rules, chained acts, strikeObject evidence, staff reactions, the stopgap fine and the hook that hands acts to crime-vandalism."},
  {"title":"Everywhere, and it stays","goal":"Place the starter set across all mapped pitches, sidewalks, parking areas and shops in both cities, save and restore moved things, tidy them on schedule, hand over cleanly to owning items and meet the performance and distant-detail limits."}
]
```

## Acceptance checks

None of these was run, only traced in code. Numbers were worked out from the rules above. Position F was run for the physics spec. All other positions must first be confirmed.

**Test control.** Milestone 1 delivers local-only `walk.kickQA`: `reset(place, seed)`, `place(profile, forward, side)`, `press(source, elevation)`, `walk(seconds, run)`, `advance(seconds)`, `read(id)`, `events()` and `clear()`. None of it exists yet. Distances are from the player's feet along the camera. Every check but 16 runs on localhost with `?qa`, from a capture-harness case with `when` 2026-06-16T12:00:00-04:00 (a Tuesday), `sky` Clear, `seed` 138 and viewport 960 × 600. The harness sets the date. `bodyLab.reset` sets only noon and Clear, and replacing `Date.now` alone does not move the game clock.

`reset` has two forms:

- **Field.** `reset('F')` calls the existing `walk.controllerTest.reset('F')`. With the body laboratory alone, the main update returns before any walking. The controller test keeps real walking on the laboratory's solver. It hides the crowd and traffic, starts `player.elapsed` at 0, and offers no punch. So `press` calls `begin` directly and returns its answer, and 'none' for a context press means that the punch keeps it.
- **Live.** `reset({east, south, yaw, pitch})` uses `walk.go`, waits for `walk.things.ready`, freezes and then steps. Every check on damage, evidence, incidents, saving or placement uses it.

`advance` steps `walk.update` at 60 Hz in the field and in the live world. At a door it calls `doorQA.advanceTo`, whose isolated branch runs the solver and not the features. The stroke still works there because it is timed in `beforeStep`.

Milestone 2 adds `ground(kind)`, a 40 × 40 × 0.10 m static plate of that surface under the player, and `resident(forward, side, speed)`, which moves the laboratory's one resident. The nudge must read people from `throws.targets.residents` there. Milestone 1 already delivers the standing form for check 3. Milestone 3 adds `door(open, side, angle)`, which writes the leaf's opening at rest, since `doorQA.reset` can only start a leaf shut or fully open. It also adds `person(age, forward, side)`, which holds one real resident with a numeric city ID and that age at that point in the live world, facing the player. Milestone 4 adds `pile(wetness)`. Milestone 5 adds `shop(id)` and `witness(on)`. `shop()` without an ID takes the first shop by ID that has a sign, a standing point 0.6 m from it, a clear 4 m line and a light reading above 0, and prints all of these. Milestone 6 adds `clock(date, minute)` through the game clock, `reload()`, which calls `walk.things.flush` and loads the page again, and `detail(full)`, which forces the full or the simpler meshes.

**Views.** F is 588.2 E, 172.3 S, yaw 0, pitch 0.18 rad on the east soccer pitch. Normal is the player camera at 55°. Wide is this item's own fixed camera, 72° at offset (10, 9, 9) looking at (0, 0.7, −3). The laboratory's `record('wide')` drifts, so do not use it.

1. **Milestone 1, normal view.** `reset('F')`, place a ball 0.50 m ahead and press with elevation −10.3°. Contact is at 0.25 s ± 1 step. The ball leaves at 17.98 ± 0.2 m/s and 12° ± 0.5°, within 0.5° of the camera direction. The first bounce is 11.5 ± 0.6 m on. Events are `begin`, `contact`, `finish`, `settled`, once each. In frames at 0.20, 0.25 and 0.30 s the ball does not move before the foot reaches it.
2. **Milestone 1, wide view.** Repeat with elevations −45°, −10.3° and +20°. The lifts are 4°, 12° and 36.2° (12 + 0.8 × 30.3 = 36.24). The three paths are visibly different in one combined picture. Then `walk(1, true)`, read the speed, place the ball 0.90 m ahead and press while still running. At walking pace the player covers 0.48 m by contact, which leaves the ball about 0.42 m ahead. At 5.8 m/s the ball leaves at 21.8 ± 0.3 m/s (u = 13.6 + 2.9 = 16.5). If the speed read is lower, use the formula with that speed.
3. **Milestone 1, edges.** A ball at 0.96 m is not a target and at 0.94 m is, measured to its nearest surface. Jump at 0.19 s gives `begin`, `cancel` and an unmoved ball. Jump at 0.21 s still kicks. Presses at 0.30 and 0.40 s give one more kick, starting at 0.50 s. With a ball at 0.50 m and a resident 1.5 m ahead, `press('context')` returns 'none', and with the resident 2.1 m ahead it returns 'started'. In the live world a real primary click beside a ball with nobody near kicks and records no punch, and one C keydown with both hands full kicks once. Holding C gives no second kick. In a unit test with a mock SportsEquipment, `act` is called once and `impulseAt` never.
4. **Milestone 2, normal view.** At F on `ground('road')` walk through a can at 1.93 m/s. The player's speed stays within 1% of a run without the can, and the can reaches 1.5 ± 0.1 m/s, never more, and is left behind. Do it with a ball and expect 2.12 ± 0.1 m/s after the first touch, already rolling. Stand still on both and expect no motion. Then kick the can and expect 16.25 ± 0.3 m/s and a first touch at 4.1 ± 0.5 m. Nudge a ball at 2.12 m/s, stop, and let it roll: 1.7 ± 0.3 m on the field's own turf and 6.8 ± 0.8 m on the plate, then asleep.
5. **Milestone 2, wide view.** Put a can, a ball, a 450 mm cone, a 700 mm cone, a 12 kg box and a 40 kg box in a row 2 m apart and kick each from standing. With contact through the centre of mass forced by the test, the speeds are 16.25, 17.98, 9.46, 6.80, 2.86 and 1.01 m/s, within 3%. With the real contact point, the 700 mm cone falls over or slides and rests 0.5 to 5 m away. The 40 kg box moves less than 0.3 m.
6. **Milestone 2, edges.** Class limits in a unit test: 2.0 kg at 0.40 m is light, 2.001 kg is medium, 12.0 kg is medium and 12.001 kg is heavy, 60.001 kg is fixed. A can pinned against a wall never enters it and never stops the player. A resident walking over a can at 1.4 m/s with `resident` nudges it to 1.4 ± 0.1 m/s and sends no `onKick` event. In unit tests, a query with `exclude` misses a `thrown` body and meets a `solid` one, `avoid` stops a pair from either side, and a second call of `register` for one handle throws. The four player-controller test files pass.
7. **Milestone 3, normal view.** At the EIT Domtar doors, call `doorQA.reset`, then `power(false)`, then put one leaf at 0.30 with `kickQA.door` and kick it square at 0.8 of its width on the opening side. It starts at 2.37 ± 0.05 per second and reaches the stop 0.33 ± 0.03 s after contact, with one open-stop sound. Kicked shut from 0.30 it arrives with an edge speed of 2.80 ± 0.1 m/s and plays the slam. At 60° it starts at 1.19 ± 0.05 per second and comes to rest at 0.77 ± 0.04 open before any closer moves it. An ordinary push on the same leaf gives the same `doorQA.trace()` as one saved before the change.
8. **Milestone 3, wide view.** From a fixed camera behind the door, show the swing with a 1.74 m tall fixed body placed in its path by `doorQA.obstruction`. The leaf stops on the body with no overlap over 0.001 m, one `blocked` event and the kicker named as cause. The view shows the foot on the kicked side only.
9. **Milestone 3, edges.** Leaves at 0, 0.02, 0.98 and 1, a locked leaf and a leaf held by a hand do not swing. At 0.021 and 0.979 they do. Live at F, kick a ball at `person(30, 5, 0)`, whom it meets about 0.6 m above the feet: at most 1 damage point with the player as actor, one flinch, one `projectile` evidence, no new incident and no fight. `person(12, 5, 0)` gets 0 points. If nobody aged 12 is in the population, run that part as a unit test on `impacts.ts`. In a unit test of `impactDose`, one ball at 17.98 m/s gives 1 point and leaves ordinary glass at 95 of 100.
10. **Milestone 4, normal and wide view.** At F with `pile(0)` 0.6 m ahead, kick once. 160 leaves fly, all in front of the player, and 95% are down within 1.5 s. The pile's 0.198 m³ falls by 18% to 0.162 m³, and pile plus laid leaves stays within 1% of 0.198. After five kicks the pile holds 0.073 m³ (0.198 × 0.371). With `pile(1)` one kick flies 40 leaves and leaves 0.182 m³. Pictures at 0, 0.15, 0.4 and 1.5 s show the burst and the settled leaves.
11. **Milestone 4, edges.** Walk through at 0.4 m/s and nothing lifts. At 1.93 m/s a track 0.35 ± 0.05 m wide remains and the player is not slowed. A ball hidden in the pile leaves at 0.6 × 17.98 = 10.8 ± 0.3 m/s. No leaf passes a wall set 0.5 m behind the pile. With the harness `when` at noon on 14 October and on 1 December 2026 there are no fallback piles, and on 15 October there are some.
12. **Milestone 5, normal and wide view.** Live, call `shop()` and `witness(true)`, which holds one real resident with a numeric city ID 4 m ahead of the player, beyond the sign and facing the player, and keeps everyone else 40 m away. Kick the sign. Its first speed is within 15% of the value the formula gives with the turning term for the recorded contact point (11.4 m/s through the centre). One act is reported, one $6 incident is recorded with that one witness, and the witness faces the player. With `witness(false)` the incident is still recorded, with a fine of 0. With the room's light forced to 0 and the witness present, the result is the same as with none. The wide view shows the sign lying where it stopped.
13. **Milestone 5, edges.** Run into the sign ten times: no act. Kick it so that it moves less than 0.30 m and stays under 45°, by a wall right behind it: no act. Kick it into a second sign: one act listing both. Kick a paper cup the player threw there, once it is asleep: no act. After `bindVandalism` the same kick calls the new owner once and `state.incident` never.
14. **Milestone 6, coverage and distance.** A script lists 9 balls, one per matching pitch, 24 cone groups and 60 cans for 16 June 2026, with none on a road, in water or inside a wall, and prints every place left out. Visit three of each from the player camera and once from the wide view. For each model use `detail` to take the simpler and the full mesh from the same frozen pose at every switch distance. No pixel may differ by more than 2 of 255 in any channel. Check one Kitchener place of each kind if it can be reached, and otherwise report that it could not.
15. **Milestone 6, persistence.** Live, with `clock` setting each time, kick a ball, a cone and a sign, wait for rest, then `reload()`. Positions agree within 0.005 m and no body wakes. Reload in the middle of a flight and it goes on. At 03:59 a can out of sight is there, and at 04:00 it is gone. A can in view stays. Call `walk.things.stop` and `restart` during a stroke: no doubled object, no leftover body, no activity left running, and C kicks once. With one model file missing, the map still opens and the log names it.
16. **Milestone 6, performance.** Outside the harness, because it replaces `performance.now`, use `reset('F')` and time as check 14 of the physics spec does: one warm batch, then 20 batches of 30 updates at 60 Hz with no rendering in the timed part, each divided by 30. Run first with no object and no leaf, then with 32 awake bodies and 320 flying leaves, all put back to their start speeds at each whole second. The 19th of the 20 sorted values may rise by 1.0 ms at most. Record both numbers. Then draw one wide frame of each. `renderer.info.render.calls` may rise by at most one for the leaves, one for each loaded pile and one for each model in use, doubled if the shadow pass counts them too.

## Out of scope

- Kicks at people, their stamina, reactions and the modifier key: `kicks`. Kicking animals off: `fend-off-animals`.
- Match rules, dribbling skill, passing, goalkeepers and ball spin lift: `sport-soccer` and `sports-equipment-physics`.
- Breaking locked or latched doors and windows: `break-glass-and-barge-doors`. Car mirrors, the wrecking of street furniture and its police response: `crime-vandalism`.
- Leaves falling, drifting and being collected: `fallen-leaves`. Raking, bagging and jumping in: `activity-leaf-piles`. Paper and leaves in the wind: `wind-blown-debris`.
- Cones in real work zones, drums and channelizers: `traffic-cones-and-drums`. Picking things up: `carry-and-throw-street-props`.
- What bins and boxes spill: `waste-bins` and `breakable-street-props`. Shop shelves and stock falling: `retail-shelving-and-displays`.
- Residents who choose to kick a ball or a can.
