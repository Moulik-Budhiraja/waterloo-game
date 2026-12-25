# Surface swimming in pools, ponds and creeks

## Summary

Walking into water deeper than about chest height starts swimming, with no prompt and no pause. The player treads water when still, swims breaststroke with the movement keys, swims front crawl with Shift, and leaps forward in a short jump-dive with Space. It works the same way in every body of water that is deep enough, including Silver Lake, Columbia Lake, the PAC pool, the deep part of the WMRC Swimplex, Laurel Creek Reservoir when it is full and storm ponds that are deep or flooded. Clothing and carried items get wet, and heavy loads make the swimmer slower while they are in the water. Nothing about swimming can strand or drown the player: at worst they swim slowly, and there is always a way out of a pool.

## References

No footage was timed. Speeds come from the pages below and from the present code. Timings that would normally come from counted frames are marked "chosen" and listed after the acceptance checks.

**The game to match**

- [Pocket Tactics, Fortnite movement speeds, 8 March 2026](https://www.pockettactics.com/fortnite/map-speed). It gives running as about 5.48 m/s, swimming as about 5.49 m/s and the swim jump as 8.75 m/s. Take the order: a fast swim is close to a run, and the swim jump is clearly faster than both.
- [Game Rant, Fortnite: How to Swim, 15 October 2019](https://gamerant.com/fortnite-how-swim/). Entering any water starts swimming with no equipment. Holding sprint keeps the player in the full swimming animation, and jump gives a boost. Take the controls and the absence of any prompt.
- [ComicBook, how to swim in Chapter 2, 15 October 2019](https://comicbook.com/gaming/2019/10/15/fortnite-chapter-2-how-to-drive-boats-swim/), read through its search summary. The player leaves the water like a dolphin and gets the speed as they go back in. Take the shape of the move: out, over, in, then a surge.

**How people swim**

- [Biomechanics of Competitive Swimming Strokes](https://www.researchgate.net/publication/221916101_Biomechanics_of_Competitive_Swimming_Strokes), read through its search summary. Trained swimmers do about 50 to 60 crawl strokes and 35 to 45 breaststroke strokes each minute, and breaststroke speed varies by about 45 to 50 percent within one stroke. Take the contrast: breaststroke surges and glides, crawl is steady.
- [A New Index of Coordination for the Crawl](https://www.researchgate.net/publication/12632597_A_New_Index_of_Coordination_for_the_Crawl_Description_and_Usefulness), Chollet and others, 2000, read through its search summary. A crawl arm goes through catch and glide, pull, push and recovery, and the two arms alternate. Take the four phases.
- [Decrement in Swimming Performance with Added Burden of Outer Clothing](https://opensportssciencesjournal.com/VOLUME/11/PAGE/60/FULLTEXT/), Laakso and others, 31 July 2018. For 490 children, average skill scores fell from 10.65 to 8.55 out of 12 when clothed. Take the direction: clothes make swimming harder, though still possible.

**The real places**

- [Club Warriors facilities, updated 2 November 2026](https://www.cwswimming.ca/page/about/facilities). The PAC pool has six lanes and is 25 yards long. The page gives no depth.
- [KW Swim, UW PAC](https://kwswim.ca/pools/uw-pac/), read only through its search summary. It gives a depth of 1.6 m throughout. The pool is marked `inferred` until someone confirms this.
- [Places2Swim, Swimplex](https://www.places2swim.com/locations/swimplex-in-waterloo-ontario-canada/813a979d-a636-4ff3-b769-170574e58115). The WMRC pool is 30 m by 22 m with eight lanes, a bulkhead usually at 20 m and a 10 m by 22 m shallow section.
- [City of Waterloo activity listing, Deep Waterfit](https://ca.apm.activecommunities.com/activewaterloo/Activity_Search/deep-waterfit/11727), read through its search summary. There is a 20 m deep section, and a movable floor is fixed at 3 feet, which is 0.91 m. The summary does not say which part has the movable floor. This spec puts it in the 10 m section.
- [GRCA, Laurel Creek](https://www.grandriver.ca/outdoor-recreation/conservation-areas/laurel-creek/), undated. A sandy, unpatrolled beach on the reservoir, with tree stumps under water in places and boating from 1 May to 15 October.

**In this project**

- [player-controller](player-controller.md) is built, in `src/things/player-controller/`. [water-bodies-system](water-bodies-system.md) and [clothing-layer-system](clothing-layer-system.md) are finished specs with no code yet. [sprint-and-stamina](../wishlist/player-mechanics.json) has only a wishlist entry. In this spec "today" means code that exists. Everything read from the water service is a promise of its spec.
- The present swimmer is in [physics.ts](../../src/physics.ts), [life.ts](../../src/life.ts), [camera.ts](../../src/camera.ts) and [park-water.ts](../../src/park-water.ts). It works only in Silver Lake and uses the crawl at both speeds. Every indoor pool is a solid block or a ring of barriers.

## Player experience

**A good version.** You walk down the bank at Columbia Lake. The water climbs from your shins to your chest, and one step later your feet leave the bed and you are swimming, still moving the way you were going. Holding W gives a calm breaststroke: a kick, a glide, a breath. You press Shift and roll straight into a crawl, faster, with white water at the hands and feet. You press Space, arc out of the lake, go in hands first and surge ahead. You let go of everything and coast about a metre and a half, then hang upright, sculling. You look around freely the whole time.

At the PAC you walk off the deck, drop in, swim a length between the ropes, turn, and swim back. You swim against the side and keep holding, and you climb out dripping. With a pack full of books you feel the difference at once, and it is gone when you swim without the pack.

**A bad version** snaps the body flat, plays a crawl at every speed, stops dead when a key is released, swims through dry ground, or leaves the player stuck in a pool with no way out. It shows a tiredness message, drops the player's belongings to the bottom without warning, or refuses the water because something is in their hands.

**What the player sees and hears.** The stroke shows the speed. The waterline on the body shows depth. Wet clothes darken. There is no swim meter, no prompt to start or stop and no warning text. The stamina meter appears only if `sprint-and-stamina` shows it.

## Behaviour and numbers

Swimming runs in `Walker.tick`, as today, and not in the controller's 1/120 s walking step. `main.ts` divides each frame into `ceil(72 × frame time)` equal steps. That gives 1/120 s steps at 60 and 120 frames per second and 1/90 s at 30. This item keeps that division. Speeds are horizontal and relative to the water. The water's own flow is then added to the movement, but not to the stroke clock.

### Where swimming works

The depth rule comes from the spec of `water-bodies-system`. Swimming starts at a depth of 1.35 m and ends at 1.25 m, so nobody flickers between the two. For the 1.74 m player, 1.35 / 1.74 is 78 percent of body height, which is chest to armpit. Today `Physics.swimmable` is true only in Silver Lake, and `wet` stops a walker at the shore of all other mapped water.

| Place | Depth, m | What happens |
|---|---:|---|
| Columbia Lake | up to 4.0 | wade, then swim about 34 m from the east shore |
| Silver Lake | 1.8 | swim directly from the stone edge, as today |
| Laurel Lake | up to 1.5 | swim only near the middle |
| Laurel Creek Reservoir | up to 3.0 | swim from the beach when its terrain is ready and it is full |
| Storm ponds | municipal depth, otherwise 1.0 | swim where it is 1.35 or more; a 1.0 m pond raised 0.40 m by its level owner is 1.40 and can be swum |
| Laurel Creek | 0.06 to 0.56 at the campus gauge | wade only |
| Clair Lake, Strauss pond | 1.2 and 1.0 | wade only |
| PAC main pool | 1.6 everywhere | swim everywhere |
| WMRC deep section | 3.8 everywhere | swim everywhere |
| WMRC shallow section | 0.91 | wade only |

The WMRC deep value is chosen, because the room has a 5 m platform and needs clearly deep water below it. It is marked `inferred`.

Silver Lake keeps its present entry. Its edge is a stone course 0.98 m above the water, from the feet of a body at the edge, −5.286 m (`beach` + 0.095), to the surface at −6.267 m (`silverLevel`). The code there blends the body up the stone over the first 1.32 m of clearance. That ramp becomes a property of the Silver Lake record, with the same equations and values, in place of constants in the swimmer. No other body uses it.

### Speeds

| Mode | Input | Requested speed, m/s | Actual average, m/s | Actual range, m/s |
|---|---|---:|---:|---:|
| Tread | none | 0 | 0 | 0 |
| Breaststroke | move | 2.75 × surge | 2.75 | 2.38 to 3.11 |
| Front crawl | move and Shift | 4.65 × surge | 4.65 | 4.49 to 4.81 |
| Jump-dive | Space while moving | 5.3 + 2.3 × sin(π × d) | about 6.5 over its 1.0 s from crawl | peak 7.33 |

- The "actual" columns come from stepping the equations below at 1/120 s, from 5 to 10 s after a start from rest. At 1/72 s they agree within 0.01 m/s. They were calculated and not measured in the game.
- The 2.75, 4.65, 5.3 and 2.3 values are the present Silver Lake values. They are kept because the owner's tests already depend on them. The crawl is 0.80 of the 5.8 m/s run, where Fortnite's is about 1.0. This is chosen so that a lake is not a faster road than the path around it. Repeated dives average 6.91 m/s, which is above the run, as in Fortnite.
- `d` falls from 1 to 0 in 1.0 s. At both ends the sine is 0 and the speed is 5.3. At d = 0.5 it is 7.6.
- On touch, Shift is the stick beyond 0.91 of its travel, as on land. Today the size of the input already scales swimming speed. A stick between 0.1 and 0.91 scales breaststroke speed in proportion, with a minimum request of 0.6 m/s, chosen so that a light touch still visibly moves.

**Response.** Velocity approaches the request at 5.8 per second with input and 2.9 per second without. Both are present values. From rest, breaststroke covers 2.35 m in the first second and crawl covers 3.86 m. After release, the coast is speed / 2.9: 1.6 m from crawl and about 1.0 m from breaststroke. Speed is below 0.2 m/s after 1.0 s from breaststroke.

**Turning.** The body turns toward its travel direction at 6 per second, so 90 percent of a turn takes ln(10) / 6 = 0.38 s. The present value is 16, and it applies to walking too, so only the swimming branch changes. The lower value is chosen because a body lying flat should not spin like a standing one. Travel itself still follows the keys at once, relative to the camera.

**Stroke clock.** The phase φ advances by 2.5 + 1.06 × min(speed, 5) radians per second, as today. A full cycle is 2π.

| Speed, m/s | Rate, rad/s | One cycle, s |
|---:|---:|---:|
| 0 | 2.50 | 2.51 |
| 2.75 | 5.42 | 1.16 |
| 4.65 | 7.43 | 0.85 |
| 5 and above | 7.80 | 0.81 |

**Surge.** Breaststroke speed is multiplied by 1 − 0.18 × cos(φ − 2π × 0.62), so it is slowest as the arms recover and the breath is taken, and fastest during and after the kick. Real breaststroke varies about twice as much. The smaller value is chosen because a camera that lurches is unpleasant. Crawl keeps the present 1 − 0.095 × cos(2φ), two small pulses per cycle. The response rate softens both, which gives the ranges in the table. The average of each multiplier over a cycle is 1.

### Load and clothing

Speed in every mode, including the dive, is multiplied by load × clothing. Neither changes the dive's height.

**Load** is 1 − 0.4 × smooth(2, 20, M), where M is the carried mass in kilograms. Use `load('player')?.gross / 1000` from `inventory-and-ownership`, or 0 when it is undefined. Do not add up `held('player')`. It lists the contents of a bag as well as the bag, and it includes the player's car.

| M, kg | Example | Factor |
|---:|---|---:|
| 0 to 2 | phone, wallet, satchel | 1.00 |
| 5 | satchel nearly full | 0.970 |
| 9.2 | pack with a heavy load | 0.859 |
| 10.6 | full pack, 0.6 + 10.0 | 0.813 |
| 16 | pack and satchel, both full | 0.650 |
| 20 | the carrying limit, which the inventory enforces | 0.600 |

**Clothing** is 1.00 for swimwear, 0.94 for everyday clothes and 0.85 for a winter coat or snow trousers. The highest category worn counts. The factor moves from 1 to its value over 3.0 s after swimming starts, as the cloth soaks. If the clothing system cannot name a category, use everyday.

The values are chosen: the study shows a real loss but not in metres per second. The smallest product is 0.60 × 0.85 = 0.51, which gives 1.40 m/s breaststroke and 2.37 m/s crawl. The player always makes progress. The factor is current on every step and is recalculated only when the inventory's `serial` changes. `player-activity-state` refuses `drop` while swimming today, and that stays. A load therefore changes in the water only when another owner moves an item. The requested speed then changes at once. On land these factors are not used.

### Stamina

Breaststroke and treading cost nothing. Crawl drains at the land sprint rate. Each dive costs the same as 0.5 s of sprinting, taken at the moment it starts. At zero, crawl becomes breaststroke and dives are refused until the stamina owner allows sprinting again. This lasts only seconds, following the direction page. Drain choices are chosen to keep one rule on land and water. Until `sprint-and-stamina` exists, crawl and dives are unlimited, as today.

### Jump-dive timeline

1. **Press.** Space goes down. The dive is accepted when all of these hold: movement input is above 0.1, the mode is breaststroke or crawl, the previous dive has d below 0.13, `Physics.roof` is more than 1.65 m above the surface, and the water is at least 1.35 m deep at 2, 4 and 6 m ahead along the travel direction. No solid may lie within 2 m ahead between the bed and 1.65 m above the surface. The present code tests only the input, `swimDepth`, d and the roof, so the depth and solid tests are new. Silver Lake's record is exempt from both, because they would refuse dives toward its stone edge that are accepted today. `Physics.roof` knows only ceilings, so each registered pool also lists its overhead boxes (see Pools). None may hang lower than 1.65 m above the surface within 4 m ahead, because the body is above its floating height for about 3.2 m of a crawl dive.
2. **Start, 0 s.** `d` becomes 1 and `diveStarted` fires once.
3. **Out, 0 to 0.53 s.** The body rises on a half sine to 0.86 m above its floating height. The peak is at 0.265 s.
4. **Under, 0.53 to 1.00 s.** Hands enter first. The body dips on a half sine to 0.46 m below its floating height. The lowest point is at 0.765 s. The root is then 1.75 m below the surface, but the body lies flat: today's pose puts the hips 1.165 m above the root, about 0.59 m below the surface. Measured on the student model with today's pose, the deepest hand is 1.20 m below the surface and the deepest foot 0.61 m, so both stay above a 1.35 m bed. Treading feet reach 1.35 m, so the rule that rests them on the bed matters from 1.35 m down to 1.25 m. `splash` fires at 0.53 s.
5. **Hold.** Holding Space does nothing more. A new dive needs a new press.
6. **Release.** Releasing Space or the movement keys does not cut the arc. Without movement keys the speed request falls to 0 and the coasting rate applies, as today.
7. **Buffered input.** A press that fails only because the last dive is not finished is kept for 0.20 s. Dives can restart from 0.87 s, so a press from 0.67 s onward counts. This buffer is new. Today such a press is lost. The 0.20 s is chosen to forgive an early tap without storing old ones.
8. **Contact.** Hitting a wall or another solid ends forward motion through ordinary collision. The vertical arc finishes.
9. **Miss.** A refused press does nothing. It gives no sound and no message.
10. **Recovery.** At 1.00 s `diveEnded` fires, and the stroke continues from the current phase.

Space while treading does nothing, as today. A dive that would enter another swimmer is still accepted. The two bodies then push apart as people do, and neither is hurt.

### Starting, changing and stopping

**Start.** Order on one step: `waterEntered` if it has not fired, `swimStarted`, `swimModeChanged`, then item handling. Horizontal velocity carries over. The pose blends from walking over 0.2 s, which is the water spec's value. At 1.35 m the floating height is 0.06 m above the bed, so the feet rise to it at 1.5 m/s at most (chosen), or 0.025 m in a 1/60 s frame. The feet are never placed below the bed. If Shift is already held, the first mode is crawl.

**Falling or jumping in.** The player becomes a swimmer on the first step with the feet at or below the floating height. The feet float 1.29 m below the surface with a 0.032 m bob. Vertical speed goes to 0, horizontal speed carries over and `splash` carries the entry speed. Today `player-controller/step.ts` does the same in Silver Lake when the feet are within 0.065 m of the floating height, without a `splash` event. A fall into water at least 1.0 m deep never hurts.

**Changing stroke.** The pose blends between breaststroke, crawl and treading over 0.25 s, chosen as about a quarter of a stroke. All three use the same phase, so quick Shift taps never restart a stroke. Speed changes through the ordinary response.

**Wall.** The body centre stops 0.30 m from the wall face, the radius `Physics.move` uses. A pool side is a barrier line of radius 0.01 m set 0.01 m behind the face. `wallTouched` fires once per contact when the swimmer arrives faster than 0.5 m/s, and again only after they have moved 1.0 m away. It names what was touched. The PAC starting blocks reach 0.1075 m over the water and stop a swimmer in mid-lane 0.4175 m from the wall, so a touch on a block counts as the wall at that end. There is no automatic flip turn. Outdoors the present code stops a swimmer dead at an edge they cannot leave by. In new bodies the swimmer slides along it instead, as `sweep.ts` already lets a walker do at a shore.

**Climbing out of a pool.** The pools have vertical sides and no place shallow enough to stand, so this item includes a simple exit until `water-entry-and-exit` replaces it.

1. The player pushes toward an edge within 45 degrees of straight on for 0.40 s, or presses Space within 0.9 m of an edge they face. The edge wins over the dive. The same rule applies to a person standing in the WMRC shallow section, whose floor is 0.829 m below the deck.
2. The edge must be 0.45 m or less above the surface, with standing room on top. The search in `Walker.grab` is used. Today it runs only for a person in the air, so the swim step and the wading rule must call it. At the PAC, feet float at 0.258 m and the deck is at 1.485 m, a rise of 1.227 m. In the WMRC deep section the rise is 1.209 m. Both are inside its 0.13 to 1.84 m range. `Physics.height` must return the bed under the swimmer, because `grab` also needs the landing to be 0.46 m above the ground at the start.
3. The present 0.52 s mantle plays. The climb sets `swimming` to false as it starts, because `Life.pose` draws a swimmer in preference to a mantle. `swimEnded` fires when the player stands on the deck.
4. Releasing the keys before the 0.40 s is over cancels it. Once the mantle has started it finishes. Today a mantle never tests its landing again. This item adds one test as the body starts to move across. If the landing has become blocked, the player returns to the start point, and `swimming` is restored if it was set.
5. A starting block or a ladder rail stops the climb only where it stands. The gap between two PAC starting blocks is 2.09 − 0.697 = 1.39 m, enough for a body 0.60 m wide. In mid-lane the search finds no clear path round a block, so nobody climbs there.

The 0.40 s delay and 45 degree limit are chosen so that a swimmer who touches the wall and turns is not pulled out.

**Lane ropes.** Ropes are not solid. They are drawn in the room mesh today, and `physics-and-ragdoll/world.ts` makes every triangle of a room mesh solid to walkers and thrown objects. Draw them in a separate group outside `r.m`. The first and last of the seven PAC ropes lie on the pool sides and are ignored, which leaves five. The WMRC deep section has four and the shallow section none. When the body crosses a rope line in a registered pool, the root dips by 0.25 m over the 0.6 m before it and rises over the 0.6 m after it, so the head passes below. This is chosen so that ropes never trap a player. It does not apply during a dive, where the start is refused if a rope lies within 1.5 m ahead.

### Items and wetness

- **Worn bags** stay on and add to the load. **Small held items** and the phone go to their pocket or bag. If the present holder has no place for one, it stays in the hand, and the pose holds it.
- **Two-handed objects** cannot be swum with. The inventory calls an object two-handed when it is over 5 kg, over 600 mm, or marked `hands: 2`, which includes the 1.5 kg stack of library books. On `swimStarted` this module places the object at the last valid dry place where the player stood, through the inventory's `preview` and `commit`. If no such place is known within 40 m, the object floats or sinks as a physics body beside the player. The player's movement never waits for this.
- **Wetness.** On `swimStarted` everything below the waterline is wet at once: body parts less than 1.29 m above the feet. The first crawl stroke or dive wets the hair and shoulders. The `soaked` event lists body parts and item IDs with a wetness of 1.
- **Nothing breaks.** A phone, book or wallet gets wet and keeps working. This is chosen because losing a phone for walking into a lake would be a lasting penalty.
- **Fallback look.** Until `clothing-wear-dirt-and-wetness` exists, wet parts have base colour × 0.65 and roughness 0.35. They return to normal over 90 s after leaving the water. Both are chosen. Each `Person` has one vertex-coloured material for the whole body, so the wet edge needs a height test in that material or a wetness value on each vertex. A wet item is listed in this module's own saved marks for 600 s and looks normal. The inventory has no wetness field.

### Poses

Angles are in radians in the order and signs that `Life.pose` uses now. `side` is −1 for left and 1 for right. All breaststroke values are chosen for this rig and need a look in the game. Values are joined with a smooth step.

| Phase q = φ / 2π | Part of the stroke | Arm x | Arm z × side | Fore x | Thigh x | Thigh z × side | Shin x |
|---:|---|---:|---:|---:|---:|---:|---:|
| 0.00 to 0.30 | glide | 3.02 | 0.08 | 0.05 | 0.02 | 0.05 | −0.08 |
| 0.42 | hands sweep out | 2.75 | 0.85 | 0.20 | 0.04 | 0.05 | −0.12 |
| 0.55 | hands in, breath | 2.00 | 0.35 | 1.45 | 0.15 | 0.08 | −0.35 |
| 0.70 | arms forward, heels up | 2.60 | 0.12 | 0.80 | 0.75 | 0.18 | −1.95 |
| 0.82 | kick out and round | 2.95 | 0.08 | 0.20 | 0.45 | 0.50 | −1.00 |
| 0.95 | legs close | 3.02 | 0.08 | 0.05 | 0.04 | 0.06 | −0.08 |

- The hips pitch between −1.28 in the glide and −1.02 at q = 0.58. The head lifts so that the mouth clears the surface from q = 0.50 to 0.66.
- Front crawl keeps today's arm, roll, breath and six-beat kick. Its arms use `armPhase`, which stops during a dive so that no wrist jumps.
- Treading keeps today's upright pose. Hands scull and legs circle once per 2.51 s cycle.
- The dive keeps today's arc and pitch.
- No wrist may move faster than 16 m/s relative to the body, the limit in the present stroke test.

### Camera

The present swim camera is kept, with the surface of the player's own water body in place of `silverLevel`. The arm is at most 3.7 m. The lens stays at least 0.86 m above the surface, and the aim point is 0.35 m above it. The camera follows the surface and not the body's bob or dive arc, so it stays level. Near Silver Lake's stone edge the present lift is kept. The present code also shortens the arm, to 0.81 m at the least, wherever the line behind the swimmer leaves swimmable water. That is right for a raised bank and wrong for a flat pool deck. Limit it to bodies whose bank is more than 0.86 m above the surface. Indoors the arm is at most 3.35 m, the lens is 68 degrees, and the ceiling and walls shorten the arm as they do on foot.

## States and edge cases

| State | Leaves to | When |
|---|---|---|
| Wading | swimming | depth reaches 1.35 m and the swim position is clear |
| Treading | breaststroke, crawl | movement input above 0.1 |
| Breaststroke | crawl | Shift, with stamina allowed |
| Breaststroke, crawl | dive | an accepted Space |
| Any stroke | treading | movement input at or below 0.1 |
| Any | wading | depth at or below 1.25 m, after a dive has finished |
| Any but dive | climbing out | the edge rule |
| Any | another owner | a knockout, a vehicle, travel or a scripted transfer |

- **A dive reaches shallow water.** The depth was tested up to 6 m ahead, but the player can turn. If depth falls below 1.35 m, `d` jumps to no less than the matching point on the way down, the arc returns to floating height within 0.15 s, and the player wades. They never touch the bed at dive speed.
- **The level drops.** The swimmer goes down with the surface. When the floating height would put the feet below the bed, they rest on the bed while the stroke continues. At 1.25 m the player stands. If the body becomes dry, they stand on the bed. No damage results.
- **The level rises.** A wader becomes a swimmer at 1.35 m. If a ceiling leaves less than 0.30 m of air, the swimmer is moved along the surface to the nearest place with air within 40 m, or to the last dry place.
- **Low decks and bridges.** Treading and stroking need 0.45 m of air above the surface, chosen for the head. Below that the deck edge stops the swimmer. Diving needs 1.65 m. `wet` is false under a mapped bridge today, so an outdoor swimmer passes there only when the water service covers that strip.
- **Walls, glass, doors and floors.** All stop a swimmer through ordinary collision. Water behind a pool wall is another body or none, so `waterAt` is always asked with the player's height. The `wet` and `swimmable` tests take only x and z, so for registered pools they must also use `Physics.walkY`. The PAC spectator gallery above the pool never counts as water.
- **Current.** The full flow is added. Against a 1.0 m/s current breaststroke makes 1.74 m/s over ground. The slowest possible swimmer, at 1.40 m/s, cannot beat a faster flow head on but can always cross to the side.
- **Ice.** A body closed with ice is a floor and cannot be swum. `falling-through-ice` owns holes. Cold water has no effect here. `body-temperature` may slow the swimmer through `limitSpeed`.
- **The reservoir in winter.** It is drained from autumn to mid-spring, so the beach leads to an empty bed. Swimming returns with the water level and not with a calendar rule.
- **A pending or failed water body** blocks entry at its shore, as the water spec says. Nobody falls through the painted surface.
- **Hit while swimming.** Damage and hit reactions act through their owners. A knocked-out player floats face up and is returned to the nearest bank by the ragdoll owner. A punch cannot be started while swimming, as today.
- **A resident knocked in** floats and is returned to the bank. Residents do not choose to swim until an item such as `sport-swimming-lanes` drives them through `drive`.
- **Late results.** The inventory's `commit` answers at once and can refuse a stale revision. Take a new `preview` each time. After a second refusal, leave the object in the hands and let the player swim. If the destination is still loading, an answer is used only when its swim number matches the present swim. An animation or texture that loads late fades in over 0.25 s and never delays movement.
- **Stop and restart.** Features cannot stop one at a time. `walk.things.stop()` and `restart()` act on all of them, and an error in this module's `setup` stops every feature and the start of the game. So `setup` must not throw for a missing pool, record or texture. It logs the fault and leaves that place closed. On teardown, a player in any body but Silver Lake is moved to the nearest standing place within 40 m, from a pool to its deck. Only then do the pools become solid. `ctx.get` throws once teardown begins, so keep the references taken in `setup`. In Silver Lake the swimmer continues, because the pure swim step and the lake's constants stay in `src/`. Restarting twice adds no second pool, wake or listener.
- **Save.** The game saves no player position today. Every reload starts on land at the usual start place. This module saves only wet marks, as item ID or body part with seconds left. It saves no dive, speed or pool. An invalid mark is dropped without failing the load. The spec of `water-bodies-system` expects a saved swimmer to reload in the water. That needs a later owner of saved position, which calls `resume` below. `resume` starts treading with no speed, or finds a standing place if the depth is no longer 1.35 m. From a pool that place is its deck.
- **Pause, map and phone.** Pausing freezes the phase and the dive. Opening the map lets go of the keys, so the swimmer coasts and treads. The phone menu can be opened while swimming, as today, because `player-activity-state` allows `openMenu` in every body state. It also lets go of the keys. A held phone cannot be taken out, because `use` and `pickup` are refused.
- **Two edges at once.** In a corner, the edge closest to the travel direction wins. An exact tie goes to the left one.

## Interfaces

Code goes in `src/things/surface-swimming/`, tools in `tools/things/surface-swimming/` and assets in `public/assets/things/surface-swimming/`. The module requires `player-controller`, `water-bodies-system`, `player-activity-state`, `physics-and-ragdoll` and `inventory-and-ownership`. All but `water-bodies-system` exist today. A missing required module stops the game from starting, so this item cannot be merged before `water-bodies-system` milestone 3, which adds wading and swimming by depth. Changing levels need its milestone 6 and storm ponds its milestone 7.

### What it provides

`ctx.get('surface-swimming')` returns:

- `read(actor)`: mode (`tread`, `breaststroke`, `crawl`, `dive`, `climb` or `none`), body ID, depth, surface height, phase, arm phase, speed through the water, factor, swim number and start time. The result is frozen.
- `on(listener)`: events in order, with a sequence number and simulation time. It returns a remover.
- `limitSpeed(owner, factor)`: a factor from 0.3 to 1. The lowest one wins and it multiplies load × clothing. The final breaststroke request never goes below 1.0 m/s. It returns a remover.
- `offerVertical(owner, handler)`: lets one owner take Space or a dive key before the jump-dive.
- `offerExit(owner, handler)`: replaces the simple climb.
- `poseSwimmer(person, sample)`: the same strokes for any person.
- `resume({x, z, yaw})`: puts the player in the water treading, or on the nearest standing place. It returns which one.
- `drive(actor, {body, path, mode, speed})`: moves a resident along the surface. It returns a handle with `stop()` and `on()`. The resident must already have a body in `ctx.people`. This does not make them selectable for conversation. That still needs `crowd.selected`.

An unknown mode, owner or event name throws. Listeners run after the step, and an error in one is logged and does not stop the rest. Events are `swimModeChanged`, `strokeCycle`, `strokeContact` (hand or foot, point, speed), `diveStarted`, `diveEnded`, `wallTouched` (body, point, normal, time), `soaked` and `climbedOut`. `swimStarted`, `swimEnded` and `splash` stay with the water service.

### What it uses, and what happens without it

| Dependency | Used for | Fallback |
|---|---|---|
| `player-controller` | `readMotion`, `probeMove`, `canStand`, `transfer` with `swim: true`. Its `requestMove` needs feet on the ground and its movement events report nothing for ordinary swimming, so swimming uses neither | none, required |
| `water-bodies-system` | `waterAt`, `register`, `shore`, events | none, required; a body it has not made ready stays closed |
| `sprint-and-stamina` | permission to crawl, drain while crawling, one cost per dive | crawl and dives always allowed |
| `inventory-and-ownership` | `load('player')` for mass in grams, `held` for objects in the hands, `preview` and `commit` | required; no load record means mass 0 |
| `clothing-layer-system` | highest worn category | everyday, 0.94 |
| `character-animation` | nothing; strokes are written by `Life.pose`, as today | none needed |
| `held-props-and-grips` | how a kept item sits in the hand | the present activity rules, which refuse `use`, `pickup` and `drop` in water |

### Pools until public-swimming-pools

This item registers three bodies through `register`, with `kind: 'pool'`, zero flow and owner `surface-swimming`. `public-swimming-pools` later removes them by handle and registers its own with the same IDs.

| ID | World corners (x, z), m | Surface y, m | Bed y, m |
|---|---|---:|---:|
| `pool/pac/main` | (−328.650, −294.981), (−322.087, −316.879), (−310.075, −313.279), (−316.638, −291.381) | 1.548 | −0.052 |
| `pool/wmrc/deep` | (713.902, 613.996), (731.302, 603.732), (742.136, 622.098), (724.736, 632.362) | −3.216 | −7.016 |
| `pool/wmrc/shallow` | (731.907, 603.375), (740.981, 598.022), (751.815, 616.389), (742.741, 621.742) | −3.216 | −4.126 |

The corners were recalculated from the room coordinates in `src/aquatics.ts` and `src/city-wmrc-pool.ts`. The PAC room has its origin at (−329.126, −266.221), yaw 1.2796 and floor 1.485 m, and its water is drawn 0.063 m above the floor. The WMRC room uses `wmrcWorld`, a floor of −3.297 m (`wmrcBase` plus the 0.025 m that `src/room.ts` adds) and water 0.081 m above it. The builder must calculate them from those functions, so they cannot drift. PAC level 1 is not the entrance level. The WMRC pools are in the ground room, so the terrain stays drawn around them.

For each pool, the room code asks `poolOpen(id)`, a plain value that starts false. False builds exactly today's solid pool. Rooms can already be loaded when `setup` runs, so after registering a pool the module sets it true and reloads that building with `rooms.unload` and `rooms.load`, then `rooms.enter` if it was active. A room built later is correct from the start. `rooms.rendered` and `room.cleanup` add and remove the parts drawn outside `r.m`. When it is true:

- Leave out the solid block: `tank()` for the PAC main pool only, `largePool()` for the WMRC deep part, and the `water()` barriers for the WMRC shallow part. Put barrier lines round each ring from 0.3 m below the bed to the deck, with `camera` false. `Room.block` cannot do this, because its base is only 0.21 m below the floor. Keep the starting blocks and ladder blocks.
- Cut the floor. For the PAC, add the ring to `r.floorVoids` in `src/union-floors.ts` before the floor plate is drawn. `natatorium()` runs too late, although its own tile carpet then cuts itself. For the WMRC, `src/city-wmrc-room.ts` draws a floor slab and a pool tile sheet with no holes. Both need the two rings cut.
- Cut the terrain over the WMRC beds by adding both rings to `pits` in `src/excavation.ts`, which today cuts Davis and MC. That changes only what is drawn. The solid terrain faces and floors in `physics-and-ragdoll/world.ts` must leave out the same rings.
- Draw a plain tiled basin with a floor, four sides and lane lines in the room mesh, so it is solid. Put the water surface outside `r.m`, with the water material. The present painted sheets are opaque and solid to a falling player.
- Return the bed through `r.decks.push((u,v) => inRing(u,v,ring) ? bed − r.y : undefined)`. `Physics.height` already asks these for the active room.
- List overhead boxes for the dive test. The WMRC boards reach x = 60.35 in room coordinates at 1.09 and 3.14 m above the floor. The 5 m platform reaches x = 60.68. None is solid over the water today.

The small PAC tank and the WMRC swirl, leisure and slide pools stay solid until `public-swimming-pools` supplies their depths.

### Existing code

| Today | After this item |
|---|---|
| Swim branch of `Walker.tick` in `physics.ts` | calls one pure swim step for strokes, dive, bob and response |
| `player-controller/step.ts` lines 128 to 155 | not a second swimmer: it finds the water under a falling walker and starts swimming there. It reads the same body record |
| `Walker.swimming`, `swimPhase`, `armPhase`, `swimDepth`, `dive`, `swimSurface`, `acceptSwim`, `teleport` | same names, signatures and meaning. `swimSurface(depth, arc)` has no position, so the walker holds its present body |
| `silverLevel` and `coveClearance` in `physics.ts` and `camera.ts` swim code | read from the body record; the constants stay in `park-lake-plan.ts` |
| Shore stop in `physics.ts` line 611 | kept for Silver Lake; other bodies slide |
| Swim pose in `life.ts` | moves to `poseSwimmer`; `Life.pose` calls it |
| `main.ts` lines 744, 746, 896 and 898 | keep their conditions; the wake at 898 belongs to Silver Lake only and must not run for a swimmer elsewhere |
| `player-activity-state` turning `jump` into `dive` | kept; the mantle already reports as `climbing` |
| `jump-and-landing` (`flight.ts`, `arc.ts`, `landing.ts`), `falls.ts`, `throws.ts`, `recovery.ts`, `driver-contact.ts`, `requests.ts`, `controller.ts`, `sweep.ts`, food and held-item rules | unchanged calls to `acceptSwim`, `swimmable` and `swimming` |
| `jump-and-landing/qa.ts` lines 110 to 144 | replaces `swimmable` with a function that is always true and calls `swimSurface(1)`. With no body record this must still give the Silver Lake height |
| `audio-mix-and-priorities` `submerged(swimming, ear)` | compares the ear with the surface from `read` in place of `silverLevel` |
| Solids, floors and terrain at the two pool rooms | opened as listed above |
| `movement-test-courses` | see below |

These tests must keep passing: `silver-stroke`, `free-roam`, `creek-deck`, `park-lake`, `life-pac` and `city-wmrc` in `tests/`, and the controller `ownership`, jump `flight` and physics `falls` tests in their `src/things/` folders. `life-pac` and `city-wmrc` say nothing about solid pools today. `silver-stroke` needs a heading change above 0.5 after 20/72 s of a 45 degree turn. At 6 per second the result is 0.785 × (1 − e^(−1.667)) = 0.637. `free-roam` needs a breaststroke speed above 2.4 m/s at one instant, and the new surge can fall to 2.38. With the new surge and turn rate patched into today's code, `silver-stroke`, `park-lake`, `creek-deck` and the swimming test of `free-roam` all passed.

**The movement course already waits for this item.** `tools/things/movement-test-courses/routes.mjs` lists `pac-swim`, `pac-interrupt` and `pac-closed` as pending on `surface-swimming`. Its coverage fails as soon as `src/things/surface-swimming/thing.ts` exists, and `sites.test.mjs` expects that.

- **Milestone 1** changes the rule for these three rows to look for `src/things/surface-swimming/pools.ts`, which milestone 3 adds.
- **Milestone 3** supplies the three reviewed sites and moves them to the required list. The required route `pac-pad` starts at (−314.791618, −315.740331), 1.00 m from the pool edge, holds forward for 60 ticks and demands that the player stays dry. With the pool open the player would walk in. So `pac-pad` runs with `poolOpen` false through the course fixture, and the open pool uses `pac-swim` from the same start.
- `lake-return` swims in Silver Lake and keeps its start and expected events.

The audio replay script and `player-activity-state/check.mjs` also swim there and keep their starts. No saved value changes meaning, and wet marks are new in version 1.

### Hooks for dependent items

- **Sports:** `sport-swimming-lanes`, `sport-triathlon` and `sport-open-water-swimming` use `wallTouched`, `read`, `limitSpeed` and `drive`. A 25-yard length takes about 8 s of breaststroke here, so those items set their own times.
- **Jobs and events:** `job-lifeguard` and `job-swim-instructor` use `drive` and `poseSwimmer`. `comp-polar-plunge` and `comp-cardboard-boat-race` use the swim events. `sport-big-splash-waterpark` registers its pools and gets swimming with no extra work.
- **Water movement:** `diving-and-breath` uses `offerVertical`. `water-entry-and-exit` uses `offerExit`. `wading-and-mud` takes over at `swimEnded`. `falling-through-ice` transfers the player with velocity.
- **State and senses:** `wetness-dirt-and-washing` and `clothing-wear-dirt-and-wetness` use `soaked`. `body-temperature` uses `limitSpeed`. `waterline-camera` replaces the camera height rule. `player-voice-efforts` breathes on `strokeCycle`. `underwater-and-swimming-audio` and `water-spray-and-splash-effects` use `strokeContact` and `splash`.
- **Vehicles:** `vehicles-in-water` and `small-watercraft` transfer a person into the water with velocity and get the same handoff as a fall.

### Test control

`walk.swimLab` is new and exists only in the QA build on a local address. It offers `load(kg)`, `wear(category)`, `stamina(allowed)`, `hold(grams, mm)`, `refuseCommits(count)`, `shelf()`, `swimmers(count, seed)`, `trace()` and `reset()`. `load` replaces the mass that the factor reads. `shelf()` registers a test body with a 2.0 m deep half and a 1.30 m deep half, because one `waterLab` tank has only one depth. `trace()` returns the state, position, velocity and events of each step. Straight tanks come from `walk.waterLab`, which `water-bodies-system` milestone 1 delivers. Lab bodies and items vanish on reload, so set them up again after each load. `registerCapture('surface-swimming', adapter)` supplies fixtures, readiness, targets and observations. It cannot supply a view. Observer views are `cameras` entries in the capture case, with `at` and `angles`, and a fixed 56 degree lens.

## Coverage

- **Open water:** every ready body in the water service with 1.35 m or more, in Waterloo and Kitchener. New bodies need no work here.
- **Laurel Creek Reservoir and its beach:** works once `city-terrain-elevation`, which is not built, and the water record are ready. Until then the shore blocks entry.
- **Storm ponds:** all 83 municipal facilities follow their recorded depth and present level. 63 are wet, 16 are dry and 4 are impoundments. They become ready in milestone 7 of the water item. Ponds with no recorded depth use 1.0 m and are waded unless flooded.
- **Pools:** the PAC main pool and the WMRC deep and shallow parts here. All others come through `public-swimming-pools`.
- **People:** the player with every body and outfit, and any resident driven by another item.
- **Input:** keyboard, touch and any later controller through the same intents.
- **Weather and time:** all. Darkness, rain and season change nothing but the look and the level.

The last milestone runs a report over every ready body. It lists the ID, greatest depth, swimmable or not, and the nearest way out. A swimmable body with no way out within 60 m of any point on its shore is an error. The 60 m is chosen as about 22 s of breaststroke.

## Art direction

**Silhouette.** The three strokes must be told apart at 40 m. Treading is an upright head and shoulders. Breaststroke is a low, flat shape whose head rises once per cycle. Crawl is long, with one arm over the water at a time and a white kick behind. The dive is a clean arch with the hands together.

**Water marks.** Silver Lake keeps its own wake shader. Elsewhere this item draws soft rings around a treading swimmer, a narrow V behind a moving one and broken foam at the hands and feet of a crawl. Foam is pale and thin, never a solid white patch. It fades over 1.2 s, chosen to match about one stroke.

**Pool basins.** Use the material library's small square pool tile in pale blue with darker lane lines 0.25 m wide (chosen). Grout is slightly grey and there is a faint band at the waterline. There is no text or logo. The water is clear enough to see the lane lines at 1.6 m, with the deep WMRC section darker. The reference to set beside it is the present PAC pool room with its ropes and flags, whose layout and colours stay.

**Wet clothing** is darker and smoother and keeps its folds. Hair lies flatter only when `hair-and-facial-hair` offers that shape.

**Detail and cost.** Strokes are calculated for everyone who is drawn, with no reduced version. The wake has no reduced version either.

| Part | Triangles | Draws | Textures |
|---|---:|---:|---|
| Wake, player and 24 swimmers, one instanced mesh | 25 × 9 quads × 2 = 450 | 1 | one 256 × 256 mask, BC7 or ASTC 4×4, 0.09 MB with mips |
| PAC basin | at most 400 | 2 | shared material library tile |
| WMRC basins | at most 800 | 2 | shared |
| Worst case in one room | 450 + 800 = 1,250 | 3 | 0.09 MB of its own |

One swimmer's pose may take at most 0.02 ms, so 25 may take at most 0.5 ms. All limits in this section are chosen. Today, at revision d59661e5 on another Mac than Ralph, with the method of check 18, the view of check 2 takes 7.9 ms at sorted sample 10 and 8.9 ms at sample 19 (41 draws, 0.50 million triangles), swimming in Silver Lake 29.9 and 34.6 (271, 2.03 million), the PAC pool of check 8 46.2 and 47.4 (293, 1.80 million), and the WMRC deep end of check 10 27.4 and 28.0 (477, 2.55 million). The pose time of one swimmer was not measured. Measure it before milestone 1 changes anything. If it already takes more than 0.02 ms, the limit becomes that value plus 10 percent.

## Milestones

```json
[
  {"title":"One swimmer for every deep body","goal":"Move the swim step, floating height and camera from Silver Lake constants to the water service, with treading, the present strokes and the jump-dive working in Columbia Lake and unchanged in Silver Lake."},
  {"title":"Breaststroke, crawl and treading look right","goal":"Add the breaststroke with its surge and glide, blend all strokes on one phase, soften turning, and draw wakes outside Silver Lake."},
  {"title":"The PAC and WMRC pools can be swum","goal":"Register and open the PAC main pool and both WMRC sections with real basins and depths, lane ropes that never trap anyone, wall touches and a simple climb out."},
  {"title":"Loads, wet clothes and stamina matter","goal":"Slow the swimmer by carried mass and clothing, handle held items on entry, wet the body and belongings, and connect crawl and dives to stamina."},
  {"title":"Every deep place and many swimmers","goal":"Finish residents, storm ponds, the reservoir, saved wet marks, feature restart and the report over every ready body, within the frame budget."}
]
```

## Acceptance checks

**Shared setup.** Run on Ralph in Chrome with Metal through the capture harness: viewport 1440 × 900, pixel ratio 1, seed 713, `when` 2026-10-06T13:00:00-04:00, sky Clear, ticks of 1/60 s. Observer views have a 56 degree lens. The player view uses the game's own lens. The fixture stops residents and traffic. Wait for the water body and room to report ready. Yaw 0 is north, π/2 is west, and positive pitch looks down. Time 0 is the first step with the input. From milestone 4 on, use `walk.swimLab` to wear swimwear and carry 0 kg. "Treading" at a place means a harness pose there; swimming begins on the next step. None of these checks can be set up today except the Silver Lake half of check 3. Every check needs `water-bodies-system` milestone 3 and this item's named milestone. Expected values were calculated from the equations and plans. No check has been run, because nothing here is built. In the game at revision d59661e5, the player stood at the starts of checks 1, 9 and 10 and behind the starting block of lane four, on dry floor and unblocked, and swam in Silver Lake from check 3's start. The observers of checks 2 and 9 see open water and the pool edge.

1. **Milestone 1, player view, Columbia Lake.** Start at (−968, −509.2), yaw π/2, pitch 0.2. Hold forward. `swimStarted` fires once at x = −1003.6 ± 0.7, the water spec's value. After 5 s of swimming add Shift for 5 s. The average speed over the last 4 s is 4.65 ± 0.1 m/s. The lens never goes below 2.57 + 0.86 = 3.43 m.
2. **Milestone 1, wide view, jump-dive.** Put the observer at (−1030, −480), 6 m above the water, yaw 0.332, pitch 0.193. Place the player treading at (−1030, −509.2), yaw π/2. Hold forward and Shift from 0 s and press Space at 3.0 s. The player has travelled 13.15 ± 0.3 m at the press and 19.66 ± 0.4 m one second later, so the dive covers 6.5 m. Peak speed is 7.3 ± 0.2 m/s. The body rises 0.86 ± 0.04 m at 3.27 s and dips 0.46 ± 0.05 m at 3.77 s. One `diveStarted` and one `diveEnded` fire.
3. **Milestone 1, edge case, Silver Lake.** Run the `silver-stroke`, `free-roam` and `park-lake` tests with their old values. Then start at (1075.7175, 397.1314), yaw 3.74279, and record the swim out and back. Compared with a recording made before this item, the path differs by at most 0.02 m while going straight. `jump-and-landing/qa.ts` still finds the old swim height with no body record.
4. **Milestone 1, edge case, buffered and refused dives.** In a `waterLab` tank 2 m deep and 60 m long, crawl and press Space at 3.00, 3.50 and 3.75 s. The second press is 0.50 s into the dive and is forgotten. The third is 0.75 s in and is kept, so the second dive starts at 3.87 ± 0.02 s. On `swimLab.shelf()`, swim from the 2.0 m half into the 1.30 m half: the player keeps swimming, and every press from 6 m before the shelf onward is refused. Press while treading: nothing happens.
5. **Milestone 2, player view, strokes.** Repeat the start of check 2 without Shift or Space. At 10 s the player has moved 27.1 ± 0.5 m. Between 5 and 10 s the speed stays from 2.38 to 3.11 m/s, within 0.08. One stroke cycle takes 1.16 ± 0.04 s. The head rises once per cycle, both arms move together, and the slowest moment falls near the breath.
6. **Milestone 2, wide view, changes.** From the observer in check 2, tread for 2 s, breaststroke for 4 s, crawl for 4 s, then release. Each stroke is recognisable in a still frame. Each blend takes 0.25 ± 0.02 s. After release from crawl the player coasts 4.65 / 2.9 = 1.6 ± 0.15 m.
7. **Milestone 2, edge case, quick changes.** Run the swim step in a Node test, because the harness has one frame rate and no mouse input. Tap Shift every 0.10 s for 3 s while the yaw turns one full circle. The phase never goes backward, no wrist exceeds 16 m/s relative to the body, and the heading never turns faster than 6 per second times the remaining angle. Repeat at 30, 60 and 120 frames per second, with the steps `main.ts` would make. The final positions agree within 0.05 m.
8. **Milestone 3, player view, PAC length.** Use `level: '1'`. Place the player treading in lane four at (−315.367, −313.821), yaw 2.850396, pitch 0.2, 1.0 m from the end. Hold forward. The starting block stops the body at (−321.523, −293.281) ± 0.02, 0.4175 m from the far wall. The distance is 21.44 m and it takes 8.0 ± 0.3 s. One `wallTouched` fires. Keep holding for 2 s: the player stays in the water. Repeat with Shift: 4.8 ± 0.2 s. Then run `pac-swim`, `pac-interrupt`, `pac-closed` and `pac-pad` from the movement course.
9. **Milestone 3, wide view, in and out.** Put the observer at (−313.043, −296.895), 3 m above the floor at y = 4.485, yaw 0.147, pitch 0.446, with `level: '1'`. Start on the deck at (−312.082, −301.948), yaw 1.2796. Hold forward. The edge is 1.33 m away, and the fall of 1.227 m takes √(2 × 1.227 / 15.8) = 0.39 s, so `swimStarted` fires at 1.2 ± 0.3 s. Release after 1 s of swimming, then hold backward toward the same edge. The climb starts 0.40 ± 0.02 s after contact and lasts 0.52 s. The player stands at y = 1.485 ± 0.01. No old floor or painted water shows inside the basin.
10. **Milestone 3, edge case, WMRC depths.** From (731.762, 629.957), yaw 0.53294, walk off the deck into the deep section: the player swims. From (748.127, 620.304) with the same yaw, walk into the shallow section: they stand on the bed at y = −4.126 ± 0.02 and never swim. No terrain shows in either basin. Space at the edge climbs out of either. Swim across four lane ropes: speed never drops below 2.3 m/s and the head passes under each. Ropes do not stop a player who falls on them. At WMRC room point (59.6, 43.0), yaw 0.53294 + π, a low board is 1.37 m ahead and a dive is refused. At (62.5, 43.0) it is accepted. In the PAC gallery above the pool, `read` gives `none`.
11. **Milestone 4, player view, load.** In the start of check 2, crawl with `load(0)`, `load(10.6)` and `load(20)`. Averages from 5 to 10 s are 4.65, 4.65 × 0.813 = 3.78 and 4.65 × 0.600 = 2.79 m/s, each ± 0.1. Call `load(0)` while swimming: speed is within 5 percent of 4.65 after 0.6 s. With `load(20)` and winter clothes, breaststroke averages 1.40 ± 0.06 m/s once 3 s have passed.
12. **Milestone 4, wide view, wet clothes.** From the observer in check 9, enter the PAC pool in everyday clothes with a satchel from the fixture and climb out. Everything below 1.29 m is dark at once, and the shoulders only after the first crawl stroke or dive. `soaked` lists the satchel once. The look returns to normal after 90 ± 2 s out of the water. Compare a dry and a wet still from the same pose.
13. **Milestone 4, edge case, hands and stamina.** Walk into Columbia Lake with `hold(8000, 500)`, then with library books. Movement does not pause, and the object lies at the last valid dry place. Repeat with `refuseCommits(1)`: the second try places it. With `refuseCommits(2)` it stays in the hands. It always exists exactly once. Crawl with `stamina(false)`: the mode becomes breaststroke within one step, dives are refused, and movement continues. With no stamina module installed, crawl works without limit.
14. **Milestone 5, wide view, many swimmers.** From the observer in check 2, drive 24 swimmers with seed 713 in three groups of eight around the player. All use the right stroke for their speed, phases differ, and no two bodies overlap by more than 0.10 m for longer than 0.5 s.
15. **Milestone 5, player view, flooded pond.** Use a lab body 1.0 m deep whose bankfull level is 0.5 m higher. Walk to the middle: the player wades. Raise the level 0.40 m with `setLevel`, from water milestone 6. It takes at least 8 s. At 1.35 m the player starts swimming once. Lower it again: they stand at 1.25 m. No height change in one frame exceeds 0.05 m.
16. **Milestone 5, edge case, save and restart.** Save in the middle of a dive in Columbia Lake and reload: the game starts at its usual place on land, with no dive and with the wet marks and their remaining time kept. Call `resume` at the old point: the player treads within 0.05 m of it. Swim in the PAC pool and call `walk.things.stop()`: they stand on the deck and the pool is solid. Call `restart()` ten times: there is one wake mesh, three pools and one set of listeners. Start with one invalid pool record: the game and map start, and only that pool stays closed.
17. **Milestone 5, report.** Run `node tools/things/surface-swimming/report.mjs`. Columbia, Silver and Laurel lakes, the PAC main pool and the WMRC deep section are swimmable. Clair Lake, Strauss pond and the WMRC shallow section are not. No swimmable body lacks a way out, and pending bodies, such as the reservoir before its terrain exists, are listed as pending.
18. **Milestone 5, performance.** In the scene of check 14, measure `walk.render()` with a one-pixel readback, 5 warm-up frames and 20 measured frames, with swimmers and wakes on and then with the same 25 people standing. First record the unchanged game in the same view again: with no swimmers it took 7.9 ms at sample 10 and 8.9 ms at sample 19. The sorted samples 10 and 19 rise by at most 0.7 ms and 1.0 ms. The wake adds one draw and 450 triangles. Memory after ten repeats is within 1 MB of the first.

**To confirm in the running game.** These values were chosen without footage or a live look: crawl at 0.80 of the run, breaststroke surge 0.18, turn rate 6 per second, stroke blend 0.25 s, dive buffer 0.20 s, wall push 0.40 s, rope dip 0.25 m, the load and clothing factors, the wet look with its 90 s drying, foam fade 1.2 s and every breaststroke angle. The PAC depth of 1.6 m, the WMRC depth of 3.8 m and the place of its movable floor need a better source.

## Out of scope

- Swimming under water, breath, drowning and retrieving things from the bed belong to `diving-and-breath`.
- Ladders, stairs, muddy banks, docks and the finished climb belong to `water-entry-and-exit`. Board and platform dives belong to `diving-board-jumps`.
- Pool rooms, change rooms, the smaller pools, opening hours and lifeguards belong to `public-swimming-pools` and `job-lifeguard`.
- Water depth, flow, levels, floating objects and ice belong to `water-bodies-system` and its owners.
- The wading pace and mud belong to `wading-and-mud`. Lasting wetness, drying and other people's reactions belong to `wetness-dirt-and-washing`.
- The meter, its drain rate and growth belong to `sprint-and-stamina`. Cold belongs to `body-temperature`.
- Underwater views, sounds and voices belong to `waterline-camera`, `underwater-and-swimming-audio` and `player-voice-efforts`.
- Backstroke, butterfly and flip turns are not included. A sport that needs them can add poses to `poseSwimmer`.
