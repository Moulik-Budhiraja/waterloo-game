# Walk, jog, run and sprint gaits with starts, stops and turns

## Summary

The player walks at 1.4 m/s, jogs at 3.0 m/s, runs at 5.8 m/s and sprints at 7.0 m/s, and an analog stick or the touch stick gives every speed in between. Each speed has its own stride length, step rate and ground contact time, taken from published gait measurements. Starting, stopping, reversing, turning on the spot, strafing and backpedalling each have their own footwork. On stairs the player takes one tread at a time when walking or jogging and when going down, and two treads at a time when running or sprinting up. A shoe that is on the ground stays on its spot until it lifts. None of the footwork delays the player.

## References

No footage was timed for this draft. The counts from the GTA V clips come from the dependency specs. Every feel value with no measured source is marked "chosen", and a person with the running game must confirm it.

* [Lower-limb muscular strategies for increasing running speed](https://paulogentil.com/pdf/Lower-Limb%20Muscular%20Strategies%20for%20Increasing%20Running%20Speed.pdf), Schache, Dorn and others, JOSPT 44(10), October 2014. Stride length is 1.62 m at 2.06 m/s and 2.65 m at 3.48 m/s, then grows 30% by 5.03 m/s and a further 18% by 6.97 m/s. Stance is about 41% of the cycle when jogging and 24% when sprinting. People change from walking to running between 2.0 and 2.7 m/s. Take the stride curve and the changeover.
* [Preferred walking speed and step rate](https://pmc.ncbi.nlm.nih.gov/articles/PMC12404813/), read only through a search summary in December 2026 because the page refused access. It gives about 1.4 m/s at 115 to 120 steps per minute. Take the walk.
* [Backward walking](https://www.mdpi.com/2227-9032/10/12/2487), Healthcare 10(12):2487, 9 December 2022. Preferred backward walking is 0.99 m/s at 106.9 steps per minute with 59.3% stance. Fast backward walking is 1.45 m/s at 138.7 steps per minute with 54.7% stance. Take the backpedal.
* [Sideways walking](https://manojsrinivasan.org/webpages_for_papers/sidewayswalkingHandfordSrinivasan2013.html), Handford and Srinivasan, Biology Letters 10(1), 2014. The preferred sideways speed is 0.575 m/s. Take a strafe slower than a walk.
* [Standing turns](https://www.mdpi.com/2076-3417/12/11/5474), Applied Sciences 12(11):5474, 28 May 2022. A 90° turn takes 1.95 steps and 0.95 s. A 180° turn takes 3.25 steps and 2.31 s. Take the two steps per 90° and shorten the time for a game.
* [Climbing stairs one or two at a time](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0051213), PLoS ONE, 12 December 2012. Two treads per step is faster. Take the two-tread climb.
* [GTA V sprint controls](https://howtovideogame.com/gta-5-sprint/), undated, read December 2026, and a [GTA forum thread on walking with a keyboard](https://gtaforums.com/topic/784914-walking-with-keyboard/), read only through a search summary. On PC the W key walks, a tap of left Shift changes between walk and jog, and holding Shift sprints. Take the control scheme.
* [Fortnite player movement](https://dev.epicgames.com/documentation/en-us/fortnite/player-movements-in-fortnite-creative), undated, read December 2026. Holding left Shift sprints.
* [GTA V walk clip](https://tenor.com/view/lspd-walking-gta-v-video-game-grand-theft-auto-v-gif-17883189), 23 July 2020, 10 frames per second. Counted by the dependency spec: the shoe first moves at frame 5 and plants at frame 8, which is 0.30 s. The right shoe plants at frames 19 and 30, which is a 1.10 s cycle.
* [GTA V chase clip](https://tenor.com/view/gta-5-run-chase-gta-5-chase-car-gif-1207256326635991374), 31 May 2024. Counted by the dependency spec as a 0.34 s arm cycle.
* [Distance matching in Unreal Engine](https://dev.epicgames.com/documentation/unreal-engine/distance-matching-in-unreal-engine), undated, and [David Rosen's GDC 2014 talk](https://www.youtube.com/watch?v=LNidsMesxSE), which was not watched. Take the method of choosing the animation frame from the distance travelled or left to travel.

## Player experience

I press W and my character steps off at once, with the first shoe landing about 0.30 s later. He walks at the pace of the other people on the path. I tap Shift and he jogs until I tap again. When I hold Shift he drives into a sprint, his strides lengthen, his arms pump and his feet leave the ground between steps. In a tight bend he eases to a run.

When I let go he plants one shoe, brings the other beside it and stands still. When I reverse at a sprint he plants a foot, turns over it and drives away. When I hold the right mouse button he turns his chest to the crosshair, and A and D make him side-step without crossing his feet while S makes him step back toe first. If I stand still and swing the aim, his torso follows first and then his feet.

On stairs I see each shoe land flat on a tread. He goes down one tread at a time and sprints up two at a time. I hear one footstep for each shoe that lands.

A bad version waits for a start animation, skates, switches visibly between two canned gaits, snaps the body around in one frame, floats up a ramp drawn as stairs, or reaches sprint speed when Shift is only tapped.

## Behaviour and numbers

Speeds are metres per second along the walking surface, relative to the floor or deck, because that is how the controller measures them. On a slope the horizontal speed is the surface speed times the upward part of the floor normal. All motion advances on the existing 1/120 s physics steps, but input is read once per rendered frame, so a key time is exact only to one frame. North is negative z and yaw 0 faces north.

### Speeds and input

| Gait | Full speed | Source |
| --- | --- | --- |
| Walk | 1.4 m/s | Item |
| Jog | 3.0 m/s | Item |
| Run | 5.8 m/s | Item and the present run |
| Sprint | 7.0 m/s | Item |

**Acceleration.** Keep the player controller's 0.30 s start and 0.20 s stop, but base the starting rate on the target. Today a half stick uses the full rate and arrives in 0.15 s. With this change speed rises linearly and every target takes 0.30 s from rest. The rate is max(1.4, target) / 0.30 m/s² when speeding up. When slowing, it is the outgoing full speed / 0.20 m/s². A sprint therefore gains 23.33 m/s² and brakes at 35 m/s². It covers 7 × 0.30 / 2 = 1.05 m starting and 7 × 0.20 / 2 = 0.70 m stopping. A walk covers 0.21 m and 0.14 m. These rates come from the gait target before caps.

**Keyboard.**

1. A movement key alone targets the latched gait. The latch starts at walk.
2. When Shift goes down during movement, the target becomes 3.0 m/s, or stays there if already jogging, and speed rises at the sprint rate of 23.33 m/s².
3. If Shift is still down after 0.12 s, the target becomes 7.0 m/s. From rest the speed at 0.12 s is only 2.8 m/s, so a sprint from rest loses no time. From a walk the sprint arrives 0.12 + 4.0 / 23.33 = 0.291 s after the press.
4. If Shift is released within 0.20 s of its press, the latch switches between walk and jog. If it is released later, the latch keeps its old value. Both cases return to the latched gait.
5. The latch returns to walk when the body has been at rest for 1.0 s, and on `Controls.clear`.
6. Age the Shift timer in physics steps. If a press and its release fall inside one rendered frame, count it as a tap.

The 0.12 s, 0.20 s and 1.0 s limits are chosen. A 0.18 s tap from a walk peaks at 3.0 + 0.06 × 23.33 = 4.4 m/s and settles at 3.0 m/s. A Shift press while standing with no movement key changes nothing. If Shift is already held when movement starts, the press time is the moment movement starts.

**A run on the keyboard.** The keyboard has no run key and gives the 5.8 m/s run in bends. When the wanted direction has turned more than 15° within the last 0.25 s, a sprint targets 5.8 m/s. It targets 7.0 m/s again when the turn within the last 0.25 s falls below 10°. The 60°/s limit is chosen because a sprint at that turning rate needs 7 × 1.047 = 7.33 m/s² sideways, which is near the limit of a dry shoe. The rule applies to every sprint source. A change of more than 90° is a pivot and uses the pivot rule instead.

**Stick and touch.** Deflection is a fraction of the stick radius. The target speed is linear between these points.

| Deflection | Target speed |
| --- | --- |
| up to 0.075 | 0, and 0.10 m/s just above it |
| 0.45 | 1.4 m/s |
| 0.70 | 3.0 m/s |
| 0.91 | 5.8 m/s |
| 1.00 and beyond | 7.0 m/s |

The points are chosen and keep the present run threshold of 0.91. The run request stays true only above 0.91 or with Shift, so a stick at exactly 0.91 gets the ordinary jump. A target above 3.0 m/s also needs `permits('run')`, and without that permission `Controls.tick` clamps the deflection to 0.70. The target is zero whenever the forward and right inputs are both zero, because other features stop the player by zeroing those two. The touch Sprint button of `touch-hud-layout` exists and sets `Controls.sprint`, which already joins the run request without a Shift key. It targets 7.0 m/s at any deflection above 0.075 and never sets the latch. If any movement key is down, the keyboard rules decide the speed and the stick only adds to the direction.

**Limits.** The final target is the lowest of the gait target, `Walker.pace`, the surface coating cap, the aiming cap, the stair cap and every registered speed limit. A cap lowers the target and the body brakes to it. It never blocks the input. `Walker.pace` and a coating cap are different today, because `drive.ts` cuts the speed to them at once. No cap from this item may use them.

### Stride table

One cycle is two steps. Interpolate linearly between rows. Below 1.4 m/s, stride is 1.42 × √(speed / 1.4) and stance falls linearly from 0.66 at rest to 0.60.

| Speed m/s | Stride m | Stance share | Steps per minute | Contact s |
| --- | --- | --- | --- | --- |
| 0.7 | 1.004 | 0.630 | 83.7 | 0.904 |
| 1.4 | 1.42 | 0.600 | 118.3 | 0.609 |
| 2.0 | 1.70 | 0.570 | 141.2 | 0.484 |
| 2.7 | 2.08 | 0.394 | 155.8 | 0.304 |
| 3.0 | 2.30 | 0.387 | 156.5 | 0.297 |
| 3.5 | 2.66 | 0.374 | 157.9 | 0.284 |
| 5.0 | 3.43 | 0.337 | 174.9 | 0.231 |
| 5.8 | 3.69 | 0.318 | 188.6 | 0.202 |
| 7.0 | 4.06 | 0.288 | 206.9 | 0.167 |

Steps per minute are 120 × speed / stride and contact is stance × stride / speed. Strides from 3.5 to 7.0 m/s follow Schache. The rows from 2.0 to 3.0 m/s are chosen to join the walk to that curve. The stance shares are chosen between the published values and the present game's 0.318 at 5.8 m/s. Stance passes 0.5 at 2.28 m/s, so both feet leave the ground only above that speed. A planted shoe travels at most 1.175 m relative to the hips, at about 6.2 m/s, which is below today's 1.205 m. At zero speed the stride formula would divide zero by zero, so the cycle does not advance below 0.01 m/s.

The part of the planted travel in front of the hips is 0.44 up to 2.0 m/s and falls linearly to 0.37 at 5.8 m/s and above. Swing height, arm swing and torso lean come from the clips. Blend the walk, jog, run and sprint cycles by speed at a shared phase, so no gait change is a cut.

**Gait names.** Publish `idle` below 0.05 m/s. Change walk to jog at 2.35 m/s and back at 2.20 m/s. Change jog to run at 4.50 m/s and back at 4.30 m/s. Change run to sprint at 6.50 m/s and back at 6.30 m/s. The gaps are chosen. Names never affect the pose. The controller's own `readMotion().gait` still changes to `running` at 2.3 m/s, so it calls a jog running. Do not reuse it.

### Feet on the ground

1. When a shoe plants, store its ball or heel as a fixed point in the frame of the floor part it stands on.
2. Hold that point within 0.005 m until the shoe lifts. The limit comes from `character-animation`.
3. Lift the shoe at the end of its stance, or sooner if holding it would lower the hips by more than 0.13 m.
4. Aim the swinging shoe at the place where the body will be when it lands, using the present velocity and target. Keep updating until the last 0.06 s of the swing (chosen), then fix it.
5. Penetration stays within 0.002 m and swing clearance is at least 0.015 m, as in the dependency.

The cycle advances only by accepted distance divided by stride. If a wall stops the body, the legs stop. `Walker.phase` stays this plain cycle, because jumping and landing read it. The offset that times the first plant belongs to the planner.

### Starts

The body starts moving on the first physics step after the press. The foot that lies farther back along the travel direction swings first. If they are level, the right foot swings. Set the cycle offset so that the first plant falls at these times.

| Target m/s | First plant s | Cycle travelled by then | Body travel m |
| --- | --- | --- | --- |
| 1.4 | 0.30 | 0.197 | 0.210 |
| 3.0 | 0.27 | 0.244 | 0.365 |
| 5.8 | 0.24 | 0.262 | 0.557 |
| 7.0 | 0.22 | 0.247 | 0.565 |

The walk value matches the GTA V count. The others are chosen. Interpolate by target and use the walk row below 1.4 m/s.

From rest, the angle between the body and the wanted direction selects the start. Up to 45° uses a forward start. From 45° to 135° uses a 90° start, left or right. Above 135° uses a 180° start, turning toward the side with the smaller angle, and to the right at exactly 180°. Body heading follows the present easing of 16 per second with a cap of 11 rad/s at all times. Today that cap applies only briefly after some actions. With the cap a half turn needs at least π / 11 = 0.286 s.

### Stops

When the target becomes zero, the remaining distance is speed² / (2 × braking rate). The swinging shoe plants on the final resting footprint, and the other shoe closes beside it in a 0.25 s settle step (chosen). The resting shoes are 0.109 m either side of the body centre. A sprint stop plants at most one shoe while braking and one while settling. The body is still at 0.20 s and both shoes are still by 0.45 s. The settle step moves only the leg. Any movement or jump press cancels it on the next physics step.

### Reversals

The controller already brakes to zero and then accelerates when the wanted direction opposes the motion. Above 2.0 m/s this item plays a pivot over that motion. The timeline from the press, at any entry speed, is as follows.

| Time s | Event |
| --- | --- |
| 0.00 | Braking starts. Heading holds. |
| 0.08 | The next swinging shoe plants 0.25 × entry speed / 7 m past the stopping point, and at least 0.10 m past it. |
| 0.12 | Speed is 40% of entry. The body starts to turn about the ball of the planted shoe. |
| 0.20 | Speed is zero. Acceleration in the new direction starts. |
| 0.37 | The planted shoe lifts, or earlier if the hips would drop more than 0.13 m. |
| 0.40 | The turn ends. |
| 0.50 | Full speed in the new direction. |

The plant and turn times are chosen to fit the 0.20 s brake and the 0.30 s rise. Heading uses u = (time − 0.12) / 0.28 and the curve u² × (3 − 2u) over the whole angle. At 180° its peak is 16.8 rad/s. This is the one exception to the 11 rad/s cap. With the left shoe planted the body turns right, and with the right shoe planted it turns left. The ball stays within 0.005 m while the shoe rotates on it. If the angle left when the turn starts is below 90°, return to ordinary steering.

At 2.0 m/s and below, use a step turn, which keeps the 11 rad/s cap and takes one ordinary step. For a moving change of direction up to 90°, lean into the bend by atan(sideways acceleration / 9.81), up to 20° (chosen), and keep stepping.

### Facing, aiming and turning on the spot

A facing request makes the body face a given yaw while it moves in any direction. Until `aim-mode` exists, holding the right mouse button on foot asks for the camera yaw. The right button does nothing in the game today. The camera does not change. When `aim-mode` registers, it replaces this source through the same hook. Touch aiming belongs to `aim-mode`.

**Standing.** The torso turns up to 60° each way over planted feet, split 20% hips, 40% spine and 40% chest. When the difference passes 60°, the feet turn by the smaller of the difference and 90° in 0.40 s. The first shoe lifts at 0.00 s and plants at 0.18 s. The second lifts at 0.20 s and plants at 0.40 s. If the difference is still over 60°, repeat at once, so 180° takes 0.80 s. If a difference between 25° and 60° lasts 0.60 s, the feet make the same two steps to remove it. These values are chosen, because the real 0.95 s would feel late. Without a facing request a standing player keeps his heading, as he does now.

**Moving.** The caps depend on the direction of travel relative to the facing.

| | Forward | Sideways | Backward |
| --- | --- | --- | --- |
| Ordinary | 1.4 | 1.0 | 1.0 |
| Shift held or jog latched | 3.0 | 2.0 | 2.0 |

For an angle θ from the facing, the cap is 1 / √((cos θ / F)² + (sin θ / L)²). F is the forward cap up to 90° and the backward cap beyond it, and L is the sideways cap. At 45° this gives 1.151 and 2.353 m/s. At 0° and 90° it gives the table values, and it is continuous at 90°. There is no sprint while facing. The sideways and backward caps are chosen. On a stick, multiply the cap by target / 1.4 up to the 1.4 m/s point, and use the faster row above it, blending linearly between the rows up to 0.70 deflection.

The hips turn toward the travel direction by up to 50° and the torso keeps the facing. Use the side-step when the travel angle passes 60° and return to forward steps below 50°. Use the backpedal above 130° and return to the side-step below 120°. A change takes effect when a shoe next lifts.

* **Side-step.** Stride is 0.72 × √speed up to 1.0 m/s, then rises linearly to 1.00 m at 2.0 m/s. Stance falls from 0.60 to 0.45 over that second range. The leading shoe moves first. The mean gap between the shoes is stride / 2 + 0.12 m, so the smallest gap is 0.12 m and the feet never cross. At 1.0 m/s this is 0.72 m and 166.7 steps per minute. These values are chosen.
* **Backpedal.** Stride is 1.11 m at 1.0 m/s, 1.263 m at 1.45 m/s and 1.45 m at 2.0 m/s, with stance 0.59, 0.547 and 0.42. Below 1.0 m/s stride is 1.11 × √speed with stance 0.59. The toe lands first. The third row is chosen. The cycle still counts upward.

### Stairs

A stair gait applies when the body is on a flight of two or more risers whose tread data is known. Curbs and single steps keep the ordinary gait. Direction is the travel angle from the line of steepest climb. The gait applies within 60° of straight up or straight down. The effective tread is tread / cos(angle), up to 1.5 × tread. Outside 60° the ordinary gait and the walk row's speed cap apply.

Speeds in this section are horizontal.

| Gait request | Treads per step | Steps per second | On 0.30 m treads | On 0.50 m treads |
| --- | --- | --- | --- | --- |
| Walk, up or down | 1 | 2.6 | 0.78 m/s | 1.3 m/s |
| Jog, up or down | 1 | 4.0 | 1.2 m/s | 2.0 m/s |
| Run or sprint, up | 2 | 4.5 | 2.7 m/s | 4.5 m/s |
| Run or sprint, down | 1 | 6.0 | 1.8 m/s | 3.0 m/s |

The speed cap is steps per second × treads per step × tread length, and never more than the request. Divide this horizontal cap by the upward part of the floor normal before giving it to the controller. On 0.30 × 0.17 m steps that part is 0.30 / 0.3448 = 0.870, so 2.7 m/s becomes 3.103 m/s along the slope. On the Arts steps it is 0.50 / 0.5116 = 0.977, so 4.5 becomes 4.604 m/s. The cycle advances by slope distance / (2 × treads per step × slope length of one tread). The step rates are chosen. A stick below 1.4 m/s scales the walk row by target / 1.4. Between 1.4 and 3.0 m/s, blend the walk and jog rates linearly. A target above 3.0 m/s uses the run row. Stance is 0.60 for a walk, 0.50 for a jog, 0.45 going up two at a time and 0.42 running down. The front part of planted travel is 0.65. These are chosen.

* **Approach.** Speed must satisfy speed² ≤ cap² + 2 × braking rate × distance to the first nosing. From a sprint to 2.7 m/s this takes (49 − 7.29) / 70 = 0.596 m, and to 1.8 m/s it takes 0.654 m.
* **Leaving.** The cap ends when the body centre passes the last nosing.
* **Landings.** Two flights joined by less than 2.0 m of level floor share one cap, so the speed does not surge on the landing. The number of steps across a level gap is the gap / ordinary half stride at the current speed, rounded, and at least one.
* **Odd counts.** Going up two at a time on an odd number of risers, the first step takes one tread. Thirteen risers need 1 + 6 = 7 steps and twelve need 6.
* **Shoe position.** The shoe sole runs from 0.074 m behind the ankle to 0.204 m in front, which is 0.278 m. Centre the sole on a tread at least 0.30 m deep. On a shorter tread going up, place the toe 0.02 m before the next riser and let the heel overhang. Going down, place the heel 0.02 m from the riser behind and let the toe overhang.
* **Height.** The body keeps following the continuous slope the game uses now. Tread k has its centre at (k + 0.5) × tread and its top at (k + 1) × riser, which is half a riser above the slope. For planned footholds on the same flight, widen the 0.25 m support limit to 0.45 m. A two-tread step on 0.30 × 0.17 m steps reaches 0.65 × 0.45 × 1.20 = 0.351 m ahead, which is 0.199 + 0.085 = 0.284 m above the body point and would fail the old limit.
* **Stopping.** Each shoe rests on its planned tread. If the tread is at least 0.278 m deep the second shoe joins the first. Otherwise it rests one tread lower.
* **Turning round.** A reversal on a flight brakes and starts in the usual 0.20 s and 0.30 s, limited by the stair caps. Use the step turn, never the pivot.

### Sound and effort

Each plant raises one step event with side, speed, surface and foothold. The existing footstep sound plays from that event in place of the change in `floor(phase / π)`. `Sound.tick` runs once per rendered frame, so it empties a queue of step events there. These events skip the present 0.275 m/s test. The landing sound after a jump does not change. Settle and turning steps play at 0.5 of the normal weight (chosen). Loudness and field of view keep using the present `running` value, smooth(2.3, 5.4, speed), so a 3.0 m/s jog reads as 0.130 and a sprint as 1. Perception starts its running sound above 0.5, which is 3.85 m/s, so residents hear a jog as a walk.

## States and edge cases

The states are standing, turning on the spot, starting, moving, stopping, pivoting and on stairs. Facing is a modifier on all of them.

* **One decision per step.** Input and permissions are read once per rendered frame, and caps once per physics step. The controller prepares each step on a copy of the walker. It can prepare one step twice, for example at a door, or discard it. The functions this item gives it therefore change nothing. The latch, Shift age, bend history, pivot and planner advance only on the resolved `motion` event. Listeners run in the order they were added, so a step listener that needs the motion must call `controller.readMotion()`.
* **Cancelling.** A start or stop cancels immediately into the other. A pivot whose key is released stops from its current speed, and the heading continues to the wanted yaw at no more than 11 rad/s. A second reversal during a pivot begins a new pivot if speed is above 2.0 m/s and a step turn if it is not. Presses are never queued.
* **Walls and doors.** If a wall blocks the planned pivot or strafe, the controller's sweep decides the position. The foot planner tests each foothold with the same collision and shortens the step to the last clear point. A door or other movable body keeps its owner's response. Glass counts as a wall. Turning cannot create contact, because the body capsule is round.
* **People.** A collision with a person is resolved by the existing separation rules. Both sets of legs follow the distance each body really moved.
* **Jumping.** A jump clears the foot locks at takeoff and stops the cycle. Landing resumes with the shoe that lands first. Takeoff speed is kept, so the 0.80 s sprint arc grows from 4.64 m to 5.60 m. `jump-and-landing` continues to decide lift and landing. Its higher lift still needs the run request and at least 4 m/s. During its rolls and heavy landings it moves the body itself, so the gait plans no steps until it finishes.
* **Falling, swimming, sitting, climbing and driving.** The gait releases its locks and publishes no steps. When the walker owns the body again, it starts from rest with both shoes at their resting footprints.
* **Moving floors.** Footholds are stored in the deck's frame. A change of deck, floor level or terrain revision releases the locks and plants again within one step.
* **Slides.** On ground steeper than 40° the controller's slide decides movement. The gait stops planting until the slide ends. Its slide cap stays 5.8 m/s.
* **Surface coatings.** A coating lowers the acceleration or cap. The stride follows the actual speed, so slow acceleration on ice shows as short steps.
* **Injury, drunkenness and stamina.** Their owners register a limit that must expire by itself. The gait never keeps a limit after its owner removes it.
* **Low frame rate.** At 15 frames per second there are 8 physics steps per frame. The planner runs on each one, so no plant or sound is missed.
* **Focus loss.** `Controls.clear` zeroes the target, the latch, the Shift timer and the facing source. The body stops normally.
* **Loading failure.** If `gaits.glb` fails to load or fails validation, keep all speeds, footholds, locks and events and draw the present procedural base pose with the new stride table. Report one console warning. Load the file with `fetch` and the module's stop signal, then parse the bytes with `GLTFLoader`. Do not use the default three.js loading manager, because the test harness treats any failure there as fatal. Setup starts the load but does not wait for it, and the module catches every load error. Do not retry until the next module start. Discard a file that arrives after the module has stopped.
* **Stopping the module.** Return the profile, limits, facing source, sound source and stair hooks to their previous owners. A second stop does nothing. A restart begins from rest and binds once. An error in `update` stops this feature and any that depend on it, and the same cleanup returns the player to 1.93 and 5.8 m/s. An error thrown by `setup` stops every feature and the game does not start, so setup may throw only when a required service is missing.
* **Missing tread data.** The body keeps the ordinary gait on the slope and the flight is listed in the audit. Milestone 6 leaves no such flight.
* **Saving.** Nothing is saved. After a reload the player stands and the latch is walk.
* **Time, light, weather and season** change no gait rule.

## Interfaces

Put code in `src/things/locomotion-gaits/`, the Blender script and replay tools in `tools/things/locomotion-gaits/` and the exported file in `public/assets/things/locomotion-gaits/`. `index.ts` exports a module that requires `player-controller` and `character-animation`, and the feature catalogue finds it by its folder. Setup registers its cleanup with `ctx.onCleanup` before it publishes anything. None of the services under Provided exists today.

### Provided

* `gaitAt(speed, mode)` is a pure function that returns stride, stance, front share and clip weights. Mode is forward, side, back, up or down. Residents' owners may call it.
* `read()` returns gait name, speed, target, cycle, treads per step, facing, active cap owner, total sprint distance in metres and total steps. Sprint distance counts accepted travel while the gait name is sprint.
* `onStep(listener)` delivers side, foothold, floor part, level, speed, weight, cause (step, settle, turn, stair or pivot) and physics step. It returns a function that removes the listener. Errors in one listener are caught and reported and do not stop the others. Listeners run inside the physics step, so they must only copy the event and do slow work later.
* `limit(owner, reader)` registers a cap. The reader receives the unlimited target and the run request and returns a speed or Infinity. It returns a function that removes it. The lowest limit wins.
* `setFacing(owner, reader)` registers a facing source that returns a yaw or null. One source is active. `aim-mode` always replaces the temporary right-mouse source. On a test page the laboratory source also takes priority over the right mouse. Any other second owner is refused with an error.

### Hooks for dependents

Of the dependents below, only `phone-in-hand` has a spec, and none has code.

* `sprint-and-stamina` reads sprint distance and uses `limit` to return 3.0 m/s at zero stamina.
* `phone-in-hand` calls for `registerSpeedLimit` and `subscribeResolved`. Export these names as aliases of `limit` and of the controller's `onMotion`. Its cap is the lower of the target and 1.16 m/s × stick strength, and lifts on a run request. The reader therefore also receives stick strength, which is 1 on the keyboard.
* `health-and-injury-effects`, `injury-mobility-aids` and `crouch-and-sneak` use `limit`, and add poses through `playLayer`. The wishlist forbids permanent slowing, so an injury limit lasts a few seconds.
* `vault-and-hurdle` and `slope-slide` read the speed and the next planned plant from `read()`.
* `aim-mode` uses `setFacing`. `throw-objects` and `shooting-and-gunplay` reach the gait through `aim-mode`.
* `gamepad-controls` writes its stick to the same analog input.

### Used, and what must change

* **`player-controller`.** `Profiles.bind`, public as `controller.bindGaits`, already accepts the owner `locomotion-gaits`. It keeps only walk and run speeds and their spans, drops every other field, and throws if a profile is already bound. Extend it to keep two optional pure functions. `target(input, state)` returns the wanted velocity, the heading and the gait speed before caps, which sets the rates. `stride(speed, state)` returns the cycle length. Call them from `target` in `drive.ts` and from `step.ts`. The heading is needed because `drive.ts` always turns the body toward travel, and the gait speed so that a falling stair cap does not weaken its own braking. When the functions are absent the present behaviour is unchanged. To change profile, release one before binding the other. The controller still decides acceptance, sliding, support and collision. Keep `running` and `moving` as they are.
* **`src/input.ts`.** Add `Input.analog`, which is the stick deflection, or 0 when a movement key is down. Record Shift presses and releases, and let the committed physics steps age them. `controller.collect` copies the input, so new fields reach the controller. A missing `analog` means keyboard rules. Track the right mouse button and clear it in `Controls.clear`. The run threshold of 0.91 stays.
* **Foot support.** `SoleSupport` in `src/things/player-controller/feet.ts` already owns `actor.feet.support`, and it lets go if another owner sets that field. Pass the planned footholds through `SoleSupport` and do not add a second owner. Its `finish` step may still raise a shoe that would enter the floor, but it must not move a planned lock. It has its own 0.25 m limit besides the one in `Feet.fit`, so change both to 0.45 m for planned treads.
* **`character-animation`.** Use `compileBase`, the `Feet` locks, the present `Support` fields `swing`, `direction` and `entry`, and `subscribeBody`. `compileBase` takes tracks of keys, so convert the GLB clips to that form. Add an optional `gait` field to `Pose` in `src/people.ts`, filled by `controller.presentation()`, holding stride, stance, front share, planned footholds and clip weights. Without it `evaluate` and `movement(speed)` use today's constants, so residents do not change.
* **`src/sound.ts`.** While this module is bound, the phase test in `Sound.tick`, near line 589, is replaced by the `onStep` queue. The test calls `strike`, which takes the side from `Walker.phase` and guesses the place 0.15 m to that side. Give it the event's side and foothold. Its present weight is the landing weight, so add a separate loudness with a default of 1. Without this module the old test remains.
* **`src/things/physics-and-ragdoll/falls.ts`.** Lines 266 and 293 repeat 5.8, 1.93 and the running weights. Read them from the bound profile. `rise.ts` in the same folder divides by 5.8 at line 211 and needs the same change. `src/things/ground-material-behaviour/footing.ts` has its own `run = 5.8` and drops any ground cap at or above it. Leave that constant alone, so dry earth, whose cap is 5.8, does not cut a sprint. Mud and sand still do. The slip decay in `step.ts` follows the profile's run speed, and the 5.8 m/s slide cap in `sweep.ts` stays.
* **`src/stairs.ts` and `Flight`.** The `Flight` type is in `src/physics.ts`. `Physics.stairs` holds only the flights of the active room. Add `gait: {first, second}`, the riser counts of the two runs. Do not reuse `treads`, because that field selects the older stance shift for raked aisles and turns off foot fitting. On flights that have both, the new planner decides and the old shift is skipped for the player only.

### Callers and tests that depend on the old numbers

Provide a profile switch, `legacy` or `gaits`. `legacy` keeps 1.93 and 5.8 m/s, the old strides and the old key rules. The game uses `gaits`. The following use `legacy` until milestone 6 updates their numbers.

* `tests/contact.mjs`, which is a browser page helper. `tests/recovery.test.mjs`, `tests/terminal.test.mjs` and the Node tests in the player-controller and jump-and-landing folders use a walker with no profile, and `tests/door-linkage.test.mjs` uses 1.93 and 5.8 only as visitor speeds. The unbound `Walker.tick` in `src/physics.ts` keeps its constants, so none of these Node tests needs a change.
* `tools/things/player-controller/check.mjs` and its `crossings`, `extra`, `ownership`, `regressions` and `routes` files, `tools/things/jump-and-landing/check.mjs`, `high-falls.mjs` and `landings.mjs`, and `tools/things/physics-and-ragdoll/falls.mjs`, which requires more than 5.5 m/s at 0.50 s.
* The `cars`, `check`, `coverage`, `grid` and `throws` files of physics-and-ragdoll, and `cast`, `cost`, `court` and `inventory` of character-animation, where they walk the player.
* `tools/things/movement-test-courses/`, mainly `compare.mjs`, `measure.mjs`, `performance.mjs`, `routes.mjs` and `course.test.mjs`. The comparison fails any speed above 1.930001 m/s.

A search found 165 files under `tests/` and `tools/` that mention `KeyW`, `ShiftLeft` or a keyboard press. At 1.4 m/s a script that walks for a fixed time arrives short. Each script opens its own page, so the module decides during setup. On a localhost page whose address has `qa` it binds `legacy`, unless the address also has `gaits`, as in `?qa&gaits`. 48 of the 165 never mention `qa`, for example `tests/custody-play.mjs`. Milestone 1 reviews those and adds `qa` or new times to any that open the normal page.

`src/camera.ts`, `src/things/perception/actions.ts` and the activity record read `running` and need no change. `world-streaming` keeps a 32 m margin, which now lasts 32 / 7 = 4.57 s instead of 5.52 s. Its ready gate still guards unloaded regions.

## Coverage

The gaits apply to the one local player everywhere in Waterloo and Kitchener, indoors, outdoors, on decks and in moving vehicles. Every player outfit and body uses the same clips through the shared 17-joint skeleton.

Stair data must cover every flight. A whole-word search of the `.ts` files in `src` on 24 December 2026 gave these line counts, which include the definitions.

| Text | Lines | Files |
| --- | --- | --- |
| `flight(` | 108 | 58 |
| `returnStair(` | 24 | 21 |
| `radialStair(` | 4 | 4 |
| `raked(` | 13 | 10 |
| `stairs.push(` | 58 | 34 |

Of the 58 `stairs.push(` lines, 55 are written by hand outside `src/stairs.ts`.

* `flight` already knows its counts but does not record them. Store `first` and `steps` on the record.
* `returnStair` uses round(rise / 0.72) for each of the four runs unless a tread count is given. A 4 m storey has 6 + 6 in each half flight, so 24 risers of 0.167 m.
* `radialStair` uses `steps`. Its tread length at the walking line is |sweep| × radius / steps.
* `raked` aisles use their existing tread count.
* Hand-written flights take their counts from the loop that draws their treads. When a flight has no drawn treads and rises more than 0.35 m, use round(rise / 0.17) and label it `inferred` in the audit. A ramp or level landing is labelled `ramp` and gets no stair gait.
* The outdoor Arts steps in `src/arts-steps.ts` are not in the flight list. Provide their footholds from `stepTop`. There are 3 flights of 3 risers, each riser 0.1083 m and each tread 0.50 m.
* The search also misses the outdoor steps in `src/coutts-steps.ts`, `src/graduate-steps.ts`, `src/math-steps.ts` and `src/site-stairs.ts`. Coutts has 7, 7 and 6 risers of 0.1675 m on a smooth walking slope. `graduateFloor` returns real 0.15 m drops, so it keeps the ordinary gait as single steps. `onSteps` returns a slope for each site flight with `n` risers. Milestone 6 gives each of these an audit row, and a stair gait where the walking height is a slope.

Residents keep their present movement. `crowd-rendering` and `everyday-motion-library`, which have no code yet, may adopt `gaitAt` later.

## Art direction

The motion belongs to an ordinary adult. The walk is upright with loose arms and a clear heel strike. The jog has a low knee lift, elbows near 80° and about 5° of lean. The run lifts the knees higher with about 9° of lean. The sprint leans about 14°, drives the arms from hip to chin and brings the heel close to the seat. These angles are chosen and measured from vertical at the chest. The pivot drops the hips by up to 0.10 m over the planted foot. All motion is original.

`tools/things/locomotion-gaits/build.py` creates the clips in Blender from the student rig and exports `gaits.glb`. It contains 32 clips.

* Ten cycles: walk, jog, run, sprint, back slow, back fast, and left and right side-steps at two speeds.
* Six stair cycles: up walk, up jog, up two at a time, down walk, down jog and down run.
* Sixteen transitions: walk start, run start, and left and right versions of the 90° start, 180° start, walk stop, run stop, step turn, pivot and standing turn.

Each clip has named contact markers `plant.L`, `lift.L`, `plant.R` and `lift.R` in seconds. Leg tracks supply the knee direction and foot roll, and the foot planner decides where the shoes go. The largest size of the key data is 32 clips × 33 keys × (17 joints × 8 bytes + 12 bytes of hip position + 4 bytes of time) = 160,512 bytes, or 0.153 MiB. The file limit is 0.30 MB. The item adds no textures, triangles or draw calls. The worst case is one instance.

There is no reduced version of the player's motion. The full planner and pose run for the player at every camera distance, including the start of fast travel.

## Milestones

```json
[
  {"title": "Four speeds, analog control and matching strides", "goal": "Bind the gait profile with walk, jog, run and sprint targets, the tap and hold Shift rules, the stick curve, the bend rule, the stride table and the step event with footstep sound. Add the legacy switch, review the test scripts that open a page without qa, and add the QA control and the replay runner."},
  {"title": "Gait clips, starts and stops with fixed feet", "goal": "Build and load the Blender clips, blend the four forward cycles by speed, and add timed starts, planned footholds, foot locks and the two-step stop, with the procedural fallback."},
  {"title": "Pivots, step turns and turning on the spot", "goal": "Add the sprint pivot, the slow step turn, the angled starts, the facing hook and the standing two-step turn with torso twist."},
  {"title": "Strafing and backpedalling while facing a target", "goal": "Add the facing speed caps, side-step and backpedal gaits, sector changes and the temporary right mouse source."},
  {"title": "Stair gaits on the Arts steps and a test flight", "goal": "Add tread data, stair speeds, approach braking and planned treads, with one tread going down and two going up at a sprint, on the outdoor Arts steps and a measured laboratory flight."},
  {"title": "Every stair on the map and all older replays", "goal": "Give every registered flight its riser counts, audit both directions on each one, move the older tests and courses to the new speeds and meet the performance budget across Waterloo and Kitchener."}
]
```

## Acceptance checks

None of these checks has been run, because nothing is built. The expected values are calculated from the rules above. On 24 December 2026, on revision 63aa1000, the starts, cameras, wall, Field and Arts profile below were set up in the game with today's controller.

**Setup for every check.** Milestone 1 provides `node tools/things/locomotion-gaits/check.mjs N OUT`, where N is the milestone and OUT is an absolute folder outside the source. It follows `tools/things/player-controller/check.mjs`: a localhost `?qa&gaits` page in Chrome on Ralph, 960 × 600 pixels at scale 1, 16 June 2026 at 12:00 Toronto time, Clear sky, a fixed `/conditions` response and seed 138. It waits for `walk.things.ready`, `player-activity-state/ready`, zero loading opacity, `__take.drain` and, from milestone 2, a `locomotion-gaits/clips` entry in `capture.ready`. The module adds it with `registerCapture`. It becomes ready when the clips load or when the fallback is chosen. The laboratory hides residents.

Milestone 1 also provides `walk.gaitTest`, which wraps `walk.controllerTest`. It has `profile(name)`, `reset`, `read()`, `steps()`, `feet()` for the largest movement of each planted ball or heel, `turn(rate)` for camera yaw in degrees per second, and `record(view)`. `walk.controllerTest` exists today and none of these additions does. Its `reset` needs the argument `F` for a clear Field, because its default adds a plate. Milestone 3 adds `face(yaw)`, where `face(null)` releases the laboratory facing source, and milestone 5 adds `stair(options)`. The harness blocks real mouse movement but not button presses on `#scene`, so camera turns use `turn`. Time advances through `walk.bodyLab.advance` at 60 Hz, and inputs are real key, mouse or pointer events, or stick values through `controllerTest.signal`. Speeds on stairs are horizontal in these checks. Unless a check says otherwise, speeds are within 0.02 m/s, distances within 0.02 m and times within 1/60 s.

**Places.**

* **Field.** Start at (588.2, −2.1355, 172.3) facing yaw 0, on the open football pitch. The 26 m to the north are clear in the game and rise evenly by 0.34 m. The follow camera is the normal player camera at pitch 0.18 with a 55° field of view. The wide camera is at (595.2, 3.8645, 177.3) looking at (588.2, −1.1355, 170.3). The travelling wide camera keeps those same offsets from the player, (7.0, 6.0, 5.0) for the eye and (0, 1.0, −2.0) for the target. The feet camera is at the player plus (2.45, 1.18, 0.85), looking at the player plus (0, 0.67, −0.20).
* **Arts up.** Start at (−13.25, 4.294641, 105) facing east, yaw −π/2. **Arts down.** Start at (−5.65, 5.271565, 105) facing west, yaw π/2. The wide camera is at (−9.5, 10.5, 112.5) looking at (−9.5, 5.5, 105). At z = 105 the walked slope starts 0.25 m, half a tread, before the first nosing. The first nosing is at x = −12.492 and the last at x = −6.452, which are 0.758 m and 0.802 m from the two starts.
* **Test flight.** `gaitTest.stair` adds a flight record on the Field, 2.0 m wide, going north, with drawn treads of 0.30 × 0.17 m and no solid steps, as real flights have. Its base is the ground height at the first nosing. The top continues as a level floor 2 m long, held as a second record with no rise. The fixture removes its records and meshes on reset and is lost on reload.

1. **Milestone 1, four speeds, follow camera.** Reset to the Field for each case and hold the input for 3.6 s. Use W for the walk, stick 0.70 for the jog, stick 0.91 for the run and W with Shift for the sprint. Distance is speed × (3.6 − 0.15) = 4.83, 10.35, 20.01 and 24.15 m. Speeds from 0.30 s onward are 1.4, 3.0, 5.8 and 7.0 m/s. Step events, counting the first plant and then one every half cycle, number 7, 9, 11 and 12 at the end of the hold. The cycles travelled are 3.451, 4.588, 5.538 and 6.065, and floor((cycles − first-plant cycle) / 0.5) + 1 gives those counts. The console has no errors.
2. **Milestone 1, stick range, wide view.** On the Field with the travelling wide camera, hold stick values 0.05, 0.08, 0.2625, 0.45, 0.575, 0.70, 0.805, 0.91, 0.955 and 1.0 for 0.6 s each. The speeds at the end of each are 0, 0.117, 0.75, 1.4, 2.2, 3.0, 4.4, 5.8, 6.4 and 7.0 m/s. Then sweep from 1.0 down to 0 evenly in 1.0 s. Speed never rises during the sweep. Repeat the 0.575 case with a real touch pointer on `#stick`, 0.575 × 0.32 × its width from the centre. The speed is 2.2 m/s.
3. **Milestone 1, Shift edge cases, follow camera.** Hold W from 0 s. Tap Shift from 1.00 to 1.10 s. Speed is 3.0 m/s by 1.07 s and never exceeds 3.02 m/s. Tap again from 2.00 to 2.10 s, and speed is 1.4 m/s by 2.21 s, since 1.6 / 15 = 0.107 s. Hold Shift from 3.00 to 4.00 s. Speed is 7.0 m/s at 3.29 s and returns to 1.4 m/s by 4.17 s. In a second run hold W and Shift for 1.0 s, then turn the camera at 75°/s for 1.0 s. The turn passes 15° after 0.20 s and speed falls to 5.8 m/s by 1.25 s. After the camera stops, the turn in the last 0.25 s falls below 10° after 0.117 s and speed is 7.0 m/s again within 0.20 s. In a third run send a window blur after 1.0 s of sprinting. Speed is 0 within 0.20 s, and pressing W alone afterwards gives 1.4 m/s.
4. **Milestone 2, starts, follow and feet cameras.** On the Field start each of the four speeds from rest as in check 1 and record 1.0 s. The body moves on the first physics step. The first plant is at 0.30, 0.27, 0.24 and 0.22 s. For every planted shoe `feet()` reports at most 0.005 m of movement and 0.002 m of penetration. A viewer comparing the four recordings from behind can name each gait.
5. **Milestone 2, stops, wide view.** Hold each input for 3.6 s and release it, with the travelling wide camera. The body travels a further 0.14, 0.30, 0.58 and 0.70 m and stops 0.20 s after release. At most two more step events occur. Both shoes are still from 0.45 s, 0.109 m either side of the centre within 0.01 m, and level within 0.01 m along the facing. No planted shoe moves more than 0.005 m.
6. **Milestone 2, interrupted stop and missing clips, follow camera.** Sprint for 1.0 s, release for 0.25 s and press W again. The body moves on the next physics step and the settle step ends without a jump of any joint over 25° in one 1/60 s frame. Then block the request for `gaits.glb`, reload, wait for the same ready entry and repeat check 1's walk. The distance is 4.83 m, there are 7 steps, planted movement is within 0.005 m and the console shows one warning from this item besides the browser's own line for the blocked request.
7. **Milestone 3, sprint reversal, follow camera.** On the Field hold W and Shift for 1.0 s, then release W and press S on the same step. Forward distance is 7 × (1.0 − 0.15) = 5.95 m at the press and 6.65 m at 1.20 s, where speed is 0. At 1.50 s it is 6.65 − 1.05 = 5.60 m and speed is 7.0 m/s the other way. Heading is within 1° of its start at 1.12 s and has turned 180° at 1.40 s. One shoe plants near 1.08 s, and its ball moves at most 0.005 m until it lifts.
8. **Milestone 3, angled starts and turning on the spot, wide view.** From rest on the Field facing north, press D for 0.6 s, and after a new reset press S for 0.6 s. The runs use a right 90° start and a right 180° start, and no frame turns the heading by more than 11 / 60 rad = 10.5°. After a new reset call `face` 50° left. The feet stay still for 0.60 s while the torso turns, then step. After another reset call `face` 180° left. The feet make four steps and finish at 0.80 s, with no movement of the body centre above 0.001 m.
9. **Milestone 3, blocked and cancelled pivot, follow camera.** Place a static box 4 m wide, 2 m high and 0.2 m thick with its near face 6.30 m north of the Field start. The body capsule radius is 0.29 m, so its centre can reach 6.01 m. Repeat check 7. Forward distance never exceeds 6.01 m, no shoe passes through the box face by more than 0.01 m, and speed south reaches 7.0 m/s. The body reaches the box about 0.01 s after the press, so the braking part of the pivot is cut short. Add the box through `controllerTest.reset` at position [0, 1.11, −6.4] with half size [2, 1, 0.1], measured from the Field start. At a height of 1 the rising ground overlaps it and the placement fails. Repeat without the box and release every key at 1.25 s. The body is still by 1.45 s and both shoes by 1.70 s.
10. **Milestone 4, eight directions, follow camera.** On the Field hold the right mouse button with camera yaw 0 and hold each of the eight WASD directions for 1.0 s from a new reset. Speeds are 1.4 forward, 1.151 on the forward diagonals, and 1.0 sideways, backward and on the backward diagonals. Heading stays within 1° of yaw 0. With Shift held the speeds are 3.0, 2.353 and 2.0 m/s.
11. **Milestone 4, side-step and backpedal feet, wide and feet cameras.** Hold the right mouse button and D for 3.0 s, then reset and hold S for 3.0 s. The steady step rates are 120 / 0.72 = 166.7 and 120 / 1.11 = 108.1 per minute, within 2. In the side-step the gap between shoe centres along the travel line is never below 0.10 m. In the backpedal the toe touches before the heel on every plant. Planted movement is at most 0.005 m.
12. **Milestone 4, circling and release, follow camera.** Hold the right mouse button and W, and call `face` with a yaw that turns 90°/s for 4.0 s while the direction of travel stays north. The laboratory facing takes priority over the mouse. The sector changes four times, at 60°, 130°, 240° and 310°, which are 0.667, 1.444, 2.667 and 3.444 s. Each takes effect when a shoe next lifts and never flickers back. Then press Shift for 0.5 s. Speed never exceeds 3.02 m/s. Call `face(null)` and release the right mouse button with Shift still held. The body turns toward travel at no more than 11 rad/s and speed reaches 7.0 m/s within 0.35 s. Repeat D against a box 1.0 m to the east. The body stops at 0.71 m and step events stop with it.
13. **Milestone 5, test flight, follow and feet cameras.** Use 12 risers. For a sprint, start 4.0 m before the first nosing and hold W and Shift. The body reaches the first nosing at 0.759 s at 2.7 m/s and the last at 0.759 + 3.3 / 2.7 = 1.981 s, with 6 plants on the flight, two treads apart. For a walk, start 1.0 m before it and hold W. The times are 0.884 s and 0.884 + 3.3 / 0.78 = 5.115 s, with 12 plants, one tread apart. Going down at a sprint from 4.0 m, on an extended top floor of 5 m, the times are 0.777 s and 2.610 s, with 12 plants, one tread apart. No sole is more than 0.002 m into a tread, and no planted shoe moves more than 0.005 m.
14. **Milestone 5, Arts steps, wide view.** Wait for `arts-steps.glb`. From Arts up hold W, stick 0.70, and W with Shift in separate runs until x = −5.65. The last nosing is passed at 5.338, 3.434 and 1.600 s, and speed between the first and last nosing is 1.3, 2.0 and 4.5 m/s. From Arts down the times are 5.370, 3.448 and 2.292 s at 1.3, 2.0 and 3.0 m/s. Plants from the first tread to the last landing are 9 on risers plus 2 on landings for a walk, which is 11. The sprint up has 2 on each of 3 flights, which is 6. The sprint down has 9.
15. **Milestone 5, stair edge cases, follow and wide cameras.** On a 13-riser test flight a sprint up makes 7 plants, and the first takes one tread. On the 12-riser flight, release all keys after 1.3 s of the sprint. Both shoes rest flat on treads within 0.45 s. Press S. The player turns with steps and goes down one tread at a time. In another run press Space on the sixth riser. There are no step events in the air and the landing plants on a tread. On a flight with 0.25 m treads the heel overhangs going up and the toe going down, and neither sole enters a riser by more than 0.002 m.
16. **Milestone 6, every flight, data and wide views.** Run `node tools/things/locomotion-gaits/flights.mjs OUT`. It loads every layout and level in both cities in turn, because `phys.stairs` holds one active room at a time, adds the outdoor steps named under Coverage, lists every flight record and marks each one counted, inferred or ramp. None is unmarked, and the list includes every source file found by the searches under Coverage. For every counted or inferred flight it walks and sprints the centre line both ways and saves a wide image from 5 m to the side and 3 m above the middle, or from the nearest clear point. Every plant is on a tread within 0.002 m of penetration, treads per step follow the stair table, and the body reaches the far end. Blocked flights are listed with the obstruction and the owner of the building.
17. **Milestone 6, older replays, follow camera.** Run `npm test`, the player-controller, jump-and-landing and physics-and-ragdoll runners and every movement course. Save their results before milestone 1 changes any code. Run each browser runner once with `legacy`, where all results match the saved ones, and once with `gaits`, where the updated numbers pass. No course that passed before may fail. The sprint jump course uses 7.0 × 0.80 = 5.60 m.
18. **Milestone 6, performance, follow camera.** On the Field, use the method of `controllerTest.measure`: 21 paired batches of 120 steps. That tool compares the unbound `Walker.tick` with the controller today, so this milestone adds a mode that compares the `legacy` and `gaits` profiles and a mode that samples poses. The page needs the real clock passed in, because the harness replaces it. The 95th percentile of the added time is at most 0.05 ms per physics step. Sample 1,000 player poses each way, and the added time is at most 0.15 ms per pose at the 95th percentile. Draw calls, triangles and textures from `renderer.info` do not change. `gaits.glb` is at most 0.30 MB. On the checking Mac today's controller took a median of 0.074 ms and a 95th percentile of 0.083 ms per step. Record the `legacy` figures first on the test computer. The limits are chosen, and the first two add up to 2 × 0.05 + 0.15 = 0.25 ms per frame at 60 Hz.
19. **Milestone 6, distant motion, wide view.** On the Field freeze a sprint at 0.50 s. Put the camera 30 m east and 3 m above the player, looking at his chest. Hide everything except the player. Capture once with both `courtDetail.full` and `ground.surfaces.full` false and once with both true. No colour channel of any pixel differs by more than 2 out of 255, and all 17 joint transforms are identical. Move the camera to 2 m and the joint transforms are still identical.

## Out of scope

* Stamina, its display and the drop to a jog belong to `sprint-and-stamina`.
* The aiming camera, crosshair changes, touch aiming and weapon poses belong to `aim-mode`.
* Gamepad support belongs to `gamepad-controls`. The touch Sprint button and its layout belong to `touch-hud-layout`.
* Jumping, rolling and landing belong to `jump-and-landing`. Crouching belongs to `crouch-and-sneak`, vaulting to `vault-and-hurdle` and steep slides to `slope-slide`.
* Collision, slope limits and curb crossing belong to `player-controller`. Joint limits and foot fitting belong to `character-animation`.
* Footstep recordings for each surface belong to `surface-footstep-foley`.
* Resident walking belongs to the crowd and motion library items. Animal gaits belong to `animal-rigs-and-locomotion`.
* New stairs and corrections to stair geometry belong to the building's own item.
