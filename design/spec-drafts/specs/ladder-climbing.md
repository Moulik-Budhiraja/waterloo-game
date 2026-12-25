# Climbing ladders and fixed rungs

## Summary

The player can climb any real ladder in the game by walking into it or pressing E. W and S move the body hand over hand at 0.50 m/s, Shift with W climbs at 0.90 m/s, and Shift with S slides down holding the rails. Hands close on the drawn rails and feet land on the drawn rungs at every height and speed, because the pose is worked out from the player's height on the ladder. The same action serves roof ladders, caged runs, scaffold lifts, placed step and extension ladders, the playground tower ladder and the PAC pool ladders. Fire escapes are walkable stairs. Residents who own a ladder sometimes leave it leaning on their house on a dry day, and the player can climb it.

## References

No gameplay footage was timed, because this spec's computer cannot play video. Every feel timing below is marked chosen, and milestone 1 must count the frames listed under Timings to confirm. Pages marked "search extract" were read only as search result text.

- [GTAForums, climbing down ladders](https://gtaforums.com/topic/593814-climbing-down-ladders/), undated search extract, read 24 December 2026. Players say sprint speeds up GTA V ladder climbing, and that holding sprint while going down slides. Take the control scheme: sprint up is faster, sprint down is a slide.
- [GameFAQs, GTA V ladder thread](https://gamefaqs.gamespot.com/boards/634491-grand-theft-auto-v/67289072), undated search extract. It covers the same controls. It gives no timing.
- [BikeHike, climbing a ladder in GTA 5](https://bikehike.org/how-do-you-climb-a-ladder-in-gta-5/), undated page, read 24 December 2026. The player faces the ladder and presses the enter key. Take one press to mount, on our E key, with no second confirmation.
- [Bloswick and Merryweather, biomechanics of ladder and stair climbing](https://stacks.cdc.gov/view/cdc/191839), December 2007, abstract page read. Vertical ladders load the arms most and carry the highest risk of a foot slip. Take a body that hangs back from its hands, not one standing upright.
- [Ladder slant and climbing speed study](https://pubmed.ncbi.nlm.nih.gov/7701016/), search extract. At least three limbs are in contact for about 37% of the cycle on a 60° ladder and about 52% on a vertical one. Take limb swings that are staggered, not paired exactly.
- [Rail climbing and rung climbing on fire apparatus ladders](https://pubmed.ncbi.nlm.nih.gov/34753097/), search extract. Climbers holding the rails kept three or more contacts more of the time than those holding rungs. Take hands on the rails where a ladder has them.
- [Barron, vertical ladder ergometer](https://www.utmconsultants.com/wp-content/uploads/2024/07/BARRON-2019-The-demands-of-vertical-ladder-ergometer-climbing.pdf), 2019, search extract. Sustained test speeds were 7.5 to 14 m/min, or 0.125 to 0.233 m/s. Our 0.50 m/s is a brisk game pace set by the wishlist, about twice the fastest of these.
- [Ladders and fire escapes](ladders-and-fire-escapes.md) and [Character animation](character-animation.md), read 24 December 2026. They define the geometry, the controller hold, the layer interface and the pilot sites used here.

## Player experience

You walk up to the steel ladder behind the University Shops and keep walking. Your hands take the two rails and a foot finds the lowest rung, with no menu and no pause. You keep W held and climb. A hand leaves the rail, passes the other and closes again. The opposite foot follows and rings on the next rung. Your hips hang back and your head looks up. If you let go of W you stop within a hand's width, both feet settle on one rung and both hands hold.

Hold Shift and the movement quickens to three rungs a second. At the top you lean through the gap, step onto the roof and walk on if W is still down. S steps down rung by rung. Add Shift and your feet move outside the rails, your hands loosen, and you drop with a rising steel hiss. Release either key and you brake. Near the ground you brake by yourself and land without a stagger.

In a good version hands and feet never drift on the metal or pass through a rung, and the camera remains yours. A bad version plays a fixed loop while the body glides, floats off the rails, pops the player to the top, climbs back up because the camera was turned round, or grabs a player who only wanted to walk past.

On a pool ladder you rise out of the water holding the curved rails. On the playground tower you lean forward. On a painter's ladder you climb until your waist is at the eave and look over the roof.

## Behaviour and numbers

### Which ladders accept the action

A climb site is a rung list, two rail lines, a facing direction, mount and leave points and a clear volume, in the format of `site(id).geometry()` from `ladders-and-fire-escapes`. The action accepts:

- a pitch from 60.0° to 90.0° above level. Below 60° the hands no longer carry weight and the movement is a scramble. The limit is chosen to include the playground tower at 60.9°.
- a rung spacing p from 0.200 to 0.360 m, constant within 0.010 m except at the first and last step. The range is chosen to include 0.252, 0.300 and 0.3048 m and stay inside the leg reach below.
- a clear width of 0.300 m or more between rails, and at least three rungs.

A site outside these limits is refused with one logged reason and stays solid. The wooden rope climber at (636.45, 532.44) lies at about 41°, so it is refused here and belongs to `playground-play`.

### Mounting

| Way in | Condition | Result |
|---|---|---|
| Walk in from the foot | Feet on a surface, body centre within 0.60 m of the rung line and 0.25 m of its centre, movement within 45° of the ladder's facing | Mount in 0.35 s |
| E from the foot | Centre within 0.80 m, the ladder's aim point in view and in a clear line | Mount in 0.35 s |
| Walk through the top gap | Speed at most 2.2 m/s, movement within 45° of straight out | Top mount in 0.80 s |
| E at the top | Within 0.80 m, looking at the rail tops | Top mount in 0.80 s |
| From water | Surface swimming, centre within 0.60 m, moving within 45° of the ladder, or E within 0.80 m | Mount in 0.35 s |

The 0.60 m walking distance is chosen. The body radius is 0.29 m, so the front of the body is then 0.31 m from the rungs, a natural arm's reach. The 0.25 m side limit is chosen so that walking past a ladder does not catch the player. The 0.35 s, 0.80 m, 45° and 2.2 m/s values come from the ladders spec. The top mount takes 0.80 s, which is chosen: the supplied climber's 0.35 s slide would have to turn the body 180° at 514° per second. The body turns through 180° during the first 0.35 s and backs onto the rungs during the remaining 0.45 s.

During a foot mount the body moves with a smooth start and stop to a line 0.360 m in front of the rungs. The first hand touches at 0.12 s, the second at 0.20 s, the first foot at 0.27 s and the second at 0.35 s. These are chosen to spread four sounds over the move. If the ladder is behind a wall, closed door, glass or guard, the clear-line test and the body sweep refuse it. If the feet and the ladder's nearest rung differ in height by more than 0.60 m, it is on another floor and is refused. That limit is chosen to exceed the largest legal first rung, 0.450 m.

The ladder must be ready, unguarded and unoccupied. The player's hands must be empty, or hold an item that `held-props-and-grips` can stow. Stowing runs during the mount. A long two-handed tool refuses the mount, as the ladders spec states.

### Keys on the ladder

- **W climbs and S descends.** The keys follow the ladder, never the camera, so turning the view cannot reverse the climb.
- **The key that mounted the ladder keeps its meaning until released.** A player who walked in at the foot goes on climbing. A player who walked out through the top gap goes on descending, whichever key they held. After release, W is up and S is down. Without this rule, holding W through the gap would climb straight back onto the roof.
- **Shift with up** climbs at 0.90 m/s. **Shift with down** slides if the site allows it, and otherwise descends at 0.90 m/s. The held entry direction counts as up or down here.
- **Up and down together** cancel, and the player holds still.
- **A and D** do nothing on a run. At a rest platform the player stands and walks normally.
- **Space** lets go. **E** does nothing on the ladder except where a hatch offers itself.
- **Left click** does nothing, because both hands are busy.
- **Touch** uses the stick, with forward as up and back as down beyond 0.35 of its travel, a chosen threshold. There is no touch run button: `src/input.ts` runs when the stick passes 0.91 of its travel, and that replaces Shift. The `jump` button lets go and the `act` button mounts.

**None of these keys works in the climbing state today.** `can()` in player-activity-state refuses every tokenless intent except look, menu and travel while the body is `climbing`. `Controls.tick` then clears movement, run and jump, and arbitration refuses E. Milestone 1 registers an activity owner `ladder-climbing` and lets `can()` accept `move`, `run`, `jump` and `interact` from that owner only while it has a live ladder hold. `Controls`, arbitration's `route()` and the hold ask as that owner during a hold. A mantle, which reports the same state, stays refused. Swimming also refuses `interact`, so milestone 6 adds one exception for a pool ladder's own offer.

### Speed

| Move | Speed along the ladder | Source |
|---|---|---|
| Climb or descend | 0.50 m/s | Wishlist and ladders spec |
| Hurried climb, or hurried descent where no slide is allowed | 0.90 m/s | Ladders spec |
| Slide, top speed | 3.50 m/s | Chosen: seven times the climb, and half the 7 m/s closing speed of a hard landing |

Starting and changing speed take 0.12 s at a constant rate, and stopping takes 0.10 s. These are chosen to feel immediate without a visible jerk. Starting from rest at 0.50 m/s loses 0.5 × 0.50 × 0.12 = 0.030 m, which costs 0.06 s. Stopping covers 0.025 m at 0.50 m/s and 0.045 m at 0.90 m/s. Speed is measured along the rails. On a 60.9° ladder the height gain is 0.50 × sin 60.9° = 0.437 m/s.

Rain, frost, cold, injury, tiredness and drink do not slow the climb or cause slips, because the player never loses movement they did not choose.

### Hands and feet

Let h be the distance of the player's feet reference along the ladder and p the rung spacing. One cycle covers 2p, which is 0.600 m on a fixed ladder. Its phase is `φ = frac((h − y0 + 1.6p) / 2p)`, where y0 is the lowest rung. The pose is a function of h alone. It cannot drift, it runs backward when descending, and it is the same after a reload.

| Limb | Swings during φ | Planted for |
|---|---|---|
| Left hand | 0.000 to 0.417 | 0.583 of the cycle |
| Right foot | 0.150 to 0.550 | 0.600 |
| Right hand | 0.500 to 0.917 | 0.583 |
| Left foot | 0.650 to 1.050 | 0.600 |

No more than two limbs swing together. Two swing for 0.050 + 0.267 + 0.050 + 0.267 = 0.634 of the cycle, so three or more are planted for 0.366 of it. That matches the 37% in the slant study. One hand and one foot are always planted. The stagger is chosen to reach that figure.

- **Feet.** The left foot uses even rungs and the right foot uses odd ones. A foot lands on a rung 1.5p above the feet reference and leaves it at 0.3p, which is 0.450 m and 0.090 m on a fixed ladder. The ball of the foot rests on the rung, with the ankle 0.12 m behind it and the feet 0.11 m either side of centre. During a swing the toe draws back 0.06 m so it clears the rung it passes.
- **Hands.** A hand grips the rail 1.55 m above the feet reference and leaves it at 1.20 m, because 0.583 × 0.600 = 0.350 m. On other spacings the grip point stays at 1.55 m and the release point is 1.55 − 0.583 × 2p. At p = 0.360 m that is 1.13 m, still inside arm reach. If a ladder has no usable rail, the hands take rungs in the same order, on the rung nearest these heights.
- **Hips.** They sit 0.10 m behind the capsule axis, or less when a leg would otherwise need more than 0.825 m. The torso leans forward 6°. Knees turn 35° outward.
- **Slanted ladders.** Solve the pose in the ladder's own frame, then lean the whole body forward by 90° minus the pitch. The tower's lean is 29.1°. The collision body stays upright.
- **Head.** It looks 25° up when climbing, 20° down past one shoulder when descending, and otherwise follows the head-look owner.

**Reach.** The shared rig has a 0.423 m thigh, a 0.411 m shin, a hip joint at 0.934 m and an ankle at 0.100 m. The longest accepted leg is 0.423 + 0.411 − 0.004 = 0.830 m. At the lowest planted point the ankle is 0.744 m below the hip and 0.340 m ahead, a distance of 0.818 m. At the highest it is 0.384 m below, giving 0.513 m. There the knee reaches 0.378 m ahead of the hip while the rung face is 0.449 m ahead, so a 0.060 m knee radius leaves 0.011 m. The knee spreads 0.344 m from centre, inside the 0.350 m cage. The arm accepts about 0.155 to 0.576 m, because the rig's elbow stops at 2.62 rad, and its longest climbing reach is 0.42 m. A foot or hand must stay within 0.005 m of its target. If a person of another build cannot reach, reduce the hip setback first, then grip up to 0.10 m lower. Never stretch a bone.

**Missing rungs.** If a foot's next rung lies above the top one, it lands on the top rung beside the other foot. If it lies below the lowest, it uses the lowest rung or the ground.

**Resting.** After the body stops, any swinging limb finishes in 0.18 s, a chosen time. Both feet stand on the highest rung between 0.3p and 1.5p above the feet reference, and both hands hold the rails at 1.35 m. The window is 1.2p tall, so it always contains a rung. Moving again takes the first 0.15 s to blend from rest into the phase pose. The body moves during this blend, so input is never delayed.

### Leaving at the top

The body climbs until its feet are level with the landing, then steps forward over 0.60 s and ends 0.95 m past the rung line, as the ladders spec says. The horizontal distance is 0.360 + 0.950 = 1.310 m, a mean of 2.18 m/s. If up is held when the exit commits, use an ease that ends at the 1.93 m/s walking speed; it peaks at 2.92 m/s. If not, use a smooth start and stop, which peaks at 3.27 m/s. Both are below the 5.8 m/s run.

The rails end 0.900 m above the landing, so a hand never grips higher than 0.850 m above it. Once the next grip would pass that point, both hands stay at the rail ends while the body rises. Over the last 0.70 m the torso leans from 6° to 28°, and over the last 0.15 m the hips move forward to the capsule axis and the heel lifts 25°. At the landing the arm needs 0.556 m of its 0.576 m, and the leg 0.822 m of its 0.830 m. Hands release at 0.30 s, one foot lands at 0.25 s and the other at 0.50 s.

Test the whole exit path before it commits. If someone or something stands there, the player stays at the top and tries again on each step while up is held.

### Leaving at the bottom

With down held, the body descends until its feet reach the ground. The feet then step off over 0.25 s, a chosen time. The ladder hold ends when that step starts, so movement keys already work.

After any exit, walking in cannot mount the same ladder until the player releases all movement keys once or moves 0.80 m away. E works at once. This prevents a loop when the camera faces the other way.

### Sliding

Sliding needs a pitch of 70° or more, continuous rails on both sides, a run without a platform between here and the stop, and at least 1.00 m left below. The limits are chosen: at a lower pitch the body would drag on the rungs, and a slide under 1.00 m is over before it reads. Without them, Shift with down descends at 0.90 m/s.

1. **Start.** Over 0.10 s the hands loosen and the feet move outside the rails. The body holds its present speed.
2. **Speed up.** It accelerates down at 6.0 m/s² to 3.50 m/s. From rest this takes 0.583 s and 1.021 m.
3. **Brake.** Releasing down or Shift, or reaching the braking distance, slows it at 12.0 m/s². A full stop from 3.50 m/s takes 0.292 s and 0.510 m. The feet return to a rung within 0.15 s.
4. **Land.** At the foot or at a rest platform the brake leaves 1.50 m/s at contact. Braking from 3.50 to 1.50 m/s takes 0.167 s and (12.25 − 2.25) / 24 = 0.417 m. Knees bend and straighten over 0.25 s. The player can walk at once.

The accelerations are chosen: 6.0 m/s² is well under the game's 15.8 m/s² gravity, so the slide looks held, and the brake is twice as strong so that it can always stop. At the shortest slide of 1.00 m, v²/12 + (v² − 2.25)/24 = 1.00 gives a peak of 2.96 m/s, so it never reaches full speed. From the University Shops roof, 4.545 m takes 0.10 + 0.583 + 3.107/3.50 + 0.167 = 1.74 s, against 9.15 s by hand.

A slide is not a fall. The controller holds the player throughout, so jump-and-landing receives no landing to grade and there is no damage. Hands do not get burned; the reference game has no such cost.

Look ahead 0.60 m below the feet on each step. If a person, closed hatch or object is in the volume, brake to a stop above it. The braking distance is 0.510 m, so at least 0.09 m remains. If something enters inside that distance, the body sweep stops the player at contact. The hold then calls `impulseAt(handle, point, impulse)` on the other body. That takes newton-seconds, so multiply the contact speed, never more than 3.50 m/s, by the lighter of the two masses. The player keeps the grip.

### Letting go

Space releases both hands on the same step. From rest or a climb the body starts at zero speed; from a slide it keeps its present downward speed. The press is consumed, and the held jump is ignored until Space is let up. Without that, a held Space with a direction would start a mantle on the next airborne step. The height at release becomes `launchY`, and jump-and-landing grades the fall. Dropping from 2.273 m closes at 8.47 m/s but is under the 3 m limit, so it gives a crouch. Dropping 4.497 m closes at 11.92 m/s and gives a hard landing. In the air the player cannot grab the ladder again, because every mount needs a surface or water. This is chosen so that letting go always means letting go.

### Timeline of one climb

| Moment | What happens | Who can see it |
|---|---|---|
| Press or walk in | All conditions are tested on that physics step. Refusal leaves normal movement untouched | Nobody |
| Accepted | The site is reserved, the hold starts and entry is final. `mounted` is sent | Activity state, camera, other climbers |
| 0 to 0.35 s | Space, a knockdown or a lost ladder can still release the player from the present position. Up and down keys are remembered | |
| Moving | Input is read on each physics step. Each limb contact is sent once to `on` listeners | Sound. Not perception, which has no rung sound kind |
| Key released | The body stops in 0.10 s and limbs settle by 0.18 s | |
| Exit accepted | The exit is final. Only a knockdown, death, arrest or lost ladder interrupts it | |
| Exit ends | The hold ends, `left` is sent and the site is free | All |

Space pressed in the last 0.15 s of a top exit becomes an ordinary jump when the hold ends. Earlier presses during the exit are dropped. The 0.15 s is chosen to match a natural early press.

### Sound

Each foot contact plays one short impact in the ladder's material: steel, aluminum or wood, or a wet version. At 0.50 m/s there are 0.50 / 0.300 = 1.67 contacts a second and at 0.90 m/s there are 3.0. Hands play a quieter grip at 0.35 of that level. A slide plays one friction sound whose level and pitch follow speed, starting within 0.05 s and ending within 0.05 s of the stop, then one landing impact. The game has no metal, wood or friction contact sound today, so this item's recipe makes them all, the friction from filtered noise. No sound continues while the player is still.

### Pool ladders

`src/aquatics.ts` draws each PAC ladder with two curved rails and one tread centred 0.121 m above the deck reference, and nothing below the water. The pool itself is a solid block until `surface-swimming` opens it. Extend the drawn model with three treads at −0.179, −0.479 and −0.779 m, each 0.584 × 0.057 × 0.137 m like the existing one, and continue the two water-side posts down to −0.900 m. The pool deck is at 1.485 m and its bed at −0.052 m, so the posts stop 0.637 m above the bed.

A swimmer's feet float at 0.258 m, so the climb is 1.485 − 0.258 = 1.227 m. The lowest tread is at 0.706 m, 0.448 m above the feet, just inside the 0.450 m foot reach. The climb takes 1.227 / 0.50 + 0.06 = 2.51 s, then 0.60 s to leave. Near the top the hands move to the arch, 1.039 m above the deck, instead of the rail ends.

The clear width between rails is 0.576 m minus the 0.056 m tube, and the body is 0.580 m wide. The hold's body sweep ignores the held ladder, so only a climber can pass between the rails. `surface-swimming` keeps today's solid block at each ladder, 0.644 × 0.737 m. Milestone 6 replaces it with two side boxes 0.056 m wide at u = ±0.288, from v = 4.597 to 5.341 m, so the way out is open.

The rung line is at v = 4.619 m and the exit ends at 5.569 m, past the outer posts at 5.313 m. Those posts hold a walking body at v ≥ 5.448 m, 0.829 m from the rung line, so the usual top distances cannot be met. For a pool ladder, measure them from the exit end instead: E works within 0.80 m of it, and walking in works within 0.25 m of it, moving within 45° of the pool. S descends until the feet reach 0.258 m, where swimming takes over. There is no slide, because the rails are curved and short.

This applies to the two main pool ladders at u = 28.527 and 49.528 m. The third stands on the small tank, which stays solid and closed, so it has no action.

### Playground tower

The tower at (893.36, 315.68) has a ladder of eight steps, 0.252 m apart in height and 0.140 m in depth. That is 0.288 m along a pitch of 60.9°. The tower's base is the ground height at its centre, −0.504 m, so the lower deck, 2.130 m above it, is at 1.626 m. The ground at the ladder's foot is about −0.43 m. Climbing 2.056 m takes 2.056 / 0.437 + 0.06 = 4.77 s. The last tread's top is 1.989 m above the base, so the final step is 0.142 m. The slide move is refused below 70°, so Shift descends at 0.90 m/s. Hands use the side rails at ±0.521 m, then the upper red handrails for the last two steps.

Three outdoor boxes make the tower solid today: the tower, the ladder and the slide. Replace the first two in `playTower` with four posts, the slatted sides and the top, keeping every drawn part where it is. `Bounds.box` makes walls only and never a floor, so the lower deck must be a static `physics-and-ragdoll` body with its top at 1.626 m; the controller's `floorAt` stands on such bodies. No new `Bounds.box` may be both at least 0.65 m square and 0.48 to 2.4 m high, because the present mantle would treat it as a ledge. Keep the slide's box; `playground-play` opens that. The deck's ladder side is open for 1.357 m between slats, and headroom under the upper deck is 2.07 m, enough for a 1.74 m body. No route is offered to the upper deck.

### Painter's and household ladders

Use `portable(id, pose, setting)` for geometry. The player climbs a step ladder to the second tread from the top and an extension ladder in one of two ways:

- **Onto a walkable roof** registered by `routes(roofId)`, the normal top exit applies. The rails extend 0.914 m past the support, which is enough for the hands.
- **Against a pitched or unregistered roof**, the climb stops when the feet are 0.60 m below the support. The player's eyes, 1.58 m above the feet, are then 0.98 m above the eave. The 0.60 m is chosen to keep the waist at the support and hands on the rails.

Extension ladders allow slides at 75.5°. Step ladders do not. A climber's weight does not move a ladder placed within its owner's limits. If something else moves it 0.05 m or 5°, the ladders spec releases the climber with the ladder's velocity.

**Ladders residents leave out.** No other item places these, so this one does. A household qualifies when it owns a ladder under the tools spec and its home is a mapped house. On each qualifying day, draw once for each ladder with the seed `<date>/<home id>/<unit id>`:

- Days run from 1 May to 31 October. The day needs no rain from 08:00 to 20:00 and wind under 10 m/s, the tools spec's limits for ladder work. `weather-system` can answer this in advance through `effectiveTotals(from, through, …)` and `effectiveAt`.
- An extension ladder is out with probability 0.040 and a step ladder with 0.020. Both are chosen to give a few sightings on a long walk, not one on every street.
- It appears at 08:00 plus a uniform 0 to 180 minutes and is put away at 17:00 plus 0 to 180 minutes. If rain starts, it goes in within 20 minutes.
- An extension ladder leans on a side or rear wall that has a level eave, 2.657 to 5.312 m above the ground at the ladder's foot. Never use the wall holding the block's `city.front` point, or a gable end. Put it at the midpoint of the widest gap between windows and doors, taking the first in footprint order if two are equal. It needs 1.50 m clear in front. A step ladder stands open within 2.0 m of the same wall on ground within 3° of level.
- Ladders stay at least 60 m apart. If two compete, the lower draw wins.

It is the household's own Inventory unit, moved from its storage place, never a copy. Each Inventory commit rebuilds the whole graph and calls every listener at once, so move all of a day's ladders in one commit, using revisions read just before it. If it is refused as stale, read again and retry once. It appears or leaves only when no player is within 60 m or it is outside the view, unless the resident is seen carrying it. Taking it is theft under the inventory rules. Climbing it is not an offence. The ladders item, not this one, sends perception one event for a climber above 2.2 m, and nothing reacts to it today.

### Fire escapes

The fire escapes in the ladders spec are stairs of at most 37.55°, walked with ordinary movement, no climb state and no E prompt. Any part published with rungs is an ordinary climb site. This item generates none.

## States and edge cases

- **States.** Free, mounting, holding, climbing, sliding, braking, leaving at the top, leaving at the bottom and released. Every state can go to released.
- **Hit.** The game has only full falls today and no stumble. When an owner adds one, a stumble keeps the grip and stops movement for its own duration, at most 0.40 s, a chosen cap. A knockdown, death or arrest releases the hold. The next owner gets the exact position and velocity.
- **Occupied.** One climber uses a run. A player who tries to mount an occupied run does not mount and keeps normal movement. A person waiting stands 0.80 m away.
- **Blocked.** The body stops at the last clear height and the hands stay on. It moves again on the first clear step while the key is held.
- **Moving or broken ladder.** If its revision changes and the frame moved less than 0.05 m and 5°, start a new pose layer and keep the height. Otherwise release. If a rung above the player is destroyed, the climb ends at the highest rung with an unbroken line below it.
- **Two-run ladders.** The player leaves a run onto the platform, walks 0.900 m across and mounts the next. A slide always ends at the platform.
- **Closed hatch.** The climb stops with 0.05 m of headroom. E opens the hatch through `openHatch`. The climb can go on when the cover reaches 90°.
- **Pause, menus and focus.** Pause freezes the state. A menu or lost window focus clears held keys, so the player stops and holds on. A slide brakes to a stop.
- **Fast travel and custody.** They end the hold through activity state, with no fall.
- **Reload.** The ladders spec saves site ID, run and height. This provider supplies those values and restores the player at rest. A slide, mount or exit is saved as a hold at the present height. If the site is missing, the ladders spec places the player at the foot. For a pool ladder, call `resume` in the water instead.
- **Daily ladder removed on reload.** Its draw depends on date, so it is the same after a reload on that day. If the date has changed, the player starts on the ground at its foot.
- **Part of the item fails.** An error thrown in any feature's `setup` stops every feature and the map. An error in `update` releases this item and those that require it. So `setup` must catch its own failures: refuse a bad site alone, and load sounds and the pose clip after `setup` returns. If one fails, the climb still works with the solved limbs and no sound, and one error is logged. The ladders hold calls the provider inside a `try`. If it throws, release the player to the nearest clear foot, unregister the provider and let the supplied climber return.
- **Late results.** Every hold carries a site revision and a session number. Results with an older number are ignored. Stopping the item removes the provider, layers, offers, sounds, daily ladders and pool or tower collision in that order, and restores the old solid boxes. Starting it again gives the same state.
- **Weather, time and season.** Fixed ladders work at all times. Wet and frosty ladders change sound only. Playground ladders keep working in winter.
- **Low frame rate.** Movement and phase use the 1/120 s physics steps, so 30 and 120 frames per second give the same positions. Send every contact passed in a frame, in order.
- **Third person's view.** The camera keeps its normal rules and follows the solved body. Nothing here turns the view.

## Interfaces

Code belongs in `src/things/ladder-climbing/`, recipes in `tools/things/ladder-climbing/` and assets in `public/assets/things/ladder-climbing/`. Register through feature modules with `requires` naming only built features.

### Provides

- `provider`, passed once to `useClimber`. It holds the mount tests, motion and pose.
- `tryMount(siteId, actor, from)`, where `from` is `foot`, `top` or `water`. It returns accepted or a named reason.
- `state(actor)`: site, run, height, speed, state and phase, frozen.
- `on(listener)`: `mounted`, `contact` (limb, point, material, speed), `slideStarted`, `slideEnded`, `letGo`, `left` (top, bottom, platform or water) and `refused`. Listener errors are logged and do not stop the rest.
- `drive(actor, siteId, {to, speed})`: moves a resident by the same rules. It returns a handle with `stop()`. No resident uses it until another item asks.
- `poseClimber(person, sample)`: the same limbs for any person.
- `addSite(geometry)` and its remover, for sites whose owner is not `ladders-and-fire-escapes`: pools, playgrounds and daily ladders.
- `solveRungs(line, h)`: the hand and foot targets, as a pure function.

### For items that depend on this one

- **`playground-play`** adds climbing frames with `addSite`, reuses `solveRungs` for monkey bars and owns the sideways movement. It opens the tower's slide.
- **`tower-cranes`** supplies runs of at most 9.0 m with rest platforms. There is no height limit or tiredness here. The mast's sway arrives as a moving frame; it must be passed as the ladder's own frame so that it does not trip the 0.05 m release.
- **`scaffolding`** takes over the lift ladders by stable ID. When a bay falls it removes the site, which releases the climber with the bay's velocity.
- **`water-entry-and-exit`** decides where a swimmer tries to leave and then calls `tryMount(id, player, 'water')`. This item decides everything from the first hand contact until `left`. Until that item exists, this one registers `offerExit` and answers only within 0.80 m of a pool ladder. Every other edge falls through to the simple climb.

### Uses

| Owner | What is used | If it is not there |
|---|---|---|
| `ladders-and-fire-escapes`, spec only | `sites`, `geometry`, `portable`, `useClimber`, `openHatch`, `onChange`, controller `hold`, the `climbing` report for a hold, `routes` | It is a dependency. Milestones 1 and 2 need its milestone 1, milestone 3 its milestones 2, 4 and 5, milestone 4 its milestone 5, and milestone 7 its milestones 3 and 6 |
| `traversal-markup`, no spec | the declaration of a climbable ladder, with the geometry fields above | use `addSite` and the ladders spec's `sites` directly; when markup arrives, one adapter maps it to `addSite` |
| `character-animation`, built | `playLayer`, `setTargets`, `stopLayer`, `reach`, `owns` | required |
| `interaction-arbitration`, built | `register`, an offer at priority 140 | required |
| `player-activity-state`, built | the `climbing` state, set today only by a mantle, and the new owner rule | required |
| `surface-swimming`, spec only | the open pool, `read`, `resume`, `offerExit` | pool ladders stay solid in the world; check 14 uses a test basin |
| `tools-and-yard-equipment`, spec only | ladder units, owners and placement limits | place none in the world; checks use test ladders with its dimensions |
| `held-props-and-grips`, built | `release(token, {actor, slot}, 'stow', minute)`; it has no method called stow | required. If the release is refused, refuse the mount |
| `localized-text-system`, built | English and French messages for both labels | required |
| `weather-system`, `inventory-and-ownership`, `resident-model`, built | the day's rain and wind, ladder units, household homes | required from milestone 4 |
| `player-controller`, `physics-and-ragdoll`, `jump-and-landing`, `audio-system`, `save-state`, built | the step, contact, fall grading, sound and storage | required |

Priority 140 is chosen to sit above sitting at 120 and inspecting at 130, and below service at 150. The offer's label is "Climb" from the foot and "Climb down" from the top.

### Changes to existing code

- **`src/things/character-animation/layers.ts`:** a layer carries bone rotations and hand targets only. Add optional foot targets, a hip offset and a whole-body lean. Solve the feet with the present `reach` limits after the hands. A layer that supplies none must give exactly today's result, so its current tests must still pass. Play one looping `held` layer for the hold. Pass both hands on every call, because a dropped side stops the layer as `missing`. Keep the target's `revision` fixed for the whole hold, because a change stops it as `stale`; when the ladder is rebuilt, start a new layer. The hand `sweep` must ignore the held ladder, or the result is not `fit` and the layer stops.
- **`src/things/character-animation/feet.ts`:** it releases the feet and allows the airborne pose when the body is not grounded. Skip both during a ladder hold.
- **`src/life.ts`:** its mantle pose runs only when `p.mantle` is set. The hold never sets it, so nothing needs skipping. Hide the foot shade and the player's round shadow during a hold, as for a mantle.
- **`src/main.ts`:** each step also runs `separate` for nearby people and `recovery.step`, and both can move the player. Skip both during a hold. The height snap is already exempted by the ladders spec. A full fall resets the controller, so it must end the hold first.
- **`src/things/player-activity-state/index.ts`, `src/input.ts` and arbitration's `live.ts`:** the permission change under Keys on the ladder.
- **`src/sound.ts`:** `floorType` knows only carpet, tile, asphalt, grass and paving. Rung contacts do not use it; register this item's own sounds with `AudioService.register`.
- **`src/aquatics.ts`:** extend `ladder()` and replace the main pool ladder blocks, as described above. It is private to that file and draws only the three PAC ladders; `src/pac.ts` calls `natatorium`. Leave the third drawn as it is.
- **`src/park-play.ts`:** split the tower and ladder boxes in `playTower`. Boxes are added there while the map is built, before this item starts, so keep the barriers they return. `Bounds` has no remove method, but every test skips a barrier marked `breached`. Add the new pieces breached; once the deck body is confirmed, swap the marks in one step. To undo, swap them back.
- **The supplied climber** stays in the ladders item as the fallback. `useClimber` switches only when no ladder is occupied. Its capture checks must still pass with this provider active. The one difference is Shift with down, which now slides instead of descending at 0.90 m/s.

When rules overlap, the ladders spec decides whether a site may be used, this item decides movement and pose while a hand is on it, and jump-and-landing decides the result of a fall. A ladder wins over a mantle while the player is on the ground. Space in the air near a ledge remains a mantle.

## Coverage

| Kind | Number on the present map | Source |
|---|---|---|
| Fixed roof ladders | at most 89 on lower roofs, plus the Valley Blades pilot | Ladders spec |
| Ladders below hatches | at most 157, only where a shaft exists below | Ladders spec |
| Mathematics 4 scaffold lifts | two scaffolds of ten decks | Ladders spec |
| Ladder-form fire escape parts | none; up to five walkable escapes | Ladders spec |
| PAC pool ladders | two working, one inactive | `src/aquatics.ts` |
| Playground tower ladder | one | `src/park-play.ts` |
| Drawn ladder on the Engineering 7 roof screen, 21 rungs 0.276 m apart | none working: no collision and no route to that roof. The ladders item may publish it later | `src/eng-shell.ts` |
| Household ladders left out | about 17 on a qualifying day before spacing and wall limits | Calculation below |

A script written for this spec read `campus.json` on 24 December 2026. It found 894 blocks of kind `house`, `detached` or `semidetached_house`. Of the 867 with a roof form, 571 have eaves between 2.657 and 5.312 m above their base, 5 are lower and 291 are higher. The tools spec's household draw gives 201 extension ladders and 695 step ladders per 1,000 households. Assuming one household to each house, the expected numbers are 894 × 0.201 × 0.040 × 571/867 = 4.7 extension ladders and 894 × 0.695 × 0.020 = 12.4 step ladders. The milestone script must count the real households and print its own result.

Waterloo has 83 city playgrounds and Kitchener 340. Their ladders come through `playground-equipment` and `playground-play`, and backyard ones through `backyard-features`, all by `addSite`. Kitchener uses the same rules when the map reaches it.

## Art direction

Most ladders belong to other items. This item draws only the added pool treads and posts, and supplies the body's motion.

- **Pool parts.** Use the present navy tread colour 0x273442 and rail colour 0x929b9d with the material library's `metals` family. Tread edges have a 4 mm radius and a raised grip pattern in the normal map. Posts end in black rubber caps 40 mm long. Add slight dulling at the water line. There is no text.
- **Budget.** Each working ladder gains at most 400 triangles. Two make 800, added to the pool's present batch with no new draw call or texture. There is one level of detail, so no reduced version exists to compare.
- **Motion.** Fingers wrap the rail with the thumb opposite. The shoulder leads each reach by about 0.05 of a cycle. The hips shift 0.02 m toward the planted foot. Clothing and hair use their normal systems. The motion is our own and copies no captured animation.
- **Cost.** Chosen limits, not measured. The player's climb takes at most 0.10 ms of CPU per frame at the 95th percentile. Each resident climber takes at most 0.08 ms, with at most four at once. Daily ladder placement takes at most 2 ms once per day and nothing per frame.
- **Reference.** Render the pool ladder beside the approved campus bench in the asset review rig, and match its edge finish and roughness detail.

### Timings to confirm

In milestone 1, count these from GTA V footage at a known frame rate and record the video, timestamp and frames: first movement to feet on the ladder, one full two-rung cycle at each speed, last rung to standing at the top, slide start to full speed, and slide brake to standing. If one differs from the value here by more than 20%, report both numbers and keep the value here. The wishlist sets 0.50 m/s.

## Milestones

```json
[
  {
    "title": "Hand over hand on the University Shops ladder",
    "goal": "Register the climber provider, mounting from foot and top, both climbing speeds, key rules, the height-driven pose with foot targets, and both exits, so hands and feet stay on the drawn ladder all the way up and down."
  },
  {
    "title": "Slide, let go and interruptions",
    "goal": "Add the rail slide with its brake and soft landing, letting go, hits, blocked paths, touch control and all contact and friction sounds."
  },
  {
    "title": "Caged runs, platforms, scaffolds and hatches",
    "goal": "Prove the same action on the two-run Valley Blades ladder, the Mathematics 4 scaffold lifts and a hatch, with no limb or body passing through a cage."
  },
  {
    "title": "Household ladders and painter's ladders left out",
    "goal": "Climb placed step and extension ladders with the correct stopping height, and add the seeded daily rule that leaves a resident's own ladder against their house."
  },
  {
    "title": "Playground tower ladder",
    "goal": "Open the solid playground tower so its steep ladder and lower deck can be used, with the pose leaning to match the slope."
  },
  {
    "title": "Pool ladders",
    "goal": "Add the missing underwater treads, open the two main PAC pool ladders and hand the player between swimming and climbing in both directions."
  },
  {
    "title": "Every ladder on the map, reload and cost",
    "goal": "Test every registered site by script, restore a climber after reload, provide the resident interface, recover from failures and meet the frame budget."
  }
]
```

## Acceptance checks

These checks were worked out from code and data. None has been run. Unless stated, use the case fields `when: 2026-10-14T12:00:00-04:00`, `sky: Overcast`, `seed: 12345`, `device: desktop`, `level: ground` and a 1920 × 1080 viewport. Cameras are fixed at 56° vertical. A case cannot set temperature or dryness. The harness steps 1/60 s ticks, each with two 1/120 s physics steps. Poses are x, y, z in metres. Yaw is `atan2(eye.x − target.x, eye.z − target.z)`. Pitch is `atan2(eye.y − target.y, horizontal distance)`, and positive looks down.

**Shared setup.** No ladder, adapter or case exists today, and every check also needs the dependencies its milestone lists. Milestone 1 adds `registerCapture('ladder-climbing', …)`. Each case waits for `game`, `fonts`, `terrain`, `pose` and `ladder-climbing/ready`, which resolves when the site, its collision and the provider are ready. The harness settles the player on the ground first and holds no height, so a start on a ladder, roof or in water is made inside `ready()`. It must stay within 0.1 m sideways of the case pose, or the harness throws. `prepare()` places test bodies and forces a daily draw; `dispose()` removes them. `observe()` runs once per 1/60 s tick, so buffer each physics step's body height, state, limb errors and events between calls. Take the state from this item, because the harness label shows climbing only for a mantle. Release every input before the last tick. Recording cameras are separate from the player's camera.

1. **Milestone 1, normal view, climbing up.** Start with the feet at (319.700, 7.853, −312.715), facing (0.4765, 0.8792). Record from (321.155, 8.844, −316.849) to (320.413, 10.505, −311.399), yaw 3.006 and pitch −0.293, and from the player camera. Hold W for 720 ticks. The player starts 1.497 m from the rung line and mounts at 0.60 m without E. Allowing 0.75 s to walk 0.897 m, 0.35 s to mount, 4.545 / 0.50 + 0.06 = 9.15 s to climb and 0.60 s to leave, they stand on the roof by 10.85 s, tick 651, at 12.665 ± 0.010 m. Feet land on rungs 1 to 14, counting from 0, in order, which is 14 contacts after the mount. Left and right alternate. Every planted hand and foot is within 0.005 m of its target. The player walks on while W is held.

2. **Milestone 1, wide view, hurried climb and descent.** Record from (302.647, 7.762, −320.931) to (320.413, 10.400, −311.399), yaw −2.063 and pitch −0.130. Repeat check 1 with W for the walk, adding Shift one tick after the `mounted` tick that check 1 recorded, because case inputs have fixed ticks. The climb takes 4.545 / 0.90 + 0.06 = 5.11 ± 0.05 s. Release all keys on the roof, face the gap and walk out through it with W held. The top mount takes 0.80 s and the player keeps descending with W still held. Release W, then hold S to the ground. The body never moves up during the descent.

3. **Milestone 1, edge cases.** (a) At 2.0 m up, turn the camera 180° and hold W; the player still climbs. (b) Release W; the body stops within 0.025 ± 0.005 m, and by 0.18 s both feet share one rung and both hands hold. (c) Hold W and S together; height stays constant. (d) Walk past the ladder parallel to the wall, 0.70 m from the rung line; nothing mounts. (e) Approach the top gap at 5.8 m/s; the player does not mount and falls. (f) Descend with S and the camera turned to face away from the wall, and keep S held for 2 s after the ground; the player does not remount. (g) Hold a long two-handed test item; both ways in are refused and the player can walk away. (h) The harness only steps at 1/60 s, so use a Node test: drive the controller and hold through check 1's climb with frames of 1/30 and 1/120 s; heights at equal physics steps are identical.

4. **Milestone 1, pose limits.** Call `solveRungs` at 1 mm steps from the ground to the landing for spacings of 0.200, 0.252, 0.300, 0.3048 and 0.360 m, upward and then downward. The two directions return the same targets. No leg exceeds 0.830 m and no arm exceeds 0.576 m. One hand and one foot are always planted. For the 0.300 m ladder, three or more limbs are planted for 0.366 ± 0.005 of a full cycle. Sites at 59.9° pitch, 0.199 m and 0.361 m spacing are refused; 60.0°, 0.200 m and 0.360 m are accepted. All existing `character-animation` tests pass.

5. **Milestone 2, normal view, full slide.** Use check 1's camera. The adapter places the player at rest on the ladder with feet at 12.665 m. Press S and Shift together at tick 0 and hold. Contact with the ground comes at 1.74 ± 0.03 s. Peak speed is 3.50 ± 0.02 m/s and contact speed is 1.50 ± 0.05 m/s. No hard landing, crouch grade or damage is reported. Hands stay on the rails within 0.005 m sideways and the feet stay outside them. One friction sound runs and ends within 0.05 s.

6. **Milestone 2, wide view, brake.** Use check 2's camera and the same start. Hold S and Shift for 60 ticks, then release both. At 1.00 s the slide has covered 1.021 + 3.50 × (1.00 − 0.683) = 2.13 m. It stops after another 0.510 m, at 12.665 − 2.64 = 10.02 ± 0.04 m, and by 0.45 s after release both feet are on a rung.

7. **Milestone 2, edge cases.** (a) Place a standing test person at the foot, reaching 1.74 m above the ground, and slide; the player stops above the head without touching it. (b) Insert a 40 kg test box 0.20 m below the feet at full speed; both bodies react, the player keeps the grip, and contact speed is at most 3.50 m/s. (c) At rest with feet 0.99 m and then 1.01 m above the foot, press S and Shift; the first descends at 0.90 m/s and the second slides. (d) Press Space 2.273 m above the ground; the player falls from rest, reaches about 8.47 m/s and lands in a crouch with no jump. (e) Have the adapter send the hold a stumble, because the game has none, then start a real fall through `physics-and-ragdoll`; the first keeps the grip and the second releases at the same position. (f) Repeat checks 1 and 5 with `device: phone` and touch inputs on the stick, past 0.91 of its travel for check 5; climbing and sliding times match within one tick.

8. **Milestone 3, normal and wide views, tall ladder.** Start at (−188.555, 12.542, −1101.832) at Valley Blades. Record from (−191.240, 14.174, −1097.176) to (−188.232, 16.000, −1101.991), yaw −0.558 and pitch −0.311, and wide from (−208.778, 13.488, −1085.242) to (−188.232, 18.000, −1101.991), yaw −0.887 and pitch −0.169. Climb run 1, walk across the platform and climb run 2 to 23.100 ± 0.010 m. Pure climbing takes 10.558 / 0.50 + 0.12 = 21.24 s. Neither the body nor any solved elbow or knee meets a cage hoop. Slide back down. The slide on run 2 ends on the platform at 18.000 m, and run 1 needs a new mount.

9. **Milestone 3, edge cases.** On the first Mathematics 4 scaffold, climb the first three lifts of 2.142 m; each takes 2.142 / 0.50 + 0.06 = 4.34 s once mounted, and the head clears every deck opening. In the ladders spec's 9.6 m hatch fixture, hold W below the closed cover; the player stops with 0.05 m of headroom, E opens it in 1.2 s, and the climb then goes on. Put a second test climber on the run; the player cannot mount and keeps normal movement.

10. **Milestone 4, normal and wide views, painter's ladder.** Use house 219955600, number 114. Its front wall, with the door and garage, faces (0.4788, 0.8779) and must be refused. The rear wall is 13.18 m long and drawn with three window bays, one at its midpoint. The placement rule must choose the first gap between them, at (512.994, −686.567), facing out along (−0.4788, −0.8779). The eave is at 15.830 m and the surveyed ground at the ladder's foot at 11.210 m, 4.620 m lower. The ladder needs 0.914 + 4.620 / sin 75.5° = 5.686 m, so it is set to 5.792 m, with its base 1.195 m from the wall. Record from (512.276, 12.650, −694.149) to (512.994, 14.210, −686.567), yaw −3.047 and pitch −0.202, and wide from (505.333, 12.487, −700.613) to the same target, yaw −2.642 and pitch −0.107. Start at (511.557, 11.092, −689.201), facing the wall, and hold W. The feet stop 0.60 m below the eave, 4.020 m up, after 4.020 / sin 75.5° / 0.50 + 0.06 = 8.36 s of climbing. The body does not touch the roof.

11. **Milestone 4, edge cases.** Lean a 5.792 m extension ladder on the University Shops roof, 2 m from the fixed one. The climb of 4.497 / sin 75.5° = 4.645 m ends with a normal step onto the deck. On a step ladder the player stops at the second tread from the top, and Shift with S does not slide. Slide the leaning ladder's base 0.04 m, then 0.06 m; the player stays on, then is released. Run the daily draw twice with `when` on 15 July 2026 and `sky: Clear`, which the harness holds all day, and get identical ladders. Run it for 15 January, and for 15 July with `sky: Rain`, and get none. No two are closer than 60 m, and the household's unit count does not change.

12. **Milestone 5, normal and wide views, tower.** Start with the feet at (893.337, −0.393, 311.880), facing the tower. Record from (895.526, 1.303, 310.067) to (893.350, 0.696, 313.900), yaw 2.625 and pitch 0.137, then from (902.282, 2.305, 302.626) to (893.360, 1.696, 315.000), yaw 2.517 and pitch 0.040. Hold W for 540 ticks. The player walks in, mounts and stands on the lower deck at 1.626 ± 0.010 m by 9 s. Pure climbing takes 4.77 ± 0.10 s. The body leans 29.1 ± 1° and every foot meets a step. The tower's drawn parts match their positions before the change.

13. **Milestone 5, edge cases.** Shift with S on the tower descends at 0.90 m/s and never slides. A test person at the top of the ladder stops the exit, and it completes when they move. The posts, slats and tube slide still block the player from outside. The wooden climber at (636.45, 532.44) offers nothing and stays solid. Have the adapter make the deck body's registration fail; the old boxes still block, one error is logged and the game keeps running.

14. **Milestone 6, normal and wide views, pool.** Today the pool is solid and only Silver Lake can be swum. Once `surface-swimming` is built, use the PAC main pool with `level: '1'`. In `ready()`, call its `resume` at (−318.445, −292.801), 2.0 m from the ladder. Record from (−312.965, 3.145, −294.366) to (−316.530, 1.700, −292.226), yaw 2.111 and pitch 0.335, and wide from (−309.595, 3.145, −300.037) to the same target, yaw 2.416 and pitch 0.137. Hold W toward the ladder. After the mount the feet rise from 0.258 to 1.485 m in 2.51 ± 0.05 s and end near (−315.601, −291.948). `swimEnded` fires once. If swimming is not built, use a test basin with the same levels and ladder, start the player at the water mount point, record from the same camera offsets, and report that the real pool remains closed.

15. **Milestone 6, edge cases.** Mount from the deck at the exit end, once by walking and once with E, and hold S; at 0.258 m the player is swimming, or in the test basin the `left` event says `water`. Try to walk between the rails without mounting; the posts stop the player. Block the deck exit with a test person; the player waits at the top without falling. The third ladder, on the small tank, offers nothing. Compare the pool ladder with the campus bench in the asset review rig; the added parts are at most 400 triangles for each ladder.

16. **Milestone 7, every site, normal and wide views.** A script mounts, climbs and leaves every registered site from foot to top and back, and prints the number by kind. Every site passes or has a named refusal. No planted limb misses by more than 0.005 m and no body sweep overlaps a solid. Capture ten sites chosen by seed 12345 from the player camera, and each again from 20 m out along its facing direction. On the 189 Albert Street fire escape, walk to floor 4 at 17.1675 m; the climb state never appears.

17. **Milestone 7, reload and failure.** A page reload aborts a harness take, so run the two reloads in a separate browser script that keeps the stored save. Save while 2.0 m up the University Shops ladder and reload; the player holds the same height within 0.010 m, at rest. Save in the middle of a slide and reload; the player is at rest at that height. Make the sound request fail; climbing works in silence with one logged error. Make the provider throw 2.0 m up; the player is placed at the foot, the supplied climber returns and every other feature keeps running. Use `drive` to send a test resident up and down; its limb errors meet the same limit.

18. **Milestone 7, performance.** The harness draws in software, so use the live game, not a take. These limits are chosen and nothing has been measured. On Ralph at 1920 × 1080, first record the standing baseline, then repeat check 1's view for 60 s after loading, alternating 10 s runs of the player climbing and the player standing still at the foot. At the 95th percentile, climbing adds at most 0.10 ms of CPU time per frame. Four driven residents climbing add at most 0.32 ms. Climbing up and down 50 times raises retained memory by at most 1 MB. Report the standing runs as the baseline.

## Out of scope

- Ladder, cage, hatch, scaffold and fire escape models, their placement and roof surfaces belong to `ladders-and-fire-escapes`.
- Portable ladder models, carrying and placing them by hand belong to `tools-and-yard-equipment`. This item only decides when a resident has left one out.
- Monkey bars, rope climbers, climbing frames and slides belong to `playground-play`.
- Swimming, pool edges, stairs and docks belong to `surface-swimming` and `water-entry-and-exit`.
- Ledges and mantles belong to `ledge-grab-and-mantle`, hanging sideways to `ledge-hang-and-shimmy` and trees to `tree-climbing`.
- Reactions of police, owners and bystanders to a climber belong to the perception and law owners.
- Residents choosing to climb as part of a job belongs to the items for those jobs, through `drive`.
